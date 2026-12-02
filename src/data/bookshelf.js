// What I'm studying and have worked through, shown as spines on the shelf
// under About me. Every item comes from real coursework or project work.
//
// type:    'course' | 'finance' | 'health' | 'concept' | 'book' | 'paper'
// status:  'done' (solid spine) | 'reading' (outlined, with a bookmark)
// size:    'thin' | 'medium' | 'thick' | 'tall' — taller spines fit longer titles
// learned: what I took away; shown in the spine's popup
// url:     optional outside link (paper, course page)
// post:    optional blog post id, linked from the popup
//
// Add books and papers here as you go; the shelf picks them up automatically.

export const BOOKSHELF = [
  // ── Courses ─────────────────────────────────────────────────────────
  {
    title: 'Technical Interview Prep', by: 'CodePath', type: 'course', status: 'done', size: 'thick',
    learned: 'Problem-solving patterns, algorithm design, and talking through a solution clearly under time pressure.',
  },
  {
    title: 'Deep Learning', by: 'NVIDIA DLI · Rewriting the Code', type: 'course', status: 'reading', size: 'thick',
    learned: "Hands-on deep learning courses through NVIDIA's Deep Learning Institute.",
  },
  {
    title: 'AI Studio', by: 'Break Through Tech AI · Cornell Tech', type: 'course', status: 'reading', size: 'medium',
    learned: 'Taking an industry ML problem end to end: problem framing, data pipelines, model evaluation, and delivery.',
  },

  // ── Books and papers ────────────────────────────────────────────────
  {
    title: 'Cracking the Coding Interview', by: 'Gayle Laakmann McDowell', type: 'book', status: 'reading', size: 'tall',
    learned: 'Classic interview patterns, and how to reason about trade-offs out loud instead of jumping to code.',
  },
  {
    title: 'Attention Is All You Need', by: 'Vaswani et al., 2017', type: 'paper', status: 'done', size: 'thick',
    url: 'https://arxiv.org/abs/1706.03762',
    learned: 'The transformer: self-attention replaces recurrence, so every token can look at every other token at once.',
  },

  // ── Finance ─────────────────────────────────────────────────────────
  {
    title: 'Fair Lending', by: 'Thin-file borrowers · American Express', type: 'finance', status: 'reading', size: 'medium',
    learned: 'Approving thin-file borrowers trades profit against inclusion, and that gap can be measured instead of guessed.',
  },
  {
    title: 'Credit Risk Models', by: 'Logistic regression vs XGBoost vs LightGBM', type: 'finance', status: 'reading', size: 'medium',
    learned: 'Benchmarking logistic regression against XGBoost and LightGBM on the same loan data.',
  },
  {
    title: 'Model Calibration', by: 'ROC-AUC and calibration curves', type: 'finance', status: 'reading', size: 'medium',
    learned: 'A model can rank well on ROC-AUC and still be badly calibrated. When predictions drive lending decisions, both matter.',
  },

  // ── Healthcare technology ───────────────────────────────────────────
  {
    title: 'Pose Estimation in Rehab', by: 'Aquatic therapy · CNALab', type: 'health', status: 'done', size: 'thick',
    learned: 'Tracking patient movement with OpenCV and MediaPipe, with frame differencing and landmark smoothing to clean noisy underwater video. Keypoint detection improved 35%.',
  },
  {
    title: 'Clinical CNNs', by: 'Annotated therapy video · CNALab', type: 'health', status: 'done', size: 'thin',
    learned: 'Training and evaluating CNN architectures on annotated therapy clips meant for clinical use.',
  },
  {
    title: 'Explainable AI', by: 'Grad-CAM · Skincare', type: 'health', status: 'done', size: 'medium',
    learned: 'Using Grad-CAM to show which parts of an image drove a skin classification, so a recommendation comes with a reason.',
  },
  {
    title: 'Accessible Design', by: 'Interviews with older adults · NJIT', type: 'health', status: 'done', size: 'medium',
    learned: '25+ interviews with older adults about digital safety tools, turned into personas, journey maps, and storyboards.',
  },

  // ── Concepts ────────────────────────────────────────────────────────
  {
    title: 'Vector Search', by: 'Embeddings · CLIP · FAISS · AgentWeave', type: 'concept', status: 'done', size: 'medium',
    learned: 'Embedding outfits with CLIP and searching them with FAISS, so recommendations match on visual similarity.',
  },
  {
    title: 'Distributed Computing', by: 'Raspberry Pi cluster', type: 'concept', status: 'done', size: 'thick',
    learned: 'Building a small Raspberry Pi cluster to explore distributed computing and edge inference.',
  },
  {
    title: 'Multi-Agent Systems', by: 'AWS Bedrock · TCS', type: 'concept', status: 'done', size: 'thick',
    learned: "Breaking a review process into agent steps on AWS Bedrock, then rebuilding it when the first version wasn't truly agentic.",
  },
  {
    title: 'Sentiment Analysis', by: 'SenseLense', type: 'concept', status: 'done', size: 'medium',
    learned: 'Reading voice tone, word choice, and facial expressions together to score how a pitch comes across.',
  },
  {
    title: 'API Contracts', by: 'OpenAPI · ReviewLens', type: 'concept', status: 'done', size: 'thin',
    post: 'reviewlens-apis',
    learned: "Generating the frontend's types from the backend's OpenAPI spec, so a team can't quietly drift apart.",
  },
  {
    title: 'Caching & Redis', by: 'Learned during ReviewLens', type: 'concept', status: 'done', size: 'thin',
    post: 'reviewlens-apis',
    learned: "What a cache is, why staleness is the hard part, and why ReviewLens didn't need one.",
  },
]
