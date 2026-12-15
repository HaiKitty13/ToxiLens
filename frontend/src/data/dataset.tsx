
export type MethodologyStep = {
  title: string;
  description: string;
};

export type DatasetStat = {
  id: string;
  label: string;
  value: number | string | null;
  hint: string;
};


export const DATASET_OVERVIEW = [
  <>
    This research adopts <strong>IndoDiscourse</strong>, an Indonesian
    discourse dataset introduced by Susanto et al. (2025), as its primary
    data source. It was built to study toxicity, hate speech, and
    polarization in Indonesian online communication{" "}
    <strong>in the context of the 2024 presidential election</strong>, a
    politically sensitive period prone to polarization and toxic speech,
    and it records each annotator's demographics, including{" "}
    <strong>which candidate pair they voted for</strong>.
  </>,
  <>
    The texts were collected from <strong>September 2023 to January
    2024</strong>, during the campaign leading up to the{" "}
    <strong>14 February 2024 election</strong>, from social media
    platforms and online news discussions. Besides election debate, they
    cover the social, cultural, and religious issues that circulated
    online in the same period. The dataset contains
    two main components: the <strong>Main Table</strong>, which stores
    discourse texts and their annotation labels, and the{" "}
    <strong>Annotator Table</strong>, which contains demographic and
    background information about the annotators.
  </>,
  <>
    However, <strong>this research does not directly use the original
    IndoDiscourse dataset without modification</strong>. Several data
    preparation and annotation procedures are conducted to improve the
    consistency and reliability of the toxicity labels.
  </>,
  <>
    The original annotations are first aggregated using{" "}
    <strong>majority voting</strong>. Samples without a clear majority are
    subsequently <strong>re-annotated by three researchers</strong>, whose
    profiles are added to the annotator metadata.
  </>,
  <>
    The resulting dataset, which consists of finalized text, toxicity
    labels, and integrated annotator metadata, is{" "}
    <strong>the primary dataset used for model training and evaluation</strong>.
  </>,
  <>
    Therefore, <strong>the dataset used in this research is a processed
    and modified version of the original IndoDiscourse dataset</strong>,
    rather than the unmodified original dataset.
  </>,
];


/**
 * Election context, computed from the original IndoDiscourse annotations
 * (non-spam texts; "election-related" = majority of annotators marked
 * related_to_election_2024).
 */
export const ELECTION_CONTEXT = [
  { value: 'Sep 2023 – Jan 2024', label: 'Collection period', hint: 'The campaign months before the 14 February 2024 vote' },
  { value: '7.2%', label: 'Directly about the election', hint: '1,884 of 26,166 non-spam texts, by annotator majority' },
  { value: '13.6%', label: 'Toxic, election texts', hint: 'vs. 7.8% of the other texts: almost twice as often' },
  { value: '4', label: 'Voter groups among annotators', hint: 'Paslon 1, Paslon 2, Paslon 3, and did not vote' },
];

export const DATASET_STATS: DatasetStat[] = [
  {
    id: "original-samples",
    label: "Original Samples",
    value: 28477,
    hint: "Total text samples in the original IndoDiscourse dataset",
  },
  {
    id: "annotators",
    label: "Annotators",
    value: 32,
    hint: "29 original annotators plus 3 researchers who re-annotated tied samples",
  },
  {
    id: "collection-period",
    label: "Collection Period",
    value: "Sep 2023 – Jan 2024",
    hint: "Original dataset collection period",
  },
  {
    id: "text-only-samples",
    label: "Text-Only Samples",
    value: 26379,
    hint: "One row per text (2,399 toxic, 23,980 non-toxic) after majority voting",
  },
  {
    id: "metadata-samples",
    label: "Metadata Samples",
    value: 50983,
    hint: "One row per text–annotator pair (9,240 toxic, 41,743 non-toxic)",
  },
  {
    id: "toxicity-categories",
    label: "Toxicity Categories",
    value: 5,
    hint: "Types used in Stage 2 multi-label classification",
  },
];

// Label distributions of the text-only strategy (majority vote, spam removed).

export const LABEL_DISTRIBUTION: {
  name: string;
  value: number;
}[] = [
  { name: "Toxic", value: 2399 },
  { name: "Non-Toxic", value: 23980 },
];

export const CATEGORY_DISTRIBUTION: {
  name: string;
  value: number;
}[] = [
  { name: "Insults", value: 1064 },
  { name: "Identity Attack", value: 1014 },
  { name: "Profanity / Obscenity", value: 361 },
  { name: "Threat / Incitement to Violence", value: 109 },
  { name: "Sexually Explicit", value: 62 },
];

export const TOXICITY_CATEGORIES = [
  {
    key: "insults",
    label: "Insults",
    description:
      "Expressions intended to insult, demean, ridicule, or verbally attack an individual or group.",
    confirmed: true,
  },
  {
    key: "identity_attack",
    label: "Identity Attack",
    description:
      "Attacks targeting individuals or groups based on their identity or personal characteristics.",
    confirmed: true,
  },
  {
    key: "threat_incitement_to_violence",
    label: "Threat / Incitement to Violence",
    description:
      "Content containing threats or encouraging others to engage in acts of violence.",
    confirmed: true,
  },
  {
    key: "profanity_obscenity",
    label: "Profanity / Obscenity",
    description:
      "Content containing vulgar, profane, or obscene expressions.",
    confirmed: true,
  },
  {
    key: "sexually_explicit",
    label: "Sexually Explicit",
    description:
      "Content containing sexually explicit language or expressions.",
    confirmed: true,
  },
];

// Split proportions (70/10/20), stratified, with identical texts kept in the same split.
// Stage 1 is undersampled to 1 toxic : 3 non-toxic before splitting.
// Only the text-only Stage 1 test counts are reported here (support of the deployed model's classification report).
export const DATA_SPLITS: {
  split: string;
  samples: number | null;
  toxic: number | null;
  nonToxic: number | null;
}[] = [
  {
    split: "Training (70%)",
    samples: null,
    toxic: null,
    nonToxic: null,
  },
  {
    split: "Validation (10%)",
    samples: null,
    toxic: null,
    nonToxic: null,
  },
  {
    split: "Testing (20%)",
    samples: 1910,
    toxic: 482,
    nonToxic: 1428,
  },
];

export const METADATA_CATEGORIES = [
  {
    key: "ethnicity",
    label: "Ethnicity",
    description:
      "Information about the ethnic background of each annotator.",
  },
  {
    key: "religion",
    label: "Religion",
    description:
      "Information about the religious background of each annotator.",
  },
  {
    key: "disability",
    label: "Disability",
    description:
      "Information indicating the disability status of each annotator.",
  },
  {
    key: "lgbt",
    label: "LGBT",
    description:
      "Information regarding the annotator's LGBT-related demographic background.",
  },
  {
    key: "gender",
    label: "Gender",
    description:
      "Gender information associated with each annotator.",
  },
  {
    key: "age",
    label: "Age",
    description:
      "Age information of each annotator.",
  },
  {
    key: "domisili",
    label: "Domicile",
    description:
      "Residential location or domicile of each annotator.",
  },
  {
    key: "pendidikan terakhir",
    label: "Education",
    description:
      "Highest educational attainment of each annotator.",
  },
  {
    key: "status pekerjaan",
    label: "Employment Status",
    description:
      "Employment or occupational background of each annotator.",
  },
  {
    key: "president vote leaning",
    label: "Political Preference",
    description:
      "The annotator's presidential vote in the 2024 election (candidate 1, 2, 3, or did not vote). Selected by the GLMM analysis as the input of the selected-metadata strategy.",
  },
];

export const PREPROCESSING_STEPS: MethodologyStep[] = [
  {
    title: "Data Cleaning",
    description:
      "Empty texts and duplicate rows are removed from the dataset.",
  },
  {
    title: "LLM Normalization",
    description:
      "gpt-5-mini (OpenAI API) fixes typos, abbreviations, and non-standard words in batches of 20 texts, while preserving names, sentiment, sarcasm, profanity, and the original toxicity level. Failed batches are retried up to five times.",
  },
  {
    title: "Rule-based Preprocessing",
    description:
      "HTML tags, @usernames, and URLs are removed; emoticons and emoji are converted to Indonesian words; numbers and symbols (except . , ! ?) are removed; characters repeated more than twice are reduced to two; text is lowercased and extra spaces are removed.",
  },
  {
    title: "Label Formation",
    description:
      "Text-only data uses the majority vote (label 1 if more than 50% of annotators chose 1). Metadata data is exploded to one row per text–annotator pair with that annotator's own label and joined with their metadata. Spam texts are removed from both.",
  },
  {
    title: "Undersampling",
    description:
      "For Stage 1, the non-toxic class is undersampled to a ratio of 1 toxic : 3 non-toxic to reduce class imbalance.",
  },
  {
    title: "Data Splitting",
    description:
      "Data is split 70% / 10% / 20% into training, validation, and testing, stratified by label (MultilabelStratifiedShuffleSplit for Stage 2). Identical texts are grouped so none appears in both training and test data. All strategies share the same split.",
  },
];

export const ANNOTATION_STEPS: MethodologyStep[] = [
  {
    title: "Initial Annotation",
    description:
      "Each text is labeled by multiple annotators with either a Toxic or Non-Toxic classification.",
  },
  {
    title: "Majority Voting",
    description:
      "The final label is determined based on the majority of votes received from the annotators.",
  },
  {
    title: "Ambiguity Identification",
    description:
      "Samples with an even number of annotators and a split vote (e.g. two Toxic and two Non-Toxic) are identified because no majority label can be established.",
  },
  {
    title: "Re-annotation by Researchers",
    description:
      "Ambiguous samples are reviewed and re-annotated by three researchers who act as additional annotators. Their profiles are added to the annotator metadata.",
  },
  {
    title: "Final Label Determination",
    description:
      "The additional annotations are used to establish the final labels for previously ambiguous samples.",
  },
];
