# The AI Loom — AI from basics to advanced, learned by doing

A sibling to **The Java Loom** and **SysDesign Atlas**: same learning model, applied to AI.

## Learning model (same as the sibling apps)

Every topic is a stepped lesson:

1. **Start here: the mental model**: an analogy and a one-sentence definition
2. **Key terms**
3. **Core sections**: 3–5 steps that build the idea up
4. **Worked example**: numbers you can follow by hand
5. **Cheat sheet**
6. **Interview / senior signals**: what strong engineers say
7. **Check yourself**: a short quiz

Many topics also have a **playground**: an in-browser simulation with "break-it" scenarios
(for example, set the learning rate to 2.0 and watch gradient descent diverge).

## Curriculum: 6 modules, basic → advanced

| # | Module | Topics |
|---|--------|--------|
| 1 | **Foundations** | What AI/ML really is · Math you actually need (vectors, matrices, derivatives) · Matrix calculus & SVD (Jacobians, Hadamard, low rank, EMA) 🎛 · Probability & statistics for ML · Data, features & the ML workflow |
| 2 | **Classical ML** | Linear regression & gradient descent 🎛 · Logistic regression & classification · Overfitting, bias/variance & regularization 🎛 · Evaluation metrics (precision/recall/ROC) 🎛 · Decision trees & ensembles · Unsupervised learning: k-means & PCA 🎛 |
| 3 | **Deep Learning** | Tensors, shapes & PyTorch 🎛 · Neurons, activations & the MLP 🎛 · Backpropagation · Training deep nets: optimizers, init, normalization · CNNs for vision 🎛 · RNNs, LSTMs & sequence models |
| 4 | **NLP & Transformers** | Tokenization 🎛 · Embeddings & vector similarity 🎛 · Attention & the Transformer 🎛 · Inside modern LLMs: GPT from scratch, RMSNorm, SwiGLU, GQA/MLA, MoE · How LLMs are trained (pretraining, scaling laws) · Decoding: temperature, top-k, top-p 🎛 |
| 5 | **Building with LLMs** | Prompt engineering · RAG: retrieval-augmented generation 🎛 · Fine-tuning, LoRA, RLHF & DPO · Agents & tool use · Evaluating LLM apps |
| 6 | **Advanced & Production** | Generative models: VAEs, GANs & diffusion · Reinforcement learning 🎛 · Deep RL & RL for reasoning: DQN, PPO, GRPO 🎛 · Inference & serving: quantization, KV cache, batching · MLOps: DVC, MLflow, Docker, CI/CD, monitoring · AI safety, alignment & interpretability · Doing AI research: experiments, ablations & papers |

🎛 = interactive playground (16 in total)

## App pages

- **Topics** (home): hero, stats, your progress, module cards, sidebar with per-module progress
- **Topic page**: lesson stepper (← → keys), playground, "Mark as complete", previous/next
- **Questions**: every interview Q&A, filterable by module and level, with reveal-answer
- **Practice**: random multiple-choice quiz drawn from all topics, with score and explanations
- **Roadmap**: a 14-week plan, basic → advanced, with checkboxes
- **History**: filterable timeline from 1763 to today (`content/history.ts`; update `historyUpdated` when adding events) and seven “How it works” explanations (`content/howItWorks.ts`)
- **Glossary**: searchable AI terms
- **Search** (Ctrl/⌘ K), **light/dark theme**, progress saved in localStorage

## Tech

- Vite + React + TypeScript + React Router, plain CSS (no UI framework)
- Content lives in typed data files: `src/content/*.ts`
- Playgrounds are self-contained React components using SVG/canvas, with no ML libraries; all maths is hand-written so it can be read and learned from
- Deploys to Vercel as a static SPA (`vercel.json` rewrites)

## Build order

1. Scaffold, layout, theme, routing, progress store
2. Markdown-lite renderer and lesson stepper
3. Content for all 36 topics (lessons, Q&As, quizzes)
4. Playgrounds
5. Questions, Practice, Roadmap, Glossary, Search
6. Type-check, build, and click through in the browser

## Additions (Dec 2026)

After comparing with fanout.sh’s AI research course, added 6 topics to fill gaps: matrix calculus & SVD, tensors & PyTorch, modern LLM internals, deep RL / GRPO, MLOps, and the research workflow; 3 new playgrounds (low-rank SVD, tensor shape lab, GRPO & PPO-clip lab); 20 glossary terms; roadmap weeks 13–14.

History update: added the History page, the Vector Databases topic with its index playground, and 5 glossary terms. History entries also appear in search.

## Animated videos

35 narrated explainer videos (`src/explainers`), ported from SysDesign Atlas's engine: a 1280×720 keyframe stage, a player with chapters, subtitles, speed and full screen, and a Kokoro voice-over.

- Scripts: `src/explainers/scripts/*.ts`; list and lesson links: `src/explainers/registry.ts`
- Shown on: `/videos`, `/videos/:id`, a "Watch" button on linked lessons, and the History page
- After editing a script: `npm run voice:video <id>` (needs Python with kokoro-onnx; model files are read from `../hld/.kokoro` unless `KOKORO_DIR` is set), then `npm run check:videos`
- Voice files (`public/explainers/<id>/voice.mp3`) are not precached; the player stores one for offline use the first time it is played

### Video phase 2

Added 6 videos on lessons that had none: Why Models Memorise (overfitting), How AI Sees Images (CNNs), How an LLM Is Trained (pretraining, SFT, RLHF/DPO, GRPO, LoRA), Prompt Engineering, AI Agents & Tool Use, and How AI Makes Images (diffusion).

### Video phase 3

Added 6 more: Decision Trees & Forests, Finding Patterns Without Labels (unsupervised learning), Is the Model Any Good? (evaluation metrics), Learning by Trial and Error (reinforcement learning), Serving an LLM Fast (inference and serving), and Keeping AI Safe. The series now runs from the history of AI to AI safety, which is the last video.

### Video phase 4

Added 6 more: Probability & Statistics, Logistic Regression, Training Deep Networks, Networks With Memory (RNNs and LSTMs), Evaluating LLM Apps, and From Notebook to Production (MLOps). The registry order was reworked so every video's closing "Next:" line names the video that really follows (11 older closing lines were changed and re-voiced). Lessons still without a video: math essentials, matrix calculus & SVD, ML workflow, tensors & PyTorch, and the AI research workflow.

### Video phase 5

Added the last 5, so every lesson now has a video: The Math Behind ML, The ML Workflow, Matrix Calculus & SVD, Tensors & PyTorch, and Doing AI Research. They slot into the series after the history video, before evaluation, between neural networks and training deep nets, and at the very end. Four older closing lines were changed and re-voiced (story of AI, unsupervised, neural networks, safety) so each still names the video that follows.

### Video phase 6

Three videos on LLMs outside the lessons: Before an LLM Is Trained (compute budget, collecting, cleaning, deduplicating, the data mix, pilot runs), LLMs Meet the Real World (knowledge cutoff, messy input, confident guesses, grounding, bad context, drift) and Searching With an LLM (the request, the tool call, the search, picking passages, citations, checking sources). They sit after attention, after LLM training, and after "What Happens When You Ask a Chatbot". They use the registry's new `also` field: lessons list them under "More videos on this" without replacing their own video. Three older closing lines were changed and re-voiced (attention, LLM training, ask a chatbot).

Also added From Words to Numbers (6 min): one question followed as numbers, with the how and why of each step (tokens and IDs, embedding vectors, position, attention, layers, logits, softmax, picking a token, back to text and repeat). It sits between "What Happens When You Ask a Chatbot" and "Searching With an LLM", and is listed under "More videos" on the tokenization, embeddings, attention and decoding lessons. The chatbot video's closing line was changed to lead into it.

## Public launch

- `public/robots.txt` allows all crawlers and points to `public/sitemap.xml`.
- `public/sitemap.xml` and `public/llms.txt` are written by the build from the page list in `src/seo.ts` (no separate step).
- `index.html` has Open Graph and Twitter tags with `public/og-image.png` (1200×630, made by `node scripts/og-image.mjs`; update the counts in that script when they change). The image is kept out of the offline cache.
- Each page sets its own browser title and canonical link (`titleFor` in `src/App.tsx`).
- `/about` (footer link): privacy (no accounts, cookies or analytics; progress stays in the browser), accuracy note and credits (Kokoro-82M, Apache 2.0).
- Left to the owner: submit the sitemap in Google Search Console, and optionally a custom domain.

## Prerendering (readable without JavaScript)

- `npm run build` = type-check, client build, server build (`src/entry-server.tsx` → `dist-ssr/`), then `scripts/prerender.mjs`: one HTML file per page in `src/seo.ts` (79), with its own title, description, canonical, Open Graph tags and JSON-LD (WebSite + Organization on /, LearningResource + BreadcrumbList on lessons, VideoObject on videos, DefinedTermSet on /glossary), plus `404.html`, `sitemap.xml` and `llms.txt`.
- The browser hydrates the HTML. Browser-only state (saved progress, theme, query strings, shuffled practice) appears right after hydration: `useHydrated` / `useClientSearchParams` in `src/ssr.ts`, and the progress store's server snapshot.
- Every lesson step and interview answer is in the HTML. With JavaScript on, CSS (the `js` class set in index.html) shows one step at a time and hides closed answers. `.js-only` / `.nojs-only` mark controls for one case or the other. Video pages carry the narration as a transcript.
- `vercel.json` has no catch-all rewrite: unknown URLs get `404.html` with a real 404 status.
- Offline: the service worker fetches pages network-first, then uses the copy kept from an earlier visit, then `shell.html` (the empty app, precached), which renders the requested page in the browser.
- A VideoObject's `uploadDate` is `produced` in its voice track (written by `npm run voice:video`). Each video also gets a thumbnail (its title card, `dist/explainers/<id>/thumb.png`, drawn by the prerender step), used as `thumbnailUrl` and as the page's og:image.
- Local check: `npm run build` then `npm run serve:dist` (http://localhost:4174 serves dist/ the way Vercel does, with a real 404).
