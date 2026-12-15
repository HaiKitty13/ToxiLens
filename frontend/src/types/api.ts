export interface PredictionRequest {
  text: string;
}

export interface ValidationErrorBody {
  detail: Array<{ loc: Array<string | number>; msg: string; type: string }> | string;
}

export type ToxicityLabel = 'toxic' | 'non-toxic';

export interface CategoryScore {
  key: string;
  label: string;
  score: number;
  detected: boolean;
}

/** One political-preference group as predicted by the best model (IndoBERTweet, selected metadata). */
export interface GroupPrediction {
  /** Raw group value sent to the model: '1', '2', '3' or 'Tidak Memilih'. */
  group: string;
  label: ToxicityLabel;
  toxicProbability: number;
  /** Stage 2 scores; empty when the group's verdict is non-toxic. */
  categories: CategoryScore[];
}

export interface PredictionResult {
  label: ToxicityLabel;
  rawLabel: string;
  confidence: number | null;
  stage1Probabilities: CategoryScore[];
  stage2Available: boolean;
  categories: CategoryScore[];
  /** Per-group predictions of the best model; null when that request failed. */
  groups?: GroupPrediction[] | null;
  raw: unknown;
}

export interface PredictionResponseRaw {
  text?: string;
  mode?: string;
  stage1: {
    prediction: string;
    confidence?: number;
    probabilities?: Record<string, number>;
  };
  /** null when the text is classified as non-toxic */
  stage2: {
    predictions?: string[];
    probabilities?: Record<string, number>;
  } | null;
}

export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'validation' | 'parse';

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

export interface HealthState {
  status: 'checking' | 'online' | 'offline';
  /** Short human readable detail, e.g. HTTP status or error text */
  detail?: string;
}
