/* -------------------------------------------------------------------------- */
/* Base URL                                                                   */
/* -------------------------------------------------------------------------- */

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;

export const API_BASE_URL: string = (
  rawBaseUrl?.trim() || 'http://localhost:8000'
).replace(/\/+$/, '');

export const REQUEST_TIMEOUT_MS = 30_000;

/* -------------------------------------------------------------------------- */
/* Endpoint Types                                                             */
/* -------------------------------------------------------------------------- */

export type HttpMethod = 'GET' | 'POST';

export interface EndpointConfig {
  method: HttpMethod;
  path: string;
  title: string;
  description: string;
}

/* -------------------------------------------------------------------------- */
/* Prediction Endpoints                                                       */
/* -------------------------------------------------------------------------- */

/** ToxiLens only serves the best model: IndoBERTweet with the text-only strategy. */
export const ENDPOINTS = {
  predict: {
    method: 'POST',
    path: '/api/v1/predict/text-only',
    title: 'Text-Only Prediction',
    description:
      'Classifies the input text with IndoBERTweet (text-only), without any annotator metadata.',
  },
  health: {
    method: 'GET',
    path: '/health',
    title: 'API Health Check',
    description:
      'Returns a simple response confirming that the API is reachable.',
  },
} as const satisfies Record<string, EndpointConfig>;

export type EndpointKey = keyof typeof ENDPOINTS;

export function getEndpointConfig(key: EndpointKey): EndpointConfig {
  return ENDPOINTS[key];
}

export function endpointUrl(key: EndpointKey): string {
  return `${API_BASE_URL}${ENDPOINTS[key].path}`;
}

/* -------------------------------------------------------------------------- */
/* Dataset and EDA Endpoints                                                  */
/* -------------------------------------------------------------------------- */

export const DATASET_ENDPOINTS = {
  summary: {
    method: 'GET',
    path: '/api/dataset/summary',
    title: 'Dataset Summary',
    description: 'Returns the overall dataset statistics.',
  },
  overview: {
    method: 'GET',
    path: '/api/eda/overview',
    title: 'EDA Overview',
    description: 'Returns annotation coverage and annotator statistics.',
  },
  demographics: {
    method: 'GET',
    path: '/api/eda/demographics',
    title: 'Annotator Demographics',
    description: 'Returns annotator demographic distributions.',
  },
} as const satisfies Record<string, EndpointConfig>;

export type DatasetEndpointKey = keyof typeof DATASET_ENDPOINTS;

export function getDatasetEndpointConfig(
  key: DatasetEndpointKey,
): EndpointConfig {
  return DATASET_ENDPOINTS[key];
}

export function datasetEndpointUrl(
  key: DatasetEndpointKey,
): string {
  const endpoint = getDatasetEndpointConfig(key);
  return `${API_BASE_URL}${endpoint.path}`;
}

export const EDA_ENDPOINTS = {
  toxicity: {
    method: 'GET',
    path: '/api/eda/toxicity',
    title: 'Toxicity Distribution',
    description: 'Tweet-level and annotation-level toxicity distribution.',
  },
  categories: {
    method: 'GET',
    path: '/api/eda/categories',
    title: 'Toxicity Category Distribution',
    description: 'Distribution of Stage 2 toxicity categories.',
  },
} as const;

export type EDAEndpointKey = keyof typeof EDA_ENDPOINTS;

export function edaEndpointUrl(key: EDAEndpointKey): string {
  return `${API_BASE_URL}${EDA_ENDPOINTS[key].path}`;
}

/* -------------------------------------------------------------------------- */
/* Prediction Response Configuration                                         */
/* -------------------------------------------------------------------------- */

export const RESPONSE_FIELDS = {
  stage1: 'stage1',
  stage2: 'stage2',
  prediction: 'prediction',
  confidence: 'confidence',
  probabilities: 'probabilities',
  stage2Predictions: 'predictions',
} as const;

export const CATEGORY_HIGHLIGHT_THRESHOLD = 0.5;

export const MAX_TEXT_LENGTH = 500;
