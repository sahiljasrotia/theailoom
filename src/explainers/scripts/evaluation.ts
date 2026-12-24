import { at, enter, type ExplainerSpec } from '../engine';
import { box, chip, code, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * Evaluation metrics: the accuracy trap on imbalanced data, the confusion matrix, precision and recall,
 * the threshold trade-off and F1, regression metrics (MAE, RMSE, R²), and evaluating honestly.
 */

const intro = introScene(
  'Is the Model Any Good?',
  'measuring models properly',
  'Accuracy · precision & recall · thresholds · MAE',
  '🎯 ⚖️ 📊 🧪',
  [
    [0.4, 'A model is ninety nine percent accurate. Sounds great. It might be useless.'],
    [5, 'Here is how to measure models properly, in about four minutes.'],
  ],
);

const trap: Scene = {
  id: 'trap',
  title: 'The accuracy trap',
  dur: 26,
  actors: [
    chip('data', 60, 80, 1160, '10,000 card payments  ·  100 are fraud (1%)', 'ghost', { keys: enter(0.3) }),
    box('lazy', 60, 170, 1160, 130, 'Model: always say “not fraud”', { tone: 'bad', sub: 'catches 0 frauds', keys: enter(6) }),
    chip('acc', 60, 340, 1160, 'Accuracy: 99%  🤔', 'warn', { keys: enter(11) }),
    para('p', 60, 440, 1160, 'Accuracy hides failure when one class is **rare**.', 26, { keys: enter(16) }),
  ],
  say: [
    [0.3, 'Say you check ten thousand card payments, and one hundred are fraud. That is one percent.'],
    [6, 'Now take a lazy model that always says not fraud. It never catches a single fraud.'],
    [11, 'Its accuracy? Ninety nine percent, because ninety nine percent of payments really are fine.'],
    [16, 'Accuracy hides failure when one class is rare. We need better measures.'],
  ],
};

const matrix: Scene = {
  id: 'matrix',
  title: 'The confusion matrix',
  dur: 30,
  actors: [
    txt('h1', 380, 70, 380, 'really fraud', 24, { tone: 'ghost', keys: enter(0.5) }),
    txt('h2', 780, 70, 380, 'really fine', 24, { tone: 'ghost', keys: enter(0.5) }),
    para('r1', 60, 170, 300, 'flagged', 26, { keys: enter(0.8) }),
    para('r2', 60, 330, 300, 'not flagged', 26, { keys: enter(0.8) }),
    box('tp', 380, 120, 380, 140, 'caught: 80', { tone: 'ok', sub: 'true positives', keys: enter(7) }),
    box('fp', 780, 120, 380, 140, 'false alarms: 120', { tone: 'warn', sub: 'false positives', keys: enter(11) }),
    box('fn', 380, 280, 380, 140, 'missed: 20', { tone: 'bad', sub: 'false negatives', keys: enter(16) }),
    box('tn', 780, 280, 380, 140, 'let through: 9,780', { tone: 'info', sub: 'true negatives', keys: enter(20) }),
    para('p', 60, 460, 1160, 'Every metric below is built from these four numbers.', 24, { keys: enter(24) }),
  ],
  say: [
    [0.3, 'A better model flags some payments. Compare its flags with the truth, and every payment lands in one of four boxes. This is the confusion matrix.'],
    [7, 'Eighty frauds were caught. These are true positives.'],
    [11, 'One hundred and twenty fine payments were flagged by mistake. False alarms, or false positives.'],
    [16, 'Twenty frauds slipped through. Missed, or false negatives.'],
    [20, 'And nine thousand seven hundred and eighty fine payments were correctly let through.'],
    [24, 'Every useful metric is built from these four numbers.'],
  ],
};

const pr: Scene = {
  id: 'pr',
  title: 'Precision and recall',
  dur: 28,
  actors: [
    panel('p1', 60, 80, 560, 300, 'Precision', { tone: 'a', keys: enter(0.3) }),
    para('p1t', 90, 150, 500, 'Of everything flagged, how much was really fraud?\n\n80 ÷ (80 + 120) = **40%**', 24, { keys: enter(0.8) }),
    panel('p2', 660, 80, 560, 300, 'Recall', { tone: 'b', keys: enter(10) }),
    para('p2t', 690, 150, 500, 'Of all the real fraud, how much did we catch?\n\n80 ÷ (80 + 20) = **80%**', 24, { keys: enter(10.5) }),
    para('p', 60, 420, 1160, 'Precision: can you trust a yes?   Recall: does it find them all?', 26, { keys: enter(20) }),
  ],
  say: [
    [0.3, 'Precision asks: of everything the model flagged, how much was really fraud? Eighty out of two hundred. Forty percent.'],
    [10, 'Recall asks: of all the real fraud, how much did we catch? Eighty out of one hundred. Eighty percent.'],
    [20, 'So precision is about trusting a yes. Recall is about not missing anything.'],
  ],
};

const tradeoff: Scene = {
  id: 'tradeoff',
  title: 'Choosing the threshold',
  dur: 40,
  actors: [
    code('t', 60, 70, 1160, 190, 'flag as fraud if p ≥    precision    recall\n        0.9               85%          40%\n        0.5               40%          80%\n        0.1               12%          97%', {
      size: 24,
      keys: [...enter(0.3), at(4, { hl: 1 }), at(10, { hl: 2 }), at(14, { hl: 3 })],
    }),
    chip('c1', 60, 300, 560, '🩺 cancer screening → recall', 'ok', { size: 24, keys: enter(20) }),
    chip('c2', 660, 300, 560, '📧 spam filter → precision', 'info', { size: 24, keys: enter(28) }),
    para('f1', 60, 410, 1160, '**F1 score** combines both:  2 × P × R ÷ (P + R)', 26, { keys: enter(34) }),
  ],
  say: [
    [0.3, 'The model gives each payment a probability, and you choose the cut-off for calling it fraud.'],
    [4, 'A strict cut-off of zero point nine flags only sure cases. Precision is high, but recall drops to forty percent.'],
    [10, 'At zero point five, we get the numbers we just saw.'],
    [14, 'Drop it to zero point one and you catch almost everything, but most flags are false alarms.'],
    [20, 'Which matters more depends on the cost of each mistake. Missing a cancer is far worse than an extra check, so screening favours recall.'],
    [28, 'A spam filter that hides a real email is annoying, so it favours precision.'],
    [34, 'When you need one number, the F1 score combines both.'],
  ],
};

const regression: Scene = {
  id: 'regression',
  title: 'Measuring number predictions',
  dur: 30,
  actors: [
    code('h', 60, 70, 1160, 190, 'house     true      predicted     error\n  A       300k        310k        +10k\n  B       250k        230k        −20k\n  C       400k        405k         +5k', { size: 24, keys: enter(0.3) }),
    chip('mae', 60, 300, 1160, 'MAE: average size of the error ≈ 11.7k', 'info', { keys: enter(8) }),
    chip('rmse', 60, 380, 1160, 'RMSE: squares errors first, so big misses count more', 'info', { keys: enter(15) }),
    chip('r2', 60, 460, 1160, 'R²: share of the variation explained (0 to 1)', 'info', { keys: enter(22) }),
  ],
  say: [
    [0.3, 'Predicting numbers, like house prices, needs different metrics. Here the errors are ten, twenty and five thousand.'],
    [8, 'Mean absolute error averages their size: about eleven point seven thousand. Easy to explain.'],
    [15, 'Root mean squared error squares them first, so one big miss counts much more.'],
    [22, 'And R squared says how much of the variation in prices the model explains, from zero to one.'],
  ],
};

const honest: Scene = {
  id: 'honest',
  title: 'Measure honestly',
  dur: 32,
  actors: [
    chip('h1', 60, 80, 1160, '🧪 score on a held-out test set', 'ok', { keys: enter(0.3) }),
    chip('h2', 60, 160, 1160, '⚖️ compare with a simple baseline', 'info', { keys: enter(6) }),
    chip('h3', 60, 240, 1160, '🔀 small data? use cross-validation', 'info', { keys: enter(14) }),
    chip('h4', 60, 320, 1160, '🚧 watch for leakage', 'warn', { keys: enter(21) }),
    para('p', 60, 420, 1160, 'A metric is only as honest as the data you compute it on.', 26, { tone: 'ghost', keys: enter(26) }),
  ],
  say: [
    [0.3, 'Finally, measure honestly. Compute metrics on a test set the model never saw.'],
    [6, 'Always compare with a simple baseline, like always guessing the most common answer. Our ninety nine percent model was exactly that.'],
    [14, 'With little data, use cross validation: split it several ways and average the scores.'],
    [21, 'And watch for leakage, where information about the answer sneaks into the inputs and makes scores look too good to be true.'],
  ],
};

const recap = recapScene(
  [
    'Accuracy misleads when one class is rare',
    'Confusion matrix: caught, false alarms, missed, let through',
    'Precision: trust a yes · Recall: miss nothing',
    'The threshold trades one for the other; F1 balances',
    'For numbers: MAE, RMSE and R²',
    'Test on held-out data, against a baseline',
  ],
  [
    'Accuracy misleads when one class is rare.',
    'The confusion matrix counts what was caught, false alarms, misses, and what was correctly let through.',
    'Precision tells you whether to trust a yes. Recall tells you whether anything was missed.',
    'The threshold trades one for the other, and F1 balances them.',
    'For number predictions, use mean absolute error, root mean squared error, and R squared.',
    'And always test on held-out data, against a simple baseline.',
  ],
  'Next: how AI learns by trial and error.',
);

const spec: ExplainerSpec = {
  slug: 'evaluation',
  title: 'Is the Model Any Good?',
  subtitle: 'measuring models properly',
  scenes: [intro, trap, matrix, pr, tradeoff, regression, honest, recap],
};
export default spec;
