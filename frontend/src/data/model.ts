import type { LucideIcon } from 'lucide-react';
import { Brain, FileText, Layers, ScanText, Tags, Vote } from 'lucide-react';

/** Static content for the Model Description page. */

export const SYSTEM_OVERVIEW =
  'ToxiLens detects toxic language in Indonesian text with a two-stage hierarchical pipeline built on BERT-based encoders (Devlin et al., 2019). Stage 1 decides whether a text is toxic; Stage 2 identifies which of five toxicity types it contains. Each encoder was trained with three strategies: text-only, selected metadata (political preference), and full metadata. ToxiLens runs the best of these, IndoBERTweet with selected metadata, once for each political-preference group; without a chosen group, the four groups’ probabilities are averaged into one prediction.';

export interface PipelineNode {
  id: string;
  title: string;
  detail: string;
  icon: LucideIcon;
}

export const PIPELINE: PipelineNode[] = [
  { id: 'input', title: 'Input text', detail: 'Indonesian text, preprocessed the same way as the training data (metadata strategies also add annotator attributes).', icon: FileText },
  { id: 'encoder', title: 'Transformer encoder', detail: 'IndoBERTweet (used in ToxiLens) or NusaBERT turns the input into a contextual representation.', icon: Brain },
  { id: 'stage1', title: 'Stage 1', detail: 'Binary classification: Toxic or Non-Toxic.', icon: ScanText },
  { id: 'stage2', title: 'Stage 2', detail: 'Multi-label classification of five toxicity types.', icon: Tags },
];

export interface StageInfo {
  stage: string;
  title: string;
  task: string;
  output: string;
  points: string[];
}

export const STAGES: StageInfo[] = [
  {
    stage: 'Stage 1',
    title: 'Binary classification',
    task: 'Classifies the input text as Toxic or Non-Toxic.',
    output: 'Two outputs turned into probabilities with softmax',
    points: [
      'Weighted cross-entropy loss gives more weight to errors on the minority (toxic) class',
      'Non-toxic class undersampled to a 1 toxic : 3 non-toxic ratio',
      'Evaluated mainly with toxic-class F1 and macro-F1',
    ],
  },
  {
    stage: 'Stage 2',
    title: 'Multi-label classification',
    task: 'Identifies the toxicity types in texts labeled toxic: insults, identity attack, threat / incitement to violence, profanity / obscenity, and sexually explicit.',
    output: 'Five outputs, each turned into a probability with sigmoid',
    points: [
      'Binary cross-entropy treats each type as a separate binary decision',
      'Random oversampling of the training data for rarer types',
      'A text can belong to several types at once, or none',
    ],
  },
];

export interface VariantInfo {
  id: string;
  title: string;
  icon: LucideIcon;
  summary: string;
  usesText: boolean;
  metadata: string;
}

export const VARIANTS: VariantInfo[] = [
  {
    id: 'text-only',
    title: 'Text-Only',
    icon: FileText,
    summary: 'Trained on text alone, with one row per text and the majority vote of all annotators as the label.',
    usesText: true,
    metadata: 'None',
  },
  {
    id: 'metadata-full',
    title: 'Full Metadata',
    icon: Layers,
    summary: 'Receives all ten annotator attributes plus the text. One row per text–annotator pair, labeled with that annotator’s own judgment.',
    usesText: true,
    metadata: 'All ten attributes',
  },
  {
    id: 'metadata-selected',
    title: 'Selected Metadata (Best)',
    icon: Vote,
    summary: 'Receives the annotator’s political preference (candidate 1, 2, 3, or did not vote), the attribute chosen by the GLMM analysis, plus the text. One row per text–group pair, labeled by the group’s majority vote. Best model in the research and the model running in ToxiLens.',
    usesText: true,
    metadata: 'Political preference',
  },
];

export const METADATA_INCORPORATION = {
  intro: 'BERT accepts two text segments in one input, separated by a [SEP] token. Metadata strategies use this to pass annotator attributes alongside the text (Devlin et al., 2019).',
  steps: [
    'Annotator metadata is written as text and placed in the first input segment.',
    'The text to classify is placed in the second segment, after the [SEP] token.',
    'The [CLS] representation of the combined input feeds the Stage 1 and Stage 2 classification heads.',
  ],
};

export interface ArchitectureCard {
  title: string;
  checkpoint: string;
  body: string;
}

export const ARCHITECTURE_CARDS: ArchitectureCard[] = [
  {
    title: 'IndoBERTweet',
    checkpoint: 'indolem/indobertweet-base-uncased',
    body: 'The first large pretrained model for Indonesian Twitter text (Koto et al., 2021). It continues IndoBERT pre-training on 26 million Indonesian tweets, a domain-adaptive approach that consistently improves downstream tasks (Gururangan et al., 2020), and uses a domain-specific vocabulary of 31,984 WordPiece tokens, so slang, abbreviations, and informal terms are represented well. BERT-base architecture: 12 layers, hidden size 768, 12 attention heads.',
  },
  {
    title: 'NusaBERT',
    checkpoint: 'LazarusNLP/NusaBERT-base',
    body: 'A multilingual model for Indonesia’s language diversity, where speakers often mix Indonesian with regional and foreign languages (Aji et al., 2022; Wongso et al., 2025). It continues IndoBERT pre-training on about 28.4 million documents in 13 languages, including Indonesian, Javanese, Sundanese, Acehnese, Minangkabau, Banjar, and Balinese, and expands the vocabulary from 30,521 to 32,032 tokens. The base variant has about 111 million parameters.',
  },
];

export const ENCODER_STEPS: { title: string; detail: string }[] = [
  { title: 'Tokenization', detail: 'WordPiece splits text into subword tokens, with [CLS] at the start and [SEP] between segments.' },
  { title: 'Embeddings', detail: 'Token, segment, and position embeddings are summed into the input representation.' },
  { title: 'Transformer layers', detail: '12 bidirectional self-attention encoder layers (Vaswani et al., 2017) build context-aware representations.' },
  { title: 'Classification heads', detail: 'The [CLS] representation produces the Stage 1 and Stage 2 predictions.' },
];

export interface HyperparameterRow {
  name: string;
  range: string;
}

/** Tabel 3.2: Optuna (TPE) search space, 10 trials per configuration. */
export const HYPERPARAMETER_SPACE: HyperparameterRow[] = [
  { name: 'Learning rate', range: '8e-6 – 6e-5' },
  { name: 'Batch size', range: '8, 16, 32' },
  { name: 'Epochs', range: '3 – 8' },
  { name: 'Warmup ratio', range: '0 – 0.2' },
  { name: 'Learning rate scheduler', range: 'Linear, cosine' },
  { name: 'Dropout', range: '0.1 – 0.3' },
  { name: 'Weight decay', range: '0 – 0.1' },
  { name: 'Frozen layers', range: '0 – 6' },
  { name: 'Freeze embeddings', range: 'True, False' },
  { name: 'Class weight (α)', range: '0.3 – 1' },
];

export const TRAINING_NOTES = [
  '3 strategies × 2 pretrained models × 2 stages = 12 model configurations, each tuned separately.',
  'Hyperparameters are tuned with Optuna’s Tree-structured Parzen Estimator (TPE), 10 trials per configuration, selected on validation performance.',
  'Early stopping halts training when the validation metric does not improve for two consecutive epochs.',
  'A Median Pruner stops trials performing below the median of previous trials, after the first five trials and the second epoch.',
  'Data is split 70% / 10% / 20% (train / validation / test), stratified, with identical texts grouped so no text appears in both training and test data.',
];

export interface BestModelParam {
  name: string;
  stage1: string;
  stage2: string;
}

/** Lampiran 5: tuned hyperparameters of the deployed model (IndoBERTweet, selected metadata). */
export const BEST_MODEL_PARAMS: BestModelParam[] = [
  { name: 'Learning rate', stage1: '2.66e-5', stage2: '3.71e-5' },
  { name: 'Batch size', stage1: '8', stage2: '8' },
  { name: 'Epochs', stage1: '8', stage2: '3' },
  { name: 'Warmup ratio', stage1: '0.1839', stage2: '0.1828' },
  { name: 'LR scheduler', stage1: 'Linear', stage2: 'Linear' },
  { name: 'Dropout', stage1: '0.1552', stage2: '0.1928' },
  { name: 'Weight decay', stage1: '0.0241', stage2: '0.0380' },
  { name: 'Frozen layers', stage1: '0', stage2: '1' },
  { name: 'Freeze embeddings', stage1: 'False', stage2: 'False' },
  { name: 'Class weight (α)', stage1: '0.4325', stage2: '–' },
  { name: 'Best validation score', stage1: '0.7042 (F1 toxic)', stage2: '0.5793 (macro-F1)' },
];

export interface CategoryReportRow {
  label: string;
  precision: number;
  recall: number;
  f1: number;
  support: number;
}

/** Tabel 4.13 and 4.15: test-set classification report of the deployed model (text–group pairs). */
export const BEST_MODEL_STAGE1: CategoryReportRow[] = [
  { label: 'Non-Toxic', precision: 0.87, recall: 0.84, f1: 0.85, support: 2104 },
  { label: 'Toxic', precision: 0.65, recall: 0.71, f1: 0.68, support: 906 },
  { label: 'Macro average', precision: 0.76, recall: 0.77, f1: 0.77, support: 3010 },
];

export const BEST_MODEL_STAGE2: CategoryReportRow[] = [
  { label: 'Insults', precision: 0.73, recall: 0.58, f1: 0.65, support: 370 },
  { label: 'Identity Attack', precision: 0.66, recall: 0.84, f1: 0.74, support: 353 },
  { label: 'Threat / Incitement to Violence', precision: 0.32, recall: 0.39, f1: 0.35, support: 38 },
  { label: 'Profanity / Obscenity', precision: 0.5, recall: 0.66, f1: 0.57, support: 125 },
  { label: 'Sexually Explicit', precision: 0.64, recall: 0.53, f1: 0.58, support: 30 },
  { label: 'Macro average', precision: 0.57, recall: 0.6, f1: 0.58, support: 916 },
];
