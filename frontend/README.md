# ToxiLens: Frontend

React + TypeScript + Vite + Tailwind frontend for ToxiLens, an Indonesian toxicity detection app.
Frontend only: it talks to the FastAPI backend in `../backend` and contains no backend code.

The prediction page uses a single model, **IndoBERTweet with selected metadata** (`POST /api/v1/predict/metadata-political/groups`). The research pages still describe every strategy and model from the thesis.

## Run

```bash
npm install
cp .env.example .env     # set VITE_API_BASE_URL
npm run dev
```

## Libraries

| Library | Used for |
|---|---|
| shadcn/ui chart (`src/components/ui/chart.tsx`, on Recharts) | Confidence gauge and Stage 2 category chart; EDA charts |
| Motion (`motion/react`) | State transitions, reveal-on-scroll, chips and list animations |
| anime.js | Number count-up animations (`src/hooks/useCountUp.ts`, `src/components/motion/CountUp.tsx`) |

## Where to change things

| What | File |
|---|---|
| Backend URL | `.env` → `VITE_API_BASE_URL` |
| Endpoint paths, response field mapping, text length limit, Stage 2 highlight threshold | `src/config/api.ts` |
| Model label shown in the app, example sentences | `src/config/modes.ts` |
| Request / response types | `src/types/api.ts` |
| HTTP calls + response normalization | `src/services/api.ts` |
| Prediction page (input, history, shortcuts) | `src/components/prediction/PredictionWorkbench.tsx` |
| Prediction result (verdict gauge, category chart) | `src/components/prediction/ResultPanel.tsx` |
| Dataset figures and text | `src/data/dataset.tsx`, `src/data/dataset-features.ts` |
| Model and research content (taken from the thesis) | `src/data/model.ts`, `src/data/research.ts` |
| References | `src/data/references.ts` |
| Theme colors (light / dark) | `src/index.css` |
