import { at, enter, type Actor, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, para, recapScene, txt, type Scene } from '../kit';

/*
 * One question followed as numbers, with the how and the why of every step: why numbers at all,
 * text → token IDs, IDs → embedding vectors (with a worked similarity), position, attention
 * (worked softmax weights), the layers, logits, softmax to chances (worked), picking a token,
 * turning it back into text and repeating.
 *
 * Worked numbers (kept consistent with the captions):
 *  cos(sky, blue) = 1.02 / (1.025 × 1.015) ≈ 0.98; cos(sky, banana) = 0.31 / (1.025 × 1.145) ≈ 0.26
 *  attention scores 1.0, 0.2, 2.4, 2.1, 0.8 → softmax ≈ 11, 5, 43, 32, 9 %
 *  logits 4.0, 1.5, 1.0, 0.5 → softmax ≈ 86, 7, 4, 3 %
 */

const intro = introScene(
  'From Words to Numbers',
  'and back to an answer',
  'Tokens · IDs · vectors · position · attention · layers · scores · pick · repeat',
  '🔤 🔢 🧠 💬',
  [
    [0.4, 'You type a question to an AI. But a computer cannot read words, only numbers. So how does your question become numbers, and how do numbers become an answer?'],
    [8, 'We will follow one question all the way, asking how, and why, at every step. About five minutes.'],
  ],
  12,
);

const why: Scene = {
  id: 'why',
  title: '1 · Why numbers at all?',
  dur: 30,
  actors: [
    box('chip', 60, 90, 360, 130, 'A chip can only', { tone: 'a', sub: 'add, multiply and compare\nnumbers', keys: enter(0.3) }),
    box('q', 460, 90, 760, 130, '“Is the sky blue?”', { tone: 'info', size: 32, keys: enter(4) }),
    chip('o1', 60, 270, 360, '🔡 letters? lists too long', 'bad', { size: 20, keys: enter(9) }),
    chip('o2', 460, 270, 360, '📚 words? far too many', 'bad', { size: 20, keys: enter(13) }),
    chip('o3', 860, 270, 360, '🧩 word pieces: tokens ✓', 'ok', { size: 20, keys: enter(18) }),
    para('p', 60, 380, 1160, 'The list of pieces stays fixed, around **100,000**, and any text can still be written with them.', 24, { keys: enter(22) }),
  ],
  say: [
    [0.3, 'Why numbers? Because a computer chip can only do arithmetic: add, multiply and compare numbers.'],
    [4, 'So our question, is the sky blue, has to become numbers first. But which numbers?'],
    [9, 'One number per letter? Then every sentence becomes a very long list, and single letters mean very little.'],
    [13, 'One number per word? There are millions of words, names and typos, and every new word would break it.'],
    [18, 'The answer is in between: word pieces, called tokens.'],
    [22, 'The list of pieces stays fixed, around a hundred thousand, and any text can still be written with them.'],
  ],
};

const TOK = ['Is', ' the', ' sky', ' blue', '?'];
const IDS = [3957, 279, 13180, 6437, 30];
const ids: Scene = {
  id: 'ids',
  title: '2 · Text → token IDs',
  dur: 30,
  actors: [
    ...TOK.map((p, k) => chip(`t${k}`, 60 + k * 235, 90, 215, `“${p}”`, 'b', { size: 22, keys: enter(0.5 + k * 0.4) })),
    ...[0, 1, 2, 3, 4].map((k) => arrow(`a${k}`, 167 + k * 235, 148, 167 + k * 235, 224, { keys: drawIn(7 + k * 0.3, 0.4) })),
    ...IDS.map((n, k) => chip(`i${k}`, 60 + k * 235, 230, 215, String(n), 'info', { size: 24, keys: enter(7.3 + k * 0.3) })),
    para('p1', 60, 330, 1160, '**How:** the tokenizer applies the merges it learned, then finds each piece in its list. The ID is just the row number.', 24, { keys: enter(12) }),
    para('p2', 60, 440, 1160, '**Why:** a fixed list turns any text, in any language, into a short list of whole numbers. (These IDs are made up.)', 24, { tone: 'ghost', keys: enter(20) }),
  ],
  say: [
    [0.3, 'Step one. The tokenizer splits the text into pieces: is, the, sky, blue, and the question mark. Notice that each space belongs to the piece after it.'],
    [7, 'Each piece is swapped for its ID number. These IDs are made up, but real ones look just like this.'],
    [12, 'How? The tokenizer applies the merge rules it learned from lots of text, then finds each piece in its list. The ID is simply the row number.'],
    [20, 'Why? A fixed list turns any text, in any language, into a short list of whole numbers.'],
  ],
};

const vectors: Scene = {
  id: 'vectors',
  title: '3 · IDs → vectors',
  dur: 36,
  actors: [
    box('bad', 60, 80, 560, 110, 'An ID carries no meaning', { tone: 'bad', sub: '13180 “sky” is not like 13181', keys: enter(0.3) }),
    box('tab', 660, 80, 560, 110, 'Embedding table', { tone: 'b', sub: 'one row of numbers per token\ne.g. 100,000 rows × 4,096 numbers', keys: enter(6) }),
    code('v', 60, 220, 1160, 130, 'sky    → [0.8, 0.1, 0.6, 0.2]\nblue   → [0.7, 0.2, 0.7, 0.1]\nbanana → [0.1, 0.9, 0.0, 0.7]', { size: 24, keys: enter(12) }),
    chip('s1', 60, 390, 560, '🟢 sky ↔ blue: similarity 0.98', 'ok', { size: 22, keys: enter(18) }),
    chip('s2', 660, 390, 560, '⚪ sky ↔ banana: similarity 0.26', 'info', { size: 22, keys: enter(21) }),
    para('p', 60, 480, 1160, '**Why:** related words end up close together, so the model can calculate with meaning.', 24, { keys: enter(25) }),
  ],
  say: [
    [0.3, 'Step two. An ID on its own means nothing. The ID for sky is not similar to the number right after it.'],
    [6, 'So each ID picks one row from a big table, called the embedding table. Each row is a list of numbers: a vector. A real model might have a hundred thousand rows, of about four thousand numbers each.'],
    [12, 'Here are tiny, made-up vectors with just four numbers each.'],
    [18, 'Sky and blue point in almost the same direction: similarity zero point nine eight.'],
    [21, 'Sky and banana do not: zero point two six.'],
    [25, 'Why vectors? Related words end up close together, so the model can calculate with meaning. The numbers in the table are learned during training.'],
  ],
};

const position: Scene = {
  id: 'position',
  title: '4 · Add the order',
  dur: 28,
  actors: [
    box('a', 60, 90, 560, 90, '“dog bites man”', { tone: 'info', size: 28, keys: enter(0.3) }),
    box('b', 660, 90, 560, 90, '“man bites dog”', { tone: 'warn', size: 28, keys: enter(2) }),
    para('p1', 60, 220, 1160, 'Same tokens, same vectors, opposite meaning. On their own, the vectors do not record order.', 24, { keys: enter(5) }),
    code('pc', 60, 320, 1160, 70, 'vector for “sky” + its position (3rd)  →  “sky, as the third token”', { size: 22, keys: enter(11) }),
    para('p2', 60, 430, 1160, '**How:** many modern models rotate each vector by an angle that depends on its position (RoPE). **Why:** so order can change meaning.', 24, { tone: 'ghost', keys: enter(17) }),
  ],
  say: [
    [0.3, 'Step three. Dog bites man, and man bites dog,'],
    [5, 'have the same tokens and the same vectors, but opposite meanings. On their own, the vectors do not record order.'],
    [11, 'So each vector also gets information about where it sits: first token, second token, third token.'],
    [17, 'How? Many modern models rotate each vector by an angle that depends on its position. This is called RoPE. Why? So that word order can change the meaning.'],
  ],
};

const ATT: [string, number][] = [
  ['Is', 11],
  ['the', 5],
  ['sky', 43],
  ['blue', 32],
  ['?', 9],
];
const attention: Scene = {
  id: 'attention',
  title: '5 · Attention: words look at each other',
  dur: 38,
  actors: [
    txt('h', 60, 70, 1160, 'Which words should “?” pay attention to?', 28, { weight: 700, keys: enter(0.3) }),
    code('f', 860, 130, 360, 170, 'score = query · key\nweights = softmax\nmix the values', { size: 22, keys: enter(4) }),
    ...ATT.flatMap(([w, p], k): Actor[] => [
      txt(`aw${k}`, 60, 140 + k * 62, 140, `“${w}”`, 24, { align: 'right', keys: enter(18 + k * 0.3) }),
      box(`ab${k}`, 220, 130 + k * 62, Math.max(p * 14, 70), 50, `${p}%`, { tone: k === 2 || k === 3 ? 'ok' : 'info', size: 20, keys: enter(18 + k * 0.3) }),
    ]),
    para('p', 60, 470, 1160, '**Why:** “blue” can be a colour or a mood. Context decides, and attention brings the context in. (Weights illustrative.)', 22, { keys: enter(26) }),
  ],
  say: [
    [0.3, 'Step four: attention. Now the words look at each other.'],
    [4, 'Each vector makes three new vectors. A query: what am I looking for? A key: what do I contain? And a value: what will I share?'],
    [10, 'How? The query of one word is multiplied with the key of every word, a dot product. A big result means a strong match. Softmax then turns these scores into weights that add up to one hundred percent.'],
    [18, 'Here, the question mark pays most attention to sky and blue. Then it takes a weighted mix of their values. These weights are illustrative.'],
    [26, 'Why? Blue can be a colour or a mood. Context decides, and attention is how context flows between words.'],
  ],
};

const LAYERS = ['layer 1', 'layer 2', 'layer 3', '…', 'layer 80'];
const layers: Scene = {
  id: 'layers',
  title: '6 · Many layers deep',
  dur: 32,
  actors: [
    ...LAYERS.map((l, k) =>
      box(`L${k}`, 60 + k * 235, 90, 210, 150, l, {
        tone: k === 3 ? 'info' : 'b',
        size: 24,
        sub: k === 3 ? '' : 'attention\n+ feed-forward',
        keys: [...enter(0.3 + k * 0.3), at(3 + k * 1.2, { glow: true }), at(4.2 + k * 1.2, { glow: false })],
      }),
    ),
    para('p1', 60, 290, 1160, '**How:** attention mixes in context, then a feed-forward network applies what was learned, and the result is added to the vector.', 24, { keys: enter(6) }),
    para('p2', 60, 400, 1160, '**Why so many?** Roughly: early layers handle spelling and grammar, later layers meaning and facts.', 24, { tone: 'ghost', keys: enter(15) }),
    para('p3', 60, 490, 1160, 'At the end, the last token’s vector holds what is needed to guess the next token.', 24, { tone: 'ok', keys: enter(22) }),
  ],
  say: [
    [0.3, 'Step five. Attention is one part of a layer, and big models stack dozens of layers, sometimes around a hundred.'],
    [6, 'How? In each layer, attention mixes in context. Then a feed-forward network, a block of multiplications, applies what the model learned in training. The result is added to the vector, refining it a little.'],
    [15, 'Why so many? Roughly, early layers handle spelling and grammar, and later layers handle meaning and facts, like why the sky looks blue.'],
    [22, 'At the end, the vector of the last token holds everything needed to guess what comes next.'],
  ],
};

const scores: Scene = {
  id: 'scores',
  title: '7 · One score per token',
  dur: 28,
  actors: [
    box('v', 60, 90, 300, 110, 'Final vector', { tone: 'b', sub: 'of the last token', keys: enter(0.3) }),
    arrow('a', 366, 145, 524, 145, { text: '· every token', keys: drawIn(4) }),
    code('lg', 530, 70, 690, 190, '“ Yes”   4.0\n“ No”    1.5\n“ The”   1.0\n“ It”    0.5\n…  about 100,000 scores', { size: 22, keys: enter(5) }),
    para('p1', 60, 300, 1160, '**How:** a dot product of the final vector with every token’s vector. These raw scores are called **logits**.', 24, { keys: enter(9) }),
    para('p2', 60, 410, 1160, '**Why:** a high score means “this token fits well next”. It is the similarity idea again, used to predict.', 24, { tone: 'ghost', keys: enter(17) }),
  ],
  say: [
    [0.3, 'Step six. The final vector of the last token is compared with every token in the vocabulary.'],
    [5, 'The result is one score per token, about a hundred thousand scores. Yes gets four. No gets one and a half.'],
    [9, 'How? A dot product again, of the final vector with each token’s vector. These raw scores are called logits.'],
    [17, 'Why? A high score means this token fits well as the next one. It is the same idea as similarity, used to predict.'],
  ],
};

const PROB: [string, number][] = [
  [' Yes', 86],
  [' No', 7],
  [' The', 4],
  [' It', 3],
];
const pick: Scene = {
  id: 'pick',
  title: '8 · Scores → chances → one token',
  dur: 30,
  actors: [
    code('sm', 60, 80, 1160, 60, 'chance = e^score ÷ (sum of e^score for all tokens)      ← softmax', { size: 22, keys: enter(0.3) }),
    ...PROB.flatMap(([w, p], k): Actor[] => [
      txt(`pw${k}`, 60, 180 + k * 66, 140, `“${w}”`, 24, { align: 'right', keys: enter(6 + k * 0.4) }),
      box(`pb${k}`, 220, 170 + k * 66, Math.max(p * 9, 70), 50, `${p}%`, {
        tone: k === 0 ? 'ok' : 'info',
        size: 20,
        keys: [...enter(6 + k * 0.4), ...(k === 0 ? [at(16, { glow: true })] : [])],
      }),
    ]),
    chip('t0', 60, 470, 560, '🎯 temperature 0: always “ Yes”', 'info', { size: 22, keys: enter(16) }),
    chip('t1', 660, 470, 560, '🎲 higher: sometimes another', 'warn', { size: 22, keys: enter(19) }),
  ],
  say: [
    [0.3, 'Step seven. Softmax turns the scores into chances: raise e to the power of each score, then divide by the total.'],
    [6, 'A score of four becomes eighty-six percent for yes. No gets seven, the gets four, and it gets three.'],
    [12, 'Why chances? They add up to one hundred percent, so the model can choose, and in training it can be told exactly how wrong it was.'],
    [16, 'Then one token is picked. At temperature zero, always the top one.'],
    [19, 'At higher temperatures, sometimes another, which makes answers more varied.'],
  ],
};

const repeat: Scene = {
  id: 'repeat',
  title: '9 · Back to words, and repeat',
  dur: 32,
  actors: [
    chip('id', 60, 90, 300, '🔢 ID 7566', 'info', { size: 22, keys: enter(0.3) }),
    arrow('a1', 366, 116, 464, 116, { keys: drawIn(2, 0.4) }),
    chip('w', 470, 90, 300, '🔤 “ Yes”', 'ok', { size: 22, keys: enter(2.4) }),
    arrow('a2', 776, 116, 874, 116, { keys: drawIn(4, 0.4) }),
    chip('scr', 880, 90, 340, '🖥 on your screen', 'b', { size: 22, keys: enter(4.4) }),
    code('gen', 60, 190, 1160, 60, 'Yes', {
      size: 26,
      keys: [
        ...enter(8),
        at(8, { text: 'Yes' }),
        at(10, { text: 'Yes,' }),
        at(12, { text: 'Yes, on a clear day' }),
        at(14, { text: 'Yes, on a clear day, the sky looks blue.' }),
      ],
    }),
    arrow('back', 1000, 290, 240, 290, { tone: 'info', text: 'add the new token, run every step again', keys: drawIn(9, 1) }),
    chip('kv', 60, 350, 560, '⚡ KV cache: earlier tokens not redone', 'b', { size: 22, keys: enter(17) }),
    chip('end', 660, 350, 560, '🛑 until an end token', 'ok', { size: 22, keys: enter(21) }),
    para('p', 60, 450, 1160, 'If the assistant searches the web first, the pages it reads go through the very same steps.', 22, { tone: 'ghost', keys: enter(25) }),
  ],
  say: [
    [0.3, 'Step eight. The chosen ID is looked up in the same token list and turned back into text: yes. It appears on your screen straight away.'],
    [8, 'Then the new token is added to the end, and every step runs again for the next one: comma, on, a, clear, day.'],
    [17, 'How is that fast enough? A KV cache keeps the keys and values of earlier tokens, so only the new token is processed.'],
    [21, 'It stops when the model picks a special end token. Why one at a time? Because each word depends on the words before it.'],
    [25, 'And if the assistant searches the web first, the pages it reads go through these very same steps.'],
  ],
};

const recap = recapScene(
  [
    'Text → tokens → IDs (a fixed list)',
    'IDs → vectors (meaning as numbers)',
    '+ position, then attention and layers',
    'Final vector → scores → chances',
    'Pick one, back to text, repeat',
  ],
  [
    'Text becomes tokens and their IDs, from a fixed list.',
    'IDs become vectors, so meaning becomes numbers.',
    'Position is added, then attention and many layers refine them.',
    'The final vector becomes a score for every token, then chances.',
    'One token is picked, turned back into text, and it all repeats.',
  ],
  'Next: what happens when you ask an LLM to search the web.',
);

const spec: ExplainerSpec = {
  slug: 'words-to-numbers',
  title: 'From Words to Numbers',
  subtitle: 'and back to an answer',
  scenes: [intro, why, ids, vectors, position, attention, layers, scores, pick, repeat, recap],
};
export default spec;
