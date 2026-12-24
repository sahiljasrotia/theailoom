import type { Topic } from '../types';

export const research: Topic = {
  slug: 'ai-research-workflow',
  title: 'Doing AI Research: Experiments, Ablations & Papers',
  level: 'Advanced',
  minutes: 20,
  summary:
    'The workflow behind a credible AI result: reading papers efficiently, choosing a question, strong baselines, reproducible experiments, ablations, seeds and statistics, writing a clear paper, and publishing code, with the pitfalls that sink most results.',
  tags: ['research', 'experiments', 'ablation', 'baselines', 'reproducibility', 'statistics', 'paper writing', 'arXiv'],
  steps: [
    {
      title: 'Start here: the mental model',
      body: `
**In one sentence:** research is turning a sharp question into a fair, reproducible experiment and then explaining the answer so clearly that others can trust it and build on it.

\`\`\`
question → hypothesis → baseline → small experiment → iterate
       → full experiments + ablations → write → release code
\`\`\`

The bar is not "my number is bigger". It is: **is the improvement real** (not noise or tuning luck), **is it caused by what I claim** (ablations), and **would someone else get it** (reproducibility)?

You do not need a lab to start. Many good papers are careful empirical studies on small models, cheap reproductions that confirm or overturn a popular claim, new evaluation sets, or a simple idea tested thoroughly.
`,
    },
    {
      title: 'Reading papers and finding a question',
      body: `
**Three-pass reading:**
1. **Five minutes**: title, abstract, figures, conclusion. What is the claim? Is it relevant?
2. **One hour**: the method and main results tables. Could you explain it to a colleague? What are the baselines?
3. **Deep**: re-derive the maths or reimplement the core. This is where you find gaps.

**Where questions come from:**
- A gap or limitation a paper admits ("we only tested on English").
- A surprising result you cannot reproduce, or that might not hold at another scale.
- Combining two ideas from different areas.
- A cheaper way to get the same result.

**A good question** is specific and falsifiable: "Does dropping the std normalisation in GRPO change accuracy on GSM8K for 1 B-parameter models?" beats "Make RL better".

Keep a research log: date, what you ran, why, what happened. Future you will not remember.
`,
    },
    {
      title: 'Baselines and experimental hygiene',
      body: `
**Baselines decide whether a result means anything.**
- Include the **simplest** reasonable approach (a linear model, a prompt without tricks) and the **strongest** published one.
- Give baselines the **same tuning budget**, data and compute as your method. Under-tuned baselines are the most common way papers overclaim.

**Hygiene that makes results trustworthy:**
- One config file per run; log everything (tracker such as W&B or MLflow).
- Fix seeds, record library versions and hardware.
- **Start small**: overfit one batch, then a small model on a data subset. Only scale once the small version behaves as expected.
- Never look at the **test set** while developing. Tune on validation; touch test once, at the end.
- Budget compute up front: how many runs × seeds × sizes can you afford?
`,
    },
    {
      title: 'Ablations',
      body: `
An **ablation** removes or swaps one component at a time to show what actually matters.

| Run | Component A | Component B | Score |
|---|---|---|---|
| Full method | ✓ | ✓ | 74.1 |
| without A | ✗ | ✓ | 73.8 |
| without B | ✓ | ✗ | 70.2 |
| Baseline | ✗ | ✗ | 69.9 |

Here B does almost all the work; A is within noise. Honest papers say so, and often drop A.

**Good ablation practice:**
- Change **one thing** per row.
- Use the same seeds and budget for every row.
- Include **sensitivity sweeps** for key hyper-parameters (does it only work at one learning rate?).
- When possible, check the effect at **two or more scales**: some tricks help small models and vanish at large ones, or the reverse.
`,
    },
    {
      title: 'Seeds and statistics',
      body: `
Deep learning results vary with the random seed (initialisation, data order, dropout), often by more than the improvements papers report.

**Minimum standard:**
- Run **3–5 seeds** (more for small differences) and report **mean ± std** or a confidence interval.
- Compare methods with the same seeds.
- For a test set of n examples, accuracy itself has sampling error: standard error ≈ √(p(1 − p)/n). On 1,000 examples at 70%, that is about ±1.4 points (one standard error), so a 0.5-point gain on a single run means very little.
- Use a significance test (Welch’s t-test across seeds, or paired bootstrap over test examples) before claiming "better".

**Avoid:** reporting the best seed, tuning on the test set, trying many variants and reporting only the winner without correction, and comparing against numbers copied from papers that used different data splits or prompts.
`,
    },
    {
      title: 'Writing the paper',
      body: `
**Standard structure:**
1. **Abstract**: problem, approach, key result with a number, why it matters. Four to six sentences.
2. **Introduction**: the problem, why existing work falls short, your idea, and a bullet list of **contributions**.
3. **Related work**: position your work fairly; reviewers notice missing citations.
4. **Method**: enough detail to reimplement; one clear figure of the method.
5. **Experiments**: setup (data, models, baselines, metrics, compute), main results table, ablations, analysis.
6. **Limitations**: what you did not test and where it might fail. Reviewers trust papers that state limits.
7. **Conclusion**, then appendix with hyper-parameters, extra results and prompts.

**Writing tips:** write the introduction and the main figure first; every claim in the abstract must be backed by a table or figure; label axes and units; put the key number in the caption; prefer short sentences and define every symbol.
`,
    },
    {
      title: 'Publishing and releasing',
      body: `
- **arXiv**: post a preprint so the work is public and citable immediately (first-time submitters may need an endorsement).
- **Venues**: NeurIPS, ICML and ICLR for ML broadly; ACL, EMNLP and NAACL for NLP; CVPR, ICCV and ECCV for vision. Workshops at these conferences are a friendlier first target. Most use double-blind review: anonymise the paper and code links.
- **Code**: release a clean repository with an environment file, one command per main result, configs, and trained checkpoints if possible. Many venues have reproducibility checklists that ask for this.
- **Data and models**: Hugging Face Hub for weights and datasets, with a model card describing intended use and limitations.
- **Communicate**: a short thread or blog post with the main figure reaches far more people than the PDF alone.
`,
    },
    {
      title: 'Worked example: is the gain real?',
      body: `
Method A scores 71.2 ± 0.8 and method B 70.6 ± 1.1 (mean ± std over 5 seeds each). Is A better?

\`\`\`
difference         = 71.2 − 70.6 = 0.6
standard error     = √(0.8²/5 + 1.1²/5) = √(0.128 + 0.242) = √0.37 ≈ 0.61
t (Welch)          ≈ 0.6 / 0.61 ≈ 0.99
\`\`\`

A t of about 1 is far from the ≈ 2.3 needed for p < 0.05 with these few degrees of freedom. **The data do not show A is better.** Options: run more seeds, use a larger or paired evaluation (same test examples, paired bootstrap), or report the methods as comparable.

If you had run one seed each, you might have seen A = 72.3 and B = 69.4 and claimed a 2.9-point win. That is exactly how irreproducible results get published.
`,
    },
    {
      title: 'Cheat sheet',
      body: `
- Research = sharp question → fair experiment → clear explanation → released code.
- Read papers in **three passes**; keep a research log.
- **Strong, equally tuned baselines**; never tune on test.
- Start small: overfit a batch, then small model, then scale.
- **Ablate** one component at a time; check sensitivity and scale.
- **3–5+ seeds**, mean ± std, significance tests; accuracy SE ≈ √(p(1 − p)/n).
- Paper: abstract with a number, contributions list, method figure, results + ablations, limitations.
- Publish on arXiv, release code and configs, share the key figure.
`,
    },
  ],
  questions: [
    {
      q: 'What is an ablation study and why do reviewers expect one?',
      level: 'Intermediate',
      a: 'An ablation removes or replaces one component of a method at a time, under the same budget and seeds, to measure each component’s contribution. Without it a paper only shows that a bundle of changes helped, not which part caused the gain; often one component does all the work and others are noise. Reviewers expect ablations because they support causal claims about the method, reveal unnecessary complexity, and help others reuse the parts that matter.',
    },
    {
      q: 'Your new method beats the baseline by 0.4 points on one run. What do you do before claiming an improvement?',
      level: 'Advanced',
      a: 'Check whether the gap exceeds the noise. Run several seeds for both methods with identical settings and report mean ± std; estimate the test-set sampling error (√(p(1−p)/n)); and use a significance test such as Welch’s t-test across seeds or a paired bootstrap over test examples. Also verify the baseline received the same tuning budget, that nothing was tuned on the test set, and ideally that the gain holds on a second dataset or model size.',
    },
    {
      q: 'What makes a research result reproducible, and what should a code release contain?',
      level: 'Intermediate',
      a: 'Reproducibility needs the exact code, data (or instructions to obtain it), splits, configurations and hyper-parameters, seeds, software versions and hardware details, plus a clear description of evaluation. A good release has a pinned environment, a README with one command per table or figure, configs for every reported run, evaluation scripts, trained checkpoints where possible, and a licence, so someone else can regenerate the numbers without contacting the authors.',
    },
    {
      q: 'Name common pitfalls that lead to overclaimed ML results.',
      level: 'Advanced',
      a: 'Under-tuned or outdated baselines; tuning hyper-parameters or prompts on the test set; reporting a single seed or the best of many; data leakage or benchmark contamination (test items present in pre-training data); comparing against numbers from papers with different splits or prompts; unequal compute budgets; selective reporting of datasets where the method wins; and missing ablations, so improvements are attributed to the wrong component.',
    },
  ],
  quiz: [
    {
      q: 'A test set has 400 examples and a model scores 80%. One standard error of that accuracy is about:',
      options: ['0.2 points', '2 points', '8 points', '20 points'],
      answer: 1,
      explain: '√(0.8 × 0.2 / 400) = √0.0004 = 0.02, i.e. 2 points.',
    },
    {
      q: 'When should you evaluate on the test set?',
      options: ['After every experiment', 'Once, at the end, with the final chosen method', 'Whenever validation looks good', 'Only for baselines'],
      answer: 1,
      explain: 'Repeatedly checking the test set turns it into a validation set and inflates results.',
    },
    {
      q: 'In an ablation table, removing component A changes the score from 74.1 to 73.8 with a seed std of 0.5. The fair conclusion is:',
      options: ['A is essential', 'A’s effect is within noise', 'A hurts performance', 'The baseline is wrong'],
      answer: 1,
      explain: 'A 0.3-point change is smaller than the seed-to-seed variation.',
    },
    {
      q: 'Which section most increases reviewer trust when written honestly?',
      options: ['Related work', 'Limitations', 'Acknowledgements', 'Abstract length'],
      answer: 1,
      explain: 'Clearly stated limitations show the authors understand where the method may fail.',
    },
  ],
};
