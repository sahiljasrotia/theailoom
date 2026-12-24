import { at, enter, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, emo, introScene, panel, para, recapScene, type Scene } from '../kit';

/*
 * How a machine learns: model, loss, gradient descent worked with real numbers (learn "double it"),
 * the learning rate, the three kinds of learning, and overfitting with a held-out test set.
 */

const intro = introScene(
  'How a Machine Learns',
  'guess, measure, adjust, repeat',
  'Model · loss · gradient descent · overfitting',
  '🎯 📉 🔁 🧪',
  [
    [0.4, 'How does a program learn something nobody told it? In about five minutes, with real numbers.'],
    [5, 'The whole trick is one loop: guess, measure how wrong you are, adjust a little, and repeat.'],
  ],
);

const ingredients: Scene = {
  id: 'ingredients',
  title: 'Three ingredients',
  dur: 30,
  actors: [
    box('m', 60, 100, 360, 170, 'Model', { tone: 'info', size: 40, sub: 'a formula with adjustable\nnumbers: **weights**', keys: enter(0.3) }),
    box('l', 460, 100, 360, 170, 'Loss', { tone: 'bad', size: 40, sub: 'one number: how wrong\nthe model is', keys: enter(7) }),
    box('o', 860, 100, 360, 170, 'Optimiser', { tone: 'ok', size: 40, sub: 'how to change the weights\nto lower the loss', keys: enter(13) }),
    arrow('a1', 426, 185, 454, 185, { keys: drawIn(7.5) }),
    arrow('a2', 826, 185, 854, 185, { keys: drawIn(13.5) }),
    arrow('back', 1040, 320, 240, 320, { tone: 'ok', text: 'repeat thousands of times', keys: drawIn(20, 1.2) }),
    para('p', 60, 420, 1160, 'Training = running this loop. Using the model afterwards = **inference**.', 28, { keys: enter(24) }),
  ],
  say: [
    [0.3, 'Every machine learning system has three parts. A **model**: a formula with adjustable numbers, called weights.'],
    [7, 'A **loss**: a single number that says how wrong the model is right now. Lower is better.'],
    [13, 'And an **optimiser**: the rule for changing the weights so the loss goes down.'],
    [20, 'Training means running that loop thousands of times. Using the trained model on new inputs is called inference.'],
  ],
};

const example: Scene = {
  id: 'example',
  title: 'A tiny example',
  dur: 30,
  actors: [
    code('c', 60, 90, 560, 90, 'prediction = w × x', { size: 32, keys: enter(0.3) }),
    chip('w0', 680, 110, 260, 'w = 0', 'warn', { keys: enter(3) }),
    panel('ex', 60, 230, 1160, 200, 'Training examples', { tone: 'info', keys: enter(7) }),
    chip('e1', 100, 300, 320, 'x = 1  →  2', 'info', { keys: enter(8) }),
    chip('e2', 460, 300, 320, 'x = 2  →  4', 'info', { keys: enter(9) }),
    para('q', 820, 300, 380, 'the hidden rule: **double it**', 26, { tone: 'ghost', keys: enter(14) }),
    para('p', 60, 480, 1160, 'Nobody will type “double it”. Let’s see if the model finds it.', 26, { keys: enter(20) }),
  ],
  say: [
    [0.3, 'Let’s make the smallest possible model: prediction equals w times x. One weight, w.'],
    [3, 'It starts knowing nothing, so w is zero.'],
    [7, 'We give it two examples. When x is one, the answer is two. When x is two, the answer is four.'],
    [14, 'You can see the hidden rule: double it. The model can’t.'],
    [20, 'Nobody will type that rule in. Let’s watch it appear.'],
  ],
};

const loop: Scene = {
  id: 'loop',
  title: 'Gradient descent, by hand',
  dur: 46,
  actors: [
    code(
      'tbl',
      60,
      80,
      1160,
      250,
      'round  w      predictions   errors        step\n1      0.00   0, 0          -2, -4        +1.00\n2      1.00   1, 2          -1, -2        +0.50\n3      1.50   1.5, 3        -0.5, -1      +0.25\n4      1.75   1.75, 3.5     -0.25, -0.5   +0.125',
      { size: 26, keys: [...enter(0.3), at(1, { hl: 0 }), at(4, { hl: 1 }), at(14, { hl: 2 }), at(20, { hl: 3 }), at(26, { hl: 4 })] },
    ),
    chip('w', 60, 380, 360, 'w = 0', 'warn', {
      keys: [...enter(4), at(14, { text: 'w = 1' }), at(20, { text: 'w = 1.5' }), at(26, { text: 'w = 1.75' }), at(32, { text: 'w → 2 ✓', tone: 'ok', glow: true })],
    }),
    para('rule', 460, 380, 760, 'step = learning rate (0.1) × how much each error depends on w', 24, { tone: 'ghost', keys: enter(8) }),
    para('p', 60, 480, 1160, 'Each step is smaller, because the errors are smaller.', 26, { keys: enter(26) }),
  ],
  say: [
    [0.3, 'Round one. With w at zero, both predictions are zero. The errors are minus two and minus four.'],
    [8, 'The optimiser asks: which way should w move to shrink those errors, and how strongly? That slope is the **gradient**. With a step size of zero point one, w jumps to one.'],
    [14, 'Round two. Predictions are one and two. Still too low, but the errors have halved. w moves to one and a half.'],
    [20, 'Round three: predictions one and a half and three. w moves to one point seven five.'],
    [26, 'Each step is smaller, because the errors are smaller. w keeps closing in on two.'],
    [32, 'The rule “double it” was never written down. It emerged from reducing the error. A large language model is trained by this same loop, with billions of weights.'],
  ],
};

const lr: Scene = {
  id: 'lr',
  title: 'The learning rate',
  dur: 30,
  actors: [
    panel('p1', 50, 80, 370, 330, 'Too small', { tone: 'warn', keys: enter(0.3) }),
    emo('e1', 150, 170, '🐌', 70, { keys: enter(0.8) }),
    para('t1', 80, 300, 320, 'safe, but takes forever', 24, { keys: enter(1.5) }),
    panel('p2', 455, 80, 370, 330, 'Just right', { tone: 'ok', keys: enter(5) }),
    emo('e2', 555, 170, '🎯', 70, { keys: enter(5.5) }),
    para('t2', 485, 300, 320, 'settles at the minimum', 24, { keys: enter(6) }),
    panel('p3', 860, 80, 370, 330, 'Too big', { tone: 'bad', keys: enter(10) }),
    emo('e3', 960, 170, '💥', 70, { keys: enter(10.5) }),
    para('t3', 890, 300, 320, 'overshoots, then explodes', 24, { keys: enter(11) }),
    para('p', 60, 470, 1160, 'Try it in the gradient descent playground: push the rate until it blows up.', 26, { tone: 'ghost', keys: enter(20) }),
  ],
  say: [
    [0.3, 'That step size is called the **learning rate**. Too small, and training is safe but painfully slow.'],
    [5, 'Just right, and the loss settles quickly at its lowest point.'],
    [10, 'Too big, and each step overshoots the answer. The weights swing further and further, and the loss explodes.'],
    [20, 'It is the first setting people tune. You can break it yourself in the playground.'],
  ],
};

const kinds: Scene = {
  id: 'kinds',
  title: 'Three ways to learn',
  dur: 34,
  actors: [
    box('s', 60, 90, 360, 170, 'Supervised', { tone: 'info', sub: 'inputs + correct answers\nhouse → price', keys: enter(0.3) }),
    box('u', 460, 90, 360, 170, 'Unsupervised', { tone: 'b', sub: 'inputs only; find structure\ngroup similar customers', keys: enter(7) }),
    box('r', 860, 90, 360, 170, 'Reinforcement', { tone: 'a', sub: 'rewards for actions\nlearn to play a game', keys: enter(14) }),
    box('ss', 260, 330, 760, 140, 'Self-supervised (LLMs)', { tone: 'ok', sub: 'the next word in the text is the answer: no labelling needed', keys: [...enter(21), at(24, { glow: true })] }),
  ],
  say: [
    [0.3, 'There are three main ways to learn. **Supervised**: every input comes with the right answer, like house details and the sale price.'],
    [7, '**Unsupervised**: only inputs. The model finds structure on its own, like groups of similar customers.'],
    [14, '**Reinforcement**: the model acts, and gets rewards. That is how game-playing agents learn.'],
    [21, 'Language models use a fourth trick: **self-supervised** learning. The next word in any text is the right answer, so nobody has to label anything.'],
  ],
};

const overfit: Scene = {
  id: 'overfit',
  title: 'The danger: memorising',
  dur: 36,
  actors: [
    chip('tr', 60, 90, 520, 'training data · 100% correct', 'ok', { keys: enter(0.3) }),
    chip('te', 700, 90, 520, 'new data · 60% correct', 'bad', { keys: [...enter(5), at(7, { glow: true })] }),
    emo('mem', 260, 190, '🦜', 80, { keys: enter(9) }),
    para('mt', 60, 320, 560, 'It memorised the examples instead of learning the pattern: **overfitting**.', 26, { keys: enter(9) }),
    panel('split', 660, 190, 560, 280, 'Always hold data back', { tone: 'info', keys: enter(18) }),
    chip('s1', 690, 260, 240, 'train 80%', 'info', { size: 22, keys: enter(19) }),
    chip('s2', 950, 260, 240, 'test 20%', 'warn', { size: 22, keys: enter(20) }),
    para('st', 690, 340, 500, 'Judge the model only on data it never saw.', 24, { keys: enter(22) }),
  ],
  say: [
    [0.3, 'One danger matters more than any other. A model can score a hundred percent on its training data.'],
    [5, 'And still fail on anything new.'],
    [9, 'It has memorised the examples, like a parrot, instead of learning the pattern. This is called **overfitting**.'],
    [18, 'The fix is a habit: always hold some data back. Train on most of it, and judge the model only on data it has never seen.'],
    [28, 'Bigger models, more data and regularisation all help. But a held-out test set is how you know.'],
  ],
};

const recap = recapScene(
  [
    'Model + loss + optimiser, in a loop',
    'Gradient descent: step downhill on the loss',
    'Learning rate: too small is slow, too big explodes',
    'Supervised, unsupervised, reinforcement, self-supervised',
    'Test on data the model has never seen',
  ],
  [
    'A model, a loss and an optimiser, run in a loop.',
    'Gradient descent moves the weights downhill on the loss, one small step at a time.',
    'The learning rate sets the step: too small is slow, too big explodes.',
    'Models learn from answers, from structure, from rewards, or from the next word.',
    'And you only trust a model you have tested on data it never saw.',
  ],
  'Next: logistic regression, turning scores into yes or no answers.',
);

const spec: ExplainerSpec = {
  slug: 'how-machines-learn',
  title: 'How a Machine Learns',
  subtitle: 'guess, measure, adjust, repeat',
  scenes: [intro, ingredients, example, loop, lr, kinds, overfit, recap],
};
export default spec;

