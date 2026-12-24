import { enter, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * Decision trees and ensembles: a tree as twenty questions, how a split is chosen (purity), deep trees
 * overfitting, random forests (bagging + random features, voting), gradient boosting, and when to use them.
 */

const intro = introScene(
  'Decision Trees & Forests',
  'learning by asking questions',
  'Questions · splits · forests · boosting',
  '🌳 ❓ 🌲 🚀',
  [
    [0.4, 'Some of the most useful models in industry are not neural networks at all. They are trees.'],
    [5.5, 'Here is how decision trees, random forests and boosting work, in about four minutes.'],
  ],
);

const tree: Scene = {
  id: 'tree',
  title: 'Twenty questions',
  dur: 34,
  actors: [
    box('q1', 490, 60, 300, 90, 'income > 40k?', { tone: 'b', size: 28, keys: enter(3) }),
    arrow('a1', 600, 156, 300, 246, { text: 'no', keys: drawIn(8.5) }),
    box('l1', 150, 250, 300, 90, 'decline', { tone: 'bad', size: 28, keys: enter(9) }),
    arrow('a2', 680, 156, 980, 246, { text: 'yes', keys: drawIn(11.5) }),
    box('q2', 840, 250, 300, 90, 'late payments?', { tone: 'b', size: 28, keys: enter(12) }),
    arrow('a3', 940, 346, 830, 426, { text: 'yes', keys: drawIn(17) }),
    box('l2', 690, 430, 260, 80, 'decline', { tone: 'bad', size: 26, keys: enter(17.3) }),
    arrow('a4', 1040, 346, 1110, 426, { text: 'no', keys: drawIn(19) }),
    box('l3', 990, 430, 250, 80, 'approve', { tone: 'ok', size: 26, keys: enter(19.3) }),
    para('p', 60, 410, 580, 'Each answer sends you down a branch until you reach a **leaf**: the decision.', 24, { keys: enter(22) }),
  ],
  say: [
    [0.3, 'A decision tree learns the way you play twenty questions.'],
    [3, 'Say a bank wants to decide on loans. First question: is the income above forty thousand?'],
    [8.5, 'If not, decline.'],
    [11.5, 'If yes, ask another question: any late payments?'],
    [17, 'Late payments: decline. None: approve.'],
    [22, 'Each answer sends you down a branch until you reach a leaf, which holds the decision. And you can read exactly why it decided.'],
  ],
};

const split: Scene = {
  id: 'split',
  title: 'Choosing the best question',
  dur: 36,
  actors: [
    chip('all', 60, 70, 1160, '10 past applicants:   ✅ ✅ ✅ ✅ ✅   ❌ ❌ ❌ ❌ ❌', 'ghost', { keys: enter(0.3) }),
    panel('pa', 60, 160, 560, 250, 'Split on age > 30?', { tone: 'warn', keys: enter(7) }),
    para('pat', 90, 230, 500, 'left:    ✅ ✅ ❌ ❌ ❌\nright:  ✅ ✅ ✅ ❌ ❌\n\nstill mixed', 26, { keys: enter(7.5) }),
    panel('pb', 660, 160, 560, 250, 'Split on income > 40k?', { tone: 'ok', keys: enter(14) }),
    para('pbt', 690, 230, 500, 'left:    ❌ ❌ ❌ ❌\nright:  ✅ ✅ ✅ ✅ ✅ ❌\n\nmuch purer ✓', 26, { keys: enter(14.5) }),
    para('p', 60, 450, 1160, 'The tree tries every question and keeps the one that makes the groups **purest** (scored with Gini impurity or entropy).', 24, { keys: enter(21) }),
  ],
  say: [
    [0.3, 'But how does a tree choose its questions? It learns them from data. Say we have ten past applicants: five repaid, and five did not.'],
    [7, 'Try splitting on age over thirty. Both groups are still a mix of good and bad. Not much help.'],
    [14, 'Now try income over forty thousand. One side is all bad, the other almost all good. Much purer.'],
    [21, 'The tree tries every possible question and keeps the one that makes the groups purest, measured with a score like Gini impurity or entropy. Then it repeats inside each group.'],
  ],
};

const deep: Scene = {
  id: 'deep',
  title: 'Too many questions',
  dur: 36,
  actors: [
    chip('c1', 60, 80, 1160, '🌱 depth 3:    85% on training data  ·  83% on new data', 'ok', { keys: enter(0.3) }),
    chip('c2', 60, 160, 1160, '🌳 depth 20:  100% on training data  ·  68% on new data', 'bad', { keys: enter(7) }),
    para('m', 60, 250, 1160, 'A deep tree can give every training example its own leaf. That is memorising.', 26, { keys: enter(12) }),
    chip('f1', 60, 340, 360, '📏 max depth', 'info', { keys: enter(19) }),
    chip('f2', 460, 340, 360, '🍃 min per leaf', 'info', { keys: enter(20.5) }),
    chip('f3', 860, 340, 360, '✂️ pruning', 'info', { keys: enter(22) }),
    para('p', 60, 440, 1160, 'And one tree is **unstable**: change a few rows and it can change completely.', 24, { tone: 'ghost', keys: enter(27) }),
  ],
  say: [
    [0.3, 'A shallow tree, three levels deep, gets eighty five percent on its training data, and eighty three on new data.'],
    [7, 'Let it grow twenty levels deep, and it scores a perfect hundred in training, but only sixty eight on new data.'],
    [12, 'With enough questions, a tree can give every single training example its own leaf. That is memorising, not learning.'],
    [19, 'So we limit how deep it grows, require a minimum number of examples in each leaf, or prune branches afterwards.'],
    [27, 'There is another problem. A single tree is unstable. Change a few rows of data, and you can get a completely different tree.'],
  ],
};

const VOTES = [
  ['approve', 'ok'],
  ['approve', 'ok'],
  ['decline', 'bad'],
  ['approve', 'ok'],
  ['approve', 'ok'],
] as const;

const forest: Scene = {
  id: 'forest',
  title: 'A random forest',
  dur: 34,
  actors: [
    ...VOTES.flatMap(([v, tone], k) => [
      box(`t${k}`, 60 + k * 236, 80, 210, 100, `🌳 ${k + 1}`, { tone: 'b', keys: enter(0.5 + k * 0.6) }),
      chip(`v${k}`, 60 + k * 236, 300, 210, v, tone, { size: 24, keys: enter(12 + k * 0.5) }),
    ]),
    para('r', 60, 205, 1160, 'Each tree sees a random sample of rows and a random subset of features.', 24, { tone: 'ghost', keys: enter(5) }),
    chip('res', 60, 390, 1160, 'Majority vote: approve (4 of 5)', 'ok', { keys: enter(17) }),
    para('p', 60, 480, 1160, 'Their mistakes differ, so they cancel out. Many wobbly trees make one steady model.', 24, { keys: enter(22) }),
  ],
  say: [
    [0.5, 'The fix is to grow many trees, not one. This is a random forest.'],
    [5, 'Each tree is trained on a random sample of the rows, and at each split it may only look at a random subset of the features. So every tree is a bit different.'],
    [12, 'To decide, every tree votes.'],
    [17, 'The majority wins. Here, four out of five say approve.'],
    [22, 'Each tree makes different mistakes, so the mistakes tend to cancel out. Many wobbly trees together make one steady, accurate model.'],
  ],
};

const STEPS = ['rough guess', 'fixes tree 1’s errors', 'fixes what is left', 'small final fixes'];

const boost: Scene = {
  id: 'boost',
  title: 'Boosting: trees in a line',
  dur: 36,
  actors: [
    ...['tree 1', 'tree 2', 'tree 3', '… tree 500'].flatMap((t, k) => [
      box(`b${k}`, 60 + k * 300, 90, 260, 100, t, { tone: k === 3 ? 'ghost' : 'a', size: 28, keys: enter([3, 6.5, 10, 12][k]) }),
      txt(`s${k}`, 60 + k * 300, 205, 260, STEPS[k], 22, { tone: 'ghost', keys: enter([3.3, 6.8, 10.3, 12.3][k]) }),
    ]),
    ...[0, 1, 2].map((k) => arrow(`a${k}`, 326 + k * 300, 140, 354 + k * 300, 140, { keys: drawIn([6.3, 9.8, 11.8][k], 0.3) })),
    code('sum', 60, 270, 1160, 60, 'prediction = tree 1 + tree 2 + tree 3 + … + tree 500', { size: 24, keys: enter(14) }),
    para('cmp', 60, 360, 1160, '**Forest**: trees side by side, then vote.\n**Boosting**: trees in a line, each one fixing the last.', 24, { keys: enter(20) }),
    chip('libs', 60, 480, 1160, 'XGBoost · LightGBM · CatBoost', 'info', { keys: enter(27) }),
  ],
  say: [
    [0.3, 'Boosting builds trees in a different way: one after another.'],
    [3, 'The first small tree makes a rough guess.'],
    [6.5, 'The second is trained only on the errors the first one made.'],
    [10, 'The third fixes what is still left, and so on, for hundreds of small trees.'],
    [14, 'The final prediction adds them all up.'],
    [20, 'So a forest grows trees side by side and lets them vote. Boosting grows them in a line, each one correcting the last.'],
    [27, 'Libraries like XGBoost, LightGBM and CatBoost do this, and they win a large share of competitions on tabular data.'],
  ],
};

const when: Scene = {
  id: 'when',
  title: 'When to use trees',
  dur: 30,
  actors: [
    panel('tl', 60, 80, 560, 300, 'Trees shine on tables', { tone: 'ok', keys: enter(0.3) }),
    para('tlt', 90, 150, 500, 'Rows and columns: prices, transactions, customers.\n\nFast to train, little preparation, no scaling needed.', 24, { keys: enter(0.8) }),
    panel('nl', 660, 80, 560, 300, 'Neural networks shine on', { tone: 'b', keys: enter(14) }),
    para('nlt', 690, 150, 500, 'Raw, rich data: images, audio and text.', 24, { keys: enter(14.5) }),
    para('p', 60, 420, 1160, 'On tables, gradient boosted trees are a **tough baseline**: try them first.', 26, { keys: enter(20) }),
  ],
  say: [
    [0.3, 'So when should you use trees? They shine on tabular data: rows and columns, like prices, transactions or customer records.'],
    [7, 'They train fast, need little preparation, and do not care if one column is in dollars and another in years.'],
    [14, 'Neural networks win on raw, rich data like images, sound and text.'],
    [20, 'On tables, gradient boosted trees are still a very tough baseline to beat, so many teams try them first.'],
  ],
};

const recap = recapScene(
  [
    'A tree asks yes/no questions down to a leaf',
    'It picks the question that makes groups purest',
    'Deep trees memorise: limit depth or prune',
    'Random forest: many random trees vote',
    'Boosting: each new tree fixes the last one’s errors',
    'On tabular data, boosted trees are hard to beat',
  ],
  [
    'A decision tree asks yes or no questions until it reaches a leaf.',
    'At each step it picks the question that makes the groups purest.',
    'Deep trees memorise, so limit their depth or prune them.',
    'A random forest trains many different trees and lets them vote.',
    'Boosting adds trees one at a time, each fixing the errors of the last.',
    'And on tabular data, boosted trees are hard to beat.',
  ],
  'Next: finding patterns in data that has no labels.',
);

const spec: ExplainerSpec = {
  slug: 'trees',
  title: 'Decision Trees & Forests',
  subtitle: 'learning by asking questions',
  scenes: [intro, tree, split, deep, forest, boost, when, recap],
};
export default spec;
