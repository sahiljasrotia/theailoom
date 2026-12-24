import { useMemo, useState } from 'react';
import { Box, Metric, Scenarios, Select, Slider } from './ui';

// Hand-made next-token logits for a few prompts (illustrative, not from a real model).
const PROMPTS: Record<string, { label: string; logits: [string, number][] }> = {
  cat: {
    label: 'The cat sat on the …',
    logits: [['mat', 4.2], ['floor', 3.4], ['sofa', 3.0], ['bed', 2.8], ['windowsill', 2.3], ['roof', 1.9], ['table', 1.8], ['keyboard', 1.4], ['fence', 1.2], ['moon', -0.5], ['banana', -1.5], ['quantum', -2.5]],
  },
  math: {
    label: '2 + 2 =',
    logits: [['4', 9.0], ['four', 4.5], ['5', 2.0], ['3', 1.6], ['22', 1.2], ['?', 0.8], ['fish', -1.5], ['π', -2.0]],
  },
  story: {
    label: 'Once upon a time, there was a …',
    logits: [['little', 3.1], ['young', 2.9], ['king', 2.8], ['girl', 2.7], ['princess', 2.6], ['small', 2.4], ['dragon', 2.4], ['boy', 2.3], ['wizard', 2.1], ['village', 1.9], ['robot', 1.4], ['spreadsheet', -0.8]],
  },
  code: {
    label: 'for i in range(',
    logits: [['10', 4.0], ['len', 3.8], ['n', 3.5], ['1', 2.4], ['0', 2.0], ['100', 1.9], ['5', 1.6], ['x', 1.0], ['"', -1.0], ['banana', -3.0]],
  },
};

function softmax(z: number[]) {
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp(v - m));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
}

export default function Sampling() {
  const [prompt, setPrompt] = useState('cat');
  const [temp, setTemp] = useState(1);
  const [topK, setTopK] = useState(0);
  const [topP, setTopP] = useState(1);
  const [minP, setMinP] = useState(0);
  const [samples, setSamples] = useState<string[]>([]);

  const toks = PROMPTS[prompt].logits;
  const res = useMemo(() => {
    const T = Math.max(temp, 0.01);
    const base = softmax(toks.map(([, l]) => l));
    const p = softmax(toks.map(([, l]) => l / T));
    const order = p.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
    const keep = new Set<number>();
    let cum = 0;
    const pmax = order[0].v;
    order.forEach(({ v, i }, rank) => {
      const inK = topK === 0 || rank < topK;
      const inP = cum < topP || rank === 0;
      const inMin = v >= minP * pmax;
      if (inK && inP && inMin) keep.add(i);
      cum += v;
    });
    const z = [...keep].reduce((s, i) => s + p[i], 0);
    const final = p.map((v, i) => (keep.has(i) ? v / z : 0));
    const ent = -final.reduce((s, v) => s + (v > 0 ? v * Math.log2(v) : 0), 0);
    return { base, p, final, keep, ent };
  }, [toks, temp, topK, topP, minP]);

  const sample = (k: number) => {
    const out: string[] = [];
    for (let s = 0; s < k; s++) {
      let r = Math.random();
      let idx = 0;
      for (let i = 0; i < res.final.length; i++) {
        r -= res.final[i];
        if (r <= 0) {
          idx = i;
          break;
        }
      }
      out.push(toks[idx][0]);
    }
    setSamples(out);
  };
  const counts = samples.reduce<Record<string, number>>((m, w) => ((m[w] = (m[w] ?? 0) + 1), m), {});

  const set = (o: { prompt?: string; temp: number; topK?: number; topP?: number; minP?: number }) => {
    if (o.prompt) setPrompt(o.prompt);
    setTemp(o.temp);
    setTopK(o.topK ?? 0);
    setTopP(o.topP ?? 1);
    setMinP(o.minP ?? 0);
    setSamples([]);
  };

  const scenarios = [
    { id: 'greedy', name: 'Greedy (temperature → 0)', note: 'All probability collapses onto the single most likely token. Deterministic and safe, but over a long text greedy decoding tends to be repetitive and dull.', apply: () => set({ prompt: 'cat', temp: 0.05 }) },
    { id: 'chat', name: 'Typical chat settings (T 0.7, top-p 0.9)', note: 'A slightly sharpened distribution with the long tail cut off: varied but sensible. Press **Sample 50×** a few times to see the variety.', apply: () => set({ prompt: 'story', temp: 0.7, topP: 0.9 }) },
    { id: 'chaos', name: 'Temperature 3, no truncation', note: 'A high temperature flattens the distribution so "banana" and "spreadsheet" become real possibilities. Over many tokens, these occasional absurd picks derail the text into nonsense.', apply: () => set({ prompt: 'story', temp: 3 }) },
    { id: 'topk', name: 'Top-k = 3 on an open-ended prompt', note: 'With many good continuations ("little", "young", "king", "girl", "princess"…), a fixed k = 3 throws away perfectly good options. A fixed k cannot adapt to how confident the model is.', apply: () => set({ prompt: 'story', temp: 1, topK: 3 }) },
    { id: 'topp', name: 'Top-p adapts to confidence', note: 'On "2 + 2 =", the model is very confident, so top-p 0.9 keeps just **one** token. Switch to the story prompt with the same p and it keeps many. That adaptivity is why nucleus sampling replaced top-k as the default.', apply: () => set({ prompt: 'math', temp: 1, topP: 0.9 }) },
    { id: 'minp', name: 'Min-p at high temperature', note: 'Min-p keeps only tokens with at least min_p × (top probability). Even at T = 1.8 it cuts the junk while keeping the many plausible options, so you get creativity without nonsense.', apply: () => set({ prompt: 'cat', temp: 1.8, minP: 0.1 }) },
    { id: 'rank', name: 'Temperature never changes the ranking', note: 'Slide the temperature from 0.2 to 3 and watch the bars: their heights change, but the order of tokens never does. Dividing all logits by the same positive number keeps their order.', apply: () => set({ prompt: 'code', temp: 0.5 }) },
  ];

  const maxP = Math.max(...res.final, ...res.p);

  return (
    <div className="pg">
      <div className="pg-main">
        <Select label="prompt" value={prompt} onChange={(v) => { setPrompt(v); setSamples([]); }} options={Object.entries(PROMPTS).map(([k, v]) => ({ value: k, label: v.label }))} />
        <div className="metrics">
          <Metric label="tokens kept" value={`${res.keep.size}/${toks.length}`} />
          <Metric label="entropy (bits)" value={res.ent.toFixed(2)} />
          <Metric label="top token prob" value={`${(Math.max(...res.final) * 100).toFixed(1)}%`} />
        </div>
        {toks.map(([w, l], i) => (
          <div key={w} className={`prob-row ${res.keep.has(i) ? '' : 'cut'}`}>
            <span className="w">{w}</span>
            <span className="pbar">
              <div style={{ width: `${(res.final[i] / maxP) * 100}%` }} />
            </span>
            <span className="v" title={`logit ${l} · T=1 prob ${(res.base[i] * 100).toFixed(1)}%`}>
              {(res.final[i] * 100).toFixed(1)}%
            </span>
          </div>
        ))}
        <div className="viz-cap">Final sampling probabilities after temperature and truncation. Faded rows were cut. Hover a percentage for the original logit.</div>
        <div className="pg-toolbar">
          <button className="btn small primary" onClick={() => sample(50)}>
            🎲 Sample 50×
          </button>
          <button className="btn small" onClick={() => sample(1)}>
            Sample once
          </button>
        </div>
        {samples.length > 0 && (
          <div className="pg-box">
            <h5>
              {PROMPTS[prompt].label} → {samples.length} samples
            </h5>
            <div className="tok-row">
              {Object.entries(counts)
                .sort((a, b) => b[1] - a[1])
                .map(([w, c]) => (
                  <span key={w} className="tok" style={{ border: '1px solid var(--accent)', background: 'var(--accent-soft)' }}>
                    {w} ×{c}
                  </span>
                ))}
            </div>
          </div>
        )}
      </div>
      <div className="pg-side">
        <Box title="Decoding settings">
          <Slider label="temperature" value={temp} min={0.05} max={3} step={0.05} onChange={setTemp} />
          <Slider label="top-k (0 = off)" value={topK} min={0} max={12} onChange={setTopK} />
          <Slider label="top-p" value={topP} min={0.05} max={1} step={0.01} onChange={setTopP} />
          <Slider label="min-p" value={minP} min={0} max={0.5} step={0.01} onChange={setMinP} />
          <div className="muted" style={{ fontSize: '0.78rem' }}>
            Order: logits ÷ T → softmax → top-k / top-p / min-p → renormalise → sample. Logits are illustrative, not from a real model.
          </div>
        </Box>
        <Scenarios pg="sampling" items={scenarios} />
      </div>
    </div>
  );
}
