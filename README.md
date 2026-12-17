# ToxiLens

Web app for detecting toxicity in Indonesian text, trained on online discourse from the **2024 Indonesian presidential election** period.

It runs the best model from our thesis, **IndoBERTweet with selected metadata** (the annotator's 2024 presidential vote), in **two stages**: first whether a text is toxic, then which types of toxicity it contains.

🌐 **Live demo:** [ToxiLens Web App](https://toxilens-frontend-production.up.railway.app/)

## About

ToxiLens is the web application for the thesis *Klasifikasi Toksisitas Teks Berbahasa Indonesia Menggunakan Model BERT dengan Analisis Metadata Anotator pada Dataset IndoDiscourse* (Data Science Program, Universitas Bina Nusantara).

Indonesian online language is hard to moderate automatically: people write informally, use abbreviations, mix in regional languages, and lean on sarcasm. Judging toxicity is also subjective, since it depends on the annotator's background, and a single majority-vote label hides those differences.

Using the **IndoDiscourse** dataset (Susanto et al., 2025; 28,477 texts, 32 annotators), the research first analyzed which annotator attribute most influences toxicity labels (GLMM with ICC, odds ratios, and Wald Type III tests with Benjamini–Hochberg correction), then compared three strategies with **IndoBERTweet** and **NusaBERT**:

- **Text-only:** the model sees only the text; the label is the majority vote of all annotators.
- **Selected metadata:** the text plus the annotator's political preference (presidential candidate 1, 2, 3, or did not vote), the attribute picked by the GLMM analysis.
- **Full metadata:** the text plus all ten annotator attributes.

Key findings:

- 26.78% of the variance in Stage 1 labels comes from annotators. **Political preference** is significant on three of five targets after correction and is the selected attribute.
- Full metadata scored highest in the main evaluation, but every attribute combination belongs to a single annotator. On annotators left out of training its toxic-class F1 drops by about 0.15, so it learns individual annotators rather than demographic groups.
- **IndoBERTweet with selected metadata** is the best model in the research: at the group level, toxic-class F1 **0.68** and macro-F1 **0.77** in Stage 1, and macro-F1 **0.58** in Stage 2. It is the most stable metadata strategy on new annotators. Against GPT-6 Luna (zero-shot), its macro-F1 is higher in Stage 1 (0.77 vs. 0.72) and slightly lower in Stage 2 (0.58 vs. 0.59).

The app serves only that best model. It predicts each text once for every political-preference group (Paslon 1, 2, 3, did not vote); when the user picks no group, the four groups' probabilities are averaged into one prediction. This differs slightly from the thesis's text-level evaluation, which averages only the groups that have annotators for a given text; a new text has none, so the app always uses all four. The other configurations are documented on the Research and Model pages.

## Features

- **Model Prediction:** classify any Indonesian text with IndoBERTweet selected metadata
  - Stage 1 verdict with a confidence gauge; Stage 2 toxicity categories as a bar chart (Stage 2 runs only on toxic texts)
  - Optional "Your 2024 presidential vote" picker (Paslon 1, 2, 3, did not vote) that shows the prediction for that voter group; without a choice, the average over all groups. The choice stays in the browser.
  - Verdict, toxic probability, and categories for every voter group, with the user's group highlighted and a note when groups disagree
  - Example texts, a list of recent predictions, and a warning when the text changes after a result
- **Research Description:** background, research questions, hypotheses, method, metadata selection analysis, results of all strategies at three evaluation levels, the new-annotator test, the LLM comparison, conclusions, and limitations
- **Model Description:** two-stage architecture, the strategies, IndoBERTweet vs. NusaBERT, training setup, and the deployed model's hyperparameters and classification reports
- **Dataset Description:** IndoDiscourse overview, preprocessing and re-annotation steps, and EDA: label and category distributions, a word cloud (most distinctive or most frequent words per class), text length, toxicity by topic, toxic votes by political preference, and inter-annotator agreement
- Light and dark mode, responsive layout

## Tech Stack

| Part | Stack |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, shadcn/ui charts (Recharts), Motion, anime.js |
| Backend | FastAPI, PyTorch, Hugging Face Transformers |
| Model in the app | IndoBERTweet selected metadata (political preference), Stage 1 and Stage 2 (hosted on Hugging Face) |
| Deployment | Railway (frontend and backend), Docker |

## Project Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── main.py        # FastAPI app, CORS, startup preload
│   │   ├── config.py      # Environment variables
│   │   ├── routes/        # Prediction, dataset, and EDA endpoints
│   │   ├── services/      # Model loading and inference, dataset, EDA
│   │   └── utils.py       # Text preprocessing (same as in training)
│   ├── dockerfile
│   └── requirements.txt
└── frontend/
    └── src/
        ├── pages/         # Research, Prediction, Model, and Dataset pages
        ├── components/
        ├── config/        # API endpoints, model label, example texts
        └── data/          # Research, model, and dataset content
```

See [frontend/README.md](frontend/README.md) for where to change things in the frontend.

## Getting Started

**Requirements:** Python 3.11 (the version used in Docker) and Node.js 20.19+ or 22.12+.

### 1. Backend

Create `backend/.env`:

```env
APP_NAME=ToxiLens API
APP_VERSION=1.0.0
APP_ENV=development
DEBUG=True
HOST=127.0.0.1
PORT=8000

HF_TOKEN=your_hugging_face_token

MAX_LENGTH=128
STAGE2_THRESHOLD=0.5
TOXIC_LABEL_INDEX=1
MODEL_DEVICE=auto

FRONTEND_URL=http://localhost:5173

REPO=komangytri/indonesia-hatespeech-tweet-with-metadata
BASE_URL=https://huggingface.co/datasets/komangytri/indonesia-hatespeech-tweet-with-metadata/resolve/main
```

All of these are required: the server does not start if one is missing. Write them without spaces around `=` and without quotes, so the same file also works with Docker.

Then install and run:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # Linux / macOS
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API runs at `http://localhost:8000`, with Swagger UI at `http://localhost:8000/docs`.

Or run it with Docker:

```bash
cd backend
docker build -f dockerfile -t toxilens-backend .
docker run -p 8000:8000 --env-file .env toxilens-backend
```

### 2. Frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env          # VITE_API_BASE_URL, default http://localhost:8000
npm install
npm run dev
```

Open `http://localhost:5173`. Use `npm run build` for a production build.

### Configuration

| Variable | Description |
|---|---|
| `HF_TOKEN` | Hugging Face token used to download the models |
| `MAX_LENGTH` | Maximum number of input tokens |
| `STAGE2_THRESHOLD` | Minimum probability for a Stage 2 category to be predicted |
| `TOXIC_LABEL_INDEX` | Index of the toxic class in the Stage 1 output (`0` or `1`) |
| `MODEL_DEVICE` | `auto` (CUDA when available, otherwise CPU), `cpu`, or `cuda` |
| `FRONTEND_URL` | Frontend origin allowed by CORS; must match the URL opened in the browser |
| `REPO` | Hugging Face dataset repo used by the dataset and EDA endpoints |
| `MODEL_POLITICAL_S1` | Optional. Stage 1 model, default `evelnap/indobertweet-meta-terpilih-president` |
| `MODEL_POLITICAL_S2` | Optional. Stage 2 model, default `evelnap/indobertweet-meta-terpilih-president-stg2` |
| `PRELOAD_MODELS` | Optional. Models loaded at startup, default `metadata_political_s1,metadata_political_s2`; leave empty to load each on first use |
| `MAX_LOADED_MODELS` | Optional. Maximum number of models kept in memory, default `4` |

## API Overview

| Endpoint | Description |
|---|---|
| `GET /health` | Server status, device, loaded models, and preload status |
| `POST /api/v1/predict/metadata-political/groups` | Predictions for all four political-preference groups plus the averaged `overall` prediction (**used by the app**) |
| `POST /api/v1/predict/metadata-political` | Prediction for one group, set in `metadata.president_vote_leaning`: `"1"`, `"2"`, `"3"`, or `"Tidak Memilih"` (did not vote) |
| `GET /api/dataset/*` | Dataset profile, summary, label and category distributions, demographics, and preview |
| `GET /api/eda/*` | Exploratory data analysis: toxicity, categories, text length, words, topics, agreement, and demographics |
| `GET /api/eda/wordcloud` | Word cloud PNG; `label`: `toxic` or `non_toxic`, `mode`: `frequent` or `distinctive` |

The full list with parameters is in Swagger UI (`/docs`).

Example request:

```bash
curl -X POST http://localhost:8000/api/v1/predict/metadata-political/groups \
  -H "Content-Type: application/json" \
  -d '{"text": "Pendukung paslon sebelah memang goblok semua"}'
```

Example response (shortened, values are illustrative):

```json
{
  "text": "Pendukung paslon sebelah memang goblok semua",
  "mode": "metadata_political",
  "overall": {
    "stage1": { "prediction": "toxic", "confidence": 0.78, "probabilities": { "non_toxic": 0.22, "toxic": 0.78 } },
    "stage2": { "predictions": ["insults"], "probabilities": { "insults": 0.88, "identity_attack": 0.25, "...": 0.0 } }
  },
  "groups": [
    { "group": "1", "stage1": { "prediction": "non-toxic", "...": "..." }, "stage2": null },
    { "group": "2", "stage1": { "prediction": "toxic", "...": "..." }, "stage2": { "predictions": ["insults"], "...": "..." } }
  ]
}
```

`overall` averages the four groups' probabilities. A `stage2` is `null` when its Stage 1 prediction is non-toxic.

## Notes

- Both models are downloaded from Hugging Face and loaded in the background when the server starts. Predictions made before that finishes are slow; check `preload_status` in `GET /health`.
- The first EDA request after a restart can also be slow, because the statistics are computed from the full dataset and then cached.
- Never commit `.env` files.

## Dataset Reference

Susanto, L., Wijanarko, M., Pratama, P., Tang, Z., Akyas, F., Hong, T., Idris, I., Aji, A., & Wijaya, D. (2025). A Multi-Labeled Dataset for Indonesian Discourse: Examining Toxicity, Polarization, and Demographics Information. *Findings of the Association for Computational Linguistics: ACL 2025*, 18863–18890.
