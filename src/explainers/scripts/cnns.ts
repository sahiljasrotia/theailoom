import { enter, type Actor, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * How AI sees images: an image as a grid of numbers, why plain layers fail, a convolution filter
 * with numbers, feature maps and pooling, the edges → parts → objects hierarchy, and what came next.
 */

const intro = introScene(
  'How AI Sees Images',
  'convolutional neural networks',
  'Pixels · filters · feature maps · pooling · layers of features',
  '🖼️ 🔍 🧱 🐱',
  [
    [0.4, 'How does a computer recognise a cat in a photo? It never sees a cat, only numbers.'],
    [5.5, 'Here is how convolutional networks turn those numbers into an answer, in about four minutes.'],
  ],
);

// a tiny 6×6 image: dark left half, bright right half (a vertical edge)
const IMG = [0, 0, 0, 9, 9, 9];
const cell = (id: string, x: number, y: number, v: number, t: number, extra: Partial<Actor> = {}): Actor =>
  box(id, x, y, 56, 56, String(v), { tone: v > 4 ? 'info' : 'ghost', size: 22, keys: enter(t), ...extra });

const pixels: Scene = {
  id: 'pixels',
  title: 'An image is numbers',
  dur: 32,
  actors: [
    ...Array.from({ length: 36 }, (_, k) => cell(`p${k}`, 80 + (k % 6) * 60, 90 + Math.floor(k / 6) * 60, IMG[k % 6], 0.3 + (k % 6) * 0.1)),
    para('a', 520, 100, 700, 'Each pixel is a brightness from 0 to 9 here (0 to 255 in real images).', 26, { keys: enter(4) }),
    para('b', 520, 220, 700, 'Colour images have three grids: red, green and blue.', 26, { keys: enter(11) }),
    para('c', 520, 320, 700, 'A small 224 × 224 photo is already 150,528 numbers.', 26, { tone: 'warn', keys: enter(17) }),
  ],
  say: [
    [0.3, 'To a computer, an image is a grid of numbers.'],
    [4, 'Each pixel is a brightness. Here we use zero to nine; real images use zero to two hundred and fifty five.'],
    [11, 'A colour image has three of these grids: red, green and blue.'],
    [17, 'Even a small photo, two hundred and twenty four pixels square, is over a hundred and fifty thousand numbers. This little one has a dark left half and a bright right half.'],
  ],
};

const dense: Scene = {
  id: 'dense',
  title: 'Why not a normal network?',
  dur: 30,
  actors: [
    panel('p1', 60, 80, 560, 280, 'Too many weights', { tone: 'bad', keys: enter(0.3) }),
    para('p1t', 90, 150, 500, '150,528 inputs × 1,000 neurons = 150 million weights, in the first layer alone.', 24, { keys: enter(0.8) }),
    panel('p2', 660, 80, 560, 280, 'Ignores layout', { tone: 'bad', keys: enter(9) }),
    para('p2t', 690, 150, 500, 'A cat in the corner and a cat in the centre look like totally different inputs.', 24, { keys: enter(9.5) }),
    para('p', 60, 410, 1160, 'Idea: use one small detector and **slide** it over the whole image.', 28, { tone: 'ok', keys: enter(19) }),
  ],
  say: [
    [0.3, 'Why not feed those numbers into an ordinary neural network? First, the size. One layer of a thousand neurons would need a hundred and fifty million weights.'],
    [9, 'Second, it ignores layout. A cat in the corner and a cat in the middle would look like completely different inputs, so it would have to learn cats everywhere separately.'],
    [19, 'The fix: one small detector that slides across the whole image, looking for the same pattern everywhere.'],
  ],
};

const filter: Scene = {
  id: 'filter',
  title: 'A filter slides over the image',
  dur: 46,
  actors: [
    ...Array.from({ length: 9 }, (_, k) => cell(`i${k}`, 80 + (k % 3) * 60, 120 + Math.floor(k / 3) * 60, [0, 0, 9][k % 3], 0.3)),
    txt('ix', 80, 310, 180, 'image patch', 22, { tone: 'ghost', keys: enter(0.3) }),
    txt('tm', 290, 180, 60, '×', 44, { keys: enter(4) }),
    ...Array.from({ length: 9 }, (_, k) =>
      box(`f${k}`, 380 + (k % 3) * 60, 120 + Math.floor(k / 3) * 60, 56, 56, ['−1', '0', '+1'][k % 3], { tone: 'a', size: 22, keys: enter(4) }),
    ),
    txt('fx', 380, 310, 180, 'filter (learned)', 22, { tone: 'ghost', keys: enter(4) }),
    arrow('eq', 580, 210, 680, 210, { keys: drawIn(12) }),
    box('out', 700, 160, 140, 100, '27', { tone: 'ok', size: 40, keys: enter(12.5) }),
    code('sum', 880, 140, 340, 140, '(−1×0 + 0×0 + 1×9)\n  × 3 rows = 27', { size: 22, keys: enter(13) }),
    para('p', 80, 380, 1140, 'Flat area → 0. Dark-to-bright edge → big number. This filter is a **vertical edge detector**.', 26, { keys: enter(22) }),
    para('q', 80, 470, 1140, 'Nobody designs the filters: training learns their nine numbers.', 26, { tone: 'ok', keys: enter(32) }),
  ],
  say: [
    [0.3, 'Take a three by three patch of the image.'],
    [4, 'And a three by three filter: minus one, zero, plus one, on every row.'],
    [12, 'Multiply each pair and add them up. Here we get twenty seven.'],
    [22, 'Over a flat area, the pluses and minuses cancel out to zero. Over a dark to bright edge, you get a big number. So this filter detects vertical edges.'],
    [32, 'Slide it over every position and you get a new grid, called a feature map. And nobody designs these filters. Training learns their numbers, just like any other weights.'],
  ],
};

const maps: Scene = {
  id: 'maps',
  title: 'Many filters, then pooling',
  dur: 34,
  actors: [
    ...['vertical edges', 'horizontal edges', 'diagonals', 'green blobs'].map((t, k) => chip(`m${k}`, 60, 80 + k * 70, 420, t, (['a', 'b', 'c', 'info'] as const)[k], { size: 24, keys: enter(0.3 + k * 1.2) })),
    txt('mx', 60, 370, 420, '64 filters → 64 feature maps', 22, { tone: 'ghost', keys: enter(5) }),
    code('pool', 560, 80, 300, 160, '1  3 │ 2  0\n4  2 │ 1  1\n────┼────\n0  1 │ 5  2\n2  0 │ 3  7', { size: 24, keys: enter(11) }),
    arrow('pa', 870, 160, 960, 160, { text: 'max', keys: drawIn(15) }),
    code('po', 980, 110, 200, 100, '4  2\n2  7', { size: 26, keys: enter(15.5) }),
    para('pp', 560, 300, 660, 'Pooling keeps the strongest signal in each 2 × 2 block: a quarter of the size, and a small shift no longer matters.', 24, { keys: enter(17) }),
  ],
  say: [
    [0.3, 'One layer has many filters, each looking for a different pattern: vertical edges, horizontal edges, diagonals, colours.'],
    [5, 'Sixty four filters give sixty four feature maps.'],
    [11, 'Then comes pooling. Split each map into two by two blocks.'],
    [15, 'And keep only the largest number in each.'],
    [17, 'The map shrinks to a quarter of its size, and if the cat moves by a pixel, the result barely changes.'],
  ],
};

const LAYERS = [
  { t: 'layer 1', s: 'edges, colours', e: '╱ ╲ │' },
  { t: 'layer 2', s: 'textures, corners', e: '🧶 🔳 📐' },
  { t: 'layer 3', s: 'parts', e: '👁️ 👂 🐾' },
  { t: 'layer 5', s: 'whole objects', e: '🐱 🚗 🌳' },
];

const deep: Scene = {
  id: 'deep',
  title: 'Edges → parts → objects',
  dur: 36,
  actors: [
    ...LAYERS.flatMap((l, k) => [
      box(`l${k}`, 40 + k * 310, 140, 270, 160, l.e, { tone: (['ghost', 'info', 'b', 'ok'] as const)[k], size: 34, sub: l.s, keys: enter(0.5 + k * 5) }),
      txt(`lt${k}`, 40 + k * 310, 100, 270, l.t, 22, { tone: 'ghost', keys: enter(0.5 + k * 5) }),
    ]),
    ...[0, 1, 2].map((k) => arrow(`la${k}`, 314 + k * 310, 220, 346 + k * 310, 220, { keys: drawIn(4.5 + k * 5, 0.4) })),
    para('p', 40, 360, 1200, 'Each layer combines the patterns found by the layer below. Later layers see a bigger area of the image.', 26, { keys: enter(21) }),
  ],
  say: [
    [0.5, 'Stack these layers and something remarkable happens. The first layer finds edges and colours.'],
    [5.5, 'The next combines edges into textures and corners.'],
    [10.5, 'Deeper layers combine those into parts: eyes, ears, paws.'],
    [15.5, 'And the last layers respond to whole objects.'],
    [21, 'Each layer builds on the one below, and sees a bigger area of the image. Nobody told it what an eye is. That structure comes from training on labelled photos.'],
  ],
};

const classify: Scene = {
  id: 'classify',
  title: 'From features to an answer',
  dur: 30,
  actors: [
    box('f', 60, 150, 320, 140, 'features', { tone: 'b', sub: 'cat ears, whiskers, fur…', keys: enter(0.3) }),
    arrow('a', 386, 220, 474, 220, { keys: drawIn(3) }),
    ...[
      ['cat', 92],
      ['fox', 5],
      ['dog', 2],
      ['car', 1],
    ].map(([n, p], k) =>
      chip(`c${k}`, 480, 110 + k * 66, Math.max((p as number) * 4, 130), `${n} ${p}%`, k === 0 ? 'ok' : 'ghost', { size: 22, keys: enter(3.5 + k * 0.3) }),
    ),
    para('p', 60, 410, 1160, 'Train on millions of labelled photos: each mistake nudges every filter through backpropagation.', 26, { keys: enter(11) }),
  ],
  say: [
    [0.3, 'At the end, the features go into a final layer that scores every class.'],
    [3.5, 'A softmax turns scores into probabilities: ninety two percent cat.'],
    [11, 'Training shows it millions of labelled photos. Each wrong guess nudges every filter a little, through backpropagation, exactly like any neural network.'],
  ],
};

const after: Scene = {
  id: 'after',
  title: 'Where it went next',
  dur: 30,
  actors: [
    chip('h1', 60, 90, 1160, '2012 · AlexNet: CNN + GPUs wins ImageNet by a huge margin', 'b', { keys: enter(0.3) }),
    chip('h2', 60, 170, 1160, 'Today: face unlock, medical scans, self-driving cameras', 'info', { keys: enter(7) }),
    chip('h3', 60, 250, 1160, 'Vision transformers: cut the image into patches, use attention', 'a', { keys: enter(13) }),
    para('p', 60, 350, 1160, 'Try it: the convolution playground lets you switch filters and see what each one picks up.', 26, { tone: 'ghost', keys: enter(21) }),
  ],
  say: [
    [0.3, 'In 2012, a CNN called AlexNet, trained on GPUs, won the ImageNet contest by a huge margin. That started the deep learning boom.'],
    [7, 'CNNs now power face unlock, medical scans and car cameras.'],
    [13, 'Newer vision transformers cut an image into patches and use attention instead, but the idea of learning features layer by layer remains.'],
    [21, 'You can try filters yourself in the playground.'],
  ],
};

const recap = recapScene(
  [
    'An image is a grid of numbers',
    'A small filter slides over it, finding one pattern',
    'Many filters → feature maps; pooling shrinks them',
    'Layers build edges → parts → objects',
    'Filters are learned from labelled photos',
  ],
  [
    'To a computer, an image is a grid of numbers.',
    'A small filter slides over it, looking for one pattern everywhere.',
    'Many filters make feature maps, and pooling shrinks them.',
    'Layer by layer, edges become parts, and parts become objects.',
    'And all the filters are learned from labelled photos.',
  ],
  'Next: how networks read sequences, like text and speech.',
);

const spec: ExplainerSpec = {
  slug: 'cnns',
  title: 'How AI Sees Images',
  subtitle: 'convolutional neural networks',
  scenes: [intro, pixels, dense, filter, maps, deep, classify, after, recap],
};
export default spec;
