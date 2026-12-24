import type { Module } from './types';
import { tensors } from './extra/tensors';

export const deep: Module = {
  id: 'deep',
  title: 'Deep Learning',
  emoji: '🧠',
  color: '#8b5cf6',
  blurb: 'Neurons, backpropagation, the tricks that make deep nets train, and the architectures for images and sequences.',
  topics: [
    tensors,
    {
      slug: 'neural-networks',
      title: 'Neurons, Activations & the MLP',
      level: 'Intermediate',
      minutes: 20,
      summary: 'From a single neuron to multi-layer perceptrons: why non-linear activations matter, what hidden layers learn, and the universal approximation idea. Train one live in your browser.',
      tags: ['neuron', 'perceptron', 'MLP', 'ReLU', 'sigmoid', 'activation', 'hidden layer'],
      playground: 'neural-net',
      playgroundName: 'Neural network playground',
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** a neural network is a stack of simple units, each computing a weighted sum and then bending it with a non-linear function. Stacking many of them lets the network carve out arbitrarily complex shapes.

**An analogy.** Each neuron is a person holding a ruler who can only draw one straight line and say "this side, yes". One person can separate two blobs. A team of people, each drawing a line, combined by a manager who says "yes only if A says yes and B says no", can fence off a circle, a ring or a spiral. Hidden layers are the team; the output layer is the manager.

\`\`\`
neuron:  a = activation(w₁x₁ + w₂x₂ + … + b)
layer:   a = activation(W·x + b)
network: ŷ = f₃(W₃ · f₂(W₂ · f₁(W₁·x + b₁) + b₂) + b₃)
\`\`\`

> In the playground, try the **circle** dataset with **0 hidden neurons** (it fails: it is just logistic regression), then add a hidden layer and watch it bend the boundary.
`,
        },
        {
          title: 'Key terms',
          body: `
| Term | Meaning |
|---|---|
| **Neuron / unit** | Weighted sum + bias + activation |
| **Layer** | Many neurons in parallel = a matrix multiply + activation |
| **Hidden layer** | Any layer between input and output |
| **Activation function** | The non-linearity (ReLU, GELU, tanh, sigmoid) |
| **Logits** | Raw outputs before softmax/sigmoid |
| **Forward pass** | Computing outputs from inputs |
| **Width / depth** | Neurons per layer / number of layers |
| **MLP** | Multi-layer perceptron: fully connected layers stacked |
`,
        },
        {
          title: 'Why non-linearity is essential',
          body: `
Without activations, stacking layers is pointless:

\`\`\`
W₂(W₁x) = (W₂W₁)x = W'x      → still one linear function
\`\`\`

A 100-layer linear network can only draw straight lines. The activation is what lets layers **compose** into curves.

| Activation | Formula | Notes |
|---|---|---|
| **Sigmoid** | 1/(1+e^−z) | Output layer for binary; saturates → vanishing gradients in hidden layers |
| **tanh** | (e^z − e^−z)/(e^z + e^−z) | Zero-centred sigmoid; still saturates |
| **ReLU** | max(0, z) | Default for years: cheap, no saturation for z > 0; units can "die" (always 0) |
| **Leaky ReLU** | max(0.01z, z) | Fixes dead units |
| **GELU / SiLU (Swish)** | smooth ReLU-like | Used in transformers (GPT, BERT, LLaMA's SwiGLU) |
| **Softmax** | e^zᵢ/Σe^zⱼ | Output layer for multi-class |
`,
        },
        {
          title: 'What hidden layers learn',
          body: `
Each hidden layer builds a **new representation** of the input that makes the next layer's job easier.

- In the playground's circle dataset, hidden neurons each learn one line; the output combines them into a polygon approximating the circle.
- In image networks, early layers detect edges, middle layers textures and parts, late layers whole objects.
- In language models, layers progress from token identity to syntax to meaning and facts.

**Universal approximation theorem:** one hidden layer with enough neurons can approximate any continuous function on a bounded domain. But "enough" can be astronomically many. **Depth** makes it efficient: deep networks reuse features hierarchically, so they need exponentially fewer units for many real functions.
`,
        },
        {
          title: 'Output layers and losses',
          body: `
| Task | Output layer | Loss |
|---|---|---|
| Regression | Linear (no activation) | MSE / Huber |
| Binary classification | 1 unit + sigmoid | Binary cross-entropy |
| Multi-class (one label) | K units + softmax | Cross-entropy |
| Multi-label (many can be true) | K units + sigmoid each | BCE per label |
| Next-token prediction | Vocab-size units + softmax | Cross-entropy |

In practice frameworks combine softmax + cross-entropy into one numerically stable operation that takes **logits** (\`CrossEntropyLoss\` in PyTorch), so do not apply softmax yourself first.
`,
        },
        {
          title: 'Worked example: a forward pass',
          body: `
Input x = [1, 2]. Hidden layer with 2 ReLU units:

\`\`\`
W₁ = [[0.5, −1.0],     b₁ = [0.0, 1.0]
      [1.0,  0.5]]
z₁ = W₁x + b₁ = [0.5 − 2.0 + 0,  1.0 + 1.0 + 1] = [−1.5, 3.0]
a₁ = ReLU(z₁) = [0, 3.0]
\`\`\`

Output unit with sigmoid: w₂ = [2.0, 0.5], b₂ = −1

\`\`\`
z₂ = 2.0·0 + 0.5·3.0 − 1 = 0.5
ŷ = σ(0.5) ≈ 0.62
\`\`\`

The first hidden unit was "off" (ReLU zeroed it), so its weights get **no gradient** for this example. That is how ReLU units can die if they are off for every input.

**Parameter count:** a layer from n inputs to m outputs has n·m weights + m biases. The network above has (2·2 + 2) + (2·1 + 1) = 9 parameters.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Neuron = weighted sum + bias + **non-linear activation**.
- Without non-linearity, any depth collapses to one linear layer.
- Hidden layers learn **representations**; depth enables hierarchical features.
- Hidden activations: **ReLU** (classic), **GELU/SiLU** (transformers). Avoid sigmoid/tanh in deep hidden stacks.
- Output: linear (regression), sigmoid (binary/multi-label), softmax (multi-class).
- Pass **logits** to the framework's cross-entropy.
- Params per dense layer: n·m + m.
`,
        },
      ],
      questions: [
        {
          q: 'Why do neural networks need non-linear activation functions?',
          level: 'Beginner',
          a: 'A composition of linear maps is itself linear: W₂W₁x = W′x. Without non-linearity, a network of any depth could only represent a linear function. Activations let each layer bend the space so stacked layers represent complex, non-linear decision boundaries.',
        },
        {
          q: 'Compare ReLU, sigmoid and GELU for hidden layers.',
          level: 'Intermediate',
          a: 'Sigmoid saturates at both ends, so gradients vanish in deep stacks, and it is not zero-centred. ReLU is cheap and does not saturate for positive inputs, which made deep nets trainable, but units can die (output 0 for all inputs). GELU/SiLU are smooth ReLU-like functions with small negative outputs, which slightly improve optimisation; they are the standard in transformers.',
        },
        {
          q: 'What does the universal approximation theorem say, and what does it NOT say?',
          level: 'Advanced',
          a: 'A network with one hidden layer and a suitable non-linearity can approximate any continuous function on a compact domain to arbitrary precision, given enough units. It says nothing about how many units are needed (possibly exponentially many), whether gradient descent will find the weights, or whether the result will generalise from finite data. Depth is what makes approximation efficient in practice.',
        },
        {
          q: 'How many parameters does a dense layer mapping 784 inputs to 128 outputs have?',
          level: 'Beginner',
          a: '784 × 128 weights + 128 biases = 100,352 + 128 = **100,480**.',
        },
      ],
      quiz: [
        {
          q: 'ReLU(−3) equals:',
          options: ['−3', '0', '3', '0.05'],
          answer: 1,
          explain: 'ReLU(z) = max(0, z).',
        },
        {
          q: 'A 10-layer network with no activation functions is equivalent to:',
          options: ['A 10-layer non-linear network', 'A single linear layer', 'A decision tree', 'Nothing; it cannot run'],
          answer: 1,
          explain: 'Products of matrices are a single matrix.',
        },
        {
          q: 'A photo can contain a cat AND a dog. Output layer?',
          options: ['Softmax over classes', 'Independent sigmoid per class', 'Linear', 'ReLU'],
          answer: 1,
          explain: 'Multi-label means labels are not mutually exclusive, so use one sigmoid each.',
        },
        {
          q: 'Which activation is standard inside modern transformer feed-forward layers?',
          options: ['Sigmoid', 'Step function', 'GELU / SwiGLU', 'Softmax'],
          answer: 2,
          explain: 'GPT-2 and BERT use GELU; LLaMA-style models use SwiGLU.',
        },
      ],
    },
    {
      slug: 'backpropagation',
      title: 'Backpropagation',
      level: 'Intermediate',
      minutes: 18,
      summary: 'How a network computes the gradient of the loss with respect to millions of weights in one backward pass: computational graphs, the chain rule, and vanishing/exploding gradients.',
      tags: ['backprop', 'chain rule', 'autograd', 'computational graph', 'vanishing gradients'],
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** backpropagation runs the network forwards to get the loss, then walks backwards through every operation, multiplying local slopes (the chain rule) to find how much each weight contributed to the error.

**An analogy.** A factory assembly line ships a faulty product. To find who to retrain, you start at the end: "the paint station made it 30% worse, and it got 20% of that from the sanding station, which got…". You pass **blame** backwards, each station only needing to know its own local effect. That is backprop: blame-passing with the chain rule.

\`\`\`
Forward:  x → [layer 1] → [layer 2] → … → ŷ → loss
Backward: ∂L/∂W₁ ← … ← ∂L/∂W₂ ← ∂L/∂ŷ ← 1
\`\`\`
`,
        },
        {
          title: 'Computational graphs',
          body: `
Any model is a graph of simple operations (add, multiply, exp, matmul…). Each op knows two things:
1. **Forward**: compute its output from its inputs.
2. **Backward**: given ∂L/∂output (the "upstream gradient"), compute ∂L/∂input = upstream × local derivative.

| Op | Forward | Backward (local rule) |
|---|---|---|
| add: z = x + y | x + y | passes the gradient unchanged to both |
| multiply: z = x·y | x·y | ∂/∂x = upstream·y, ∂/∂y = upstream·x (swap) |
| ReLU | max(0, x) | upstream if x > 0 else 0 (a gate) |
| sigmoid | σ(x) | upstream · σ(x)(1 − σ(x)) |
| matmul: Y = XW | XW | ∂L/∂W = Xᵀ·∂L/∂Y, ∂L/∂X = ∂L/∂Y·Wᵀ |

When a value is used in several places, its gradients **add up**.

**Autograd** (PyTorch, JAX, TensorFlow) records this graph during the forward pass and runs the backward rules automatically when you call \`loss.backward()\`.
`,
        },
        {
          title: 'Worked example: backprop by hand',
          body: `
\`L = (σ(w·x + b) − y)²\` with x = 2, w = 0.5, b = −0.5, y = 1.

**Forward:**
\`\`\`
z = w·x + b = 1.0 − 0.5 = 0.5
a = σ(0.5)   = 0.622
L = (0.622 − 1)² = 0.143
\`\`\`

**Backward** (start with ∂L/∂L = 1):
\`\`\`
∂L/∂a = 2(a − y)          = 2(−0.378)       = −0.756
∂a/∂z = a(1 − a)          = 0.622·0.378     = 0.235
∂L/∂z = −0.756 · 0.235                      = −0.178
∂L/∂w = ∂L/∂z · x         = −0.178 · 2      = −0.356
∂L/∂b = ∂L/∂z · 1                           = −0.178
\`\`\`

Both gradients are negative → increase w and b to reduce the loss. With η = 1: w → 0.856, b → −0.322, and the new prediction σ(1.39) ≈ 0.80 is closer to 1.
`,
        },
        {
          title: 'Why backprop is efficient',
          body: `
Naively, estimating each gradient by nudging each weight separately (finite differences) costs one forward pass **per parameter**: impossible for a billion parameters.

Backprop (reverse-mode automatic differentiation) gets **all** gradients for roughly the cost of **two forward passes**, by reusing intermediate results.

The catch is **memory**: the backward pass needs the activations saved during the forward pass. For large models, activations often use more memory than weights. Tricks:
- **Gradient checkpointing**: save only some activations, recompute the rest during backward (trades compute for memory).
- **Mixed precision**: store activations in 16-bit.
`,
        },
        {
          title: 'Vanishing and exploding gradients',
          body: `
In a deep network, the gradient for early layers is a **product of many local derivatives**.

- If those factors are typically < 1 (sigmoid's derivative is at most 0.25!), the product shrinks exponentially → **vanishing gradients**: early layers barely learn.
- If they are typically > 1, it grows exponentially → **exploding gradients**: NaNs, unstable training. Common in RNNs.

**Fixes (all covered in the next topic):**
- ReLU-family activations (derivative 1 for positive inputs)
- Careful **initialisation** (He / Xavier) to keep signal variance stable
- **Normalisation** layers (BatchNorm, LayerNorm)
- **Residual connections** (\`x + f(x)\`) give the gradient a direct highway back
- **Gradient clipping** for explosions
- **LSTM/GRU gates** for recurrent nets
`,
        },
        {
          title: 'Debugging gradients in practice',
          body: `
- **Gradient check**: compare autograd gradients with finite differences \`(L(w+ε) − L(w−ε)) / 2ε\` on a tiny model.
- **Overfit a single batch**: a correct model and training loop should drive the loss on 10 examples to ~0. If not, something is broken.
- **Watch gradient norms per layer**: zeros = dead/vanishing; huge = exploding.
- **Common bugs**: forgetting \`optimizer.zero_grad()\` (gradients accumulate), applying softmax before \`CrossEntropyLoss\`, detaching tensors accidentally, wrong loss reduction.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Backprop = chain rule applied backwards over the computational graph.
- Each op: upstream gradient × local derivative. Gradients from multiple uses **add**.
- All gradients for ≈ 2 forward passes of compute; costs **activation memory**.
- Deep products → vanishing/exploding gradients → ReLU, good init, norms, residuals, clipping.
- Sanity checks: gradient check, overfit one batch, monitor gradient norms.
`,
        },
      ],
      questions: [
        {
          q: 'Explain backpropagation in simple terms.',
          level: 'Beginner',
          a: 'After a forward pass computes the loss, backprop walks the computation backwards, applying the chain rule at each operation: the gradient flowing into an operation is multiplied by that operation’s local derivative and passed to its inputs. This yields the gradient of the loss with respect to every parameter in one sweep, which the optimiser then uses to update the weights.',
        },
        {
          q: 'Why is reverse-mode autodiff preferred over forward-mode for training neural networks?',
          level: 'Advanced',
          a: 'Training has one scalar output (the loss) and millions or billions of inputs (parameters). Reverse mode computes the gradient with respect to all inputs in one backward pass, at cost proportional to one function evaluation. Forward mode needs one pass per input. Forward mode wins only when outputs greatly outnumber inputs.',
        },
        {
          q: 'What causes vanishing gradients and how do modern architectures avoid them?',
          level: 'Intermediate',
          a: 'Gradients to early layers are products of many per-layer derivatives; when these are below 1 (saturating sigmoids, poor initialisation), the product shrinks exponentially. Remedies: non-saturating activations (ReLU/GELU), variance-preserving init (He/Xavier), normalisation layers, residual connections that give an identity path for the gradient, and gating in LSTMs.',
        },
        {
          q: 'Your loss does not go down at all. How do you debug it?',
          level: 'Intermediate',
          a: 'Try to overfit a tiny batch; if it fails, the bug is in the model or training loop. Check that labels align with inputs, that the loss receives logits rather than probabilities when it expects logits, that `zero_grad` is called, that the learning rate is sane, and that gradients are non-zero and finite per layer. Verify data preprocessing by visualising inputs. Simplify until it works, then add complexity back.',
        },
      ],
      quiz: [
        {
          q: 'For z = x·y, the gradient flowing to x is:',
          options: ['upstream × x', 'upstream × y', 'upstream', 'y only'],
          answer: 1,
          explain: 'Multiplication swaps: ∂z/∂x = y.',
        },
        {
          q: 'A value feeds into two downstream operations. Its gradient is:',
          options: ['The max of the two', 'The sum of the two', 'The product of the two', 'The first one only'],
          answer: 1,
          explain: 'By the multivariable chain rule, contributions add.',
        },
        {
          q: 'The maximum value of the sigmoid derivative is:',
          options: ['1', '0.5', '0.25', '0.1'],
          answer: 2,
          explain: 'σ(z)(1 − σ(z)) peaks at 0.5 × 0.5 = 0.25, which is why deep sigmoid stacks vanish.',
        },
        {
          q: 'Gradient checkpointing trades:',
          options: ['Accuracy for speed', 'Extra compute for lower memory', 'Memory for accuracy', 'Nothing'],
          answer: 1,
          explain: 'Activations are recomputed during backward instead of stored.',
        },
      ],
    },
    {
      slug: 'training-deep-nets',
      title: 'Training Deep Nets: Optimizers, Init & Normalization',
      level: 'Advanced',
      minutes: 20,
      summary: 'Momentum, Adam and AdamW, learning-rate schedules and warm-up, weight initialisation, BatchNorm vs LayerNorm, residual connections, dropout and mixed precision: the recipe behind every modern model.',
      tags: ['Adam', 'AdamW', 'momentum', 'learning rate schedule', 'warmup', 'BatchNorm', 'LayerNorm', 'residual', 'dropout'],
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** deep nets are trainable today not because of one big idea but because of a stack of tricks that keep signals and gradients well-scaled and steps well-sized.

**An analogy.** Rolling a ball into the lowest valley of a rugged landscape:
- **Momentum** lets the ball keep rolling through small bumps and along long valleys.
- **Adam** gives every direction its own step size, like tyres that adapt to each surface.
- **Warm-up and decay** mean starting gently, cruising, then slowing down to settle precisely.
- **Normalisation and residuals** reshape the landscape itself so it has fewer cliffs and plateaus.
`,
        },
        {
          title: 'Optimisers',
          body: `
\`\`\`
SGD:       θ ← θ − η·g
Momentum:  v ← βv + g ;           θ ← θ − η·v         (β ≈ 0.9)
Adam:      m ← β₁m + (1−β₁)g      (mean of gradients: momentum)
           s ← β₂s + (1−β₂)g²     (mean of squared gradients: scale)
           θ ← θ − η · m̂ / (√ŝ + ε)   (with bias correction)
AdamW:     Adam + decoupled weight decay: θ ← θ − η·λ·θ
\`\`\`

| Optimiser | Pros | Cons |
|---|---|---|
| SGD + momentum | Simple, often best final accuracy for CNNs | Needs careful LR tuning |
| **Adam / AdamW** | Robust defaults, per-parameter step sizes, standard for transformers | Extra memory: 2 states per parameter |
| Adafactor, Lion, Muon, Sophia | Lower memory or faster for huge models | Newer, more finicky |

**Why AdamW, not Adam + L2?** With Adam, an L2 penalty gets divided by the adaptive scale, so heavily updated weights are barely regularised. AdamW applies decay directly to the weights, which works as intended.

Typical LLM settings: AdamW, β₁ = 0.9, β₂ = 0.95, weight decay 0.1, peak LR ~3e-4 (smaller for bigger models).
`,
        },
        {
          title: 'Learning-rate schedules',
          body: `
- **Warm-up**: increase the LR linearly from ~0 over the first few hundred or thousand steps. Early on, Adam's statistics are noisy and the weights are random; big steps can destabilise training permanently.
- **Decay**: cosine decay or linear decay to ~10% of peak. Large steps explore; small steps settle into a minimum.
- **Step decay**: ÷10 at fixed epochs (classic for CNNs).
- **LR finder**: sweep the LR exponentially for one short run, plot the loss, and pick a value just before the loss blows up.

> If you can tune only one thing, tune the learning rate.

### Batch size
Larger batches give less noisy gradients and better GPU utilisation. The **linear scaling rule** (double the batch → double the LR, with warm-up) works up to a "critical batch size", after which returns diminish. **Gradient accumulation** simulates a big batch on small GPUs.
`,
        },
        {
          title: 'Initialisation',
          body: `
Goal: keep the variance of activations (forward) and gradients (backward) roughly constant across layers.

- All zeros: every neuron computes the same thing, forever (symmetry is never broken).
- Too large: activations and gradients explode. Too small: they vanish.
- **Xavier/Glorot**: Var(w) = 2/(n_in + n_out), for tanh/sigmoid.
- **He/Kaiming**: Var(w) = 2/n_in, for ReLU (compensates for ReLU zeroing half the inputs).
- Transformers often use small normal init (std ≈ 0.02) and scale down residual-branch outputs by depth.
`,
        },
        {
          title: 'Normalisation and residual connections',
          body: `
**BatchNorm**: for each feature, normalise across the **batch** to mean 0 and variance 1, then apply a learned scale γ and shift β. Smooths optimisation, allows higher LRs. Behaves differently in training vs inference (uses running averages), and struggles with small batches. Standard in CNNs.

**LayerNorm**: normalise across the **features of each example** independently. No batch dependence, the same in training and inference, and works for variable-length sequences. Standard in transformers. **RMSNorm** (LLaMA) drops the mean-centring for speed.

**Pre-norm vs post-norm**: modern transformers apply LayerNorm *before* each sub-layer (\`x + f(LN(x))\`), which is much more stable at depth.

**Residual (skip) connections**: \`y = x + f(x)\`. The layer learns a *correction* to its input. The gradient flows through the "+ x" path unchanged, so 100+ layer networks train. Introduced by ResNet (2015); every transformer block has two.
`,
        },
        {
          title: 'Regularisation and efficiency tricks',
          body: `
- **Dropout** (p = 0.1–0.5): randomly zero activations during training and scale the rest up. Off at inference. Less used in large LLM pre-training (huge data is regularisation enough), still common in fine-tuning and smaller models.
- **Weight decay**: AdamW's decoupled L2.
- **Data augmentation**: the strongest regulariser for vision.
- **Label smoothing**: target 0.9 instead of 1.0 to curb over-confidence.
- **Early stopping** and **checkpoint averaging (EMA)**.
- **Mixed precision (bf16/fp16)**: roughly 2× speed and half the memory; bf16 has fp32's range so needs no loss scaling.
- **Gradient clipping** (global norm 1.0): a standard guard against spikes.
`,
        },
        {
          title: 'Worked example: a sane default recipe',
          body: `
Training a mid-sized transformer classifier from scratch:

\`\`\`
optimizer      AdamW(lr=3e-4, betas=(0.9, 0.95), weight_decay=0.1)
schedule       linear warm-up 1,000 steps → cosine decay to 3e-5
batch          256 sequences (gradient accumulation if needed)
precision      bf16 autocast
clip           global grad norm 1.0
norm           pre-LayerNorm (or RMSNorm), residuals everywhere
init           normal(0, 0.02); scale residual outputs by 1/√(2·layers)
dropout        0.1 (lower or 0 for very large data)
monitor        train/val loss, grad norm, LR, throughput
\`\`\`

If the loss spikes: lower the LR, lengthen warm-up, check for bad data batches, and confirm clipping is on.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- **AdamW** is the default; SGD + momentum is still strong for CNNs.
- **Warm-up + cosine decay**. Tune the LR first.
- **He init** for ReLU, Xavier for tanh, small normal for transformers.
- **BatchNorm** for CNNs, **LayerNorm/RMSNorm (pre-norm)** for transformers.
- **Residuals** make depth trainable.
- Dropout, weight decay, augmentation, label smoothing regularise.
- bf16 mixed precision + gradient clipping for speed and stability.
`,
        },
      ],
      questions: [
        {
          q: 'How does Adam differ from SGD with momentum?',
          level: 'Intermediate',
          a: 'Both keep a moving average of gradients (momentum). Adam also keeps a moving average of squared gradients and divides each parameter’s step by its square root, giving per-parameter adaptive step sizes: parameters with consistently large gradients take smaller steps and rare or small-gradient parameters take larger ones. It also applies bias correction for the early steps. Adam is more robust to LR choice; tuned SGD sometimes generalises slightly better on vision tasks.',
        },
        {
          q: 'Why do transformers use learning-rate warm-up?',
          level: 'Advanced',
          a: 'At the start, weights are random and Adam’s second-moment estimates are based on very few steps, so the effective step sizes can be huge and unreliable. Large early updates can push the network (especially post-norm architectures and attention logits) into unstable regions it never recovers from. Ramping the LR up gives the statistics time to stabilise.',
        },
        {
          q: 'BatchNorm vs LayerNorm: why do transformers use LayerNorm?',
          level: 'Advanced',
          a: 'BatchNorm normalises each feature across the batch, so it depends on batch statistics, behaves differently at inference, and is awkward with small batches, variable sequence lengths and padding. LayerNorm normalises across the features of each token independently: batch-size-agnostic, identical in training and inference, and natural for sequences and autoregressive decoding.',
        },
        {
          q: 'Why do residual connections help train very deep networks?',
          level: 'Intermediate',
          a: 'With y = x + f(x), the gradient of y with respect to x is I + ∂f/∂x, so there is always an identity path for gradients to flow to early layers without being repeatedly multiplied by small factors. Layers only need to learn residual corrections, and a layer can easily act as identity, which makes adding depth safe.',
        },
      ],
      quiz: [
        {
          q: 'Why should weights NOT all be initialised to zero?',
          options: ['It is too slow', 'All neurons stay identical: symmetry never breaks', 'It causes exploding gradients', 'Frameworks forbid it'],
          answer: 1,
          explain: 'Identical neurons receive identical gradients and remain copies of each other.',
        },
        {
          q: 'AdamW differs from Adam by:',
          options: ['Using SGD', 'Decoupling weight decay from the adaptive update', 'Removing momentum', 'Using second-order derivatives'],
          answer: 1,
          explain: 'Decay is applied directly to the weights, not mixed into the gradient.',
        },
        {
          q: 'Which normalisation behaves differently at training vs inference time?',
          options: ['LayerNorm', 'RMSNorm', 'BatchNorm', 'None'],
          answer: 2,
          explain: 'BatchNorm uses batch statistics in training and running averages at inference.',
        },
        {
          q: 'He initialisation is designed for which activation?',
          options: ['Sigmoid', 'tanh', 'ReLU', 'Softmax'],
          answer: 2,
          explain: 'Variance 2/n_in compensates for ReLU discarding half the signal.',
        },
      ],
    },
    {
      slug: 'cnns',
      title: 'CNNs for Computer Vision',
      level: 'Intermediate',
      minutes: 18,
      summary: 'Convolutions, kernels, stride, padding and pooling; why weight sharing works for images; classic architectures from LeNet to ResNet; and transfer learning and Vision Transformers.',
      tags: ['CNN', 'convolution', 'kernel', 'pooling', 'ResNet', 'transfer learning', 'ViT'],
      playground: 'convolution',
      playgroundName: 'Convolution playground',
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** a convolutional layer slides small learned filters across an image, and each filter lights up wherever its pattern (an edge, a corner, a texture) appears.

**An analogy.** You search a page for the word "cat" by sliding a little window along every line. You use the **same** window everywhere, because "cat" looks the same on line 1 as on line 40. CNNs do this with visual patterns: one small filter, reused at every position (**weight sharing**). Stack layers and the patterns grow from edges → textures → eyes → faces.

> In the playground, apply the edge-detector kernels to the image, then design your own 3×3 kernel.
`,
        },
        {
          title: 'The convolution operation',
          body: `
A **kernel** (filter) is a small grid of weights, often 3×3. At each position, multiply it element-wise with the image patch underneath and sum:

\`\`\`
patch          kernel (vertical edge)       output
[1 1 0]        [1 0 −1]
[1 1 0]   ⊙    [1 0 −1]    → sum = 1+1+1 −0−0−0 = 3   (strong edge here)
[1 1 0]        [1 0 −1]
\`\`\`

Settings:
- **Stride**: how many pixels the kernel jumps (stride 2 halves the resolution).
- **Padding**: add a border of zeros so the output keeps the input size.
- **Channels**: an RGB input has 3 channels; a layer with 64 filters outputs 64 **feature maps**.

\`\`\`
output size = (W − K + 2P) / S + 1
e.g. W=32, K=3, P=1, S=1 → 32
\`\`\`

**Parameters**: K×K×C_in×C_out + C_out. A 3×3 conv from 64 to 128 channels has 73,856 weights, independent of image size, versus billions for a dense layer on a full image.
`,
        },
        {
          title: 'Pooling and the feature hierarchy',
          body: `
**Pooling** downsamples: **max pooling** 2×2 keeps the largest value in each block. It adds a little translation invariance and reduces computation. Many modern nets use strided convolutions instead.

**Receptive field**: each deeper unit "sees" a larger area of the original image. Stacking 3×3 convolutions grows it layer by layer, so later layers respond to large structures.

Typical CNN:
\`\`\`
[conv → norm → ReLU] × N → pool → … → global average pool → dense → softmax
\`\`\`

Why CNNs suit images (their **inductive biases**):
- **Locality**: nearby pixels are related.
- **Translation equivariance**: a cat shifted right produces shifted features.
- **Parameter sharing**: one edge detector works everywhere.
`,
        },
        {
          title: 'Landmark architectures',
          body: `
| Year | Model | Key idea |
|---|---|---|
| 1998 | **LeNet-5** | Conv + pooling for digit recognition |
| 2012 | **AlexNet** | Deep CNN on GPUs, ReLU, dropout: started the deep learning boom |
| 2014 | **VGG** | Simple stacks of 3×3 convs; depth matters |
| 2014 | **GoogLeNet/Inception** | Parallel filters of several sizes |
| 2015 | **ResNet** | Residual connections → 152 layers trainable |
| 2019 | **EfficientNet** | Scale depth, width and resolution together |
| 2020 | **Vision Transformer (ViT)** | Split the image into 16×16 patches, treat them as tokens, use a transformer |
| 2022 | **ConvNeXt** | Modernised CNN that matches ViTs |

ViTs have weaker built-in biases, so they need more data or pre-training, but scale extremely well and power multimodal LLMs (CLIP, GPT-4V-style vision encoders).
`,
        },
        {
          title: 'Transfer learning: the practical default',
          body: `
You rarely train a vision model from scratch. Instead:

1. Take a model **pre-trained** on a huge dataset (ImageNet, or CLIP / DINOv2 features).
2. **Replace the final layer** with one for your classes.
3. **Feature extraction**: freeze the backbone and train only the new head. Good with small data.
4. **Fine-tuning**: then unfreeze some or all layers with a small LR. Better with more data.

With a few hundred labelled images per class you can often get excellent accuracy. Combine with **augmentation**: flips, crops, colour jitter, mixup/cutmix.

Beyond classification: **object detection** (YOLO, DETR), **segmentation** (U-Net, Mask R-CNN, SAM), **image generation** (diffusion U-Nets, Module 6).
`,
        },
        {
          title: 'Worked example: output shapes',
          body: `
Input: 224×224×3 image.

| Layer | Settings | Output shape | Params |
|---|---|---|---|
| Conv | 64 filters, 7×7, stride 2, pad 3 | 112×112×64 | 7·7·3·64 + 64 = 9,472 |
| MaxPool | 3×3, stride 2, pad 1 | 56×56×64 | 0 |
| Conv | 128 filters, 3×3, stride 2, pad 1 | 28×28×128 | 3·3·64·128 + 128 = 73,856 |
| Global avg pool | | 1×1×128 | 0 |
| Dense | 128 → 10 classes | 10 | 1,290 |

The dense layer on a flattened 224×224×3 input with even 128 units would need 19 million weights. Convolutions are dramatically more efficient.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Convolution = slide a small shared kernel, multiply and sum → feature map.
- out = (W − K + 2P)/S + 1. Params = K²·C_in·C_out + C_out.
- Pooling / stride downsample; receptive field grows with depth.
- Inductive biases: locality, translation equivariance, weight sharing.
- ResNet residuals enabled very deep CNNs; ViTs treat patches as tokens.
- In practice: **transfer learning + augmentation**.
`,
        },
      ],
      questions: [
        {
          q: 'Why are CNNs better than fully connected networks for images?',
          level: 'Beginner',
          a: 'They exploit image structure: local kernels capture spatial patterns, weight sharing means one detector works at every location (far fewer parameters and translation equivariance), and stacking layers builds a hierarchy from edges to objects. A dense layer on raw pixels has enormous parameter counts, ignores spatial locality and overfits.',
        },
        {
          q: 'Compute the output size of a 3×3 conv, stride 2, padding 1 on a 64×64 input.',
          level: 'Beginner',
          a: '(64 − 3 + 2·1)/2 + 1 = 63/2 + 1 = 31 + 1 = **32** (floor division). So 32×32.',
        },
        {
          q: 'When would you freeze a pre-trained backbone vs fine-tune it fully?',
          level: 'Intermediate',
          a: 'Freeze (train only the head) when you have little data or your domain is close to the pre-training data, which avoids overfitting and is cheap. Fine-tune more layers, with a lower LR for the backbone, when you have more data or a different domain (medical, satellite). A common approach is to train the head first, then unfreeze progressively.',
        },
        {
          q: 'How do Vision Transformers differ from CNNs, and what are the trade-offs?',
          level: 'Advanced',
          a: 'ViTs split an image into patches, embed each as a token, and use global self-attention from the first layer, with no built-in locality or translation equivariance. They need more data (or strong pre-training and augmentation) to learn those priors but scale better with data and compute, and they fit naturally into multimodal transformer stacks. CNNs are more data-efficient and cheaper at high resolution.',
        },
      ],
      quiz: [
        {
          q: 'Parameters in a 3×3 conv from 3 input channels to 16 filters (with bias)?',
          options: ['144', '448', '432', '16'],
          answer: 1,
          explain: '3·3·3·16 = 432 weights + 16 biases = 448.',
        },
        {
          q: 'Weight sharing in CNNs gives:',
          options: ['Rotation invariance', 'Translation equivariance and fewer parameters', 'Colour invariance', 'Larger images'],
          answer: 1,
          explain: 'The same kernel is applied everywhere, so a shifted pattern yields a shifted response.',
        },
        {
          q: 'ResNet’s key innovation was:',
          options: ['Dropout', 'Residual (skip) connections', 'Max pooling', 'Attention'],
          answer: 1,
          explain: 'y = x + f(x) let networks with 100+ layers train.',
        },
        {
          q: 'You have 300 labelled X-ray images. Best starting approach?',
          options: ['Train a ViT from scratch', 'Transfer learning from a pre-trained model + augmentation', 'k-means on pixels', 'A large MLP'],
          answer: 1,
          explain: 'Pre-trained features plus augmentation make small datasets workable.',
        },
      ],
    },
    {
      slug: 'rnns-sequences',
      title: 'RNNs, LSTMs & Sequence Models',
      level: 'Intermediate',
      minutes: 16,
      summary: 'Processing sequences with recurrent state, why vanilla RNNs forget, how LSTM/GRU gates fix it, seq2seq with attention, and why transformers replaced them (and where state-space models fit).',
      tags: ['RNN', 'LSTM', 'GRU', 'seq2seq', 'sequence', 'Mamba', 'time series'],
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** a recurrent neural network reads a sequence one step at a time, carrying a **hidden state**, a running memory that is updated at each step.

**An analogy.** Reading a novel, you do not reread every previous page for each new sentence; you carry a mental summary forward. A vanilla RNN's summary is like short-term memory: by chapter 10, chapter 1 is a blur. An **LSTM** adds a notebook (the cell state) with rules for what to write down, what to erase and what to read back.

\`\`\`
hₜ = tanh(W_h·hₜ₋₁ + W_x·xₜ + b)
yₜ = W_y·hₜ
\`\`\`
The **same weights** are used at every time step (weight sharing over time, like CNNs share over space).
`,
        },
        {
          title: 'Sequence task shapes',
          body: `
| Shape | Example |
|---|---|
| One-to-many | Image → caption |
| Many-to-one | Review → sentiment; sensor history → failure risk |
| Many-to-many (aligned) | Part-of-speech tag per word |
| Many-to-many (seq2seq) | Translation: English sentence → French sentence |

Training uses **backpropagation through time (BPTT)**: unroll the network over the sequence and backprop through every step. Long sequences are often cut into chunks (**truncated BPTT**).
`,
        },
        {
          title: 'Why vanilla RNNs forget',
          body: `
The gradient from step t back to step t−k passes through k copies of the recurrent weight and activation derivative. Multiply by a factor below 1 fifty times and the signal is gone (**vanishing**); above 1 and it explodes.

Consequence: a vanilla RNN struggles to connect "The **keys** to the cabinet that my grandmother gave me last year **are**…" because the subject is too many steps back.

Exploding gradients are tamed with **gradient clipping**. Vanishing needs an architectural fix: gates.
`,
        },
        {
          title: 'LSTM and GRU gates',
          body: `
**LSTM (1997)** keeps a separate **cell state** cₜ that flows through time with only element-wise, gated changes:

\`\`\`
fₜ = σ(…)   forget gate: what to erase from c
iₜ = σ(…)   input gate:  what new info to write
c̃ₜ = tanh(…) candidate values
cₜ = fₜ ⊙ cₜ₋₁ + iₜ ⊙ c̃ₜ
oₜ = σ(…)   output gate: what to expose
hₜ = oₜ ⊙ tanh(cₜ)
\`\`\`

The additive update of cₜ works like a residual connection through time: when the forget gate ≈ 1, gradients flow back many steps almost unchanged.

**GRU** merges gates into update and reset gates. Fewer parameters, often similar accuracy.

LSTMs powered speech recognition, Google Translate (2016) and keyboard prediction before transformers.
`,
        },
        {
          title: 'Seq2seq, attention, and the move to transformers',
          body: `
**Seq2seq (2014):** an encoder RNN compresses the source sentence into one vector; a decoder RNN generates the output from it. Bottleneck: one fixed-size vector for a 50-word sentence.

**Attention (Bahdanau, 2014):** let the decoder look back at *all* encoder states and take a weighted average focused on the relevant words at each step. Translation quality jumped.

**Transformers (2017)** asked: if attention is doing the heavy lifting, why keep the recurrence? Removing it gave:
- **Parallel training** over all positions (RNNs must go step by step).
- **Direct paths** between any two tokens (no long chain to vanish through).

The cost: attention is O(n²) in sequence length. This revived interest in recurrent-style models with linear cost: **state-space models** such as **Mamba**, and RWKV, which train in parallel yet run like RNNs at inference. Hybrids (attention + SSM layers) are an active area.
`,
        },
        {
          title: 'Where sequence models still matter',
          body: `
- **Time-series forecasting**: LSTMs, temporal CNNs, gradient boosting with lag features, and transformer forecasters; often a well-tuned classical model (ARIMA, ETS) or boosting wins.
- **On-device / streaming**: small RNNs have constant memory per step.
- **Audio**: CNN + RNN/transformer hybrids (Whisper uses a transformer).
- **Long-context LLM research**: SSMs and linear attention.

For text today, use transformers.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- RNN: hidden state updated each step with shared weights; trained with BPTT.
- Vanilla RNNs suffer vanishing/exploding gradients → short memory.
- **LSTM/GRU** gates + additive cell state preserve long-range gradients.
- Seq2seq bottleneck → **attention** → **transformers** (parallel, direct token-to-token paths, O(n²)).
- SSMs (Mamba) bring back linear-time, RNN-like inference.
`,
        },
      ],
      questions: [
        {
          q: 'Why do vanilla RNNs struggle with long sequences?',
          level: 'Intermediate',
          a: 'Backprop through time multiplies the gradient by the recurrent Jacobian at every step. Over many steps this product shrinks (vanishing) or blows up (exploding) exponentially, so information and learning signal from distant steps is lost and the network effectively has a short memory.',
        },
        {
          q: 'How does an LSTM mitigate vanishing gradients?',
          level: 'Advanced',
          a: 'Its cell state is updated additively, cₜ = fₜ⊙cₜ₋₁ + iₜ⊙c̃ₜ, rather than by repeated matrix multiplication and squashing. When the forget gate is near 1 the gradient flows back through the cell nearly unchanged (a "constant error carousel"), and the learned gates decide what to keep, write and output.',
        },
        {
          q: 'Why did transformers replace RNNs for language?',
          level: 'Intermediate',
          a: 'Transformers process all positions in parallel during training (RNNs are sequential), which exploits GPUs far better and enables massive scale. Self-attention gives every token a direct one-step path to every other token, so long-range dependencies are easy to learn. The trade-off is O(n²) attention cost in sequence length.',
        },
        {
          q: 'What are state-space models like Mamba, and why are they interesting?',
          level: 'Expert',
          a: 'They model sequences with a structured linear recurrence (a discretised state-space system) whose parameters can depend on the input (selective SSMs). They can be trained in parallel with scans or convolutions but run at inference like an RNN, with constant memory per token and linear time in length, which is attractive for very long contexts. Pure SSMs can lag transformers on precise recall from context, so hybrids are common.',
        },
      ],
      quiz: [
        {
          q: 'Sentiment classification of a review is which sequence shape?',
          options: ['One-to-many', 'Many-to-one', 'Many-to-many aligned', 'One-to-one'],
          answer: 1,
          explain: 'A whole sequence in, one label out.',
        },
        {
          q: 'The main training disadvantage of RNNs vs transformers is:',
          options: ['Too many parameters', 'Sequential computation: they cannot parallelise over time steps', 'They need labels', 'They cannot use GPUs'],
          answer: 1,
          explain: 'Each hidden state depends on the previous one.',
        },
        {
          q: 'Which LSTM component decides what to erase from memory?',
          options: ['Input gate', 'Output gate', 'Forget gate', 'Candidate layer'],
          answer: 2,
          explain: 'fₜ multiplies the previous cell state element-wise.',
        },
        {
          q: 'Exploding gradients in RNNs are usually handled by:',
          options: ['Gradient clipping', 'More layers', 'Sigmoid activations', 'Larger learning rate'],
          answer: 0,
          explain: 'Rescale the gradient when its norm exceeds a threshold.',
        },
      ],
    },
  ],
};
