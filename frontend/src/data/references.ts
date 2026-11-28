/**
 * Sources cited on the website, copied from the thesis bibliography (Daftar Pustaka, APA style).
 * Each page lists the ids it cites in its <References> section.
 */

export interface Reference {
  id: string;
  /** Short in-text form, e.g. "Koto et al., 2021". */
  cite: string;
  /** Full APA entry without the link. */
  entry: string;
  url?: string;
}

export const REFERENCES: Record<string, Reference> = {
  aji2022: {
    id: 'aji2022',
    cite: 'Aji et al., 2022',
    entry:
      'Aji, A. F., Winata, G. I., Koto, F., Cahyawijaya, S., Romadhony, A., Mahendra, R., Kurniawan, K., Moeljadi, D., Prasojo, R. E., Baldwin, T., Lau, J. H., & Ruder, S. (2022). One Country, 700+ Languages: NLP Challenges for Underrepresented Languages and Dialects in Indonesia. Proceedings of the Annual Meeting of the Association for Computational Linguistics, 1, 7226–7249.',
    url: 'https://doi.org/10.18653/V1/2022.ACL-LONG.500',
  },
  andriani2024: {
    id: 'andriani2024',
    cite: 'Andriani et al., 2024',
    entry:
      'Andriani, A. D., Fitri, S. A., & Muchtar, K. (2024). Model Komunikasi Literasi Digital dalam Mengatasi Ujaran Kebencian di Media Sosial. Interaksi: Jurnal Ilmu Komunikasi, 13(2), 439–464.',
    url: 'https://doi.org/10.14710/INTERAKSI.13.2.439-464',
  },
  beck2024: {
    id: 'beck2024',
    cite: 'Beck et al., 2024',
    entry:
      'Beck, T., Schuff, H., Lauscher, A., & Gurevych, I. (2024). Sensitivity, Performance, Robustness: Deconstructing the Effect of Sociodemographic Prompting. EACL 2024 - 18th Conference of the European Chapter of the Association for Computational Linguistics, Proceedings of the Conference, 1, 2589–2615.',
    url: 'https://doi.org/10.18653/V1/2024.EACL-LONG.159',
  },
  davani2022: {
    id: 'davani2022',
    cite: 'Davani et al., 2022',
    entry:
      'Davani, A. M., Díaz, M., & Prabhakaran, V. (2022). Dealing with Disagreements: Looking Beyond the Majority Vote in Subjective Annotations. Transactions of the Association for Computational Linguistics, 10, 92–110.',
    url: 'https://doi.org/10.1162/TACL_A_00449',
  },
  devlin2019: {
    id: 'devlin2019',
    cite: 'Devlin et al., 2019',
    entry:
      'Devlin, J., Chang, M. W., Lee, K., & Toutanova, K. (2019). BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding. NAACL HLT 2019 - Proceedings of the Conference, 1, 4171–4186.',
    url: 'https://doi.org/10.18653/V1/N19-1423',
  },
  gururangan2020: {
    id: 'gururangan2020',
    cite: 'Gururangan et al., 2020',
    entry:
      'Gururangan, S., Marasovic, A., Swayamdipta, S., Lo, K., Beltagy, I., Downey, D., & Smith, N. A. (2020). Don’t Stop Pretraining: Adapt Language Models to Domains and Tasks. Proceedings of the Annual Meeting of the Association for Computational Linguistics, 8342–8360.',
    url: 'https://doi.org/10.18653/V1/2020.ACL-MAIN.740',
  },
  ibrohim2023: {
    id: 'ibrohim2023',
    cite: 'Ibrohim & Budi, 2023',
    entry:
      'Ibrohim, M. O., & Budi, I. (2023). Hate speech and abusive language detection in Indonesian social media: Progress and challenges. Heliyon, 9(8), e18647.',
    url: 'https://doi.org/10.1016/j.heliyon.2023.e18647',
  },
  koto2021: {
    id: 'koto2021',
    cite: 'Koto et al., 2021',
    entry:
      'Koto, F., Lau, J. H., & Baldwin, T. (2021). IndoBERTweet: A Pretrained Language Model for Indonesian Twitter with Effective Domain-Specific Vocabulary Initialization. EMNLP 2021 - Conference on Empirical Methods in Natural Language Processing, Proceedings, 10660–10668.',
    url: 'https://doi.org/10.18653/V1/2021.EMNLP-MAIN.833',
  },
  salsabila2022: {
    id: 'salsabila2022',
    cite: 'Salsabila et al., 2022',
    entry:
      'Salsabila, S. S., Rohmadani, A. I., Mahmudah, S. R., Fauziyah, N., Afifah, R., & Sholihatien, N. (2022). Tantangan Pendidikan Multikultural di Indonesia di Zaman Serba Digital. ANWARUL, 2(1), 99–110.',
    url: 'https://doi.org/10.58578/ANWARUL.V2I1.309',
  },
  sap2022: {
    id: 'sap2022',
    cite: 'Sap et al., 2022',
    entry:
      'Sap, M., Swayamdipta, S., Vianna, L., Zhou, X., Choi, Y., & Smith, N. A. (2022). Annotators with Attitudes: How Annotator Beliefs And Identities Bias Toxic Language Detection. NAACL 2022 - Proceedings of the Conference, 5884–5906.',
    url: 'https://doi.org/10.18653/V1/2022.NAACL-MAIN.431',
  },
  shneiderman2018: {
    id: 'shneiderman2018',
    cite: 'Shneiderman et al., 2018',
    entry:
      'Shneiderman, B., Plaisant, C., Cohen, M., Jacobs, S. M., & Elmqvist, N. (2018). Designing the User Interface: Strategies for Effective Human-Computer Interaction.',
  },
  susanto2024: {
    id: 'susanto2024',
    cite: 'Susanto et al., 2024',
    entry:
      'Susanto, L., Wijanarko, M. I., Pratama, P. A., Hong, T., Idris, I., Aji, A. F., & Wijaya, D. (2024). IndoToxic2024: A Demographically-Enriched Dataset of Hate Speech and Toxicity Types for Indonesian Language.',
    url: 'https://arxiv.org/pdf/2406.19349',
  },
  susanto2025: {
    id: 'susanto2025',
    cite: 'Susanto et al., 2025',
    entry:
      'Susanto, L., Wijanarko, M., Pratama, P., Tang, Z., Akyas, F., Hong, T., Idris, I., Aji, A., & Wijaya, D. (2025). A Multi-Labeled Dataset for Indonesian Discourse: Examining Toxicity, Polarization, and Demographics Information. Findings of the Association for Computational Linguistics: ACL 2025, 18863–18890.',
    url: 'https://doi.org/10.18653/V1/2025.FINDINGS-ACL.966',
  },
  vaswani2017: {
    id: 'vaswani2017',
    cite: 'Vaswani et al., 2017',
    entry:
      'Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, Ł., & Polosukhin, I. (2017). Attention Is All You Need.',
    url: 'https://arxiv.org/pdf/1706.03762',
  },
  wirahyuda2024: {
    id: 'wirahyuda2024',
    cite: 'Wirahyuda & Harahap, 2024',
    entry:
      'Wirahyuda, F., & Harahap, N. (2024). Analysis Of Hate Speech On Social Media (Twitter And Instagram) Against The 2024 Presidential Candidate Of The Republic Of Indonesia. International Journal of Humanities Education and Social Sciences (IJHESS), 3(4).',
    url: 'https://doi.org/10.55227/IJHESS.V3I4.865',
  },
  wongso2025: {
    id: 'wongso2025',
    cite: 'Wongso et al., 2025',
    entry:
      'Wongso, W., Setiawan, D. S., Limcorn, S., Joyoadikusumo, A., & Wales, S. (2025). NusaBERT: Teaching IndoBERT to be Multilingual and Multicultural (pp. 10–26).',
    url: 'https://aclanthology.org/2025.sealp-1.2/',
  },
};

export const RESEARCH_REFS = [
  'andriani2024',
  'beck2024',
  'davani2022',
  'ibrohim2023',
  'koto2021',
  'salsabila2022',
  'sap2022',
  'shneiderman2018',
  'susanto2024',
  'susanto2025',
  'wirahyuda2024',
  'wongso2025',
];

export const MODEL_REFS = ['aji2022', 'devlin2019', 'gururangan2020', 'koto2021', 'vaswani2017', 'wongso2025'];

export const DATASET_REFS = ['susanto2025'];
