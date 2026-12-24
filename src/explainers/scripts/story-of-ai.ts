import { at, enter, type Actor, type ExplainerSpec, type Tone } from '../engine';
import { arrow, box, chip, drawIn, emo, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * The story of AI: the maths roots, the birth of the field, rules versus learning, two winters,
 * the data era, the 2012 deep learning moment, transformers and scaling, ChatGPT, and agents today.
 */

const intro = introScene(
  'The Story of AI',
  'from 1763 to today',
  'Ideas · winters · breakthroughs · what comes next',
  '📜 🧠 ❄️ 🚀',
  [
    [0.4, 'The story of artificial intelligence, from an essay on probability to AI agents, in about six minutes.'],
    [5, 'It is a story of big promises, painful winters, and old ideas that finally worked once there was enough data and compute.'],
  ],
);

/** a horizontal timeline with year chips that pop in */
function strip(items: [string, string, string, Tone][], t0: number, gap: number): Actor[] {
  const w = 1180 / items.length;
  return [
    arrow('line', 50, 300, 1230, 300, { tone: 'ghost', keys: drawIn(0.2, 1.2) }),
    ...items.flatMap(([id, year, label, tone], k): Actor[] => {
      const x = 50 + k * w;
      const up = k % 2 === 0;
      return [
        chip(`${id}y`, x + 10, 274, w - 20, year, tone, { size: 22, keys: enter(t0 + k * gap) }),
        para(`${id}l`, x + 10, up ? 150 : 350, w - 20, label, 22, { keys: enter(t0 + k * gap + 0.3) }),
      ];
    }),
  ];
}

const roots: Scene = {
  id: 'roots',
  title: 'Roots: 1763 – 1949',
  dur: 34,
  actors: strip(
    [
      ['bayes', '1763', '**Bayes**: update a belief when evidence arrives', 'info'],
      ['ls', '1805', '**Least squares**: fit a line to noisy data', 'info'],
      ['turing', '1936', '**Turing machine**: what a computer is', 'a'],
      ['mp', '1943', '**First artificial neuron**', 'b'],
      ['shannon', '1948', '**Shannon**: bits, and predicting the next word', 'c'],
    ],
    1,
    6,
  ),
  say: [
    [0.3, 'AI is built from much older maths. In 1763, Bayes showed how to update a belief when new evidence arrives.'],
    [7, 'In 1805, least squares fitted a line to noisy measurements. That is linear regression, the first learning from data.'],
    [13, 'In 1936, Alan Turing defined what a computer is: one machine that can run any step-by-step procedure.'],
    [19, 'In 1943, McCulloch and Pitts drew the first artificial neuron. It fired when its inputs crossed a threshold, but it could not learn.'],
    [25, 'And in 1948, Claude Shannon defined information, and generated fake English by predicting each next word. A tiny language model.'],
  ],
};

const birth: Scene = {
  id: 'birth',
  title: 'The birth of AI',
  dur: 34,
  actors: [
    box('tt', 60, 80, 360, 130, '1950 · Turing test', { tone: 'a', sub: 'can a machine pass as human?', keys: enter(0.3) }),
    box('dm', 460, 80, 360, 130, '1956 · Dartmouth', { tone: 'info', sub: 'the field gets its name', keys: enter(6) }),
    box('pc', 860, 80, 360, 130, '1958 · Perceptron', { tone: 'ok', sub: 'learns its own weights', keys: enter(11) }),
    box('el', 60, 280, 560, 130, '1966 · ELIZA', { tone: 'b', sub: 'a chatbot with no understanding', keys: enter(18) }),
    box('mp', 660, 280, 560, 130, '1969 · “Perceptrons” book', { tone: 'bad', sub: 'one layer cannot learn XOR', keys: enter(24) }),
    para('p', 60, 470, 1160, 'Researchers expected human-level machines within a generation.', 26, { tone: 'ghost', keys: enter(29) }),
  ],
  say: [
    [0.3, 'In 1950 Turing asked: can machines think? His test: can a person tell a machine from a human in a text chat?'],
    [6, 'In 1956, a summer workshop at Dartmouth gave the field its name: artificial intelligence.'],
    [11, 'Two years later, Frank Rosenblatt built the perceptron, a neural network that learned its weights from examples.'],
    [18, 'In 1966, ELIZA imitated a therapist with simple patterns. People confided in it anyway.'],
    [24, 'Then in 1969, a book proved that a single-layer perceptron cannot learn even simple functions like XOR.'],
    [29, 'Interest in neural networks collapsed, even though everyone expected human-level AI within a generation.'],
  ],
};

const rules: Scene = {
  id: 'rules',
  title: 'Rules or learning?',
  dur: 30,
  actors: [
    panel('pr', 50, 70, 570, 400, 'Write the rules', { tone: 'warn', keys: enter(0.3) }),
    para('r1', 80, 140, 510, 'if email contains “free money” → spam', 24, { mono: true, keys: enter(1.5) }),
    para('r2', 80, 240, 510, 'Spammer writes “fr3e m0ney” …', 24, { tone: 'bad', keys: enter(6) }),
    para('r3', 80, 320, 510, '… so add another rule. Forever.', 24, { tone: 'bad', keys: enter(8) }),
    panel('pl', 660, 70, 570, 400, 'Learn from examples', { tone: 'ok', keys: enter(13) }),
    emo('em', 690, 140, '📧📧📧', 50, { w: 300, keys: enter(14) }),
    para('l1', 690, 230, 510, 'Show 10,000 emails labelled spam or not.', 24, { keys: enter(15) }),
    para('l2', 690, 320, 510, 'The model finds the patterns, including ones nobody thought of.', 24, { tone: 'ok', keys: enter(19) }),
  ],
  say: [
    [0.3, 'From the start there were two camps. One said: write intelligence down as rules.'],
    [6, 'Rules are clear, but brittle. A spammer changes one letter, and you need another rule. And another.'],
    [13, 'The other camp said: show the machine thousands of labelled examples, and let it find the patterns itself.'],
    [19, 'For decades the rule camp led. Today almost all of AI is the learning camp.'],
  ],
};

const winters: Scene = {
  id: 'winters',
  title: 'Two AI winters',
  dur: 34,
  actors: [
    chip('w1', 60, 90, 340, '1973 – 80 · first winter', 'info', { keys: enter(0.3) }),
    para('w1t', 60, 160, 340, 'Promises missed, funding cut.', 22, { tone: 'ghost', keys: enter(1) }),
    chip('ex', 470, 90, 340, '1980s · expert systems', 'warn', { keys: enter(6) }),
    para('ext', 470, 160, 340, 'Thousands of hand-written rules, sold to companies.', 22, { tone: 'ghost', keys: enter(6.5) }),
    chip('w2', 880, 90, 340, '1987 – 93 · second winter', 'info', { keys: enter(12) }),
    para('w2t', 880, 160, 340, 'Rules too costly to maintain.', 22, { tone: 'ghost', keys: enter(12.5) }),
    box('bp', 160, 300, 960, 150, '1986 · Backpropagation', { tone: 'ok', size: 38, sub: 'how to train networks with many layers', keys: [...enter(18), at(24, { glow: true })] }),
    emo('snow', 1080, 470, '❄️', 60, { keys: enter(0.5) }),
  ],
  say: [
    [0.3, 'The hype did not survive the results. In the 1970s funding was cut: the first AI winter.'],
    [6, 'In the 1980s, expert systems brought money back: thousands of hand-written if-then rules for specialist jobs.'],
    [12, 'But rules conflicted, went out of date, and cost a fortune to maintain. A second winter followed.'],
    [18, 'Quietly, in 1986, the key algorithm arrived: backpropagation, which trains neural networks with many layers.'],
    [24, 'It works by passing the error backwards and nudging every weight. It still trains every modern AI model.'],
  ],
};

const data: Scene = {
  id: 'data',
  title: 'Data and GPUs',
  dur: 30,
  actors: [
    box('db', 60, 90, 360, 140, '1997', { tone: 'a', size: 34, sub: 'Deep Blue beats Kasparov · LSTM', keys: enter(0.3) }),
    box('gpu', 460, 90, 360, 140, '2007', { tone: 'b', size: 34, sub: 'CUDA: graphics cards do maths', keys: enter(7) }),
    box('in', 860, 90, 360, 140, '2009', { tone: 'c', size: 34, sub: 'ImageNet: millions of labelled images', keys: enter(13) }),
    emo('i1', 220, 320, '🌐', 64, { keys: enter(19) }),
    txt('plus1', 380, 340, 80, '+', 50, { keys: enter(20) }),
    emo('i2', 500, 320, '🎮', 64, { keys: enter(20.5) }),
    txt('plus2', 660, 340, 80, '+', 50, { keys: enter(21) }),
    emo('i3', 780, 320, '🧠', 64, { keys: enter(21.5) }),
    para('p', 220, 460, 840, 'the web’s data + GPU compute + old neural network ideas', 26, { tone: 'ok', keys: enter(22) }),
  ],
  say: [
    [0.3, 'In 1997, IBM’s Deep Blue beat the chess world champion. The same year, the LSTM network was published.'],
    [7, 'In 2007, NVIDIA let programmers use graphics cards for general maths. Neural networks are mostly matrix multiplication, which GPUs do in parallel.'],
    [13, 'In 2009, ImageNet gave researchers millions of labelled images and a fair, shared test.'],
    [19, 'The web’s data, cheap GPU compute, and old neural network ideas were finally in the same place.'],
  ],
};

const alexnet: Scene = {
  id: 'alexnet',
  title: '2012: deep learning wins',
  dur: 28,
  actors: [
    txt('h', 60, 70, 1160, 'ImageNet 2012 · top-5 error (lower is better)', 30, { weight: 700, keys: enter(0.3) }),
    box('old', 60, 160, 26 * 40, 80, 'runner-up · 26%', { tone: 'warn', keys: enter(2) }),
    box('new', 60, 270, 15 * 40, 80, 'AlexNet · 15%', { tone: 'ok', keys: [...enter(5), at(8, { glow: true })] }),
    para('p1', 60, 400, 1160, 'A deep convolutional network, trained on **two gaming GPUs**.', 28, { keys: enter(10) }),
    para('p2', 60, 470, 1160, 'Within a few years, almost every vision, speech and translation system was a neural network.', 26, {
      tone: 'ghost',
      keys: enter(16),
    }),
  ],
  say: [
    [0.3, 'Then came 2012. In the ImageNet competition, the runner-up had a top-five error of about twenty-six percent.'],
    [5, 'AlexNet, a deep neural network trained on two gaming GPUs, got about fifteen.'],
    [10, 'It was not a small improvement. It was a different league, and the whole field switched to deep learning.'],
    [16, 'Speech recognition, translation and, in 2016, the game of Go followed.'],
  ],
};

const transformer: Scene = {
  id: 'transformer',
  title: 'Transformers and scale',
  dur: 34,
  actors: [
    box('att', 60, 90, 360, 140, '2017', { tone: 'b', size: 34, sub: '“Attention Is All You Need”', keys: enter(0.3) }),
    box('gpt', 460, 90, 360, 140, '2018', { tone: 'info', size: 34, sub: 'GPT and BERT: pre-train, then adapt', keys: enter(7) }),
    box('g3', 860, 90, 360, 140, '2020', { tone: 'a', size: 34, sub: 'GPT-3 and scaling laws', keys: enter(13) }),
    arrow('ax', 100, 480, 1180, 480, { tone: 'ghost', text: 'more data, parameters and compute', keys: drawIn(19) }),
    arrow('ay', 100, 480, 100, 270, { tone: 'ghost', keys: drawIn(19) }),
    arrow('curve', 120, 460, 1100, 300, { tone: 'ok', text: 'better, predictably', keys: drawIn(21, 1.5) }),
  ],
  say: [
    [0.3, 'In 2017, Google researchers published the transformer. It reads all the words at once and uses attention to connect them.'],
    [7, 'In 2018 came GPT and BERT: pre-train one model on huge amounts of text, then adapt it to many tasks.'],
    [13, 'In 2020, GPT-3 showed that a big enough model can learn a new task from a few examples in the prompt.'],
    [19, 'Labs had found scaling laws: more data, more parameters and more compute made models better, and predictably so.'],
  ],
};

const chat: Scene = {
  id: 'chatgpt',
  title: 'ChatGPT and after',
  dur: 34,
  actors: [
    box('c', 60, 80, 560, 150, '30 Nov 2022 · ChatGPT', { tone: 'ok', size: 34, sub: 'about 100 million users in two months', keys: [...enter(0.3), at(3, { glow: true })] }),
    para('cp', 660, 100, 560, 'Trained with **human feedback** to follow instructions.', 26, { keys: enter(6) }),
    chip('g4', 60, 300, 360, '2023 · GPT-4, Claude', 'info', { keys: enter(13) }),
    chip('o1', 460, 300, 360, '2024 · reasoning models', 'b', { keys: enter(18) }),
    chip('nb', 860, 300, 360, '2024 · two AI Nobels', 'a', { keys: enter(24) }),
    para('p', 60, 420, 1160, 'AI went from research labs to everyone’s phone in a matter of weeks.', 26, { tone: 'ghost', keys: enter(28) }),
  ],
  say: [
    [0.3, 'On the thirtieth of November 2022, OpenAI released ChatGPT. It reached an estimated hundred million users in about two months.'],
    [6, 'The big step was not only size. Training with human feedback made a model useful to talk to.'],
    [13, 'In 2023, GPT-4 and Claude arrived, and open models spread quickly.'],
    [18, 'In 2024, reasoning models learned to think through a problem before answering.'],
    [24, 'And two Nobel prizes went to AI work: one for the foundations of neural networks, one for AlphaFold.'],
  ],
};

const today: Scene = {
  id: 'today',
  title: 'Agents and AI science',
  dur: 40,
  actors: [
    chip('r1', 60, 80, 560, '2025 · open reasoning models', 'info', { keys: enter(0.3) }),
    chip('ag', 660, 80, 560, '2025 · coding agents', 'ok', { keys: enter(5) }),
    chip('imo', 60, 170, 560, '2025 · Maths Olympiad gold level', 'b', { keys: enter(10) }),
    chip('law', 660, 170, 560, '2026 · AI rules start to apply', 'warn', { keys: enter(15) }),
    box('rh', 60, 270, 1160, 130, '2026 · AI-assisted proofs of famous open problems', {
      tone: 'a',
      sub: 'including a computer-checked proof of the Riemann hypothesis',
      keys: enter(20),
    }),
    para('q', 60, 450, 1160, 'Is it “AGI”? There is no agreed definition. Ask what was measured, and how.', 26, { tone: 'ghost', keys: enter(31) }),
  ],
  say: [
    [0.3, 'In 2025, DeepSeek-R1 showed strong reasoning could be trained and published openly.'],
    [5, 'Coding agents began to read whole projects, edit files and run the tests themselves.'],
    [10, 'Language models reached gold-medal level at the International Maths Olympiad.'],
    [15, 'Governments moved too: in 2026, the first EU transparency rules for AI began to apply.'],
    [20, 'And in 2026, mathematicians working with AI announced computer-checked proofs of famous open problems, including the Riemann hypothesis.'],
    [31, 'Some call this the start of AGI. There is no agreed definition, so always ask what was measured, and how.'],
  ],
};

const recap = recapScene(
  [
    'The maths is old: probability, least squares, the neuron',
    'Rules are brittle; learning from data won',
    'Winters came when promises beat results',
    'Data + GPUs + backprop → the 2012 breakthrough',
    'Transformers + scale → ChatGPT and agents',
  ],
  [
    'The maths is old: probability, fitting lines, and the artificial neuron.',
    'Writing rules was brittle. Learning from data won.',
    'Winters came whenever the promises ran ahead of the results.',
    'Data, GPUs and backpropagation together produced the 2012 breakthrough.',
    'Transformers and scale led to ChatGPT, and now to agents.',
  ],
  'Next: the math behind machine learning.',
);

const spec: ExplainerSpec = {
  slug: 'story-of-ai',
  title: 'The Story of AI',
  subtitle: 'from 1763 to today',
  scenes: [intro, roots, birth, rules, winters, data, alexnet, transformer, chat, today, recap],
};
export default spec;
