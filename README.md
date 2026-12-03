# ToxiLens

Indonesian toxicity detection web app using a **two-stage classification** pipeline built on **IndoBERTweet** and **NusaBERT**, with optional annotator metadata (e.g. domicile) as model input.

🌐 **Live demo:** [ToxiLens Web App](<FRONTEND_DEPLOYMENT_URL>)
🔌 **API:** [ToxiLens API Docs](<BACKEND_DEPLOYMENT_URL>/docs)

## About

ToxiLens is the web application for a thesis on detecting toxic content in Indonesian social media text. Indonesian online language is hard to moderate automatically: people write informally, use abbreviations, mix in regional languages, and lean on sarcasm. Judging toxicity is also subjective, since it depends on the annotator's background, and a single majority-vote label hides those differences.

Using the **IndoDiscourse** dataset (Susanto et al., 2025), the research compares two strategies:

- **Text-only:** the model sees only the input text.
- **Metadata:** the model also receives annotator demographic context (the full metadata set, or domicile only). This tests whether the context helps capture minority judgments that majority voting discards.

The app lets you try both strategies with IndoBERTweet and NusaBERT models side by side. It also presents the dataset, the exploratory data analysis, and the research background behind the models.

## Features

- Toxicity prediction with text-only, full-metadata, and domicile-only models
- Two-stage classification (Stage 1 + Stage 2 with configurable threshold)
- Dataset description and exploratory data analysis (EDA) dashboards
- Model and research overview pages, plus in-app API documentation

## Tech Stack

| Part | Stack |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, Recharts |
| Backend | FastAPI, PyTorch, Hugging Face Transformers |
| Models | IndoBERTweet, NusaBERT (hosted on Hugging Face) |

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

| Prefix | Description |
|---|---|
| `GET /health` | Health check and loaded models |
| `/api/v1/predict/*` | IndoBERTweet predictions (text-only, metadata, metadata-full) |
| `/api/v1/nusabert/predict/*` | NusaBERT predictions (text-only, metadata-full, metadata-domicile) |
| `/api/dataset/*` | Dataset profile, summary, and preview |
| `/api/eda/*` | Exploratory data analysis endpoints |

## Notes

- Models are downloaded from Hugging Face on first request, so the first prediction may be slow.
- `MODEL_DEVICE=auto` uses CUDA when available, otherwise CPU.
- Never commit `.env` files.
