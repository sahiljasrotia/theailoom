import { at, enter, type ExplainerSpec } from '../engine';
import { box, chip, code, introScene, para, recapScene, txt, type Scene } from '../kit';

/*
 * Tensors and PyTorch: what a tensor is (shape, dtype, device), matrix multiplication shapes,
 * broadcasting, reshaping and permuting, autograd, and the five-line training loop.
 */

const intro = introScene(
  'Tensors & PyTorch',
  'where math becomes code',
  'Shapes · broadcasting · autograd · the training loop',
  '🧊 🔥 📐 🔁',
  [
    [0.4, 'Every modern model, from image classifiers to GPT, is built from one data structure: the tensor.'],
    [5.5, 'Here is how tensors work in PyTorch, and how to stop fighting shape errors, in about four minutes.'],
  ],
  11,
);

const DIMS: [string, string][] = [
  ['7', 'scalar ()'],
  ['[7, 2, 9]', 'vector (3,)'],
  ['a grid', 'matrix (3, 4)'],
  ['a stack of grids', '3-D (2, 3, 4)'],
];

const tensor: Scene = {
  id: 'tensor',
  title: 'What a tensor is',
  dur: 34,
  actors: [
    ...DIMS.map(([a, b], k) => box(`d${k}`, 60 + k * 295, 80, 250, 120, `${a}\n${b}`, { tone: 'b', size: 22, keys: enter(0.3 + k * 1.5) })),
    chip('img', 60, 250, 1160, '🖼️ a batch of photos: (32, 3, 224, 224) = images, colours, height, width', 'info', { size: 22, keys: enter(8) }),
    chip('txt', 60, 330, 1160, '💬 a batch of text: (8, 512, 768) = sentences, tokens, features', 'info', { size: 22, keys: enter(15) }),
    para('p', 60, 430, 1160, 'Every tensor has a shape, a number type, and a device (CPU or GPU).', 26, { keys: enter(22) }),
  ],
  say: [
    [0.3, 'A tensor is a grid of numbers with any number of dimensions. A single number, a vector, a matrix, a stack of matrices, and so on.'],
    [8, 'A batch of photos is four-dimensional: thirty-two images, three colour channels, and the height and width in pixels.'],
    [15, 'A batch of text is three-dimensional: sentences, tokens, and the features of each token.'],
    [22, 'Every tensor also has a number type, like thirty-two bit floats, and a device: the CPU, or a GPU. Two tensors must be on the same device to work together.'],
  ],
};

const matmul: Scene = {
  id: 'matmul',
  title: 'Shapes must line up',
  dur: 32,
  actors: [
    code('c', 60, 70, 1160, 150, 'x: (32, 784)    W: (784, 128)\nx @ W  →  (32, 128)         ✓ inner sizes match\nx @ x  →  RuntimeError: shapes cannot be multiplied', {
      size: 24,
      keys: [...enter(0.3), at(4, { hl: 1 }), at(12, { hl: 2 })],
    }),
    para('p', 60, 270, 1160, 'Write the shape next to every line. Most bugs are shape bugs.', 28, { keys: enter(19) }),
    para('q', 60, 360, 1160, 'print(x.shape) is the most useful debugging tool in deep learning.', 24, { tone: 'ghost', keys: enter(25) }),
  ],
  say: [
    [0.3, 'Matrix multiplication only works when the inner sizes match.'],
    [4, 'Thirty-two rows of seven hundred and eighty-four, times seven hundred and eighty-four by one hundred and twenty-eight, gives thirty-two rows of one hundred and twenty-eight.'],
    [12, 'Get the order wrong, and PyTorch stops with an error saying the shapes cannot be multiplied.'],
    [19, 'A good habit: write the expected shape next to every line. Most deep learning bugs are shape bugs.'],
    [25, 'And printing the shape is the most useful debugging tool you have.'],
  ],
};

const broadcast: Scene = {
  id: 'broadcast',
  title: 'Broadcasting',
  dur: 36,
  actors: [
    code('c', 60, 70, 1160, 150, '(32, 128)  +  (128,)   →  (32, 128)     bias added to every row\n(32, 1)    −  (32,)    →  (32, 32)     silent bug!', {
      size: 22,
      keys: [...enter(0.3), at(1, { hl: 0 }), at(18, { hl: 1 })],
    }),
    chip('r', 60, 260, 1160, '📐 rule: line shapes up from the right; each pair must be equal, or one of them 1', 'info', { size: 22, keys: enter(9) }),
    para('p', 60, 370, 1160, 'Broadcasting saves loops, but can also hide mistakes. Check the result’s shape.', 26, { keys: enter(27) }),
  ],
  say: [
    [0.3, 'Broadcasting lets PyTorch combine tensors of different shapes. Add a bias of one hundred and twenty-eight numbers to a batch of thirty-two rows, and it is added to every row, with no loop.'],
    [9, 'The rule: line up the shapes from the right. Each pair of sizes must be equal, or one of them must be one, which gets stretched.'],
    [18, 'But it can bite. Subtract a column of thirty-two from a flat vector of thirty-two, and you silently get a thirty-two by thirty-two grid, with no error at all.'],
    [27, 'So broadcasting saves loops, but always check the shape of the result.'],
  ],
};

const reshape: Scene = {
  id: 'reshape',
  title: 'Reshaping',
  dur: 32,
  actors: [
    chip('v', 60, 80, 1160, '🧱 reshape / view: same numbers, new shape   (4, 6) → (2, 12)', 'info', { size: 22, keys: enter(0.3) }),
    chip('p', 60, 160, 1160, '🔄 permute: reorder the axes   (H, W, C) → (C, H, W)', 'info', { size: 22, keys: enter(7) }),
    chip('s', 60, 240, 1160, '➕ unsqueeze / squeeze: add or remove a size-1 axis   (3,) → (1, 3)', 'info', { size: 22, keys: enter(14) }),
    chip('c', 60, 320, 1160, '🧩 cat joins along an axis · stack adds a new one', 'info', { size: 22, keys: enter(20) }),
    txt('t', 60, 420, 1160, 'Total number of elements never changes.', 24, { tone: 'ghost', keys: enter(26) }),
  ],
  say: [
    [0.3, 'Reshape, or view, keeps the same numbers in the same order, but arranges them into a new shape.'],
    [7, 'Permute reorders the axes. Images often load as height, width, colour, but PyTorch wants colour first.'],
    [14, 'Unsqueeze adds an axis of size one, for example to turn a single example into a batch of one. Squeeze removes it.'],
    [20, 'Cat joins tensors along an existing axis; stack creates a new axis.'],
    [26, 'Through all of this, the total number of elements never changes.'],
  ],
};

const autograd: Scene = {
  id: 'autograd',
  title: 'Autograd',
  dur: 30,
  actors: [
    code('c', 60, 70, 1160, 190, 'w = torch.tensor(1.0, requires_grad=True)\nloss = (w * 2 - 10) ** 2\nloss.backward()\nw.grad   →  -32.0', {
      size: 24,
      keys: [...enter(0.3), at(1, { hl: 0 }), at(6, { hl: 1 }), at(10, { hl: 2 }), at(15, { hl: 3 })],
    }),
    para('p', 60, 310, 1160, 'PyTorch records every operation, then runs the chain rule backwards for you.', 26, { keys: enter(21) }),
  ],
  say: [
    [0.3, 'Now the magic part: autograd. Mark a tensor as needing gradients.'],
    [6, 'Compute a loss with ordinary maths.'],
    [10, 'Call backward.'],
    [15, 'And the gradient appears: minus thirty-two, the same number you would get by hand.'],
    [21, 'PyTorch records every operation as you go, then runs the chain rule backwards for you. You never write a derivative.'],
  ],
};

const loop: Scene = {
  id: 'loop',
  title: 'The training loop',
  dur: 36,
  actors: [
    code('c', 60, 70, 1160, 230, 'for x, y in loader:\n    pred = model(x)\n    loss = loss_fn(pred, y)\n    opt.zero_grad()\n    loss.backward()\n    opt.step()', {
      size: 24,
      keys: [...enter(0.3), at(1, { hl: 0 }), at(4, { hl: 1 }), at(7, { hl: 2 }), at(10, { hl: 3 }), at(16, { hl: 4 }), at(19, { hl: 5 })],
    }),
    chip('t', 60, 340, 1160, '🧪 first, make the model memorise one small batch. If it cannot, there is a bug.', 'ok', { size: 22, keys: enter(25) }),
  ],
  say: [
    [0.3, 'Every PyTorch training loop has the same shape. Take a batch of inputs and labels.'],
    [4, 'Make predictions.'],
    [7, 'Measure the loss.'],
    [10, 'Clear the old gradients, because PyTorch adds them up otherwise. Forgetting this is a classic bug.'],
    [16, 'Run backward to get new gradients.'],
    [19, 'And let the optimiser take a step. Repeat, thousands of times.'],
    [25, 'A great first test: make the model memorise one small batch. If the loss will not drop to near zero, something is broken.'],
  ],
};

const recap = recapScene(
  [
    'A tensor: a grid of numbers with a shape, type and device',
    'Matrix multiply: inner sizes must match',
    'Broadcasting: align from the right; check result shapes',
    'Reshape, permute, squeeze: same numbers, new layout',
    'Autograd records operations and runs backprop for you',
    'Loop: predict, loss, zero grads, backward, step',
  ],
  [
    'A tensor is a grid of numbers, with a shape, a number type and a device.',
    'For matrix multiplication, the inner sizes must match.',
    'Broadcasting lines shapes up from the right, so check the result’s shape.',
    'Reshape, permute and squeeze keep the same numbers in a new layout.',
    'Autograd records your operations and runs backpropagation for you.',
    'And the loop is: predict, loss, clear gradients, backward, step.',
  ],
  'Next: the tricks that make deep networks train well.',
);

const spec: ExplainerSpec = {
  slug: 'tensors',
  title: 'Tensors & PyTorch',
  subtitle: 'where math becomes code',
  scenes: [intro, tensor, matmul, broadcast, reshape, autograd, loop, recap],
};
export default spec;
