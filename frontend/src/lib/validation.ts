import { MAX_TEXT_LENGTH } from '@/config/api';

export interface ValidationErrors {
  text?: string;
}

export function validatePrediction(text: string): ValidationErrors {
  const errors: ValidationErrors = {};
  const trimmed = text.trim();

  if (trimmed.length === 0) {
    errors.text = 'Please enter some text to analyze.';
  } else if (text.length > MAX_TEXT_LENGTH) {
    errors.text = `Text is too long (maximum ${MAX_TEXT_LENGTH} characters).`;
  }
  return errors;
}

export function hasErrors(errors: ValidationErrors): boolean {
  return Boolean(errors.text);
}
