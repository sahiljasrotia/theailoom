import { at, enter, type Actor, type ExplainerSpec, type Tone } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * What happens when you ask a chatbot: retrieval (RAG), building the prompt, tokens and vectors,
 * the transformer pass, next-token probabilities and temperature, the generation loop with a KV
 * cache, where knowledge lives, and why models make things up.
 */

const intro = introScene(
  'What Happens When You Ask a Chatbot',
  'from your question to its answer',
  'Retrieve · prompt · tokens · transformer · one token at a time',
  '💬 🔎 🧠 ✍️',
  [
    [0.4, 'You type a question and an answer streams back. What happens in between? About six minutes.'],
    [5, 'We will follow one question all the way through: how long do refunds take?'],
  ],
);

const retrieve: Scene = {
  id: 'retrieve',
  title: '1 · Retrieve',
  dur: 32,
  actors: [
    box('q', 60, 90, 420, 90, '“How long do refunds take?”', { tone: 'info', size: 24, keys: enter(0.3) }),
    arrow('a1', 486, 135, 594, 135, { text: 'embed', keys: drawIn(4) }),
    box('db', 600, 80, 320, 110, 'Vector database', { tone: 'b', size: 26, keys: enter(4.5) }),
    arrow('a2', 926, 135, 1014, 135, { keys: drawIn(8) }),
    chip('hit', 1020, 108, 200, '📄 refunds', 'ok', { size: 22, keys: enter(8.5) }),
    para('p1', 60, 260, 1160, 'Refunds are paid within **14 days** of receiving the return.', 26, { tone: 'ok', keys: enter(10) }),
    para('p2', 60, 360, 1160, 'This step is **RAG**: retrieval-augmented generation. A plain chatbot without documents skips it.', 24, {
      tone: 'ghost',
      keys: enter(17),
    }),
  ],
  say: [
    [0.3, 'Step one. If the assistant has your company’s documents, it first turns the question into a vector.'],
    [4, 'A vector database returns the passages closest in meaning.'],
    [10, 'Here, the refund policy: refunds are paid within fourteen days.'],
    [17, 'This is called RAG: retrieval-augmented generation. A plain chatbot without documents skips this step.'],
  ],
};

const PARTS: [string, string, Tone][] = [
  ['sys', 'instructions: “You are a helpful support assistant…”', 'ghost'],
  ['ctx', 'retrieved passage: “Refunds are paid within 14 days…”', 'ok'],
  ['his', 'earlier messages in this chat', 'b'],
  ['usr', 'your question: “How long do refunds take?”', 'info'],
];
const prompt: Scene = {
  id: 'prompt',
  title: '2 · Build the prompt',
  dur: 28,
  actors: [
    panel('pp', 50, 70, 1180, 360, 'One long text', { tone: 'info', keys: enter(0.3) }),
    ...PARTS.map(([id, label, tone], k) => chip(id, 80, 130 + k * 70, 1120, label, tone, { size: 22, keys: enter(1 + k * 3) })),
    para('p', 60, 470, 1160, 'The model has no memory between messages: the app sends the whole conversation each time.', 24, { tone: 'warn', keys: enter(15) }),
  ],
  say: [
    [0.3, 'Step two. The app builds one long text. First, its instructions.'],
    [4, 'Then the retrieved passage.'],
    [7, 'Then the conversation so far, and finally your question.'],
    [15, 'The model itself remembers nothing between messages. The app sends the whole conversation every time.'],
  ],
};

const tokens: Scene = {
  id: 'tokens',
  title: '3 · Tokens and vectors',
  dur: 28,
  actors: [
    ...['How', ' long', ' do', ' ref', 'unds', ' take', '?'].map((p, k) => chip(`t${k}`, 60 + k * 165, 100, 150, `“${p}”`, 'b', { size: 22, keys: enter(0.5 + k * 0.3) })),
    ...[2437, 1317, 466, 1006, 3976, 1935, 30].map((n, k) => chip(`i${k}`, 60 + k * 165, 190, 150, String(n), 'info', { size: 22, keys: enter(5 + k * 0.3) })),
    ...[0, 1, 2, 3, 4, 5, 6].map((k) => chip(`v${k}`, 60 + k * 165, 280, 150, '[…]', 'ok', { size: 22, keys: enter(11 + k * 0.3) })),
    para('p', 60, 400, 1160, 'Thousands of tokens become thousands of vectors, each with its position.', 24, { tone: 'ghost', keys: enter(17) }),
  ],
  say: [
    [0.3, 'Step three. The text is split into tokens.'],
    [5, 'Each token becomes its ID number. The numbers here are made up.'],
    [11, 'And each ID is swapped for a vector from the model’s embedding table, plus information about its position.'],
    [17, 'A long prompt can easily be thousands of tokens, so thousands of vectors.'],
  ],
};

const pass: Scene = {
  id: 'pass',
  title: '4 · Through the transformer',
  dur: 30,
  actors: [
    ...[0, 1, 2, 3, 4].map((k) => box(`L${k}`, 140 + k * 200, 120, 160, 220, `layer ${k + 1}`, { tone: 'b', size: 22, keys: [...enter(0.3 + k * 0.3), at(4 + k * 1.5, { glow: true }), at(5.5 + k * 1.5, { glow: false })] })),
    txt('dots', 1140, 210, 100, '…', 44, { keys: enter(2) }),
    arrow('link', 960, 380, 300, 380, { tone: 'ok', text: '“refunds” ↔ “14 days”', keys: drawIn(12, 1) }),
    para('p', 60, 450, 1160, 'Attention connects your question with the passage. Big models have dozens of layers.', 24, { keys: enter(18) }),
  ],
  say: [
    [0.3, 'Step four. All those vectors pass through the transformer’s layers, dozens of them in a big model.'],
    [12, 'In the attention layers, refunds in your question connects with fourteen days in the passage.'],
    [18, 'At the end, the last vector holds everything the model needs to predict what comes next.'],
  ],
};

const BARS: [string, number][] = [
  [' 14', 71],
  [' up', 12],
  [' about', 6],
  [' between', 4],
];
const probs: Scene = {
  id: 'probs',
  title: '5 · Pick the next token',
  dur: 36,
  actors: [
    txt('h', 60, 70, 1160, '“Refunds take” → next token?', 30, { weight: 700, keys: enter(0.3) }),
    ...BARS.flatMap(([w, p], k): Actor[] => [
      txt(`bw${k}`, 60, 150 + k * 80, 180, `“${w}”`, 26, { align: 'right', keys: enter(2 + k * 0.4) }),
      box(`bb${k}`, 260, 140 + k * 80, Math.max(p * 8, 72), 56, `${p}%`, { tone: k === 0 ? 'ok' : 'ghost', size: 22, keys: [...enter(2 + k * 0.4), ...(k === 0 ? [at(14, { glow: true })] : [])] }),
    ]),
    chip('t0', 900, 160, 320, 'temperature 0: “14”', 'info', { size: 22, keys: enter(14) }),
    chip('t1', 900, 240, 320, 'temperature 1: varied', 'warn', { size: 22, keys: enter(19) }),
    para('p', 60, 480, 1160, 'Every token in the vocabulary gets a probability. Here are the top four.', 22, { tone: 'ghost', keys: enter(8) }),
  ],
  say: [
    [0.3, 'Step five. The model gives a score to every token in its vocabulary, tens of thousands of them, and turns them into probabilities.'],
    [8, 'After refunds take, fourteen is most likely, at seventy-one percent. Then up, about, between.'],
    [14, 'One token is chosen. At **temperature** zero, the most likely one, every time.'],
    [19, 'At higher temperatures, less likely tokens get a chance. Answers become more varied, and more creative, but riskier.'],
  ],
};

const loop: Scene = {
  id: 'loop',
  title: '6 · Repeat, one token at a time',
  dur: 32,
  actors: [
    code('gen', 60, 90, 1160, 60, 'Refunds take 14 days', {
      size: 30,
      keys: [
        ...enter(0.3),
        at(0.3, { text: 'Refunds take' }),
        at(3, { text: 'Refunds take 14' }),
        at(5, { text: 'Refunds take 14 days' }),
        at(7, { text: 'Refunds take 14 days from' }),
        at(9, { text: 'Refunds take 14 days from when we receive your return.' }),
      ],
    }),
    arrow('back', 1000, 190, 240, 190, { tone: 'info', text: 'add the token, run the model again', keys: drawIn(3, 1) }),
    chip('kv', 60, 260, 560, '⚡ KV cache: reuse earlier work', 'b', { size: 22, keys: enter(14) }),
    chip('end', 660, 260, 560, '🛑 stop at an end token', 'ok', { size: 22, keys: enter(20) }),
    para('p', 60, 370, 1160, 'That is why answers appear word by word.', 26, { keys: enter(24) }),
  ],
  say: [
    [0.3, 'Step six. The chosen token is added to the text, and the whole model runs again for the next one.'],
    [7, 'Fourteen, then days, then from… one token per pass, until the sentence is done.'],
    [14, 'A **KV cache** keeps the work already done for earlier tokens, so each new step is fast.'],
    [20, 'When the model picks a special end token, it stops, and the IDs are turned back into text.'],
    [24, 'That is why answers appear word by word.'],
  ],
};

const where: Scene = {
  id: 'where',
  title: 'Where the knowledge lives',
  dur: 30,
  actors: [
    box('w', 60, 80, 270, 160, 'Weights', { tone: 'b', sub: 'patterns from training\nupdate: retrain', keys: enter(0.3) }),
    box('c', 350, 80, 270, 160, 'Prompt', { tone: 'info', sub: 'this conversation\nupdate: every message', keys: enter(5) }),
    box('v', 640, 80, 270, 160, 'Vector DB', { tone: 'ok', sub: 'your documents\nupdate: any time', keys: enter(10) }),
    box('t', 930, 80, 290, 160, 'Tools', { tone: 'a', sub: 'live systems, search\nalways current', keys: enter(15) }),
    para('p', 60, 300, 1160, 'To teach a chatbot new facts, change the documents or tools, not the weights.', 26, { keys: enter(21) }),
  ],
  say: [
    [0.3, 'So where does the knowledge come from? The weights hold general patterns from training. Changing them means more training.'],
    [5, 'The prompt holds this conversation and anything pasted in.'],
    [10, 'The vector database holds your documents, and can be updated at any time.'],
    [15, 'And tools, like a web search or an order system, give live information.'],
    [21, 'To teach a chatbot new facts, it is usually better to update its documents or tools, not its weights.'],
  ],
};

const hallucinate: Scene = {
  id: 'hallucinate',
  title: 'Why models make things up',
  dur: 30,
  actors: [
    panel('pp', 50, 80, 1180, 200, 'There is always a “most likely” next token', { tone: 'bad', keys: enter(0.3) }),
    para('pt', 80, 150, 1120, 'Even when the model does not know, a fluent guess looks exactly like a fact.', 26, { keys: enter(1) }),
    chip('f1', 60, 330, 360, '📄 give it the right passage', 'ok', { size: 22, keys: enter(10) }),
    chip('f2', 460, 330, 360, '🔗 ask for sources', 'ok', { size: 22, keys: enter(13) }),
    chip('f3', 860, 330, 360, '🤷 allow “I don’t know”', 'ok', { size: 22, keys: enter(16) }),
    para('p', 60, 440, 1160, 'These reduce made-up answers. None removes them completely.', 24, { tone: 'warn', keys: enter(21) }),
  ],
  say: [
    [0.3, 'One last thing. At step five, there is always some most likely token, even when the model does not know the answer.'],
    [6, 'So a fluent guess can look exactly like a fact. This is called a hallucination.'],
    [10, 'Giving it the right passage, asking it to cite sources, and allowing it to say I don’t know all help.'],
    [21, 'They reduce made-up answers. None of them removes them completely, so check what matters.'],
  ],
};

const recap = recapScene(
  [
    'Retrieve relevant passages (RAG)',
    'Build one prompt with instructions + context + chat',
    'Text → tokens → vectors → transformer layers',
    'Probabilities → pick one token → repeat',
    'Fluent ≠ true: ground it and check it',
  ],
  [
    'Retrieve the relevant passages.',
    'Build one prompt with the instructions, the passages and the chat so far.',
    'Turn it into tokens and vectors, and run them through the transformer.',
    'Get probabilities, pick one token, and repeat until done.',
    'And remember: fluent is not the same as true.',
  ],
  'Next: the same journey again, following the numbers at every step.',
);

const spec: ExplainerSpec = {
  slug: 'ask-a-chatbot',
  title: 'What Happens When You Ask a Chatbot',
  subtitle: 'from your question to its answer',
  scenes: [intro, retrieve, prompt, tokens, pass, probs, loop, where, hallucinate, recap],
};
export default spec;
