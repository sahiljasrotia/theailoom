import { at, enter, type Actor, type ExplainerSpec, type Tone } from '../engine';
import { arrow, box, chip, drawIn, introScene, para, recapScene, txt, type Scene } from '../kit';

/*
 * What happens before an LLM is trained: splitting the compute budget between model size and
 * tokens, collecting text, cleaning and filtering it, removing duplicates, the tokenizer and the
 * data mix (with decontamination), and pilot runs before the big run.
 */

const intro = introScene(
  'Before an LLM Is Trained',
  'data, cleaning and a plan',
  'Budget · collect · clean · deduplicate · mix · pilot runs',
  '📦 🧹 🧪 🚀',
  [
    [0.4, 'Training a large language model takes months and costs millions. But much of what decides how good it will be happens before training starts.'],
    [6, 'Here is that work, step by step. About four minutes.'],
  ],
  11,
);

const budget: Scene = {
  id: 'budget',
  title: '1 · Split the budget',
  dur: 30,
  actors: [
    box('c', 60, 90, 300, 130, 'Compute budget', { tone: 'a', sub: 'GPUs × days', keys: enter(0.3) }),
    arrow('a1', 366, 155, 474, 155, { keys: drawIn(3) }),
    box('p', 480, 90, 300, 130, 'Parameters', { tone: 'b', sub: 'how big the model is', keys: enter(3.5) }),
    txt('x', 790, 128, 60, '×', 44, { align: 'center', keys: enter(5) }),
    box('t', 860, 90, 360, 130, 'Training tokens', { tone: 'info', sub: 'how much text it reads', keys: enter(5) }),
    chip('ch', 60, 280, 1160, '📐 Chinchilla study (2022): about 20 tokens per parameter', 'ghost', { size: 22, keys: enter(11) }),
    chip('ll', 60, 350, 1160, '🦙 Llama 3 8B (2024): about 15 trillion tokens, ~1,900 per parameter', 'ok', { size: 22, keys: enter(17) }),
    para('pw', 60, 450, 1160, 'A small model trained for longer is cheaper to run for millions of users.', 24, { tone: 'warn', keys: enter(24) }),
  ],
  say: [
    [0.3, 'First, the team decides how much computing power it can spend: so many GPUs for so many days.'],
    [3.5, 'That budget is split between how big the model is, measured in parameters,'],
    [5, 'and how much text it reads, measured in tokens.'],
    [11, 'A 2022 study called Chinchilla found that, for a fixed budget, about twenty tokens per parameter gives the best model.'],
    [17, 'Today, teams go far beyond that. Llama 3, with eight billion parameters, read about fifteen trillion tokens.'],
    [24, 'Why? A smaller model trained for longer is cheaper to run when millions of people use it.'],
  ],
};

const SOURCES: [string, Tone][] = [
  ['🌐 web pages', 'b'],
  ['💻 code', 'a'],
  ['📚 books', 'c'],
  ['🔬 scientific papers', 'info'],
  ['📖 Wikipedia', 'ok'],
  ['🧮 maths', 'd'],
];
const collect: Scene = {
  id: 'collect',
  title: '2 · Collect the text',
  dur: 30,
  actors: [
    ...SOURCES.map(([label, tone], k) => chip(`s${k}`, 60 + (k % 3) * 390, 90 + Math.floor(k / 3) * 76, 370, label, tone, { size: 22, keys: enter(2 + k * 0.6) })),
    para('p1', 60, 280, 1160, 'Common Crawl, a free web archive, has collected **billions** of pages since 2008.', 24, { keys: enter(9) }),
    para('p2', 60, 360, 1160, 'Teams must respect licences, robots.txt and opt-outs, and the rules differ by country.', 24, { tone: 'warn', keys: enter(16) }),
    para('p3', 60, 450, 1160, 'Raw web text is mostly menus, adverts, spam and copies.', 24, { tone: 'bad', keys: enter(23) }),
  ],
  say: [
    [0.3, 'Next, collect text. Lots of it.'],
    [2, 'Web pages, code, books, scientific papers, Wikipedia and maths.'],
    [9, 'The biggest source is the web. Common Crawl, a free archive, has collected billions of pages since 2008.'],
    [16, 'Teams must respect licences, robots.txt files and opt-outs, and the rules differ by country.'],
    [23, 'And raw web text is mostly menus, adverts, spam and copies. So the next job is cleaning.'],
  ],
};

const STEPS: [string, number][] = [
  ['🧾 pull the text out of the HTML', 100],
  ['🌍 keep the languages you want', 60],
  ['⭐ quality filters', 25],
  ['🔒 mask personal data', 25],
  ['🚫 drop harmful content', 22],
];
const clean: Scene = {
  id: 'clean',
  title: '3 · Clean and filter',
  dur: 36,
  actors: [
    ...STEPS.flatMap(([label, n], k): Actor[] => {
      const t = [0.3, 4, 8, 22, 27][k];
      return [
        chip(`c${k}`, 60, 80 + k * 76, 520, label, 'b', { size: 22, keys: enter(t) }),
        box(`n${k}`, 620, 80 + k * 76, Math.max(n * 5.6, 120), 52, `${n} pages`, { tone: k === 4 ? 'ok' : 'info', size: 20, keys: enter(t + 0.5) }),
      ];
    }),
    para('p', 60, 480, 1160, 'Illustrative numbers. Quality filters can be simple rules, or a small model that scores each page.', 22, { tone: 'ghost', keys: enter(14) }),
  ],
  say: [
    [0.3, 'Cleaning happens in steps. Imagine starting with a hundred pages.'],
    [4, 'First, pull the readable text out of the web page code.'],
    [8, 'Then keep only the languages you want.'],
    [12, 'Then quality filters: drop pages that are too short, mostly symbols, or spam. Some teams use a small model that scores how useful each page is.'],
    [22, 'Then mask personal data, such as email addresses and phone numbers.'],
    [27, 'And drop harmful content. These numbers are illustrative, but most of the raw web is thrown away.'],
  ],
};

const dedup: Scene = {
  id: 'dedup',
  title: '4 · Remove duplicates',
  dur: 30,
  actors: [
    box('d1', 60, 90, 520, 150, 'Page A', { tone: 'info', size: 24, sub: '“Accept cookies to continue…\nBest pasta: boil the water…”', keys: enter(0.3) }),
    box('d2', 700, 90, 520, 150, 'Page B', {
      tone: 'info',
      size: 24,
      sub: '“Accept cookies to continue…\nBest pasta: boil water first…”',
      keys: [...enter(1), at(12, { tone: 'bad', strike: true })],
    }),
    chip('ex', 60, 290, 560, '#️⃣ exact copies: same hash', 'b', { size: 22, keys: enter(6) }),
    chip('nd', 660, 290, 560, '🔍 near-copies: MinHash', 'b', { size: 22, keys: enter(9) }),
    para('w1', 60, 380, 1160, 'Duplicates waste compute and make the model **memorise** text word for word.', 24, { tone: 'warn', keys: enter(17) }),
    para('w2', 60, 470, 1160, 'In web crawls, a large share of pages turn out to be near-copies.', 22, { tone: 'ghost', keys: enter(24) }),
  ],
  say: [
    [0.3, 'Next, remove duplicates. The web copies itself constantly.'],
    [6, 'Exact copies are easy: give every page a short fingerprint, called a hash, and drop repeats.'],
    [9, 'Near-copies need a trick called MinHash, which compares small overlapping pieces of text and flags pages that are almost the same.'],
    [17, 'Why bother? Duplicates waste compute, and text seen many times gets memorised word for word, including private details.'],
    [24, 'In web crawls, a large share of pages turn out to be near-copies.'],
  ],
};

const MIX: [string, number, Tone][] = [
  ['web', 55, 'b'],
  ['code', 20, 'a'],
  ['books & papers', 12, 'c'],
  ['maths', 8, 'd'],
  ['other', 5, 'ghost'],
];
const mix: Scene = {
  id: 'mix',
  title: '5 · Tokenizer and mix',
  dur: 34,
  actors: [
    txt('h1', 60, 70, 560, 'Train the tokenizer', 28, { weight: 700, keys: enter(0.3) }),
    chip('tk1', 60, 130, 560, '🧩 learn ~100,000 token pieces', 'b', { size: 22, keys: enter(1) }),
    chip('tk2', 60, 200, 560, '🦙 Llama 3: about 128,000', 'ghost', { size: 22, keys: enter(5) }),
    txt('h2', 660, 70, 560, 'Choose the mix (illustrative)', 28, { weight: 700, keys: enter(9) }),
    ...MIX.flatMap(([label, pct, tone], k): Actor[] => [
      txt(`ml${k}`, 660, 140 + k * 62, 190, label, 22, { align: 'right', keys: enter(10 + k * 0.4) }),
      box(`mb${k}`, 870, 130 + k * 62, Math.max(pct * 6, 70), 50, `${pct}%`, { tone, size: 20, keys: enter(10 + k * 0.4) }),
    ]),
    para('dc', 60, 470, 1160, '**Decontaminate**: remove benchmark test questions, or later scores look better than they are.', 24, { tone: 'warn', keys: enter(22) }),
  ],
  say: [
    [0.3, 'Two more choices. First, the tokenizer is trained on a sample of the data. It learns its pieces, often a hundred thousand or more.'],
    [5, 'Llama 3 uses about a hundred and twenty-eight thousand.'],
    [9, 'Second, the mix: how much web text, code, books, papers and maths. These shares are made up, but code and maths are often boosted, because they seem to help reasoning.'],
    [22, 'And decontaminate: remove the questions of the tests that will be used later, or the scores will look better than they really are.'],
  ],
};

const pilot: Scene = {
  id: 'pilot',
  title: '6 · Test before the big run',
  dur: 34,
  actors: [
    chip('s1', 60, 90, 340, '🧪 small pilot runs', 'info', { size: 22, keys: enter(0.3) }),
    arrow('a1', 406, 116, 464, 116, { keys: drawIn(6) }),
    chip('s2', 470, 90, 340, '📈 predict the big run', 'b', { size: 22, keys: enter(6.5) }),
    arrow('a2', 816, 116, 874, 116, { keys: drawIn(12) }),
    chip('s3', 880, 90, 340, '🚀 start the real run', 'ok', { size: 22, keys: enter(12.5) }),
    para('p1', 60, 190, 1160, 'Pilot runs choose the learning rate, batch size and data mix. **Scaling laws** predict how the big model will do.', 24, { keys: enter(3) }),
    chip('g', 60, 300, 560, '🖥 thousands of GPUs, weeks or months', 'a', { size: 22, keys: enter(15) }),
    chip('k', 660, 300, 560, '💾 save checkpoints regularly', 'c', { size: 22, keys: enter(19) }),
    para('p2', 60, 400, 1160, 'Engineers watch for **loss spikes** and hardware failures, and restart from the last checkpoint.', 24, { tone: 'warn', keys: enter(23) }),
    para('p3', 60, 490, 1160, 'Only then does pretraining begin.', 26, { tone: 'ok', keys: enter(30) }),
  ],
  say: [
    [0.3, 'Finally, test before the big run. The team trains small pilot models first.'],
    [3, 'Pilot runs choose the learning rate, the batch size and the data mix.'],
    [6, 'And scaling laws, smooth curves fitted to the small runs, predict how well the big model will do.'],
    [12, 'Then the real run starts.'],
    [15, 'It can use thousands of GPUs for weeks or months, so the model is saved regularly, in checkpoints.'],
    [23, 'Engineers watch for sudden loss spikes and hardware failures, and restart from the last checkpoint when needed.'],
    [30, 'Only now does pretraining begin.'],
  ],
};

const recap = recapScene(
  [
    'Budget → model size × training tokens',
    'Collect web, code, books, papers',
    'Clean, filter, mask personal data',
    'Deduplicate, train the tokenizer, set the mix',
    'Pilot runs, then the big run',
  ],
  [
    'Split the budget between model size and training tokens.',
    'Collect web pages, code, books and papers.',
    'Clean, filter and mask personal data.',
    'Remove duplicates, train the tokenizer and choose the mix.',
    'Test with pilot runs, then start the big run.',
  ],
  'Next: how large language models are trained.',
);

const spec: ExplainerSpec = {
  slug: 'llm-data',
  title: 'Before an LLM Is Trained',
  subtitle: 'data, cleaning and a plan',
  scenes: [intro, budget, collect, clean, dedup, mix, pilot, recap],
};
export default spec;
