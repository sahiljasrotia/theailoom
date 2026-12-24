import { useMemo, useState } from 'react';
import { Box, Check, Metric, Scenarios, Select, Slider } from './ui';

// Toy attention heads with hand-set query/key weights over simple word features.
// The maths (scores = Q·Kᵀ / √d, mask, softmax, weighted sum) is real; the weights are not learned.

const LEX: Record<string, string> = {
  the: 'det', a: 'det', an: 'det', this: 'det', that: 'det',
  it: 'pron', he: 'pron', she: 'pron', they: 'pron', him: 'pron', her: 'pron', them: 'pron',
  is: 'verb', was: 'verb', were: 'verb', are: 'verb', be: 'verb', cross: 'verb', fit: 'verb', sat: 'verb', chased: 'verb', ate: 'verb', loves: 'verb', "didn't": 'verb', "doesn't": 'verb', ran: 'verb', saw: 'verb',
  because: 'conj', and: 'conj', but: 'conj', so: 'conj',
  in: 'prep', on: 'prep', into: 'prep', over: 'prep', under: 'prep',
  tired: 'adj', big: 'adj', small: 'adj', wide: 'adj', hungry: 'adj', too: 'adv', very: 'adv',
};
const ANIMATE = new Set(['animal', 'cat', 'dog', 'girl', 'boy', 'man', 'woman', 'teacher', 'student', 'bird', 'mouse', 'chef']);

interface Tok {
  w: string;
  pos: string;
  animate: boolean;
}

function tokenize(s: string): Tok[] {
  return s
    .toLowerCase()
    .replace(/[.,!?]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => ({ w, pos: LEX[w] ?? 'noun', animate: ANIMATE.has(w) }));
}

// features: [noun, pron, verb, adj, animate, det, bias]
const feat = (t: Tok) => [t.pos === 'noun' ? 1 : 0, t.pos === 'pron' ? 1 : 0, t.pos === 'verb' ? 1 : 0, t.pos === 'adj' ? 1 : 0, t.animate ? 1 : 0, t.pos === 'det' ? 1 : 0, 1];

type Head = 'coref' | 'prev' | 'subject' | 'local' | 'self';
const HEADS: { value: Head; label: string }[] = [
  { value: 'coref', label: 'Head 1: pronoun → noun (coreference)' },
  { value: 'subject', label: 'Head 2: verb/adjective → subject noun' },
  { value: 'prev', label: 'Head 3: previous token' },
  { value: 'local', label: 'Head 4: nearby words' },
  { value: 'self', label: 'Head 5: attend to self' },
];

/** Raw (already √d-scaled) scores q_i · k_j, built from word features and position. */
function scores(toks: Tok[], head: Head): number[][] {
  return toks.map((qi, i) =>
    toks.map((kj, j) => {
      const fq = feat(qi);
      const fk = feat(kj);
      let s = 0;
      if (head === 'coref') {
        // query: "if I am a pronoun, look for nouns, preferably animate"; keys: noun, animate
        const q = [fq[1] * 3, fq[1] * 2.5, 0.2];
        const k = [fk[0], fk[4], fk[6] * (i === j ? 1 : 0)];
        s = q[0] * k[0] + q[1] * k[1] + q[2] * k[2] + (fq[1] === 0 && i === j ? 1.5 : 0);
      } else if (head === 'subject') {
        const asks = fq[2] + fq[3]; // verbs and adjectives look for the subject
        s = asks * (2.5 * fk[0] + 1.5 * fk[4]) * (j < i ? 1 : 0.3) - asks * 0.15 * Math.max(0, j - i) + (asks === 0 && i === j ? 1.5 : 0);
      } else if (head === 'prev') {
        s = j === i - 1 ? 4 : i === 0 && j === 0 ? 4 : 0;
      } else if (head === 'local') {
        s = 2.5 - 1.2 * Math.abs(i - j);
      } else {
        s = i === j ? 3.5 : 0;
      }
      return s;
    }),
  );
}

function softmax(row: number[]) {
  const m = Math.max(...row.filter((v) => isFinite(v)));
  const e = row.map((v) => (isFinite(v) ? Math.exp(v - m) : 0));
  const s = e.reduce((a, b) => a + b, 0) || 1;
  return e.map((v) => v / s);
}

export default function Attention() {
  const [sentence, setSentence] = useState("The animal didn't cross the street because it was too tired");
  const [head, setHead] = useState<Head>('coref');
  const [temp, setTemp] = useState(1);
  const [unscaled, setUnscaled] = useState(false);
  const [causal, setCausal] = useState(false);
  const [sel, setSel] = useState(7);
  const toks = useMemo(() => tokenize(sentence), [sentence]);
  const n = toks.length;
  const q = Math.min(sel, n - 1);

  const raw = useMemo(() => scores(toks, head), [toks, head]);
  // "unscaled" simulates forgetting to divide by √d_k (here d_k = 64 → scores 8× larger)
  const scale = (unscaled ? 8 : 1) / temp;
  const masked = raw.map((row, i) => row.map((v, j) => (causal && j > i ? -Infinity : v * scale)));
  const W = masked.map(softmax);
  const row = W[q] ?? [];
  const top = row.map((v, j) => ({ v, j })).sort((a, b) => b.v - a.v)[0];
  const entropy = -row.reduce((s, p) => s + (p > 0 ? p * Math.log2(p) : 0), 0);

  const scenarios = [
    { id: 'coref', name: 'What does "it" refer to?', note: 'Select the row for **it**. The coreference head’s query for a pronoun matches keys of nouns, preferring animate ones, so most of the weight lands on **animal**, not street. Its output vector is now mostly "animal" information.', apply: () => { setSentence("The animal didn't cross the street because it was too tired"); setHead('coref'); setTemp(1); setUnscaled(false); setCausal(false); setSel(7); } },
    { id: 'trophy', name: 'Where hand-made rules fail', note: '"The trophy didn’t fit in the suitcase because **it** was too big." Here "it" = trophy, but our toy head has no world knowledge (neither word is animate), so it splits attention between trophy and suitcase. Real models learn the knowledge needed from huge amounts of text, in many layers and heads.', apply: () => { setSentence("The trophy didn't fit in the suitcase because it was too big"); setHead('coref'); setTemp(1); setUnscaled(false); setCausal(false); setSel(7); } },
    { id: 'causal', name: 'Causal mask (decoder / GPT)', note: 'With the causal mask, row i can only attend to columns ≤ i (the upper triangle becomes 0). This is how GPT-style models are trained to predict the next token without peeking at it. Note "it" can still see "animal", which came earlier.', apply: () => { setSentence("The animal didn't cross the street because it was too tired"); setHead('coref'); setCausal(true); setTemp(1); setUnscaled(false); setSel(7); } },
    { id: 'noscale', name: 'Forget to divide by √dₖ', note: 'Without the √dₖ scaling, scores are 8× larger, softmax saturates and every row becomes nearly **one-hot** (entropy → 0). In a real network that means tiny gradients for everything except the top key, so training stalls.', apply: () => { setHead('subject'); setUnscaled(true); setTemp(1); setCausal(false); } },
    { id: 'hot', name: 'Very high temperature: uniform attention', note: 'Dividing scores by a large number flattens softmax towards uniform: every token gets ~1/n of the attention and the output becomes a bland average of the sentence. Useful information is washed out.', apply: () => { setHead('coref'); setTemp(8); setUnscaled(false); setCausal(false); } },
    { id: 'prev', name: 'A previous-token head', note: 'Each token attends almost entirely to the token before it. Real models have heads like this; combined with a later head they form **induction heads** ("A B … A → B"), which power in-context learning.', apply: () => { setHead('prev'); setTemp(1); setUnscaled(false); setCausal(true); } },
    { id: 'verb', name: 'Verbs look for their subject', note: 'In the subject head, verbs and adjectives (didn’t, cross, was, tired) attend back to the nouns before them. Different heads specialise in different relationships, which is why transformers use **multi-head** attention.', apply: () => { setSentence("The animal didn't cross the street because it was too tired"); setHead('subject'); setTemp(1); setUnscaled(false); setCausal(false); setSel(10); } },
  ];

  const cell = (v: number) => `rgba(124, 58, 237, ${Math.min(1, v * 1.4)})`;

  return (
    <div className="pg">
      <div className="pg-main">
        <label className="ctl">
          <span>Sentence (edit me)</span>
          <input type="text" value={sentence} onChange={(e) => setSentence(e.target.value)} />
        </label>
        <div className="metrics">
          <Metric label="tokens (n)" value={n} />
          <Metric label="score matrix" value={`${n}×${n}`} />
          <Metric label={`"${toks[q]?.w ?? ''}" attends most to`} value={toks[top?.j ?? 0]?.w ?? '—'} tone="good" />
          <Metric label="row entropy (bits)" value={entropy.toFixed(2)} />
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="heat">
            <thead>
              <tr>
                <th style={{ textAlign: 'right' }}>query ↓ key →</th>
                {toks.map((t, j) => (
                  <th key={j} style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', height: 70 }}>
                    {t.w}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {W.map((r, i) => (
                <tr key={i} onClick={() => setSel(i)} style={{ cursor: 'pointer', outline: i === q ? '2px solid var(--accent2)' : undefined }}>
                  <th style={{ textAlign: 'right', color: i === q ? 'var(--accent2)' : undefined }}>{toks[i].w}</th>
                  {r.map((v, j) => (
                    <td key={j} style={{ background: cell(v), color: v > 0.45 ? '#fff' : 'var(--muted)' }}>
                      {v >= 0.005 ? v.toFixed(2) : ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="viz-cap">Each row is one token’s attention distribution over all tokens (rows sum to 1). Click a row to inspect it.</div>
        <Box title={`Row for "${toks[q]?.w}": softmax(scores × ${(scale).toFixed(2)})`}>
          {row.map((p, j) => (
            <div key={j} className={`prob-row ${p < 0.005 ? 'cut' : ''}`}>
              <span className="w">{toks[j].w}</span>
              <span className="pbar">
                <div style={{ width: `${p * 100}%` }} />
              </span>
              <span className="v">
                {isFinite(masked[q][j]) ? masked[q][j].toFixed(1) : '−∞'} → {(p * 100).toFixed(0)}%
              </span>
            </div>
          ))}
        </Box>
      </div>
      <div className="pg-side">
        <Box title="Controls">
          <Select label="attention head" value={head} onChange={setHead} options={HEADS} />
          <Slider label="softmax temperature" value={temp} min={0.25} max={8} step={0.25} onChange={setTemp} />
          <Check label="causal mask (hide future tokens)" checked={causal} onChange={setCausal} />
          <Check label="forget the √dₖ scaling" checked={unscaled} onChange={setUnscaled} />
          <div className="muted" style={{ fontSize: '0.78rem' }}>
            Toy heads with hand-set Q/K weights over word features (noun, pronoun, verb, animate, position). The attention maths is real; the weights are not learned.
          </div>
        </Box>
        <Scenarios pg="attention" items={scenarios} />
      </div>
    </div>
  );
}
