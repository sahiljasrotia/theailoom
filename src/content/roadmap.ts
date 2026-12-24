export interface Week {
  week: number;
  phase: string;
  title: string;
  goal: string;
  topics: string[];
  tasks: string[];
  build: string;
}

export const roadmap: Week[] = [
  {
    week: 1,
    phase: 'Phase 1 · Foundations',
    title: 'What ML is, and the maths behind it',
    goal: 'Understand the model + loss + optimiser idea and be comfortable with vectors, dot products and gradients.',
    topics: ['what-is-ai', 'math-essentials'],
    tasks: [
      'Read both lessons and pass both quizzes',
      'Compute a dot product, a matrix-vector product and one gradient step by hand',
      'Set up Python with NumPy, pandas, matplotlib and Jupyter (or use Google Colab)',
    ],
    build: 'In NumPy, implement cosine similarity and a function that does one gradient-descent step on y = w·x.',
  },
  {
    week: 2,
    phase: 'Phase 1 · Foundations',
    title: 'Probability, data and the ML workflow',
    goal: 'Think in distributions, and learn to split data and spot leakage.',
    topics: ['probability-statistics', 'ml-workflow'],
    tasks: [
      'Work through the Bayes base-rate example on paper',
      'Explore a Kaggle tabular dataset: missing values, class balance, distributions',
      'Make a correct train/validation/test split (time-based or grouped if needed)',
    ],
    build: 'An EDA notebook for the Titanic or a house-prices dataset with a documented majority-class / mean baseline.',
  },
  {
    week: 3,
    phase: 'Phase 2 · Classical ML',
    title: 'Regression, classification and gradient descent',
    goal: 'Train linear and logistic regression and understand the training loop deeply.',
    topics: ['linear-regression', 'logistic-regression'],
    tasks: [
      'Break gradient descent in the playground: diverge, crawl, converge',
      'Implement linear regression with gradient descent from scratch in NumPy',
      'Train logistic regression with scikit-learn and interpret the coefficients',
    ],
    build: 'From-scratch linear and logistic regression, compared against scikit-learn on the same data.',
  },
  {
    week: 4,
    phase: 'Phase 2 · Classical ML',
    title: 'Generalisation and evaluation',
    goal: 'Diagnose over- and underfitting and choose metrics and thresholds that match business costs.',
    topics: ['overfitting-regularization', 'evaluation-metrics'],
    tasks: [
      'Try every scenario in the overfitting and threshold playgrounds',
      'Plot learning curves and a validation curve for one model',
      'Pick a threshold from a cost matrix and report precision/recall at that point',
    ],
    build: 'A fraud or churn classifier on an imbalanced dataset with PR curves, a cost-based threshold and calibration.',
  },
  {
    week: 5,
    phase: 'Phase 2 · Classical ML',
    title: 'Trees, ensembles and unsupervised learning',
    goal: 'Use the strongest tabular methods and find structure without labels.',
    topics: ['trees-ensembles', 'unsupervised-learning'],
    tasks: [
      'Compare a single tree, a random forest and LightGBM/XGBoost on one dataset',
      'Explain one prediction with SHAP',
      'Cluster customers with k-means; choose k with silhouette; visualise with PCA',
    ],
    build: 'A Kaggle-style tabular submission with gradient boosting and a short write-up of feature importance.',
  },
  {
    week: 6,
    phase: 'Phase 3 · Deep learning',
    title: 'Neural networks and backpropagation',
    goal: 'Understand what a neural net computes and how gradients flow through it.',
    topics: ['tensors-pytorch', 'neural-networks', 'backpropagation', 'matrix-calculus-svd'],
    tasks: [
      'Solve circle, XOR and spiral in the neural-network playground with the fewest neurons you can',
      'Work through the backprop example by hand',
      'Learn PyTorch basics: tensors, autograd, nn.Module, a training loop',
    ],
    build: 'Build a tiny autograd engine (scalar-valued, micrograd-style), then train an MLP on MNIST in PyTorch.',
  },
  {
    week: 7,
    phase: 'Phase 3 · Deep learning',
    title: 'Training recipes, CNNs and sequences',
    goal: 'Train deep nets reliably and apply them to images and sequences.',
    topics: ['training-deep-nets', 'cnns', 'rnns-sequences'],
    tasks: [
      'Run a learning-rate sweep; add warm-up + cosine decay',
      'Design kernels in the convolution playground',
      'Fine-tune a pre-trained ResNet or ViT on a small image dataset with augmentation',
    ],
    build: 'An image classifier using transfer learning (for example a plant-disease or food dataset), reaching ≥ 90% validation accuracy.',
  },
  {
    week: 8,
    phase: 'Phase 4 · Transformers',
    title: 'Tokens, embeddings and attention',
    goal: 'Understand exactly how a transformer processes text.',
    topics: ['tokenization', 'embeddings', 'attention-transformers'],
    tasks: [
      'Train BPE merges in the tokenizer playground; count tokens with a real tokenizer',
      'Build a small semantic search over your own notes with an embedding model',
      'Implement scaled dot-product attention in NumPy and check it against the worked example',
    ],
    build: 'A character-level or tiny-BPE GPT (a few million parameters) trained on a small text corpus, nanoGPT-style.',
  },
  {
    week: 9,
    phase: 'Phase 4 · Transformers',
    title: 'How LLMs are trained and how they generate',
    goal: 'Know the pre-training → SFT → preference pipeline and control decoding.',
    topics: ['llm-training', 'decoding-sampling'],
    tasks: [
      'Estimate training FLOPs and memory for three model sizes',
      'Experiment with temperature/top-p in the sampling playground and with a real API',
      'Read summaries of the GPT-3, Chinchilla and InstructGPT papers',
    ],
    build: 'Add temperature, top-k and top-p sampling to your tiny GPT and compare outputs.',
  },
  {
    week: 10,
    phase: 'Phase 5 · Building with LLMs',
    title: 'Prompting and RAG',
    goal: 'Build a grounded question-answering system and measure it.',
    topics: ['prompt-engineering', 'vector-databases', 'rag'],
    tasks: [
      'Rewrite a weak prompt three times, measuring each version on 20 test inputs',
      'Break retrieval in the RAG playground: chunk size, top-k, query wording',
      'Create a 50-question eval set for your documents',
    ],
    build: 'A RAG chatbot over a real document set (hybrid search + re-ranker + citations), with recall@k and faithfulness scores.',
  },
  {
    week: 11,
    phase: 'Phase 5 · Building with LLMs',
    title: 'Fine-tuning, agents and evals',
    goal: 'Adapt models to tasks and build tool-using agents you can trust.',
    topics: ['fine-tuning', 'agents-tool-use', 'llm-evaluation'],
    tasks: [
      'Fine-tune a small open model with LoRA/QLoRA on a classification or extraction task',
      'Build an agent with 3–4 tools and human confirmation for side effects',
      'Write code-based and LLM-as-judge graders; calibrate the judge on 30 hand-labelled cases',
    ],
    build: 'An agent (for example a research or support assistant) with tracing, a task-level eval suite, and a cost report.',
  },
  {
    week: 12,
    phase: 'Phase 6 · Advanced & production',
    title: 'Generative models, RL, serving and safety',
    goal: 'Round out the frontier topics and ship something production-shaped.',
    topics: ['generative-models', 'reinforcement-learning', 'inference-serving', 'ai-safety'],
    tasks: [
      'Train the Q-learning gridworld agent and explain each scenario’s outcome',
      'Serve an open model with vLLM or Ollama; compare 16-bit vs 4-bit latency and quality',
      'Write a one-page risk assessment (misuse, bias, privacy, injection) for your capstone',
    ],
    build: 'Capstone: deploy your RAG or agent project with an eval suite, monitoring, guardrails and a short public write-up.',
  },
  {
    week: 13,
    phase: 'Phase 7 · Going deeper',
    title: 'Inside modern LLMs and RL for reasoning',
    goal: 'Read a modern open-model architecture end to end and understand how reasoning models are trained with RL.',
    topics: ['modern-llm-architecture', 'rl-for-llms'],
    tasks: [
      'Type out the 60-line GPT and train it on a small text file until samples look like the data',
      'Swap LayerNorm → RMSNorm and GELU → SwiGLU; compare loss curves at equal parameters',
      'Compute the KV-cache size of an open model you use, with and without GQA',
      'In the GRPO lab, explain why identical rewards give no learning signal',
    ],
    build: 'Fine-tune a small instruct model with GRPO (e.g. TRL’s GRPOTrainer) on a maths dataset with an exact-match reward, and plot accuracy before and after.',
  },
  {
    week: 14,
    phase: 'Phase 7 · Going deeper',
    title: 'MLOps and doing research',
    goal: 'Ship a model the way teams do, and learn to run experiments whose results you can trust.',
    topics: ['mlops', 'ai-research-workflow'],
    tasks: [
      'Put an earlier project under DVC with an S3 (or local) remote and a dvc.yaml pipeline',
      'Track every training run in MLflow and register the best model',
      'Serve it with FastAPI in Docker and add a GitHub Actions workflow with data and model checks',
      'Re-run one earlier experiment with 5 seeds and report mean ± std',
    ],
    build: 'Write a short paper-style report (abstract, method, results, ablation, limitations) about one of your experiments and publish it with the code.',
  },
];
