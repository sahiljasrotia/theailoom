import { at, enter, type ExplainerSpec } from '../engine';
import { box, chip, code, introScene, panel, para, recapScene, type Scene } from '../kit';

/*
 * Doing AI research: reading papers and finding a question, strong baselines, ablations, seeds and
 * noise, a worked "is the gain real?" check, and writing up and releasing the work.
 */

const intro = introScene(
  'Doing AI Research',
  'is the result real?',
  'Papers · baselines · ablations · seeds · sharing',
  '📄 🔬 📊 🚀',
  [
    [0.4, 'Thousands of AI papers appear every month, and many of their results do not hold up.'],
    [5, 'Here is the workflow behind a result people can trust, in about four minutes.'],
  ],
);

const read: Scene = {
  id: 'read',
  title: 'Reading papers, finding a question',
  dur: 32,
  actors: [
    chip('p1', 60, 80, 1160, '1️⃣ first pass: title, abstract, figures, conclusion  (10 minutes)', 'info', { size: 22, keys: enter(0.3) }),
    chip('p2', 60, 160, 1160, '2️⃣ second pass: the method and the results tables', 'info', { size: 22, keys: enter(6) }),
    chip('p3', 60, 240, 1160, '3️⃣ third pass: every detail, only for papers you will build on', 'info', { size: 22, keys: enter(10) }),
    panel('q', 60, 340, 1160, 160, 'A good question', { tone: 'ok', keys: enter(16) }),
    para('qt', 90, 405, 1100, 'Narrow, testable, and cheap to try. Often: where does a known method fail?', 24, { keys: enter(16.5) }),
  ],
  say: [
    [0.3, 'You cannot read every paper in full, so read in passes. First: the title, abstract, figures and conclusion. About ten minutes.'],
    [6, 'Second, for the promising ones: the method and the results.'],
    [10, 'Third, every detail, only for the few papers you will build on.'],
    [16, 'Reading widely shows you gaps. A good research question is narrow, testable, and cheap to try, like: where does a well known method break down?'],
  ],
};

const baselines: Scene = {
  id: 'baselines',
  title: 'Strong baselines',
  dur: 32,
  actors: [
    box('w', 60, 80, 560, 160, 'weak baseline\nold settings, untuned\n→ any idea looks great', { tone: 'bad', size: 22, keys: enter(0.3) }),
    box('s', 660, 80, 560, 160, 'strong baseline\nbest known method, tuned as hard\n→ a fair fight', { tone: 'ok', size: 22, keys: enter(8) }),
    chip('c', 60, 290, 1160, '⚖️ same data split, same compute budget, same tuning effort', 'info', { size: 22, keys: enter(15) }),
    para('p', 60, 390, 1160, 'Log every run: code version, settings, seed, data.', 24, { tone: 'ghost', keys: enter(22) }),
  ],
  say: [
    [0.3, 'Your new method must beat something. Compare it with a weak baseline, an old method with untuned settings, and almost any idea looks great.'],
    [8, 'A strong baseline is the best known method, tuned just as hard as yours.'],
    [15, 'Give them the same data split, the same compute budget, and the same tuning effort. That is a fair fight.'],
    [22, 'And log every run: the code version, the settings, the random seed and the data, so anyone can repeat it.'],
  ],
};

const ROWS: [string, string, string][] = [
  ['full method', '74.1', 'ok'],
  ['− trick A', '73.9', 'ghost'],
  ['− trick B', '70.2', 'bad'],
  ['− trick C', '73.6', 'ghost'],
];

const ablation: Scene = {
  id: 'ablation',
  title: 'Ablations',
  dur: 32,
  actors: [
    ...ROWS.map(([n, v, tone], k) =>
      chip(`r${k}`, 60, 80 + k * 75, 640, `${n}   ${v}`, tone as 'ok' | 'ghost' | 'bad', { size: 24, keys: enter(0.5 + k * 2.5) }),
    ),
    para('p', 760, 110, 460, 'Remove one piece at a time.\n\nTrick B does the real work; A and C barely matter.', 24, { keys: enter(11) }),
    para('q', 60, 420, 1160, 'Example numbers, for illustration.', 20, { tone: 'ghost', keys: enter(2) }),
  ],
  say: [
    [0.3, 'New methods usually combine several tricks. Which ones matter? An ablation removes one piece at a time and measures again.'],
    [11, 'Here, removing trick B drops the score by almost four points, while A and C barely matter. So B does the real work, and the paper should say so.'],
    [22, 'Ablations turn a recipe into an understanding.'],
  ],
};

const seeds: Scene = {
  id: 'seeds',
  title: 'Seeds and noise',
  dur: 34,
  actors: [
    code('c', 60, 70, 1160, 160, 'same code, seed 1:  71.9\nsame code, seed 2:  70.4\nsame code, seed 3:  72.6', {
      size: 24,
      keys: [...enter(0.3), at(1, { hl: 0 }), at(3, { hl: 1 }), at(5, { hl: 2 })],
    }),
    chip('m', 60, 270, 1160, '🎲 run 3–5 seeds; report mean ± spread', 'ok', { size: 24, keys: enter(11) }),
    chip('t', 60, 350, 1160, '📏 1,000 test questions at 70%: about ± 1.4 points of pure luck', 'warn', { size: 24, keys: enter(18) }),
  ],
  say: [
    [0.3, 'Run exactly the same code with a different random seed, and the score changes. Sometimes by more than the gain a paper claims.'],
    [11, 'So run three to five seeds, and report the average and the spread, not your luckiest run.'],
    [18, 'The test set adds noise too. On one thousand questions at seventy percent, the score wobbles by about one and a half points from luck alone.'],
  ],
};

const real: Scene = {
  id: 'real',
  title: 'Is the gain real?',
  dur: 36,
  actors: [
    code('c', 60, 70, 1160, 190, 'A: 71.2 ± 0.8      B: 70.6 ± 1.1      (5 seeds each)\ndifference   = 0.6\nnoise        ≈ 0.61\nt            ≈ 1.0      need about 2.3', {
      size: 24,
      keys: [...enter(0.3), at(1, { hl: 0 }), at(7, { hl: 1 }), at(10, { hl: 2 }), at(15, { hl: 3 })],
    }),
    chip('v', 60, 300, 1160, '🤷 not shown to be better: run more seeds, or call it a tie', 'warn', { size: 24, keys: enter(22) }),
    para('p', 60, 400, 1160, 'With one seed each, A might have shown 72.3 vs 69.4: a “2.9-point win”.', 24, { tone: 'ghost', keys: enter(28) }),
  ],
  say: [
    [0.3, 'Method A averages seventy-one point two over five seeds. Method B averages seventy point six. Is A better?'],
    [7, 'The difference is zero point six.'],
    [10, 'But the noise in that difference is about zero point six too.'],
    [15, 'Their ratio, the t statistic, is about one. To be confident, you would want it above about two point three.'],
    [22, 'So the data do not show that A is better. Run more seeds, or honestly report a tie.'],
    [28, 'With just one seed each, you might have seen a gap of nearly three points, and published a result that nobody could reproduce.'],
  ],
};

const share: Scene = {
  id: 'share',
  title: 'Write it up and share it',
  dur: 34,
  actors: [
    chip('a', 60, 80, 560, '📄 abstract: the key result, with a number', 'info', { size: 22, keys: enter(0.3) }),
    chip('m', 660, 80, 560, '🔧 method: enough to rebuild it', 'info', { size: 22, keys: enter(5) }),
    chip('e', 60, 160, 560, '📊 experiments + ablations', 'info', { size: 22, keys: enter(8) }),
    chip('l', 660, 160, 560, '⚠️ limitations: where it may fail', 'warn', { size: 22, keys: enter(11) }),
    chip('x', 60, 260, 1160, '🌍 preprint on arXiv · conferences and workshops', 'ok', { size: 22, keys: enter(18) }),
    chip('c', 60, 340, 1160, '💾 release code: one command per result, plus the trained weights', 'ok', { size: 22, keys: enter(24) }),
  ],
  say: [
    [0.3, 'Then write it up. The abstract states the key result, with a number.'],
    [5, 'The method gives enough detail to rebuild it.'],
    [8, 'The experiments include the baselines and ablations.'],
    [11, 'And a limitations section says where it may fail. Reviewers trust papers that admit their limits.'],
    [18, 'Post a preprint on arXiv so it is public at once, and submit to a conference. Workshops are a friendly first step.'],
    [24, 'Finally, release the code with one command per result, and the trained weights if you can, so anyone can check your work.'],
  ],
};

const recap = recapScene(
  [
    'Read in passes; pick a narrow, testable question',
    'Beat a strong, equally tuned baseline',
    'Ablate: remove one piece at a time',
    'Run several seeds; report mean and spread',
    'Test whether a gain is bigger than the noise',
    'Write honestly, admit limits, release the code',
  ],
  [
    'Read papers in passes, and pick a narrow, testable question.',
    'Beat a strong baseline that was tuned just as hard.',
    'Ablate: remove one piece at a time to see what matters.',
    'Run several seeds, and report the average and the spread.',
    'Check whether a gain is bigger than the noise.',
    'And write honestly, admit the limits, and release the code.',
  ],
  'That is the whole series. Thanks for watching.',
);

const spec: ExplainerSpec = {
  slug: 'research',
  title: 'Doing AI Research',
  subtitle: 'is the result real?',
  scenes: [intro, read, baselines, ablation, seeds, real, share, recap],
};
export default spec;
