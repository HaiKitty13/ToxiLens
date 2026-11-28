import type { LucideIcon } from 'lucide-react';
import { Brain, FileText, Layers, MapPin, ScanText, Tags } from 'lucide-react';

/** Static content for the Model Description page. */

export const SYSTEM_OVERVIEW =
  'ToxiLens detects toxic language in Indonesian text with a two-stage hierarchical pipeline built on BERT-based encoders (Devlin et al., 2019). Stage 1 decides whether a text is toxic; Stage 2 identifies which of five toxicity types it contains. Each encoder is trained with three strategies: text-only, selected metadata (segmented domicile), and full metadata.';

export interface PipelineNode {
  id: string;
  title: string;
  detail: string;
  icon: LucideIcon;
}

export const PIPELINE: PipelineNode[] = [
  { id: 'input', title: 'Input text', detail: 'Indonesian text, preprocessed the same way as the training data, optionally with annotator metadata.', icon: FileText },
  { id: 'encoder', title: 'Transformer encoder', detail: 'IndoBERTweet or NusaBERT turns the input into a contextual representation.', icon: Brain },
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
    summary: 'Trained on text alone, with one row per text and the majority vote of all annotators as the label. Chosen as the final model because it works on new text without annotator information.',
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
    id: 'metadata-domicile',
    title: 'Domicile-Only (Selected)',
    icon: MapPin,
    summary: 'Receives the segmented domicile (Jabodetabek / outside Jabodetabek) plus the text. One row per text–domicile group, labeled by the group’s majority vote.',
    usesText: true,
    metadata: 'Segmented domicile',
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

/** Table 3.14: Optuna (TPE) search space, 10 trials per configuration. */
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
