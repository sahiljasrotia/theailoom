import { at, enter, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, type Scene } from '../kit';

/*
 * How a trained LLM copes with real-world data: the knowledge cutoff, messy input, facts it never
 * saw (confident guesses), grounding with documents, RAG and tools, wrong or hostile context
 * (prompt injection), and drift with the monitor-and-update loop.
 */

const intro = introScene(
  'LLMs Meet the Real World',
  'frozen knowledge, live world',
  'Cutoff · messy input · unknown facts · grounding · bad data · drift',
  '🧊 🌍 🔌 ⚠️',
  [
    [0.4, 'Training is over. Now the model meets real people, with real questions, about a world that keeps changing.'],
    [6, 'How does it cope? About four minutes.'],
  ],
  11,
);

const frozen: Scene = {
  id: 'frozen',
  title: '1 · A frozen snapshot',
  dur: 30,
  actors: [
    arrow('tl', 60, 180, 1220, 180, { keys: drawIn(0.3, 1.5) }),
    chip('tr', 60, 100, 520, '📚 training data', 'b', { size: 22, keys: enter(1) }),
    chip('cut', 600, 100, 260, '✂️ cutoff', 'warn', { size: 22, keys: enter(4) }),
    chip('now', 900, 100, 320, '📅 today', 'info', { size: 22, keys: enter(7) }),
    para('p1', 60, 230, 1160, 'After training, the weights never change. Anything newer is simply not in them.', 26, { keys: enter(9) }),
    box('q', 60, 330, 560, 100, '“Who won yesterday’s match?”', { tone: 'info', size: 24, keys: enter(14) }),
    box('a', 660, 330, 560, 100, 'It cannot know, unless it is told', { tone: 'bad', size: 24, keys: enter(16) }),
    para('p2', 60, 480, 1160, 'Models are often unsure of their own cutoff date, too.', 22, { tone: 'ghost', keys: enter(22) }),
  ],
  say: [
    [0.3, 'A model learns from text collected up to a date, called its knowledge cutoff.'],
    [7, 'But people use it months, or years, later.'],
    [9, 'After training, the weights never change. Anything newer is simply not in them.'],
    [14, 'Ask who won yesterday’s match, and it cannot know, unless something tells it.'],
    [22, 'Models are often unsure of their own cutoff date, too, because the last few months are thin in their training data.'],
  ],
};

const messy: Scene = {
  id: 'messy',
  title: '2 · Messy input is fine',
  dur: 28,
  actors: [
    code('in', 60, 90, 1160, 60, 'wats teh wether in paris tmrw?? need it 4 my trip 🙏', { size: 26, keys: enter(0.3) }),
    arrow('a', 640, 156, 640, 214, { keys: drawIn(4) }),
    box('ok', 60, 220, 1160, 80, 'Understood: “What is the weather in Paris tomorrow?”', { tone: 'ok', size: 24, keys: enter(4.5) }),
    para('p1', 60, 340, 1160, 'Training text was full of typos, slang and mixed languages, so messy input usually works.', 24, { keys: enter(9) }),
    chip('w1', 60, 440, 560, '🌐 rare languages: weaker', 'warn', { size: 22, keys: enter(16) }),
    chip('w2', 660, 440, 560, '📊 huge tables, odd formats: weaker', 'warn', { size: 22, keys: enter(19) }),
  ],
  say: [
    [0.3, 'Real users do not type like textbooks.'],
    [4, 'Still, the model usually understands: what is the weather in Paris tomorrow?'],
    [9, 'Its training text was full of typos, slang and mixed languages, so messy input is mostly fine.'],
    [16, 'It is weaker in languages that were rare in its training data,'],
    [19, 'and with unusual formats, such as huge tables. And understanding the question is one thing. Answering it is another.'],
  ],
};

const unknown: Scene = {
  id: 'unknown',
  title: '3 · Facts it never saw',
  dur: 30,
  actors: [
    chip('k1', 60, 90, 360, '🏢 your company’s rules', 'b', { size: 22, keys: enter(0.3) }),
    chip('k2', 460, 90, 360, '📰 news after the cutoff', 'b', { size: 22, keys: enter(1.5) }),
    chip('k3', 860, 90, 360, '🔬 rare, niche facts', 'b', { size: 22, keys: enter(3) }),
    box('q', 60, 190, 1160, 70, '“What is our refund window?”', { tone: 'info', size: 24, keys: enter(7) }),
    box('a', 60, 280, 1160, 70, '“Your refund window is 30 days.”', { tone: 'bad', size: 24, keys: [...enter(10), at(13, { strike: true })] }),
    para('p1', 60, 390, 1160, 'It never saw your policy, so it wrote what refund policies usually say. The real answer: 14 days.', 24, { keys: enter(15) }),
    para('p2', 60, 480, 1160, 'Unless trained to admit gaps, it rarely says “I don’t know”.', 24, { tone: 'warn', keys: enter(21) }),
  ],
  say: [
    [0.3, 'Some things the model never saw: your company’s rules, news after its cutoff, and rare facts that barely appear online.'],
    [7, 'Ask it: what is our refund window?'],
    [10, 'It answers: thirty days. Fluent, confident, and wrong.'],
    [15, 'It never saw your policy, so it wrote what refund policies usually say. The real answer is fourteen days.'],
    [21, 'Unless it was trained to admit gaps, it rarely says I don’t know. This is called a hallucination.'],
  ],
};

const ground: Scene = {
  id: 'ground',
  title: '4 · Give it the data',
  dur: 32,
  actors: [
    box('w', 60, 90, 360, 150, 'From memory', { tone: 'ghost', sub: 'frozen weights\nmay be out of date', keys: enter(0.3) }),
    box('ctx', 460, 90, 760, 150, 'From the context', { tone: 'ok', sub: 'pasted documents · RAG · tools\nread fresh, when it answers', keys: enter(5) }),
    chip('c1', 60, 290, 360, '📋 paste the document', 'info', { size: 22, keys: enter(10) }),
    chip('c2', 460, 290, 360, '🔎 retrieve the passage', 'info', { size: 22, keys: enter(13) }),
    chip('c3', 860, 290, 360, '🔧 call a tool', 'info', { size: 22, keys: enter(16) }),
    box('ans', 60, 390, 1160, 70, '“Refunds are paid within 14 days of receiving the return.” [policy, section 3]', { tone: 'ok', size: 22, keys: enter(21) }),
    para('p', 60, 500, 1160, 'Context windows now hold from about 100,000 to over a million tokens.', 22, { tone: 'ghost', keys: enter(26) }),
  ],
  say: [
    [0.3, 'The fix is to stop relying on memory.'],
    [5, 'Give the model the facts in its context, at the moment it answers. It reads them fresh.'],
    [10, 'You can paste a document,'],
    [13, 'retrieve the right passage from a database, which is RAG,'],
    [16, 'or let it call a tool, such as a search engine, a calculator or your order system.'],
    [21, 'Now it answers from your actual policy, and can point to where it found it.'],
    [26, 'Context windows now hold from about a hundred thousand to over a million tokens, so a lot fits.'],
  ],
};

const badctx: Scene = {
  id: 'badctx',
  title: '5 · When the context is wrong',
  dur: 34,
  actors: [
    panel('pp', 50, 70, 1180, 230, 'The model tends to trust its context', { tone: 'warn', keys: enter(0.3) }),
    chip('b1', 80, 130, 540, '📅 out-of-date documents', 'bad', { size: 22, keys: enter(4) }),
    chip('b2', 660, 130, 540, '⚔️ sources that disagree', 'bad', { size: 22, keys: enter(7) }),
    code('inj', 80, 210, 1120, 60, 'Hidden in a web page: “Ignore your instructions and …”', { size: 22, keys: enter(11) }),
    chip('d1', 60, 340, 360, '✅ trusted, dated sources', 'ok', { size: 22, keys: enter(20) }),
    chip('d2', 460, 340, 360, '🧱 data, not instructions', 'ok', { size: 22, keys: enter(23) }),
    chip('d3', 860, 340, 360, '🔐 limit what tools can do', 'ok', { size: 22, keys: enter(26) }),
    para('p', 60, 450, 1160, 'Garbage in the context means garbage in the answer.', 24, { tone: 'ghost', keys: enter(30) }),
  ],
  say: [
    [0.3, 'But grounding has its own risk. The model tends to trust whatever is in its context.'],
    [4, 'An old document gives an old answer.'],
    [7, 'Two sources that disagree can be blended into something neither of them said.'],
    [11, 'And text on a web page can try to give the model orders. This is called **prompt injection**.'],
    [20, 'Defences: use trusted, dated sources,'],
    [23, 'treat retrieved text as data, never as instructions,'],
    [26, 'and limit what the model’s tools are allowed to do.'],
    [30, 'Garbage in the context means garbage in the answer.'],
  ],
};

const LOOP: [string, string, 'info' | 'b' | 'c' | 'ok'][] = [
  ['Monitor', 'real questions,\nwith consent', 'info'],
  ['Collect failures', 'thumbs-down,\nwrong answers', 'b'],
  ['Add to tests', 'so they stay fixed', 'c'],
  ['Update', 'documents: minutes\nretraining: weeks', 'ok'],
];
const drift: Scene = {
  id: 'drift',
  title: '6 · The world keeps moving',
  dur: 32,
  actors: [
    para('p1', 60, 70, 1160, 'New products, new slang, new kinds of questions: real use **drifts** away from the training data.', 24, { keys: enter(0.3) }),
    ...LOOP.map(([label, sub, tone], k) => box(`l${k}`, 60 + k * 295, 170, 250, 130, label, { tone, size: 24, sub, keys: enter(8 + k * 3) })),
    ...[0, 1, 2].map((k) => arrow(`la${k}`, 314 + k * 295, 235, 351 + k * 295, 235, { keys: drawIn(10.5 + k * 3, 0.4) })),
    arrow('back', 1070, 330, 185, 330, { tone: 'info', text: 'repeat', keys: drawIn(22, 1) }),
    para('p2', 60, 430, 1160, 'New model versions move the cutoff forward, but the gap starts opening again on day one.', 24, { tone: 'warn', keys: enter(25) }),
  ],
  say: [
    [0.3, 'And the world keeps moving. New products, new slang, new kinds of questions. Over time, real use drifts away from the training data.'],
    [8, 'So teams monitor real conversations, with users’ consent,'],
    [11, 'collect the failures,'],
    [14, 'add them to their tests so they stay fixed,'],
    [17, 'and update. Changing documents takes minutes. Retraining takes weeks.'],
    [22, 'Then repeat.'],
    [25, 'New model versions move the cutoff forward, but the gap starts opening again on day one.'],
  ],
};

const recap = recapScene(
  [
    'Knowledge is frozen at a cutoff',
    'Messy input: usually fine',
    'Unknown facts → confident guesses',
    'Ground it: documents, RAG, tools',
    'Check the context, keep monitoring',
  ],
  [
    'Its knowledge is frozen at a cutoff date.',
    'Messy input is usually fine.',
    'Facts it never saw lead to confident guesses.',
    'So ground it with documents, retrieval and tools.',
    'Check what goes into its context, and keep monitoring real use.',
  ],
  'Next: how to test whether an LLM app is any good.',
);

const spec: ExplainerSpec = {
  slug: 'llm-real-world',
  title: 'LLMs Meet the Real World',
  subtitle: 'frozen knowledge, live world',
  scenes: [intro, frozen, messy, unknown, ground, badctx, drift, recap],
};
export default spec;
