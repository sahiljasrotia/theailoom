# The AI Loom

The AI Loom is a free website for learning artificial intelligence and machine learning, from the basics to advanced topics, for beginners, students and developers preparing for AI interviews. No sign-up needed.

**Live site: https://theailoom.vercel.app/**

![The AI Loom lesson page "Attention & the Transformer", with the lesson list on the left and an interactive self-attention playground below the lesson summary](docs/screenshot-attention-lesson.png)

The site has:

- 36 lessons, each with steps to read, interview questions and a short quiz
- 35 narrated, animated videos (about 144 minutes in total)
- 16 interactive playgrounds
- 151 interview questions with answers
- 144 quiz questions to practise with
- 110 glossary terms in plain English
- A 14-week roadmap and a history of AI

## What you can learn

The lessons are grouped into six modules.

### 1. Foundations

What AI is, the maths you need, and how a machine learning project goes from data to a model.

- [What AI & Machine Learning Really Are](https://theailoom.vercel.app/topic/what-is-ai)
- [The Math You Actually Need](https://theailoom.vercel.app/topic/math-essentials)
- [Matrix Calculus & SVD](https://theailoom.vercel.app/topic/matrix-calculus-svd)
- [Probability & Statistics for ML](https://theailoom.vercel.app/topic/probability-statistics)
- [Data, Features & the ML Workflow](https://theailoom.vercel.app/topic/ml-workflow)

### 2. Classical ML

Regression, classification, overfitting, metrics, trees and clustering.

- [Linear Regression & Gradient Descent](https://theailoom.vercel.app/topic/linear-regression)
- [Logistic Regression & Classification](https://theailoom.vercel.app/topic/logistic-regression)
- [Overfitting, Bias–Variance & Regularization](https://theailoom.vercel.app/topic/overfitting-regularization)
- [Evaluation Metrics: Precision, Recall, ROC](https://theailoom.vercel.app/topic/evaluation-metrics)
- [Decision Trees & Ensembles](https://theailoom.vercel.app/topic/trees-ensembles)
- [Unsupervised Learning: k-Means & PCA](https://theailoom.vercel.app/topic/unsupervised-learning)

### 3. Deep Learning

Neurons, backpropagation, how deep networks are trained, and networks for images and sequences.

- [Tensors, Shapes & PyTorch Essentials](https://theailoom.vercel.app/topic/tensors-pytorch)
- [Neurons, Activations & the MLP](https://theailoom.vercel.app/topic/neural-networks)
- [Backpropagation](https://theailoom.vercel.app/topic/backpropagation)
- [Training Deep Nets: Optimizers, Init & Normalization](https://theailoom.vercel.app/topic/training-deep-nets)
- [CNNs for Computer Vision](https://theailoom.vercel.app/topic/cnns)
- [RNNs, LSTMs & Sequence Models](https://theailoom.vercel.app/topic/rnns-sequences)

### 4. NLP & Transformers

How text becomes numbers, how attention works, how large language models (LLMs) are trained, and how they pick each next word.

- [Tokenization](https://theailoom.vercel.app/topic/tokenization)
- [Embeddings & Vector Similarity](https://theailoom.vercel.app/topic/embeddings)
- [Attention & the Transformer](https://theailoom.vercel.app/topic/attention-transformers)
- [Inside Modern LLMs: GPT from Scratch to Llama, DeepSeek & Qwen](https://theailoom.vercel.app/topic/modern-llm-architecture)
- [How LLMs Are Trained](https://theailoom.vercel.app/topic/llm-training)
- [Decoding: Temperature, Top-k, Top-p](https://theailoom.vercel.app/topic/decoding-sampling)

### 5. Building with LLMs

Prompting, retrieval-augmented generation (RAG), fine-tuning, agents and evaluation.

- [Prompt Engineering](https://theailoom.vercel.app/topic/prompt-engineering)
- [Vector Databases: How They Store & Search Meaning](https://theailoom.vercel.app/topic/vector-databases)
- [RAG: Retrieval-Augmented Generation](https://theailoom.vercel.app/topic/rag)
- [Fine-tuning: LoRA, RLHF & DPO](https://theailoom.vercel.app/topic/fine-tuning)
- [Agents & Tool Use](https://theailoom.vercel.app/topic/agents-tool-use)
- [Evaluating LLM Applications](https://theailoom.vercel.app/topic/llm-evaluation)

### 6. Advanced & Production

Image generation, reinforcement learning, serving models, MLOps, AI safety and research.

- [Generative Models: VAEs, GANs & Diffusion](https://theailoom.vercel.app/topic/generative-models)
- [Reinforcement Learning](https://theailoom.vercel.app/topic/reinforcement-learning)
- [Deep RL & RL for Reasoning: DQN, Policy Gradients, PPO, GRPO](https://theailoom.vercel.app/topic/rl-for-llms)
- [Inference & Serving: Quantization, KV Cache, Batching](https://theailoom.vercel.app/topic/inference-serving)
- [MLOps: From Notebook to Production](https://theailoom.vercel.app/topic/mlops)
- [AI Safety, Alignment & Interpretability](https://theailoom.vercel.app/topic/ai-safety)
- [Doing AI Research: Experiments, Ablations & Papers](https://theailoom.vercel.app/topic/ai-research-workflow)

## Popular starting points

- New to AI: [What AI & Machine Learning Really Are](https://theailoom.vercel.app/topic/what-is-ai)
- How ChatGPT-style models work: [Attention & the Transformer](https://theailoom.vercel.app/topic/attention-transformers)
- Building with your own documents: [RAG: Retrieval-Augmented Generation](https://theailoom.vercel.app/topic/rag)
- Preparing for interviews: [151 interview questions with answers](https://theailoom.vercel.app/questions)
- Planning your study: [the 14-week roadmap](https://theailoom.vercel.app/roadmap)
- Looking up a term: [the glossary](https://theailoom.vercel.app/glossary)
- Watching instead of reading: [all 35 videos](https://theailoom.vercel.app/videos)

## How it is different

- **Playgrounds run in your browser.** 16 lessons have a hands-on playground, such as a gradient descent demo, a neural network you can train, a tokenizer and a RAG pipeline. Nothing is sent to a server.
- **Animated videos.** 35 short videos explain ideas step by step, with a voice-over and subtitles. Each video page also has a written transcript.
- **Quizzes and practice.** Every lesson ends with a short quiz, and the Practice page mixes questions from all lessons.
- **Progress stays in your browser.** Completed lessons, quiz scores and roadmap ticks are saved in your browser's local storage only.
- **No accounts, no cookies, no analytics, no ads.**
- **Works offline.** You can install the site as an app, and it keeps working without a connection.
- **Readable without JavaScript.** Every page is built as plain HTML, so the full text of each lesson is there even if scripts are turned off.

## Run it locally

You need [Node.js](https://nodejs.org/) (version 24 was used to build this site).

```bash
git clone https://github.com/sahiljasrotia/theailoom.git
cd theailoom
npm install
npm run dev
```

Then open http://localhost:5173.

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks, builds the site, and writes every page as HTML into `dist/`, along with `sitemap.xml` and `llms.txt` |
| `npm run serve:dist` | Serves the built site at http://localhost:4174, the same way it runs online |
| `npm run preview` | Vite's own preview of the built site |
| `npm run check:videos` | Checks every video script for layout and timing problems |
| `npm run voice:video <id>` | Makes the voice-over for one video. Needs Python, ffmpeg and a local [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) model, so most people will not need it |

`PLAN.md` explains how the site is put together.

## Tech stack

- [React](https://react.dev/) 18 and [React Router](https://reactrouter.com/) 6
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/) 5, with pages pre-rendered to HTML at build time
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) for offline use
- Video voice-overs made with the open Kokoro-82M text-to-speech model
- Hosted on [Vercel](https://vercel.com/)

## Found a mistake?

If something in a lesson, video or answer is wrong or unclear, please [open an issue](https://github.com/sahiljasrotia/theailoom/issues/new). Include the page link and what you think it should say.

## Licence

This repository uses two licences.

- **Code: [MIT](LICENSE).** You can reuse the code for anything, including commercial work, if you keep the copyright notice.
- **Learning content: [CC BY-NC-SA 4.0](LICENSE-CONTENT).** You can share and adapt it if you credit The AI Loom and Sahil Jasrotia with a link to https://theailoom.vercel.app/, do not use it commercially, and share your version under the same licence.

"Learning content" means:

- the lessons, interview questions, quizzes, glossary, roadmap and history in `src/content/`
- the video scripts in `src/explainers/scripts/` and their voice-over timings in `src/explainers/voice/`
- the voice-over audio in `public/explainers/`
- the images in `docs/` and `public/og-image.png`
- the promo video, cover image, subtitles and post text in `promo/` (but `promo/make-promo.mjs` is code)

Everything else is code. The voice-overs were made with the Kokoro-82M model, which is itself licensed under Apache 2.0.

## Author

Made by [Sahil Jasrotia](https://sahiljasrotia.vercel.app/).

Sister sites:

- [The Java Loom](https://thejavaloom.vercel.app/): Java and Spring Boot
- [SysDesign Atlas](https://systemdesignmadeeasy.vercel.app/): system design
