import { useMemo, useState } from 'react';
import { Box, Metric, Scenarios, Select } from './ui';

// A hand-built toy embedding space. Each dimension is an interpretable "concept" so you can see why
// words end up close together. Real embeddings have hundreds of learned, non-interpretable dimensions.
const DIMS = ['royal', 'male', 'female', 'person', 'young', 'animal', 'pet', 'wild', 'food', 'fruit', 'city', 'country', 'fr', 'it', 'jp', 'de', 'finance', 'water', 'tech', 'vehicle'];

const spec: Record<string, Record<string, number>> = {
  king: { royal: 1, male: 1, person: 1 },
  queen: { royal: 1, female: 1, person: 1 },
  prince: { royal: 1, male: 1, person: 1, young: 0.8 },
  princess: { royal: 1, female: 1, person: 1, young: 0.8 },
  man: { male: 1, person: 1 },
  woman: { female: 1, person: 1 },
  boy: { male: 1, person: 1, young: 1 },
  girl: { female: 1, person: 1, young: 1 },
  cat: { animal: 1, pet: 1 },
  kitten: { animal: 1, pet: 1, young: 1 },
  dog: { animal: 1, pet: 1, male: 0.1 },
  puppy: { animal: 1, pet: 1, young: 1 },
  lion: { animal: 1, wild: 1, royal: 0.3 },
  tiger: { animal: 1, wild: 1 },
  wolf: { animal: 1, wild: 1, pet: 0.2 },
  apple: { food: 1, fruit: 1, tech: 0.3 },
  banana: { food: 1, fruit: 1 },
  mango: { food: 1, fruit: 1 },
  pizza: { food: 1, it: 0.6 },
  sushi: { food: 1, jp: 0.6 },
  bread: { food: 1 },
  paris: { city: 1, fr: 1 },
  france: { country: 1, fr: 1 },
  rome: { city: 1, it: 1 },
  italy: { country: 1, it: 1 },
  tokyo: { city: 1, jp: 1 },
  japan: { country: 1, jp: 1 },
  berlin: { city: 1, de: 1 },
  germany: { country: 1, de: 1 },
  bank: { finance: 0.65, water: 0.45 },
  money: { finance: 1 },
  stock: { finance: 1, food: 0.15 },
  loan: { finance: 1 },
  river: { water: 1 },
  lake: { water: 1 },
  computer: { tech: 1 },
  laptop: { tech: 1, young: 0.1 },
  phone: { tech: 1 },
  car: { vehicle: 1, tech: 0.2 },
  truck: { vehicle: 1 },
};

function noise(word: string, i: number) {
  let h = 2166136261;
  for (const c of word + i) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) / 4294967296 - 0.5) * 0.12;
}

const VEC: Record<string, number[]> = Object.fromEntries(Object.entries(spec).map(([w, s]) => [w, DIMS.map((d, i) => (s[d] ?? 0) + noise(w, i))]));
const WORDS = Object.keys(VEC).sort();

const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
const norm = (a: number[]) => Math.sqrt(dot(a, a));
const cos = (a: number[], b: number[]) => dot(a, b) / (norm(a) * norm(b) || 1);

function pca2(vs: number[][]) {
  const n = vs.length;
  const d = vs[0].length;
  const mean = DIMS.map((_, j) => vs.reduce((s, v) => s + v[j], 0) / n);
  const X = vs.map((v) => v.map((x, j) => x - mean[j]));
  const comps: number[][] = [];
  for (let c = 0; c < 2; c++) {
    let v = Array.from({ length: d }, (_, j) => Math.sin(j * 1.7 + c * 3.1 + 1));
    for (let it = 0; it < 200; it++) {
      const w = new Array(d).fill(0);
      for (const x of X) {
        const p = dot(x, v);
        for (let j = 0; j < d; j++) w[j] += p * x[j];
      }
      for (const pc of comps) {
        const p = dot(w, pc);
        for (let j = 0; j < d; j++) w[j] -= p * pc[j];
      }
      const nn = norm(w) || 1;
      v = w.map((x) => x / nn);
    }
    comps.push(v);
  }
  return { mean, comps };
}

export default function Embeddings() {
  const proj = useMemo(() => pca2(WORDS.map((w) => VEC[w])), []);
  const P = (v: number[]) => {
    const c = v.map((x, j) => x - proj.mean[j]);
    return [dot(c, proj.comps[0]), dot(c, proj.comps[1])];
  };
  const pts = useMemo(() => WORDS.map((w) => ({ w, p: P(VEC[w]) })), []); // eslint-disable-line react-hooks/exhaustive-deps

  const [a, setA] = useState('king');
  const [b, setB] = useState('man');
  const [c, setC] = useState('woman');
  const [focus, setFocus] = useState('cat');

  const analogyVec = VEC[a].map((x, i) => x - VEC[b][i] + VEC[c][i]);
  const ranked = WORDS.filter((w) => ![a, b, c].includes(w))
    .map((w) => ({ w, s: cos(analogyVec, VEC[w]) }))
    .sort((x, y) => y.s - x.s);
  const neighbours = WORDS.filter((w) => w !== focus)
    .map((w) => ({ w, s: cos(VEC[focus], VEC[w]) }))
    .sort((x, y) => y.s - x.s)
    .slice(0, 6);

  const xs = pts.map((p) => p.p[0]);
  const ys = pts.map((p) => p.p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const W = 420;
  const H = 320;
  const sx = (x: number) => 30 + ((x - x0) / (x1 - x0)) * (W - 70);
  const sy = (y: number) => H - 20 - ((y - y0) / (y1 - y0)) * (H - 40);
  const opts = WORDS.map((w) => ({ value: w, label: w }));
  const hl = new Set([focus, ...neighbours.slice(0, 3).map((n) => n.w)]);

  const scenarios = [
    { id: 'royal', name: 'king − man + woman = ?', note: 'Subtracting "man" removes the male direction, adding "woman" adds the female one, and the royal direction stays. The nearest word is **queen**. Relationships become directions in the space.', apply: () => { setA('king'); setB('man'); setC('woman'); } },
    { id: 'capital', name: 'paris − france + italy = ?', note: '"Capital city of" is roughly a consistent direction, so swapping the country lands near **rome**. Try tokyo − japan + germany.', apply: () => { setA('paris'); setB('france'); setC('italy'); } },
    { id: 'young', name: 'puppy − dog + cat = ?', note: 'The "young" direction transfers between species: the answer is **kitten**. Try boy − man + woman.', apply: () => { setA('puppy'); setB('dog'); setC('cat'); } },
    { id: 'neigh', name: 'Nearest neighbours of "cat"', note: 'Cat’s closest words are other pets and animals, while "stock" or "laptop" score near 0: unrelated concepts are roughly orthogonal.', apply: () => setFocus('cat') },
    { id: 'bank', name: 'The ambiguous word "bank"', note: 'A **static** embedding (word2vec-style) gives "bank" a single vector, so it sits between "money" and "river", a blend of both meanings. Contextual models (BERT, GPT) fix this by giving "bank" a different vector in each sentence.', apply: () => setFocus('bank') },
    { id: 'apple', name: '"apple": fruit or tech?', note: 'In this toy space "apple" is mostly fruit with a little tech. Real embeddings learn such mixtures from how words are used in the training text, including the biases of that text.', apply: () => setFocus('apple') },
  ];

  return (
    <div className="pg">
      <div className="pg-main">
        <svg className="viz" viewBox={`0 0 ${W} ${H}`}>
          {pts.map(({ w, p }) => {
            const on = hl.has(w) || w === ranked[0]?.w;
            return (
              <g key={w} onClick={() => setFocus(w)} style={{ cursor: 'pointer' }}>
                <circle cx={sx(p[0])} cy={sy(p[1])} r={on ? 5 : 3.5} fill={w === ranked[0]?.w ? 'var(--good)' : w === focus ? 'var(--accent2)' : hl.has(w) ? 'var(--accent)' : 'var(--muted)'} />
                <text x={sx(p[0]) + 6} y={sy(p[1]) + 3} fontSize={on ? 11 : 9} fontWeight={on ? 700 : 400} fill={on ? 'var(--text)' : 'var(--muted)'}>
                  {w}
                </text>
              </g>
            );
          })}
          {(() => {
            const r = P(analogyVec);
            return <circle cx={sx(r[0])} cy={sy(r[1])} r={9} fill="none" stroke="var(--good)" strokeDasharray="3 2" strokeWidth={2} />;
          })()}
        </svg>
        <div className="viz-cap">
          A {DIMS.length}-dimensional toy embedding projected to 2-D with PCA (distances are only approximate in 2-D). Click a word to see its neighbours. The dashed green circle marks where the analogy vector lands.
        </div>
        <div className="metrics">
          <Metric label={`cos(${a}, ${b})`} value={cos(VEC[a], VEC[b]).toFixed(2)} />
          <Metric label={`cos(${a}, ${c})`} value={cos(VEC[a], VEC[c]).toFixed(2)} />
          <Metric label="analogy answer" value={ranked[0].w} tone="good" />
          <Metric label="its similarity" value={ranked[0].s.toFixed(2)} />
        </div>
      </div>
      <div className="pg-side">
        <Box title="Analogy: A − B + C">
          <Select label="A" value={a} onChange={setA} options={opts} />
          <Select label="− B" value={b} onChange={setB} options={opts} />
          <Select label="+ C" value={c} onChange={setC} options={opts} />
          <ol style={{ margin: '4px 0 0', paddingLeft: 20, fontSize: '0.85rem' }}>
            {ranked.slice(0, 4).map((r) => (
              <li key={r.w}>
                {r.w} <span className="muted">({r.s.toFixed(2)})</span>
              </li>
            ))}
          </ol>
        </Box>
        <Box title={`Nearest to "${focus}" (cosine)`}>
          <Select label="word" value={focus} onChange={setFocus} options={opts} />
          {neighbours.map((nb) => (
            <div key={nb.w} className="prob-row" style={{ gridTemplateColumns: '70px 1fr 40px' }}>
              <span className="w">{nb.w}</span>
              <span className="pbar">
                <div style={{ width: `${Math.max(0, nb.s) * 100}%` }} />
              </span>
              <span className="v">{nb.s.toFixed(2)}</span>
            </div>
          ))}
        </Box>
        <Scenarios pg="embeddings" items={scenarios} />
      </div>
    </div>
  );
}
