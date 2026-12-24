import type { Module } from './types';

export const classical: Module = {
  id: 'classical',
  title: 'Classical ML',
  emoji: '📈',
  color: '#10b981',
  blurb: 'Regression, classification, overfitting, metrics, trees and clustering: the algorithms and instincts every later model builds on.',
  topics: [
    {
      slug: 'linear-regression',
      title: 'Linear Regression & Gradient Descent',
      level: 'Beginner',
      minutes: 18,
      summary: 'Fit a line by minimising squared error, and learn the optimisation loop (predict → loss → gradient → step) that trains every neural network.',
      tags: ['regression', 'MSE', 'gradient descent', 'learning rate', 'SGD'],
      playground: 'gradient-descent',
      playgroundName: 'Gradient descent playground',
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** linear regression draws the straight line that is, on average, closest to all the points, and gradient descent finds that line by repeatedly nudging its slope and intercept downhill on the error.

**An analogy.** You are adjusting the tilt and height of a ruler laid across a scatter of pins. Each pin is attached to the ruler by a rubber band, and longer bands pull harder (squared error). Let go, and the ruler settles where the total tension is lowest. Gradient descent is that settling, done in small steps.

\`\`\`
model:  ŷ = w·x + b
loss:   MSE = mean((ŷ − y)²)
train:  w ← w − η·∂L/∂w ,   b ← b − η·∂L/∂b
\`\`\`

> Play with the playground above: start with the defaults, then try the "learning rate too high" scenario and watch it explode.
`,
        },
        {
          title: 'Key terms',
          body: `
| Term | Meaning |
|---|---|
| **w (weight / slope)** | How much ŷ changes per unit of x |
| **b (bias / intercept)** | ŷ when x = 0 |
| **Residual** | y − ŷ for one point |
| **MSE** | Mean of squared residuals. Big errors count a lot more. |
| **Learning rate η** | Step size. The most important hyperparameter in deep learning. |
| **Epoch** | One full pass over the training data |
| **Batch / mini-batch** | Subset of data used to estimate the gradient for one step |
| **Convergence** | Loss stops improving meaningfully |
`,
        },
        {
          title: 'The gradients, derived once',
          body: `
For MSE over n points, \`L = (1/n) Σ (w·xᵢ + b − yᵢ)²\`:

\`\`\`
∂L/∂w = (2/n) Σ (ŷᵢ − yᵢ) · xᵢ
∂L/∂b = (2/n) Σ (ŷᵢ − yᵢ)
\`\`\`

Read them in words:
- If predictions are **too high** on average, ∂L/∂b > 0, so b goes **down**.
- If errors correlate with x (too high where x is large), the slope comes **down**.

Linear regression also has a closed-form solution (the **normal equation** \`θ = (XᵀX)⁻¹Xᵀy\`), but it scales as O(d³) in features and does not generalise to neural networks. Gradient descent does.
`,
        },
        {
          title: 'The learning rate: the dial that matters most',
          body: `
| Learning rate | What you see |
|---|---|
| Too small | Loss falls painfully slowly; may stall before converging |
| Just right | Smooth, fast drop, then flattening |
| Too large | Loss zig-zags, overshooting the minimum |
| Far too large | Loss **explodes** to infinity / NaN (divergence) |

Why divergence happens: each step overshoots the minimum by more than it started from, so the error grows geometrically.

**Feature scaling matters here.** If x ranges 0–10,000 while b's gradient is on a different scale, one learning rate cannot suit both, and the loss surface becomes a long thin valley where GD zig-zags. Standardising features makes the valley round.
`,
        },
        {
          title: 'Batch vs stochastic vs mini-batch',
          body: `
- **Batch GD**: gradient over all n points per step. Accurate, slow on big data.
- **Stochastic GD (SGD)**: gradient from one random point. Noisy but cheap; the noise even helps escape bad regions.
- **Mini-batch** (32–4,096 examples): the standard. Vectorised on GPUs, and noise is moderate.

"SGD" in deep-learning papers almost always means mini-batch SGD. Improvements like **momentum** and **Adam** are covered in Module 3.
`,
        },
        {
          title: 'Worked example',
          body: `
Data: (1, 2), (2, 4), (3, 6). The true line is y = 2x. Start w = 0, b = 0, η = 0.1.

- Predictions: 0, 0, 0. Residuals ŷ − y: −2, −4, −6.
- ∂L/∂w = (2/3)(−2·1 − 4·2 − 6·3) = (2/3)(−28) = **−18.67**
- ∂L/∂b = (2/3)(−2 − 4 − 6) = **−8**
- Update: w = 0 + 1.867 = **1.867**, b = 0 + 0.8 = **0.8**
- New predictions: 2.67, 4.53, 6.40, already close. A few dozen steps later, w → 2 and b → 0.

Try η = 0.5 on the same data and the first step overshoots to w ≈ 9.3; it then oscillates and diverges.
`,
        },
        {
          title: 'Assumptions and extensions',
          body: `
- **Multiple features**: ŷ = w₁x₁ + w₂x₂ + … + b = \`w·x + b\`. Same algorithm.
- **Non-linear relationships**: add features like x², log(x), or use trees / neural nets.
- **Outliers**: MSE squares them, so one outlier drags the line. **MAE** or **Huber loss** are more robust.
- **Regularisation** (Ridge = L2, Lasso = L1) shrinks weights to avoid overfitting; see the next topics.
- **Interpretability**: each weight is "effect of this feature, holding the others fixed", but only if features are not strongly correlated (multicollinearity makes weights unstable).
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- ŷ = w·x + b, loss = MSE, gradients ∝ mean(error × input).
- The loop: **forward → loss → gradient → update**. It is the loop for all of deep learning.
- η too high → divergence; too low → slow. Plot the loss curve.
- Scale features. Mini-batches are standard.
- Outliers hurt MSE; consider Huber/MAE.
`,
        },
      ],
      questions: [
        {
          q: 'What happens when the learning rate is too high, and how would you detect it?',
          level: 'Beginner',
          a: 'Updates overshoot the minimum. The loss oscillates or grows, eventually producing inf/NaN. You detect it by plotting training loss per step: a rising or wildly oscillating curve early in training. Fix it by lowering η, adding warm-up, clipping gradients, or normalising features.',
        },
        {
          q: 'Why does feature scaling speed up gradient descent?',
          level: 'Intermediate',
          a: 'With features on very different scales, the loss surface is a stretched ellipse: steep in some directions, flat in others. A single learning rate small enough for the steep direction is far too slow for the flat one, so GD zig-zags. Standardisation makes curvature more uniform, so a larger stable step works in every direction.',
        },
        {
          q: 'Why use gradient descent when linear regression has a closed-form solution?',
          level: 'Intermediate',
          a: 'The normal equation needs inverting XᵀX, which costs O(d³) and O(d²) memory, and it is numerically unstable when features are collinear. GD scales to millions of features and examples, works with streaming mini-batches, and is the same machinery used for models with no closed form (logistic regression, neural nets).',
        },
        {
          q: 'Compare batch, stochastic and mini-batch gradient descent.',
          level: 'Beginner',
          a: 'Batch: exact gradient, expensive per step. Stochastic: one example per step, very noisy, cheap, can help escape poor regions. Mini-batch: a few dozen to a few thousand examples. It balances noise and cost and maps efficiently onto GPU matrix operations, so it is the default.',
        },
      ],
      quiz: [
        {
          q: 'Training loss rises every step and becomes NaN. Most likely cause?',
          options: ['Learning rate too low', 'Learning rate too high', 'Too much data', 'Too few epochs'],
          answer: 1,
          explain: 'Overshooting grows the error geometrically: classic divergence.',
        },
        {
          q: 'If predictions are on average too high, the gradient of the loss w.r.t. the bias b is…',
          options: ['Positive, so b decreases', 'Negative, so b increases', 'Zero', 'Undefined'],
          answer: 0,
          explain: '∂L/∂b ∝ mean(ŷ − y) > 0, and the update subtracts it.',
        },
        {
          q: 'Which loss is most sensitive to outliers?',
          options: ['MAE', 'Huber', 'MSE', 'All equal'],
          answer: 2,
          explain: 'Squaring makes large residuals dominate.',
        },
        {
          q: 'An epoch is:',
          options: ['One gradient step', 'One full pass over the training set', 'One mini-batch', 'One hyperparameter trial'],
          answer: 1,
          explain: 'With 10,000 examples and batch size 100, one epoch is 100 steps.',
        },
      ],
    },
    {
      slug: 'logistic-regression',
      title: 'Logistic Regression & Classification',
      level: 'Beginner',
      minutes: 16,
      summary: 'Turn a linear score into a probability with the sigmoid, train with cross-entropy, and draw decision boundaries. Then extend to many classes with softmax.',
      tags: ['classification', 'sigmoid', 'cross-entropy', 'decision boundary', 'softmax', 'k-NN', 'SVM'],
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** logistic regression computes a linear score, squashes it into a 0–1 probability with the sigmoid, and draws a straight decision boundary where the probability is 0.5.

**An analogy.** A bouncer scores each guest: +2 for a suit, +3 for being on the list, −4 for arguing. The total can be any number. The sigmoid converts it into "probability I let you in". The **threshold** (say 0.5) is the bouncer's policy. Change the threshold and you trade letting in troublemakers for turning away good guests.

\`\`\`
z = w·x + b                 (a score, from −∞ to +∞)
p = σ(z) = 1 / (1 + e^(−z)) (a probability, from 0 to 1)
predict 1 if p ≥ threshold
\`\`\`
`,
        },
        {
          title: 'The sigmoid and log-odds',
          body: `
| z | σ(z) |
|---|---|
| −4 | 0.018 |
| −1 | 0.27 |
| 0 | 0.50 |
| 1 | 0.73 |
| 4 | 0.982 |

The linear score z is the **log-odds**: \`z = log(p / (1 − p))\`. So each weight says "one unit more of this feature multiplies the odds by e^w". This makes logistic regression highly interpretable, which is why it is still used in credit scoring and medicine.
`,
        },
        {
          title: 'Training with binary cross-entropy',
          body: `
\`\`\`
L = −[ y·log(p) + (1 − y)·log(1 − p) ]
\`\`\`

- If y = 1, the loss is −log p: small when p is near 1.
- If y = 0, the loss is −log(1 − p): small when p is near 0.

Beautiful fact: the gradient is \`∂L/∂w = (p − y)·x\`, which has the same shape as linear regression's. Error times input.

**Why not MSE?** Squared error on sigmoid outputs gives a non-convex loss with tiny gradients when the model is confidently wrong. Cross-entropy is convex for logistic regression and keeps strong gradients exactly when the model is badly wrong.
`,
        },
        {
          title: 'Decision boundaries',
          body: `
The boundary is where \`w·x + b = 0\`: a straight line in 2-D, a hyperplane in more dimensions.

- Data separable by a line → logistic regression is excellent.
- XOR-like or circular patterns → a single line fails. Options: add features (x², x₁·x₂), use kernels (SVM), trees, or a neural network that **learns** the features. This limitation is exactly what motivated multi-layer networks (see the Neural Network playground in Module 3).

### Multi-class: softmax regression
For K classes, compute K scores and apply **softmax**; train with categorical cross-entropy. This is the exact output layer of nearly every classifier and every LLM.
`,
        },
        {
          title: 'Other classic classifiers worth knowing',
          body: `
| Algorithm | Idea | Good for |
|---|---|---|
| **k-Nearest Neighbours** | Vote among the k closest training points | Small data, baselines; slow at inference |
| **Naive Bayes** | Bayes' rule with independent features | Text/spam, very fast |
| **SVM** | Maximise the margin between classes; kernels for non-linearity | Medium data, high-dimensional |
| **Decision trees / ensembles** | Learn if-then splits | Tabular data (next topics) |
| **Neural nets** | Learn features + boundary | Images, text, audio, huge data |
`,
        },
        {
          title: 'Worked example',
          body: `
Predict "passes exam" from hours studied. Learned: w = 1.5, b = −6.

- 2 hours: z = 3 − 6 = −3 → p = σ(−3) ≈ **0.047**
- 4 hours: z = 0 → p = **0.50** (the boundary)
- 6 hours: z = 3 → p ≈ **0.95**

Interpretation: each extra hour multiplies the odds of passing by e^1.5 ≈ **4.5×**.

Loss for a student who studied 6 hours and passed: −log(0.95) ≈ 0.05. If they failed: −log(0.05) ≈ 3.0.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Score → **sigmoid** → probability → **threshold** → class.
- Train with **(binary) cross-entropy**; gradient = (p − y)·x.
- Boundary is **linear**; non-linear data needs features or non-linear models.
- **Softmax + cross-entropy** for many classes.
- Weights are **log-odds** effects, making the model interpretable.
- The threshold is a **business choice**, not always 0.5 (see the metrics topic).
`,
        },
      ],
      questions: [
        {
          q: 'Why is it called logistic *regression* if it does classification?',
          level: 'Beginner',
          a: 'It regresses the **log-odds** of the positive class as a linear function of the features, so the underlying model is a regression on a transformed probability. Classification only happens when you apply a threshold to the predicted probability.',
        },
        {
          q: 'Why use cross-entropy rather than MSE for logistic regression?',
          level: 'Intermediate',
          a: 'Cross-entropy is the negative log-likelihood of a Bernoulli model, making the loss convex in the weights for logistic regression. Its gradient (p − y)x stays large when the model is confidently wrong. MSE with a sigmoid produces a non-convex surface and vanishing gradients in the saturated regions, so training is slower and can stall.',
        },
        {
          q: 'How do you interpret a logistic regression coefficient of 0.7 on "number of late payments"?',
          level: 'Intermediate',
          a: 'Holding other features constant, each additional late payment multiplies the odds of the positive outcome (say default) by e^0.7 ≈ 2.0, roughly doubling the odds. It is not doubling the probability: the change in probability depends on where you are on the sigmoid.',
        },
        {
          q: 'Your logistic regression cannot separate the classes. What are your options?',
          level: 'Intermediate',
          a: 'Add non-linear features (polynomials, interactions, binning), use a kernel SVM, switch to tree ensembles, or use a neural network that learns the feature transformation. First check that the features actually carry signal: plots, a quick tree model, and label quality.',
        },
      ],
      quiz: [
        {
          q: 'σ(0) equals:',
          options: ['0', '0.5', '1', 'e'],
          answer: 1,
          explain: '1 / (1 + e⁰) = 1/2. A score of 0 sits exactly on the decision boundary.',
        },
        {
          q: 'A single logistic regression on raw (x₁, x₂) can learn which pattern?',
          options: ['XOR', 'A circle', 'A straight-line split', 'A spiral'],
          answer: 2,
          explain: 'Its decision boundary w·x + b = 0 is linear.',
        },
        {
          q: 'The gradient of binary cross-entropy with a sigmoid w.r.t. w is:',
          options: ['(p − y)·x', 'p·(1 − p)', '(y − p)²', 'log(p)·x'],
          answer: 0,
          explain: 'The sigmoid derivative cancels nicely, leaving error times input.',
        },
        {
          q: 'For 10-class digit recognition, the output layer is usually:',
          options: ['One sigmoid', '10 scores + softmax', 'A ReLU', 'A distance function'],
          answer: 1,
          explain: 'Softmax converts K logits into a distribution over K classes.',
        },
      ],
    },
    {
      slug: 'overfitting-regularization',
      title: 'Overfitting, Bias–Variance & Regularization',
      level: 'Intermediate',
      minutes: 18,
      summary: 'Why a model that aces training can fail in production, the bias–variance trade-off, learning curves, and the toolbox that fixes it: more data, L1/L2, dropout, early stopping.',
      tags: ['overfitting', 'underfitting', 'bias-variance', 'L1', 'L2', 'early stopping', 'cross-validation'],
      playground: 'overfitting',
      playgroundName: 'Overfitting playground',
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** overfitting is when a model learns the *noise* in its training data instead of the underlying pattern, so it looks brilliant on training data and disappoints on new data.

**An analogy.** Two students prepare for an exam:
- The **memoriser** learns every past paper word for word. Perfect on past papers (training), lost on new questions (test). **High variance.**
- The **skimmer** learns one rule of thumb for everything. Mediocre everywhere. **High bias.**
- The good student learns the concepts at the right level of detail.

> In the playground, raise the polynomial degree to 15 with only 10 points and watch the training error hit ~0 while the test error explodes.
`,
        },
        {
          title: 'Underfitting vs overfitting',
          body: `
| | Underfitting (high bias) | Good fit | Overfitting (high variance) |
|---|---|---|---|
| Train error | High | Low | Very low |
| Validation error | High | Low | High |
| Gap | Small | Small | **Large** |
| Model | Too simple | Right | Too flexible for the data |
| Fix | More capacity, better features, train longer | Ship it | More data, regularise, simplify, stop early |

**The diagnostic you always run:** compare training and validation error.
- Both high → bias problem.
- Train low, validation high → variance problem.
`,
        },
        {
          title: 'The bias–variance trade-off',
          body: `
Expected test error decomposes into:

\`\`\`
error = bias² + variance + irreducible noise
\`\`\`

- **Bias**: error from wrong assumptions (fitting a line to a curve).
- **Variance**: error from sensitivity to the particular training sample (a wiggly curve that changes a lot if you resample the data).
- **Noise**: randomness in the labels that no model can remove.

Classic picture: as model complexity rises, bias falls and variance rises, giving a U-shaped test error.

### The modern twist: double descent
Very large neural networks, far bigger than needed to memorise the data, often generalise *better* again. Past the "interpolation threshold", test error can fall a second time. Over-parameterised models plus implicit regularisation (SGD, architecture) behave differently from the textbook U-curve. It is why huge LLMs do not simply memorise.
`,
        },
        {
          title: 'Regularisation toolbox',
          body: `
- **More data**: the most reliable fix for variance. Also **data augmentation** (flips, crops, noise, paraphrases).
- **L2 (Ridge / weight decay)**: add \`λ Σ w²\` to the loss. Shrinks all weights smoothly, preferring simpler functions.
- **L1 (Lasso)**: add \`λ Σ |w|\`. Drives many weights to exactly zero, giving **feature selection**.
- **Elastic net**: L1 + L2.
- **Early stopping**: stop training when validation loss stops improving.
- **Dropout** (neural nets): randomly zero activations during training so units cannot co-adapt.
- **Simpler model**: fewer features, shallower trees, lower polynomial degree.
- **Ensembling**: averaging many models reduces variance (random forests).

| | L1 | L2 |
|---|---|---|
| Penalty | Σ\\|w\\| | Σw² |
| Effect | Sparse weights (many exactly 0) | Small, spread-out weights |
| Use when | You suspect few features matter | Default choice |
`,
        },
        {
          title: 'Learning curves',
          body: `
Plot error vs **training-set size**:

- **High bias**: train and validation curves converge quickly at a *high* error. More data will **not** help; add capacity.
- **High variance**: a big gap that narrows as data grows. More data **will** help.

Plot error vs **training epochs**:
- Validation loss falling then rising = overfitting begins. The minimum is where early stopping saves the checkpoint.

These two plots answer "should we label more data or build a bigger model?", which is often a six-figure decision.
`,
        },
        {
          title: 'Worked example',
          body: `
10 noisy points from y = sin(x). Fit polynomials:

| Degree | Train MSE | Test MSE | Diagnosis |
|---|---|---|---|
| 1 | 0.20 | 0.22 | Underfit: a line cannot bend |
| 3 | 0.03 | 0.05 | Good fit |
| 9 | 0.00 | 3.8 | Overfit: passes through every point, wild in between |
| 9 + L2 (λ = 0.01) | 0.02 | 0.06 | Regularised back to a good fit |

(Numbers are illustrative; the playground computes real ones.) The degree-9 polynomial has 10 parameters for 10 points, so it can interpolate exactly, noise included.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Train ≪ val error → **overfitting / variance**. Both high → **underfitting / bias**.
- error = bias² + variance + noise.
- Fix variance: more data, augmentation, L2/L1, dropout, early stopping, simpler model, ensembles.
- Fix bias: bigger model, better features, train longer, less regularisation.
- **L1 → sparsity, L2 → shrinkage.**
- Learning curves tell you whether more data will help.
`,
        },
      ],
      questions: [
        {
          q: 'Explain the bias–variance trade-off to a product manager.',
          level: 'Intermediate',
          a: 'A too-simple model makes the same systematic mistakes no matter how much data it sees (bias). A too-flexible model chases quirks of the particular data it was trained on, so its predictions swing if the data changes slightly (variance). We tune complexity, and add data or constraints, to minimise the total error on new cases.',
        },
        {
          q: 'L1 vs L2 regularisation: what is the difference and when would you pick each?',
          level: 'Intermediate',
          a: 'L2 adds the sum of squared weights and shrinks all weights smoothly; it is the default and handles correlated features gracefully. L1 adds the sum of absolute weights; its constant-magnitude gradient pushes small weights to exactly zero, producing sparse models and implicit feature selection. Pick L1 (or elastic net) when you expect few relevant features or want interpretability.',
        },
        {
          q: 'Your model has 99% training accuracy and 70% validation accuracy. What do you do?',
          level: 'Intermediate',
          a: 'It is a variance problem. First rule out leakage or a train/val distribution mismatch. Then: get more or augmented data, add regularisation (weight decay, dropout), reduce capacity, use early stopping, or ensemble. Check learning curves to see whether more data would close the gap.',
        },
        {
          q: 'What is double descent and why does it matter for deep learning?',
          level: 'Advanced',
          a: 'As model size grows, test error first follows the classic U-shape, peaks near the interpolation threshold (just enough parameters to fit the training data exactly), then falls again as models become heavily over-parameterised. It shows that classical capacity-based intuition does not directly apply to large neural networks, whose implicit regularisation (SGD dynamics, architecture) favours simple interpolating solutions.',
        },
      ],
      quiz: [
        {
          q: 'Train error 2%, validation error 25%. Diagnosis?',
          options: ['High bias', 'High variance (overfitting)', 'Perfect fit', 'Label noise only'],
          answer: 1,
          explain: 'A large train/validation gap is the signature of variance.',
        },
        {
          q: 'Which regulariser tends to set weights exactly to zero?',
          options: ['L2', 'L1', 'Dropout', 'Batch norm'],
          answer: 1,
          explain: 'L1’s constant-magnitude gradient pushes small weights all the way to 0.',
        },
        {
          q: 'Train and validation error are both high and close together. Adding more data will…',
          options: ['Fix it', 'Probably not help much: the model lacks capacity', 'Cause overfitting', 'Increase bias'],
          answer: 1,
          explain: 'That is high bias. You need a more expressive model or better features.',
        },
        {
          q: 'Early stopping uses which signal?',
          options: ['Training loss', 'Validation loss', 'Test accuracy', 'Gradient norm'],
          answer: 1,
          explain: 'Stop (and keep the best checkpoint) when validation loss stops improving.',
        },
      ],
    },
    {
      slug: 'evaluation-metrics',
      title: 'Evaluation Metrics: Precision, Recall, ROC',
      level: 'Intermediate',
      minutes: 17,
      summary: 'Confusion matrices, precision vs recall, F1, ROC-AUC vs PR-AUC, choosing thresholds, regression metrics, and calibration: picking the metric that matches the business cost.',
      tags: ['precision', 'recall', 'F1', 'ROC', 'AUC', 'confusion matrix', 'threshold', 'calibration'],
      playground: 'metrics',
      playgroundName: 'Threshold & metrics playground',
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** a classifier outputs scores, *you* choose a threshold, and every threshold trades one kind of mistake for another. Metrics tell you which trade you are making.

**An analogy.** A smoke alarm.
- Too sensitive: it goes off when you make toast (**false positives**, low precision).
- Too lenient: it stays quiet during a real fire (**false negatives**, low recall).
There is no setting with zero of both. You choose based on which mistake is worse. For a smoke alarm, missing a fire is catastrophic, so you accept the toast alarms.

> In the playground, drag the threshold and watch precision and recall move in opposite directions.
`,
        },
        {
          title: 'The confusion matrix',
          body: `
| | Predicted positive | Predicted negative |
|---|---|---|
| **Actually positive** | True positive (TP) | False negative (FN) |
| **Actually negative** | False positive (FP) | True negative (TN) |

\`\`\`
Accuracy  = (TP + TN) / all
Precision = TP / (TP + FP)     "When I say yes, how often am I right?"
Recall    = TP / (TP + FN)     "Of all real positives, how many did I catch?"  (= sensitivity, TPR)
FPR       = FP / (FP + TN)     "How many negatives did I wrongly flag?"
F1        = 2·P·R / (P + R)    harmonic mean, punishes imbalance between P and R
\`\`\`
`,
        },
        {
          title: 'Which metric when?',
          body: `
| Situation | Prioritise | Why |
|---|---|---|
| Cancer screening | **Recall** | Missing a case is far worse than a follow-up test |
| Spam filter | **Precision** | Losing a real email is worse than seeing some spam |
| Fraud alerts to a small review team | **Precision@k** | Team can only review k cases per day |
| Search / RAG retrieval | **Recall@k**, then precision | The answer must be in the retrieved set |
| Balanced classes, equal costs | Accuracy / F1 | Fine here |
| Heavily imbalanced | **PR-AUC**, F1, precision@k | Accuracy and even ROC-AUC flatter you |

**Fβ** lets you weight recall β times as much as precision (F2 for recall-heavy tasks).
`,
        },
        {
          title: 'ROC and PR curves',
          body: `
Sweep the threshold from 1 to 0 and plot:

- **ROC curve**: TPR (recall) vs FPR. **ROC-AUC** = probability that a random positive gets a higher score than a random negative. 0.5 = random, 1.0 = perfect. Threshold-independent ranking quality.
- **PR curve**: precision vs recall. **PR-AUC / average precision** focuses on the positive class.

**Why ROC-AUC can mislead on imbalance:** with 1 positive per 10,000 negatives, an FPR of 1% still means 100 false alarms per true positive. ROC looks great (FPR is tiny) while precision is awful. The PR curve exposes this.
`,
        },
        {
          title: 'Choosing the threshold',
          body: `
0.5 is rarely right. Choose by **cost**:

\`\`\`
expected cost = C_FP × FP + C_FN × FN
\`\`\`

If a missed fraud costs $500 and a manual review costs $5, flag anything with P(fraud) > 5/(5 + 500) ≈ **1%**.

Other strategies: hit a required recall ("catch 95% of fraud"), or capacity ("top 200 per day").

### Calibration
A model is **calibrated** if, among cases it scores 0.8, about 80% are positive. Trees and neural nets are often over-confident. Fix with **Platt scaling** or **isotonic regression** on validation data, and check with a reliability diagram. Calibration matters whenever the probability itself drives a decision (pricing, risk, cost-based thresholds).
`,
        },
        {
          title: 'Regression and ranking metrics',
          body: `
| Metric | Formula idea | Note |
|---|---|---|
| **MAE** | mean \\|y − ŷ\\| | In original units, robust to outliers |
| **RMSE** | √mean (y − ŷ)² | Penalises big errors |
| **R²** | 1 − SSE/SST | Fraction of variance explained; 0 = predicting the mean |
| **MAPE** | mean \\|error / y\\| | Breaks near y = 0 |
| **NDCG / MRR** | Rank-weighted relevance | Search & recommendations |

Always also slice metrics by segment (country, device, new vs returning user). An average can hide a group the model fails badly on.
`,
        },
        {
          title: 'Worked example',
          body: `
1,000 transactions, 50 are fraud. At threshold 0.5 the model flags 60: 40 fraud, 20 legitimate.

- TP = 40, FP = 20, FN = 10, TN = 930
- Accuracy = 970/1000 = **97%** (sounds amazing; "always legit" scores 95%)
- Precision = 40/60 = **0.67**
- Recall = 40/50 = **0.80**
- F1 = 2·0.67·0.80/(1.47) ≈ **0.73**

Lower the threshold to 0.3: flags 120, catches 48 → recall 0.96, precision 0.40. Is that better? Only the cost of a missed fraud vs a review can say.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- **Precision** = TP/(TP+FP): trust in a "yes". **Recall** = TP/(TP+FN): coverage of real positives.
- Threshold ↑ → precision ↑, recall ↓ (usually).
- **ROC-AUC**: ranking quality; optimistic under heavy imbalance → use **PR-AUC**.
- Pick thresholds from **costs** or **capacity**, not 0.5 by habit.
- **Calibrate** when probabilities drive decisions.
- Slice metrics by segment.
`,
        },
      ],
      questions: [
        {
          q: 'Explain precision and recall with a real example and when you would favour each.',
          level: 'Beginner',
          a: 'For a spam filter, precision is the share of emails we put in spam that really are spam; recall is the share of all spam we caught. Favour precision when false positives are costly (losing a real email). Favour recall when misses are costly (cancer screening, fraud you are liable for).',
        },
        {
          q: 'Why can ROC-AUC look excellent on a heavily imbalanced problem while the model is useless in practice?',
          level: 'Advanced',
          a: 'ROC uses the false positive *rate*, normalised by the huge number of negatives. A 1% FPR looks tiny but can mean hundreds of false alarms per true positive, giving terrible precision. PR curves (and precision at the operating point) reflect what users actually experience.',
        },
        {
          q: 'How would you choose a classification threshold for a fraud model?',
          level: 'Intermediate',
          a: 'Use business costs: flag when P(fraud) × cost_of_missed_fraud > cost_of_review, i.e. threshold = C_FP / (C_FP + C_FN), assuming calibrated probabilities. Alternatively set it to meet a recall target or reviewer capacity (top-k per day), then validate precision/recall at that point on a held-out, time-split set.',
        },
        {
          q: 'What does it mean for a model to be calibrated, and how do you fix a miscalibrated one?',
          level: 'Advanced',
          a: 'Predicted probabilities match observed frequencies: of cases scored 0.7, about 70% are positive. Check with a reliability diagram or expected calibration error. Fix post hoc with Platt scaling (a logistic fit on the scores) or isotonic regression, fitted on validation data; temperature scaling is common for neural nets.',
        },
      ],
      quiz: [
        {
          q: 'TP = 30, FP = 10, FN = 20. Precision is:',
          options: ['0.60', '0.75', '0.33', '0.80'],
          answer: 1,
          explain: '30 / (30 + 10) = 0.75. Recall is 30/50 = 0.60.',
        },
        {
          q: 'Raising the decision threshold usually…',
          options: ['Raises recall', 'Raises precision and lowers recall', 'Raises both', 'Changes nothing'],
          answer: 1,
          explain: 'Fewer, more confident positives: fewer false positives, more misses.',
        },
        {
          q: 'ROC-AUC = 0.5 means:',
          options: ['Perfect model', 'Random ranking', 'Always wrong', '50% accuracy guaranteed'],
          answer: 1,
          explain: 'A random positive is no more likely than a random negative to be scored higher.',
        },
        {
          q: 'A missed fraud costs $990 and a review costs $10. With calibrated probabilities, flag when P(fraud) exceeds:',
          options: ['0.5', '0.1', '0.01', '0.99'],
          answer: 2,
          explain: '10 / (10 + 990) = 0.01.',
        },
      ],
    },
    {
      slug: 'trees-ensembles',
      title: 'Decision Trees & Ensembles',
      level: 'Intermediate',
      minutes: 17,
      summary: 'How trees choose splits (Gini, entropy), why single trees overfit, and how bagging (random forests) and boosting (XGBoost, LightGBM) became the kings of tabular data.',
      tags: ['decision tree', 'Gini', 'random forest', 'bagging', 'boosting', 'XGBoost', 'LightGBM'],
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** a decision tree plays "20 questions" with your data, and an ensemble asks hundreds of slightly different trees and combines their answers.

**An analogy.**
- **One tree** = one expert with strong opinions; insightful but erratic.
- **Random forest (bagging)** = a large committee of independent experts, each seeing slightly different evidence, voting. Errors cancel out.
- **Gradient boosting** = a relay of specialists: each one studies only the mistakes the previous ones made and fixes a bit of them.

\`\`\`
              income > 50k?
              /           \\
           yes             no
     debt_ratio > 0.4?    has_guarantor?
        /       \\           /        \\
     deny     approve    approve     deny
\`\`\`
`,
        },
        {
          title: 'How a tree picks a split',
          body: `
At each node the tree tries every feature and every threshold, and keeps the split that makes the child nodes **purest**.

**Gini impurity** of a node: \`1 − Σ pₖ²\`
- All one class → 0 (pure).
- 50/50 two classes → 0.5 (maximally mixed).

**Entropy**: \`−Σ pₖ log₂ pₖ\`, and **information gain** = parent entropy − weighted child entropy.

For regression trees, split to minimise **variance (MSE)** in the children; each leaf predicts the mean of its points.

Greedy and recursive: split, then split each child, until a stopping rule (max depth, min samples per leaf, no gain).
`,
        },
        {
          title: 'Why single trees overfit, and their strengths',
          body: `
An unrestricted tree keeps splitting until every leaf is pure, memorising the training set, noise included. Small data changes produce completely different trees (**high variance**).

Controls: \`max_depth\`, \`min_samples_leaf\`, pruning.

**Strengths:** no feature scaling needed, handles mixed types and non-linear interactions, readable rules, fast inference.
**Weaknesses:** unstable, axis-aligned boundaries, poor extrapolation (a tree cannot predict beyond the range of its training targets).
`,
        },
        {
          title: 'Bagging & random forests',
          body: `
**Bagging (bootstrap aggregating):**
1. Draw many bootstrap samples (sample n rows *with replacement*).
2. Train a deep tree on each.
3. Average (regression) or vote (classification).

**Random forest** adds **feature subsampling** at each split (for example √d features), so trees are less correlated, and averaging uncorrelated errors cancels more variance.

- Very hard to badly mis-tune; a superb default.
- **Out-of-bag (OOB) error**: each tree is evaluated on the ~37% of rows it did not see, giving a free validation estimate.
- Feature importance from impurity decrease (biased towards high-cardinality features) or **permutation importance** (more reliable).
`,
        },
        {
          title: 'Gradient boosting',
          body: `
Build trees **sequentially**. Each new shallow tree fits the **residual errors** (more precisely, the negative gradient of the loss) of the ensemble so far:

\`\`\`
F₀(x) = mean(y)
for m = 1..M:
    rᵢ = yᵢ − F_{m−1}(xᵢ)          # residuals (for MSE)
    fit small tree h_m to r
    F_m(x) = F_{m−1}(x) + η · h_m(x) # η = learning rate, e.g. 0.05
\`\`\`

This is gradient descent in *function space*: each tree is a step downhill.

**XGBoost, LightGBM, CatBoost** add regularisation, histogram-based splits, missing-value handling and native categorical support. They dominate Kaggle tabular competitions and production systems for credit, ads, ranking and fraud.

| | Random forest | Gradient boosting |
|---|---|---|
| Trees built | Independently, in parallel | Sequentially |
| Tree depth | Deep | Shallow (3–8) |
| Reduces | Variance | Bias (and variance with regularisation) |
| Tuning | Easy | More sensitive (η, depth, n_trees, early stopping) |
| Accuracy | Strong | Usually best on tabular |
`,
        },
        {
          title: 'Worked example: computing a Gini split',
          body: `
Node: 10 loans, 5 repaid / 5 defaulted. Gini = 1 − (0.5² + 0.5²) = **0.5**.

Candidate split "income > 50k":
- Left (yes): 6 loans, 5 repaid / 1 default → Gini = 1 − (0.833² + 0.167²) ≈ **0.278**
- Right (no): 4 loans, 0 repaid / 4 default → Gini = **0**
- Weighted: 0.6 × 0.278 + 0.4 × 0 = **0.167**

Gain = 0.5 − 0.167 = **0.333**. The tree compares this with every other candidate and keeps the best.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Trees split greedily to maximise purity (Gini / entropy / variance).
- Single trees: interpretable, high variance → limit depth.
- **Random forest** = bagging + feature subsampling → low-variance, robust default.
- **Gradient boosting** = sequential trees fitting residuals → usually best on tabular.
- No scaling needed; poor at extrapolation.
- Use **permutation importance** or **SHAP** for explanations.
`,
        },
      ],
      questions: [
        {
          q: 'Explain the difference between bagging and boosting.',
          level: 'Intermediate',
          a: 'Bagging trains many models independently on bootstrap samples and averages them, which mainly reduces variance (random forest). Boosting trains models sequentially, each focusing on the errors of the current ensemble, which mainly reduces bias; with shrinkage and shallow trees it also controls variance (gradient boosting, XGBoost).',
        },
        {
          q: 'Why does a random forest subsample features at each split?',
          level: 'Intermediate',
          a: 'If one feature is very strong, every bootstrapped tree would split on it first and the trees would be highly correlated, so averaging would not cancel much error. Feature subsampling decorrelates the trees, making the average much lower-variance.',
        },
        {
          q: 'Why can a tree-based model not extrapolate?',
          level: 'Advanced',
          a: 'Each leaf predicts a constant (the mean of its training targets), so predictions are bounded by the range of targets seen in training. For inputs beyond the training range, the tree returns the value of the outermost leaf. If you need trends, model them separately (detrend, or use linear features or linear-tree variants).',
        },
        {
          q: 'How would you explain an individual prediction from a gradient-boosted model to a regulator?',
          level: 'Advanced',
          a: 'Use SHAP values (TreeSHAP is exact and fast for trees) to attribute the prediction to each feature relative to a baseline, and show the top contributors. Complement it with monotonic constraints where domain logic requires them, partial dependence plots for global behaviour, and documentation of the training data and validation.',
        },
      ],
      quiz: [
        {
          q: 'Gini impurity of a node with 100% one class:',
          options: ['0', '0.5', '1', 'Undefined'],
          answer: 0,
          explain: '1 − 1² = 0. Pure nodes have zero impurity.',
        },
        {
          q: 'Gradient boosting trees are typically:',
          options: ['Very deep, built in parallel', 'Shallow, built sequentially', 'Linear models', 'Unpruned and independent'],
          answer: 1,
          explain: 'Shallow "weak learners" are added one at a time, each correcting the last.',
        },
        {
          q: 'Random forests primarily reduce:',
          options: ['Bias', 'Variance', 'Training time', 'Number of features'],
          answer: 1,
          explain: 'Averaging many decorrelated high-variance trees cancels variance.',
        },
        {
          q: 'Which is a known weakness of tree models?',
          options: ['Need feature scaling', 'Cannot handle categorical data', 'Cannot extrapolate beyond the training range', 'Cannot model interactions'],
          answer: 2,
          explain: 'Leaves predict constants learned from training targets.',
        },
      ],
    },
    {
      slug: 'unsupervised-learning',
      title: 'Unsupervised Learning: k-Means & PCA',
      level: 'Intermediate',
      minutes: 16,
      summary: 'Find structure without labels: k-means clustering, choosing k, its failure modes, and PCA for compressing and visualising high-dimensional data.',
      tags: ['clustering', 'k-means', 'PCA', 'dimensionality reduction', 't-SNE', 'UMAP', 'anomaly detection'],
      playground: 'kmeans',
      playgroundName: 'k-means playground',
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** unsupervised learning finds structure in data with no answer key: groups of similar items (clustering) or a few directions that capture most of the variation (dimensionality reduction).

**An analogy.** You dump 1,000 unlabelled photos on a table.
- **Clustering**: you sort them into piles that look alike, without being told the categories.
- **PCA**: you notice most of the difference between photos is "indoor vs outdoor" and "day vs night", so you describe each photo with those two numbers instead of a million pixels.

> In the playground, step through k-means one iteration at a time, then try the "bad initialisation" and "non-round clusters" scenarios to see it fail.
`,
        },
        {
          title: 'k-means, step by step',
          body: `
1. Pick k initial **centroids** (randomly, or better with **k-means++**, which spreads them out).
2. **Assign** every point to its nearest centroid.
3. **Update** each centroid to the mean of its assigned points.
4. Repeat 2–3 until assignments stop changing.

It minimises **inertia**: total squared distance from points to their centroid. Each step can only lower inertia, so it always converges, but only to a **local** minimum. Run it several times with different seeds (\`n_init\`) and keep the best.
`,
        },
        {
          title: 'Choosing k, and where k-means fails',
          body: `
**Choosing k:**
- **Elbow method**: plot inertia vs k; look for the bend where gains flatten.
- **Silhouette score**: how close each point is to its own cluster vs the next nearest (−1 to 1).
- **Domain need**: often k is a business decision (5 customer segments the marketing team can act on).

**k-means assumes** clusters are roughly spherical, similar-sized, and separable by distance. It fails on:
- Elongated or ring-shaped clusters
- Very different densities or sizes
- Unscaled features (one large-range feature dominates the distance)
- Outliers (they drag centroids)

**Alternatives:** **DBSCAN** (density-based, finds arbitrary shapes, flags noise, no k needed), **Gaussian mixture models** (soft, elliptical clusters), **hierarchical clustering** (a dendrogram you can cut at any level).
`,
        },
        {
          title: 'PCA: principal component analysis',
          body: `
PCA finds new axes (**principal components**) that are:
1. Ordered by how much variance in the data they capture.
2. Orthogonal (uncorrelated) to each other.

Project onto the top few and you keep most of the information in far fewer numbers.

\`\`\`
1. Standardise features
2. Compute the covariance matrix
3. Its eigenvectors = principal components; eigenvalues = variance captured
4. Keep the top k components (for example enough to explain 95% of variance)
\`\`\`

**Uses:** visualisation (project to 2-D), compression, denoising, removing correlated features before a linear model, speeding up other algorithms.

**Limits:** linear only. For visualising non-linear structure use **t-SNE** or **UMAP**, but treat their plots as qualitative: distances between clusters and cluster sizes are not meaningful.
`,
        },
        {
          title: 'Where unsupervised learning is used today',
          body: `
- **Customer segmentation** and market research.
- **Anomaly detection**: points far from every cluster, or poorly reconstructed by PCA/autoencoders (fraud, equipment failure).
- **Embeddings + clustering**: group support tickets or documents by meaning using LLM embeddings (Module 4).
- **Vector databases**: approximate-nearest-neighbour indexes (IVF) use k-means to partition the space into buckets.
- **Product quantisation** for compressing embeddings uses k-means per sub-vector.
- **Self-supervised pre-training** of LLMs and vision models is the modern heir of unsupervised learning.
`,
        },
        {
          title: 'Worked example: one k-means iteration',
          body: `
Points: A(1,1), B(1.5,2), C(3,4), D(5,7), E(3.5,5), F(4.5,5). k = 2. Initial centroids c₁ = A(1,1), c₂ = D(5,7).

**Assign** (nearest centroid):
- A, B → c₁. C(3,4): distance to c₁ ≈ 3.6, to c₂ ≈ 3.6 (tie; say c₁). E, F → c₂.

**Update:**
- c₁ = mean(A, B, C) = (1.83, 2.33)
- c₂ = mean(D, E, F) = (4.33, 5.67)

**Re-assign**: C is ≈ 2.04 from c₁ and ≈ 2.13 from c₂, so it stays in cluster 1. No assignment changed, so k-means has converged. Notice how close that call was: with a different tie-break at the start, C could have ended up in the other cluster. Ties and near-ties are why initialisation matters.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- **k-means**: assign to nearest centroid ↔ recompute means; converges to a local minimum. Use k-means++ and several restarts.
- Choose k by elbow / silhouette / business need. **Scale features first.**
- Fails on non-spherical, uneven or density-varying clusters → DBSCAN, GMM.
- **PCA**: orthogonal directions of maximal variance; linear compression and visualisation.
- t-SNE / UMAP for non-linear visualisation; do not read distances literally.
`,
        },
      ],
      questions: [
        {
          q: 'Describe the k-means algorithm and its main weaknesses.',
          level: 'Beginner',
          a: 'Initialise k centroids, assign each point to the nearest, recompute centroids as means, and repeat until stable. Weaknesses: you must choose k; results depend on initialisation (local minima); it assumes spherical, similarly sized clusters; it is sensitive to outliers and feature scaling.',
        },
        {
          q: 'How do you choose the number of clusters?',
          level: 'Intermediate',
          a: 'Combine quantitative and practical signals: the elbow in the inertia curve, the silhouette score, the gap statistic, or BIC for Gaussian mixtures. Then check whether the clusters are stable across seeds and subsamples and whether they are actionable for the business use case.',
        },
        {
          q: 'What does PCA do and when would you use it?',
          level: 'Intermediate',
          a: 'It finds orthogonal directions of maximal variance (eigenvectors of the covariance matrix) and projects the data onto the top few. Use it to visualise high-dimensional data, compress features, remove multicollinearity, denoise, or speed up downstream models. Standardise first; remember it captures only linear structure.',
        },
        {
          q: 'Why should you be careful interpreting t-SNE plots?',
          level: 'Advanced',
          a: 't-SNE preserves local neighbourhoods but not global geometry. Distances between clusters, relative cluster sizes and even apparent clusters can be artefacts of perplexity and random initialisation. Use it for qualitative exploration, try several settings, and confirm structure with quantitative methods.',
        },
      ],
      quiz: [
        {
          q: 'k-means minimises:',
          options: ['Classification error', 'Sum of squared distances to assigned centroids', 'Number of clusters', 'Entropy'],
          answer: 1,
          explain: 'That quantity is called inertia or within-cluster sum of squares.',
        },
        {
          q: 'Your data forms two concentric rings. Which algorithm will cluster them correctly?',
          options: ['k-means', 'DBSCAN', 'PCA', 'Linear regression'],
          answer: 1,
          explain: 'Density-based clustering follows the shape; k-means splits by distance to centres.',
        },
        {
          q: 'The first principal component is the direction of:',
          options: ['Least variance', 'Greatest variance', 'The first feature', 'The class boundary'],
          answer: 1,
          explain: 'Components are ordered by the variance they capture.',
        },
        {
          q: 'Why run k-means multiple times with different seeds?',
          options: ['To get more clusters', 'It converges to local minima that depend on initialisation', 'To make it supervised', 'It does not converge otherwise'],
          answer: 1,
          explain: 'Keep the run with the lowest inertia.',
        },
      ],
    },
  ],
};
