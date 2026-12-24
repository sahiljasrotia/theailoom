import type { Topic } from '../types';

export const modernLlm: Topic = {
  slug: 'modern-llm-architecture',
  title: 'Inside Modern LLMs: GPT from Scratch to Llama, DeepSeek & Qwen',
  level: 'Expert',
  minutes: 30,
  summary:
    'Build a GPT in about 60 lines of PyTorch, count its parameters and FLOPs, then walk through what changed in today’s open models: pre-norm RMSNorm, RoPE, SwiGLU, grouped-query and multi-head latent attention, QK-norm, mixture of experts, and the batch-size vs sequence-length trade-offs of training them.',
  tags: ['GPT', 'decoder-only', 'RMSNorm', 'SwiGLU', 'RoPE', 'GQA', 'MLA', 'MoE', 'KV cache', 'Llama', 'DeepSeek', 'Qwen'],
  steps: [
    {
      title: 'Start here: the mental model',
      body: `
**In one sentence:** every major LLM is still the 2018 GPT recipe (token embeddings → a stack of identical transformer blocks → a projection back to the vocabulary), with a handful of well-understood upgrades that make it more stable, cheaper to run, and better at long context.

\`\`\`
tokens → embedding → [ block ] × L → final norm → unembedding → logits
block:  x = x + Attention(Norm(x))
        x = x + MLP(Norm(x))
\`\`\`

What separates GPT-2 (2019) from Llama, DeepSeek-V3 or Qwen3 is mostly *inside* those boxes: which norm, how positions are encoded, what the MLP looks like, how many key/value heads attention keeps, and whether the MLP is one network or a team of experts.

> This lesson assumes you know self-attention (the attention lesson) and PyTorch shapes (the tensors lesson).
`,
    },
    {
      title: 'A GPT in about 60 lines',
      body: `
\`\`\`
import torch, torch.nn as nn, torch.nn.functional as F

class Attention(nn.Module):
    def __init__(self, d, n_heads):
        super().__init__()
        self.h = n_heads
        self.qkv = nn.Linear(d, 3 * d, bias=False)
        self.proj = nn.Linear(d, d, bias=False)
    def forward(self, x):                       # x: (B, T, C)
        B, T, C = x.shape
        q, k, v = self.qkv(x).split(C, dim=-1)
        q, k, v = (t.view(B, T, self.h, C // self.h).transpose(1, 2)
                   for t in (q, k, v))          # (B, H, T, d)
        y = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        return self.proj(y.transpose(1, 2).contiguous().view(B, T, C))

class MLP(nn.Module):
    def __init__(self, d):
        super().__init__()
        self.up = nn.Linear(d, 4 * d, bias=False)
        self.down = nn.Linear(4 * d, d, bias=False)
    def forward(self, x):
        return self.down(F.gelu(self.up(x)))

class Block(nn.Module):
    def __init__(self, d, n_heads):
        super().__init__()
        self.n1, self.attn = nn.LayerNorm(d), Attention(d, n_heads)
        self.n2, self.mlp = nn.LayerNorm(d), MLP(d)
    def forward(self, x):
        x = x + self.attn(self.n1(x))           # pre-norm + residual
        return x + self.mlp(self.n2(x))

class GPT(nn.Module):
    def __init__(self, vocab, d=768, n_layers=12, n_heads=12, ctx=1024):
        super().__init__()
        self.tok = nn.Embedding(vocab, d)
        self.pos = nn.Embedding(ctx, d)         # learned positions (GPT-2)
        self.blocks = nn.ModuleList(Block(d, n_heads) for _ in range(n_layers))
        self.norm = nn.LayerNorm(d)
        self.head = nn.Linear(d, vocab, bias=False)
        self.head.weight = self.tok.weight      # weight tying
    def forward(self, idx, targets=None):       # idx: (B, T) token ids
        T = idx.shape[1]
        x = self.tok(idx) + self.pos(torch.arange(T, device=idx.device))
        for b in self.blocks:
            x = b(x)
        logits = self.head(self.norm(x))        # (B, T, vocab)
        if targets is None:
            return logits
        return logits, F.cross_entropy(logits.flatten(0, 1), targets.flatten())
\`\`\`

Training is the five-line loop from the tensors lesson, with \`targets\` = the input shifted left by one token. Generation repeatedly takes the logits of the last position, samples a token, and appends it with \`torch.cat\`.
`,
    },
    {
      title: 'Counting parameters and compute',
      body: `
With model width d, L layers and vocabulary V (ignoring small norm weights and biases):

\`\`\`
attention per layer: Wq, Wk, Wv, Wo        = 4d²
MLP per layer (4× expansion): up + down     = 8d²
per layer                                   ≈ 12d²
total ≈ 12·L·d² + V·d   (embeddings, shared with the head when tied)
\`\`\`

**Check on GPT-2 small:** d = 768, L = 12, V = 50,257.
12 × 12 × 768² ≈ 85 M in the blocks, 50,257 × 768 ≈ 38.6 M in the embedding, plus 0.8 M learned positions ≈ **124 M**. ✓

**Compute:** training costs about **6 FLOPs per parameter per token** (2 forward, 4 backward); generating costs about 2 per parameter per token. A 7 B model trained on 2 T tokens needs ≈ 6 × 7×10⁹ × 2×10¹² ≈ 8.4×10²² FLOPs.

**Attention adds** about 2·L·T·d FLOPs per token in the forward pass for the score and value products, which grows with context length T and starts to matter once T is comparable to d.
`,
    },
    {
      title: 'What changed after GPT-2',
      body: `
| Component | GPT-2 (2019) | Typical 2024–2026 open model |
|---|---|---|
| Norm | LayerNorm, pre-norm | **RMSNorm**, pre-norm (some add a norm after each sublayer too) |
| Positions | learned absolute embeddings | **RoPE** rotary embeddings on q and k |
| MLP | GELU, 4d hidden | **SwiGLU**, ≈ 8/3·d hidden, three matrices |
| Attention heads | multi-head (MHA) | **grouped-query (GQA)** or **multi-head latent (MLA)** |
| Biases | everywhere | mostly **removed** |
| Attention logits | plain | **QK-norm** in some (e.g. Qwen3, OLMo 2) for stability |
| MLP capacity | dense | dense or **mixture of experts** |
| Context | 1,024 | 32 k–1 M, via RoPE scaling and long-context training |

None of these change the big picture; each fixes a specific problem: training stability (RMSNorm, QK-norm), length generalisation (RoPE), quality per FLOP (SwiGLU), inference memory (GQA, MLA), and parameters per FLOP (MoE).
`,
    },
    {
      title: 'RMSNorm, SwiGLU and RoPE in code',
      body: `
\`\`\`
class RMSNorm(nn.Module):           # LayerNorm without mean-centring or bias
    def __init__(self, d, eps=1e-6):
        super().__init__()
        self.eps, self.g = eps, nn.Parameter(torch.ones(d))
    def forward(self, x):
        return x * torch.rsqrt(x.pow(2).mean(-1, keepdim=True) + self.eps) * self.g

class SwiGLU(nn.Module):            # gated MLP
    def __init__(self, d, hidden):
        super().__init__()
        self.w1 = nn.Linear(d, hidden, bias=False)   # gate
        self.w3 = nn.Linear(d, hidden, bias=False)   # value
        self.w2 = nn.Linear(hidden, d, bias=False)   # down
    def forward(self, x):
        return self.w2(F.silu(self.w1(x)) * self.w3(x))  # Hadamard gate
\`\`\`

**Why 8/3·d?** SwiGLU has three matrices instead of two. To keep the same parameter count as a 4d GELU MLP (8d²), set 3·d·h = 8d², so h = 8d/3. Llama 2 7B: d = 4,096 → 8/3 × 4,096 ≈ 10,923, rounded up to a multiple of 256 = **11,008**.

**RoPE** rotates each pair of dimensions of q and k by an angle proportional to the token position, at a different frequency per pair. The dot product q·k then depends only on the **relative** distance between tokens. Changing the rotation base or interpolating positions (NTK scaling, YaRN) is how context windows get extended after pre-training.
`,
    },
    {
      title: 'Attention for cheap inference: GQA, MLA and the KV cache',
      body: `
During generation each layer caches the keys and values of all previous tokens:

\`\`\`
KV cache bytes = 2 (K and V) × layers × kv_heads × head_dim × tokens × bytes per value
\`\`\`

**Llama 2 7B** (32 layers, 32 heads of 128, fp16) with standard multi-head attention:
2 × 32 × 32 × 128 × 2 B = **0.5 MB per token**, so a single 4,096-token sequence needs 2 GB of cache, and a batch of 16 needs 32 GB, more than the weights.

**Fixes:**
- **Multi-query attention (MQA)**: all query heads share one K/V head. Smallest cache, some quality loss.
- **Grouped-query attention (GQA)**: query heads share K/V in groups. Llama 2 70B and Llama 3 use 8 KV heads; with 8 instead of 32 the 7B-sized cache above would shrink 4×.
- **Multi-head latent attention (MLA)** (DeepSeek-V2/V3): compress each token’s keys and values into one small latent vector, cache only that, and up-project it when needed. The cache becomes several times smaller than GQA’s while keeping MHA-level quality. A small separate key part carries RoPE, because rotation does not commute with the compression.
- **Sliding-window / local attention** in some layers (Mistral, Gemma) caps the cache for those layers at the window size.
`,
    },
    {
      title: 'Mixture of experts',
      body: `
An MoE layer replaces the single MLP with many **expert** MLPs and a **router**:

\`\`\`
scores = softmax(router(x))          # one score per expert
top-k experts per token: y = Σ gate_i × expert_i(x)
\`\`\`

Each token only runs k experts, so **total parameters** (knowledge capacity) grow much faster than **active parameters** (compute per token).

| Model | Total params | Active per token | Experts |
|---|---|---|---|
| Mixtral 8×7B | ≈ 47 B | ≈ 13 B | 8, top-2 |
| DeepSeek-V3 | 671 B | 37 B | 256 routed + 1 shared, top-8 |
| Qwen3-235B-A22B | 235 B | 22 B | 128, top-8 |

**The hard parts:**
- **Load balancing**: without help the router sends most tokens to a few experts. Classic fix: an auxiliary loss that rewards even usage. DeepSeek-V3 instead adjusts a per-expert bias added to the routing scores (an "auxiliary-loss-free" scheme).
- **Shared experts** that every token uses hold common knowledge, letting routed experts specialise.
- **Serving**: all experts must sit in memory even though few run per token, and experts are spread across GPUs (expert parallelism), so MoE models are cheap in FLOPs but heavy in memory and communication.

DeepSeek-V3 also trains with **multi-token prediction** (an extra head predicts a further token ahead), which densifies the training signal and can be used for speculative decoding.
`,
    },
    {
      title: 'Training dynamics: batch size vs sequence length',
      body: `
The unit of an LLM training step is **tokens**: tokens per step = batch size × sequence length (× gradient-accumulation steps × data-parallel GPUs). Large runs use millions of tokens per step.

**Trade-offs at a fixed token budget per step:**
- **Longer sequences** teach long-range dependencies, but attention cost per token grows with T and each step sees fewer independent documents.
- **Bigger batches** give smoother gradients and better hardware utilisation, but beyond the **critical batch size** extra batch stops speeding up training: you just spend more compute for the same progress.
- When the batch grows, the learning rate usually has to grow too (roughly with the square root of the batch for Adam-style optimisers), and warm-up matters more.

**Common recipe:** pre-train most tokens at a moderate context (4 k–8 k), then a shorter **long-context phase** with a larger RoPE base and long documents to extend to 32 k–128 k+. Memory per step is controlled with gradient accumulation, activation checkpointing, FlashAttention and mixed precision (bf16).
`,
    },
    {
      title: 'Worked example: size a small model',
      body: `
A small model with d = 512, L = 8, 8 heads of 64, V = 32,000, tied embeddings, GELU MLP:

\`\`\`
blocks:     12 × 8 × 512²     = 25.2 M
embeddings: 32,000 × 512      = 16.4 M
total                         ≈ 41.6 M parameters
\`\`\`

**Training compute** for 1 B tokens: 6 × 41.6 M × 10⁹ ≈ 2.5×10¹⁷ FLOPs. A GPU sustaining 100 TFLOP/s (10¹⁴ per second) finishes in about 2,500 seconds, roughly 40 minutes.

**KV cache** at 2,048 tokens in fp16 with full multi-head attention:
2 × 8 layers × 8 heads × 64 × 2,048 × 2 B ≈ 33.6 MB per sequence. With GQA using 2 KV heads it would be 8.4 MB.

Notice that for small models the embedding table is a large share of the parameters; for a 70 B model it is only a few percent, even with a 128 k vocabulary.
`,
    },
    {
      title: 'Cheat sheet',
      body: `
- Decoder-only LLM = embed → L × (x + Attn(Norm x), x + MLP(Norm x)) → norm → logits.
- **Params** ≈ 12·L·d² + V·d. **Training FLOPs** ≈ 6 × params × tokens.
- Modern stack: **RMSNorm** pre-norm, **RoPE**, **SwiGLU** (h ≈ 8/3·d), no biases, sometimes **QK-norm**.
- **KV cache** = 2 × L × kv_heads × head_dim × T × bytes. **GQA**/MQA share K/V heads; **MLA** caches a compressed latent.
- **MoE**: router picks top-k experts; total ≫ active params; needs load balancing; memory-heavy to serve.
- Tokens per step = batch × seq len; beyond the critical batch size, more batch wastes compute. Extend context in a late long-context phase.
`,
    },
  ],
  questions: [
    {
      q: 'Estimate the parameter count of a decoder-only transformer from its width, depth and vocabulary.',
      level: 'Intermediate',
      a: 'Each block has about 4d² attention parameters (Q, K, V and output projections) and 8d² MLP parameters for a 4× expansion, so about 12d² per layer and 12·L·d² for the stack, plus V·d for the token embedding (shared with the output layer if tied). GPT-2 small with d = 768, L = 12 and V = 50,257 gives about 85 M + 38.6 M ≈ 124 M. SwiGLU keeps the MLP near 8d² by using a hidden size of about 8d/3, and GQA shrinks the K and V projections.',
    },
    {
      q: 'What are RMSNorm and SwiGLU, and why did models adopt them?',
      level: 'Advanced',
      a: 'RMSNorm rescales each vector by its root-mean-square and a learned gain, dropping LayerNorm’s mean subtraction and bias; it is cheaper and works as well, which matters when norms run twice per layer. SwiGLU replaces the GELU MLP with a gated one, W₂(silu(W₁x) ⊙ W₃x): the element-wise gate lets the network modulate features multiplicatively and consistently gave better quality at equal parameters (hidden size reduced to about 8/3·d to compensate for the third matrix).',
    },
    {
      q: 'Why is the KV cache a bottleneck, and how do GQA and MLA address it?',
      level: 'Advanced',
      a: 'During generation each layer stores keys and values for every previous token, so memory grows with layers × KV heads × head size × context × batch; for long contexts and big batches it can exceed the weights and limits throughput, since decoding is memory-bandwidth bound. GQA lets groups of query heads share one K/V head (for example 64 query heads and 8 KV heads), cutting the cache by the group factor with little quality loss. MLA, used by DeepSeek, caches a low-rank latent vector per token and reconstructs K and V from it, shrinking the cache further while keeping multi-head quality.',
    },
    {
      q: 'Explain mixture of experts: benefits, costs and the load-balancing problem.',
      level: 'Expert',
      a: 'An MoE layer has many expert MLPs and a router that sends each token to its top-k experts, so the model holds far more parameters than it uses per token: DeepSeek-V3 has 671 B total and 37 B active. This buys capacity and quality per training FLOP. Costs: all experts must be stored and often spread across GPUs, routing needs all-to-all communication, and training can be unstable. Routers tend to collapse onto a few experts, wasting the rest, so training adds an auxiliary balancing loss or, as in DeepSeek-V3, adaptive per-expert biases; shared experts handle common knowledge so routed experts can specialise.',
    },
    {
      q: 'How do you trade off batch size and sequence length when training an LLM?',
      level: 'Expert',
      a: 'Training progress is driven by tokens per step = batch × sequence length. Longer sequences are needed to learn long-range structure but cost more attention compute per token and give fewer independent documents per step; larger batches lower gradient noise and use hardware better, but beyond the critical batch size they stop reducing the number of steps needed, wasting compute. Practitioners pick a token batch near the critical size, scale the learning rate and warm-up with it, train mostly at a moderate context, and extend context late with long documents and RoPE scaling. Memory limits are handled with gradient accumulation, activation checkpointing and FlashAttention.',
    },
  ],
  quiz: [
    {
      q: 'Approximately how many parameters are in the transformer blocks of a model with d = 1,024 and L = 24?',
      options: ['≈ 25 M', '≈ 302 M', '≈ 1.2 B', '≈ 75 M'],
      answer: 1,
      explain: '12 × 24 × 1,024² ≈ 302 M (GPT-2 medium is about 350 M including embeddings).',
    },
    {
      q: 'A model has 32 query heads and 8 key/value heads. Compared with standard multi-head attention, its KV cache is:',
      options: ['The same', '4× smaller', '8× smaller', '32× smaller'],
      answer: 1,
      explain: 'The cache scales with the number of KV heads: 8 instead of 32.',
    },
    {
      q: 'In a mixture-of-experts model, "active parameters" refers to:',
      options: ['All parameters stored in memory', 'Parameters used to process each token', 'Only the router weights', 'The embedding table'],
      answer: 1,
      explain: 'Each token runs only its top-k experts plus shared layers; that subset is the active count.',
    },
    {
      q: 'Why do SwiGLU MLPs use a hidden size of about 8/3·d instead of 4d?',
      options: ['To fit GPU tiles', 'To keep the parameter count equal to a 4d two-matrix MLP', 'Because silu needs it', 'To make the model deeper'],
      answer: 1,
      explain: 'Three matrices of d × h equal 8d² when h = 8d/3.',
    },
  ],
};
