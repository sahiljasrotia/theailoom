import { enter, type ExplainerSpec } from '../engine';
import { box, chip, code, introScene, para, recapScene, type Scene } from '../kit';

/*
 * Serving LLMs: prefill vs decode, why decoding is memory-bound, the KV cache, batching,
 * quantisation / distillation / speculative decoding, and what that means for cost.
 */

const intro = introScene(
  'Serving an LLM Fast',
  'from the GPU to your screen',
  'Prefill & decode · KV cache · batching · cost',
  '⚡ 🖥️ 📦 💸',
  [
    [0.4, 'A model is trained once. Serving it to millions of people happens every second, and that is where most of the cost is.'],
    [6.5, 'Here is how LLMs are served fast and cheaply, in about four minutes.'],
  ],
  11,
);

const phases: Scene = {
  id: 'phases',
  title: 'Two phases',
  dur: 28,
  actors: [
    box('pre', 60, 90, 560, 150, 'prefill', { tone: 'b', sub: 'reads the whole prompt at once', keys: enter(0.3) }),
    box('dec', 660, 90, 560, 150, 'decode', { tone: 'a', sub: 'writes one token at a time', keys: enter(8) }),
    para('p', 60, 280, 1160, 'Every new token needs another full pass through the model’s weights.', 26, { keys: enter(10) }),
    chip('t1', 60, 400, 560, '⏱️ time to first token', 'info', { keys: enter(18) }),
    chip('t2', 660, 400, 560, '🚿 tokens per second', 'info', { keys: enter(20) }),
  ],
  say: [
    [0.3, 'Generating a reply has two phases. First, prefill: the model reads your whole prompt at once, in parallel. GPUs love that.'],
    [8, 'Then decode: it writes the answer one token at a time, and every single token needs another pass through all of the model’s weights.'],
    [18, 'So users feel two speeds: how long until the first word appears, and how fast the words then stream.'],
  ],
};

const memory: Scene = {
  id: 'memory',
  title: 'Why decoding is slow',
  dur: 28,
  actors: [
    para('w', 60, 80, 1160, '70 billion parameters × 2 bytes (16-bit) = **140 GB** of weights', 26, { keys: enter(0.3) }),
    para('r', 60, 160, 1160, 'Every new token: read all 140 GB from GPU memory.', 26, { keys: enter(8) }),
    code('c', 60, 240, 1160, 110, 'memory speed ≈ 3,000 GB per second\n3,000 ÷ 140 ≈ 20 tokens per second, for one user', { size: 24, keys: enter(12) }),
    chip('b', 60, 400, 1160, 'The bottleneck is moving numbers, not doing maths', 'warn', { keys: enter(19) }),
  ],
  say: [
    [0.3, 'Why is decoding slow? A seventy billion parameter model, stored in sixteen bit numbers, is about a hundred and forty gigabytes.'],
    [8, 'For every token, the GPU has to read all of it from memory.'],
    [12, 'Even at three thousand gigabytes per second, that is only about twenty tokens a second for one user.'],
    [19, 'So the limit is not the maths. It is moving the numbers around. Most serving tricks attack exactly that.'],
  ],
};

const kv: Scene = {
  id: 'kv',
  title: 'The KV cache',
  dur: 36,
  actors: [
    para('att', 60, 70, 1160, 'Attention: each new token looks back at the **keys and values** of every earlier token.', 24, { keys: enter(0.3) }),
    chip('no', 60, 160, 1160, '❌ no cache: token 500 recomputes them for all 499 before it', 'bad', { size: 24, keys: enter(6) }),
    chip('yes', 60, 240, 1160, '✅ KV cache: store them once, add one new row per step', 'ok', { size: 24, keys: enter(12) }),
    para('cost', 60, 340, 1160, 'The price is memory: long chats and many users fill the GPU with cache.', 24, { tone: 'warn', keys: enter(18) }),
    para('fix', 60, 420, 1160, 'Fixes: store it in small pages, share cached prompts, and design models with smaller caches.', 24, { tone: 'ghost', keys: enter(25) }),
  ],
  say: [
    [0.3, 'Remember attention: each new token looks back at the keys and values of every earlier token.'],
    [6, 'Without a cache, writing token five hundred would recompute those for all four hundred and ninety nine tokens before it.'],
    [12, 'With a KV cache, the model stores them once and adds one new row per step. Much faster.'],
    [18, 'The price is memory. Long conversations and many users can fill a GPU with cache.'],
    [25, 'So servers manage it like computer memory, in small pages, share cached prompts between requests, and use model designs that keep the cache small.'],
  ],
};

const batch: Scene = {
  id: 'batch',
  title: 'Batching',
  dur: 32,
  actors: [
    chip('one', 60, 80, 1160, '1 user per step: read all the weights for 1 token', 'bad', { size: 24, keys: enter(0.3) }),
    chip('many', 60, 160, 1160, '64 users per step: read the weights once, make 64 tokens', 'ok', { size: 24, keys: enter(8) }),
    para('cont', 60, 260, 1160, '**Continuous batching**: a new request joins the moment another finishes, so the GPU never sits idle.', 24, { keys: enter(16) }),
    para('trade', 60, 380, 1160, 'Trade-off: bigger batches are cheaper per token, a bit slower per user.', 24, { tone: 'ghost', keys: enter(24) }),
  ],
  say: [
    [0.3, 'Here is the biggest trick. If the GPU reads all the weights to make one user’s token, it might as well use them for many users at once.'],
    [8, 'Batch sixty four requests together, and the GPU makes sixty four tokens for roughly the cost of one. Total throughput jumps.'],
    [16, 'Modern servers use continuous batching: a new request joins the moment another one finishes, so the GPU never sits idle.'],
    [24, 'The trade-off: bigger batches are cheaper per token, but each user’s stream gets a little slower.'],
  ],
};

const smaller: Scene = {
  id: 'smaller',
  title: 'Making the model cheaper',
  dur: 34,
  actors: [
    chip('q', 60, 80, 1160, '🗜️ quantisation: 16-bit → 8 or 4-bit, 2 to 4× less memory', 'info', { size: 24, keys: enter(0.3) }),
    chip('d', 60, 160, 1160, '🎓 distillation: a small model learns to copy a big one', 'info', { size: 24, keys: enter(10) }),
    chip('s', 60, 240, 1160, '🏃 speculative decoding: a small model drafts, the big one checks', 'info', { size: 24, keys: enter(17) }),
    para('sp', 60, 340, 1160, 'Draft 5 tokens → check all 5 in one pass → keep the ones the big model agrees with. Same output, faster.', 24, { tone: 'ghost', keys: enter(22) }),
  ],
  say: [
    [0.3, 'Other tricks make the model itself cheaper. Quantisation stores weights in eight or four bits instead of sixteen. Two to four times less memory, with little loss in quality.'],
    [10, 'Distillation trains a small model to copy a big one, keeping much of its skill at a fraction of the cost.'],
    [17, 'And speculative decoding lets a small, fast model draft a few tokens ahead.'],
    [22, 'The big model checks them all in one pass and keeps the ones it agrees with. The output is the same, just faster.'],
  ],
};

const cost: Scene = {
  id: 'cost',
  title: 'What this means for cost',
  dur: 30,
  actors: [
    chip('in', 60, 80, 1160, '💬 input tokens: cheap, cheaper still when cached', 'ok', { size: 24, keys: enter(0.3) }),
    chip('out', 60, 160, 1160, '✍️ output tokens: several times pricier', 'warn', { size: 24, keys: enter(7) }),
    para('eng', 60, 260, 1160, 'Engines: vLLM · TensorRT-LLM · SGLang · llama.cpp', 24, { tone: 'ghost', keys: enter(13) }),
    para('tip', 60, 350, 1160, 'For your apps: cache shared prompts, keep outputs short, use the smallest model that does the job.', 24, { tone: 'ok', keys: enter(20) }),
  ],
  say: [
    [0.3, 'This is why API prices look the way they do. Input tokens are cheap, especially when a repeated prompt is cached.'],
    [7, 'Output tokens cost several times more, because each one needs its own decode step.'],
    [13, 'Open source engines like vLLM, TensorRT-LLM and SGLang put all of these tricks together.'],
    [20, 'For your own apps: cache shared prompts, keep outputs short, and use the smallest model that does the job well.'],
  ],
};

const recap = recapScene(
  [
    'Prefill reads the prompt; decode writes token by token',
    'Decoding is limited by memory, not maths',
    'KV cache: store keys and values, never recompute',
    'Batching serves many users per read of the weights',
    'Quantise, distil, and draft with a small model',
    'Output tokens cost most: keep them lean',
  ],
  [
    'Prefill reads the whole prompt. Decode writes the answer one token at a time.',
    'Decoding is limited by memory speed, not by maths.',
    'The KV cache stores keys and values so they are never recomputed.',
    'Batching serves many users for each read of the weights.',
    'Quantisation, distillation and speculative decoding make models cheaper and faster.',
    'And output tokens cost the most, so keep them lean.',
  ],
  'Next: running machine learning reliably in production.',
);

const spec: ExplainerSpec = {
  slug: 'serving',
  title: 'Serving an LLM Fast',
  subtitle: 'from the GPU to your screen',
  scenes: [intro, phases, memory, kv, batch, smaller, cost, recap],
};
export default spec;
