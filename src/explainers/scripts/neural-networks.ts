import { at, enter, type Actor, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * Neural networks from zero: one neuron with numbers, why activations matter, layers that learn
 * features, the forward pass, backpropagation as blame assignment, and why depth needed GPUs.
 */

const intro = introScene(
  'Neural Networks',
  '& backpropagation',
  'Neurons · activations · layers · forward pass · backprop',
  '🧠 ➕ 📶 🔁',
  [
    [0.4, 'What is actually inside a neural network, and how does it learn? About five minutes.'],
    [5, 'It is just many simple calculators, stacked in layers, and one clever way of sharing out the blame.'],
  ],
);

const neuron: Scene = {
  id: 'neuron',
  title: 'One neuron',
  dur: 40,
  actors: [
    chip('x1', 60, 110, 200, 'x₁ = 2', 'info', { keys: enter(0.3) }),
    chip('x2', 60, 300, 200, 'x₂ = 1', 'info', { keys: enter(0.6) }),
    arrow('a1', 266, 136, 494, 210, { text: 'w₁ = 0.5', keys: drawIn(3) }),
    arrow('a2', 266, 326, 494, 250, { text: 'w₂ = −1', keys: drawIn(3.5) }),
    box('n', 500, 170, 260, 120, 'Σ + bias', { tone: 'b', sub: 'bias = 0.5', keys: enter(2) }),
    arrow('a3', 766, 230, 904, 230, { keys: drawIn(15) }),
    box('f', 910, 170, 300, 120, 'activation', { tone: 'ok', sub: 'ReLU: negatives → 0', keys: enter(15) }),
    code('c', 60, 420, 1160, 110, '0.5 × 2  +  (−1) × 1  +  0.5  =  0.5   →   ReLU(0.5)  =  0.5', {
      size: 28,
      keys: [...enter(8), at(20, { hl: 0 })],
    }),
  ],
  say: [
    [0.3, 'Start with one artificial neuron. It receives numbers: here, two inputs, two and one.'],
    [3, 'Each input has a **weight**: how much this neuron cares about it. Here, half and minus one.'],
    [8, 'The neuron multiplies, adds everything up, and adds a **bias**. Half times two, minus one, plus a half: zero point five.'],
    [15, 'Then it passes the sum through an **activation**. The most common one, ReLU, keeps positives and turns negatives into zero.'],
    [24, 'That is all a neuron does. Weights and biases are the numbers training will adjust.'],
  ],
};

const why: Scene = {
  id: 'activation',
  title: 'Why the activation matters',
  dur: 28,
  actors: [
    panel('pl', 50, 80, 570, 330, 'Without it', { tone: 'bad', keys: enter(0.3) }),
    para('l1', 80, 150, 510, 'A line of a line of a line… is still a line.', 26, { keys: enter(1) }),
    para('l2', 80, 270, 510, '100 layers = 1 layer.', 30, { tone: 'bad', keys: enter(6) }),
    panel('pr', 660, 80, 570, 330, 'With it', { tone: 'ok', keys: enter(11) }),
    para('r1', 690, 150, 510, 'Each layer can bend the space.', 26, { keys: enter(11.5) }),
    para('r2', 690, 270, 510, 'Stack enough bends and you can draw almost any shape.', 26, { tone: 'ok', keys: enter(15) }),
  ],
  say: [
    [0.3, 'Why the activation? Without it, every layer is just multiplying and adding.'],
    [6, 'And a line of a line is still a line. A hundred layers would collapse into one.'],
    [11, 'The activation adds a bend. Stack enough bends, and a network can draw almost any shape you need: curves, spirals, faces.'],
  ],
};

const COLS = [
  { x: 120, n: 3, label: 'input', tone: 'info' as const },
  { x: 440, n: 4, label: 'hidden 1', tone: 'b' as const },
  { x: 760, n: 4, label: 'hidden 2', tone: 'b' as const },
  { x: 1080, n: 2, label: 'output', tone: 'ok' as const },
];
const ny = (n: number, k: number) => 300 - ((n - 1) * 90) / 2 + k * 90;
const net: Actor[] = [
  ...COLS.flatMap((c, ci) => [
    txt(`lb${ci}`, c.x - 80, 60, 160, c.label, 22, { tone: 'ghost', keys: enter(0.3 + ci * 0.4) }),
    ...Array.from({ length: c.n }, (_, k) =>
      box(`n${ci}${k}`, c.x - 30, ny(c.n, k) - 30, 60, 60, '', { tone: c.tone, keys: [...enter(0.3 + ci * 0.4), at(7 + ci * 3, { glow: true }), at(9 + ci * 3, { glow: false })] }),
    ),
  ]),
  ...COLS.slice(0, -1).flatMap((c, ci) => {
    const d = COLS[ci + 1];
    const out: Actor[] = [];
    for (let i = 0; i < c.n; i++)
      for (let j = 0; j < d.n; j++)
        out.push(arrow(`e${ci}${i}${j}`, c.x + 32, ny(c.n, i), d.x - 34, ny(d.n, j), { tone: 'ghost', size: 14, keys: drawIn(1.5 + ci * 0.4, 0.5) }));
    return out;
  }),
];

const layers: Scene = {
  id: 'layers',
  title: 'Layers and the forward pass',
  dur: 36,
  actors: [
    ...net,
    para('p', 60, 485, 1160, 'Early layers find simple patterns; later layers combine them. Nobody assigns these roles.', 24, { keys: enter(22) }),
  ],
  say: [
    [0.3, 'Now connect neurons in layers. Every neuron in one layer feeds every neuron in the next.'],
    [7, 'Data flows left to right: this is the **forward pass**. Inputs go in, each layer transforms them, and the output layer gives the answer.'],
    [16, 'This small network already has forty-six weights and biases. Modern language models have billions.'],
    [22, 'In an image model, early layers learn to spot edges, later layers eyes and wheels, the last ones whole faces.'],
    [29, 'Nobody assigns those roles. Training discovers them.'],
  ],
};

const backprop: Scene = {
  id: 'backprop',
  title: 'Backpropagation',
  dur: 44,
  actors: [
    ...net.map((a) => ({ ...a, keys: a.kind === 'box' ? [at(0, {}), at(10, { glow: true }), at(14, { glow: false })] : [] })),
    chip('loss', 880, 400, 330, 'loss = 0.8', 'bad', { keys: [...enter(1), at(30, { text: 'loss = 0.3', tone: 'ok' })] }),
    arrow('back', 1080, 480, 140, 480, { tone: 'bad', text: 'error flows backwards', keys: drawIn(6, 2) }),
  ],
  say: [
    [0.3, 'The output is wrong, so there is a loss. But which of the forty-six numbers caused it?'],
    [6, '**Backpropagation** answers that. It starts at the output and works backwards, layer by layer.'],
    [12, 'Using the chain rule from calculus, it works out for every single weight: if I nudged you, how much would the loss change?'],
    [22, 'That is the gradient. Then gradient descent nudges every weight a little in the direction that lowers the loss.'],
    [30, 'Forward pass, loss, backward pass, nudge. Repeat millions of times, and the loss falls.'],
    [37, 'The idea took off in 1986. It still trains every neural network today.'],
  ],
};

const deep: Scene = {
  id: 'deep',
  title: 'Why “deep” took so long',
  dur: 30,
  actors: [
    box('d1', 60, 90, 360, 150, 'Data', { tone: 'info', sub: 'millions of examples', keys: enter(0.3) }),
    box('d2', 460, 90, 360, 150, 'Compute', { tone: 'b', sub: 'GPUs: thousands of\nmultiplications at once', keys: enter(5) }),
    box('d3', 860, 90, 360, 150, 'Tricks', { tone: 'ok', sub: 'ReLU, good initialisation,\nnormalisation, residuals', keys: enter(11) }),
    para('p', 60, 320, 1160, 'With all three, networks with hundreds of layers train reliably.', 28, { keys: enter(18) }),
    para('p2', 60, 400, 1160, 'Transformers are neural networks too, with one extra idea: **attention**.', 28, { tone: 'ok', keys: enter(23) }),
  ],
  say: [
    [0.3, 'If the idea is from 1986, why did deep learning only take off around 2012? First, data: deep networks need millions of examples.'],
    [5, 'Second, compute. A network is mostly matrix multiplication, and GPUs do thousands of those at once.'],
    [11, 'Third, a set of tricks that keep training stable in very deep networks: ReLU, careful starting weights, normalisation and skip connections.'],
    [18, 'Together, they make networks with hundreds of layers train reliably.'],
    [23, 'Transformers, the networks behind ChatGPT, are built from these same parts, plus one more idea: attention.'],
  ],
};

const recap = recapScene(
  [
    'Neuron: weighted sum + bias → activation',
    'Activations let layers bend; stacks draw any shape',
    'Forward pass: inputs flow to an answer',
    'Backprop: share out the blame for the error',
    'Data + GPUs + tricks made depth work',
  ],
  [
    'A neuron takes a weighted sum, adds a bias, and applies an activation.',
    'Activations let each layer bend the space, so stacks can draw any shape.',
    'In the forward pass, inputs flow through the layers to an answer.',
    'Backpropagation shares out the blame for the error to every weight.',
    'And data, GPUs and a few tricks made deep networks practical.',
  ],
  'Next: the matrix math under backpropagation.',
);

const spec: ExplainerSpec = {
  slug: 'neural-networks',
  title: 'Neural Networks & Backpropagation',
  subtitle: 'neurons, layers and blame',
  scenes: [intro, neuron, why, layers, backprop, deep, recap],
};
export default spec;
