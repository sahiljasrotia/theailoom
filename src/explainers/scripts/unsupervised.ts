import { at, enter, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * Unsupervised learning: no labels, clustering customers, k-means step by step, PCA for shrinking
 * data, anomaly detection, and self-supervised learning as the modern twist.
 */

const intro = introScene(
  'Patterns Without Labels',
  'unsupervised learning',
  'Clustering · k-means · PCA · anomalies',
  '🧩 🎯 📉 🚨',
  [
    [0.4, 'Most data in the world has no labels. Nobody has marked what anything is.'],
    [5, 'Unsupervised learning finds structure anyway. Here is how, in about four minutes.'],
  ],
);

const labels: Scene = {
  id: 'labels',
  title: 'Data without answers',
  dur: 28,
  actors: [
    panel('s', 60, 80, 560, 300, 'Supervised', { tone: 'b', keys: enter(0.3) }),
    para('st', 90, 150, 500, 'Every example comes with its answer.\n\n📧 → spam / not spam\n🏠 → sale price', 24, { keys: enter(0.8) }),
    panel('u', 660, 80, 560, 300, 'Unsupervised', { tone: 'ok', keys: enter(8) }),
    para('ut', 690, 150, 500, 'Just the data, no answers.\n\nFind groups, structure and oddities.', 24, { keys: enter(8.5) }),
    para('p', 60, 420, 1160, 'Labels are slow and expensive to make. Raw data is everywhere.', 26, { tone: 'ghost', keys: enter(17) }),
  ],
  say: [
    [0.3, 'So far, our models learned from examples with answers: this email is spam, this house sold for that price. That is supervised learning.'],
    [8, 'Unsupervised learning gets only the data, with no answers at all. Its job is to find structure: groups, patterns and oddities.'],
    [17, 'That matters, because labels are slow and expensive to make, while raw data is everywhere.'],
  ],
};

const DOTS = '●   ●   ●\n  ●   ●\n●   ●   ●';
const GROUPS = [
  ['bargain hunters', 'a'],
  ['big weekend spenders', 'b'],
  ['loyal regulars', 'ok'],
] as const;

const clusters: Scene = {
  id: 'clusters',
  title: 'Clustering',
  dur: 30,
  actors: [
    ...GROUPS.flatMap(([name, tone], k) => [
      txt(`g${k}`, 80 + k * 400, 80 + (k % 2) * 30, 320, DOTS, 54, { tone: 'ghost', keys: [...enter(0.5 + k * 0.4), at(12, { tone })] }),
      txt(`n${k}`, 80 + k * 400, 330, 320, name, 24, { tone, keys: enter(14 + k * 1.2) }),
    ]),
    para('ax', 60, 390, 1160, 'each dot = one customer (spend, visits per month)', 22, { tone: 'ghost', keys: enter(2) }),
    para('p', 60, 460, 1160, 'Nobody told the model these groups exist. It found them; people give them names.', 26, { keys: enter(20) }),
  ],
  say: [
    [0.3, 'Say a shop has thousands of customers. For each one it knows how much they spend and how often they visit. Each dot is one customer.'],
    [12, 'Clustering finds the natural groups.'],
    [14, 'Maybe bargain hunters, big weekend spenders, and loyal regulars.'],
    [20, 'Nobody told the model these groups exist. It found them in the data, and a person gives them names.'],
  ],
};

const kmeans: Scene = {
  id: 'kmeans',
  title: 'k-means, step by step',
  dur: 40,
  actors: [
    code(
      'c',
      60,
      70,
      1160,
      190,
      '1. pick k = 3 centres at random\n2. give each point to its nearest centre\n3. move each centre to the middle of its points\n4. repeat 2 and 3 until nothing changes',
      { size: 24, keys: [...enter(0.3), at(3, { hl: 0 }), at(10, { hl: 1 }), at(15, { hl: 2 }), at(20, { hl: 3 })] },
    ),
    chip('r1', 60, 300, 260, 'round 1: messy', 'warn', { size: 22, keys: enter(22) }),
    chip('r2', 360, 300, 260, 'round 2: better', 'info', { size: 22, keys: enter(23.5) }),
    chip('r3', 660, 300, 260, 'round 3: tidy', 'ok', { size: 22, keys: enter(25) }),
    chip('r4', 960, 300, 260, 'centres stop ✓', 'ok', { size: 22, keys: enter(26.5) }),
    para('p', 60, 400, 1160, 'You choose **k**. Try a few values and see which groups make sense (the “elbow” plot helps).', 24, { keys: enter(30) }),
  ],
  say: [
    [0.3, 'The classic clustering method is k-means, and it is surprisingly simple.'],
    [3, 'First, choose how many groups you want, called k, and drop k centres at random.'],
    [10, 'Next, give every point to its nearest centre.'],
    [15, 'Then move each centre to the middle of the points it got.'],
    [20, 'Repeat those two steps.'],
    [22, 'Each round the groups get tidier, until the centres stop moving.'],
    [30, 'The catch: you pick k yourself. Try a few values and see which grouping makes sense. A chart called the elbow plot helps.'],
  ],
};

const pca: Scene = {
  id: 'pca',
  title: 'Shrinking data with PCA',
  dur: 38,
  actors: [
    box('big', 60, 90, 380, 140, '100 columns', { tone: 'b', sub: 'hard to plot or use', keys: enter(0.3) }),
    arrow('a', 450, 160, 590, 160, { text: 'PCA', keys: drawIn(8) }),
    box('small', 600, 90, 300, 140, '2 columns', { tone: 'ok', sub: 'most spread kept', keys: enter(8.5) }),
    para('kept', 930, 120, 300, 'e.g. 92% of the variation kept', 22, { tone: 'ghost', keys: enter(9) }),
    para('how', 60, 280, 1160, 'PCA finds the directions where the data varies most, and keeps only those.', 26, { keys: enter(15) }),
    para('ex', 60, 360, 1160, 'Height and arm span rise together, so one “size” direction says almost as much as both.', 24, { tone: 'ghost', keys: enter(22) }),
    chip('use', 60, 470, 1160, 'Uses: plot data in 2D · faster training · compression', 'info', { keys: enter(30) }),
  ],
  say: [
    [0.3, 'The other big job is shrinking data. Imagine each row has a hundred columns. You cannot plot that, and models train slowly on it.'],
    [8, 'Principal component analysis, or PCA, squeezes it down to a few columns while keeping most of the information.'],
    [15, 'It finds the directions in which the data varies most, and keeps only those.'],
    [22, 'For example, height and arm span rise together, so one combined size direction tells you almost as much as both.'],
    [30, 'That lets you plot data in two dimensions, speed up training, or compress it.'],
  ],
};

const anomaly: Scene = {
  id: 'anomaly',
  title: 'Spotting the odd one out',
  dur: 32,
  actors: [
    code(
      'tx',
      60,
      70,
      1160,
      190,
      'coffee          £3.20      London, 8 a.m.\ngroceries      £45.10      London, 6 p.m.\nbus fare        £1.75      London, 9 a.m.\nlaptop      £1,899.00      abroad, 3 a.m.',
      { size: 24, keys: [...enter(0.3), at(10, { hl: 3 })] },
    ),
    para('p', 60, 300, 1160, 'Learn what **normal** looks like, then flag whatever does not fit.', 26, { keys: enter(14) }),
    chip('u1', 60, 390, 360, '💳 card fraud', 'info', { keys: enter(20) }),
    chip('u2', 460, 390, 360, '🏭 failing machines', 'info', { keys: enter(21.5) }),
    chip('u3', 860, 390, 360, '🔐 break-ins', 'info', { keys: enter(23) }),
  ],
  say: [
    [0.3, 'Unsupervised learning also spots things that do not belong. Here is a card’s recent history: coffee, groceries, bus fares, all in London.'],
    [10, 'Then a laptop for almost two thousand pounds, in another country, at three in the morning.'],
    [14, 'The model learned what normal looks like for this card, so it can flag whatever does not fit, without anyone labelling fraud first.'],
    [20, 'The same idea catches card fraud, machines about to fail, and network break-ins.'],
  ],
};

const selfsup: Scene = {
  id: 'self',
  title: 'The modern twist',
  dur: 28,
  actors: [
    panel('pn', 60, 80, 1160, 250, 'Self-supervised learning', { tone: 'b', keys: enter(0.3) }),
    para('pt', 90, 150, 1100, 'The cat sat on the ___   →   predict “mat”\n\nThe text supplies its own answer, so no labelling is needed.', 26, { keys: enter(6) }),
    para('p', 60, 380, 1160, 'And clustering **embeddings** groups documents by meaning.', 26, { keys: enter(17) }),
  ],
  say: [
    [0.3, 'Here is the modern twist. Large language models also learn from raw, unlabelled text.'],
    [6, 'They hide the next word and predict it, so the text provides its own answers. This is called self-supervised learning, and it is how today’s models learn from so much data.'],
    [17, 'And clustering still matters: group document embeddings, and similar topics land together.'],
  ],
};

const recap = recapScene(
  [
    'Unsupervised = data without answers',
    'Clustering finds natural groups',
    'k-means: nearest centre, move centres, repeat',
    'PCA keeps the directions with the most variation',
    'Anomaly detection flags what does not fit',
    'LLMs learn self-supervised from raw text',
  ],
  [
    'Unsupervised learning works with data that has no answers.',
    'Clustering finds the natural groups in it.',
    'k-means gives each point to its nearest centre, moves the centres, and repeats.',
    'PCA shrinks data by keeping the directions with the most variation.',
    'Anomaly detection learns what is normal and flags what does not fit.',
    'And large language models learn self-supervised, straight from raw text.',
  ],
  'Next: the workflow of a real machine learning project.',
);

const spec: ExplainerSpec = {
  slug: 'unsupervised',
  title: 'Finding Patterns Without Labels',
  subtitle: 'unsupervised learning',
  scenes: [intro, labels, clusters, kmeans, pca, anomaly, selfsup, recap],
};
export default spec;
