import { at, enter, type Actor, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * Attention and the transformer: the "it" problem, why RNNs struggled, queries/keys/values with
 * numbers, multi-head attention, the decoder block with masking, and why it scaled.
 */

const intro = introScene(
  'Attention & the Transformer',
  'how words look at each other',
  'The “it” problem · Q, K, V · heads · the decoder block',
  '👀 🔑 🧱 ⚡',
  [
    [0.4, 'The T in GPT stands for transformer. Its key idea is called attention. Here it is, in about six minutes.'],
    [5, 'Attention lets every word look at the other words, to work out what it means here.'],
  ],
);

const WORDS = ['The', 'animal', 'didn’t', 'cross', 'the', 'street', 'because', 'it', 'was', 'tired'];
const sentence = (t: number, extra: (k: number) => Partial<Actor> = () => ({})): Actor[] =>
  WORDS.map((w, k) => chip(`w${k}`, 40 + k * 120, 150, 112, w, 'ghost', { size: 22, keys: enter(t + k * 0.15), ...extra(k) }));

const it: Scene = {
  id: 'it',
  title: 'The “it” problem',
  dur: 30,
  actors: [
    ...sentence(0.3, (k) => (k === 7 ? { keys: [...enter(0.3 + k * 0.15), at(4, { tone: 'b', glow: true })] } : k === 1 ? { keys: [...enter(0.45), at(9, { tone: 'ok' })] } : {})),
    arrow('look', 900, 250, 220, 250, { tone: 'ok', text: 'strong link', keys: drawIn(9, 1.2) }),
    para('p', 60, 320, 1160, 'Change one word, “…because **it** was too wide”, and “it” should now link to **street**.', 26, { keys: enter(16) }),
  ],
  say: [
    [0.3, 'Read this: the animal didn’t cross the street because it was tired.'],
    [4, 'What does it refer to? You knew instantly.'],
    [9, 'You looked back and linked it to animal. A model has to make that same link.'],
    [16, 'Change one word, because it was too wide, and now it means the street. The meaning of a word depends on the others.'],
  ],
};

const rnn: Scene = {
  id: 'rnn',
  title: 'Before: one word at a time',
  dur: 30,
  actors: [
    ...['The', 'animal', 'didn’t', '…', 'it'].map((w, k) => box(`r${k}`, 60 + k * 240, 120, 180, 90, w, { tone: k === 4 ? 'b' : 'ghost', size: 26, keys: enter(0.3 + k * 1.2) })),
    ...[0, 1, 2, 3].map((k) => arrow(`ra${k}`, 244 + k * 240, 165, 296 + k * 240, 165, { keys: drawIn(0.8 + k * 1.2, 0.4) })),
    panel('p1', 60, 290, 560, 200, 'Slow', { tone: 'bad', keys: enter(9) }),
    para('p1t', 90, 350, 500, 'Each step waits for the previous one: hard to use thousands of GPU cores.', 22, { keys: enter(9.5) }),
    panel('p2', 660, 290, 560, 200, 'Forgetful', { tone: 'bad', keys: enter(15) }),
    para('p2t', 690, 350, 500, 'By “it”, the early words have been squeezed into one small memory.', 22, { keys: enter(15.5) }),
  ],
  say: [
    [0.3, 'Before transformers, language models were recurrent networks. They read one word at a time, passing a memory along.'],
    [9, 'That is slow: each step waits for the one before, so you cannot use thousands of GPU cores at once.'],
    [15, 'And it is forgetful. By the time the model reaches it, the start of the sentence has been squeezed into one small memory.'],
    [22, 'In 2017, the transformer dropped the chain. Every word can look at every other word directly, all at once.'],
  ],
};

const qkv: Scene = {
  id: 'qkv',
  title: 'Queries, keys and values',
  dur: 44,
  actors: [
    box('q', 60, 80, 360, 130, 'Query', { tone: 'b', sub: 'what am I looking for?', keys: enter(0.3) }),
    box('k', 460, 80, 360, 130, 'Key', { tone: 'info', sub: 'what do I offer?', keys: enter(4) }),
    box('v', 860, 80, 360, 130, 'Value', { tone: 'ok', sub: 'what I pass on if chosen', keys: enter(8) }),
    code(
      'sc',
      60,
      260,
      1160,
      190,
      'query of “it” · key of each word   →  score  →  softmax\n        “animal”                     8.1       0.71\n        “street”                     5.9       0.08\n        “tired”                      6.6       0.15',
      { size: 26, keys: [...enter(13), at(19, { hl: 1 })] },
    ),
    para('p', 60, 490, 1160, 'new “it” = 0.71 × value(animal) + 0.15 × value(tired) + …', 26, { tone: 'ok', keys: enter(27) }),
  ],
  say: [
    [0.3, 'Here is how it works. Each word makes three vectors. A **query**: what am I looking for?'],
    [4, 'A **key**: what do I offer?'],
    [8, 'And a **value**: what I pass on if someone picks me. All three are learned.'],
    [13, 'The query of it is compared with the key of every word, using a dot product. Good matches get high scores.'],
    [19, 'A softmax turns the scores into weights that add up to one. Animal gets most of the attention.'],
    [27, 'The new it is a weighted mix of the values. It now carries a lot of animal. That is self-attention.'],
  ],
};

const heads: Scene = {
  id: 'heads',
  title: 'Many heads',
  dur: 30,
  actors: [
    ...['who does “it” refer to?', 'which verb goes with this?', 'what came just before?', 'is this a name?'].map((q, k) =>
      chip(`h${k}`, 60 + (k % 2) * 600, 100 + Math.floor(k / 2) * 90, 560, `head ${k + 1}: ${q}`, (['b', 'info', 'a', 'c'] as const)[k], { size: 22, keys: enter(0.5 + k * 1.5) }),
    ),
    arrow('m', 640, 290, 640, 360, { text: 'combine', keys: drawIn(9) }),
    box('o', 340, 366, 600, 90, 'one richer vector per word', { tone: 'ok', size: 26, keys: enter(10) }),
  ],
  say: [
    [0.3, 'One attention pattern is not enough, so a transformer runs several in parallel, called heads.'],
    [6, 'Each head learns to look for something different: what it refers to, which verb goes with a subject, what came just before.'],
    [12, 'Their results are combined into one richer vector for every word. Big models have dozens of heads in every layer.'],
  ],
};

const block: Scene = {
  id: 'block',
  title: 'The decoder block',
  dur: 44,
  actors: [
    box('emb', 60, 510, 360, 80, 'tokens → vectors + position', { tone: 'ghost', size: 22, keys: enter(0.3) }),
    arrow('u1', 240, 504, 240, 476, { keys: drawIn(1) }),
    panel('blk', 60, 170, 560, 300, 'Transformer block  × N', { tone: 'b', keys: enter(1.5) }),
    box('att', 100, 370, 480, 80, 'masked self-attention', { tone: 'b', size: 24, keys: enter(2) }),
    box('mlp', 100, 240, 480, 80, 'feed-forward network', { tone: 'info', size: 24, keys: enter(6) }),
    arrow('u2', 340, 366, 340, 326, { keys: drawIn(6) }),
    chip('out', 60, 100, 560, 'scores for every next token', 'ok', { size: 22, keys: enter(12) }),
    panel('mask', 680, 100, 540, 320, 'The mask', { tone: 'warn', keys: enter(20) }),
    code('mc', 710, 160, 480, 220, 'The  ✓\nThe  animal  ✓\nThe  animal  didn’t  ✓\n…  can’t see ahead', { size: 22, keys: enter(20.5) }),
    para('res', 680, 460, 540, 'Plus residual connections and normalisation to keep deep stacks stable.', 22, { tone: 'ghost', keys: enter(30) }),
  ],
  say: [
    [0.3, 'Put it together. Tokens become vectors, with information about their position added.'],
    [2, 'A block has two parts. Attention lets tokens share information.'],
    [6, 'Then a small neural network processes each token on its own. Blocks are stacked, often dozens deep.'],
    [12, 'At the top, the last vector becomes a score for every token in the vocabulary: the prediction for the next one.'],
    [20, 'For language models, attention is masked. Each token can only see the tokens before it, otherwise predicting the next word would be cheating.'],
    [30, 'Residual connections and normalisation keep these deep stacks stable during training.'],
  ],
};

const scale: Scene = {
  id: 'scale',
  title: 'Why it took over',
  dur: 30,
  actors: [
    chip('s1', 60, 90, 560, '⚡ parallel: all tokens at once', 'ok', { keys: enter(0.3) }),
    chip('s2', 660, 90, 560, '🔗 any word reaches any word', 'ok', { keys: enter(5) }),
    chip('s3', 60, 180, 560, '📈 more compute → better models', 'ok', { keys: enter(10) }),
    chip('c1', 660, 180, 560, '💸 cost grows with context²', 'warn', { keys: enter(15) }),
    para('p', 60, 300, 1160, 'Text, images, audio, proteins: most of modern AI is now built on transformers.', 26, { keys: enter(21) }),
    txt('t', 60, 400, 1160, 'Try it: the attention playground', 26, { tone: 'ghost', keys: enter(25) }),
  ],
  say: [
    [0.3, 'Why did transformers win? They are parallel: every token is processed at once, which suits GPUs perfectly.'],
    [5, 'Any word can reach any other word in one step, however far apart.'],
    [10, 'And they keep improving as you add data and compute.'],
    [15, 'The price: attention compares every token with every other one, so cost grows with the square of the context length.'],
    [21, 'Today, text, images, audio and even proteins are modelled with transformers. You can explore attention patterns in the playground.'],
  ],
};

const recap = recapScene(
  [
    'Meaning depends on the other words',
    'RNNs were slow and forgetful',
    'Query · key · value → weighted mix',
    'Many heads, many blocks, masked for LLMs',
    'Parallel and scalable, at a quadratic cost',
  ],
  [
    'A word’s meaning depends on the words around it.',
    'Recurrent networks were slow and forgot early words.',
    'Attention compares queries with keys and mixes the values.',
    'Many heads and many blocks, masked so a language model can’t see ahead.',
    'It is parallel and scales well, at a cost that grows with the square of the context.',
  ],
  'Next: what happens before an LLM is trained.',
);

const spec: ExplainerSpec = {
  slug: 'attention',
  title: 'Attention & the Transformer',
  subtitle: 'how words look at each other',
  scenes: [intro, it, rnn, qkv, heads, block, scale, recap],
};
export default spec;
