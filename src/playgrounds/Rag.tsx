import { useMemo, useState } from 'react';
import { Box, Check, Metric, Scenarios, Select, Slider } from './ui';

const DOCS = [
  { title: 'Refund policy', text: 'Monthly plans can be cancelled at any time. Customers on monthly plans may request a full refund within 30 days of their first payment. Annual plans are billed once per year in advance. Customers on these plans may request a refund within 14 days of renewal. After that window no refunds are given, but service continues until the end of the term. Refunds are returned to the original payment method within 5 to 10 business days.' },
  { title: 'Paid time off', text: 'Full-time employees accrue 1.75 days of paid time off per month, which is 21 days per year. Up to 5 unused days carry over into the next calendar year; anything above that expires on 31 March. Sick leave is tracked separately and is not capped. Parental leave is 16 weeks at full pay for all parents.' },
  { title: 'Security and devices', text: 'Passwords must be at least 14 characters long. Multi-factor authentication is mandatory for all staff accounts. Lost laptops must be reported to the security team within 1 hour by emailing security@acme.example. Production database access requires a ticket approved by two engineers.' },
  { title: 'Troubleshooting deployments', text: 'Error E-4471 means the build container ran out of memory; increase the memory limit to at least 4 GB in the deploy settings. Error E-2210 means a required environment variable is missing from the project. Error E-1003 means the selected region is at capacity; retry the deployment in another region.' },
  { title: 'Pricing', text: 'The Starter plan costs $12 per user per month and includes 50 GB of storage. The Pro plan costs $29 per user per month and includes 1 TB of storage and priority support. Enterprise pricing is custom and includes single sign-on and a dedicated account manager. Annual billing gives a 15 percent discount.' },
  { title: 'Travel and expenses', text: 'Employees may expense economy flights for trips under 6 hours. Hotel stays are reimbursed up to $220 per night in major cities. Meals are covered up to $60 per day. Submit receipts within 30 days of the trip through the expenses portal.' },
  { title: 'On-call rotation', text: 'Each engineer is on call for one week every six weeks. The on-call engineer must acknowledge pages within 15 minutes. On-call weeks are compensated with an extra day of paid time off.' },
];

const QUESTIONS = [
  { q: 'How long do annual plan customers have to request a refund?', fact: '14 days', answer: 'Annual-plan customers can request a refund within **14 days of renewal**.', distractor: '30 days', wrong: 'You can request a refund within **30 days**.' },
  { q: 'How much vacation can I roll over?', fact: '5 unused days', answer: 'Up to **5 unused days** carry over into the next calendar year.', distractor: '21 days', wrong: 'You can carry over all **21 days** per year.' },
  { q: 'What does error E-4471 mean?', fact: 'ran out of memory', answer: 'E-4471 means the **build container ran out of memory**; raise the memory limit to at least 4 GB.', distractor: 'environment variable', wrong: 'E-4471 means a **required environment variable is missing**.' },
  { q: 'How much does the Pro plan cost?', fact: '$29', answer: 'The Pro plan costs **$29 per user per month**.', distractor: '$12', wrong: 'The plan costs **$12 per user per month**.' },
  { q: 'Who do I tell if I lose my laptop?', fact: 'security@acme.example', answer: 'Report it to the **security team within 1 hour** at security@acme.example.', distractor: '', wrong: '' },
  { q: 'What is the hotel limit per night?', fact: '$220', answer: 'Hotels are reimbursed up to **$220 per night** in major cities.', distractor: '$60', wrong: 'The limit is **$60 per day**.' },
];

const STOP = new Set('a an the of to in on for is are be do does did can i my me we our you your what how much many who whom which when where why it its this that there with by as at from into or and if per any all not no over'.split(' '));

const SYN: Record<string, string> = {
  vacation: 'timeoff', holiday: 'timeoff', holidays: 'timeoff', pto: 'timeoff', roll: 'carry', carry: 'carry', lose: 'lose', lost: 'lose',
  tell: 'report', notify: 'report', inform: 'report', reported: 'report', report: 'report', cost: 'price', costs: 'price', price: 'price', pricing: 'price',
  hotel: 'hotel', hotels: 'hotel', accommodation: 'hotel', limit: 'limit', cap: 'limit', capped: 'limit', maximum: 'limit', means: 'mean', mean: 'mean', indicates: 'mean',
  refund: 'refund', refunds: 'refund', laptop: 'laptop', laptops: 'laptop', annual: 'annual', yearly: 'annual',
};

const words = (s: string) => s.toLowerCase().match(/[a-z0-9$@.]+(?:-[a-z0-9]+)*/g)?.map((w) => w.replace(/[.]+$/, '')) ?? [];
const stem = (w: string) => (w.length > 5 ? w.replace(/(ing|ed|es|s)$/, '') : w.replace(/s$/, ''));

function keywordTokens(s: string) {
  return words(s).filter((w) => !STOP.has(w));
}
function conceptTokens(s: string) {
  const t = s.toLowerCase().replace(/paid time off/g, 'timeoff').replace(/up to/g, 'limit');
  return words(t)
    .filter((w) => !STOP.has(w) && !/\d/.test(w)) // toy embedding: codes and numbers get blurred away
    .map((w) => SYN[w] ?? stem(w));
}

interface Chunk {
  id: number;
  doc: string;
  text: string;
}

function chunkDocs(size: number, overlap: number, header: boolean): Chunk[] {
  const out: Chunk[] = [];
  for (const d of DOCS) {
    const ws = d.text.split(/\s+/);
    const stepN = Math.max(1, size - overlap);
    for (let i = 0; i < ws.length; i += stepN) {
      const text = ws.slice(i, i + size).join(' ');
      out.push({ id: out.length + 1, doc: d.title, text: header ? `[${d.title}] ${text}` : text });
      if (i + size >= ws.length) break;
    }
  }
  return out;
}

function bm25(chunks: Chunk[], toks: (s: string) => string[], query: string) {
  const docs = chunks.map((c) => toks(c.text));
  const N = docs.length;
  const avg = docs.reduce((s, d) => s + d.length, 0) / N;
  const df = new Map<string, number>();
  docs.forEach((d) => new Set(d).forEach((t) => df.set(t, (df.get(t) ?? 0) + 1)));
  const q = toks(query);
  return docs.map((d) => {
    let s = 0;
    for (const t of new Set(q)) {
      const f = d.filter((x) => x === t).length;
      if (!f) continue;
      const idf = Math.log(1 + (N - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));
      s += (idf * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * d.length) / avg));
    }
    return s;
  });
}

type Method = 'keyword' | 'semantic' | 'hybrid';

export default function Rag() {
  const [qi, setQi] = useState(0);
  const [custom, setCustom] = useState('');
  const [size, setSize] = useState(30);
  const [overlap, setOverlap] = useState(5);
  const [k, setK] = useState(3);
  const [method, setMethod] = useState<Method>('hybrid');
  const [header, setHeader] = useState(false);
  const [strict, setStrict] = useState(true);

  const Q = QUESTIONS[qi];
  const query = custom.trim() || Q.q;
  const chunks = useMemo(() => chunkDocs(size, Math.min(overlap, size - 1), header), [size, overlap, header]);

  const ranked = useMemo(() => {
    const kw = bm25(chunks, keywordTokens, query);
    const sem = bm25(chunks, conceptTokens, query); // a crude stand-in for embedding similarity
    const rankOf = (sc: number[]) => {
      const order = sc.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s);
      const r = new Array(sc.length);
      order.forEach((o, pos) => (r[o.i] = o.s > 0 ? pos + 1 : Infinity));
      return r as number[];
    };
    const rk = rankOf(kw);
    const rs = rankOf(sem);
    const score = chunks.map((_, i) => (method === 'keyword' ? kw[i] : method === 'semantic' ? sem[i] : 1 / (60 + rk[i]) + 1 / (60 + rs[i])));
    return chunks.map((c, i) => ({ c, s: score[i] })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
  }, [chunks, query, method]);

  const top = ranked.slice(0, k);
  const ctx = top.map((r) => r.c.text).join(' ');
  const useQ = !custom.trim();
  const goldRank = useQ ? ranked.findIndex((r) => r.c.text.includes(Q.fact)) + 1 : 0;
  const hasFact = useQ && ctx.includes(Q.fact);
  const hasDistractor = useQ && !!Q.distractor && ctx.includes(Q.distractor);
  const outcome = !useQ ? 'custom' : hasFact ? 'correct' : hasDistractor ? 'wrong' : !strict && Q.wrong ? 'wrong' : 'unknown';
  const cite = hasFact ? top.findIndex((r) => r.c.text.includes(Q.fact)) + 1 : 0;
  const ctxTokens = Math.round(ctx.split(/\s+/).filter(Boolean).length * 1.3);

  const set = (o: Partial<{ qi: number; size: number; overlap: number; k: number; method: Method; header: boolean; strict: boolean }>) => {
    setCustom('');
    setQi(o.qi ?? 0);
    setSize(o.size ?? 30);
    setOverlap(o.overlap ?? 5);
    setK(o.k ?? 3);
    setMethod(o.method ?? 'hybrid');
    setHeader(o.header ?? false);
    setStrict(o.strict ?? true);
  };

  const scenarios = [
    { id: 'good', name: 'A healthy pipeline', note: 'Hybrid retrieval, ~30-word chunks, top-3. The chunk with the answer ranks first, the generator answers from it and cites it.', apply: () => set({ qi: 3 }) },
    { id: 'tiny', name: 'Chunks too small (10 words)', note: 'The refund rule is cut into fragments: "Annual plans are billed…" and "…a refund within 14 days of renewal" land in separate chunks, and the answer chunk drops to rank #7. The retrieved chunks talk about **monthly** refunds, so the model confidently answers "30 days": **wrong**. Raise the chunk size to ~30 with top-k 3 and it recovers.', apply: () => set({ qi: 0, size: 10, overlap: 0, k: 2 }) },
    { id: 'topk1', name: 'Top-k = 1 is fragile', note: 'The right chunk ranks **#2**, just behind the monthly-plan chunk, so with top-k = 1 the model only sees the wrong policy and answers "30 days". Any ranking mistake is fatal at k = 1. Set top-k to 2 or 3 (or add a re-ranker) and it is fixed.', apply: () => set({ qi: 0, size: 30, overlap: 0, k: 1 }) },
    { id: 'synonym', name: 'Keyword search misses synonyms', note: '"vacation… roll over" shares no keywords with "paid time off… carry over", so pure keyword (BM25) retrieval cannot find it. Switch to **semantic** or **hybrid**: the meaning-based match finds it.', apply: () => set({ qi: 1, method: 'keyword' }) },
    { id: 'code', name: 'Semantic search blurs exact codes', note: 'The toy embedding cannot tell E-4471 from E-2210 (codes carry little "meaning"), so semantic retrieval may return the wrong error explanation. **Keyword** search matches the exact code. This is why production RAG uses **hybrid** search.', apply: () => set({ qi: 2, size: 12, overlap: 0, k: 1, method: 'semantic' }) },
    { id: 'idk', name: 'Allow the model to guess', note: 'Untick "answer only from sources". When retrieval fails, instead of saying "I couldn’t find that", the model now produces a fluent, confident, **wrong** answer: a hallucination. Always give the model an explicit "I don’t know" path.', apply: () => set({ qi: 1, method: 'keyword', strict: false }) },
    { id: 'header', name: 'Contextual chunk headers', note: 'With 8-word chunks, the fragment holding "5 unused days" has lost its context ("paid time off"), so it ranks #2 and the model cannot answer. Prefixing every chunk with its document title ("[Paid time off] …") restores that context and lifts it to #1. Untick the box to compare.', apply: () => set({ qi: 1, size: 8, overlap: 0, k: 1, method: 'semantic', header: true }) },
  ];

  return (
    <div className="pg">
      <div className="pg-main">
        <Select label="question" value={String(qi)} onChange={(v) => { setCustom(''); setQi(Number(v)); }} options={QUESTIONS.map((q, i) => ({ value: String(i), label: q.q }))} />
        <label className="ctl">
          <span>…or type your own query (answer checking is only available for the preset questions)</span>
          <input type="text" value={custom} placeholder="e.g. meal allowance per day" onChange={(e) => setCustom(e.target.value)} />
        </label>
        <div className="metrics">
          <Metric label="chunks indexed" value={chunks.length} />
          <Metric label="answer chunk rank" value={!useQ ? '—' : goldRank ? `#${goldRank}` : 'not found'} tone={useQ ? (goldRank && goldRank <= k ? 'good' : 'bad') : undefined} />
          <Metric label="context sent (≈tokens)" value={ctxTokens} />
          <Metric label="outcome" value={outcome} tone={outcome === 'correct' ? 'good' : outcome === 'wrong' ? 'bad' : undefined} />
        </div>
        <div className="pg-box" style={{ marginBottom: 10 }}>
          <h5>Retrieved context (top {k})</h5>
          {top.length === 0 && <div className="muted">No chunk matched the query at all.</div>}
          {top.map((r, i) => (
            <div key={r.c.id} className={`doc-hit ${useQ && r.c.text.includes(Q.fact) ? 'top' : ''}`}>
              <div className="score">
                [{i + 1}] {r.c.doc} · chunk {r.c.id} · score {r.s.toFixed(3)}
                {useQ && r.c.text.includes(Q.fact) ? ' · ✓ contains the answer' : ''}
              </div>
              {r.c.text}
            </div>
          ))}
        </div>
        <div className="pg-box">
          <h5>Generated answer (simulated LLM)</h5>
          {outcome === 'custom' && <div className="muted">Pick a preset question to see the simulated answer and whether it is correct.</div>}
          {outcome === 'correct' && (
            <div className="answer-box ok">
              {Q.answer.replace(/\*\*/g, '')} [{cite}]
            </div>
          )}
          {outcome === 'wrong' && <div className="answer-box bad">{(Q.wrong || 'A confident but invented answer.').replace(/\*\*/g, '')} ✗ wrong (hallucinated from irrelevant context)</div>}
          {outcome === 'unknown' && <div className="answer-box">I couldn’t find that in the documents.</div>}
          <div className="muted" style={{ fontSize: '0.78rem', marginTop: 6 }}>
            The simulated generator answers correctly only when the answer is in the retrieved context; if a misleading chunk is present it repeats that; otherwise it says it does not know (or guesses, if you allow it).
          </div>
        </div>
      </div>
      <div className="pg-side">
        <Box title="Pipeline settings">
          <Slider label="chunk size (words)" value={size} min={4} max={80} onChange={setSize} />
          <Slider label="chunk overlap (words)" value={overlap} min={0} max={20} onChange={setOverlap} />
          <Select label="retrieval" value={method} onChange={setMethod} options={[{ value: 'keyword', label: 'keyword (BM25)' }, { value: 'semantic', label: 'semantic (toy embedding)' }, { value: 'hybrid', label: 'hybrid (reciprocal rank fusion)' }]} />
          <Slider label="top-k chunks" value={k} min={1} max={8} onChange={setK} />
          <Check label="add document title to each chunk" checked={header} onChange={setHeader} />
          <Check label="answer only from sources" checked={strict} onChange={setStrict} />
        </Box>
        <Scenarios pg="rag" items={scenarios} />
      </div>
    </div>
  );
}
