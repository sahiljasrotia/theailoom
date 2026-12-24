import { at, enter, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, type Scene } from '../kit';

/*
 * The ML workflow: frame the decision, the steps of a project, splitting data correctly, leakage,
 * baselines and error analysis, and feature engineering. Running example: predicting customer churn.
 */

const intro = introScene(
  'The ML Workflow',
  'data first, model second',
  'Framing · splitting · leakage · baselines · features',
  '🎯 🗂️ 🧹 📏',
  [
    [0.4, 'In a real machine learning project, the model is the easy part.'],
    [4.5, 'Most of the work, and most of the mistakes, are in the data. Here is the workflow, in about four minutes.'],
  ],
);

const frame: Scene = {
  id: 'frame',
  title: 'Start with the decision',
  dur: 32,
  actors: [
    chip('q', 60, 80, 1160, '❓ “Predict which customers will cancel”', 'ghost', { size: 26, keys: enter(0.3) }),
    chip('d', 60, 170, 1160, '📞 the decision: each week, the team can call 500 customers', 'info', { size: 24, keys: enter(6) }),
    chip('m', 60, 250, 1160, '🎯 so the metric: of our top 500, how many really would cancel?', 'ok', { size: 24, keys: enter(13) }),
    para('p', 60, 360, 1160, 'Not overall accuracy. The metric follows from the decision.', 28, { keys: enter(21) }),
  ],
  say: [
    [0.3, 'Say a company asks you to predict which customers will cancel. Before touching any data, ask: what decision will this prediction drive?'],
    [6, 'Here, the retention team can phone five hundred customers a week.'],
    [13, 'So what matters is this: of the five hundred customers we rank highest, how many really would have cancelled?'],
    [21, 'Not overall accuracy. The right metric follows from the decision, so framing comes first.'],
  ],
};

const STEPS = ['frame', 'get data', 'explore', 'split', 'baseline', 'features & model', 'evaluate & errors', 'test once, ship'];

const steps: Scene = {
  id: 'steps',
  title: 'The workflow',
  dur: 34,
  actors: [
    ...STEPS.map((s, k) =>
      box(`s${k}`, 60 + (k % 4) * 295, k < 4 ? 80 : 230, 250, 100, s, { tone: k === 3 ? 'warn' : 'b', size: 22, keys: enter(0.5 + k * 2.2) }),
    ),
    ...[0, 1, 2, 4, 5, 6].map((k) => arrow(`a${k}`, 310 + (k % 4) * 295, k < 4 ? 130 : 280, 355 + (k % 4) * 295, k < 4 ? 130 : 280, { keys: drawIn(2.3 + k * 2.2, 0.3) })),
    para('p', 60, 380, 1160, 'Around 80% of the time goes on data, not models.', 28, { keys: enter(24) }),
  ],
  say: [
    [0.3, 'The workflow looks like this. Frame the problem.'],
    [2.5, 'Get the data, from logs, databases or labelling.'],
    [4.7, 'Explore it: look for missing values, duplicates and odd outliers.'],
    [7, 'Split it into training, validation and test sets, before anything else.'],
    [9.2, 'Build a simple baseline.'],
    [11.4, 'Then engineer features and train a real model.'],
    [13.6, 'Evaluate it, and look at the actual mistakes it makes, then go round again.'],
    [16, 'Finally, check the test set once, and ship it.'],
    [24, 'In practice, around eighty percent of the time goes on data work, not on the model.'],
  ],
};

const split: Scene = {
  id: 'split',
  title: 'Split before anything else',
  dur: 36,
  actors: [
    box('tr', 60, 80, 560, 90, '📘 train: the practice exercises', { tone: 'b', size: 24, keys: enter(0.3) }),
    box('va', 60, 190, 560, 90, '📝 validation: mock exams', { tone: 'b', size: 24, keys: enter(3) }),
    box('te', 60, 300, 560, 90, '🎓 test: the real exam, sat once', { tone: 'warn', size: 24, keys: enter(6) }),
    chip('r1', 660, 80, 560, '📅 time data → train on past, test on future', 'info', { size: 22, keys: enter(13) }),
    chip('r2', 660, 190, 560, '👤 same person twice → split by person', 'info', { size: 22, keys: enter(20) }),
    chip('r3', 660, 300, 560, '⚖️ rare classes → keep the ratio in each split', 'info', { size: 22, keys: enter(27) }),
  ],
  say: [
    [0.3, 'Think of a student preparing for an exam. The training set is the practice exercises.'],
    [3, 'The validation set is the mock exams, which you use to choose how to teach.'],
    [6, 'And the test set is the real exam, sat only once. If you peek and adjust, the grade stops meaning anything.'],
    [13, 'How you split matters. For data over time, train on the past and test on the future, never a random shuffle.'],
    [20, 'If one customer has many rows, keep all of them on the same side, or the model just recognises the person.'],
    [27, 'And if one class is rare, keep the same ratio of it in every split.'],
  ],
};

const leakage: Scene = {
  id: 'leakage',
  title: 'Leakage: too good to be true',
  dur: 34,
  actors: [
    code('c', 60, 70, 1160, 150, 'features: logins, tenure, support tickets, cancellation_reason\nvalidation score: 99%   →   live: useless', {
      size: 24,
      keys: [...enter(0.3), at(5, { hl: 0 }), at(10, { hl: 1 })],
    }),
    chip('l1', 60, 260, 1160, '🚫 drop anything that only exists after the answer is known', 'bad', { size: 24, keys: enter(15) }),
    chip('l2', 60, 340, 1160, '🧪 fit scalers and vocabularies on training data only', 'warn', { size: 24, keys: enter(21) }),
    chip('l3', 60, 420, 1160, '👯 remove duplicates that sit in both train and test', 'warn', { size: 24, keys: enter(26) }),
  ],
  say: [
    [0.3, 'The most common failure is leakage: information about the answer sneaks into the inputs.'],
    [5, 'Here, the cancellation reason is filled in only after a customer leaves.'],
    [10, 'So the model scores ninety-nine percent in testing, and is useless in real life, where that field is always empty.'],
    [15, 'Rule one: drop anything that only exists after the answer is known.'],
    [21, 'Rule two: fit any scaling or vocabulary on the training data only.'],
    [26, 'Rule three: remove duplicates that appear in both training and test. If a score looks too good, suspect leakage first.'],
  ],
};

const baseline: Scene = {
  id: 'baseline',
  title: 'Baseline first',
  dur: 32,
  actors: [
    box('b', 60, 80, 560, 150, 'rule: “no login in 14 days”\n31% of its top 500 cancel', { tone: 'b', size: 24, keys: enter(0.3) }),
    box('m', 660, 80, 560, 150, 'boosted trees\n52% of its top 500 cancel', { tone: 'ok', size: 24, keys: enter(8) }),
    para('p', 60, 280, 1160, 'Without the baseline, you cannot tell whether 52% is good.', 26, { keys: enter(14) }),
    panel('e', 60, 360, 1160, 140, 'Then read the mistakes', { tone: 'info', keys: enter(20) }),
    para('et', 90, 425, 1100, 'Sort the errors, read 50 of them, and look for a pattern.', 24, { keys: enter(20.5) }),
  ],
  say: [
    [0.3, 'Always start with a baseline: the simplest thing that could work. Here, flag anyone who has not logged in for two weeks. Thirty-one percent of its top five hundred really cancel.'],
    [8, 'A gradient boosted tree model gets fifty-two percent.'],
    [14, 'Without the baseline, you could not tell whether fifty-two percent is impressive or terrible.'],
    [20, 'Then read the mistakes. Look at fifty wrong predictions and you will usually spot a pattern, like a missing feature or bad labels.'],
  ],
};

const features: Scene = {
  id: 'features',
  title: 'Feature engineering',
  dur: 34,
  actors: [
    chip('f1', 60, 80, 560, '📏 scale numbers to similar ranges', 'info', { size: 22, keys: enter(0.3) }),
    chip('f2', 660, 80, 560, '🏷️ categories → one column each', 'info', { size: 22, keys: enter(5) }),
    chip('f3', 60, 160, 560, '❔ missing → fill in, and flag it', 'info', { size: 22, keys: enter(9) }),
    chip('f4', 660, 160, 560, '📅 dates → day of week, days since', 'info', { size: 22, keys: enter(14) }),
    chip('f5', 60, 240, 1160, '➗ combine: price ÷ area = price per square metre', 'info', { size: 22, keys: enter(18) }),
    para('p', 60, 340, 1160, 'Images, audio, text: deep learning learns features itself.\nTables: good features plus boosted trees still often win.', 26, { keys: enter(23) }),
  ],
  say: [
    [0.3, 'Features are the inputs you hand the model. Scale numbers so they sit in similar ranges.'],
    [5, 'Turn categories, like country, into one column each.'],
    [9, 'Fill in missing values, and add a flag saying they were missing, because that can be a clue in itself.'],
    [14, 'Turn dates into useful facts, like the day of the week.'],
    [18, 'And combine columns, like price divided by area.'],
    [23, 'For images, audio and text, deep learning learns its own features from raw data. But for tables, good features and boosted trees still often win.'],
  ],
};

const recap = recapScene(
  [
    'Frame the decision first; the metric follows',
    'Most of the work is data, not the model',
    'Train, validation, test: the test set is used once',
    'Split by time and by person; beware leakage',
    'Always beat a simple baseline; read the errors',
    'Good features matter most on tables',
  ],
  [
    'Frame the decision first, and the metric follows from it.',
    'Most of the work is data, not the model.',
    'Train, validation and test sets, and the test set is used only once.',
    'Split by time and by person, and beware of leakage.',
    'Always compare against a simple baseline, and read the errors.',
    'And on tables, good features matter most.',
  ],
  'Next: how to tell whether a model is any good.',
);

const spec: ExplainerSpec = {
  slug: 'ml-workflow',
  title: 'The ML Workflow',
  subtitle: 'data first, model second',
  scenes: [intro, frame, steps, split, leakage, baseline, features, recap],
};
export default spec;
