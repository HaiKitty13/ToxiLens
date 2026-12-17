import gc
import threading
from collections import OrderedDict

import torch

from transformers import (
    AutoTokenizer,
    AutoModelForSequenceClassification
)

from app.config import settings
from app.utils import (
    METADATA_MODES,
    POLITICAL_GROUPS,
    format_political_text,
    prepare_input,
    preprocess_text,
)

class ModelService:

    def __init__(self):
        self.device = self._get_device()

        # Cache model dan tokenizer (LRU: urutan = terakhir dipakai)
        self.models = OrderedDict()
        self.tokenizers = {}

        # Lock agar request paralel tidak memuat model yang sama
        # dua kali / mengubah cache bersamaan
        self._lock = threading.Lock()

        # Status preload untuk endpoint /health
        self.preload_status = "idle"

        self.stage2_labels = [
            "insults",
            "identity_attack",
            "threat_incitement_to_violence",
            "profanity_obscenity",
            "sexually_explicit"
        ]

    def _get_device(self):
        if settings.MODEL_DEVICE == "cpu":
            return torch.device("cpu")

        if settings.MODEL_DEVICE == "cuda":
            if not torch.cuda.is_available():
                raise RuntimeError(
                    "CUDA diminta, tetapi GPU tidak tersedia."
                )

            return torch.device("cuda")

        # Auto device
        if torch.cuda.is_available():
            return torch.device("cuda")

        return torch.device("cpu")

    def _get_model_id(self, model_key: str):
        model_ids = settings.MODEL_IDS

        if model_key not in model_ids:
            raise ValueError(
                f"Model key tidak dikenal: {model_key}"
            )

        return model_ids[model_key]
    
    def _get_model_key(
        self,
        mode: str,
        stage: int,
        model_family: str = "indobertweet"
    ):
        valid_families = ["indobertweet"]

        valid_modes = list(METADATA_MODES)

        if model_family not in valid_families:
            raise ValueError(
                f"Model family tidak dikenal: {model_family}"
            )

        if mode not in valid_modes:
            raise ValueError(f"Mode tidak dikenal: {mode}")

        if mode == "metadata_political" and model_family != "indobertweet":
            raise ValueError(
                "Strategi metadata terpilih (preferensi politik) "
                "hanya tersedia untuk IndoBERTweet."
            )

        return f"{mode}_s{stage}"

    def load_model(self, model_key: str):
        """
        Load model hanya ketika diperlukan.
        Model yang sudah dimuat disimpan di cache (LRU).
        Jika cache penuh, model yang paling lama tidak dipakai
        dilepas dari RAM (file-nya tetap ada di disk cache HF).
        """

        with self._lock:
            if model_key in self.models:
                self.models.move_to_end(model_key)
                return (
                    self.models[model_key],
                    self.tokenizers[model_key]
                )

            model_id = self._get_model_id(model_key)

            print(f"Loading model: {model_id}")

            tokenizer = AutoTokenizer.from_pretrained(
                model_id,
                token=settings.HF_TOKEN or None
            )

            model = AutoModelForSequenceClassification.from_pretrained(
                model_id,
                token=settings.HF_TOKEN or None
            )

            model.to(self.device)
            model.eval()

            self._evict_if_needed()

            self.tokenizers[model_key] = tokenizer
            self.models[model_key] = model

            print(f"Model loaded successfully: {model_id}")
            print(f"Device: {self.device}")

            return model, tokenizer

    def _evict_if_needed(self):
        """
        Lepas model yang paling lama tidak dipakai
        agar jumlah model di RAM tidak melebihi batas.
        Dipanggil di dalam self._lock.
        """

        max_models = max(1, settings.MAX_LOADED_MODELS)

        while len(self.models) >= max_models:
            evicted_key, _ = self.models.popitem(last=False)
            self.tokenizers.pop(evicted_key, None)
            print(f"Unloading model from RAM: {evicted_key}")

        gc.collect()

    def preload(self):
        """
        Muat model di PRELOAD_MODELS.
        Dijalankan di background thread saat startup.
        """

        # Key yang tidak terdaftar (mis. env lama) dilewati
        model_keys = [
            key.strip()
            for key in settings.PRELOAD_MODELS.split(",")
            if key.strip() in settings.MODEL_IDS
        ]

        self.preload_status = "loading"

        try:
            for model_key in model_keys:
                self.load_model(model_key)

            self.preload_status = "done"

        except Exception as error:
            self.preload_status = f"failed: {error}"
            print(f"Preload gagal: {error}")

    def _get_input_text(
        self,
        text: str,
        mode: str,
        metadata=None
    ):
        """
        Melakukan preprocessing sesuai mode.

        Text-only:
            (processed_text, None)

        Metadata:
            (metadata_text, processed_text)
        """

        return prepare_input(
            text=text,
            mode=mode,
            metadata=metadata
        )

    def _prepare_tokens(
        self,
        tokenizer,
        first_input: str,
        second_input: str = None,
        mode: str = "text_only"
    ):
        """
        Tokenisasi input.

        Text-only:
            tokenizer(processed_text)

        Metadata:
            tokenizer(metadata_text, processed_text)
        """

        if mode == "text_only":

            tokens = tokenizer(
                first_input,
                padding=True,
                truncation=True,
                max_length=settings.MAX_LENGTH,
                return_tensors="pt"
            )

        elif mode in METADATA_MODES:

            if second_input is None:
                raise ValueError(
                    "Text kedua wajib diisi untuk mode metadata."
                )

            tokens = tokenizer(
                first_input,
                second_input,
                padding=True,
                truncation="only_second",
                max_length=settings.MAX_LENGTH,
                return_tensors="pt"
            )

        else:
            raise ValueError(
                f"Mode tidak dikenal: {mode}"
            )

        return {
            key: value.to(self.device)
            for key, value in tokens.items()
        }

    def _tokenize(
        self,
        tokenizer,
        text: str,
        mode: str,
        metadata=None
    ):
        """
        Preprocessing + tokenisasi dalam satu fungsi.
        """

        first_input, second_input = self._get_input_text(
            text=text,
            mode=mode,
            metadata=metadata
        )

        return self._prepare_tokens(
            tokenizer=tokenizer,
            first_input=first_input,
            second_input=second_input,
            mode=mode
        )

    @torch.inference_mode()
    def predict_stage1(
        self,
        text: str,
        mode: str,
        metadata=None,
        model_family: str = "indobertweet"
    ):
        """
        Stage 1:
        Binary classification:
        non-toxic vs toxic.
        """

        model_key = self._get_model_key(
            mode,
            1,
            model_family
        )

        model, tokenizer = self.load_model(model_key)

        tokens = self._tokenize(
            tokenizer=tokenizer,
            text=text,
            mode=mode,
            metadata=metadata
        )

        outputs = model(**tokens)

        probabilities = torch.softmax(
            outputs.logits,
            dim=-1
        )[0]

        toxic_index = settings.TOXIC_LABEL_INDEX
        non_toxic_index = 1 - toxic_index

        if len(probabilities) != 2:
            raise ValueError(
                "Stage 1 harus memiliki tepat 2 output."
            )

        if toxic_index not in [0, 1]:
            raise ValueError(
                "TOXIC_LABEL_INDEX harus bernilai 0 atau 1."
            )

        toxic_probability = probabilities[toxic_index].item()

        prediction = (
            "toxic"
            if toxic_probability >= 0.5
            else "non-toxic"
        )

        confidence_index = (
            toxic_index
            if prediction == "toxic"
            else non_toxic_index
        )

        return {
            "prediction": prediction,
            "confidence": float(
                probabilities[confidence_index].item()
            ),
            "probabilities": {
                "non_toxic": float(
                    probabilities[non_toxic_index].item()
                ),
                "toxic": float(toxic_probability)
            }
        }

    @torch.inference_mode()
    def predict_stage2(
        self,
        text: str,
        mode: str,
        metadata=None,
        model_family: str = "indobertweet"
    ):
        """
        Stage 2:
        Multi-label classification.
        Menggunakan sigmoid untuk setiap kategori.
        """

        model_key = self._get_model_key(
            mode,
            2,
            model_family
        )

        model, tokenizer = self.load_model(model_key)

        tokens = self._tokenize(
            tokenizer=tokenizer,
            text=text,
            mode=mode,
            metadata=metadata
        )

        outputs = model(**tokens)

        probabilities = torch.sigmoid(
            outputs.logits
        )[0]

        if len(probabilities) != len(self.stage2_labels):
            raise ValueError(
                "Jumlah output Stage 2 tidak sama dengan jumlah label. "
                f"Output model: {len(probabilities)}, "
                f"label: {len(self.stage2_labels)}."
            )

        probability_result = {}
        predictions = []

        for index, label in enumerate(self.stage2_labels):

            probability = float(
                probabilities[index].item()
            )

            probability_result[label] = probability

            if probability >= settings.STAGE2_THRESHOLD:
                predictions.append(label)

        return {
            "predictions": predictions,
            "probabilities": probability_result
        }

    def predict(
        self,
        text: str,
        mode: str,
        metadata=None,
        model_family: str = "indobertweet"
    ):

        valid_families = ["indobertweet"]

        valid_modes = list(METADATA_MODES)

        if model_family not in valid_families:
            raise ValueError(
                f"Model family tidak dikenal: {model_family}"
            )

        if mode not in valid_modes:
            raise ValueError(
                f"Mode predict tidak dikenal: {mode}"
            )

        if mode in METADATA_MODES and metadata is None:
            raise ValueError(
                "Metadata wajib diisi untuk mode metadata."
            )

        # Stage 1
        stage1_result = self.predict_stage1(
            text=text,
            mode=mode,
            metadata=metadata,
            model_family=model_family
        )

        # Jika non-toxic, Stage 2 tidak dijalankan
        if stage1_result["prediction"] == "non-toxic":
            return {
                "stage1": stage1_result,
                "stage2": None
            }

        # Jika toxic, lanjut Stage 2
        stage2_result = self.predict_stage2(
            text=text,
            mode=mode,
            metadata=metadata,
            model_family=model_family
        )

        return {
            "stage1": stage1_result,
            "stage2": stage2_result
        }

# Satu instance service untuk digunakan oleh API
    @torch.inference_mode()
    def predict_political_groups(self, text: str, groups=POLITICAL_GROUPS):
        """
        Model terbaik (IndoBERTweet, metadata terpilih) memprediksi
        dari sudut pandang setiap kelompok preferensi politik.
        Semua kelompok diproses dalam satu batch per stage.
        """

        groups = list(groups)
        processed_text = preprocess_text(text)
        segments = [format_political_text(g) for g in groups]

        def encode(tokenizer, idx):
            tokens = tokenizer(
                [segments[i] for i in idx],
                [processed_text] * len(idx),
                padding=True,
                truncation="only_second",
                max_length=settings.MAX_LENGTH,
                return_tensors="pt"
            )
            return {k: v.to(self.device) for k, v in tokens.items()}

        # Stage 1
        model, tokenizer = self.load_model("metadata_political_s1")
        all_idx = list(range(len(groups)))
        probs1 = torch.softmax(model(**encode(tokenizer, all_idx)).logits, dim=-1)

        toxic_index = settings.TOXIC_LABEL_INDEX
        non_toxic_index = 1 - toxic_index

        results = []
        for i, group in enumerate(groups):
            toxic_p = float(probs1[i][toxic_index].item())
            non_toxic_p = float(probs1[i][non_toxic_index].item())
            prediction = "toxic" if toxic_p >= 0.5 else "non-toxic"
            results.append({
                "group": group,
                "stage1": {
                    "prediction": prediction,
                    "confidence": toxic_p if prediction == "toxic" else non_toxic_p,
                    "probabilities": {"non_toxic": non_toxic_p, "toxic": toxic_p},
                },
                "stage2": None,
            })

        # Prediksi gabungan (tanpa memilih kelompok): rata-rata probabilitas
        # keempat kelompok. Berbeda dari evaluasi tingkat teks pada skripsi (3.10.2),
        # yang hanya merata-ratakan kelompok yang punya anotator pada teks itu.
        mean_toxic = sum(r["stage1"]["probabilities"]["toxic"] for r in results) / len(results)
        overall_prediction = "toxic" if mean_toxic >= 0.5 else "non-toxic"
        overall = {
            "stage1": {
                "prediction": overall_prediction,
                "confidence": mean_toxic if overall_prediction == "toxic" else 1 - mean_toxic,
                "probabilities": {"non_toxic": 1 - mean_toxic, "toxic": mean_toxic},
            },
            "stage2": None,
        }

        any_toxic = overall_prediction == "toxic" or any(
            r["stage1"]["prediction"] == "toxic" for r in results
        )

        if any_toxic:
            # Stage 2 dijalankan untuk semua kelompok dalam satu batch:
            # dipakai per kelompok yang toxic dan untuk rata-rata gabungan.
            model, tokenizer = self.load_model("metadata_political_s2")
            probs2 = torch.sigmoid(model(**encode(tokenizer, all_idx)).logits)

            if probs2.shape[-1] != len(self.stage2_labels):
                raise ValueError(
                    "Jumlah output Stage 2 tidak sama dengan jumlah label. "
                    f"Output model: {probs2.shape[-1]}, label: {len(self.stage2_labels)}."
                )

            def stage2_result(probabilities):
                return {
                    "predictions": [
                        label for label, p in probabilities.items()
                        if p >= settings.STAGE2_THRESHOLD
                    ],
                    "probabilities": probabilities,
                }

            for i, r in enumerate(results):
                if r["stage1"]["prediction"] == "toxic":
                    r["stage2"] = stage2_result({
                        label: float(probs2[i][j].item())
                        for j, label in enumerate(self.stage2_labels)
                    })

            if overall_prediction == "toxic":
                mean2 = probs2.mean(dim=0)
                overall["stage2"] = stage2_result({
                    label: float(mean2[j].item())
                    for j, label in enumerate(self.stage2_labels)
                })

        return {"overall": overall, "groups": results}


model_service = ModelService()
