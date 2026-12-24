import { at, enter, type Actor, type ExplainerSpec, type Tone } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * What happens when you ask an LLM assistant to search: the request the app sends, the model's
 * decision to search (a tool call), the app running the search and fetching pages, chunking and
 * ranking passages, writing a cited answer, and what can still go wrong.
 */

const intro = introScene(
  'Searching With an LLM',
  'from query to cited answer',
  'Send · decide · search · read · cite · check',
  '🔎 🌐 📄 🔗',
  [
    [0.4, 'You ask an AI assistant about something recent, and a few seconds later it answers, with links to its sources.'],
    [6, 'What happened in those seconds? About four minutes.'],
  ],
);

const send: Scene = {
  id: 'send',
  title: '1 · Your message leaves',
  dur: 30,
  actors: [
    box('q', 60, 80, 1160, 70, '“What changed in the newest Python release?”', { tone: 'info', size: 26, keys: enter(0.3) }),
    panel('pk', 50, 190, 700, 290, 'What the app sends', { tone: 'b', keys: enter(4) }),
    chip('s1', 80, 250, 640, '📜 its instructions (system prompt)', 'ghost', { size: 22, keys: enter(4.5) }),
    chip('s2', 80, 315, 640, '💬 the chat so far + your message', 'info', { size: 22, keys: enter(7) }),
    chip('s3', 80, 380, 640, '🧰 a list of tools: 🔎 web search, …', 'a', { size: 22, keys: enter(9) }),
    arrow('a1', 754, 255, 796, 255, { keys: drawIn(13, 0.4) }),
    box('dc', 800, 190, 420, 130, 'Data centre', { tone: 'c', sub: 'safety check on the input,\nthen a GPU server', keys: enter(13.5) }),
    para('p', 800, 360, 420, 'Encrypted, and over in a fraction of a second.', 22, { tone: 'ghost', keys: enter(19) }),
  ],
  say: [
    [0.3, 'You type: what changed in the newest Python release?'],
    [4, 'The app packs a request: its own instructions,'],
    [7, 'the conversation so far, with your new message,'],
    [9, 'and a list of tools the model may use, such as web search.'],
    [13, 'The request travels to a data centre. Your message is checked by safety filters, then queued for a GPU server running the model.'],
    [19, 'All of that takes a fraction of a second.'],
  ],
};

const decide: Scene = {
  id: 'decide',
  title: '2 · Search, or not?',
  dur: 30,
  actors: [
    txt('h', 60, 70, 1160, 'Answer from memory, or search?', 30, { weight: 700, keys: enter(0.3) }),
    box('m', 60, 140, 560, 110, '“What is 7 × 8?”', { tone: 'ghost', size: 24, sub: 'answer directly', keys: enter(3) }),
    box('s', 660, 140, 560, 110, '“newest”, “today”, “price”…', { tone: 'warn', size: 24, sub: 'may have changed since training', keys: enter(7) }),
    code('tc', 60, 300, 1160, 110, '{ "tool": "web_search",\n  "query": "Python newest release new features" }', { size: 24, keys: enter(12) }),
    para('p', 60, 450, 1160, 'Instead of answer text, the model writes a **tool call**. It learned this in fine-tuning.', 24, { keys: enter(19) }),
  ],
  say: [
    [0.3, 'The model reads all of it, and makes its first decision: answer from memory, or search?'],
    [3, 'Seven times eight needs no search.'],
    [7, 'But words like newest, today or price suggest the answer may have changed since training.'],
    [12, 'So instead of writing an answer, it writes a tool call: a short, structured request, with a search query it chose itself.'],
    [19, 'It learned this format during fine-tuning, from many examples of when and how to search.'],
  ],
};

const RESULTS: [string, Tone][] = [
  ['📄 release notes', 'ok'],
  ['📘 documentation', 'ok'],
  ['📰 news article', 'info'],
];
const search: Scene = {
  id: 'search',
  title: '3 · The search runs',
  dur: 30,
  actors: [
    box('app', 60, 90, 300, 120, 'The app', { tone: 'b', sub: 'runs the tool,\nnot the model', keys: enter(0.3) }),
    arrow('a1', 366, 150, 454, 150, { text: 'query', keys: drawIn(4) }),
    box('se', 460, 90, 300, 120, 'Search engine', { tone: 'c', sub: 'its index of the web', keys: enter(4.5) }),
    arrow('a2', 766, 150, 854, 150, { keys: drawIn(8) }),
    ...RESULTS.map(([label, tone], k) => chip(`r${k}`, 860, 80 + k * 60, 360, label, tone, { size: 20, keys: enter(8.5 + k * 0.5) })),
    para('p1', 60, 300, 1160, 'It may run **several searches**, then download the most promising pages.', 24, { keys: enter(14) }),
    code('pg', 60, 390, 1160, 100, '<div class="menu">…</div><h1>Release notes</h1><p>…</p>\n→ “Release notes. …”', { size: 22, keys: enter(20) }),
  ],
  say: [
    [0.3, 'The model does not browse by itself. The app sees the tool call, and runs it.'],
    [4, 'It sends the query to a search engine, which looks it up in its index of the web,'],
    [8, 'and gets back a list of results: titles, links and short snippets.'],
    [14, 'Often it runs several searches with different wording, then downloads the most promising pages.'],
    [20, 'Menus, adverts and page code are stripped away, leaving plain text.'],
  ],
};

const CHUNKS: [string, number][] = [
  ['[1] release notes: list of changes', 92],
  ['[2] documentation: what’s new', 88],
  ['[3] news: release date', 71],
  ['blog post about an old version', 35],
  ['forum thread, off topic', 12],
];
const read: Scene = {
  id: 'read',
  title: '4 · Pick the best passages',
  dur: 30,
  actors: [
    txt('h', 60, 70, 1160, 'Thousands of words → a few passages', 28, { weight: 700, keys: enter(0.3) }),
    ...CHUNKS.flatMap(([label, s], k): Actor[] => {
      const keep = k < 3;
      const drop = keep ? [] : [at(16, { strike: true })];
      return [
        chip(`c${k}`, 60, 130 + k * 66, 720, label, keep ? 'b' : 'ghost', { size: 20, keys: [...enter(3 + k * 0.4), ...drop] }),
        box(`s${k}`, 800, 130 + k * 66, Math.max(s * 4.2, 80), 52, `${s}`, { tone: keep ? 'ok' : 'ghost', size: 20, keys: enter(9 + k * 0.4) }),
      ];
    }),
    para('p', 60, 480, 1160, 'The best passages go into the context, numbered so they can be cited.', 24, { keys: enter(19) }),
  ],
  say: [
    [0.3, 'Those pages can hold thousands of words, far too many to use them all.'],
    [3, 'So they are split into chunks,'],
    [9, 'and each chunk is scored for how well it matches the question, often with embeddings or a small ranking model.'],
    [16, 'Old or off-topic chunks are dropped.'],
    [19, 'The best passages are added to the model’s context, numbered, so the answer can point to them.'],
  ],
};

const answer: Scene = {
  id: 'answer',
  title: '5 · Write with citations',
  dur: 30,
  actors: [
    code('gen', 60, 90, 1160, 140, 'According to the release notes [1], the main changes are:\n• … [1]\n• … [2]', {
      size: 24,
      keys: [
        ...enter(0.3),
        at(0.3, { text: 'According to' }),
        at(3, { text: 'According to the release notes [1],' }),
        at(6, { text: 'According to the release notes [1], the main changes are:' }),
        at(8, { text: 'According to the release notes [1], the main changes are:\n• … [1]' }),
        at(10, { text: 'According to the release notes [1], the main changes are:\n• … [1]\n• … [2]' }),
      ],
    }),
    chip('l1', 60, 270, 560, '[1] → link to the release notes', 'info', { size: 22, keys: enter(12) }),
    chip('l2', 660, 270, 560, '[2] → link to the documentation', 'info', { size: 22, keys: enter(13) }),
    para('p1', 60, 370, 1160, 'Same token-by-token writing as always, but the facts come from the passages, not from memory.', 24, { keys: enter(16) }),
    para('p2', 60, 470, 1160, 'Words stream back as they are made. The search adds a few seconds.', 22, { tone: 'ghost', keys: enter(23) }),
  ],
  say: [
    [0.3, 'Now the model writes the answer, token by token, as always.'],
    [6, 'The difference: the facts come from the passages in its context, and it marks where each one came from.'],
    [12, 'The app turns those numbers into links to the sources.'],
    [16, 'Same writing as any chatbot answer, but grounded in what it just read, not in frozen memory.'],
    [23, 'The words stream back to you as they are made. The search usually adds a few seconds.'],
  ],
};

const trust: Scene = {
  id: 'trust',
  title: '6 · Check the sources',
  dur: 32,
  actors: [
    panel('pp', 50, 70, 1180, 230, 'What can still go wrong', { tone: 'bad', keys: enter(0.3) }),
    chip('w1', 80, 130, 540, '📰 poor or outdated pages', 'bad', { size: 22, keys: enter(3) }),
    chip('w2', 660, 130, 540, '🔀 facts mixed between sources', 'bad', { size: 22, keys: enter(7) }),
    chip('w3', 80, 210, 540, '🔗 a citation that doesn’t say it', 'bad', { size: 22, keys: enter(11) }),
    chip('w4', 660, 210, 540, '🪤 instructions hidden in a page', 'bad', { size: 22, keys: enter(15) }),
    chip('t1', 60, 340, 560, '👆 open the sources that matter', 'ok', { size: 22, keys: enter(20) }),
    chip('t2', 660, 340, 560, '📅 check the dates', 'ok', { size: 22, keys: enter(23) }),
    para('p', 60, 450, 1160, 'Citations make checking easy. They do not make it unnecessary.', 26, { keys: enter(27) }),
  ],
  say: [
    [0.3, 'Search makes answers fresher, but not perfect.'],
    [3, 'The top results may be poor, or out of date.'],
    [7, 'Facts from different sources can get mixed together.'],
    [11, 'A citation may not actually say what the sentence claims.'],
    [15, 'And a page may hide instructions aimed at the model.'],
    [20, 'So, for anything that matters, open the sources,'],
    [23, 'and check the dates.'],
    [27, 'Citations make checking easy. They do not make it unnecessary.'],
  ],
};

const recap = recapScene(
  [
    'App sends instructions + chat + tools',
    'Model decides: memory or search',
    'App runs the search, fetches pages',
    'Best passages go into the context',
    'Answer with citations, then check them',
  ],
  [
    'The app sends its instructions, the chat and a list of tools.',
    'The model decides whether to search, and writes the query.',
    'The app runs the search and fetches the pages.',
    'The best passages go into the model’s context.',
    'It answers with citations, and you check the ones that matter.',
  ],
  'Next: how models use tools and become agents.',
);

const spec: ExplainerSpec = {
  slug: 'llm-search',
  title: 'Searching With an LLM',
  subtitle: 'from query to cited answer',
  scenes: [intro, send, decide, search, read, answer, trust, recap],
};
export default spec;
