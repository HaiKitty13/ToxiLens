import type { PredictionResult } from '@/types/api';

/** Raw group values understood by the best model, plus 'none' for "prefer not to say". */
export type VoteChoice = 'none' | '1' | '2' | '3' | 'Tidak Memilih';

export interface VoteOption {
  value: VoteChoice;
  /** Short chip label. */
  label: string;
  /** Candidate pair, shown under the chips once selected. */
  detail: string;
  /** Plural name of the annotator group, e.g. for "as … would see it". */
  group: string;
}

/** The three candidate pairs of the 14 February 2024 Indonesian presidential election, in ballot order. */
export const VOTE_OPTIONS: VoteOption[] = [
  { value: '1', label: 'Paslon 1', detail: 'Anies Baswedan – Muhaimin Iskandar', group: 'Paslon 1 voters' },
  { value: '2', label: 'Paslon 2', detail: 'Prabowo Subianto – Gibran Rakabuming Raka', group: 'Paslon 2 voters' },
  { value: '3', label: 'Paslon 3', detail: 'Ganjar Pranowo – Mahfud MD', group: 'Paslon 3 voters' },
  { value: 'Tidak Memilih', label: 'Did not vote', detail: 'Did not vote (golput)', group: 'Non-voters' },
  { value: 'none', label: 'Skip', detail: 'No vote chosen: the result averages all four groups', group: 'All groups' },
];

export function voteOption(value: VoteChoice): VoteOption {
  return VOTE_OPTIONS.find((o) => o.value === value) ?? VOTE_OPTIONS[VOTE_OPTIONS.length - 1];
}

/**
 * The result to show as the main verdict: the best model's prediction for the chosen
 * group, or the overall prediction (average over all groups) when no vote is chosen.
 */
export function resultForVote(result: PredictionResult, vote: VoteChoice): { result: PredictionResult; byGroup: boolean } {
  if (vote === 'none') return { result, byGroup: false };

  const g = result.groups?.find((x) => x.group === vote);
  if (!g) return { result, byGroup: false };

  const toxic = g.label === 'toxic';
  const p = g.toxicProbability;
  const stage1 = [
    { key: 'toxic', label: 'Toxic', score: p, detected: toxic },
    { key: 'non_toxic', label: 'Non-Toxic', score: 1 - p, detected: !toxic },
  ].sort((a, b) => b.score - a.score);

  return {
    byGroup: true,
    result: {
      ...result,
      label: g.label,
      rawLabel: g.label,
      confidence: toxic ? p : 1 - p,
      stage1Probabilities: stage1,
      stage2Available: toxic,
      categories: g.categories,
    },
  };
}
