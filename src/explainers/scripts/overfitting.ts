import { at, enter, type ExplainerSpec } from '../engine';
import { box, chip, code, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * Overfitting: memorising vs learning, under/good/over fit, train/validation/test splits and loss
 * curves, and the fixes: more data, simpler models, L2, dropout, early stopping, augmentation.
 */

const intro = introScene(
  'Why Models Memorise',
  'overfitting and how to stop it',
  'Under vs over · splits · loss curves · regularisation',
  '📝 🧠 📉 🛑',
  [
    [0.4, 'A model can score a hundred percent in training, then fail on real data. Why?'],
    [5, 'Because it memorised instead of learning. Here is how to spot it and fix it, in about four minutes.'],
  ],
);

const exam: Scene = {
  id: 'exam',
  title: 'Memorising vs understanding',
  dur: 30,
  actors: [
    panel('a', 60, 80, 560, 300, 'Student A memorises', { tone: 'bad', keys: enter(0.3) }),
    para('at', 90, 150, 500, 'Learns last year’s answers by heart.\n\nPractice test: 100%\nReal exam: 45%', 26, { keys: enter(0.8) }),
    panel('b', 660, 80, 560, 300, 'Student B understands', { tone: 'ok', keys: enter(8) }),
    para('bt', 690, 150, 500, 'Learns how to solve the problems.\n\nPractice test: 88%\nReal exam: 85%', 26, { keys: enter(8.5) }),
    para('p', 60, 420, 1160, 'Machine learning wants student B: good on **new** data, not just the data it trained on.', 26, { keys: enter(16) }),
  ],
  say: [
    [0.3, 'Picture two students. Student A memorises last year’s answers. A perfect score on the practice test, then forty five percent on the real exam.'],
    [8, 'Student B learns how to solve the problems. A bit lower in practice, but almost the same on the real exam.'],
    [16, 'In machine learning, we want student B. What counts is how well a model does on new data, called generalisation.'],
  ],
};

const FITS = [
  { t: 'Underfit', s: 'too simple: misses the pattern', tone: 'warn' as const, d: '— straight line through a curve' },
  { t: 'Good fit', s: 'follows the trend', tone: 'ok' as const, d: '⌒ smooth curve, ignores the noise' },
  { t: 'Overfit', s: 'too flexible: learns the noise', tone: 'bad' as const, d: '〰️ wiggles through every point' },
];

const fits: Scene = {
  id: 'fits',
  title: 'Too simple, just right, too flexible',
  dur: 34,
  actors: [
    ...FITS.flatMap((f, k) => [
      box(`f${k}`, 40 + k * 410, 110, 380, 170, f.t, { tone: f.tone, sub: f.s, keys: enter(0.5 + k * 7) }),
      para(`d${k}`, 40 + k * 410, 300, 380, f.d, 22, { tone: 'ghost', keys: enter(1 + k * 7) }),
    ]),
    code('tbl', 40, 400, 1200, 130, '              training error    new-data error\nunderfit          high              high\ngood fit          low               low\noverfit           ~0                high', {
      size: 22,
      keys: [...enter(22), at(24, { hl: 3 })],
    }),
  ],
  say: [
    [0.5, 'Fit a model to some noisy points. Too simple, like a straight line through a curve, and it misses the pattern. That is underfitting.'],
    [7.5, 'Just right: a smooth curve that follows the trend and ignores the noise.'],
    [14.5, 'Too flexible, and it wiggles through every single point, noise included. That is overfitting.'],
    [22, 'The giveaway: an overfit model has almost zero error on its training data, but a high error on new data.'],
  ],
};

const split: Scene = {
  id: 'split',
  title: 'Keep some data hidden',
  dur: 34,
  actors: [
    box('tr', 60, 120, 780, 100, 'training 70%', { tone: 'b', sub: 'the model learns from this', size: 26, keys: enter(0.3) }),
    box('va', 850, 120, 180, 100, 'validation 15%', { tone: 'info', size: 20, keys: enter(5) }),
    box('te', 1040, 120, 180, 100, 'test 15%', { tone: 'a', size: 20, keys: enter(11) }),
    para('vt', 60, 270, 1160, '**Validation**: check progress and choose settings while you work.', 26, { keys: enter(5.5) }),
    para('tt', 60, 340, 1160, '**Test**: look once, at the very end, for an honest score.', 26, { keys: enter(11.5) }),
    para('p', 60, 430, 1160, 'If you keep tuning against the test set, it stops being new data.', 26, { tone: 'warn', keys: enter(19) }),
  ],
  say: [
    [0.3, 'So never judge a model on the data it trained on. Split your data first. Most of it is for training.'],
    [5, 'Some is held back for validation, to check progress and choose settings as you go.'],
    [11, 'And some is locked away as a test set, used once at the end for an honest score.'],
    [19, 'If you keep tweaking until the test score looks good, the test set quietly becomes training data, and the score is no longer honest.'],
  ],
};

const curves: Scene = {
  id: 'curves',
  title: 'Reading the loss curves',
  dur: 36,
  actors: [
    code(
      'c',
      60,
      80,
      760,
      300,
      'epoch   train loss   validation loss\n  1        0.90          0.92\n  5        0.45          0.48\n 10        0.25          0.31   ← best\n 20        0.10          0.38\n 40        0.02          0.55',
      { size: 24, keys: [...enter(0.3), at(8, { hl: 3 }), at(14, { hl: 5 })] },
    ),
    chip('g', 860, 120, 360, 'both falling: learning', 'ok', { size: 22, keys: enter(4) }),
    chip('o', 860, 200, 360, 'gap growing: overfitting', 'bad', { size: 22, keys: enter(14) }),
    para('p', 60, 420, 1160, 'Early stopping: keep the weights from the epoch with the lowest validation loss.', 26, { tone: 'ok', keys: enter(22) }),
  ],
  say: [
    [0.3, 'While training, track the loss on both sets. At first, both fall together: the model is learning real patterns.'],
    [8, 'Around epoch ten, validation loss is at its lowest.'],
    [14, 'After that, training loss keeps falling, but validation loss rises. The gap is the model memorising.'],
    [22, 'The simplest fix is early stopping: keep the weights from the best validation epoch, and stop there.'],
  ],
};

const FIXES = [
  { t: '📦 more data', s: 'harder to memorise millions of examples' },
  { t: '🔄 augmentation', s: 'flip, crop and recolour images for “new” data' },
  { t: '⚖️ L2 / weight decay', s: 'penalise large weights → smoother models' },
  { t: '🎲 dropout', s: 'switch off random neurons while training' },
  { t: '✂️ simpler model', s: 'fewer layers or features' },
];

const fixes: Scene = {
  id: 'fixes',
  title: 'More ways to fix it',
  dur: 40,
  actors: FIXES.flatMap((f, k) => [
    chip(`k${k}`, 60, 80 + k * 86, 380, f.t, (['ok', 'ok', 'b', 'b', 'info'] as const)[k], { keys: enter(0.3 + k * 6) }),
    para(`s${k}`, 480, 90 + k * 86, 740, f.s, 24, { keys: enter(0.6 + k * 6) }),
  ]),
  say: [
    [0.3, 'Other fixes. The best one is more data: it is much harder to memorise millions of examples than a hundred.'],
    [6.3, 'If you cannot get more, make more. Flip, crop and recolour images, so every pass looks a little different.'],
    [12.3, 'Weight decay, also called L2, adds a penalty for large weights. That pushes the model towards smoother, simpler answers.'],
    [18.3, 'Dropout switches off random neurons during training, so the network cannot rely on any single one.'],
    [24.3, 'And sometimes the answer is simply a smaller model. Try one fix at a time, and check validation loss after each.'],
  ],
};

const llm: Scene = {
  id: 'llm',
  title: 'Big models, a twist',
  dur: 28,
  actors: [
    box('b', 60, 100, 1160, 130, 'Huge networks, trained on huge data, often generalise better', { tone: 'b', size: 28, keys: enter(0.3) }),
    para('p', 60, 280, 1160, 'Overfitting still bites: fine-tune an LLM too long on a small set and it parrots those examples.', 26, { tone: 'warn', keys: enter(9) }),
    txt('t', 60, 400, 1160, 'Try it: the overfitting playground', 26, { tone: 'ghost', keys: enter(18) }),
  ],
  say: [
    [0.3, 'A twist: very large neural networks, trained on enormous datasets, often generalise better than smaller ones, even with billions of weights.'],
    [9, 'But overfitting still bites. Fine-tune a language model too long on a small set, and it starts repeating those examples word for word.'],
    [18, 'You can watch a model overfit, and fix it, in the playground.'],
  ],
};

const recap = recapScene(
  [
    'Goal: do well on new data, not just training data',
    'Underfit = too simple; overfit = memorises noise',
    'Split: train · validation · test (look once)',
    'Rising validation loss = stop',
    'More data, augmentation, weight decay, dropout',
  ],
  [
    'The goal is to do well on new data, not just the training data.',
    'Too simple underfits. Too flexible overfits, by memorising noise.',
    'Split your data into training, validation and test, and look at the test set only once.',
    'When validation loss starts rising, stop.',
    'And use more data, augmentation, weight decay or dropout to keep the model honest.',
  ],
  'Next: how AI sees images.',
);

const spec: ExplainerSpec = {
  slug: 'overfitting',
  title: 'Why Models Memorise',
  subtitle: 'overfitting and how to stop it',
  scenes: [intro, exam, fits, split, curves, fixes, llm, recap],
};
export default spec;
