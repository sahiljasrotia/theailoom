import { at, enter, type ExplainerSpec } from '../engine';
import { box, chip, code, introScene, panel, para, recapScene, type Scene } from '../kit';

/*
 * Evaluating LLM applications: why "looks fine" is not enough, building an eval set, kinds of checks
 * (code, reference, LLM-as-judge, human), judge pitfalls, RAG-specific metrics, and evals as a loop.
 */

const intro = introScene(
  'Evaluating LLM Apps',
  'is it actually working?',
  'Eval sets · checks · LLM judges · RAG · regressions',
  '🧪 📋 ⚖️ 🔁',
  [
    [0.4, 'You change one line of a prompt. Did your app get better, or quietly worse?'],
    [5, 'Without evals, you are guessing. Here is how to test LLM apps properly, in about four minutes.'],
  ],
);

const vibes: Scene = {
  id: 'vibes',
  title: 'Why “looks fine” fails',
  dur: 28,
  actors: [
    chip('v', 60, 80, 1160, '👀 “I tried five questions and it looked fine”', 'warn', { keys: enter(0.3) }),
    chip('p1', 60, 170, 1160, '🎲 the same prompt can give different answers', 'info', { size: 24, keys: enter(6) }),
    chip('p2', 60, 250, 1160, '📝 many good answers, so no single correct string', 'info', { size: 24, keys: enter(10.5) }),
    chip('p3', 60, 330, 1160, '🔀 fixing one case often breaks another', 'info', { size: 24, keys: enter(15) }),
    para('p', 60, 430, 1160, 'You need a repeatable test you can run after every change.', 26, { keys: enter(20) }),
  ],
  say: [
    [0.3, 'Most teams start by trying a few questions and deciding it looks fine. That is often called vibe checking.'],
    [6, 'But the same prompt can give different answers each time.'],
    [10.5, 'There are many good answers, so there is no single correct string to compare against.'],
    [15, 'And fixing one case often quietly breaks another.'],
    [20, 'So you need a repeatable test that you can run after every change.'],
  ],
};

const set: Scene = {
  id: 'set',
  title: 'Build an eval set',
  dur: 32,
  actors: [
    code('e', 60, 70, 1160, 190, 'input:     “Can I return shoes after 40 days?”\nexpect:    says no, quotes the 30-day policy\n           links the returns page\n           polite, under 80 words', {
      size: 24,
      keys: [...enter(0.3), at(5, { hl: 1 }), at(9, { hl: 2 }), at(12, { hl: 3 })],
    }),
    chip('a', 60, 300, 360, '📥 real user questions', 'ok', { size: 24, keys: enter(17) }),
    chip('b', 460, 300, 360, '🧗 tricky edge cases', 'ok', { size: 24, keys: enter(19) }),
    chip('c', 860, 300, 360, '🐞 every past bug', 'ok', { size: 24, keys: enter(21) }),
    para('p', 60, 410, 1160, 'Start with 50 to 200 examples. Grow the set every time something breaks.', 26, { keys: enter(25) }),
  ],
  say: [
    [0.3, 'Start with an eval set: a list of inputs, each with what a good answer must do.'],
    [5, 'For this returns question, a good answer says no and quotes the thirty day policy.'],
    [9, 'It links to the returns page.'],
    [12, 'And it stays polite and short.'],
    [17, 'Fill the set with real user questions,'],
    [19, 'tricky edge cases,'],
    [21, 'and every bug you have ever had.'],
    [25, 'Fifty to two hundred examples is a good start. Add to it every time something breaks.'],
  ],
};

const CHECKS = [
  ['🤖 code checks', 'valid JSON? has a link? under 80 words?', 'ok'],
  ['📏 compare to a reference', 'close to a known good answer?', 'info'],
  ['⚖️ LLM as judge', 'a model scores it with a rubric', 'b'],
  ['🙋 human review', 'slowest, but the ground truth', 'a'],
] as const;

const checks: Scene = {
  id: 'checks',
  title: 'Four kinds of check',
  dur: 36,
  actors: [
    ...CHECKS.flatMap(([t, d, tone], k) => [
      box(`c${k}`, 60 + (k % 2) * 600, 80 + Math.floor(k / 2) * 200, 560, 160, t, { tone, sub: d, keys: enter([0.3, 9, 15, 24][k]) }),
    ]),
    para('p', 60, 490, 1160, 'Use the cheapest check that can catch the problem.', 24, { tone: 'ghost', keys: enter(30) }),
  ],
  say: [
    [0.3, 'Then decide how to score each answer. Cheapest first: plain code checks. Is it valid JSON? Does it include a link? Is it short enough? Fast, free and exact.'],
    [9, 'Second, compare against a reference answer you know is good.'],
    [15, 'Third, LLM as judge: another model reads the answer and scores it against a written rubric. It handles fuzzy things, like tone and accuracy.'],
    [24, 'And fourth, human review. Slow and expensive, but it is the ground truth everything else is measured against.'],
    [30, 'Use the cheapest check that can catch the problem.'],
  ],
};

const judge: Scene = {
  id: 'judge',
  title: 'Judging the judge',
  dur: 30,
  actors: [
    chip('b1', 60, 80, 1160, '📏 prefers longer answers', 'warn', { size: 24, keys: enter(0.3) }),
    chip('b2', 60, 160, 1160, '🥇 prefers whichever answer it reads first', 'warn', { size: 24, keys: enter(4) }),
    chip('b3', 60, 240, 1160, '🪞 prefers its own style', 'warn', { size: 24, keys: enter(8) }),
    para('p', 60, 350, 1160, 'Fixes: a clear rubric, compare two answers in both orders, and check the judge against human scores.', 24, { tone: 'ok', keys: enter(13) }),
  ],
  say: [
    [0.3, 'Model judges have biases. They tend to prefer longer answers.'],
    [4, 'They prefer whichever answer they read first.'],
    [8, 'And they prefer answers written in their own style.'],
    [13, 'So give the judge a clear rubric, compare pairs of answers in both orders, and check a sample of its scores against human ones before you trust it.'],
  ],
};

const rag: Scene = {
  id: 'rag',
  title: 'Testing RAG apps',
  dur: 32,
  actors: [
    panel('r', 60, 80, 560, 260, '1. Retrieval', { tone: 'info', keys: enter(0.3) }),
    para('rt', 90, 150, 500, 'Did the right documents come back in the top few results?', 24, { keys: enter(0.8) }),
    panel('g', 660, 80, 560, 260, '2. Generation', { tone: 'b', keys: enter(9) }),
    para('gt', 690, 150, 500, '**Faithful**: every claim is backed by the documents?\n**Relevant**: does it answer the question?', 24, { keys: enter(9.5) }),
    para('p', 60, 380, 1160, 'Score the two halves separately, so you know which one to fix.', 26, { keys: enter(22) }),
  ],
  say: [
    [0.3, 'Apps that search documents before answering need two kinds of test. First, retrieval: did the right documents come back in the top few results?'],
    [9, 'Second, generation. Is the answer faithful, with every claim backed by those documents? And is it relevant to the question?'],
    [22, 'Score the two halves separately. Then, when quality drops, you know whether to fix the search or the prompt.'],
  ],
};

const loop: Scene = {
  id: 'loop',
  title: 'Evals as a habit',
  dur: 32,
  actors: [
    chip('l1', 60, 80, 1160, '🔁 run the whole eval set on every prompt or model change', 'ok', { size: 24, keys: enter(0.3) }),
    chip('l2', 60, 160, 1160, '👍 in production: ratings, edits, and sampled reviews', 'info', { size: 24, keys: enter(7) }),
    chip('l3', 60, 240, 1160, '🏆 public benchmarks ≠ your task (and may be in training data)', 'warn', { size: 24, keys: enter(14) }),
    para('p', 60, 350, 1160, 'Your own evals are the real benchmark.', 28, { keys: enter(23) }),
  ],
  say: [
    [0.3, 'Make evals a habit. Run the whole set on every prompt change and every new model, like unit tests for code.'],
    [7, 'In production, collect signals too: thumbs up or down, user edits, and a sample of conversations reviewed by people.'],
    [14, 'Be wary of public benchmarks. They measure general skills, not your task, and their questions may have leaked into the model’s training data.'],
    [23, 'Your own evals, on your own data, are the benchmark that matters.'],
  ],
};

const recap = recapScene(
  [
    'Trying a few questions is not testing',
    'Build an eval set from real use and past bugs',
    'Code checks first, then references, judges, humans',
    'LLM judges are biased: use rubrics and check them',
    'RAG: score retrieval and generation separately',
    'Run evals on every change',
  ],
  [
    'Trying a few questions is not testing.',
    'Build an eval set from real questions, edge cases and past bugs.',
    'Use code checks first, then reference answers, model judges and people.',
    'Model judges are biased, so use rubrics and check them against humans.',
    'For RAG apps, score retrieval and generation separately.',
    'And run your evals on every single change.',
  ],
  'Next: how to write prompts that get the answer you want.',
);

const spec: ExplainerSpec = {
  slug: 'llm-evaluation',
  title: 'Evaluating LLM Apps',
  subtitle: 'is it actually working?',
  scenes: [intro, vibes, set, checks, judge, rag, loop, recap],
};
export default spec;
