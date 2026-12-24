import { at, enter, type Actor, type ExplainerSpec, type Tone } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, type Scene } from '../kit';

/*
 * How tokens are created: why not words or letters, byte pair encoding step by step on
 * "low low low lower lowest", applying the merges to new text, token IDs, and what it explains.
 */

const intro = introScene(
  'How Tokens Are Created',
  'text in, numbers out',
  'Subwords · byte pair encoding · IDs · costs and quirks',
  '🔤 ✂️ 🔢 🤖',
  [
    [0.4, 'A language model never sees letters or words. It sees numbers. Here is how text becomes those numbers.'],
    [5, 'The pieces it reads are called **tokens**, and they are created by counting.'],
  ],
);

const why: Scene = {
  id: 'why',
  title: 'Words, letters or pieces?',
  dur: 34,
  actors: [
    panel('w', 50, 80, 370, 340, 'Whole words', { tone: 'bad', keys: enter(0.3) }),
    para('wt', 80, 150, 310, 'Millions of them. A new word or a typo has no entry.', 24, { keys: enter(1) }),
    panel('c', 455, 80, 370, 340, 'Single letters', { tone: 'warn', keys: enter(7) }),
    para('ct', 485, 150, 310, 'A tiny list, but every text becomes very long and slow.', 24, { keys: enter(7.5) }),
    panel('s', 860, 80, 370, 340, 'Subword pieces', { tone: 'ok', keys: [...enter(14), at(16, { glow: true })] }),
    para('st', 890, 150, 310, 'Common words stay whole. Rare words split into known pieces.', 24, { keys: enter(14.5) }),
    chip('ex', 890, 330, 310, 'un · believ · able', 'ok', { size: 22, keys: enter(20) }),
  ],
  say: [
    [0.3, 'Why not give the model whole words? There are millions of them, and any new word or typo would have no entry.'],
    [7, 'Single letters? The list is tiny, but every text becomes very long, and models get slow.'],
    [14, 'The answer in between is **subword** pieces. Common words stay whole. Rare words are built from pieces the model already knows.'],
    [20, 'Unbelievable might become un, believ, able.'],
  ],
};

/** BPE board: the corpus shown as rows of symbols that merge */
const rows = (t0: number): Actor[] => [
  code(
    'corpus',
    60,
    90,
    760,
    210,
    'l o w\nl o w\nl o w\nl o w e r\nl o w e s t',
    {
      size: 30,
      keys: [
        ...enter(t0),
        at(t0 + 9, { text: 'lo w\nlo w\nlo w\nlo w e r\nlo w e s t' }),
        at(t0 + 17, { text: 'low\nlow\nlow\nlow e r\nlow e s t' }),
        at(t0 + 25, { text: 'low\nlow\nlow\nlowe r\nlowe s t' }),
      ],
    },
  ),
];

const MERGES: [string, string, string, number, Tone][] = [
  ['m1', 'l + o → lo  (5×)', '', 9, 'a'],
  ['m2', 'lo + w → low  (5×)', '', 17, 'b'],
  ['m3', 'low + e → lowe  (2×)', '', 25, 'c'],
];

const bpe: Scene = {
  id: 'bpe',
  title: 'Byte pair encoding',
  dur: 44,
  actors: [
    ...rows(0.3),
    panel('rules', 860, 90, 370, 360, 'Merges learned', { tone: 'info', keys: enter(0.5) }),
    ...MERGES.map(([id, label, , t, tone], k): Actor => chip(id, 880, 150 + k * 90, 330, label, tone, { size: 22, keys: enter(t - 1) })),
    para('p', 60, 340, 760, '“low” is now one token, found purely by counting.', 26, { tone: 'ok', keys: enter(33) }),
    para('p2', 60, 420, 760, 'Real tokenizers do this on bytes, over terabytes of text, until they have 50,000 – 250,000 tokens.', 22, {
      tone: 'ghost',
      keys: enter(38),
    }),
  ],
  say: [
    [0.3, 'Most models use **byte pair encoding**. Take some training text. Here: low, three times, lower, and lowest. Start from single characters.'],
    [8, 'Count every pair of neighbours. l followed by o appears five times, the most. So merge it into a new symbol, lo, and write the merge down.'],
    [16, 'Count again. lo followed by w also appears five times. Merge it: now low is a single symbol.'],
    [24, 'Count again. low followed by e appears twice. Merge that too.'],
    [33, 'Low is now one token, discovered without anyone knowing English. Just counting.'],
    [38, 'Real tokenizers do this over terabytes of text, until the list has fifty thousand to two hundred and fifty thousand tokens.'],
  ],
};

const use: Scene = {
  id: 'use',
  title: 'Turning text into IDs',
  dur: 36,
  actors: [
    box('in', 60, 80, 1160, 80, '“Tokens are fun!”', { tone: 'info', size: 34, keys: enter(0.3) }),
    arrow('a1', 640, 166, 640, 214, { text: 'apply the saved merges', keys: drawIn(4) }),
    ...['Tok', 'ens', ' are', ' fun', '!'].map((p, k) => chip(`p${k}`, 140 + k * 210, 220, 190, `“${p}”`, 'b', { keys: enter(5 + k * 0.4) })),
    arrow('a2', 640, 278, 640, 326, { text: 'look up each piece', keys: drawIn(12) }),
    ...[4421, 812, 527, 2523, 0].map((n, k) => chip(`n${k}`, 140 + k * 210, 332, 190, String(n), 'ok', { keys: enter(13 + k * 0.4) })),
    para('note', 60, 440, 1160, 'Notice: the space belongs to the word after it. The numbers here are made up; every model has its own list.', 22, {
      tone: 'ghost',
      keys: enter(20),
    }),
    para('note2', 60, 510, 1160, 'An ID has no meaning on its own: 527 is not “bigger” than 11. Meaning comes next, as vectors.', 22, { keys: enter(27) }),
  ],
  say: [
    [0.3, 'Now the tokenizer is fixed. Every time you send a message, it does the same thing.'],
    [4, 'It splits your text using the saved merges. Tokens are fun becomes: tok, ens, are, fun, and the exclamation mark.'],
    [12, 'Then each piece is looked up in the list and replaced by its number. These numbers are all the model receives.'],
    [20, 'Notice the space usually belongs to the word after it. And every model has its own list, so these numbers are just an example.'],
    [27, 'An ID has no meaning on its own. Meaning arrives in the next step, when each number is swapped for a vector.'],
  ],
};

const quirks: Scene = {
  id: 'quirks',
  title: 'What tokens explain',
  dur: 36,
  actors: [
    chip('q1', 60, 90, 560, '💰 price and limits count tokens', 'info', { keys: enter(0.3) }),
    para('q1t', 60, 160, 560, '1 token ≈ 4 characters of English', 22, { tone: 'ghost', keys: enter(1) }),
    chip('q2', 660, 90, 560, '🌍 some languages cost more', 'warn', { keys: enter(7) }),
    para('q2t', 660, 160, 560, 'text rare in training splits into more pieces', 22, { tone: 'ghost', keys: enter(7.5) }),
    chip('q3', 60, 260, 560, '🔤 counting letters is hard', 'bad', { keys: enter(14) }),
    para('q3t', 60, 330, 560, 'the model sees chunks, not letters', 22, { tone: 'ghost', keys: enter(14.5) }),
    chip('q4', 660, 260, 560, '🏷️ special tokens mark structure', 'b', { keys: enter(21) }),
    para('q4t', 660, 330, 560, 'start of message · end of text', 22, { tone: 'ghost', keys: enter(21.5) }),
    para('p', 60, 450, 1160, 'Try it: train your own tokenizer in the lesson’s playground.', 26, { tone: 'ok', keys: enter(28) }),
  ],
  say: [
    [0.3, 'Tokens explain a lot of LLM behaviour. Prices and context limits are counted in tokens. In English, one token is about four characters.'],
    [7, 'Languages that were rare in the tokenizer’s training text split into more pieces, so the same message can cost more.'],
    [14, 'Counting the letters in a word is surprisingly hard for a model, because it receives chunks, never letters.'],
    [21, 'And special tokens mark the structure of a chat: where a message starts, and where the text ends.'],
    [28, 'You can train a tokenizer yourself in the playground for this lesson.'],
  ],
};

const recap = recapScene(
  [
    'Models read numbers, not letters',
    'Subword tokens: common words whole, rare words in pieces',
    'BPE: merge the most frequent pair, repeat',
    'Text → pieces → IDs, and back again',
    'Tokens explain cost, languages and spelling quirks',
  ],
  [
    'Models read numbers, never letters.',
    'Subword tokens keep common words whole and split rare ones into known pieces.',
    'Byte pair encoding builds the list by merging the most frequent pair, again and again.',
    'Text becomes pieces, pieces become IDs, and the same list turns the output back into text.',
    'And tokens explain prices, language costs and spelling quirks.',
  ],
  'Next: how those numbers become meaning.',
);

const spec: ExplainerSpec = {
  slug: 'tokens',
  title: 'How Tokens Are Created',
  subtitle: 'text in, numbers out',
  scenes: [intro, why, bpe, use, quirks, recap],
};
export default spec;
