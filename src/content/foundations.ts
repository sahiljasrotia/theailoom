import type { Module } from './types';
import { matrixCalculus } from './extra/matrixCalculus';

export const foundations: Module = {
  id: 'foundations',
  title: 'Foundations',
  emoji: '🧭',
  color: '#0ea5e9',
  blurb: 'What AI actually is, the maths you genuinely need, and how an ML project flows from data to a deployed model.',
  topics: [
    {
      slug: 'what-is-ai',
      title: 'What AI & Machine Learning Really Are',
      level: 'Beginner',
      minutes: 14,
      summary:
        'AI vs ML vs deep learning vs generative AI, the three learning paradigms, and the single idea behind all of it: learn a function from data instead of writing it by hand.',
      tags: ['AI', 'ML', 'supervised', 'unsupervised', 'reinforcement', 'history'],
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** machine learning is writing a program that *finds its own rules* from examples, instead of you writing the rules by hand.

**An analogy.** Teaching a child to recognise cats:

- **Traditional programming:** you write rules: "pointy ears AND whiskers AND fur → cat". It breaks the first time it meets a sphynx cat or a fox.
- **Machine learning:** you show 10,000 labelled photos. The child (the model) adjusts their internal sense of "cat-ness" each time they get one wrong. Nobody writes the rules down; they emerge from the examples.

\`\`\`
Traditional:   rules + data  →  answers
ML:            data + answers →  rules (a "model")
\`\`\`

> Every model in this course, from a straight line to GPT-scale transformers, is the same thing: a **function with adjustable numbers (parameters)**, plus a **way to measure how wrong it is (loss)**, plus a **way to nudge the numbers to be less wrong (optimisation)**.
`,
        },
        {
          title: 'Key terms',
          body: `
| Term | Plain meaning |
|---|---|
| **Model** | A function \`f(x; θ)\` that turns an input into a prediction. θ (theta) are its parameters. |
| **Parameters / weights** | The adjustable numbers inside the model. GPT-3 has 175 billion; a straight line has 2. |
| **Training** | Searching for parameter values that make predictions match the data. |
| **Inference** | Using the trained model on new inputs. |
| **Features** | The input variables (pixel values, house size, word IDs). |
| **Label / target** | The answer you want predicted (price, "cat", next word). |
| **Loss** | One number saying how wrong the model is. Training = minimising it. |
| **Generalisation** | Doing well on data the model has *never seen*. The whole point. |
| **Hyperparameters** | Settings you choose, not learned: learning rate, layers, batch size. |
`,
        },
        {
          title: 'AI ⊃ ML ⊃ Deep Learning ⊃ Generative AI',
          body: `
These are nested circles, not competitors.

- **Artificial Intelligence**: any technique making machines act "intelligently". Includes hand-written rules, search (chess engines), planning and expert systems.
- **Machine Learning**: the subset that *learns from data*. Linear regression, decision trees, SVMs, neural networks.
- **Deep Learning**: ML using *neural networks with many layers*. Learns its own features from raw data (pixels, audio, text).
- **Generative AI**: deep learning models that *produce* new content (text, images, code, audio): LLMs, diffusion models.

### A very short history

| Era | What happened |
|---|---|
| 1950s–80s | Symbolic AI, perceptron (1958), "AI winters" when promises outran compute |
| 1990s–2000s | Statistical ML: SVMs, random forests, boosting. Works on tabular data. |
| 2012 | **AlexNet** wins ImageNet with a deep CNN on GPUs. The deep learning era begins. |
| 2017 | **"Attention Is All You Need"** introduces the Transformer. |
| 2018–2020 | BERT, GPT-2, GPT-3: scale + transformers + internet text = surprising abilities |
| 2022+ | ChatGPT, instruction tuning + RLHF; diffusion for images; agents and tool use |
`,
        },
        {
          title: 'The three ways a machine learns',
          body: `
### 1. Supervised learning: learn from labelled examples
You have inputs **and** correct answers.
- **Regression**: predict a number (house price, temperature).
- **Classification**: predict a category (spam / not spam, which digit).

### 2. Unsupervised learning: find structure without labels
- **Clustering**: group similar customers.
- **Dimensionality reduction**: compress 1,000 features into 2 you can plot.
- **Self-supervised learning** is the clever modern twist: create labels *from the data itself*. "Hide the next word, predict it" is how LLMs pre-train on the whole internet without human labels.

### 3. Reinforcement learning: learn from rewards
An **agent** acts in an **environment**, receives **rewards**, and learns a **policy** that maximises long-term reward. Game-playing AIs, robotics, and the RLHF step that makes chatbots helpful.

| Paradigm | Data | Example |
|---|---|---|
| Supervised | (x, y) pairs | Image → "dog" |
| Unsupervised | x only | Group news articles by topic |
| Self-supervised | x, with y carved out of x | Predict the masked word |
| Reinforcement | states, actions, rewards | Win at Go |
`,
        },
        {
          title: 'When should you (not) use ML?',
          body: `
ML is a good fit when:
- The rules are **too complex to write by hand** (recognising faces, translating language).
- The rules **change over time** (fraud patterns, recommendations).
- You have **lots of representative data**.
- An occasional **wrong answer is acceptable** or can be caught.

ML is a bad fit when:
- A simple rule or SQL query solves it (\`if amount > 10,000: flag\`).
- You need **guaranteed correctness** or full explainability (tax calculation).
- You have **little or no data**, or the data does not reflect the real world.

> A senior habit: always ask **"what is the non-ML baseline?"** If a heuristic gets 90% and the model gets 91%, the model may not be worth its maintenance cost.
`,
        },
        {
          title: 'Worked example: spam filter, end to end',
          body: `
1. **Frame it**: binary classification. Input: email text. Output: P(spam).
2. **Data**: 50,000 emails users marked spam/not-spam.
3. **Features**: word counts (classical) or embeddings (modern).
4. **Model**: logistic regression to start (the baseline), maybe a small transformer later.
5. **Loss**: cross-entropy, which punishes confident wrong answers heavily.
6. **Train** on 80% of the data, **validate** on 10% to tune settings, **test** on the final 10% once.
7. **Metric**: not accuracy! If 95% of email is not spam, "never spam" gets 95% accuracy. Use **precision** (of flagged, how many were spam) and **recall** (of spam, how many we caught).
8. **Deploy & monitor**: spammers adapt, so the data distribution drifts and you retrain.

Every later topic zooms into one of these steps.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- ML = learn a function from data: **model + loss + optimiser**.
- AI ⊃ ML ⊃ Deep learning ⊃ Generative AI.
- Supervised (labels), unsupervised (no labels), self-supervised (labels from data), reinforcement (rewards).
- Regression → number. Classification → category.
- The goal is **generalisation** to unseen data, not memorising training data.
- Always build a **simple baseline** first.
`,
        },
      ],
      questions: [
        {
          q: 'What is the difference between AI, machine learning and deep learning?',
          level: 'Beginner',
          a: 'They are nested. **AI** is the broad goal of machines doing intelligent tasks, including rule-based systems and search. **ML** is the subset that learns patterns from data instead of hand-coded rules. **Deep learning** is the subset of ML that uses multi-layer neural networks, which learn their own features from raw inputs such as pixels or text.',
        },
        {
          q: 'Explain supervised vs unsupervised vs reinforcement learning with an example of each.',
          level: 'Beginner',
          a: '- **Supervised:** labelled (x, y) pairs; for example, predict house price from features.\n- **Unsupervised:** only x; find structure, for example cluster customers into segments.\n- **Reinforcement:** an agent acts and receives rewards; for example, learn to play a game.\n\nBonus: **self-supervised** learning (how LLMs pre-train) generates labels from the data itself, such as predicting the next token.',
        },
        {
          q: 'Why is generalisation, not training accuracy, the real goal?',
          level: 'Intermediate',
          a: 'A model can reach 100% training accuracy by memorising, a lookup table in disguise, and then fail on new data. We care about performance on the **distribution the model will face in production**. That is why we hold out validation and test sets and watch the gap between training and validation error.',
        },
        {
          q: 'When would you advise a team NOT to use machine learning?',
          level: 'Intermediate',
          a: 'When a simple rule solves it, when you need guaranteed correctness or auditability, when there is little representative data, or when the cost of errors is unacceptable and cannot be mitigated. Also when the maintenance cost (monitoring, retraining, data pipelines) outweighs a small accuracy gain over a heuristic baseline.',
        },
      ],
      quiz: [
        {
          q: 'Predicting tomorrow’s temperature in °C is which kind of task?',
          options: ['Classification', 'Regression', 'Clustering', 'Reinforcement learning'],
          answer: 1,
          explain: 'The output is a continuous number, so it is regression.',
        },
        {
          q: 'How do LLMs get training labels for pre-training without human annotators?',
          options: ['Reinforcement learning from games', 'Self-supervision: the next token in the text is the label', 'Clustering web pages', 'They do not use labels at all'],
          answer: 1,
          explain: 'Self-supervised learning carves the target out of the input: hide the next word, predict it.',
        },
        {
          q: 'Which three ingredients define nearly every ML model?',
          options: ['Data, GPU, cloud', 'Model with parameters, loss function, optimiser', 'Rules, facts, inference engine', 'Features, labels, dashboards'],
          answer: 1,
          explain: 'A parameterised function, a measure of wrongness, and a way to reduce that wrongness.',
        },
        {
          q: '95% of emails are not spam. A model that always says "not spam" has what accuracy?',
          options: ['5%', '50%', '95%', 'Undefined'],
          answer: 2,
          explain: 'This is why accuracy is misleading on imbalanced data; its recall on spam is 0.',
        },
      ],
    },
    {
      slug: 'math-essentials',
      title: 'The Math You Actually Need',
      level: 'Beginner',
      minutes: 20,
      summary:
        'Vectors, dot products, matrices, derivatives, gradients and the chain rule: just enough linear algebra and calculus to understand every model in this course.',
      tags: ['linear algebra', 'vectors', 'dot product', 'matrices', 'derivatives', 'gradient', 'chain rule'],
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** ML maths is mostly two ideas: **linear algebra** to represent and transform data in bulk, and **calculus** to find which direction makes the model less wrong.

**An analogy.** You are blindfolded on a hilly field and want to reach the lowest point.
- **Linear algebra** is your map: every position, every data point, every word is a list of numbers (a vector).
- **Calculus** is feeling the slope under your feet. The **gradient** tells you which way is uphill, so you step the other way.

> You do not need to derive proofs. You need to *read* a formula like \`y = Wx + b\` and know what shape each piece is.
`,
        },
        {
          title: 'Vectors and the dot product',
          body: `
A **vector** is a list of numbers, a point or arrow in space. A house might be \`[120 m², 3 bedrooms, 12 years old]\`. A word embedding might be 768 numbers.

The **dot product** multiplies matching entries and adds them up:

\`\`\`
a = [1, 2, 3]
b = [4, 5, 6]
a · b = 1×4 + 2×5 + 3×6 = 32
\`\`\`

Why it matters everywhere:
- A **neuron** computes \`w · x + b\`: a weighted sum of its inputs.
- **Similarity**: if two vectors point the same way, their dot product is large. **Cosine similarity** = \`a·b / (|a| |b|)\`, ranging from −1 (opposite) to 1 (same direction). This is how semantic search compares meanings.
- **Attention** in transformers is literally dot products between query and key vectors.

The **norm** \`|a|\` is the vector's length: \`√(1² + 2² + 3²) ≈ 3.74\`.
`,
        },
        {
          title: 'Matrices: many dot products at once',
          body: `
A **matrix** is a grid of numbers. Multiplying a matrix by a vector does one dot product per row:

\`\`\`
W = [[1, 0, 2],      x = [1, 2, 3]
     [0, 1, 1]]

Wx = [1×1 + 0×2 + 2×3,  0×1 + 1×2 + 1×3] = [7, 5]
\`\`\`

So a matrix is a **transformation**: it maps a 3-D vector to a 2-D one. A neural network layer is exactly that: \`y = Wx + b\`, then a non-linearity.

**Shapes are everything.** \`(m × n) · (n × p) → (m × p)\`: the inner dimensions must match. Most deep learning bugs are shape bugs.

| Object | Shape example | Meaning |
|---|---|---|
| Batch of inputs X | (32, 784) | 32 images, 784 pixels each |
| Weights W | (784, 128) | maps 784 features → 128 |
| X·W | (32, 128) | 32 hidden vectors |

**Tensors** are just the generalisation to more dimensions: a batch of RGB images is \`(batch, channels, height, width)\`.
`,
        },
        {
          title: 'Derivatives and gradients',
          body: `
A **derivative** is the slope of a function at a point: if I nudge x a tiny bit, how much does f(x) change?

\`\`\`
f(x) = x²       f'(x) = 2x
at x = 3: slope = 6  → increasing x increases f quickly
at x = 0: slope = 0  → flat: a minimum
\`\`\`

With many parameters, the **gradient** ∇L is the vector of partial derivatives, one slope per parameter. It points in the direction of **steepest increase** of the loss.

**Gradient descent** steps the other way:

\`\`\`
θ_new = θ_old − learning_rate × ∇L(θ_old)
\`\`\`

That one line trains everything from linear regression to GPT.
`,
        },
        {
          title: 'The chain rule: how backprop works',
          body: `
If y depends on u, and u depends on x, then:

\`\`\`
dy/dx = dy/du × du/dx
\`\`\`

Example: \`y = (3x + 1)²\`. Let \`u = 3x + 1\`, so \`y = u²\`.
- dy/du = 2u
- du/dx = 3
- dy/dx = 2u × 3 = 6(3x + 1)

A neural network is a long chain of functions: layer 1 → layer 2 → … → loss. The chain rule lets us compute how the loss depends on **every** weight by multiplying local slopes backwards through the chain. That algorithm is **backpropagation**, covered in Module 3.
`,
        },
        {
          title: 'Worked example: one gradient step by hand',
          body: `
Model: \`ŷ = w·x\`. One data point: x = 2, y = 10. Start with w = 1. Loss = squared error \`L = (ŷ − y)²\`.

1. Predict: ŷ = 1 × 2 = 2. Loss = (2 − 10)² = **64**.
2. Gradient: dL/dw = 2(ŷ − y) × x = 2 × (−8) × 2 = **−32**.
3. Negative slope means increasing w lowers the loss. With learning rate 0.05: w = 1 − 0.05 × (−32) = **2.6**.
4. Predict again: ŷ = 5.2, loss = (5.2 − 10)² ≈ **23.0**. The loss dropped from 64 to 23.

Repeat and w converges to 5, the value where 5 × 2 = 10. Try the same thing visually in the **Gradient Descent playground** in Module 2.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- **Vector** = list of numbers. **Dot product** = multiply and sum → similarity, weighted sums.
- **Cosine similarity** = dot product of unit vectors, from −1 to 1.
- **Matrix × vector** = a batch of dot products = a linear transformation. Check shapes: (m×n)(n×p) → (m×p).
- **Derivative** = slope. **Gradient** = vector of slopes, points uphill.
- **Gradient descent**: \`θ ← θ − η∇L\`.
- **Chain rule**: multiply local derivatives along a chain → backpropagation.
- Probability and statistics come next.
`,
        },
      ],
      questions: [
        {
          q: 'What does the dot product measure, and where does it show up in ML?',
          level: 'Beginner',
          a: 'It measures how aligned two vectors are, scaled by their lengths. It appears in every neuron (weighted sum `w·x`), in similarity search (cosine similarity on embeddings), and in transformer attention (query · key scores).',
        },
        {
          q: 'Why does gradient descent subtract the gradient rather than add it?',
          level: 'Beginner',
          a: 'The gradient points in the direction of steepest **increase** of the loss. We want to decrease the loss, so we move in the opposite direction: `θ ← θ − η∇L`.',
        },
        {
          q: 'Explain the chain rule and why neural networks depend on it.',
          level: 'Intermediate',
          a: 'For composed functions, the derivative is the product of the local derivatives along the chain: dy/dx = dy/du · du/dx. A network is a deep composition of layers, so the gradient of the loss with respect to an early weight is a product of local gradients through every later layer. Backpropagation computes all of them efficiently in one backward pass, reusing intermediate results.',
        },
        {
          q: 'You get the error "shapes (32,784) and (128,784) not aligned". What is wrong and how do you fix it?',
          level: 'Intermediate',
          a: 'Matrix multiplication needs the inner dimensions to match: (32×784)·(784×128). The weight matrix is stored as (128×784), so transpose it: `X @ W.T`. Frameworks like PyTorch `nn.Linear` store weights as (out, in) and compute `x @ W.T + b` for this reason.',
        },
      ],
      quiz: [
        {
          q: 'What is [1, 2] · [3, 4]?',
          options: ['10', '11', '[3, 8]', '24'],
          answer: 1,
          explain: '1×3 + 2×4 = 11. The dot product is a single number.',
        },
        {
          q: 'A (64 × 300) matrix times a (300 × 10) matrix gives which shape?',
          options: ['(300 × 300)', '(64 × 10)', '(10 × 64)', 'Error'],
          answer: 1,
          explain: 'Inner dimensions (300) match and cancel; the result takes the outer ones.',
        },
        {
          q: 'Two embedding vectors have cosine similarity ≈ 0. What does that suggest?',
          options: ['They are identical', 'They are opposite', 'They are unrelated (orthogonal)', 'One of them is zero'],
          answer: 2,
          explain: 'Cosine 1 = same direction, −1 = opposite, 0 = perpendicular, roughly unrelated.',
        },
        {
          q: 'For f(x) = x², what is the gradient at x = −2?',
          options: ['4', '−4', '−2', '0'],
          answer: 1,
          explain: "f'(x) = 2x, so −4. Gradient descent would therefore increase x towards 0.",
        },
      ],
    },
    matrixCalculus,
    {
      slug: 'probability-statistics',
      title: 'Probability & Statistics for ML',
      level: 'Beginner',
      minutes: 18,
      summary:
        'Distributions, expectation and variance, conditional probability, Bayes’ rule, maximum likelihood, and why softmax plus cross-entropy is everywhere.',
      tags: ['probability', 'Bayes', 'distributions', 'softmax', 'cross-entropy', 'MLE'],
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** most models do not output answers; they output **probability distributions** over answers, and training means making the real answers as *likely* as possible.

**An analogy.** A weather forecaster says "70% chance of rain". They are not wrong when it stays dry; they are wrong if, across many days they say 70%, it rains on only 20% of them. Good ML models are good forecasters: **calibrated** probabilities.

An LLM predicting the next word is a forecaster over ~100,000 possible tokens: "Paris" 92%, "Lyon" 3%, …
`,
        },
        {
          title: 'Key terms',
          body: `
| Term | Meaning |
|---|---|
| **Random variable** | A quantity with uncertain value (a die roll, tomorrow's price) |
| **Distribution** | How probability is spread over possible values |
| **Expectation E[X]** | The probability-weighted average value |
| **Variance** | How spread out values are around the mean; std dev = √variance |
| **Conditional P(A∣B)** | Probability of A given we know B happened |
| **Independence** | P(A and B) = P(A)·P(B): knowing one tells you nothing about the other |
| **Likelihood** | How probable the observed data is under given parameters |
| **Prior / posterior** | Belief before / after seeing evidence |
`,
        },
        {
          title: 'Distributions you will meet',
          body: `
- **Bernoulli**: one yes/no trial with probability p. Binary classification output.
- **Categorical**: one of K outcomes with probabilities summing to 1. Multi-class classification, next-token prediction.
- **Gaussian (normal)**: the bell curve, defined by mean μ and std σ. Weight initialisation, noise in diffusion models, measurement error.
- **Uniform**: everything equally likely. Random initialisation, random sampling.

### Softmax turns scores into a categorical distribution
Networks output raw scores called **logits**. Softmax exponentiates and normalises them:

\`\`\`
softmax(z_i) = e^(z_i) / Σ_j e^(z_j)

logits [2.0, 1.0, 0.1] → probs [0.66, 0.24, 0.10]
\`\`\`

All outputs are positive and sum to 1. Bigger logits get disproportionately more mass because of the exponential.
`,
        },
        {
          title: "Bayes' rule",
          body: `
\`\`\`
P(A | B) = P(B | A) × P(A) / P(B)
\`\`\`

**Classic example: a medical test.** A disease affects 1% of people. The test catches 99% of sick people and wrongly flags 5% of healthy ones. You test positive. Chance you are sick?

- P(sick) = 0.01, P(+ ∣ sick) = 0.99, P(+ ∣ healthy) = 0.05
- P(+) = 0.99 × 0.01 + 0.05 × 0.99 = 0.0099 + 0.0495 = 0.0594
- P(sick ∣ +) = 0.0099 / 0.0594 ≈ **16.7%**

Only 17%, because the disease is rare: the **base rate** dominates. The same effect makes fraud and anomaly detectors drown in false positives, and it is why precision collapses on rare classes.

**Naive Bayes** classifiers apply this rule directly, assuming features are independent given the class: surprisingly strong for spam filtering.
`,
        },
        {
          title: 'Maximum likelihood → the loss functions you use',
          body: `
**Maximum likelihood estimation (MLE):** choose parameters that make the observed data most probable.

Multiplying many small probabilities underflows, so we take logs (products become sums) and minimise the **negative log-likelihood**. This produces the standard losses:

| Assume the data is… | Negative log-likelihood becomes… |
|---|---|
| Gaussian around the prediction | **Mean squared error** (regression) |
| Bernoulli | **Binary cross-entropy** (binary classification) |
| Categorical | **Cross-entropy** (multi-class, LLMs) |

### Cross-entropy in one line
\`\`\`
loss = −log(probability the model gave to the correct answer)
\`\`\`
- Correct class at p = 0.9 → loss 0.105
- Correct class at p = 0.5 → loss 0.693
- Correct class at p = 0.01 → loss 4.6 (confident and wrong is punished hard)

LLM **perplexity** is just \`e^(average cross-entropy)\`: roughly "how many tokens the model is torn between".
`,
        },
        {
          title: 'Statistics you need for experiments',
          body: `
- **Sample vs population**: your test set is a sample; its accuracy is an *estimate* with error bars.
- **Confidence interval**: with n = 1,000 test examples at 90% accuracy, the 95% interval is about ±1.9 points. A "0.5% improvement" may be noise.
- **Correlation ≠ causation**: a feature can predict without causing (ice-cream sales predict drownings; summer causes both).
- **Data leakage**: information from the answer sneaking into the features (for example "account_closed_date" when predicting churn).
- **Distribution shift**: production data that no longer looks like training data. The number-one cause of silent model decay.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Models output **distributions**; good ones are **calibrated**.
- **Softmax**: logits → probabilities that sum to 1.
- **Bayes**: posterior ∝ likelihood × prior. Base rates matter enormously.
- **MLE + logs** → MSE (Gaussian), cross-entropy (categorical).
- **Cross-entropy** = −log p(correct). **Perplexity** = e^(cross-entropy).
- Report metrics with **error bars**; watch for **leakage** and **shift**.
`,
        },
      ],
      questions: [
        {
          q: 'Why do classification models use cross-entropy instead of accuracy as the training loss?',
          level: 'Intermediate',
          a: 'Accuracy is a step function: a tiny weight change rarely flips a prediction, so its gradient is zero almost everywhere and cannot guide gradient descent. Cross-entropy is smooth and differentiable, rewards confidence in the right answer, and comes directly from maximum likelihood under a categorical distribution.',
        },
        {
          q: 'Walk through Bayes’ rule with a base-rate example and explain why it matters for ML systems.',
          level: 'Intermediate',
          a: 'With a 1% prevalence, 99% sensitivity and 5% false-positive rate, a positive test means only about 17% chance of disease, because most positives come from the huge healthy population. In ML, rare-event detectors (fraud, intrusion) face the same maths: even a good classifier yields mostly false positives, so you must look at precision at the operating threshold, not just ROC-AUC.',
        },
        {
          q: 'What is perplexity?',
          level: 'Intermediate',
          a: 'The exponential of the average per-token cross-entropy on held-out text. Intuitively, the effective number of choices the model is uniformly torn between at each step. Lower is better. A perplexity of 10 means the model is about as uncertain as picking among 10 equally likely tokens.',
        },
        {
          q: 'What is data leakage? Give two realistic examples.',
          level: 'Advanced',
          a: 'Information that would not be available at prediction time ends up in training features, inflating offline metrics. Examples: (1) a feature computed after the outcome, such as `refund_issued` when predicting fraud; (2) normalising or imputing using statistics of the whole dataset before the train/test split; (3) the same user appearing in train and test with near-duplicate rows; (4) random splits on time-series data so the model sees the future.',
        },
      ],
      quiz: [
        {
          q: 'Softmax of logits [0, 0, 0] gives:',
          options: ['[0, 0, 0]', '[1, 0, 0]', '[1/3, 1/3, 1/3]', 'Undefined'],
          answer: 2,
          explain: 'Equal logits → equal probabilities, and they must sum to 1.',
        },
        {
          q: 'The model gives the correct class probability 0.01. Cross-entropy loss is about:',
          options: ['0.01', '0.99', '4.6', '100'],
          answer: 2,
          explain: '−ln(0.01) ≈ 4.6. Confidently wrong predictions are punished hard.',
        },
        {
          q: 'Minimising mean squared error is equivalent to maximum likelihood when you assume:',
          options: ['Bernoulli outputs', 'Gaussian noise around the prediction', 'Uniform labels', 'No noise'],
          answer: 1,
          explain: "The Gaussian's negative log-likelihood is a constant plus a scaled squared error.",
        },
        {
          q: 'Normalising features with the mean and std of the *entire* dataset before splitting causes:',
          options: ['Underfitting', 'Data leakage', 'Exploding gradients', 'Nothing; it is best practice'],
          answer: 1,
          explain: 'Test-set statistics leak into training. Fit the scaler on the training split only.',
        },
      ],
    },
    {
      slug: 'ml-workflow',
      title: 'Data, Features & the ML Workflow',
      level: 'Beginner',
      minutes: 16,
      summary:
        'The real job: framing problems, collecting and cleaning data, train/validation/test splits, feature engineering, baselines, and iterating with experiments.',
      tags: ['data', 'features', 'train/test split', 'cross-validation', 'baseline', 'pipeline'],
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** in practice ML is ~80% data work and ~20% modelling, and the most common failure is evaluating on data the model has already effectively seen.

**An analogy.** Training a model is like preparing a student for an exam:
- **Training set** = the textbook exercises they practise on.
- **Validation set** = the mock exams you use to decide *how* to teach (which hyperparameters).
- **Test set** = the real exam, sat **once**. If you peek at it and adjust your teaching, the grade no longer measures anything.
`,
        },
        {
          title: 'The workflow',
          body: `
1. **Frame the problem**: what decision will the prediction drive? What metric reflects business value? What error is acceptable?
2. **Get data**: logs, databases, labelling tools, public datasets. Check that it represents production.
3. **Explore (EDA)**: distributions, missing values, class balance, duplicates, weird outliers.
4. **Split**: train / validation / test *before* anything else.
5. **Baseline**: majority class, mean prediction, a simple rule, then a simple model.
6. **Features & model**: engineer features, pick a model family, train.
7. **Evaluate** on validation, analyse **errors** (look at actual mistakes!), iterate.
8. **Final test** once. Then **deploy, monitor, retrain**.
`,
        },
        {
          title: 'Splitting data correctly',
          body: `
| Split | Typical size | Used for |
|---|---|---|
| Train | 70–80% | Fitting parameters |
| Validation | 10–15% | Choosing hyperparameters, early stopping, model selection |
| Test | 10–15% | One final unbiased estimate |

**Split rules that prevent leakage:**
- **Time series** → split by time (train on the past, test on the future), never randomly.
- **Grouped data** (multiple rows per user/patient) → split by **group** so a person is never in both sets.
- **Imbalanced classes** → **stratified** splits keep the class ratio in each split.
- **Fit preprocessing on train only** (scalers, imputers, vocabularies), then apply to val/test.

### k-fold cross-validation
With small datasets, rotate: split into k folds, train on k−1, validate on the remaining one, repeat k times, and average. More reliable estimate, k times the compute.
`,
        },
        {
          title: 'Feature engineering',
          body: `
Turning raw data into inputs a model can use:

- **Numeric scaling**: standardise (\`(x − mean)/std\`) or min-max to [0, 1]. Essential for gradient descent, k-NN, SVMs and neural nets; unnecessary for trees.
- **Categorical encoding**: one-hot for few categories, target/frequency encoding or **embeddings** for many (user IDs, zip codes).
- **Missing values**: impute (mean/median/"missing" category) and often add an \`is_missing\` flag; missingness itself can be informative.
- **Dates**: extract day-of-week, hour, "days since last purchase"; cyclical encodings (sin/cos) for hour-of-day.
- **Text**: bag-of-words / TF-IDF classically; embeddings today.
- **Interactions**: price per square metre = price / area.

> Deep learning learns features automatically from raw data, which is why it dominates images, audio and text. On **tabular** data, good features plus gradient-boosted trees still often win.
`,
        },
        {
          title: 'Data quality problems that bite',
          body: `
- **Label noise**: annotators disagree or make mistakes. Measure agreement; clean the worst labels.
- **Class imbalance**: 0.1% fraud. Use the right metrics, resample, or weight the loss.
- **Duplicates across splits**: inflate test scores (common in scraped text and image datasets).
- **Selection bias**: you only have data on loans you *approved*, not the ones you rejected.
- **Training/serving skew**: a feature computed one way in the training pipeline and another way in production. Use a shared feature pipeline or a feature store.
- **Drift**: user behaviour changes. Monitor input distributions and prediction distributions.
`,
        },
        {
          title: 'Worked example: predicting customer churn',
          body: `
- **Frame:** predict who cancels in the next 30 days so the retention team can call the top 500 each week. That means **precision in the top 500** matters, not overall accuracy.
- **Data:** 200k customers × 18 months of activity.
- **Split:** by **time**: train on months 1–12, validate on 13–15, test on 16–18. Customers are grouped so nobody leaks across.
- **Leakage hunt:** drop \`cancellation_reason\` (only exists after churn!) and \`last_login\` computed *after* the prediction date.
- **Baseline:** "customers with no login in 14 days" → precision@500 = 0.31.
- **Model:** gradient-boosted trees on usage trends, tenure, support tickets → precision@500 = 0.52.
- **Ship it** with weekly monitoring of feature drift and realised churn among contacted customers.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Train → fit, validation → choose, test → report **once**.
- Split by **time** for temporal data and by **group** for repeated entities; **stratify** for imbalance.
- Fit preprocessing on **train only**.
- Always have a **baseline**. Always **look at errors**.
- Scale features for gradient-based and distance-based models; trees do not care.
- Biggest real-world risks: **leakage**, **skew**, **drift**, **bad labels**.
`,
        },
      ],
      questions: [
        {
          q: 'Why do we need a separate validation set AND a test set?',
          level: 'Beginner',
          a: 'Every decision you make using a dataset (hyperparameters, features, early stopping) slightly fits the model to that dataset. The validation set absorbs that selection bias; the untouched test set then gives an honest estimate of performance on new data. If you tune on the test set, its score becomes optimistic.',
        },
        {
          q: 'How would you split data for a model that predicts next month’s sales?',
          level: 'Intermediate',
          a: 'Chronologically: train on older periods, validate on a later period, test on the most recent. Ideally use rolling/expanding-window backtesting across several cut-off dates. Random splits would let the model learn from the future and overstate accuracy.',
        },
        {
          q: 'What is training/serving skew and how do you prevent it?',
          level: 'Advanced',
          a: 'A difference between how features are computed in offline training and in online serving: different code paths, time windows, defaults or data sources. It silently degrades production accuracy. Prevent it with a single shared feature-transformation library or feature store, by logging the exact features served and training on those logs, and by monitoring feature distributions in both environments.',
        },
        {
          q: 'On tabular data, why do gradient-boosted trees often beat neural networks?',
          level: 'Advanced',
          a: 'Tabular features are heterogeneous (mixed units, categorical, skewed, many irrelevant columns), and trees handle that natively: invariant to monotonic scaling, robust to irrelevant features, and good at sharp, axis-aligned decision boundaries. Neural nets have smoothness biases suited to images and text, need careful preprocessing, and need more data to match. Deep tabular models can compete but rarely win by much.',
        },
      ],
      quiz: [
        {
          q: 'Which set should be used to choose the learning rate?',
          options: ['Training set', 'Validation set', 'Test set', 'Any; it does not matter'],
          answer: 1,
          explain: 'Hyperparameter choice is a fitting decision, so it belongs on validation. The test set stays untouched.',
        },
        {
          q: 'Each patient has 20 scans. Random splitting by scan causes:',
          options: ['Underfitting', 'Leakage: the same patient appears in train and test', 'Class imbalance', 'Nothing'],
          answer: 1,
          explain: 'Split by patient (group) so the model cannot recognise individuals instead of the condition.',
        },
        {
          q: 'Which model does NOT need feature scaling?',
          options: ['k-nearest neighbours', 'Neural network', 'Decision tree / random forest', 'SVM'],
          answer: 2,
          explain: 'Trees split on thresholds per feature, so monotonic rescaling does not change their splits.',
        },
        {
          q: 'What is the first thing to build after splitting the data?',
          options: ['A large transformer', 'A simple baseline', 'A dashboard', 'A feature store'],
          answer: 1,
          explain: 'A baseline tells you whether a complex model is worth it.',
        },
      ],
    },
  ],
};
