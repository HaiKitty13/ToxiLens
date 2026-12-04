# ToxiLens

Indonesian toxicity detection web app built on the best model from our thesis: **IndoBERTweet with the text-only strategy**, run as a **two-stage classification** pipeline (toxic or not, then which types of toxicity).

🌐 **Live demo:** [ToxiLens Web App](<https://toxilens-frontend-production.up.railway.app/>)

## About

ToxiLens is the web application for the thesis *Klasifikasi Ujaran Kebencian Berbahasa Indonesia Menggunakan Model BERT dengan Analisis Bias Anotator pada Dataset IndoDiscourse* (Data Science Program, Universitas Bina Nusantara).

Indonesian online language is hard to moderate automatically: people write informally, use abbreviations, mix in regional languages, and lean on sarcasm. Judging toxicity is also subjective, since it depends on the annotator's background, and a single majority-vote label hides those differences.

Using the **IndoDiscourse** dataset (Susanto et al., 2025; 28,477 texts, 32 annotators), the research compared three strategies with **IndoBERTweet** and **NusaBERT**:

- **Text-only:** the model sees only the text; the label is the majority vote of all annotators.
- **Selected metadata:** the text plus the annotator's segmented domicile (Jabodetabek / outside Jabodetabek), the attribute picked by a divisiveness analysis.
- **Full metadata:** the text plus all ten annotator attributes.

Key findings:

- Selected metadata gave **no significant improvement** over text-only at any evaluation level, including on minority judgments.
- Full metadata scored highest, but every attribute combination belongs to a single annotator, so the model learns to recognize individual annotators rather than demographic groups. It cannot be applied to new text, where no annotator is known.
- **IndoBERTweet text-only** was chosen as the final model: macro-F1 **0.77** in Stage 1 (toxic-class F1 0.67) and **0.54** in Stage 2. It also beats GPT-6 Luna (zero-shot) in Stage 1 (0.77 vs. 0.74).

The app serves only that final model. The other configurations are documented on the Research and Model pages.

## Features

- **Model Prediction:** classify any Indonesian text with IndoBERTweet text-only
  - Stage 1 verdict with a confidence gauge; Stage 2 toxicity categories as a bar chart (Stage 2 runs only on toxic texts)
  - Example texts, <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to predict, a list of recent predictions, and a warning when the text changes after a result
- **Research Description:** background, research questions, method, results of all strategies, the LLM comparison, and conclusions
- **Model Description:** two-stage architecture, the strategies, IndoBERTweet vs. NusaBERT, training setup, and the deployed model's hyperparameters and classification reports
- **Dataset Description:** IndoDiscourse overview, preprocessing and re-annotation steps, and EDA charts
- Light and dark mode, responsive layout

## Tech Stack

| Part | Stack |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, shadcn/ui charts (Recharts), Motion, anime.js |
| Backend | FastAPI, PyTorch, Hugging Face Transformers |
| Model in the app | IndoBERTweet text-only, Stage 1 and Stage 2 (hosted on Hugging Face) |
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
| `POST /api/v1/predict/text-only` | IndoBERTweet text-only prediction: **the endpoint the app uses** |
| `/api/v1/predict/*` (other routes) | IndoBERTweet metadata predictions (research only, not used by the app) |
| `/api/v1/nusabert/predict/*` | NusaBERT predictions (research only, not used by the app) |
| `/api/dataset/*` | Dataset profile, summary, and preview |
| `/api/eda/*` | Exploratory data analysis endpoints |

Example request and response for the app's endpoint:

```bash
curl -X POST http://localhost:8000/api/v1/predict/text-only \
  -H "Content-Type: application/json" \
  -d '{"text": "Pendukung paslon sebelah memang goblok semua"}'
```

```json
{
  "mode": "text_only",
  "stage1": { "prediction": "toxic", "confidence": 0.95, "probabilities": { "non_toxic": 0.05, "toxic": 0.95 } },
  "stage2": { "predictions": ["insults", "profanity_obscenity"], "probabilities": { "insults": 0.93, "identity_attack": 0.14, "threat_incitement_to_violence": 0.02, "profanity_obscenity": 0.74, "sexually_explicit": 0.01 } }
}
```

`stage2` is `null` when the text is classified as non-toxic.

## Notes

- Models are downloaded from Hugging Face on first request, so the first prediction may be slow.
- `MODEL_DEVICE=auto` uses CUDA when available, otherwise CPU.
- The backend still loads and serves the research models (metadata strategies and NusaBERT); only the frontend is limited to the final model.
- Never commit `.env` files.
