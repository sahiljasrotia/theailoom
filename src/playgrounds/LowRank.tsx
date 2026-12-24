import { useMemo, useState } from 'react';
import { Box, Metric, Scenarios, Select, Slider, fmt, gauss, rng } from './ui';

const N = 32;
type Img = 'smiley' | 'stripes' | 'checker' | 'gradient' | 'cross' | 'noise';

function makeImage(kind: Img, seed: number): number[][] {
  const r = rng(seed);
  return Array.from({ length: N }, (_, i) =>
    Array.from({ length: N }, (_, j) => {
      switch (kind) {
        case 'stripes':
          return Math.floor(j / 4) % 2;
        case 'checker':
          return (Math.floor(i / 4) + Math.floor(j / 4)) % 2;
        case 'gradient':
          return (i + j) / (2 * (N - 1));
        case 'cross':
          return (i >= 13 && i <= 18) || (j >= 13 && j <= 18) ? 1 : 0;
        case 'noise':
          return r();
        case 'smiley': {
          const d = Math.hypot(i - 15.5, j - 15.5);
          if (d > 13) return 0;
          if (Math.hypot(i - 11, j - 11) < 2.3 || Math.hypot(i - 11, j - 20) < 2.3) return 0;
          const m = Math.hypot(i - 16, j - 15.5);
          if (m > 5.5 && m < 8 && i > 18) return 0;
          return 0.9;
        }
      }
    }),
  );
}

/** Cyclic Jacobi eigen-decomposition of a symmetric matrix. Returns eigenvalues and column eigenvectors. */
function jacobiEig(S: number[][]) {
  const n = S.length;
  const A = S.map((r) => [...r]);
  const V: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q];
    if (off < 1e-18) break;
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-15) continue;
        const theta = (A[q][q] - A[p][p]) / (2 * A[p][q]);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < n; k++) {
          const akp = A[k][p];
          const akq = A[k][q];
          A[k][p] = c * akp - s * akq;
          A[k][q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = A[p][k];
          const aqk = A[q][k];
          A[p][k] = c * apk - s * aqk;
          A[q][k] = s * apk + c * aqk;
        }
        for (let k = 0; k < n; k++) {
          const vkp = V[k][p];
          const vkq = V[k][q];
          V[k][p] = c * vkp - s * vkq;
          V[k][q] = s * vkp + c * vkq;
        }
      }
    }
  }
  return { vals: A.map((r, i) => r[i]), V };
}

function svd(A: number[][]) {
  const n = A[0].length;
  const AtA = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => A.reduce((s, row) => s + row[i] * row[j], 0)));
  const { vals, V } = jacobiEig(AtA);
  const order = vals.map((v, i) => [v, i] as const).sort((a, b) => b[0] - a[0]);
  return order.map(([lam, idx]) => {
    const sigma = Math.sqrt(Math.max(lam, 0));
    const v = V.map((row) => row[idx]);
    const u = A.map((row) => (sigma > 1e-9 ? row.reduce((s, a, j) => s + a * v[j], 0) / sigma : 0));
    return { sigma, u, v };
  });
}

const frob = (A: number[][], B?: number[][]) => Math.sqrt(A.reduce((s, row, i) => s + row.reduce((t, a, j) => t + (a - (B ? B[i][j] : 0)) ** 2, 0), 0));

function Pixels({ M, title }: { M: number[][]; title: string }) {
  const c = 6;
  return (
    <figure className="lr-fig">
      <svg className="viz" viewBox={`0 0 ${N * c} ${N * c}`} style={{ maxWidth: 220 }}>
        <rect width={N * c} height={N * c} fill="var(--panel2)" />
        {M.map((row, i) =>
          row.map((v, j) => <rect key={`${i}-${j}`} x={j * c} y={i * c} width={c} height={c} fill="var(--accent)" fillOpacity={Math.max(0, Math.min(1, v))} />),
        )}
      </svg>
      <figcaption className="viz-cap">{title}</figcaption>
    </figure>
  );
}

export default function LowRank() {
  const [img, setImg] = useState<Img>('smiley');
  const [k, setK] = useState(4);
  const [noise, setNoise] = useState(0);
  const [seed, setSeed] = useState(1);

  const clean = useMemo(() => makeImage(img, seed), [img, seed]);
  const A = useMemo(() => {
    const r = rng(seed + 99);
    return clean.map((row) => row.map((v) => v + gauss(r) * noise));
  }, [clean, noise, seed]);
  const comps = useMemo(() => svd(A), [A]);

  const Ak = useMemo(() => {
    const out = Array.from({ length: N }, () => new Array(N).fill(0));
    for (let t = 0; t < k; t++) {
      const { sigma, u, v } = comps[t];
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) out[i][j] += sigma * u[i] * v[j];
    }
    return out;
  }, [comps, k]);

  const total = comps.reduce((s, c) => s + c.sigma ** 2, 0) || 1;
  const kept = comps.slice(0, k).reduce((s, c) => s + c.sigma ** 2, 0);
  const relErr = frob(A, Ak) / (frob(A) || 1);
  const rank = comps.filter((c) => c.sigma > 1e-6 * (comps[0].sigma || 1)).length;
  const storage = (k * (2 * N + 1)) / (N * N);
  const errNoisy = frob(A, clean) / (frob(clean) || 1);
  const errRecon = frob(Ak, clean) / (frob(clean) || 1);

  const BW = 380;
  const BH = 120;
  const maxS = comps[0].sigma || 1;

  const set = (i: Img, kk: number, nz: number) => {
    setImg(i);
    setK(kk);
    setNoise(nz);
  };
  const scenarios = [
    { id: 'rank1', name: 'Stripes: rank 1 is exact', note: 'Every row of the stripes image is identical, so it is an outer product of one column and one row: **rank 1**. One singular value is non-zero and k = 1 reconstructs it perfectly with 65 numbers instead of 1,024.', apply: () => set('stripes', 1, 0) },
    { id: 'checker', name: 'Checkerboard needs rank 2', note: 'A 0/1 checkerboard is (1 + s·sᵀ)/2 for an alternating vector s: a constant layer plus a ±1 layer, so **two** singular values are non-zero. At k = 1 you only get the average grey; slide k to 2 and the error drops to 0.', apply: () => set('checker', 1, 0) },
    { id: 'smiley', name: 'A face at low rank', note: 'Natural-looking images have singular values that fall quickly. With a handful of components the face is recognisable and most of the **energy** (Σσ²) is captured; the remaining components add fine detail.', apply: () => set('smiley', 4, 0) },
    { id: 'noise', name: 'Pure noise: a flat spectrum', note: 'Random pixels have no structure, so the spectrum is flat after σ₁. The energy kept still looks high only because σ₁ is the **average brightness**; the relative error stays around 0.4 and the picture is mush. There is nothing to compress.', apply: () => set('noise', 4, 0) },
    { id: 'denoise', name: 'Denoise by truncation', note: 'The face plus heavy noise. Structure lives in the top singular values; noise spreads thinly over all 32. Keeping only the top few throws most of the noise away: compare **error vs clean** for the noisy input and for the rank-k reconstruction.', apply: () => set('smiley', 5, 0.35) },
    { id: 'lora', name: 'Think LoRA', note: 'Storage for rank k is k(m + n + 1). Here that is a modest saving, but for a 4,096 × 4,096 weight, rank 16 stores about **0.8%** of the numbers. LoRA bets that the fine-tuning *update* has this kind of fast-decaying spectrum.', apply: () => set('smiley', 8, 0) },
  ];

  return (
    <div className="pg">
      <div className="pg-main">
        <div className="pg-toolbar">
          <button className="btn small" onClick={() => setSeed((s) => s + 1)}>
            ↻ New noise
          </button>
        </div>
        <div className="metrics">
          <Metric label="rank of image" value={rank} />
          <Metric label="energy kept" value={`${fmt((100 * kept) / total, 4)}%`} tone={kept / total > 0.95 ? 'good' : undefined} />
          <Metric label="relative error" value={fmt(relErr)} tone={relErr < 0.05 ? 'good' : relErr > 0.4 ? 'bad' : undefined} />
          <Metric label="storage vs full" value={`${fmt(100 * storage, 3)}%`} />
          {noise > 0 && <Metric label="error vs clean: input → rank k" value={`${fmt(errNoisy, 2)} → ${fmt(errRecon, 2)}`} tone={errRecon < errNoisy ? 'good' : 'bad'} />}
        </div>
        <div className="lr-row">
          <Pixels M={A} title={noise > 0 ? 'Input (with noise)' : 'Input matrix'} />
          <Pixels M={Ak} title={`Rank-${k} approximation`} />
        </div>
        <svg className="viz" viewBox={`0 0 ${BW} ${BH}`}>
          <text x={6} y={12} fontSize="9" fill="var(--muted)">singular values σ₁ … σ₃₂ (highlighted = kept)</text>
          {comps.map((c, i) => {
            const w = (BW - 20) / N;
            const h = (c.sigma / maxS) * (BH - 30);
            return <rect key={i} x={10 + i * w} y={BH - 10 - h} width={w - 2} height={Math.max(h, 0.5)} fill={i < k ? 'var(--accent)' : 'var(--border)'} />;
          })}
        </svg>
      </div>
      <div className="pg-side">
        <Box title="Controls">
          <Select
            label="image"
            value={img}
            onChange={setImg}
            options={[
              { value: 'smiley', label: 'Smiley face' },
              { value: 'stripes', label: 'Vertical stripes' },
              { value: 'checker', label: 'Checkerboard' },
              { value: 'gradient', label: 'Diagonal gradient' },
              { value: 'cross', label: 'Plus sign' },
              { value: 'noise', label: 'Random noise' },
            ]}
          />
          <Slider label="rank k" value={k} min={1} max={N} onChange={setK} />
          <Slider label="added noise" value={noise} min={0} max={0.6} step={0.05} onChange={setNoise} />
        </Box>
        <Scenarios pg="svd" items={scenarios} />
      </div>
    </div>
  );
}
