export const RESEARCH_BACKGROUND = [
  'Indonesia is an archipelago with a high diversity of ethnicities, religions, cultures, and more than 700 languages and dialects (Salsabila et al., 2022; Wongso et al., 2025). This diversity is a national strength, but differences in identity and viewpoint can also give rise to stereotypes, discrimination, and inter-group conflict when communication is unhealthy.',
  'The growth of social media has amplified this risk (Andriani et al., 2024). Leading up to the 2024 Presidential Election, hate speech against opposing candidates was widely spread on Twitter and Instagram (Wirahyuda & Harahap, 2024). Such content circulates in volumes far too large to moderate manually, so automatic detection systems are needed. Following the labels of the dataset used, this research uses the broader term toxicity, which covers identity attacks, insults, threats or incitement to violence, profanity or obscenity, and sexually explicit content (Susanto et al., 2025).',
  'Detecting toxicity in Indonesian is especially difficult: users write informally, use abbreviations, mix regional languages, use sarcasm, and rely on context-dependent terms (Ibrohim & Budi, 2023). Transformer-based pretrained models such as IndoBERTweet, trained on Indonesian tweets (Koto et al., 2021), and NusaBERT, covering Indonesian and regional languages (Wongso et al., 2025), are better suited to this kind of text than simple text representations.',
  'However, models trained on text and a single final label still have a limitation. That label is usually obtained through a majority vote, even though judging toxicity is subjective and shaped by the annotator’s background (Sap et al., 2022). The majority vote discards these differences, which are not necessarily annotation errors but may reflect genuinely different perspectives (Davani et al., 2022).',
  'The IndoDiscourse dataset (Susanto et al., 2025) offers richer information to address this: 28,477 Indonesian texts with multi-label toxicity annotations, individual annotator judgments, and annotator demographic metadata. Most prior work still uses text as the only source of information, and the effect of annotator demographics on model performance has been inconsistent (Ibrohim & Budi, 2023; Beck et al., 2024; Susanto et al., 2024). This research therefore first identifies which annotator attribute most influences toxicity labeling, then compares a text-only strategy with strategies that add annotator metadata to the model input.'
];

export interface ResearchItem {
  title: string;
  body: string;
}

export const RESEARCH_PROBLEMS: ResearchItem[] = [
  {
    title: 'Most influential metadata attribute',
    body: 'Which annotator metadata attribute most influences toxicity labeling and should be used as model input, based on a Generalized Linear Mixed Model (GLMM) with the Intraclass Correlation Coefficient (ICC), Odds Ratio (OR), and the Wald chi-square test?'
  },
  {
    title: 'Comparing three input strategies',
    body: 'How do two-stage BERT-based classifiers (binary toxic / non-toxic, then multi-label toxicity types) compare across three input strategies (text-only, text with the selected attribute, and text with all metadata attributes) in accuracy, precision, recall, and F1-score on IndoDiscourse?'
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
    title: 'Select a metadata attribute',
    body: 'Identify the annotator metadata attribute that most influences toxicity labeling, using a GLMM with ICC, odds ratios, and the Wald chi-square test, to use as model input.'
  },
  {
    title: 'Compare modeling strategies',
    body: 'Compare two-stage BERT-based classifiers with three input strategies (text-only, selected attribute, and all attributes) using accuracy, precision, recall, and F1-score.'
  },
  {
    title: 'Build ToxiLens',
    body: 'Develop a web application that detects toxic Indonesian content with a model from this research, and evaluate its interface against Shneiderman’s Eight Golden Rules (Shneiderman et al., 2018).'
  },
  {
    title: 'Create a poster',
    body: 'Present the model performance comparison concisely and clearly in a poster.'
  }
];

export interface HypothesisItem {
  id: string;
  statement: string;
  test: string;
}

/** Section 1.4: research hypotheses. */
export const RESEARCH_HYPOTHESES: HypothesisItem[] = [
  {
    id: 'H1',
    statement: 'At least one annotator metadata attribute significantly influences toxicity judgments, in Stage 1 (toxicity) or Stage 2 (toxicity types).',
    test: 'Wald Type III test on the GLMM, Benjamini–Hochberg correction'
  },
  {
    id: 'H2',
    statement: 'Adding the selected annotator attribute as input improves a BERT-based two-stage classifier over a text-only model.',
    test: 'Paired bootstrap, 95% CI of the F1 difference'
  },
  {
    id: 'H3',
    statement: 'Using all metadata attributes makes the model learn individual annotators’ patterns, so it performs worse on annotators left out of training.',
    test: 'Paired bootstrap, 95% CI on held-out annotators'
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
    body: 'On the training data, fit a binomial GLMM per target with eight segmented attributes as fixed effects and text and annotator as random effects. ICC, odds ratios, and Wald Type III tests (Benjamini–Hochberg corrected) select political preference.'
  },
  {
    title: 'Modeling',
    body: 'Fine-tune IndoBERTweet and NusaBERT on three strategies and two stages (binary, then multi-label): twelve configurations, each tuned with Optuna. The best model is then compared with GPT-6 Luna in a zero-shot setting.'
  },
  {
    title: 'Evaluation',
    body: 'Compare strategies at the text, political-preference group, and annotator levels with bootstrap tests (1,000 resamples, 95% CI), then retrain without seven held-out annotators to test robustness. The app is checked with black-box testing and evaluated by 25 students against the Eight Golden Rules.'
  }
];

export const RESEARCH_CONTRIBUTIONS: ResearchItem[] = [
  {
    title: 'Theoretical',
    body: 'Provides empirical evidence on the role of annotator demographic metadata in Indonesian toxicity classification, complementing prior work that was mostly done on English data.'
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
    body: 'An interactive web interface that classifies any Indonesian text with the best model, IndoBERTweet with selected metadata, for each 2024 presidential-vote group.'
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
    selected: 'One text for one political-preference group',
    full: 'One text for one annotator'
  },
  {
    aspect: 'Label',
    textOnly: 'Majority vote of all annotators',
    selected: 'Majority vote of annotators in the same political-preference group',
    full: 'The annotator’s own label'
  },
  {
    aspect: 'Input',
    textOnly: 'Text',
    selected: 'Selected attribute (political preference) + text',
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
  'Political Preference'
];

export interface IccRow {
  target: string;
  textIcc: number;
  annotatorIcc: number;
}

/** Tabel 4.2: ICC (%) of the GLMM null model, training data. */
export const ICC_RESULTS: IccRow[] = [
  { target: 'Toxicity (Stage 1)', textIcc: 32.3, annotatorIcc: 26.78 },
  { target: 'Threat / Incitement to Violence', textIcc: 13.88, annotatorIcc: 38.28 },
  { target: 'Identity Attack', textIcc: 28.22, annotatorIcc: 31.07 },
  { target: 'Insults', textIcc: 26.7, annotatorIcc: 16.65 },
  { target: 'Profanity / Obscenity', textIcc: 53.64, annotatorIcc: 6.66 }
];

export interface AttributeSignificanceRow {
  attribute: string;
  significantTargets: number;
  targets: string;
}

/** Tabel 4.4: targets where each attribute is significant after Benjamini–Hochberg (q < 0.05), out of five. */
export const ATTRIBUTE_SIGNIFICANCE: AttributeSignificanceRow[] = [
  { attribute: 'Political preference', significantTargets: 3, targets: 'Toxicity, threat / incitement, insults' },
  { attribute: 'Religion', significantTargets: 2, targets: 'Toxicity, threat / incitement' },
  { attribute: 'Age', significantTargets: 2, targets: 'Toxicity, threat / incitement' },
  { attribute: 'Disability', significantTargets: 2, targets: 'Identity attack, insults' },
  { attribute: 'Employment status', significantTargets: 2, targets: 'Threat / incitement, profanity / obscenity' },
  { attribute: 'Domicile', significantTargets: 1, targets: 'Identity attack' },
  { attribute: 'Education', significantTargets: 0, targets: '–' },
  { attribute: 'Gender', significantTargets: 0, targets: '–' }
];

export interface ResultRow {
  model: string;
  stage: string;
  metric: string;
  textOnly: number;
  selected: number;
  full: number;
}

/** Tabel 4.9: performance of all strategies at the text level (test set). */
export const TEXT_LEVEL_RESULTS: ResultRow[] = [
  { model: 'IndoBERTweet', stage: 'Stage 1', metric: 'F1 Toxic', textOnly: 0.6667, selected: 0.6798, full: 0.732 },
  { model: 'IndoBERTweet', stage: 'Stage 1', metric: 'Macro F1', textOnly: 0.769, selected: 0.7781, full: 0.8183 },
  { model: 'NusaBERT', stage: 'Stage 1', metric: 'F1 Toxic', textOnly: 0.6574, selected: 0.6544, full: 0.7237 },
  { model: 'NusaBERT', stage: 'Stage 1', metric: 'Macro F1', textOnly: 0.7674, selected: 0.7676, full: 0.8109 },
  { model: 'IndoBERTweet', stage: 'Stage 2', metric: 'Macro F1', textOnly: 0.5379, selected: 0.5527, full: 0.5899 },
  { model: 'NusaBERT', stage: 'Stage 2', metric: 'Macro F1', textOnly: 0.5102, selected: 0.5709, full: 0.5489 }
];

/** Tabel 4.10: performance at the political-preference group level (test set). */
export const GROUP_LEVEL_RESULTS: ResultRow[] = [
  { model: 'IndoBERTweet', stage: 'Stage 1', metric: 'F1 Toxic', textOnly: 0.665, selected: 0.6797, full: 0.7438 },
  { model: 'IndoBERTweet', stage: 'Stage 1', metric: 'Macro F1', textOnly: 0.7503, selected: 0.7666, full: 0.8131 },
  { model: 'NusaBERT', stage: 'Stage 1', metric: 'F1 Toxic', textOnly: 0.6526, selected: 0.6718, full: 0.7389 },
  { model: 'NusaBERT', stage: 'Stage 1', metric: 'Macro F1', textOnly: 0.7467, selected: 0.7659, full: 0.8093 },
  { model: 'IndoBERTweet', stage: 'Stage 2', metric: 'Macro F1', textOnly: 0.5497, selected: 0.5795, full: 0.6134 },
  { model: 'NusaBERT', stage: 'Stage 2', metric: 'Macro F1', textOnly: 0.5062, selected: 0.5551, full: 0.5508 }
];

/** Tabel 4.11: performance at the annotator level (test set). */
export const ANNOTATOR_LEVEL_RESULTS: ResultRow[] = [
  { model: 'IndoBERTweet', stage: 'Stage 1', metric: 'F1 Toxic', textOnly: 0.6749, selected: 0.6788, full: 0.7447 },
  { model: 'IndoBERTweet', stage: 'Stage 1', metric: 'Macro F1', textOnly: 0.7436, selected: 0.7555, full: 0.8038 },
  { model: 'NusaBERT', stage: 'Stage 1', metric: 'F1 Toxic', textOnly: 0.6505, selected: 0.6627, full: 0.7307 },
  { model: 'NusaBERT', stage: 'Stage 1', metric: 'Macro F1', textOnly: 0.7337, selected: 0.7499, full: 0.7923 },
  { model: 'IndoBERTweet', stage: 'Stage 2', metric: 'Macro F1', textOnly: 0.5316, selected: 0.5621, full: 0.6038 },
  { model: 'NusaBERT', stage: 'Stage 2', metric: 'Macro F1', textOnly: 0.5007, selected: 0.5459, full: 0.5581 }
];

export interface NewAnnotatorRow {
  stage: string;
  level: string;
  metric: string;
  /** [known annotators, new annotators] */
  textOnly: [number, number];
  selected: [number, number];
  full: [number, number];
}

/** Tabel 4.12: IndoBERTweet on known vs. new (held-out) annotators. */
export const NEW_ANNOTATOR_RESULTS: NewAnnotatorRow[] = [
  { stage: 'Stage 1', level: 'Annotator', metric: 'F1 Toxic', textOnly: [0.6608, 0.6659], selected: [0.6433, 0.6242], full: [0.7453, 0.592] },
  { stage: 'Stage 1', level: 'Annotator', metric: 'Macro F1', textOnly: [0.7267, 0.7452], selected: [0.7355, 0.7174], full: [0.7915, 0.6904] },
  { stage: 'Stage 1', level: 'Group', metric: 'F1 Toxic', textOnly: [0.6479, 0.6602], selected: [0.6489, 0.6202], full: [0.7403, 0.5927] },
  { stage: 'Stage 1', level: 'Group', metric: 'Macro F1', textOnly: [0.7277, 0.7431], selected: [0.7478, 0.7166], full: [0.7977, 0.6929] },
  { stage: 'Stage 2', level: 'Annotator', metric: 'Macro F1', textOnly: [0.5019, 0.4327], selected: [0.5722, 0.5515], full: [0.5654, 0.5081] },
  { stage: 'Stage 2', level: 'Group', metric: 'Macro F1', textOnly: [0.519, 0.439], selected: [0.5572, 0.5407], full: [0.5712, 0.5194] }
];

export const RESEARCH_FINDINGS = [
  'Toxicity judgments are fairly subjective: 26.78% of the variance in Stage 1 labels comes from differences between annotators. Subjectivity differs by type, highest for threat / incitement to violence (38.28%) and lowest for profanity / obscenity (6.66%).',
  'Political preference is the most consistent attribute: significant on three of five targets after Benjamini–Hochberg correction, and the only Stage 1 attribute that stays significant under Holm. Annotators with preference 1 have about 23 times lower odds of labeling a text toxic than preference 2 (OR = 0.044), although the direction differs across toxicity types.',
  'Full metadata scores highest in the main evaluation, with significant Stage 1 gains over text-only at every level. On annotators left out of training, however, its toxic-class F1 drops by 0.1476–0.1533 and falls significantly below text-only in Stage 1: its advantage comes from recognizing known annotators, not from demographic group patterns.',
  'With IndoBERTweet, selected metadata (political preference) scores higher than text-only at every evaluation level and on every metric. Gains are significant for Stage 1 macro-F1 at the group level on both models and for NusaBERT Stage 2 at all three levels. It is the most stable metadata strategy on new annotators (drop of only 0.0165–0.0313) and stays significantly above text-only in Stage 2, though slightly below it in Stage 1.',
  'IndoBERTweet with selected metadata is the best model: at the group level, accuracy 0.80, toxic-class F1 0.68, and macro-F1 0.77 in Stage 1, and macro-F1 0.58 in Stage 2. Annotator metadata can improve toxicity classification when the attribute is chosen by analysis and represents a group rather than an individual annotator.',
  'Against GPT-6 Luna used zero-shot with the same metadata in its prompt, IndoBERTweet is better on every Stage 1 metric (macro-F1 0.77 vs. 0.72). The LLM is slightly higher in Stage 2 (0.59 vs. 0.58) thanks to a higher recall, so IndoBERTweet remains the best model.',
  'ToxiLens runs this best model. Users can pick their own 2024 presidential vote to see the prediction for that group; otherwise the four groups’ probabilities are averaged into one prediction. The text-level evaluation instead averages only the groups that have annotators for each text; a new text has none, so the app always uses all four.'
];

export interface LlmComparisonRow {
  stage: string;
  metric: string;
  indobertweet: number;
  llm: number;
}

/** Tabel 4.17: best model (IndoBERTweet, selected metadata) vs. GPT-6 Luna zero-shot with the same metadata, same test texts and labels. */
export const LLM_COMPARISON: LlmComparisonRow[] = [
  { stage: 'Stage 1', metric: 'Accuracy', indobertweet: 0.8, llm: 0.75 },
  { stage: 'Stage 1', metric: 'Macro precision', indobertweet: 0.76, llm: 0.72 },
  { stage: 'Stage 1', metric: 'Macro recall', indobertweet: 0.77, llm: 0.74 },
  { stage: 'Stage 1', metric: 'Macro F1', indobertweet: 0.77, llm: 0.72 },
  { stage: 'Stage 2', metric: 'Macro precision', indobertweet: 0.57, llm: 0.56 },
  { stage: 'Stage 2', metric: 'Macro recall', indobertweet: 0.6, llm: 0.63 },
  { stage: 'Stage 2', metric: 'Macro F1', indobertweet: 0.58, llm: 0.59 },
];

/** Section 5.2: limitations. */
export const LIMITATIONS = [
  'Only 32 annotators, with five to nine per political-preference category, so the odds-ratio confidence intervals are wide.',
  'The sexually explicit target could not be included in attribute selection because of quasi-complete separation.',
  'The new-annotator test used only IndoBERTweet and seven annotators, so small groups such as non-voters are represented by a single new annotator.',
  'Each model was trained with a single seed, so variation from random initialization was not measured.',
  'Stage 2 has relatively few texts, so the differences between strategies there have wide confidence intervals.'
];

/** Section 5.3: suggestions. */
export const FUTURE_WORK = [
  'Use datasets with more annotators in each demographic group, so attribute effects can be estimated more precisely and the new-annotator test can cover every group evenly.',
  'Train each model with several seeds and run the new-annotator test on NusaBERT too, to confirm the differences between strategies do not come from random initialization or a particular architecture.',
  'Explore combinations of significant attributes, such as political preference with religion or domicile, while keeping the combinations from producing profiles specific to individual annotators.',
  'Apply imbalance-handling techniques such as data augmentation or loss adjustment for toxicity types with few examples, such as threat / incitement to violence and sexually explicit.',
  'Explore a wider range of pretrained models, especially to improve toxicity types that still perform poorly.'
];
