import type { Topic } from '../types';

export const matrixCalculus: Topic = {
  slug: 'matrix-calculus-svd',
  title: 'Matrix Calculus & SVD: Jacobians, Element-wise Ops, Low Rank',
  level: 'Intermediate',
  minutes: 25,
  summary:
    'The maths one level below backprop and LoRA: element-wise (Hadamard) vs matrix products, Jacobians and the vector-Jacobian products that backprop really computes, the singular value decomposition, low-rank approximation, and exponential moving averages.',
  tags: ['Jacobian', 'Hadamard product', 'chain rule', 'SVD', 'low rank', 'LoRA', 'EMA', 'linear algebra'],
  playground: 'svd',
  playgroundName: 'Low-rank (SVD) playground',
  steps: [
    {
      title: 'Start here: the mental model',
      body: `
**In one sentence:** a neural network is a chain of functions from vectors to vectors, so its derivatives are **matrices** (Jacobians), and many of its weight matrices are secretly **low rank**, which the SVD lets us see and exploit.

Three ideas carry most of the weight:
- **Two kinds of multiplication.** Matrix multiplication mixes features; the element-wise (Hadamard) product scales each feature separately. Gates, masks and dropout are Hadamard products.
- **Jacobians.** The derivative of a function with n inputs and m outputs is an m × n matrix. Backprop is the chain rule applied to Jacobians, organised so that no big Jacobian is ever built.
- **SVD.** Every matrix is a rotation, a stretch along a few axes, and another rotation. Keeping only the biggest stretches gives the best low-rank approximation, which is the idea behind PCA, compression and LoRA.

> If the math-essentials lesson felt comfortable, this one is the next rung. Use the playground to see low-rank approximation with your own eyes.
`,
    },
    {
      title: 'Element-wise (Hadamard) vs matrix products',
      body: `
| Operation | Symbol | Shapes | What it does |
|---|---|---|---|
| Matrix product | A B, \`A @ B\` | (n × k)(k × m) → n × m | Each output is a dot product: mixes features |
| Hadamard product | A ⊙ B, \`A * B\` | same shape (or broadcastable) | Multiplies matching entries: scales features independently |

\`\`\`
[1 2]   [5 6]   [ 5 12]          [1 2]   [5 6]   [19 22]
[3 4] ⊙ [7 8] = [21 32]          [3 4] @ [7 8] = [43 50]
\`\`\`

**Where Hadamard products appear in AI:**
- **Gates**: LSTM and GRU gates, and the SwiGLU MLP in modern LLMs: silu(W₁x) ⊙ (W₃x).
- **Masks**: zeroing padded positions or applying dropout (x ⊙ mask).
- **Adam**: per-parameter scaling of the update by 1/√v, entry by entry.
- **Backprop through activations**: the gradient flowing into a ReLU is multiplied element-wise by relu′(x).

Derivative facts worth memorising: d(a ⊙ b)/da is **diagonal** (each output depends only on its own input), while d(Wx)/dx is the full matrix **W**.
`,
    },
    {
      title: 'Jacobians',
      body: `
For f: ℝⁿ → ℝᵐ, the **Jacobian** J is the m × n matrix of all partial derivatives: J[i][j] = ∂fᵢ/∂xⱼ. Row i says how output i responds to each input.

**The Jacobians you meet constantly:**
| Function | Jacobian |
|---|---|
| Linear layer y = Wx + b | W |
| Element-wise activation y = σ(x) | diag(σ′(x)) |
| Hadamard with a constant y = m ⊙ x | diag(m) |
| Softmax p = softmax(z) | diag(p) − p pᵀ |
| Scalar loss L(y) | a 1 × m row vector, the gradient |

The softmax Jacobian explains a classic fact: raising one logit increases its own probability (diagonal pᵢ(1 − pᵢ) > 0) and decreases every other one (off-diagonal −pᵢpⱼ < 0).

**Chain rule:** if y = f(g(h(x))), then J = J_f · J_g · J_h. Shapes chain like a matrix product, which is a good way to check your work.
`,
    },
    {
      title: 'Backprop = vector–Jacobian products',
      body: `
A network ends in a **scalar** loss. Its Jacobian with respect to the last activation is a single row vector, the gradient gᵀ. Backprop multiplies from the **left**, one layer at a time:

\`\`\`
∂L/∂x = gᵀ · J_f · J_g · J_h      ← evaluate left to right
         row  ×  matrix  = row, every step
\`\`\`

Each step is a **vector–Jacobian product (VJP)**, and the VJP is usually cheap without building J:
- Linear layer: gᵀW, that is \`W.T @ g\`.
- Element-wise activation: g ⊙ σ′(x). The diagonal Jacobian is never stored.
- Weight gradient of y = Wx: ∂L/∂W = g xᵀ, an outer product.

For a layer with 4,096 inputs and 4,096 outputs per token, the full Jacobian of a batch would be enormous; the VJP costs about as much as the forward pass. This is why **reverse mode** (backprop) is used to train networks: one backward pass gives the gradient for every parameter. Forward mode (Jacobian–vector products) is better when there are few inputs and many outputs.
`,
    },
    {
      title: 'The singular value decomposition',
      body: `
Every real matrix A (m × n) can be written as

\`\`\`
A = U Σ Vᵀ
U: m × m orthogonal    Σ: diagonal σ₁ ≥ σ₂ ≥ … ≥ 0    V: n × n orthogonal
\`\`\`

**Geometric reading:** Vᵀ rotates the input, Σ stretches along the axes by the **singular values**, U rotates into the output space. Every linear map is "rotate, stretch, rotate".

Equivalent sum form: A = σ₁u₁v₁ᵀ + σ₂u₂v₂ᵀ + …, a sum of rank-1 layers ordered by importance.

**Useful facts:**
- **Rank** = number of non-zero singular values.
- ‖A‖_F² = σ₁² + σ₂² + …, so σᵢ² measures how much "energy" each layer carries.
- σ₁ is the largest factor by which A can stretch a vector (the spectral norm). σ₁/σ_min is the **condition number**: large values mean numerically fragile solves and slow optimisation.
- The vᵢ are the eigenvectors of AᵀA and σᵢ² its eigenvalues. **PCA** is the SVD of centred data.
`,
    },
    {
      title: 'Low-rank approximation and why LoRA works',
      body: `
**Eckart–Young theorem:** keeping the top k terms, A_k = σ₁u₁v₁ᵀ + … + σ_k u_k v_kᵀ, gives the best rank-k approximation of A (in Frobenius and spectral norm). The error is exactly the energy you dropped: ‖A − A_k‖_F² = σ²_{k+1} + … .

**Storage:** an m × n matrix needs mn numbers; a rank-k factorisation needs k(m + n + 1). When the singular values fall quickly, a small k keeps nearly everything.

**Where this shows up:**
- **LoRA fine-tuning**: the weight *update* ΔW is assumed low rank and trained directly as B·A with B (d × r) and A (r × d), r around 8–64. For d = 4,096 and r = 16 that is 131,072 trainable numbers instead of 16.8 million, about 0.8%.
- **Compression**: factorising big layers or embedding tables.
- **Denoising**: structure lives in the top singular values; noise spreads thinly over all of them, so truncation removes much of it.
- **Recommender systems**: the user × item ratings matrix is approximated by user and item factors.
- **Attention** itself: QKᵀ has rank at most the head dimension.

> In the playground, compare an image whose singular values drop off a cliff with pure noise, whose spectrum is flat.
`,
    },
    {
      title: 'Exponential moving averages (EMA)',
      body: `
An EMA is a running average that forgets the past smoothly:

\`\`\`
m_t = β · m_{t−1} + (1 − β) · x_t
\`\`\`

- **Effective window** ≈ 1 / (1 − β): β = 0.9 averages roughly the last 10 values, β = 0.999 the last 1,000.
- **Bias correction**: starting from m₀ = 0 drags early values towards zero. Dividing by (1 − βᵗ) fixes it, which is exactly what Adam does.

**Where EMAs appear:**
- **Adam/AdamW**: m (β₁ = 0.9) is an EMA of gradients, v (β₂ = 0.999) an EMA of squared gradients.
- **EMA of weights**: keep a slowly moving copy of the parameters for evaluation; standard in diffusion models and self-supervised learning (the target network in BYOL, DINO).
- **BatchNorm running statistics** used at inference time.
- **Smoothing noisy loss curves** in your training dashboard.
`,
    },
    {
      title: 'Worked examples',
      body: `
**1. SVD of a rank-1 matrix.** A = [[2, 4], [1, 2]]. Row 2 is half of row 1, so the rank is 1 and only σ₁ is non-zero.

\`\`\`
‖A‖_F² = 4 + 16 + 1 + 4 = 25   →   σ₁ = 5
u₁ = [2, 1] / √5     v₁ = [1, 2] / √5
σ₁ u₁ v₁ᵀ = 5 × (1/5) × [[2, 4], [1, 2]] = A   ✓
\`\`\`

**2. LoRA storage.** A 4,096 × 4,096 projection has 16,777,216 weights. A rank-16 update stores 16 × (4,096 + 4,096) = 131,072, which is 0.78%.

**3. EMA with bias correction.** β = 0.9, m₀ = 0, and the signal is constantly 10.

\`\`\`
m₁ = 0.1 × 10           = 1.0
m₂ = 0.9 × 1.0 + 1.0    = 1.9
m₃ = 0.9 × 1.9 + 1.0    = 2.71
corrected: 2.71 / (1 − 0.9³) = 2.71 / 0.271 = 10   ✓
\`\`\`

**4. A VJP by hand.** y = relu(Wx) with x = [1, −1], W = [[1, 2], [3, 1]], and L = y₁ + y₂.

\`\`\`
Wx = [1 − 2, 3 − 1] = [−1, 2]     y = [0, 2]     g = ∂L/∂y = [1, 1]
through relu: g ⊙ relu′ = [1, 1] ⊙ [0, 1] = [0, 1]
∂L/∂x = Wᵀ [0, 1] = [3, 1]
∂L/∂W = [0, 1]ᵀ xᵀ = [[0, 0], [1, −1]]
\`\`\`
`,
    },
    {
      title: 'Cheat sheet',
      body: `
- **⊙** multiplies matching entries; **@** mixes features. d(a ⊙ b)/da is diagonal; d(Wx)/dx = W.
- **Jacobian** of f: ℝⁿ → ℝᵐ is m × n. Softmax: diag(p) − ppᵀ.
- **Backprop** = a chain of vector–Jacobian products from the scalar loss; ∂L/∂W = g xᵀ.
- **SVD**: A = UΣVᵀ = Σ σᵢ uᵢ vᵢᵀ. Rank = non-zero σ count. ‖A‖_F² = Σσᵢ².
- **Best rank-k** approximation: keep the top k singular values (Eckart–Young). Storage k(m + n + 1).
- **LoRA** = low-rank weight update B·A.
- **EMA**: m ← βm + (1 − β)x; window ≈ 1/(1 − β); bias-correct by 1/(1 − βᵗ).
`,
    },
  ],
  questions: [
    {
      q: 'What is the difference between a Hadamard product and a matrix product, and where is each used in neural networks?',
      level: 'Beginner',
      a: 'A matrix product (n × k)(k × m) computes dot products, so each output mixes many inputs: linear layers, attention scores QKᵀ, and the weighted sum of values. A Hadamard product multiplies matching entries of same-shaped (or broadcastable) tensors, scaling each feature independently: gates in LSTMs and SwiGLU, dropout and padding masks, Adam’s per-parameter step sizes, and the activation derivative in backprop.',
    },
    {
      q: 'Why does backprop never build the full Jacobian of each layer?',
      level: 'Intermediate',
      a: 'The loss is a scalar, so the product of Jacobians can be evaluated from the left as a chain of vector–Jacobian products: a row vector times a Jacobian is again a row vector. Each VJP has a cheap closed form (Wᵀg for a linear layer, g ⊙ σ′(x) for an activation) that costs about as much as the forward pass, while materialising Jacobians would cost memory proportional to inputs × outputs for every example. Reverse mode therefore gets all parameter gradients in one backward pass.',
    },
    {
      q: 'Explain the SVD and what the singular values tell you about a matrix.',
      level: 'Intermediate',
      a: 'Any matrix factorises as A = UΣVᵀ with orthogonal U and V and non-negative singular values on Σ’s diagonal, sorted in decreasing order: a rotation, an axis-aligned stretch, and another rotation. The number of non-zero singular values is the rank; their squares sum to the squared Frobenius norm, so each one measures how much of the matrix lives in that direction; the largest is the maximum stretch (spectral norm) and the ratio of largest to smallest is the condition number. A fast decay means the matrix is approximately low rank.',
    },
    {
      q: 'Why does LoRA work, and how does it relate to low-rank approximation?',
      level: 'Advanced',
      a: 'Empirically, the change a pre-trained model needs for a new task has low intrinsic rank, so the update ΔW can be represented as B·A with a small inner dimension r. Eckart–Young says the best rank-r approximation keeps the top r singular directions; LoRA does not compute an SVD, it simply restricts the update to rank r and learns B and A by gradient descent. This cuts trainable parameters and optimiser state by orders of magnitude, makes adapters tiny and swappable, and allows merging BA back into W for zero inference overhead.',
    },
    {
      q: 'What is an exponential moving average and why does Adam need bias correction?',
      level: 'Intermediate',
      a: 'An EMA updates m ← βm + (1 − β)x, weighting recent values more and averaging over roughly 1/(1 − β) steps. Because Adam initialises its moment estimates at zero, early estimates are biased towards zero (after t steps the weights on real data only sum to 1 − βᵗ). Dividing by 1 − βᵗ removes that bias, which matters most for β₂ = 0.999, where the uncorrected second moment would be tiny for hundreds of steps and the effective step size wildly too large.',
    },
  ],
  quiz: [
    {
      q: 'What is the Jacobian of an element-wise ReLU applied to x = [2, −1, 3]?',
      options: ['diag(1, 0, 1)', 'A 3 × 3 matrix of ones', 'The vector [2, 0, 3]', 'The identity matrix'],
      answer: 0,
      explain: 'Each output depends only on its own input, and relu′ is 1 for positive and 0 for negative inputs.',
    },
    {
      q: 'A 1,000 × 1,000 matrix is approximated with rank 10. How many numbers does the factorisation store, counting the singular values?',
      options: ['10,000', '20,010', '1,000,000', '100,000'],
      answer: 1,
      explain: 'k(m + n + 1) = 10 × 2,001 = 20,010, about 2% of the full matrix.',
    },
    {
      q: 'A matrix has singular values 10, 5, 0, 0. Its rank is:',
      options: ['4', '2', '15', '1'],
      answer: 1,
      explain: 'Rank equals the number of non-zero singular values.',
    },
    {
      q: 'With β = 0.99, an EMA averages over roughly the last:',
      options: ['10 values', '99 values', '100 values', '1,000 values'],
      answer: 2,
      explain: 'The effective window is 1 / (1 − β) = 100.',
    },
  ],
};
