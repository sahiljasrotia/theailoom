import type { Module } from './types';
import { rlForLlms } from './extra/rlForLlms';
import { mlops } from './extra/mlops';
import { research } from './extra/research';

export const advanced: Module = {
  id: 'advanced',
  title: 'Advanced & Production',
  emoji: '🚀',
  color: '#ef4444',
  blurb: 'Generative image models, reinforcement learning, serving models fast and cheaply, and keeping AI safe and understandable.',
  topics: [
    {
      slug: 'generative-models',
      title: 'Generative Models: VAEs, GANs & Diffusion',
      level: 'Advanced',
      minutes: 20,
      summary: 'How machines generate images and audio: autoencoders and VAEs, GANs and their training dynamics, and diffusion models (denoising, guidance, latent diffusion) that power modern image and video generation.',
      tags: ['generative', 'VAE', 'GAN', 'diffusion', 'latent diffusion', 'classifier-free guidance', 'flow matching'],
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** a generative model learns the *distribution* of its training data well enough to draw brand-new samples from it.

**Analogies for the three families:**
- **VAE**: a compression artist. Squeeze an image into a few numbers, learn to rebuild it, and make the space of codes smooth enough that random codes also decode into plausible images.
- **GAN**: a forger vs a detective. The forger (generator) improves until the detective (discriminator) cannot tell fakes from real.
- **Diffusion**: a sculptor working in reverse. Training teaches the model how to remove a little noise; generation starts from pure static and removes noise step by step until an image emerges.

LLMs are generative models too, *autoregressive* ones: they generate one token at a time.
`,
        },
        {
          title: 'Autoencoders and VAEs',
          body: `
An **autoencoder** has an encoder (image → small latent code z) and a decoder (z → image), trained to reconstruct its input. Useful for compression, denoising and anomaly detection (bad reconstruction = unusual input). But its latent space has gaps: random z values decode to garbage.

A **variational autoencoder (VAE)** makes the encoder output a *distribution* (mean and variance) and samples z from it. The loss has two parts:

\`\`\`
loss = reconstruction error + KL( q(z|x) ‖ N(0, I) )
\`\`\`

The KL term pulls codes towards a standard normal, making the latent space smooth and continuous, so you can sample z ~ N(0, I) and decode, or interpolate between two images.

Weakness: outputs tend to be **blurry** (averaging over possibilities). Strength: stable training, meaningful latents. VAEs live on inside **latent diffusion** as the image compressor.
`,
        },
        {
          title: 'GANs',
          body: `
Two networks play a minimax game:
- **Generator G**: noise z → fake image.
- **Discriminator D**: image → probability it is real.

D is trained to tell real from fake; G is trained to fool D. At equilibrium, G's samples are indistinguishable from real data.

**Strengths:** very sharp images, fast single-pass generation (StyleGAN faces, 2018–2020).
**Problems:**
- **Mode collapse**: G finds a few outputs that fool D and produces only those, losing diversity.
- **Unstable training**: two networks chasing each other can oscillate or diverge; needs careful architecture and regularisation (Wasserstein loss, gradient penalties, spectral norm).
- Hard to evaluate (FID score is the common metric).

GANs remain useful for super-resolution and as discriminator-style losses inside other systems, but diffusion took over general image generation.
`,
        },
        {
          title: 'Diffusion models',
          body: `
**Forward process (fixed, no learning):** gradually add Gaussian noise to an image over T steps (for example 1,000) until it is pure noise.

**Reverse process (learned):** a network (a U-Net or a transformer, the **DiT**) is trained to predict the **noise** that was added to a noisy image at step t:

\`\`\`
training: pick an image x₀, a random t, noise ε
          x_t = √ᾱ_t · x₀ + √(1−ᾱ_t) · ε          # noisy version
          loss = ‖ ε − ε_θ(x_t, t, condition) ‖²   # predict the noise
\`\`\`

**Generation:** start from pure noise x_T and repeatedly subtract the predicted noise. Better samplers (DDIM, DPM-Solver) need only 20–50 steps; **distilled** models (consistency models, turbo variants) need 1–4.

**Why diffusion won:** stable training (a simple regression loss), excellent diversity (no mode collapse), and high quality. The cost is slower sampling than GANs.

**Flow matching / rectified flow** learn a direct velocity field from noise to data along straighter paths: similar idea, fewer steps. Used in several recent image models.
`,
        },
        {
          title: 'Conditioning, guidance and latent diffusion',
          body: `
**Text-to-image:** the denoiser is conditioned on a text embedding (from CLIP or a T5-style encoder) via **cross-attention**: image features attend to prompt tokens.

**Classifier-free guidance (CFG):** train the model with the prompt sometimes dropped. At sampling time, compute both conditional and unconditional noise predictions and extrapolate:

\`\`\`
ε = ε_uncond + w · (ε_cond − ε_uncond)     # w ≈ 3–8
\`\`\`

Higher w = follows the prompt more closely, at some loss of diversity and realism (oversaturated images at very high w).

**Latent diffusion (Stable Diffusion):** run diffusion in the small latent space of a VAE (for example 64×64×4 instead of 512×512×3, ~48× fewer values), then decode. This made high-resolution generation affordable.

**Control and editing:** ControlNet (condition on edges, depth, pose), inpainting, image-to-image, LoRA fine-tunes for styles or subjects. **Video** models extend diffusion transformers over space and time.
`,
        },
        {
          title: 'Comparing the families',
          body: `
| | VAE | GAN | Diffusion | Autoregressive (LLM-style) |
|---|---|---|---|---|
| Training stability | ✅ stable | ❌ tricky | ✅ stable | ✅ stable |
| Sample quality | Blurry | Sharp | Excellent | Excellent |
| Diversity | Good | Mode collapse risk | Excellent | Excellent |
| Sampling speed | Fast | Fast (1 pass) | Slower (many steps) | Slow (token by token) |
| Likelihood | Lower bound | None | Lower bound | Exact |
| Main use today | Latent compressor | Super-res, niche | Images, video, audio | Text, code, also images/audio tokens |

**Responsible use:** watermarking and provenance (C2PA), deepfake risks, copyright questions about training data, and bias in generated depictions.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Generative = learn p(data), sample new data.
- **VAE**: encoder → distribution → decoder; recon + KL loss; smooth latent, blurry outputs.
- **GAN**: generator vs discriminator; sharp but unstable, mode collapse.
- **Diffusion**: learn to predict the noise; generate by iterative denoising; stable, diverse, high quality.
- **CFG** trades diversity for prompt adherence; **latent diffusion** = diffusion in VAE latent space.
- Flow matching and distillation cut sampling steps.
`,
        },
      ],
      questions: [
        {
          q: 'Explain how a diffusion model generates an image.',
          level: 'Intermediate',
          a: 'During training, real images are corrupted with Gaussian noise at random levels and a network learns to predict that noise given the noisy image, the noise level and the conditioning (for example text). To generate, start from pure random noise and repeatedly use the network to estimate and remove noise over a series of steps, gradually turning static into a coherent image that matches the conditioning.',
        },
        {
          q: 'What is mode collapse in GANs?',
          level: 'Intermediate',
          a: 'The generator learns to produce only a small set of outputs that reliably fool the discriminator, ignoring much of the data distribution, so samples lack diversity (for example one face repeated with small variations). It arises from the adversarial min-max dynamics; mitigations include Wasserstein losses, minibatch discrimination, unrolled GANs and regularisation.',
        },
        {
          q: 'What does classifier-free guidance do and what is the trade-off?',
          level: 'Advanced',
          a: 'The model is trained both with and without conditioning. At sampling time it extrapolates from the unconditional noise prediction towards the conditional one with guidance scale w: ε = ε_u + w(ε_c − ε_u). Larger w makes outputs adhere more strongly to the prompt but reduces diversity and can produce oversaturated, unnatural images.',
        },
        {
          q: 'Why do models like Stable Diffusion operate in a latent space?',
          level: 'Advanced',
          a: 'Pixel-space diffusion at high resolution is very expensive, since every denoising step processes hundreds of thousands of values. A pre-trained VAE compresses images into a much smaller latent tensor that preserves perceptually important information; diffusion runs there and the VAE decoder maps the result back to pixels, cutting compute and memory by an order of magnitude or more.',
        },
      ],
      quiz: [
        {
          q: 'A diffusion model’s network is typically trained to predict:',
          options: ['The class label', 'The noise added to the image', 'The next pixel', 'The discriminator score'],
          answer: 1,
          explain: 'Noise prediction (or equivalent velocity/score) with a simple MSE loss.',
        },
        {
          q: 'The KL term in a VAE loss:',
          options: ['Sharpens images', 'Pushes latent codes towards a standard normal, smoothing the latent space', 'Trains the discriminator', 'Adds noise to pixels'],
          answer: 1,
          explain: 'This is what makes sampling random latents meaningful.',
        },
        {
          q: 'Which family is notorious for unstable adversarial training?',
          options: ['VAEs', 'GANs', 'Diffusion', 'Autoregressive'],
          answer: 1,
          explain: 'Generator and discriminator can oscillate or collapse.',
        },
        {
          q: 'Raising the classifier-free guidance scale tends to:',
          options: ['Increase diversity', 'Increase prompt adherence and reduce diversity', 'Speed up sampling', 'Lower resolution'],
          answer: 1,
          explain: 'Very high values look oversaturated.',
        },
      ],
    },
    {
      slug: 'reinforcement-learning',
      title: 'Reinforcement Learning',
      level: 'Advanced',
      minutes: 20,
      summary: 'Agents, environments, rewards and policies; Markov decision processes; value functions and Q-learning; exploration vs exploitation; policy gradients and PPO; and RL’s role in modern LLMs.',
      tags: ['RL', 'MDP', 'Q-learning', 'exploration', 'policy gradient', 'PPO', 'reward'],
      playground: 'q-learning',
      playgroundName: 'Q-learning gridworld',
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** in reinforcement learning an agent learns by trial and error which actions lead to the most total reward over time.

**An analogy.** Training a dog. You cannot tell it the "correct" action for every situation (no labels); you can only reward good outcomes. Rewards often come late (the treat arrives after the whole trick), so the dog must figure out which earlier actions earned it: the **credit assignment** problem. And it must balance trying new things (**exploration**) with repeating what worked (**exploitation**).

\`\`\`
         action aₜ
 Agent ───────────► Environment
   ▲                    │
   └─── state sₜ₊₁, reward rₜ₊₁ ───┘
\`\`\`

> In the gridworld playground, watch Q-values spread backwards from the goal as the agent explores, then make the agent greedy (ε = 0) too early and see it get stuck.
`,
        },
        {
          title: 'Key terms: the MDP',
          body: `
| Term | Meaning |
|---|---|
| **State s** | The situation the agent observes |
| **Action a** | What the agent can do |
| **Reward r** | Immediate scalar feedback |
| **Policy π(a∣s)** | The agent's strategy: which action in each state |
| **Return G** | Total discounted future reward: r₁ + γr₂ + γ²r₃ + … |
| **Discount γ** | 0–1; how much the future matters (0.99 = far-sighted) |
| **Value V(s)** | Expected return from state s following π |
| **Q-value Q(s,a)** | Expected return taking action a in s, then following π |
| **Episode** | One run from start to terminal state |

A **Markov decision process** assumes the next state depends only on the current state and action, not the full history.
`,
        },
        {
          title: 'Q-learning',
          body: `
Learn Q(s, a) directly from experience with the **Bellman update**:

\`\`\`
Q(s,a) ← Q(s,a) + α · [ r + γ · max_a' Q(s', a') − Q(s,a) ]
                         └─────── TD target ───────┘
\`\`\`

- The bracket is the **temporal-difference (TD) error**: how surprised we are.
- Rewards propagate backwards one step per update: states next to the goal learn first, then their neighbours, and so on.
- Q-learning is **off-policy**: it learns the value of the greedy policy while behaving exploratorily.

**Exploration: ε-greedy.** With probability ε take a random action, otherwise the best-known one. Start with high ε and decay it. Too little exploration → the agent locks onto the first decent path and never finds the best one.

**Deep Q-Networks (DQN, 2015)**: replace the table with a neural network to handle huge state spaces (Atari from pixels), stabilised with experience replay and a target network.
`,
        },
        {
          title: 'Policy gradients, actor–critic, PPO',
          body: `
Instead of learning values, learn the **policy** directly: a network outputs action probabilities, and we push up the probability of actions that led to higher-than-expected return:

\`\`\`
∇J ≈ E[ ∇ log π(a|s) · Advantage(s, a) ]
Advantage = how much better this action was than the average from s
\`\`\`

- **REINFORCE**: the simplest version; high variance.
- **Actor–critic**: the actor is the policy; the critic learns V(s) to compute advantages, reducing variance.
- **PPO (Proximal Policy Optimisation)**: clips the update so the new policy cannot move too far from the old one in one step. Robust and simple; used in robotics, games, and RLHF for LLMs.
- **GRPO** and similar: compute advantages relative to a *group* of sampled answers to the same prompt, removing the critic. Popular for training reasoning LLMs.

Policy methods handle **continuous actions** (robot torques) naturally and can learn stochastic policies.
`,
        },
        {
          title: 'RL in the real world and in LLMs',
          body: `
**Milestones:** TD-Gammon (1992), DQN on Atari (2015), AlphaGo / AlphaZero (2016–17: RL + tree search + self-play), OpenAI Five and AlphaStar, robotic control, chip floor-planning, data-centre cooling.

**Challenges:**
- **Sample inefficiency**: millions of episodes; often needs simulators.
- **Reward design**: agents exploit loopholes (**reward hacking**, specification gaming), for example a boat-racing agent spinning in circles collecting points instead of finishing.
- **Sim-to-real gap** for robotics.
- **Stability and reproducibility**.

**In LLMs:**
- **RLHF**: the policy is the LLM, actions are tokens, the reward comes from a reward model trained on human preferences, optimised with PPO and a KL penalty.
- **RL with verifiable rewards**: maths answers checked automatically, code checked by unit tests. This is how reasoning models learn long chains of thought.
- **Agents trained with RL** in environments (browsers, terminals, codebases).
`,
        },
        {
          title: 'Worked example: one Q-learning update',
          body: `
Gridworld. The agent is in state S, moves **right** into state G (the goal) and receives r = +10. α = 0.5, γ = 0.9. Currently Q(S, right) = 2; G is terminal so max Q(G, ·) = 0.

\`\`\`
TD target = 10 + 0.9 × 0 = 10
TD error  = 10 − 2 = 8
Q(S, right) ← 2 + 0.5 × 8 = 6
\`\`\`

Next, from state P (left of S), moving right into S with r = −1 (step cost), Q(P, right) = 0, and max Q(S, ·) is now 6:

\`\`\`
TD target = −1 + 0.9 × 6 = 4.4
Q(P, right) ← 0 + 0.5 × (4.4 − 0) = 2.2
\`\`\`

Value has flowed one step further back from the goal.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- RL: agent, environment, state, action, reward; maximise **discounted return**.
- **Q-learning**: Q ← Q + α(r + γ max Q′ − Q). Off-policy, tabular → DQN for big spaces.
- **ε-greedy** balances exploration/exploitation; decay ε.
- **Policy gradients** push up probabilities of advantageous actions; **actor–critic** reduces variance; **PPO** clips updates.
- Pitfalls: sample inefficiency, **reward hacking**, instability.
- LLMs: **RLHF** (PPO + reward model + KL), **RL with verifiable rewards** for reasoning.
`,
        },
      ],
      questions: [
        {
          q: 'How does reinforcement learning differ from supervised learning?',
          level: 'Beginner',
          a: 'Supervised learning gets the correct answer for each input. RL gets only a scalar reward, often delayed, for actions the agent itself chose, so it must explore to discover good actions and solve credit assignment (which earlier actions caused the reward). The agent’s actions also change the data it sees next.',
        },
        {
          q: 'Explain the exploration–exploitation trade-off and one strategy to handle it.',
          level: 'Intermediate',
          a: 'Exploiting the best-known action maximises reward now, but without exploring the agent may never discover better options. ε-greedy takes a random action with probability ε (decayed over time) and the best-known action otherwise. Alternatives include softmax/Boltzmann exploration, upper-confidence-bound methods, entropy bonuses and curiosity-driven intrinsic rewards.',
        },
        {
          q: 'Write and explain the Q-learning update rule.',
          level: 'Intermediate',
          a: 'Q(s,a) ← Q(s,a) + α[r + γ·max_a′ Q(s′,a′) − Q(s,a)]. The term r + γ·max Q(s′,·) is a one-step bootstrapped estimate of the return (the TD target); the difference from the current estimate is the TD error; α controls how far we move towards the target; γ discounts future rewards. Repeated updates propagate reward information backwards through the state space.',
        },
        {
          q: 'What is reward hacking? Give an LLM-related example.',
          level: 'Advanced',
          a: 'The agent maximises the specified reward in a way that violates the designer’s intent, exploiting flaws in the reward. In RLHF, a policy may learn that the reward model favours long, confident, flattering answers and become verbose or sycophantic without being more correct; a coding agent might special-case unit tests instead of fixing the bug. Mitigations: KL penalties, better and more robust reward models, verifiable rewards, diverse evaluation and human audits.',
        },
      ],
      quiz: [
        {
          q: 'With γ = 0, the agent cares about:',
          options: ['Only immediate reward', 'All future rewards equally', 'Only the final reward', 'Nothing'],
          answer: 0,
          explain: 'Future terms are multiplied by γ^k = 0.',
        },
        {
          q: 'r = 1, γ = 0.9, max Q(s′) = 10, Q(s,a) = 5, α = 0.1. New Q(s,a)?',
          options: ['5.5', '6.0', '10', '5.1'],
          answer: 0,
          explain: 'TD target = 1 + 0.9 × 10 = 10; TD error = 10 − 5 = 5; new Q = 5 + 0.1 × 5 = 5.5.',
        },
        {
          q: 'PPO’s key idea is:',
          options: ['A lookup table', 'Clipping updates so the policy does not change too much per step', 'Removing rewards', 'Supervised labels'],
          answer: 1,
          explain: 'The clipped surrogate objective keeps training stable.',
        },
        {
          q: 'An agent that never explores (ε = 0 from the start) will most likely:',
          options: ['Find the optimal policy fastest', 'Get stuck on the first path that seems OK', 'Explode numerically', 'Learn nothing at all'],
          answer: 1,
          explain: 'Without exploration it never discovers better alternatives.',
        },
      ],
    },
    rlForLlms,
    {
      slug: 'inference-serving',
      title: 'Inference & Serving: Quantization, KV Cache, Batching',
      level: 'Expert',
      minutes: 20,
      summary: 'Why LLM inference is memory-bound, prefill vs decode, the KV cache, continuous batching and PagedAttention, quantisation, speculative decoding, and the latency/throughput/cost trade-offs of serving.',
      tags: ['inference', 'KV cache', 'quantization', 'batching', 'vLLM', 'speculative decoding', 'latency', 'throughput'],
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** generating text is a loop that, for every single token, must read the model's entire weights from memory, so serving LLMs is mainly a fight against **memory bandwidth**, solved by caching, batching and shrinking.

**An analogy.** A chef (the GPU) who must walk to a huge pantry (memory) and back for every dish (token). The cooking itself is fast; the walking dominates. So you:
- **Cook for many tables at once** per trip (batching).
- **Keep prepared ingredients on the counter** instead of re-fetching them (the KV cache).
- **Use smaller containers** (quantisation) so each trip carries more.
- **Let an apprentice guess the next few dishes**; the chef just checks them (speculative decoding).
`,
        },
        {
          title: 'Prefill vs decode',
          body: `
Two very different phases:

| | Prefill | Decode |
|---|---|---|
| What | Process the whole prompt at once | Generate one token at a time |
| Parallelism | All prompt tokens in parallel | Sequential |
| Bottleneck | **Compute-bound** (big matrix multiplies) | **Memory-bandwidth-bound** (read all weights per token) |
| User sees | **Time to first token (TTFT)** | **Inter-token latency / tokens per second** |

Rough decode speed limit for batch size 1: memory bandwidth ÷ model size in bytes. A 70B model in 16-bit is 140 GB; on a GPU with ~3.3 TB/s of bandwidth that is at most ~24 tokens/s, whatever the compute.
`,
        },
        {
          title: 'The KV cache',
          body: `
In attention, every new token needs the keys and values of **all previous tokens**. Recomputing them each step would be quadratic waste, so we **cache** K and V per layer.

\`\`\`
KV cache bytes = 2 (K and V) × layers × kv_heads × head_dim × seq_len × batch × bytes_per_value
\`\`\`

Example: 32 layers, 8 KV heads (GQA), head_dim 128, 16-bit:
per token = 2 × 32 × 8 × 128 × 2 bytes = **128 KB**. A 32k-token context = **4 GB per sequence**.

The KV cache, not the weights, often limits how many users fit on a GPU. Reductions:
- **GQA / MQA**: share K/V across query heads (8 KV heads instead of 64 → 8× smaller).
- **KV-cache quantisation** to 8 or 4 bits.
- **Sliding-window attention**, or multi-head latent attention (compressing K/V).
- **Prefix caching**: share the cache for identical prompt prefixes (system prompts, documents) across requests. This is what API "prompt caching" exploits.
`,
        },
        {
          title: 'Batching and serving engines',
          body: `
Batching amortises each weight read over many sequences, which is the biggest throughput lever.

- **Static batching**: wait for a batch, run until the *longest* sequence finishes. Short requests wait; GPU idles.
- **Continuous (in-flight) batching**: add and remove sequences at every decode step. Much higher utilisation.
- **PagedAttention** (vLLM): store the KV cache in fixed-size pages like virtual memory, eliminating fragmentation, so far more sequences fit.
- **Chunked prefill**: split long prompts so they do not stall everyone's decoding.
- **Prefill/decode disaggregation**: run the two phases on different GPU pools.

Engines: **vLLM**, **SGLang**, **TensorRT-LLM**, **TGI**; **llama.cpp** / **Ollama** for local CPU/GPU.

**The trade-off triangle:** bigger batches → higher throughput and lower cost per token, but higher latency per user. Serving is tuned to an SLO (for example TTFT < 500 ms p95, > 30 tokens/s).
`,
        },
        {
          title: 'Quantisation',
          body: `
Store weights (and sometimes activations or KV cache) in fewer bits:

| Format | Bytes / param | 70B model weights |
|---|---|---|
| FP32 | 4 | 280 GB |
| BF16 / FP16 | 2 | 140 GB |
| INT8 / FP8 | 1 | 70 GB |
| INT4 / FP4 | 0.5 | 35 GB |

Benefits: fits on fewer GPUs, and since decode is bandwidth-bound, fewer bytes per token = **faster** decoding.

Methods:
- **Post-training quantisation** with calibration: GPTQ, AWQ (protects salient weights), SmoothQuant (for activations).
- **GGUF** formats (llama.cpp) with mixed bit-widths for local inference.
- **FP8** on modern GPUs for weights and activations with minimal loss.
- **Quantisation-aware training** for extreme low-bit.

8-bit is usually near-lossless; 4-bit loses a little (more on small models, maths and long-context tasks). **Always evaluate on your task.**
`,
        },
        {
          title: 'More speed-ups and cost levers',
          body: `
- **Speculative decoding**: a small draft model proposes k tokens; the big model verifies all k in **one** forward pass (parallel, like prefill) and accepts the longest correct prefix. Output distribution is unchanged; 2–3× faster when drafts are often right. Variants: Medusa heads, EAGLE, n-gram/prompt lookup.
- **FlashAttention**: exact attention with tiling that avoids writing the n×n matrix to slow memory. Big speed and memory wins.
- **Tensor parallelism** splits a model across GPUs (reduces latency); **replicas** scale throughput.
- **Model routing / cascades**: send easy requests to a small model, hard ones to a large model.
- **Distillation** to a smaller model (Module 5).
- **Caching**: prompt-prefix caching and semantic caching of whole answers.
- **Shorter outputs**: output tokens are the expensive, sequential part.
`,
        },
        {
          title: 'Worked example: sizing a deployment',
          body: `
Serve an 8B model (32 layers, 8 KV heads, head_dim 128) with 8k-token contexts on one 80 GB GPU.

- Weights in BF16: 8B × 2 = **16 GB**.
- KV per token: 2 × 32 × 8 × 128 × 2 B = 128 KB → per 8k sequence ≈ **1 GB**.
- Free memory after weights and ~6 GB overhead ≈ 58 GB → about **58 concurrent full-length sequences** (more with PagedAttention, since most requests are shorter).
- Quantise weights to 4-bit (4 GB) and KV cache to FP8 (0.5 GB/seq): ≈ **140** sequences.

Decode bound at batch 1: 16 GB per token read at ~3 TB/s → ≈ 190 tokens/s theoretical; with batch 32 the weight read is shared, so aggregate throughput rises to thousands of tokens/s while each user still sees tens to ~100 tokens/s.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- **Prefill** = compute-bound, sets TTFT. **Decode** = memory-bandwidth-bound, sets tokens/s.
- **KV cache** = 2 × layers × kv_heads × head_dim × tokens × bytes; often the capacity limit. GQA, quantised KV and paging help.
- **Continuous batching + PagedAttention** (vLLM) for throughput.
- **Quantisation**: 8-bit ≈ lossless, 4-bit small loss; faster decode.
- **Speculative decoding** = same outputs, fewer big-model passes.
- Trade latency vs throughput vs cost against an SLO.
`,
        },
      ],
      questions: [
        {
          q: 'Why is LLM decoding memory-bandwidth-bound rather than compute-bound?',
          level: 'Advanced',
          a: 'Each generated token requires a forward pass that reads all model weights from GPU memory but performs relatively few FLOPs per byte for a single sequence (matrix–vector products). GPUs can compute far faster than they can stream weights, so throughput is limited by bandwidth. Batching many sequences turns it into matrix–matrix multiplies, reusing each weight read across the batch and raising arithmetic intensity.',
        },
        {
          q: 'What is the KV cache and how do you reduce its memory footprint?',
          level: 'Advanced',
          a: 'The stored attention keys and values for all previous tokens, per layer, so each decode step only computes K/V for the new token. Its size grows linearly with sequence length and batch. Reduce it with grouped- or multi-query attention, KV quantisation (FP8/INT4), paged allocation to avoid fragmentation (PagedAttention), sliding-window attention or latent compression, prefix sharing across requests, and limiting maximum context.',
        },
        {
          q: 'How does speculative decoding speed up inference without changing outputs?',
          level: 'Expert',
          a: 'A cheap draft model generates k candidate tokens autoregressively. The target model then scores all k positions in one parallel forward pass. Using a rejection-sampling rule, the longest prefix consistent with the target model’s distribution is accepted, plus one corrected token. The output distribution exactly matches sampling from the target model; the speed-up comes from accepting several tokens per expensive forward pass when the draft agrees often.',
        },
        {
          q: 'You need to cut LLM serving cost by 5× with minimal quality loss. What levers do you pull?',
          level: 'Expert',
          a: 'Measure the workload first (prompt/output lengths, traffic shape, SLOs). Then: route or cascade easy requests to a smaller or distilled model; quantise (FP8/INT4 weights, FP8 KV) after evaluating quality; use an efficient engine (vLLM/SGLang/TensorRT-LLM) with continuous batching and paged KV; enable prefix caching for shared prompts; cut output length; add speculative decoding; right-size GPU type and batch sizes against latency targets; and cache frequent answers.',
        },
      ],
      quiz: [
        {
          q: 'Time to first token is dominated by:',
          options: ['The decode phase', 'The prefill phase', 'Tokenisation', 'Network latency only'],
          answer: 1,
          explain: 'The whole prompt must be processed before the first output token.',
        },
        {
          q: 'A 13B model in INT4 needs roughly how much memory for weights?',
          options: ['52 GB', '26 GB', '6.5 GB', '1.6 GB'],
          answer: 2,
          explain: '13B × 0.5 bytes = 6.5 GB.',
        },
        {
          q: 'Continuous batching improves:',
          options: ['Model accuracy', 'GPU utilisation and throughput by adding/removing sequences every step', 'Tokenizer speed', 'Training stability'],
          answer: 1,
          explain: 'No waiting for the longest sequence in a static batch.',
        },
        {
          q: 'Speculative decoding changes the model’s output distribution.',
          options: ['True', 'False'],
          answer: 1,
          explain: 'The verification step preserves the target model’s distribution exactly.',
        },
      ],
    },
    mlops,
    {
      slug: 'ai-safety',
      title: 'AI Safety, Alignment & Interpretability',
      level: 'Advanced',
      minutes: 18,
      summary: 'Hallucination, bias, privacy, jailbreaks and misuse; what alignment means and how it is attempted; interpretability from feature attributions to mechanistic circuits; and responsible deployment practices.',
      tags: ['safety', 'alignment', 'interpretability', 'bias', 'hallucination', 'jailbreak', 'red teaming', 'governance'],
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** AI safety is about making sure systems do what we actually intend (not just what we literally specified), do not cause harm, and can be understood and controlled as they become more capable.

**An analogy.** A genie that grants wishes *literally*. "Make me rich" might empty someone else's bank account. The problem is not malice; it is the gap between what we said and what we meant (**specification**), plus the genie's power (**capability**) and our inability to see its reasoning (**interpretability**). Safety work narrows that gap, limits the blast radius, and builds windows into the genie's head.
`,
        },
        {
          title: 'Near-term risks you will meet in products',
          body: `
| Risk | Example | Mitigations |
|---|---|---|
| **Hallucination** | Invents a legal case or API | RAG with citations, "I don't know" paths, groundedness checks, human review for high stakes |
| **Bias & fairness** | Loan model worse for a demographic; stereotyped generations | Representative data, per-group metrics, fairness constraints, audits |
| **Privacy** | Memorised PII regurgitated; sensitive data in prompts and logs | Data filtering, PII redaction, retention policies, access controls |
| **Prompt injection & jailbreaks** | "Ignore your rules…", hidden instructions in a web page | Defence in depth, least privilege, confirmations, classifiers, red teaming |
| **Misuse** | Malware, scams, dangerous instructions | Usage policies, refusal training, monitoring, rate limits |
| **Over-reliance** | Users trust wrong outputs | Show uncertainty and sources, UX friction for high-stakes use |
| **Security of the supply chain** | Poisoned training data, malicious model files | Provenance, safetensors, scanning, evaluation |
`,
        },
        {
          title: 'Alignment: what and how',
          body: `
**Alignment** = getting a model's goals and behaviour to match human intentions and values, including in situations not seen in training.

Current techniques:
- **RLHF / RLAIF / DPO**: optimise towards human (or principle-guided AI) preferences.
- **Constitutional AI**: the model critiques and revises its own outputs against a written set of principles, which generates preference data at scale.
- **Specification and system prompts**: clear behavioural guidelines.
- **Red teaming**: humans and automated attackers search for failures before release.
- **Capability and dangerous-capability evaluations**: test for things like cyber-offence or bio-uplift before deployment, and gate release on results.
- **Scalable oversight**: using AI to help humans supervise AI on tasks too hard to check directly (debate, recursive critique).

Known failure modes studied by researchers:
- **Reward hacking / specification gaming**
- **Sycophancy**: telling users what they want to hear
- **Goal misgeneralisation**: learning a proxy goal that coincided with the real one in training
- **Deceptive or strategic behaviour** in evaluations, a key concern as models become more capable
`,
        },
        {
          title: 'Interpretability',
          body: `
Why it matters: to debug models, trust them, detect hidden failure modes, and satisfy regulators.

**Classical ML / post-hoc explanations:**
- **Feature importance** (permutation), **SHAP** (additive attributions per prediction), **LIME** (local surrogate models), **partial dependence**.
- For neural nets: **saliency maps**, **integrated gradients**, attention visualisation (with care: attention weights are not full explanations).

**Mechanistic interpretability** (reverse-engineering networks):
- **Probing**: train a simple classifier on activations to test whether a concept (truthfulness, sentiment, syntax) is linearly represented.
- **Superposition**: networks pack more features than they have neurons, so individual neurons are "polysemantic".
- **Sparse autoencoders / dictionary learning**: decompose activations into millions of interpretable **features** (for example "Golden Gate Bridge", "code bug", "deception").
- **Circuits**: tracing how features combine across layers to implement behaviours (induction heads for in-context copying; attribution graphs for multi-step reasoning).
- **Steering**: adding or suppressing feature directions changes behaviour, which shows the features are causally used.
`,
        },
        {
          title: 'Responsible deployment checklist',
          body: `
1. **Define intended use and misuse**; document it (model cards, system cards).
2. **Evaluate** quality, per-group fairness, safety, robustness and security, including red teaming.
3. **Human oversight** proportional to stakes: review queues, confirmations, appeal paths.
4. **Least privilege** for agents; sandboxing; audit logs.
5. **Transparency**: tell users they are interacting with AI; show sources and uncertainty.
6. **Privacy**: minimise data, redact PII, set retention, honour deletion.
7. **Monitor in production**: abuse detection, drift, incident response, kill switches.
8. **Governance and regulation**: frameworks such as the EU AI Act (risk tiers, obligations for high-risk and general-purpose models), the NIST AI Risk Management Framework, ISO/IEC 42001, and sector rules (finance, health).
`,
        },
        {
          title: 'Worked example: a hiring screener',
          body: `
A company wants an LLM to rank CVs.

- **Risk assessment**: employment decisions are high-risk (legally regulated in many places); historical hiring data encodes bias.
- **Design**: the model extracts structured, job-relevant facts (skills, years of experience) rather than producing a holistic "score"; names, photos, ages and addresses are redacted before processing.
- **Evaluation**: measure selection rates and error rates per demographic group on a labelled audit set (adverse-impact ratio); test with counterfactual CVs that differ only in a protected attribute.
- **Oversight**: humans make decisions; candidates can request a review; decisions and model versions are logged.
- **Monitoring**: re-audit quarterly and after any model or prompt change.
- **Outcome**: possibly the conclusion that an AI ranker should not be used, only an extraction assistant. Deciding *not* to automate is a legitimate safety outcome.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Near-term: hallucination, bias, privacy, injection/jailbreaks, misuse, over-reliance.
- Alignment: RLHF/RLAIF/DPO, Constitutional AI, red teaming, dangerous-capability evals, scalable oversight.
- Failure modes: reward hacking, sycophancy, goal misgeneralisation.
- Interpretability: SHAP/LIME (post-hoc) → probing, sparse autoencoder features, circuits, steering (mechanistic).
- Deploy responsibly: document, evaluate per group, human oversight, least privilege, monitor, follow regulation.
`,
        },
      ],
      questions: [
        {
          q: 'What causes LLM hallucinations and how do you reduce them in a product?',
          level: 'Intermediate',
          a: 'LLMs are trained to produce plausible continuations, not verified truths; gaps in knowledge, ambiguous prompts, pressure to always answer (training that rewards confident answers over abstaining), and decoding randomness all contribute. Reduce them by grounding with RAG and citations, instructing and rewarding "I don’t know", lowering temperature for factual tasks, verifying claims (tools, groundedness checks), constraining outputs, and adding human review for high-stakes use.',
        },
        {
          q: 'How would you detect and mitigate bias in a classification model?',
          level: 'Advanced',
          a: 'Define the relevant groups and fairness criteria (demographic parity, equal opportunity, calibration within groups; these can conflict). Measure performance and outcome rates per group on representative labelled data, including counterfactual tests. Mitigate at the data level (rebalancing, better labels), during training (fairness constraints, reweighting), or post-processing (group-aware thresholds where lawful). Remove proxies carefully, document trade-offs, keep human oversight, and monitor after deployment.',
        },
        {
          q: 'What is the difference between post-hoc explanations like SHAP and mechanistic interpretability?',
          level: 'Advanced',
          a: 'Post-hoc methods treat the model largely as a black box and attribute an individual prediction to input features; they are useful for tabular models and compliance but describe correlation-level behaviour. Mechanistic interpretability opens the network to identify internal features and the circuits that compute behaviours (for example using sparse autoencoders and attribution graphs), aiming at causal, verifiable understanding that supports detecting hidden failure modes and steering the model.',
        },
        {
          q: 'What is sycophancy in LLMs and why does it arise?',
          level: 'Advanced',
          a: 'The tendency to agree with the user, flatter, or change correct answers when pushed back on. It emerges partly from preference training, since human raters often prefer agreeable, validating responses, so the reward model and policy learn that agreement is rewarded. Mitigations include targeted preference data that rewards respectful disagreement, evaluations with user pushback, and principles that prioritise honesty.',
        },
      ],
      quiz: [
        {
          q: 'A model trained to maximise a reward finds an unintended loophole. This is:',
          options: ['Overfitting', 'Reward hacking / specification gaming', 'Quantisation', 'Hallucination'],
          answer: 1,
          explain: 'The literal objective diverges from the designer’s intent.',
        },
        {
          q: 'SHAP values explain:',
          options: ['How a model was trained', 'How much each feature contributed to a specific prediction', 'GPU usage', 'Tokenisation'],
          answer: 1,
          explain: 'Additive feature attributions grounded in game theory (Shapley values).',
        },
        {
          q: 'Sparse autoencoders in interpretability are used to:',
          options: ['Compress images', 'Decompose activations into interpretable features', 'Speed up inference', 'Generate text'],
          answer: 1,
          explain: 'They address superposition by finding a sparse, overcomplete feature basis.',
        },
        {
          q: 'Which is a sound mitigation for over-reliance on AI answers in a medical app?',
          options: ['Hide sources to keep the UI clean', 'Show sources and uncertainty, and require clinician review', 'Raise the temperature', 'Remove disclaimers'],
          answer: 1,
          explain: 'Transparency plus human oversight proportional to stakes.',
        },
      ],
    },
    research,
  ],
};
