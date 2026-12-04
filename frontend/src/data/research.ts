export const RESEARCH_BACKGROUND = [
  'Indonesia is an archipelago with a high diversity of ethnicities, religions, cultures, and more than 700 languages and dialects (Salsabila et al., 2022; Wongso et al., 2025). This diversity is a national strength, but differences in identity and viewpoint can also give rise to stereotypes, discrimination, and inter-group conflict when communication is unhealthy.',
  'The growth of social media has amplified this risk (Andriani et al., 2024). Leading up to the 2024 Presidential Election, hate speech against opposing candidates was widely spread on Twitter and Instagram (Wirahyuda & Harahap, 2024). Such content circulates in volumes far too large to moderate manually, so automatic detection systems are needed. Following the labels of the dataset used, this research uses the broader term toxicity, which covers identity attacks, insults, threats or incitement to violence, profanity or obscenity, and sexually explicit content (Susanto et al., 2025).',
  'Detecting toxicity in Indonesian is especially difficult: users write informally, use abbreviations, mix regional languages, use sarcasm, and rely on context-dependent terms (Ibrohim & Budi, 2023). Transformer-based pretrained models such as IndoBERTweet, trained on Indonesian tweets (Koto et al., 2021), and NusaBERT, covering Indonesian and regional languages (Wongso et al., 2025), are better suited to this kind of text than simple text representations.',
  'However, models trained on text and a single final label still have a limitation. That label is usually obtained through a majority vote, even though judging toxicity is subjective and shaped by the annotator’s background (Sap et al., 2022). The majority vote discards these differences, which are not necessarily annotation errors but may reflect genuinely different perspectives (Davani et al., 2022).',
  'The IndoDiscourse dataset (Susanto et al., 2025) offers richer information to address this: 28,477 Indonesian texts with multi-label toxicity annotations, individual annotator judgments, and annotator demographic metadata. Most prior work still uses text as the only source of information, and the effect of annotator demographics on model performance has been inconsistent (Ibrohim & Budi, 2023; Beck et al., 2024; Susanto et al., 2024). This research therefore compares a text-only strategy with metadata strategies to examine whether annotator metadata helps a model capture minority judgments that the majority vote hides.'
];

export interface ResearchItem {
  title: string;
  body: string;
}

export const RESEARCH_PROBLEMS: ResearchItem[] = [
  {
    title: 'Text-only vs. metadata performance',
    body: 'How does the text-only strategy compare with the metadata strategy, in which the model is given annotator metadata as context, for classifying toxic content in Indonesian?'
  },
  {
    title: 'Capturing minority judgments',
    body: 'Does annotator metadata context help the model capture the judgments of minority annotators that are not represented by the majority vote in the IndoDiscourse dataset?'
  },
  {
    title: 'Web-based classification application',
    body: 'How can a web-based application be developed for classifying toxicity in Indonesian-language text?'
  },
  {
    title: 'Research poster',
    body: 'How can an informative, attractive, and easy-to-understand poster be made to communicate the research results?'
  }
];

export const RESEARCH_OBJECTIVES: ResearchItem[] = [
  {
    title: 'Compare modeling strategies',
    body: 'Compare the performance of the text-only strategy and the metadata strategies using accuracy, precision, recall, and F1-score.'
  },
  {
    title: 'Examine minority judgments',
    body: 'Examine whether annotator metadata context helps the model capture the judgments of minority annotators.'
  },
  {
    title: 'Build ToxiLens',
    body: 'Develop a web application that detects toxic Indonesian content using the resulting model, and evaluate its interface against Shneiderman’s Eight Golden Rules (Shneiderman et al., 2018).'
  },
  {
    title: 'Create a poster',
    body: 'Present the model performance comparison and the differences in judgment between annotator groups concisely and clearly in a poster.'
  }
];

export const RESEARCH_METHOD_STEPS: ResearchItem[] = [
  {
    title: 'Dataset preparation',
    body: 'Use IndoDiscourse. Aggregate labels with majority voting; tied samples are re-annotated by three researchers, who also join the annotator metadata (32 annotators in total).'
  },
  {
    title: 'Cleaning and preprocessing',
    body: 'Remove empty and duplicate texts, normalize text with an LLM (gpt-5-mini) while preserving meaning and toxicity, then apply rule-based preprocessing. Stage 1 is undersampled to 1 toxic : 3 non-toxic and data is split 70% / 10% / 20%.'
  },
  {
    title: 'Metadata selection analysis',
    body: 'Score each annotator attribute with a divisiveness score, a permutation test, a leave-one-annotator-out test, and a profile uniqueness analysis. Segmented domicile is selected.'
  },
  {
    title: 'Modeling',
    body: 'Fine-tune IndoBERTweet and NusaBERT on three strategies and two stages (binary, then multi-label): twelve configurations, each tuned with Optuna. The best model is then compared with GPT-6 Luna in a zero-shot setting.'
  },
  {
    title: 'Evaluation',
    body: 'Compare strategies at the text, domicile-group, and annotator levels and on a minority-judgment subset, with bootstrap significance tests (1,000 resamples, 95% CI). The app is checked with black-box testing and evaluated by 25 students against the Eight Golden Rules.'
  }
];

export const RESEARCH_CONTRIBUTIONS: ResearchItem[] = [
  {
    title: 'Theoretical',
    body: 'Contributes to Indonesian hate speech detection methods by integrating annotator demographic metadata into transformer-based models.'
  },
  {
    title: 'For digital platforms',
    body: 'Supports the development of hate speech detection systems that are more accurate and more protective of vulnerable groups.'
  },
  {
    title: 'For the academic community',
    body: 'Provides a reference for future work on Indonesian hate speech detection, particularly annotator metadata integration and hierarchical transformer classification.'
  },
  {
    title: 'ToxiLens web application',
    body: 'An interactive web interface that runs the best model, IndoBERTweet text-only, through the two-stage pipeline on any Indonesian text.'
  }
];

export const METADATA_MOTIVATION = [
  'Judging whether a text is toxic is subjective and is influenced by the background of the person judging it (Sap et al., 2022).',
  'Majority voting collapses several judgments into one label, discarding disagreements that may reflect genuinely different perspectives rather than annotation errors (Davani et al., 2022).',
  'Most hate speech classification research uses text as the only source of information; the use of annotator metadata is still limited, especially for Indonesian, and its effect on performance has been inconsistent (Ibrohim & Budi, 2023; Beck et al., 2024; Susanto et al., 2024).',
  'IndoDiscourse keeps every annotator’s individual judgment along with their demographic profile (Susanto et al., 2025), making it possible to build models that consider not only what the text says but also who is judging it.'
];

export interface StrategyRow {
  aspect: string;
  textOnly: string;
  selected: string;
  full: string;
}

/** Section 3.9.1: differences between the three modeling strategies. */
export const APPROACH_COMPARISON: StrategyRow[] = [
  {
    aspect: 'One data row',
    textOnly: 'One text',
    selected: 'One text for one metadata group',
    full: 'One text for one annotator'
  },
  {
    aspect: 'Label',
    textOnly: 'Majority vote of all annotators',
    selected: 'Majority vote of annotators within the metadata group',
    full: 'The annotator’s own label'
  },
  {
    aspect: 'Input',
    textOnly: 'Text',
    selected: 'Selected attribute (segmented domicile) + text',
    full: 'All ten metadata attributes + text'
  }
];

export const TOXICITY_CATEGORIES = [
  'Insults',
  'Identity Attack',
  'Threat / Incitement to Violence',
  'Profanity / Obscenity',
  'Sexually Explicit'
];

export const ANNOTATOR_METADATA = [
  'Ethnicity',
  'Religion',
  'Disability',
  'LGBT',
  'Gender',
  'Age',
  'Domicile',
  'Education',
  'Employment Status',
  'Presidential Vote Leaning'
];

export interface ResultRow {
  model: string;
  stage: string;
  metric: string;
  textOnly: number;
  selected: number;
  full: number;
}

/** Tabel 4.7: performance of all strategies at the text level (test set). */
export const TEXT_LEVEL_RESULTS: ResultRow[] = [
  { model: 'IndoBERTweet', stage: 'Stage 1', metric: 'F1 Toxic', textOnly: 0.6667, selected: 0.6787, full: 0.732 },
  { model: 'IndoBERTweet', stage: 'Stage 1', metric: 'Macro F1', textOnly: 0.769, selected: 0.7735, full: 0.8183 },
  { model: 'NusaBERT', stage: 'Stage 1', metric: 'F1 Toxic', textOnly: 0.6574, selected: 0.6693, full: 0.7237 },
  { model: 'NusaBERT', stage: 'Stage 1', metric: 'Macro F1', textOnly: 0.7674, selected: 0.7763, full: 0.8109 },
  { model: 'IndoBERTweet', stage: 'Stage 2', metric: 'Macro F1', textOnly: 0.5376, selected: 0.538, full: 0.5897 },
  { model: 'NusaBERT', stage: 'Stage 2', metric: 'Macro F1', textOnly: 0.5109, selected: 0.5367, full: 0.5501 }
];

export interface MinorityRow {
  level: string;
  model: string;
  textOnly: number;
  selected: number;
  full: number;
}

/** Tabel 4.10: Stage 1 accuracy on the minority-judgment subset. */
export const MINORITY_RESULTS: MinorityRow[] = [
  { level: 'Domicile group', model: 'IndoBERTweet', textOnly: 0.3509, selected: 0.3743, full: 0.6784 },
  { level: 'Domicile group', model: 'NusaBERT', textOnly: 0.3801, selected: 0.3684, full: 0.5789 },
  { level: 'Annotator', model: 'IndoBERTweet', textOnly: 0.2839, selected: 0.314, full: 0.6065 },
  { level: 'Annotator', model: 'NusaBERT', textOnly: 0.314, selected: 0.3204, full: 0.5677 }
];

export const RESEARCH_FINDINGS = [
  'Adding annotator metadata does not always improve performance significantly. The selected-metadata strategy (segmented domicile) did not improve consistently or significantly over text-only on either model.',
  'The full-metadata strategy scored highest everywhere, with a toxic-class F1 of 0.7320 in Stage 1 and a macro-F1 of 0.5897 in Stage 2 (IndoBERTweet, text level). At the text level its Stage 1 gain over text-only is significant on both models, while no Stage 2 difference is significant.',
  'Full metadata also predicted minority judgments far better (e.g. 0.6065 vs. 0.2839 accuracy at the annotator level for IndoBERTweet), with significant gains on both models and both evaluation levels.',
  'This advantage must be read with care: the combination of all ten attributes gives every one of the 32 annotators a unique profile, and the same annotators appear in training and test data. The model can therefore memorize individual annotators’ tendencies rather than learn demographic group patterns, and may not generalize to new annotators or new texts.',
  'IndoBERTweet with the text-only strategy was chosen as the final model because it classifies new text without any annotator information, achieving a toxic-class F1 of 0.67 in Stage 1 and a macro-F1 of 0.54 in Stage 2.',
  'Compared with GPT-6 Luna used zero-shot on the same test texts, IndoBERTweet text-only is better in Stage 1 (macro-F1 0.77 vs. 0.74), while the LLM is higher in Stage 2 (0.57 vs. 0.54) thanks to a higher recall. Because Stage 1 decides which texts reach Stage 2, IndoBERTweet remains the best model.'
];

export interface LlmComparisonRow {
  stage: string;
  metric: string;
  indobertweet: number;
  llm: number;
}

/** Tabel 4.15: best model (IndoBERTweet text-only) vs. GPT-6 Luna zero-shot, same test texts and labels. */
export const LLM_COMPARISON: LlmComparisonRow[] = [
  { stage: 'Stage 1', metric: 'Accuracy', indobertweet: 0.81, llm: 0.79 },
  { stage: 'Stage 1', metric: 'Macro precision', indobertweet: 0.76, llm: 0.73 },
  { stage: 'Stage 1', metric: 'Macro recall', indobertweet: 0.79, llm: 0.76 },
  { stage: 'Stage 1', metric: 'Macro F1', indobertweet: 0.77, llm: 0.74 },
  { stage: 'Stage 2', metric: 'Macro precision', indobertweet: 0.51, llm: 0.51 },
  { stage: 'Stage 2', metric: 'Macro recall', indobertweet: 0.58, llm: 0.67 },
  { stage: 'Stage 2', metric: 'Macro F1', indobertweet: 0.54, llm: 0.57 },
];

export const FUTURE_WORK = [
  'Explore a wider range of pretrained models, especially to improve toxicity types that still perform poorly.',
  'Apply further imbalance-handling techniques, such as data augmentation, loss adjustment, or additional samples, for the sexually explicit and threat/incitement to violence categories.',
  'Explore other metadata attribute combinations or representations so demographic information can be used without creating profiles that identify individual annotators.'
];
