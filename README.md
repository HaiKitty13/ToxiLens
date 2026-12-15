# ToxiLens

Indonesian toxicity detection web app, trained on online discourse from the **2024 Indonesian presidential election** period, built on the best model from our thesis, **IndoBERTweet with selected metadata (the annotator's 2024 presidential vote)**, run as a **two-stage classification** pipeline (toxic or not, then which types of toxicity).

🌐 **Live demo:** [ToxiLens Web App](<https://toxilens-frontend-production.up.railway.app/>)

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
- **IndoBERTweet with selected metadata** is the best model in the research: at the group level, toxic-class F1 **0.68** and macro-F1 **0.77** in Stage 1, and macro-F1 **0.58** in Stage 2. It is the most stable metadata strategy on new annotators and beats GPT-6 Luna (zero-shot) in Stage 1 (0.77 vs. 0.72).

The app serves only that best model. It predicts each text once for every political-preference group (Paslon 1, 2, 3, did not vote); when the user picks no group, the four groups' probabilities are averaged into one prediction, as in the thesis's text-level evaluation. The other configurations are documented on the Research and Model pages.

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
├── backend/    # FastAPI app (routes, services, model loading)
└── frontend/   # React + Vite client
```

## Getting Started

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # Linux / macOS
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Create `backend/.env` with the variables defined in `app/config.py`, including:
app info (`APP_NAME`, `APP_VERSION`, `APP_ENV`, `DEBUG`, `HOST`, `PORT`), `HF_TOKEN`, the Hugging Face model IDs (`MODEL_*` and `NUSABERT_*`), model settings (`MAX_LENGTH`, `STAGE2_THRESHOLD`, `TOXIC_LABEL_INDEX`, `MODEL_DEVICE`), `FRONTEND_URL`, and dataset settings (`REPO`, `BASE_URL`).

Swagger UI is available at `http://localhost:8000/docs`.

Or run with Docker:

```bash
cd backend
docker build -t toxilens-backend .
docker run -p 8000:8000 --env-file .env toxilens-backend
```

### Frontend

```bash
cd frontend
cp .env.example .env          # set VITE_API_BASE_URL (default: http://localhost:8000)
npm install
npm run dev
```

## API Overview

| Endpoint | Description |
|---|---|
| `GET /health` | Health check and loaded models |
| `POST /api/v1/predict/metadata-political/groups` | Best model for all four political-preference groups plus the averaged `overall` prediction: **used by the app** |
| `POST /api/v1/predict/metadata-political` | Best model for one group (`metadata.president_vote_leaning`: `1`, `2`, `3`, or `Tidak Memilih`) |
| `/api/dataset/*` | Dataset profile, summary, and preview |
| `/api/eda/*` | Exploratory data analysis endpoints |
| `GET /api/eda/wordcloud?label=toxic&mode=frequent` | Word cloud PNG (Python `wordcloud`); `label`: `toxic`/`non_toxic`, `mode`: `frequent`/`distinctive` |

Example request and response for the app's endpoint:

```bash
curl -X POST http://localhost:8000/api/v1/predict/metadata-political/groups \
  -H "Content-Type: application/json" \
  -d '{"text": "Pendukung paslon sebelah memang goblok semua"}'
```

```json
{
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

- Models are downloaded from Hugging Face on first request, so the first prediction may be slow.
- `MODEL_DEVICE=auto` uses CUDA when available, otherwise CPU.
- The best model's repos default to `evelnap/indobertweet-meta-terpilih-president` (Stage 1) and `evelnap/indobertweet-meta-terpilih-president-stg2` (Stage 2); override them with `MODEL_POLITICAL_S1` / `MODEL_POLITICAL_S2`. Its metadata segment is `Preferensi politik: {group}.`
- Only the two models the app uses are registered (selected metadata Stage 1 and Stage 2), so no other model can be loaded and the other research `MODEL_*` / `NUSABERT_*` env vars are no longer needed.
- Both are preloaded in the background at startup (`PRELOAD_MODELS`, default `metadata_political_s1,metadata_political_s2`; unknown keys are skipped). Set it to an empty value to load each model only on its first request.
- Never commit `.env` files.
