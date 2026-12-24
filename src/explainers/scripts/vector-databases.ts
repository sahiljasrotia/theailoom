import { at, enter, exit, type Actor, type ExplainerSpec, type Tone } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * Vector databases: what a record holds, the write path, why ordinary indexes fail, flat vs IVF vs
 * HNSW, recall, quantisation with real sizes, filtering, and when to use which.
 */

const intro = introScene(
  'Vector Databases',
  'how they store & search meaning',
  'Records · write path · IVF · HNSW · quantisation · filters',
  '🗄️ 📍 🕸️ 🔎',
  [
    [0.4, 'Where do chatbots keep the documents they look things up in? Usually in a vector database. About six minutes.'],
    [5, 'It stores items next to their embeddings, and returns the closest ones to a question, fast.'],
  ],
);

const record: Scene = {
  id: 'record',
  title: 'What one record holds',
  dur: 34,
  actors: [
    code(
      'rec',
      60,
      80,
      760,
      330,
      '{\n  "id": "refund-policy-chunk-3",\n  "vector": [0.013, -0.094, 0.051, …],\n  "payload": {\n    "text": "Refunds are paid within 14 days…",\n    "source": "refund-policy.pdf",\n    "department": "support"\n  }\n}',
      { size: 22, keys: [...enter(0.3), at(3, { hl: 1 }), at(7, { hl: 2 }), at(13, { hl: 4 }), at(20, { hl: 6 })] },
    ),
    chip('l1', 860, 110, 360, 'ID: stable, for updates', 'info', { size: 22, keys: enter(3) }),
    chip('l2', 860, 180, 360, 'vector: for finding it', 'b', { size: 22, keys: enter(7) }),
    chip('l3', 860, 250, 360, 'text: what you show', 'ok', { size: 22, keys: enter(13) }),
    chip('l4', 860, 320, 360, 'metadata: for filters', 'a', { size: 22, keys: enter(20) }),
    para('p', 60, 460, 1160, 'A vector cannot be turned back into its exact text, so the text must be stored too.', 24, { tone: 'warn', keys: enter(26) }),
  ],
  say: [
    [0.3, 'Every item is a **record**. It has an ID, stable, so the same chunk can be updated later.'],
    [7, 'A vector: the embedding, used only to find the record.'],
    [13, 'The original text, which is what you actually show to the user or the language model.'],
    [20, 'And metadata, such as the source and department, used for filtering.'],
    [26, 'A vector cannot be turned back into its exact text, so the text has to be stored as well.'],
  ],
};

const STEPS: [string, string, Tone][] = [
  ['s1', '📄 split into chunks', 'a'],
  ['s2', '🧮 embed each chunk', 'b'],
  ['s3', '📝 write to the log', 'info'],
  ['s4', '🗂️ store + add to index', 'ok'],
];
const write: Scene = {
  id: 'write',
  title: 'Saving a document',
  dur: 30,
  actors: [
    ...STEPS.flatMap(([id, label, tone], k): Actor[] => [
      chip(id, 60 + k * 300, 140, 260, label, tone, { size: 21, keys: enter(0.5 + k * 5) }),
      ...(k < 3 ? [arrow(`${id}a`, 324 + k * 300, 166, 356 + k * 300, 166, { keys: drawIn(4.5 + k * 5, 0.4) })] : []),
    ]),
    para('p', 60, 280, 1160, 'Chunks of a few hundred tokens. Writing to the log first means a crash cannot lose data.', 24, { keys: enter(20) }),
    para('p2', 60, 360, 1160, 'Change the embedding model, and every record must be embedded again.', 24, { tone: 'warn', keys: enter(25) }),
  ],
  say: [
    [0.3, 'Saving a document takes four steps. Split it into chunks of a few hundred tokens.'],
    [5, 'Send each chunk to an embedding model, and get one vector back.'],
    [10, 'Write the record to a log on disk first, so a crash cannot lose it.'],
    [15, 'Then store the vector and text, and add the vector to the search index.'],
    [25, 'One rule to remember: if you change the embedding model, every record has to be embedded again.'],
  ],
};

const why: Scene = {
  id: 'why',
  title: 'Why a special index?',
  dur: 30,
  actors: [
    panel('pb', 50, 80, 570, 330, 'Phone book', { tone: 'info', keys: enter(0.3) }),
    para('pbt', 80, 150, 510, 'Names sort in one order. Jump straight to “S”.', 24, { keys: enter(1) }),
    panel('pv', 660, 80, 570, 330, '1,536 coordinates', { tone: 'bad', keys: enter(6) }),
    para('pvt', 690, 150, 510, 'No single order keeps neighbours together.', 24, { keys: enter(6.5) }),
    para('p', 60, 460, 1160, 'Checking every vector is exact, but 100 million comparisons per question is too slow.', 24, { keys: enter(13) }),
    chip('ann', 260, 520, 760, 'Approximate nearest neighbour: almost exact, far faster', 'ok', { size: 22, keys: enter(20) }),
  ],
  say: [
    [0.3, 'Why not use an ordinary database index? An ordinary index sorts values, like names in a phone book.'],
    [6, 'But a point with fifteen hundred coordinates has no single useful order. Neighbours end up far apart in any sort.'],
    [13, 'You could check every vector. That is exact, but with a hundred million records, it is a hundred million comparisons for every question.'],
    [20, 'So vector databases make a trade: almost exact, but far faster. This is approximate nearest neighbour search.'],
  ],
};

/** clusters of dots for IVF */
const CL = [
  [180, 200],
  [420, 140],
  [300, 380],
  [560, 330],
];
const dots = (t: number): Actor[] =>
  CL.flatMap(([cx, cy], c) =>
    Array.from({ length: 6 }, (_, k) => {
      const a = (k / 6) * Math.PI * 2 + c;
      return chip(`d${c}${k}`, cx + Math.cos(a) * 50 - 12, cy + Math.sin(a) * 40 - 12, 24, '', (['a', 'b', 'c', 'd'] as const)[c], { h: 24, keys: enter(t + c * 0.3) });
    }),
  );

const ivf: Scene = {
  id: 'ivf',
  title: 'IVF: search the nearest clusters',
  dur: 36,
  actors: [
    ...dots(0.3),
    ...CL.map(([x, y], c) => txt(`c${c}`, x - 20, y - 20, 40, '+', 36, { weight: 800, keys: enter(5 + c * 0.3) })),
    chip('q', 450, 240, 34, '✕', 'warn', { h: 34, size: 20, keys: enter(11) }),
    panel('ring', 230, 90, 420, 330, '', { tone: 'ok', keys: [...enter(14), ...exit(30)] }),
    para('t1', 720, 100, 500, '1 · k-means finds centres', 24, { keys: enter(5) }),
    para('t2', 720, 170, 500, '2 · each vector files under its nearest centre', 24, { keys: enter(7) }),
    para('t3', 720, 260, 500, '3 · a query searches only the **nprobe** nearest groups', 24, { keys: enter(14) }),
    para('t4', 720, 370, 500, 'Miss risk: a neighbour just across a border. Raise nprobe.', 24, { tone: 'warn', keys: enter(23) }),
  ],
  say: [
    [0.3, 'The first big idea is **IVF**, the inverted file index. It starts by grouping the vectors.'],
    [5, 'k-means finds a centre for each group, and every vector is filed under its nearest centre.'],
    [11, 'When a question arrives, the database finds the nearest centres first.'],
    [14, 'Then it searches only those groups. With a thousand groups and ten searched, that is about one percent of the work.'],
    [23, 'The risk: a true neighbour just across a group border gets missed. Searching more groups fixes it, at a cost in speed.'],
  ],
};

const LAYER = [
  { y: 110, xs: [200, 900], tone: 'warn' as const },
  { y: 260, xs: [200, 520, 900, 1100], tone: 'b' as const },
  { y: 410, xs: [120, 200, 360, 520, 700, 900, 1000, 1100], tone: 'info' as const },
];
const hnsw: Scene = {
  id: 'hnsw',
  title: 'HNSW: motorways, then streets',
  dur: 40,
  actors: [
    ...LAYER.flatMap((l, li): Actor[] => [
      txt(`lt${li}`, 0, l.y + 4, 100, ['top', 'middle', 'bottom'][li], 18, { tone: 'ghost', keys: enter(0.3 + li * 0.4) }),
      ...l.xs.map((x, k) => chip(`n${li}${k}`, x - 18, l.y, 36, '', l.tone, { h: 36, keys: enter(0.3 + li * 0.4) })),
      ...l.xs.slice(1).map((x, k) => arrow(`l${li}${k}`, l.xs[k] + 20, l.y + 18, x - 20, l.y + 18, { tone: 'ghost', size: 14, keys: drawIn(1 + li * 0.4, 0.4) })),
    ]),
    arrow('h1', 220, 128, 880, 128, { tone: 'ok', keys: drawIn(10, 0.8) }),
    arrow('d1', 900, 150, 900, 256, { tone: 'ok', keys: drawIn(13, 0.5) }),
    arrow('h2', 920, 278, 1080, 278, { tone: 'ok', keys: drawIn(15, 0.5) }),
    arrow('d2', 1100, 300, 1100, 406, { tone: 'ok', keys: drawIn(17, 0.5) }),
    chip('goal', 1100 - 18, 410, 36, '', 'ok', { h: 36, keys: [...enter(19), at(19.5, { glow: true })] }),
    para('p', 60, 500, 1160, '**ef_search**: how many candidates to keep. Higher = better recall, slower.', 24, { keys: enter(27) }),
  ],
  say: [
    [0.3, 'The most popular index is **HNSW**. It links each vector to its near neighbours, like a map of roads.'],
    [5, 'It adds express layers on top, with fewer points and longer links. Motorways, then main roads, then streets.'],
    [10, 'A search starts at the top, and hops to whichever neighbour is closer to the question.'],
    [13, 'When it can’t get any closer, it drops down a layer and keeps going.'],
    [19, 'At the bottom it searches carefully around the best area, and returns the nearest results.'],
    [27, 'One setting matters most, ef_search: how many candidates to keep. Higher means better recall, but slower.'],
  ],
};

const quant: Scene = {
  id: 'quant',
  title: 'Making vectors smaller',
  dur: 32,
  actors: [
    code(
      'sz',
      60,
      80,
      1160,
      240,
      '1 million vectors × 1,536 dimensions\nfloat32   4 bytes each     6.1 GB\nint8      1 byte each      1.5 GB    4× smaller\nbinary    1 bit each       0.19 GB   32× smaller',
      { size: 26, keys: [...enter(0.3), at(1, { hl: 1 }), at(8, { hl: 2 }), at(14, { hl: 3 })] },
    ),
    para('p', 60, 370, 1160, 'Search the small codes first, then **rescore** the best 100 with full vectors.', 26, { tone: 'ok', keys: enter(20) }),
  ],
  say: [
    [0.3, 'Vectors are big. A million vectors of fifteen hundred and thirty-six numbers, at four bytes each, take about six gigabytes.'],
    [8, 'Round each number to one byte, and it is four times smaller, for a small loss of accuracy.'],
    [14, 'Keep just the sign of each number, one bit, and it is thirty-two times smaller.'],
    [20, 'The trick is to search the small codes quickly, then re-check the best hundred candidates with the full vectors.'],
  ],
};

const filter: Scene = {
  id: 'filter',
  title: 'Filters and permissions',
  dur: 32,
  actors: [
    code('f', 60, 80, 1160, 60, 'similar to the question  AND  department = "support"', { size: 26, keys: enter(0.3) }),
    panel('pa', 50, 180, 570, 260, 'Filter after the search', { tone: 'bad', keys: enter(5) }),
    para('pat', 80, 250, 510, 'Get the top 5, throw away non-matches… and maybe return 1.', 24, { keys: enter(5.5) }),
    panel('pd', 660, 180, 570, 260, 'Filter during the search', { tone: 'ok', keys: enter(12) }),
    para('pdt', 690, 250, 510, 'Skip non-matches while walking the index, until 5 are found.', 24, { keys: enter(12.5) }),
    para('p', 60, 480, 1160, 'Permissions are filters. Never fetch another customer’s text and ask the model to ignore it.', 24, { tone: 'warn', keys: enter(20) }),
  ],
  say: [
    [0.3, 'Real searches combine meaning with facts: similar to this question, and only from the support department.'],
    [5, 'If the database filters after searching, it may find five neighbours, discard four, and return just one.'],
    [12, 'Good databases filter during the search, skipping non-matches until they have enough.'],
    [20, 'And permissions must be filters. Never fetch another customer’s documents and ask the model to ignore them.'],
  ],
};

const choose: Scene = {
  id: 'choose',
  title: 'Which one to use',
  dur: 28,
  actors: [
    box('c1', 60, 90, 360, 130, 'Small or prototype', { tone: 'info', size: 26, sub: 'flat search in memory', keys: enter(0.3) }),
    box('c2', 460, 90, 360, 130, 'Already on Postgres', { tone: 'b', size: 26, sub: 'pgvector', keys: enter(5) }),
    box('c3', 860, 90, 360, 130, 'Millions + heavy filters', { tone: 'ok', size: 26, sub: 'Qdrant, Weaviate, Milvus…', keys: enter(10) }),
    para('p', 60, 290, 1160, 'Measure **recall@k** against exact search. And add keyword search for names and codes.', 26, { keys: enter(16) }),
    txt('t', 60, 400, 1160, 'Try it: the vector index playground', 26, { tone: 'ghost', keys: enter(22) }),
  ],
  say: [
    [0.3, 'Which one? For a prototype or a few hundred thousand vectors, plain search in memory is fine.'],
    [5, 'If you already run Postgres, the pgvector extension adds vector columns and indexes.'],
    [10, 'For many millions of vectors and heavy filtering, use a dedicated vector database.'],
    [16, 'Whatever you pick, measure recall against exact search, and add keyword search for names and product codes.'],
    [22, 'You can watch flat, IVF and HNSW search side by side in the playground.'],
  ],
};

const recap = recapScene(
  [
    'Record = ID + vector + text + metadata',
    'Chunk → embed → log → index',
    'IVF searches the nearest clusters',
    'HNSW hops down layers of a graph',
    'Quantise, rescore, and filter during search',
  ],
  [
    'A record holds an ID, a vector, the text and metadata.',
    'Documents are chunked, embedded, logged and indexed.',
    'IVF searches only the nearest clusters.',
    'HNSW hops down layers of a graph towards the answer.',
    'Compress vectors, rescore the best, and filter during the search.',
  ],
  'Next: what happens, step by step, when you ask a chatbot something.',
);

const spec: ExplainerSpec = {
  slug: 'vector-databases',
  title: 'Vector Databases',
  subtitle: 'how they store & search meaning',
  scenes: [intro, record, write, why, ivf, hnsw, quant, filter, choose, recap],
};
export default spec;
