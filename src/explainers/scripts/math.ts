import { at, enter, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, type Scene } from '../kit';

/*
 * The math behind ML: vectors, the dot product, matrices and shapes, derivatives as slopes, the gradient
 * and the update rule, and the chain rule that backprop is built on.
 */

const intro = introScene(
  'The Math Behind ML',
  'just the parts you need',
  'Vectors · dot products · matrices · slopes',
  '📐 ➡️ 🧮 ⛰️',
  [
    [0.4, 'You do not need to be a mathematician to understand machine learning.'],
    [4.5, 'You need about five ideas, and here they are, in about four minutes.'],
  ],
);

const vectors: Scene = {
  id: 'vectors',
  title: 'Everything is a list of numbers',
  dur: 30,
  actors: [
    chip('h', 60, 80, 1160, '🏠 a house  →  [120 m², 3 bedrooms, 12 years old]', 'info', { size: 24, keys: enter(0.3) }),
    chip('w', 60, 160, 1160, '💬 a word  →  [0.21, −1.3, 0.74, …]  768 numbers', 'info', { size: 24, keys: enter(6) }),
    chip('i', 60, 240, 1160, '🖼️ a photo  →  [the brightness of every pixel]', 'info', { size: 24, keys: enter(11) }),
    para('p', 60, 350, 1160, 'A list of numbers is a vector: a point, or an arrow, in space.', 28, { keys: enter(16) }),
    para('q', 60, 440, 1160, 'Models only ever see vectors.', 24, { tone: 'ghost', keys: enter(23) }),
  ],
  say: [
    [0.3, 'To a model, everything is a list of numbers. A house might be its size, its number of bedrooms, and its age.'],
    [6, 'A word becomes a list of hundreds of numbers that capture its meaning.'],
    [11, 'A photo is the brightness of every pixel.'],
    [16, 'A list of numbers like this is called a vector. You can picture it as a point, or an arrow, in space.'],
    [23, 'Whatever the data is, the model only ever sees vectors.'],
  ],
};

const dot: Scene = {
  id: 'dot',
  title: 'The dot product',
  dur: 34,
  actors: [
    code('c', 60, 70, 700, 170, 'a = [1, 2, 3]\nb = [4, 5, 6]\na · b = 1×4 + 2×5 + 3×6 = 32', {
      size: 26,
      keys: [...enter(0.3), at(3, { hl: 2 })],
    }),
    chip('n', 60, 290, 1160, '🧠 a neuron: weights · inputs = a weighted sum', 'ok', { size: 24, keys: enter(11) }),
    chip('s', 60, 370, 1160, '🧭 similarity: arrows pointing the same way give a big number', 'ok', { size: 24, keys: enter(17) }),
    chip('t', 60, 450, 1160, '🔍 attention in transformers: dot products between words', 'ok', { size: 24, keys: enter(25) }),
  ],
  say: [
    [0.3, 'The most important operation in machine learning is the dot product.'],
    [3, 'Multiply the matching numbers, and add them up. One times four, plus two times five, plus three times six: thirty-two.'],
    [11, 'A neuron is exactly this: its weights dotted with its inputs, a weighted sum.'],
    [17, 'It also measures similarity. Two arrows pointing the same way give a big number; arrows at right angles give zero.'],
    [25, 'That is how search finds similar meanings, and how attention in a transformer decides which words matter to each other.'],
  ],
};

const matrix: Scene = {
  id: 'matrix',
  title: 'Matrices: many dot products at once',
  dur: 36,
  actors: [
    code('c', 60, 70, 1160, 150, 'W = [[1, 0, 2],      x = [1, 2, 3]\n     [0, 1, 1]]\nW x = [1 + 0 + 6,  0 + 2 + 3] = [7, 5]', {
      size: 24,
      keys: [...enter(0.3), at(6, { hl: 2 })],
    }),
    para('l', 60, 250, 1160, 'A layer of a neural network:  y = W x + b', 28, { keys: enter(13) }),
    panel('sh', 60, 330, 1160, 190, 'Shapes must line up', { tone: 'warn', keys: enter(20) }),
    para('st', 90, 395, 1100, '(32 × 784)  ·  (784 × 128)  →  (32 × 128)\n32 images of 784 pixels become 32 lists of 128 features.', 24, { keys: enter(21) }),
  ],
  say: [
    [0.3, 'A matrix is a grid of numbers. Multiplying a matrix by a vector does one dot product per row.'],
    [6, 'Here, three numbers go in and two come out: seven and five. So a matrix transforms one vector into another.'],
    [13, 'A layer of a neural network is exactly this: multiply by a weight matrix, add a bias, then apply an activation.'],
    [20, 'The one rule to remember is shapes. The inner sizes must match: a batch of thirty-two images of seven hundred and eighty-four pixels, times a seven hundred and eighty-four by one hundred and twenty-eight matrix, gives thirty-two lists of one hundred and twenty-eight features.'],
  ],
};

const slope: Scene = {
  id: 'slope',
  title: 'Derivatives: the slope',
  dur: 32,
  actors: [
    code('c', 60, 70, 700, 160, 'f(x) = x²      slope f′(x) = 2x\nat x = 3:  slope 6   → steep\nat x = 0:  slope 0   → flat, the bottom', {
      size: 24,
      keys: [...enter(0.3), at(6, { hl: 1 }), at(11, { hl: 2 })],
    }),
    box('blind', 820, 70, 400, 160, '🙈 ⛰️', { tone: 'b', size: 60, keys: enter(16) }),
    para('p', 60, 290, 1160, 'Blindfolded on a hill, you can still feel which way is downhill.', 28, { keys: enter(16) }),
    para('q', 60, 390, 1160, 'The slope tells you how much the output changes when you nudge the input.', 24, { tone: 'ghost', keys: enter(24) }),
  ],
  say: [
    [0.3, 'Calculus gives us the derivative: the slope of a function at a point. For x squared, the slope is two x.'],
    [6, 'At x equals three, the slope is six: the curve is steep there.'],
    [11, 'At x equals zero, the slope is zero: flat ground, the bottom of the curve.'],
    [16, 'Imagine standing blindfolded on a hill. You cannot see the valley, but you can feel the slope under your feet, so you know which way is down.'],
    [24, 'That is all a derivative is: how much the output changes when you nudge the input a little.'],
  ],
};

const gradient: Scene = {
  id: 'gradient',
  title: 'The gradient points uphill',
  dur: 32,
  actors: [
    chip('g', 60, 80, 1160, '∇ gradient = one slope for every weight in the model', 'info', { size: 24, keys: enter(0.3) }),
    chip('u', 60, 160, 1160, '⬆️ it points in the direction where the loss rises fastest', 'warn', { size: 24, keys: enter(7) }),
    code('c', 60, 250, 1160, 90, 'new weights = old weights − learning rate × gradient', { size: 26, keys: [...enter(13), at(14, { hl: 0 })] }),
    para('p', 60, 390, 1160, 'This one line trains everything from a straight line to GPT.', 28, { tone: 'ok', keys: enter(22) }),
  ],
  say: [
    [0.3, 'A real model has millions of weights. The gradient is simply one slope for each of them, stacked into one long vector.'],
    [7, 'It points in the direction where the loss, the error, goes up fastest.'],
    [13, 'So we step the other way. New weights equal the old weights, minus a small learning rate, times the gradient. That is gradient descent.'],
    [22, 'This one line trains everything, from a simple straight line fit to GPT.'],
  ],
};

const chain: Scene = {
  id: 'chain',
  title: 'The chain rule',
  dur: 36,
  actors: [
    code('c', 60, 70, 1160, 150, 'y = (3x + 1)²       let u = 3x + 1, so y = u²\ndy/dx = dy/du × du/dx = 2u × 3', {
      size: 24,
      keys: [...enter(0.3), at(7, { hl: 1 })],
    }),
    ...['input', 'layer 1', 'layer 2', 'layer 3', 'loss'].map((t, k) =>
      box(`b${k}`, 60 + k * 240, 290, 200, 90, t, { tone: k === 4 ? 'warn' : 'b', size: 24, keys: enter(15 + k * 0.4) }),
    ),
    ...[0, 1, 2, 3].map((k) => arrow(`a${k}`, 260 + k * 240, 335, 300 + k * 240, 335, { keys: drawIn(16 + k * 0.4, 0.3) })),
    para('p', 60, 430, 1160, 'Backprop: multiply the local slopes, backwards from the loss.', 26, { tone: 'ok', keys: enter(23) }),
  ],
  say: [
    [0.3, 'The last idea is the chain rule. When one thing depends on another, which depends on another, you multiply the slopes along the chain.'],
    [7, 'Here, the slope of y is two u, times three.'],
    [15, 'A neural network is one long chain: the input flows through layer after layer, and ends in the loss.'],
    [23, 'So to find how the loss depends on every weight, we multiply the local slopes backwards from the loss. That is backpropagation, and it is just the chain rule.'],
  ],
};

const recap = recapScene(
  [
    'Data becomes vectors: lists of numbers',
    'Dot product: multiply and add → weighted sums, similarity',
    'Matrix × vector: a layer; inner shapes must match',
    'Derivative: the slope, how output changes',
    'Gradient: every slope at once; step the other way',
    'Chain rule: multiply slopes backwards → backprop',
  ],
  [
    'Data becomes vectors: lists of numbers.',
    'The dot product multiplies and adds, giving weighted sums and similarity.',
    'A matrix times a vector is a layer, and the inner shapes must match.',
    'A derivative is a slope: how the output changes when you nudge the input.',
    'The gradient holds every slope at once, and we step the other way.',
    'And the chain rule multiplies slopes backwards, which is backpropagation.',
  ],
  'Next: the probability behind machine learning.',
);

const spec: ExplainerSpec = {
  slug: 'math',
  title: 'The Math Behind ML',
  subtitle: 'just the parts you need',
  scenes: [intro, vectors, dot, matrix, slope, gradient, chain, recap],
};
export default spec;
