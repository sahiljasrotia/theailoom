import { at, enter, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, type Scene } from '../kit';

/*
 * Logistic regression: classification vs regression, a weighted score, the sigmoid, the decision
 * boundary and threshold, log loss, and multiple classes with softmax (it is one neuron).
 */

const intro = introScene(
  'Logistic Regression',
  'from scores to yes or no',
  'Scores · sigmoid · boundaries · log loss',
  '✅ ❌ 📈 🎚️',
  [
    [0.4, 'Will this customer cancel? Is this tumour harmful? Is this email spam? Many questions have a yes or no answer.'],
    [6.5, 'Logistic regression is the classic way to answer them. Here is how it works, in about four minutes.'],
  ],
  12,
);

const task: Scene = {
  id: 'task',
  title: 'Numbers vs categories',
  dur: 26,
  actors: [
    panel('r', 60, 80, 560, 260, 'Regression', { tone: 'b', keys: enter(0.3) }),
    para('rt', 90, 150, 500, 'Predict a number.\n\n🏠 sale price: £312,000', 26, { keys: enter(0.8) }),
    panel('c', 660, 80, 560, 260, 'Classification', { tone: 'a', keys: enter(7) }),
    para('ct', 690, 150, 500, 'Predict a category.\n\n📱 will they cancel? yes / no', 26, { keys: enter(7.5) }),
    para('p', 60, 380, 1160, 'Logistic regression does classification, with a **probability**: “73% likely to cancel”.', 26, { keys: enter(15) }),
  ],
  say: [
    [0.3, 'Linear regression predicts a number, like a house price.'],
    [7, 'Classification predicts a category instead: will this customer cancel, yes or no?'],
    [15, 'Despite its name, logistic regression does classification. And it gives a probability, not just a label: seventy three percent likely to cancel.'],
  ],
};

const score: Scene = {
  id: 'score',
  title: 'Step 1: a weighted score',
  dur: 30,
  actors: [
    code('f', 60, 70, 1160, 190, 'score =  1.2 × support calls last month\n       −  0.8 × years as a customer\n       +  0.9 × price rise (yes = 1)\n       −  1.0', {
      size: 24,
      keys: [...enter(0.3), at(6, { hl: 0 }), at(10, { hl: 1 }), at(14, { hl: 2 })],
    }),
    chip('ex', 60, 300, 1160, 'Ana: 3 calls, 1 year, price rise  →  3.6 − 0.8 + 0.9 − 1.0 = 2.7', 'info', { size: 24, keys: enter(19) }),
    para('p', 60, 400, 1160, 'Just like linear regression. But a score of 2.7 is not a probability yet.', 24, { tone: 'ghost', keys: enter(24) }),
  ],
  say: [
    [0.3, 'Step one is the same as linear regression: multiply each input by a weight and add them up.'],
    [6, 'Each support call pushes the score up.'],
    [10, 'Each year as a loyal customer pulls it down.'],
    [14, 'A recent price rise pushes it up again.'],
    [19, 'Ana made three calls, has been a customer for one year, and just had a price rise. Her score is two point seven.'],
    [24, 'But a score can be any number, like minus ten or plus fifty. It is not a probability yet.'],
  ],
};

const sigmoid: Scene = {
  id: 'sigmoid',
  title: 'Step 2: the sigmoid',
  dur: 32,
  actors: [
    box('in', 60, 90, 300, 130, 'any score', { tone: 'b', sub: '−∞ to +∞', keys: enter(0.3) }),
    arrow('a', 370, 155, 520, 155, { text: 'sigmoid', keys: drawIn(3) }),
    box('out', 530, 90, 300, 130, '0 to 1', { tone: 'ok', sub: 'a probability', keys: enter(3.5) }),
    code('t', 60, 260, 1160, 190, 'score  −4   →  0.02\nscore   0   →  0.50\nscore  2.7  →  0.94   ← Ana\nscore  +4   →  0.98', {
      size: 24,
      keys: [...enter(9), at(13, { hl: 1 }), at(18, { hl: 2 })],
    }),
    para('p', 870, 110, 350, 'An S-shaped squash: big scores flatten out near 0 or 1.', 22, { tone: 'ghost', keys: enter(24) }),
  ],
  say: [
    [0.3, 'Step two squashes the score into a probability.'],
    [3, 'The sigmoid function takes any number and maps it to somewhere between zero and one.'],
    [9, 'A very negative score becomes almost zero.'],
    [13, 'A score of zero becomes exactly a half.'],
    [18, 'Ana’s score of two point seven becomes zero point nine four: a ninety four percent chance she cancels.'],
    [24, 'It is an S shaped curve: however big the score gets, it flattens out before it reaches zero or one.'],
  ],
};

const boundary: Scene = {
  id: 'boundary',
  title: 'Step 3: decide',
  dur: 30,
  actors: [
    chip('th', 60, 80, 1160, 'threshold 0.5:   ≥ 0.5 → “will cancel”   ·   < 0.5 → “will stay”', 'info', { size: 24, keys: enter(0.3) }),
    para('b', 60, 180, 1160, 'Score = 0 is the **decision boundary**: a straight line (or flat plane) that splits the classes.', 26, { keys: enter(7) }),
    chip('lim', 60, 300, 1160, '⚠️ if the classes are not separable by a line, add features or use a richer model', 'warn', { size: 22, keys: enter(15) }),
    para('p', 60, 400, 1160, 'Move the threshold to trade precision for recall.', 24, { tone: 'ghost', keys: enter(22) }),
  ],
  say: [
    [0.3, 'Step three turns the probability into a decision. Usually, above one half means yes.'],
    [7, 'A probability of one half is a score of exactly zero. That set of points is the decision boundary, and for logistic regression it is a straight line, or a flat plane in more dimensions.'],
    [15, 'That is its limit. If the two classes cannot be split by a straight line, you need extra features, or a more flexible model.'],
    [22, 'And you can move the threshold to trade precision for recall, as we saw with evaluation.'],
  ],
};

const loss: Scene = {
  id: 'loss',
  title: 'How it learns: log loss',
  dur: 34,
  actors: [
    code('l', 60, 70, 1160, 190, 'truth: cancelled\nmodel said 0.9   →  loss 0.1   small\nmodel said 0.5   →  loss 0.7\nmodel said 0.1   →  loss 2.3   big: confident and wrong', {
      size: 24,
      keys: [...enter(0.3), at(6, { hl: 1 }), at(10, { hl: 2 }), at(13, { hl: 3 })],
    }),
    para('g', 60, 300, 1160, 'Gradient descent nudges the weights to lower the average log loss over all customers.', 26, { keys: enter(20) }),
    chip('w', 60, 410, 1160, '🔍 learned weights are readable: + means more likely, − means less likely', 'ok', { size: 24, keys: enter(27) }),
  ],
  say: [
    [0.3, 'How does it learn the weights? With a loss called log loss, or cross entropy. Say a customer really did cancel.'],
    [6, 'If the model said zero point nine, the loss is small.'],
    [10, 'At one half, it is bigger.'],
    [13, 'If it said zero point one, confident and wrong, the loss is large. Confident mistakes are punished hardest.'],
    [20, 'Gradient descent then nudges the weights, step by step, to lower the average loss across all the customers.'],
    [27, 'A bonus: the learned weights are readable. A positive weight makes cancelling more likely. A negative one makes it less likely.'],
  ],
};

const many: Scene = {
  id: 'many',
  title: 'More classes, and a secret',
  dur: 28,
  actors: [
    chip('sm', 60, 80, 1160, 'More than two classes? 🐱 0.7 · 🐶 0.2 · 🐰 0.1  (softmax)', 'info', { size: 24, keys: enter(0.3) }),
    box('n', 60, 180, 1160, 130, 'Logistic regression = one neuron', { tone: 'a', sub: 'weighted sum + sigmoid', keys: enter(8) }),
    para('p', 60, 350, 1160, 'Stack many of them in layers and you have a **neural network**.', 26, { keys: enter(15) }),
    para('u', 60, 430, 1160, 'Still widely used: fast, simple and easy to explain.', 24, { tone: 'ghost', keys: enter(21) }),
  ],
  say: [
    [0.3, 'For more than two classes, like cat, dog or rabbit, a version called softmax gives a probability for each, adding up to one.'],
    [8, 'And here is a secret. Logistic regression is exactly one neuron: a weighted sum, then a squashing function.'],
    [15, 'Stack lots of them in layers, and you have a neural network.'],
    [21, 'It is still widely used on its own, because it is fast, simple, and easy to explain.'],
  ],
};

const recap = recapScene(
  [
    'Classification predicts a category, with a probability',
    'Weighted score, like linear regression',
    'Sigmoid squashes any score into 0 to 1',
    'Threshold gives a decision; the boundary is a line',
    'Log loss punishes confident mistakes',
    'It is one neuron: stack them for a network',
  ],
  [
    'Classification predicts a category, and logistic regression gives its probability.',
    'It starts with a weighted score, just like linear regression.',
    'The sigmoid squashes any score into a number between zero and one.',
    'A threshold turns that into a decision, and the boundary is a straight line.',
    'Log loss trains it by punishing confident mistakes.',
    'And it is really one neuron. Stack them up, and you get a neural network.',
  ],
  'Next: decision trees, a very different way to learn.',
);

const spec: ExplainerSpec = {
  slug: 'logistic',
  title: 'Logistic Regression',
  subtitle: 'from scores to yes or no',
  scenes: [intro, task, score, sigmoid, boundary, loss, many, recap],
};
export default spec;
