import { at, enter, type ExplainerSpec } from '../engine';
import { box, chip, code, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * Matrix calculus and SVD: element-wise vs matrix products, Jacobians, backprop as vector-Jacobian
 * products, the singular value decomposition, low-rank approximation, and why LoRA works.
 */

const intro = introScene(
  'Matrix Calculus & SVD',
  'the math under backprop',
  'Jacobians · backprop · SVD · low rank · LoRA',
  '🧮 🔁 🪞 🗜️',
  [
    [0.4, 'One level below backpropagation and LoRA sits a little more linear algebra.'],
    [5, 'It explains how backprop stays cheap, and why big weight matrices can be squeezed. Here it is, in about four minutes.'],
  ],
  11,
);

const products: Scene = {
  id: 'products',
  title: 'Two kinds of multiply',
  dur: 32,
  actors: [
    code('h', 60, 70, 560, 170, 'element-wise  ⊙\n[1 2]   [5 6]   [ 5 12]\n[3 4] ⊙ [7 8] = [21 32]', { size: 24, keys: [...enter(0.3), at(1, { hl: 0 })] }),
    code('m', 660, 70, 560, 170, 'matrix product  @\n[1 2]   [5 6]   [19 22]\n[3 4] @ [7 8] = [43 50]', { size: 24, keys: [...enter(7), at(7.5, { hl: 0 })] }),
    chip('h1', 60, 290, 560, '🎚️ scales each number on its own', 'info', { size: 22, keys: enter(3) }),
    chip('m1', 660, 290, 560, '🔀 mixes features together', 'info', { size: 22, keys: enter(10) }),
    para('p', 60, 400, 1160, 'Element-wise: gates, masks, dropout.  Matrix product: every layer.', 26, { keys: enter(17) }),
  ],
  say: [
    [0.3, 'There are two kinds of multiplication. The element-wise product multiplies matching entries: one times five, two times six, and so on.'],
    [3, 'It scales each number on its own, without mixing.'],
    [7, 'The matrix product does dot products of rows and columns instead.'],
    [10, 'So every output mixes all the inputs together.'],
    [17, 'Element-wise products appear in gates, masks and dropout. Matrix products are the heart of every layer.'],
  ],
};

const jacobian: Scene = {
  id: 'jacobian',
  title: 'Jacobians',
  dur: 34,
  actors: [
    box('f', 60, 80, 360, 120, 'f: 3 inputs → 2 outputs', { tone: 'b', size: 24, keys: enter(0.3) }),
    code('j', 460, 70, 760, 140, 'J = [ ∂y1/∂x1  ∂y1/∂x2  ∂y1/∂x3 ]\n    [ ∂y2/∂x1  ∂y2/∂x2  ∂y2/∂x3 ]', { size: 24, keys: enter(4) }),
    txt('jt', 460, 225, 760, 'a 2 × 3 grid of slopes', 22, { tone: 'ghost', keys: enter(9) }),
    chip('d', 60, 300, 1160, '↘️ element-wise functions like ReLU: only the diagonal is non-zero', 'info', { size: 24, keys: enter(15) }),
    chip('l', 60, 380, 1160, '🧱 a linear layer y = W x: the Jacobian is just W', 'info', { size: 24, keys: enter(23) }),
  ],
  say: [
    [0.3, 'For a function with one input and one output, the derivative is one slope. But layers take vectors in and give vectors out.'],
    [4, 'Here, three inputs and two outputs. Every output can depend on every input, so we need a slope for each pair.'],
    [9, 'That grid of slopes is called the Jacobian: two rows by three columns.'],
    [15, 'For a function applied to each number on its own, like ReLU, each output depends only on its own input, so only the diagonal is non-zero.'],
    [23, 'And for a linear layer, the Jacobian is simply the weight matrix itself.'],
  ],
};

const vjp: Scene = {
  id: 'vjp',
  title: 'Backprop never builds them',
  dur: 34,
  actors: [
    panel('big', 60, 80, 560, 220, 'Full Jacobian', { tone: 'bad', keys: enter(0.3) }),
    para('bt', 90, 150, 500, 'a 4,096 → 4,096 layer:\n16.8 million slopes,\nfor every single example', 24, { keys: enter(0.8) }),
    panel('vec', 660, 80, 560, 220, 'Vector × Jacobian', { tone: 'ok', keys: enter(10) }),
    para('vt', 690, 150, 500, 'pass one vector of 4,096\nerror signals backwards,\nlayer by layer', 24, { keys: enter(10.5) }),
    para('p', 60, 350, 1160, 'Backward pass ≈ the cost of about two forward passes.', 26, { keys: enter(21) }),
  ],
  say: [
    [0.3, 'A real layer might map four thousand and ninety-six numbers to four thousand and ninety-six. Its Jacobian would hold almost seventeen million slopes, for every single example. Far too big.'],
    [10, 'Backpropagation never builds it. Instead, it passes one vector of error signals backwards, and multiplies that vector by each layer’s Jacobian on the fly. This is called a vector Jacobian product.'],
    [21, 'That is why the backward pass costs only about twice the forward pass, whatever the size of the model.'],
  ],
};

const svd: Scene = {
  id: 'svd',
  title: 'Rotate, stretch, rotate',
  dur: 34,
  actors: [
    code('c', 60, 70, 1160, 90, 'A  =  U  ·  Σ  ·  Vᵀ', { size: 32, keys: enter(0.3) }),
    box('v', 60, 200, 360, 110, 'Vᵀ: rotate', { tone: 'b', size: 26, keys: enter(5) }),
    box('s', 460, 200, 360, 110, 'Σ: stretch', { tone: 'warn', size: 26, keys: enter(8) }),
    box('u', 860, 200, 360, 110, 'U: rotate', { tone: 'b', size: 26, keys: enter(11) }),
    para('p', 60, 360, 1160, 'The stretch amounts, the singular values, come sorted: σ1 ≥ σ2 ≥ σ3 …', 26, { keys: enter(16) }),
    para('q', 60, 450, 1160, 'Big ones carry the structure; tiny ones carry little.', 24, { tone: 'ghost', keys: enter(25) }),
  ],
  say: [
    [0.3, 'Now a different tool: the singular value decomposition, or SVD. It says every matrix, however big, can be split into three simple steps.'],
    [5, 'First a rotation.'],
    [8, 'Then a stretch along each axis.'],
    [11, 'Then another rotation.'],
    [16, 'The stretch amounts are called singular values, and they come sorted from biggest to smallest.'],
    [25, 'The big ones carry the matrix’s real structure. The tiny ones contribute very little.'],
  ],
};

const lowrank: Scene = {
  id: 'lowrank',
  title: 'Keep only the big stretches',
  dur: 32,
  actors: [
    ...[100, 62, 35, 12, 6, 3, 2, 1].map((v, k) =>
      box(`b${k}`, 80 + k * 90, 300 - Math.max(v * 2.4, 16), 56, Math.max(v * 2.4, 16), '', { tone: k < 3 ? 'ok' : 'b', keys: enter(0.5 + k * 0.3) }),
    ),
    txt('bl', 80, 315, 690, 'singular values', 22, { tone: 'ghost', keys: enter(2) }),
    para('k', 820, 90, 400, 'Keep the top 3:\nthe best possible small version of the matrix.', 24, { keys: enter(6) }),
    chip('c1', 60, 390, 1160, '🗜️ compression · 🧹 denoising · 📉 PCA · 🛒 recommendations', 'info', { size: 24, keys: enter(16) }),
  ],
  say: [
    [0.3, 'Here are the singular values of a typical matrix. A few are large, and then they fall away fast.'],
    [6, 'Keep only the top few, and drop the rest. A famous theorem says this gives the best possible approximation of that size.'],
    [16, 'This one idea powers compression, removing noise, principal component analysis, and the recommendation systems that guess which films you will like.'],
  ],
};

const lora: Scene = {
  id: 'lora',
  title: 'Why LoRA works',
  dur: 34,
  actors: [
    box('w', 60, 80, 320, 220, 'ΔW\n4,096 × 4,096', { tone: 'bad', size: 24, keys: enter(0.3) }),
    txt('eq', 390, 160, 80, '≈', 48, { keys: enter(6) }),
    box('b', 480, 80, 130, 220, 'B\n4,096 × 16', { tone: 'ok', size: 20, keys: enter(6.5) }),
    box('a', 650, 150, 320, 80, 'A: 16 × 4,096', { tone: 'ok', size: 22, keys: enter(7) }),
    para('n', 60, 340, 1160, '16.8 million numbers  →  131,072 numbers: about 0.8%', 28, { keys: enter(13) }),
    para('p', 60, 430, 1160, 'Fine-tuning changes are low rank, so two thin matrices are enough.', 24, { tone: 'ghost', keys: enter(22) }),
  ],
  say: [
    [0.3, 'This is exactly why LoRA works. When you fine-tune a large model, the change to each weight matrix turns out to be low rank: only a few directions really matter.'],
    [6, 'So instead of learning the full change, LoRA learns two thin matrices, B and A, whose product approximates it.'],
    [13, 'For a four thousand by four thousand layer with rank sixteen, that is about one hundred and thirty thousand numbers instead of nearly seventeen million. Less than one percent.'],
    [22, 'That is how people fine-tune huge models on a single GPU.'],
  ],
};

const recap = recapScene(
  [
    'Element-wise ⊙ scales; matrix product @ mixes',
    'Jacobian: a grid of slopes, outputs × inputs',
    'Backprop passes a vector back; never builds Jacobians',
    'SVD: every matrix is rotate, stretch, rotate',
    'Keep the biggest singular values: best small version',
    'LoRA: fine-tuning changes are low rank',
  ],
  [
    'The element-wise product scales; the matrix product mixes.',
    'A Jacobian is a grid of slopes, one for each output and input.',
    'Backprop passes a vector backwards and never builds the full Jacobian.',
    'The SVD shows that every matrix is a rotation, a stretch, and a rotation.',
    'Keeping the biggest singular values gives the best small version of a matrix.',
    'And LoRA works because fine-tuning changes are low rank.',
  ],
  'Next: tensors and PyTorch, where the math becomes code.',
);

const spec: ExplainerSpec = {
  slug: 'matrix-calculus',
  title: 'Matrix Calculus & SVD',
  subtitle: 'the math under backprop',
  scenes: [intro, products, jacobian, vjp, svd, lowrank, lora, recap],
};
export default spec;
