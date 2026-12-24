import type { Topic } from '../types';

export const tensors: Topic = {
  slug: 'tensors-pytorch',
  title: 'Tensors, Shapes & PyTorch Essentials',
  level: 'Beginner',
  minutes: 25,
  summary:
    'The practical layer under every model: tensors, dtypes and devices, matrix multiplication shapes, broadcasting rules, reshape/view/permute, cat vs stack, autograd, and a complete PyTorch training loop, plus how to debug the shape errors everyone hits.',
  tags: ['tensor', 'PyTorch', 'broadcasting', 'reshape', 'matmul', 'autograd', 'training loop', 'dtype'],
  playground: 'shapes',
  playgroundName: 'Tensor shape lab',
  steps: [
    {
      title: 'Start here: the mental model',
      body: `
**In one sentence:** a tensor is an n-dimensional array of numbers with a **shape**, a **dtype** and a **device**, and deep learning code is mostly a story told in shapes.

Read shapes like sentences:
| Shape | Meaning |
|---|---|
| (B, 784) | a batch of B flattened 28 × 28 images |
| (B, 3, 224, 224) | B colour images: channels, height, width |
| (B, T, C) | B sequences of T tokens, each a C-dimensional vector |
| (B, H, T, T) | attention scores: per example, per head, query × key |

Most bugs in model code are shape bugs, and the nastiest ones do not crash: broadcasting quietly produces the wrong shape and the loss still goes down a little. Learning the rules on this page removes a whole class of debugging pain.

> The playground is a shape calculator: type two shapes, pick an operation, and see the result or the exact reason it fails.
`,
    },
    {
      title: 'Creating tensors, dtypes and devices',
      body: `
\`\`\`
import torch
x = torch.tensor([[1., 2.], [3., 4.]])  # from data, shape (2, 2)
torch.zeros(3, 4); torch.ones(2, 5)    # constant fills
torch.randn(64, 128)                   # standard normal (weight init, noise)
torch.rand(10)                         # uniform [0, 1)
torch.arange(0, 10, 2)                 # tensor([0, 2, 4, 6, 8])
torch.linspace(0, 1, 5)                # 5 evenly spaced points
torch.eye(3)                           # identity matrix
x.shape, x.dtype, x.device, x.numel()
\`\`\`

**dtypes that matter:**
| dtype | Bytes | Use |
|---|---|---|
| float32 | 4 | default for weights and maths |
| bfloat16 / float16 | 2 | mixed-precision training and inference |
| int64 (long) | 8 | token ids, class labels, indices |
| bool | 1 | masks |
| int8 / 4-bit | 1 / 0.5 | quantised inference |

**Memory** = numel × bytes per element. A (32, 1024, 4096) float32 activation is 32 × 1,024 × 4,096 × 4 B ≈ 537 MB.

**Devices:** \`x.to("cuda")\` or \`x.to("mps")\`. Every tensor in an operation must live on the same device, and the classic error "expected all tensors to be on the same device" means you forgot to move the model or the batch.
`,
    },
    {
      title: 'Matrix multiplication shapes',
      body: `
The rule for \`A @ B\`: the **last dim of A** must equal the **second-to-last dim of B**; those dims disappear.

\`\`\`
(n, k) @ (k, m)          → (n, m)
(B, n, k) @ (B, k, m)    → (B, n, m)       batched
(B, n, k) @ (k, m)       → (B, n, m)       batch dims broadcast
(10, 1, n, k) @ (5, k, m) → (10, 5, n, m)
\`\`\`

**Patterns you will write constantly:**
- **Linear layer**: \`x @ W.T + b\` with x (B, in), W (out, in) → (B, out). That is exactly what \`nn.Linear\` does.
- **Attention scores**: q (B, H, T, d) @ k.transpose(-2, -1) (B, H, d, T) → (B, H, T, T).
- **Weighted values**: scores (B, H, T, T) @ v (B, H, T, d) → (B, H, T, d).

1-D tensors are special: a vector on the left is treated as a row, on the right as a column, and that dim is removed from the result.

> **einsum** names every dim and is the clearest way to write tricky products: \`torch.einsum("bhtd,bhsd->bhts", q, k)\`.
`,
    },
    {
      title: 'Broadcasting rules',
      body: `
Element-wise ops (+, −, ×, /, comparisons) work on different shapes by **broadcasting**:

1. Align the shapes on the **right**.
2. For each position, the sizes must be **equal**, or one of them must be **1**, or **missing**.
3. Size-1 and missing dims are stretched (virtually, no copy) to match.

\`\`\`
(32, 10) + (10,)        → (32, 10)    add a bias to every row
(8, 1, 6, 1) * (7, 1, 5) → (8, 7, 6, 5)
(3, 4) + (4, 3)          → error: 4 vs 3 at the last dim
\`\`\`

**The silent bug everybody writes once:**
\`\`\`
pred   = model(x)   # shape (32, 1)
target = y          # shape (32,)
loss = ((pred - target) ** 2).mean()   # pred - target is (32, 32)!
\`\`\`
(32, 1) and (32,) broadcast to a 32 × 32 matrix: every prediction is compared with every target. Nothing crashes; the model just trains badly. Fix: \`pred.squeeze(-1)\` or \`target.unsqueeze(-1)\`, and assert shapes.
`,
    },
    {
      title: 'Reshaping: view, reshape, permute, squeeze',
      body: `
| Op | What it does | Notes |
|---|---|---|
| \`x.view(a, b)\` | new shape, same data | needs contiguous memory; same numel |
| \`x.reshape(a, b)\` | like view, copies if needed | safe default |
| \`x.flatten(1)\` | merge all dims from 1 on | (B, C, H, W) → (B, C·H·W) |
| \`x.transpose(i, j)\` | swap two dims | result is usually non-contiguous |
| \`x.permute(0, 2, 1)\` | reorder all dims | e.g. (B, T, C) → (B, C, T) |
| \`x.unsqueeze(d)\` | insert a size-1 dim | (B,) → (B, 1) |
| \`x.squeeze(d)\` | remove a size-1 dim | (B, 1) → (B,) |

One -1 is allowed in view/reshape and is inferred: \`x.view(B, -1)\`.

**Splitting attention heads**, the most common reshape in LLM code:
\`\`\`
x: (B, T, C)  with C = H × d
q = x.view(B, T, H, d).transpose(1, 2)   # (B, H, T, d)
...attention...
out = out.transpose(1, 2).contiguous().view(B, T, C)
\`\`\`

**Trap:** \`view\` and \`reshape\` never move data around, they reinterpret it. Turning (B, T, C) into (B, C, T) with reshape gives the right shape and scrambled values; you need \`transpose\` or \`permute\`.
`,
    },
    {
      title: 'Indexing, cat and stack',
      body: `
\`\`\`
x[0]          # first item of the batch
x[:, -1]      # last time step of every sequence: (B, T, C) → (B, C)
x[..., :64]   # first 64 features, any number of leading dims
x[mask]       # boolean mask → 1-D tensor of selected values
logits.argmax(dim=-1)  # predicted class per row
\`\`\`

**cat vs stack:**
| | Input shapes | Result |
|---|---|---|
| \`torch.cat([a, b], dim=0)\` | (3, 4), (5, 4): equal except on dim | (8, 4): joins along an **existing** dim |
| \`torch.stack([a, b], dim=0)\` | (3, 4), (3, 4): identical | (2, 3, 4): creates a **new** dim |

Use \`cat\` to grow a sequence (appending generated tokens, concatenating features); use \`stack\` to build a batch from same-shaped examples.

**Reductions** take a \`dim\` and remove it unless \`keepdim=True\`: \`x.mean(dim=-1, keepdim=True)\` keeps (B, T, 1), which then broadcasts back against (B, T, C). Normalisation layers rely on exactly this.
`,
    },
    {
      title: 'Autograd and the training loop',
      body: `
Tensors with \`requires_grad=True\` record every operation; \`loss.backward()\` walks that graph backwards and fills \`.grad\` on every parameter.

\`\`\`
import torch, torch.nn as nn, torch.nn.functional as F

class MLP(nn.Module):
    def __init__(self, d_in, d_hidden, n_classes):
        super().__init__()
        self.fc1 = nn.Linear(d_in, d_hidden)
        self.fc2 = nn.Linear(d_hidden, n_classes)
    def forward(self, x):                 # x: (B, d_in)
        return self.fc2(F.relu(self.fc1(x)))  # (B, n_classes)

model = MLP(784, 256, 10).to(device)
opt = torch.optim.AdamW(model.parameters(), lr=3e-4)

for epoch in range(10):
    model.train()
    for x, y in train_loader:             # y: (B,) int64 labels
        x, y = x.to(device), y.to(device)
        logits = model(x)
        loss = F.cross_entropy(logits, y) # takes raw logits
        opt.zero_grad()                   # grads accumulate otherwise
        loss.backward()
        opt.step()

    model.eval()
    with torch.no_grad():                 # no graph, less memory
        acc = sum((model(x.to(device)).argmax(-1) == y.to(device)).sum().item()
                  for x, y in val_loader) / len(val_loader.dataset)
\`\`\`

The five lines inside the loop (forward, loss, zero_grad, backward, step) are the same for a 1 k-parameter MLP and a 70 B-parameter LLM.
`,
    },
    {
      title: 'Debugging shape and training bugs',
      body: `
**Habits that save hours:**
- Write the shape next to every line as a comment: \`# (B, H, T, d)\`.
- \`assert x.shape == (B, T, C), x.shape\` at module boundaries.
- Before a real run, **overfit one small batch**: loss should go to nearly zero. If it does not, the bug is in the model or loss, not the data.
- Use \`einsum\` when a product has more than three dims.

**Common errors and what they mean:**
| Message | Usual cause |
|---|---|
| mat1 and mat2 shapes cannot be multiplied (32x512 and 256x10) | wrong in_features in a Linear, or forgot to flatten |
| The size of tensor a (4) must match the size of tensor b (3) at non-singleton dimension 1 | broadcasting mismatch |
| view size is not compatible with input tensor's size and stride | used view after transpose: call \`.contiguous()\` or use reshape |
| expected scalar type Long but found Float | class labels must be int64 for cross_entropy |
| Trying to backward through the graph a second time | reused a graph across steps; usually a tensor kept from the previous iteration |

**Silent bugs** (no error): (B, 1) vs (B,) broadcasting, applying softmax before \`cross_entropy\` (it already includes log-softmax), forgetting \`model.eval()\` (dropout stays on), and forgetting \`zero_grad()\` (gradients add up across steps).
`,
    },
    {
      title: 'Cheat sheet',
      body: `
- Tensor = data + **shape** + **dtype** + **device**. Memory = numel × bytes.
- **Matmul**: (…, n, k) @ (…, k, m) → (…, n, m); leading dims broadcast.
- **Broadcasting**: align right; dims equal, 1, or missing.
- (B, 1) − (B,) → (B, B): the classic silent bug.
- **view/reshape** reinterpret; **transpose/permute** reorder. Heads: view(B, T, H, d).transpose(1, 2).
- **cat** joins an existing dim; **stack** adds a new one.
- Loop: forward → loss → zero_grad → backward → step; \`eval()\` + \`no_grad()\` for evaluation.
- Overfit one batch before trusting a training run.
`,
    },
  ],
  questions: [
    {
      q: 'Explain PyTorch broadcasting rules with an example of a bug they can cause.',
      level: 'Beginner',
      a: 'Shapes are aligned from the right; at each position the sizes must be equal, or one must be 1 or absent, and size-1 or missing dims are virtually expanded. (32, 10) + (10,) adds a bias to every row. The classic bug is subtracting a (32,) target from a (32, 1) prediction: they broadcast to (32, 32), so every prediction is compared with every target, the loss is wrong, and nothing crashes. Squeeze or unsqueeze explicitly and assert shapes.',
    },
    {
      q: 'What is the difference between view, reshape, transpose and permute?',
      level: 'Intermediate',
      a: 'view returns a tensor with a new shape over the same memory and requires that layout to be compatible (contiguous for most changes); reshape does the same but copies when it has to. Neither changes the order of elements in memory. transpose swaps two dimensions and permute reorders all of them by changing strides, which usually makes the tensor non-contiguous, so a following view needs .contiguous(). Using reshape to turn (B, T, C) into (B, C, T) gives the right shape with scrambled data; that requires transpose or permute.',
    },
    {
      q: 'Walk through the shapes in multi-head self-attention.',
      level: 'Intermediate',
      a: 'Input x is (B, T, C). Linear projections give q, k, v each (B, T, C). Split heads with view(B, T, H, d) and transpose(1, 2) to get (B, H, T, d) where C = H × d. Scores q @ k.transpose(-2, -1) are (B, H, T, T), scaled by 1/√d, masked and softmaxed over the last dim. Multiplying by v gives (B, H, T, d); transpose back to (B, T, H, d), make contiguous, view as (B, T, C), and apply the output projection.',
    },
    {
      q: 'Why do we call optimizer.zero_grad(), model.eval() and torch.no_grad()?',
      level: 'Beginner',
      a: 'zero_grad clears .grad, because backward accumulates gradients into it (useful for gradient accumulation, a bug otherwise). model.eval() switches layers such as dropout and batch norm to inference behaviour; without it evaluation is noisy and wrong. torch.no_grad() stops autograd from recording the graph, saving memory and time during evaluation and inference. They solve three different problems, so evaluation code normally uses both eval() and no_grad().',
    },
  ],
  quiz: [
    {
      q: 'What is the shape of (8, 1, 6, 1) + (7, 1, 5)?',
      options: ['(8, 7, 6, 5)', 'Error', '(8, 1, 6, 5)', '(7, 8, 6, 5)'],
      answer: 0,
      explain: 'Aligned on the right: 1 vs 5 → 5, 6 vs 1 → 6, 1 vs 7 → 7, 8 vs missing → 8.',
    },
    {
      q: 'q has shape (2, 8, 128, 64). What is the shape of q @ q.transpose(-2, -1)?',
      options: ['(2, 8, 64, 64)', '(2, 8, 128, 128)', '(2, 8, 128, 64)', 'Error'],
      answer: 1,
      explain: '(…, 128, 64) @ (…, 64, 128) → (…, 128, 128): one score per query–key pair.',
    },
    {
      q: 'torch.stack of three tensors of shape (4, 5) along dim 0 gives:',
      options: ['(12, 5)', '(4, 15)', '(3, 4, 5)', '(4, 5, 3)'],
      answer: 2,
      explain: 'stack creates a new dimension of size 3; cat along dim 0 would give (12, 5).',
    },
    {
      q: 'How much memory does a float16 tensor of shape (1000, 1000) use?',
      options: ['1 MB', '2 MB', '4 MB', '8 MB'],
      answer: 1,
      explain: '1,000,000 elements × 2 bytes = 2 MB.',
    },
  ],
};
