import { useCallback, useRef, useState } from 'react';
import { ApiError, predict, toApiError } from '@/services/api';
import type { PredictionResult, RequestStatus } from '@/types/api';

interface PredictionState {
  status: RequestStatus;
  result: PredictionResult | null;
  error: ApiError | null;
}

const INITIAL: PredictionState = {
  status: 'idle',
  result: null,
  error: null,
};

export function usePrediction() {
  const [state, setState] = useState<PredictionState>(INITIAL);
  const requestId = useRef(0);

  const submit = useCallback(async (text: string) => {
    const id = ++requestId.current;

    setState({ status: 'loading', result: null, error: null });

    try {
      const result = await predict(text);
      if (id !== requestId.current) return;
      setState({ status: 'success', result, error: null });
    } catch (err) {
      if (id !== requestId.current) return;
      setState({ status: 'error', result: null, error: toApiError(err) });
    }
  }, []);

  /** Show an already-known result (e.g. from history) without calling the API. */
  const show = useCallback((result: PredictionResult) => {
    requestId.current++;
    setState({ status: 'success', result, error: null });
  }, []);

  const reset = useCallback(() => {
    requestId.current++;
    setState(INITIAL);
  }, []);

  return {
    ...state,
    submit,
    show,
    reset,
  };
}
