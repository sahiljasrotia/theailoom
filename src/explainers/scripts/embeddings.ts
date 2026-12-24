import { at, enter, move, type Actor, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, emo, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * Embeddings: a map of meaning, a three-number toy table, how vectors are learned from context,
 * directions that carry meaning, cosine similarity worked through, and semantic search.
 */

const intro = introScene(
  'How Meaning Becomes a Vector',
  'embeddings, from zero',
  'A map of meaning · learned from context · cosine similarity · search',
  '🗺️ 📍 📐 🔎',
  [
    [0.4, 'How can a list of numbers hold the meaning of a word, or a whole page? About five minutes.'],
    [5, 'The idea is a map. Things that mean similar things are placed close together.'],
  ],
);

const WORDS: [string, string, number, number][] = [
  ['cat', '🐱 cat', 250, 210],
  ['kit', '🐈 kitten', 330, 280],
  ['dog', '🐶 dog', 210, 330],
  ['tig', '🐯 tiger', 470, 160],
  ['car', '🚗 car', 900, 380],
  ['tru', '🚚 truck', 1000, 300],
  ['ban', '🍌 banana', 820, 140],
];

const map: Scene = {
  id: 'map',
  title: 'A map of meaning',
  dur: 30,
  actors: [
    panel('bg', 60, 70, 1160, 440, '', { tone: 'ghost', keys: enter(0.2) }),
    ...WORDS.map(([id, label, x, y], k): Actor => chip(id, x - 80, y, 170, label, k < 4 ? 'a' : k < 6 ? 'info' : 'c', { size: 22, keys: enter(1 + k * 0.6) })),
    txt('g1', 200, 420, 400, 'animals', 24, { tone: 'ghost', keys: enter(8) }),
    txt('g2', 820, 470, 300, 'vehicles', 24, { tone: 'ghost', keys: enter(9) }),
    para('p', 60, 530, 1160, 'Real embeddings have hundreds or thousands of dimensions instead of two.', 22, { tone: 'ghost', keys: enter(18) }),
  ],
  say: [
    [0.3, 'Imagine placing every word on a map, so that similar meanings sit close together.'],
    [8, 'Cat, kitten, dog and tiger gather in one area. Car and truck in another. Banana somewhere else.'],
    [13, 'A word’s position is just its coordinates: a list of numbers. That list is its **embedding**, or vector.'],
    [18, 'Our map has two dimensions so we can see it. Real embeddings have hundreds or thousands.'],
  ],
};

const table: Scene = {
  id: 'table',
  title: 'Numbers with meaning',
  dur: 30,
  actors: [
    code(
      't',
      160,
      90,
      960,
      220,
      '          animal   size   danger\ncat       0.9      0.2    0.2\ntiger     0.9      0.7    0.9\ntruck     0.0      0.9    0.4',
      { size: 30, keys: [...enter(0.3), at(7, { hl: 1 }), at(9, { hl: 2 }), at(14, { hl: 3 })] },
    ),
    para('p1', 160, 360, 960, 'cat and tiger share a strong “animal” number, so they sit close.', 26, { keys: enter(9) }),
    para('p2', 160, 440, 960, 'In real models, the dimensions have no names. Nobody chooses them.', 24, { tone: 'ghost', keys: enter(20) }),
  ],
  say: [
    [0.3, 'Pretend each dimension had a name: animal, size and danger.'],
    [7, 'A cat scores high on animal, low on size and danger. A tiger is high on all three.'],
    [14, 'A truck: not an animal, very big. So cat and tiger are closer to each other than either is to the truck.'],
    [20, 'In a real model, the dimensions have no names, and nobody chooses them. They are learned.'],
  ],
};

const learned: Scene = {
  id: 'learned',
  title: 'Learned from context',
  dur: 36,
  actors: [
    code('s1', 60, 90, 1160, 60, 'the ___ sat on the mat and purred', { size: 28, keys: enter(0.3) }),
    chip('c1', 380, 170, 220, 'cat', 'a', { keys: enter(3) }),
    chip('c2', 640, 170, 220, 'kitten', 'a', { keys: enter(3.5) }),
    para('p1', 60, 260, 1160, 'Words that fit the same gaps are pushed towards each other.', 26, { keys: enter(7) }),
    chip('a', 160, 360, 220, 'cat', 'a', { keys: [...enter(12), ...move(16, 420, 360, 2)] }),
    chip('b', 900, 360, 220, 'kitten', 'a', { keys: [...enter(12), ...move(16, 660, 360, 2)] }),
    emo('start', 540, 440, '🎲 → 🧲', 40, { w: 200, keys: enter(12.5) }),
    para('p2', 60, 520, 1160, '“You shall know a word by the company it keeps.” (J. R. Firth, 1957)', 22, { tone: 'ghost', keys: enter(26) }),
  ],
  say: [
    [0.3, 'So where do the numbers come from? From context.'],
    [3, 'Cat and kitten fit the same gaps: the something sat on the mat and purred.'],
    [7, 'Training predicts missing or next words. Words that keep fitting the same gaps get pushed towards each other.'],
    [12, 'Every vector starts random. After billions of sentences, the map arranges itself.'],
    [26, 'A linguist put it neatly in 1957: you shall know a word by the company it keeps.'],
  ],
};

const directions: Scene = {
  id: 'directions',
  title: 'Directions carry meaning',
  dur: 28,
  actors: [
    chip('man', 140, 380, 200, 'man', 'info', { keys: enter(0.3) }),
    chip('king', 140, 140, 200, 'king', 'info', { keys: enter(1) }),
    chip('woman', 760, 380, 200, 'woman', 'd', { keys: enter(2) }),
    chip('queen', 760, 140, 200, 'queen', 'd', { keys: enter(12) }),
    arrow('a1', 240, 374, 240, 198, { tone: 'ok', text: 'royalty', keys: drawIn(5) }),
    arrow('a2', 860, 374, 860, 198, { tone: 'ok', text: 'royalty', keys: drawIn(9) }),
    code('c', 360, 470, 560, 70, 'king − man + woman ≈ queen', { size: 28, keys: enter(15) }),
  ],
  say: [
    [0.3, 'The map has structure. Going from man to king is a direction, roughly: add royalty.'],
    [9, 'Start at woman, move in the same direction…'],
    [12, '…and you land near queen. word2vec showed this in 2013.'],
    [15, 'King minus man plus woman is close to queen. Meaning has become geometry.'],
  ],
};

const cosine: Scene = {
  id: 'cosine',
  title: 'Measuring closeness',
  dur: 36,
  actors: [
    box('def', 60, 80, 1160, 100, 'Cosine similarity: compare the directions', { tone: 'b', sub: '1 = same direction · 0 = unrelated · −1 = opposite', keys: enter(0.3) }),
    code('ab', 60, 220, 1160, 60, 'a = [0.6, 0.8]   b = [0.8, 0.6]     a·b = 0.48 + 0.48 = 0.96', { size: 26, keys: enter(7) }),
    chip('r1', 900, 290, 320, 'very similar', 'ok', { keys: enter(10) }),
    code('ac', 60, 370, 1160, 60, 'a = [0.6, 0.8]   c = [0.8, −0.6]    a·c = 0.48 − 0.48 = 0.00', { size: 26, keys: enter(14) }),
    chip('r2', 900, 440, 320, 'unrelated', 'warn', { keys: enter(17) }),
    para('p', 60, 520, 1160, 'For vectors of length 1, it is just: multiply matching numbers, then add.', 22, { tone: 'ghost', keys: enter(22) }),
  ],
  say: [
    [0.3, 'To measure how close two meanings are, we usually compare directions, with **cosine similarity**. One means the same direction, zero means unrelated.'],
    [7, 'For vectors of length one, it is simple. Multiply matching numbers and add them up. Here: zero point four eight plus zero point four eight.'],
    [10, 'Zero point nine six: very similar.'],
    [14, 'Now a different vector. Zero point four eight minus zero point four eight is zero.'],
    [17, 'Unrelated.'],
    [22, 'That one calculation powers search, recommendations and retrieval for chatbots.'],
  ],
};

const search: Scene = {
  id: 'search',
  title: 'Search by meaning',
  dur: 34,
  actors: [
    box('q', 60, 90, 520, 100, '“How do I get my money back?”', { tone: 'info', size: 26, keys: enter(0.3) }),
    arrow('a', 586, 140, 694, 140, { text: 'embed', keys: drawIn(3) }),
    chip('v', 700, 114, 520, '[0.12, −0.08, 0.31, …]', 'b', { size: 22, keys: enter(3.5) }),
    chip('d1', 60, 260, 560, '📄 Refund policy · 0.89', 'ok', { keys: [...enter(9), at(11, { glow: true })] }),
    chip('d2', 660, 260, 560, '📄 Shipping times · 0.41', 'warn', { keys: enter(9.5) }),
    chip('d3', 60, 340, 560, '📄 Office address · 0.05', 'ghost', { keys: enter(10) }),
    para('p', 60, 440, 1160, 'Not a single shared word, yet the right page wins. Same model for documents and questions!', 26, { keys: enter(16) }),
  ],
  say: [
    [0.3, 'Text embedding models turn a whole sentence or page into one vector. Ask: how do I get my money back?'],
    [9, 'Compare that vector with the vectors of your documents. The refund policy scores highest.'],
    [16, 'They don’t share a single word, but they mean the same thing. One rule: embed documents and questions with the same model, or the maps won’t match.'],
    [26, 'Storing millions of these vectors and searching them fast is the job of a vector database.'],
  ],
};

const recap = recapScene(
  [
    'An embedding is coordinates on a map of meaning',
    'Dimensions are learned, not named',
    'Context pushes similar words together',
    'Directions carry meaning: king − man + woman ≈ queen',
    'Cosine similarity finds what means the same',
  ],
  [
    'An embedding is a list of coordinates on a map of meaning.',
    'Its dimensions are learned by training, not named by people.',
    'Words that appear in similar contexts end up close together.',
    'Directions on the map carry meaning, like the step from man to king.',
    'And cosine similarity finds text that means the same, even with different words.',
  ],
  'Next: attention, the idea behind the transformer.',
);

const spec: ExplainerSpec = {
  slug: 'embeddings',
  title: 'How Meaning Becomes a Vector',
  subtitle: 'embeddings, from zero',
  scenes: [intro, map, table, learned, directions, cosine, search, recap],
};
export default spec;
