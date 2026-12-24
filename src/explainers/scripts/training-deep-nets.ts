import { at, enter, type ExplainerSpec } from '../engine';
import { box, chip, code, introScene, panel, para, recapScene, type Scene } from '../kit';

/*
 * Training deep networks: why deep nets were hard to train, optimisers (SGD, momentum, Adam), learning
 * rate and schedules, initialisation, normalisation and residual connections, and a modern recipe.
 */

const intro = introScene(
  'Training Deep Networks',
  'the tricks that make it work',
  'Optimisers · learning rates · init · normalisation',
  '🏋️ ⛰️ 🎚️ 🧱',
  [
    [0.4, 'For decades, deep networks with many layers were almost impossible to train.'],
    [5, 'A handful of tricks changed that. Here they are, in about four minutes.'],
  ],
);

const hard: Scene = {
  id: 'hard',
  title: 'Why depth was hard',
  dur: 30,
  actors: [
    code('g', 60, 70, 1160, 150, 'gradient at layer 50:  0.5 × 0.5 × 0.5 × …  →  almost 0     vanishing\ngradient at layer 50:  2 × 2 × 2 × …        →  enormous   exploding', {
      size: 22,
      keys: [...enter(0.3), at(5, { hl: 0 }), at(15, { hl: 1 })],
    }),
    para('p', 60, 270, 1160, 'Backprop multiplies through every layer, so small numbers shrink to nothing and big ones blow up.', 26, { keys: enter(20) }),
  ],
  say: [
    [0.3, 'Backpropagation sends the error signal backwards through every layer, multiplying as it goes.'],
    [5, 'Multiply many numbers smaller than one, and the signal fades to almost nothing.'],
    [8, 'The early layers barely learn. This is the vanishing gradient problem.'],
    [15, 'Multiply many numbers bigger than one, and it explodes instead, and training falls apart.'],
    [20, 'So the challenge is to keep the signal at a healthy size, all the way through the network.'],
  ],
};

const optim: Scene = {
  id: 'optim',
  title: 'Optimisers',
  dur: 36,
  actors: [
    chip('sgd', 60, 80, 1160, '⛰️ SGD: step downhill, using a small random batch of data', 'info', { size: 24, keys: enter(0.3) }),
    chip('mom', 60, 160, 1160, '⚽ momentum: keep rolling in the direction you were going', 'info', { size: 24, keys: enter(9) }),
    chip('adam', 60, 240, 1160, '🎛️ Adam: momentum + a separate step size for every weight', 'ok', { size: 24, keys: enter(17) }),
    para('p', 60, 350, 1160, 'Adam (and its cousin AdamW) is the default for most deep learning today.', 26, { keys: enter(27) }),
  ],
  say: [
    [0.3, 'The optimiser decides how to step downhill on the loss. Plain stochastic gradient descent, or SGD, steps using a small random batch of examples at a time. Cheap and noisy, but it works.'],
    [9, 'Momentum is like a ball rolling downhill: it keeps going in the direction it was moving, so it smooths out the noise and rolls through small bumps.'],
    [17, 'Adam adds one more idea: every weight gets its own step size, bigger for weights that rarely change, smaller for ones that jump around.'],
    [27, 'Adam, and its cousin AdamW, are the default choice for most deep learning today.'],
  ],
};

const lr: Scene = {
  id: 'lr',
  title: 'The learning rate',
  dur: 34,
  actors: [
    panel('hi', 60, 80, 360, 200, 'Too high', { tone: 'bad', keys: enter(0.3) }),
    para('hit', 90, 150, 300, 'bounces around, loss explodes', 22, { keys: enter(0.6) }),
    panel('lo', 460, 80, 360, 200, 'Too low', { tone: 'warn', keys: enter(5) }),
    para('lot', 490, 150, 300, 'crawls, takes forever', 22, { keys: enter(5.3) }),
    panel('ok', 860, 80, 360, 200, 'Just right', { tone: 'ok', keys: enter(9) }),
    para('okt', 890, 150, 300, 'steady progress', 22, { keys: enter(9.3) }),
    chip('sch', 60, 330, 1160, '📅 schedule: warm up for a few steps, then slowly decay', 'info', { size: 24, keys: enter(15) }),
    para('p', 60, 430, 1160, 'Often the single most important setting to tune.', 24, { tone: 'ghost', keys: enter(26) }),
  ],
  say: [
    [0.3, 'The learning rate is the size of each step. Too high, and training bounces around or blows up.'],
    [5, 'Too low, and it crawls along forever.'],
    [9, 'Just right, and the loss falls steadily.'],
    [15, 'Most training uses a schedule: start with a short warm up at a tiny rate, rise to the full rate, then slowly decay it so the model settles into a good spot.'],
    [26, 'If you can tune only one setting, tune this one.'],
  ],
};

const init: Scene = {
  id: 'init',
  title: 'Starting weights',
  dur: 28,
  actors: [
    chip('big', 60, 80, 560, 'too big → signals explode', 'bad', { size: 24, keys: enter(0.3) }),
    chip('small', 660, 80, 560, 'too small → signals vanish', 'warn', { size: 24, keys: enter(4) }),
    box('he', 60, 180, 1160, 130, 'Xavier / He initialisation', { tone: 'ok', sub: 'random weights, scaled by how many inputs each neuron has', keys: enter(9) }),
    para('p', 60, 350, 1160, 'Goal: each layer’s outputs have about the same spread as its inputs.', 26, { keys: enter(17) }),
  ],
  say: [
    [0.3, 'Where the weights start matters too. Start them too big, and the signals explode as they pass through the layers.'],
    [4, 'Too small, and they fade away.'],
    [9, 'Xavier and He initialisation pick random starting weights, scaled by how many inputs each neuron has.'],
    [17, 'The goal is that each layer passes on signals with about the same spread it received, so nothing vanishes or explodes at the start.'],
  ],
};

const norm: Scene = {
  id: 'norm',
  title: 'Normalisation and shortcuts',
  dur: 36,
  actors: [
    box('ln', 60, 80, 560, 150, 'normalisation', { tone: 'b', sub: 'rescale each layer’s outputs to a steady range', keys: enter(0.3) }),
    box('res', 660, 80, 560, 150, 'residual connection', { tone: 'a', sub: 'output = layer(x) + x', keys: enter(10) }),
    para('rp', 60, 270, 1160, 'The shortcut gives the gradient a clear path back, so networks can be **100+ layers** deep.', 26, { keys: enter(17) }),
    chip('t', 60, 380, 1160, 'Every transformer block uses both: layer norm + residuals', 'ok', { size: 24, keys: enter(26) }),
  ],
  say: [
    [0.3, 'Normalisation layers, like batch norm and layer norm, rescale each layer’s outputs back to a steady range as the data flows through. Training becomes faster and much more stable.'],
    [10, 'Residual connections are a shortcut: a layer’s output is its result plus its own input.'],
    [17, 'That gives the gradient a clear path straight back to the early layers, which is what let networks go from about twenty layers to more than a hundred.'],
    [26, 'Every transformer block uses both: layer norm, and residual connections.'],
  ],
};

const recipe: Scene = {
  id: 'recipe',
  title: 'A modern recipe',
  dur: 28,
  actors: [
    code('r', 60, 70, 1160, 300, 'optimiser       AdamW\nlearning rate   warm-up, then cosine decay\ninit            He / scaled random\nlayers          residual + layer norm\nregularise      dropout, weight decay\nsafety nets     gradient clipping, 16-bit maths', {
      size: 24,
      keys: [...enter(0.3), at(3, { hl: 0 }), at(6, { hl: 1 }), at(9, { hl: 2 }), at(11, { hl: 3 }), at(14, { hl: 4 }), at(18, { hl: 5 })],
    }),
    para('p', 60, 410, 1160, 'Then watch the loss curves, and change one thing at a time.', 26, { tone: 'ghost', keys: enter(23) }),
  ],
  say: [
    [0.3, 'Put it together, and a typical modern recipe looks like this.'],
    [3, 'AdamW as the optimiser.'],
    [6, 'A warm up, then a smooth decay of the learning rate.'],
    [9, 'Carefully scaled starting weights.'],
    [11, 'Residual connections and layer norm.'],
    [14, 'Dropout and weight decay against overfitting.'],
    [18, 'And safety nets: clip gradients that get too big, and use sixteen bit maths for speed.'],
    [23, 'Then watch the loss curves closely, and change one thing at a time.'],
  ],
};

const recap = recapScene(
  [
    'Deep nets suffer vanishing and exploding gradients',
    'Adam: momentum + a step size per weight',
    'Learning rate matters most; warm up, then decay',
    'Scaled initialisation keeps signals steady',
    'Normalisation + residuals enable very deep nets',
    'Watch the loss; change one thing at a time',
  ],
  [
    'Deep networks suffer from vanishing and exploding gradients.',
    'Adam combines momentum with a step size for every weight.',
    'The learning rate matters most: warm it up, then decay it.',
    'Scaled initialisation keeps signals steady from the start.',
    'Normalisation and residual connections make very deep networks trainable.',
    'And always watch the loss, changing one thing at a time.',
  ],
  'Next: why models memorise, and how to stop it.',
);

const spec: ExplainerSpec = {
  slug: 'training-deep-nets',
  title: 'Training Deep Networks',
  subtitle: 'the tricks that make it work',
  scenes: [intro, hard, optim, lr, init, norm, recipe, recap],
};
export default spec;
