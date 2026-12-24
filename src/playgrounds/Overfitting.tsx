import { useMemo, useState } from 'react';
import { Box, LogSlider, Metric, Scenarios, Slider, fmt, gauss, rng } from './ui';

const truth = (x: number) => Math.sin(Math.PI * x);

function sample(seed: number, n: number, noise: number) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = r() * 2 - 1;
    return { x, y: truth(x) + gauss(r) * noise };
  });
}

/** Solve A·x = b with Gaussian elimination and partial pivoting. */
function solve(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c] || 1e-12;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / d;
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((row, i) => row[n] / (M[i][i] || 1e-12));
}

/** Ridge-regularised polynomial least squares on x ∈ [−1, 1] (bias term not penalised). */
function fit(pts: { x: number; y: number }[], deg: number, lambda: number) {
  const d = deg + 1;
  const A = Array.from({ length: d }, () => new Array(d).fill(0));
  const b = new Array(d).fill(0);
  for (const p of pts) {
    const f = Array.from({ length: d }, (_, k) => p.x ** k);
    for (let i = 0; i < d; i++) {
      b[i] += f[i] * p.y;
      for (let j = 0; j < d; j++) A[i][j] += f[i] * f[j];
    }
  }
  for (let i = 0; i < d; i++) A[i][i] += (i === 0 ? 0 : lambda * pts.length) + 1e-10;
  return solve(A, b);
}

const evalPoly = (c: number[], x: number) => c.reduce((s, ck, k) => s + ck * x ** k, 0);
const mse = (c: number[], pts: { x: number; y: number }[]) => pts.reduce((s, p) => s + (evalPoly(c, p.x) - p.y) ** 2, 0) / pts.length;

export default function Overfitting() {
  const [deg, setDeg] = useState(3);
  const [n, setN] = useState(12);
  const [noise, setNoise] = useState(0.25);
  const [lambda, setLambda] = useState(0);
  const [seed, setSeed] = useState(3);

  const train = useMemo(() => sample(seed, n, noise), [seed, n, noise]);
  const test = useMemo(() => sample(seed + 1000, 300, noise), [seed, noise]);
  const coef = useMemo(() => fit(train, deg, lambda), [train, deg, lambda]);
  const trainErr = mse(coef, train);
  const testErr = mse(coef, test);

  const curve = useMemo(
    () =>
      Array.from({ length: 16 }, (_, d) => {
        const c = fit(train, d, lambda);
        return { d, tr: mse(c, train), te: mse(c, test) };
      }),
    [train, test, lambda],
  );

  const W = 380;
  const H = 250;
  const sx = (x: number) => 20 + ((x + 1) / 2) * (W - 30);
  const sy = (y: number) => H / 2 - (Math.max(-2.6, Math.min(2.6, y)) / 2.6) * (H / 2 - 10);
  const line = (f: (x: number) => number) =>
    Array.from({ length: 241 }, (_, i) => {
      const x = -1 + (2 * i) / 240;
      return `${sx(x)},${sy(f(x))}`;
    }).join(' ');

  const CW = 380;
  const CH = 150;
  const lg = (v: number) => Math.log10(Math.max(v, 1e-4));
  const cy = (v: number) => CH - 18 - ((Math.min(lg(v), 1.5) + 4) / 5.5) * (CH - 30);
  const cx = (d: number) => 30 + (d / 15) * (CW - 45);
  const gap = testErr / Math.max(trainErr, 1e-9);
  const diag = trainErr > 0.15 && testErr > 0.15 ? 'underfitting (high bias)' : gap > 3 && testErr > 0.1 ? 'overfitting (high variance)' : 'good fit';

  const scenarios = [
    { id: 'under', name: 'Underfit: degree 1 (a line)', note: 'A straight line cannot bend to follow the sine wave. Train **and** test error are both high: a **bias** problem. More data will not help; more capacity will.', apply: () => { setDeg(1); setN(12); setLambda(0); setNoise(0.25); } },
    { id: 'good', name: 'Good fit: degree 3', note: 'Low train error **and** low test error, with a small gap. The curve follows the true function, not the noise.', apply: () => { setDeg(3); setN(12); setLambda(0); setNoise(0.25); } },
    { id: 'over', name: 'Overfit: degree 11 on 12 points', note: 'With almost as many parameters as points, the polynomial threads through every training point, noise included. Train error ≈ 0, test error explodes, and the curve swings wildly between points. **High variance.**', apply: () => { setDeg(11); setN(12); setLambda(0); setNoise(0.25); } },
    { id: 'data', name: 'Fix it with more data (100 points)', note: 'Same degree-11 model, but now 100 points pin the curve down. The gap closes. **More data is the most reliable cure for variance.**', apply: () => { setDeg(11); setN(100); setLambda(0); setNoise(0.25); } },
    { id: 'ridge', name: 'Fix it with L2 regularisation', note: 'Keep degree 11 and 12 points, but add λ = 0.001. The penalty on large coefficients smooths the curve and test error drops back down. Try sliding λ up to 1 to see it **underfit** again.', apply: () => { setDeg(11); setN(12); setLambda(0.001); setNoise(0.25); } },
    { id: 'noise0', name: 'No noise: overfitting disappears', note: 'With noise = 0 there is nothing spurious to memorise, so even high-degree fits stay close to the truth. Overfitting is fitting the **noise**.', apply: () => { setDeg(11); setN(12); setLambda(0); setNoise(0); } },
    { id: 'ucurve', name: 'Read the U-curve', note: 'The lower chart fits every degree 0–15 on the same data. Train error (purple) only ever goes down; test error (pink) falls then rises. The best model sits at the bottom of the pink U.', apply: () => { setDeg(4); setN(15); setLambda(0); setNoise(0.3); } },
  ];

  return (
    <div className="pg">
      <div className="pg-main">
        <div className="pg-toolbar">
          <button className="btn small" onClick={() => setSeed((s) => s + 1)}>
            ↻ Resample data
          </button>
        </div>
        <div className="metrics">
          <Metric label="train MSE" value={fmt(trainErr)} />
          <Metric label="test MSE" value={fmt(testErr)} tone={testErr > 0.3 ? 'bad' : testErr < 0.12 ? 'good' : undefined} />
          <Metric label="parameters" value={deg + 1} />
          <Metric label="diagnosis" value={diag.split(' (')[0]} tone={diag === 'good fit' ? 'good' : 'bad'} />
        </div>
        <svg className="viz" viewBox={`0 0 ${W} ${H}`}>
          <line x1={20} x2={W - 10} y1={H / 2} y2={H / 2} stroke="var(--border)" />
          {test.slice(0, 120).map((p, i) => (
            <circle key={`t${i}`} cx={sx(p.x)} cy={sy(p.y)} r={2} fill="var(--muted)" opacity={0.3} />
          ))}
          <polyline points={line(truth)} fill="none" stroke="var(--good)" strokeDasharray="4 4" />
          <polyline points={line((x) => evalPoly(coef, x))} fill="none" stroke="var(--accent2)" strokeWidth={2.5} />
          {train.map((p, i) => (
            <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={4} fill="var(--accent)" stroke="#fff" strokeWidth={1} />
          ))}
        </svg>
        <div className="viz-cap">Purple = training points, grey = test points, dashed green = true function, pink = your fitted polynomial.</div>
        <svg className="viz" viewBox={`0 0 ${CW} ${CH}`}>
          <text x={6} y={12} fontSize="9" fill="var(--muted)">error (log scale) vs polynomial degree</text>
          <polyline points={curve.map((c) => `${cx(c.d)},${cy(c.tr)}`).join(' ')} fill="none" stroke="var(--accent)" strokeWidth={2} />
          <polyline points={curve.map((c) => `${cx(c.d)},${cy(c.te)}`).join(' ')} fill="none" stroke="var(--accent2)" strokeWidth={2} />
          <line x1={cx(deg)} x2={cx(deg)} y1={14} y2={CH - 16} stroke="var(--text)" strokeDasharray="3 3" />
          {[0, 5, 10, 15].map((d) => (
            <text key={d} x={cx(d)} y={CH - 4} fontSize="9" textAnchor="middle" fill="var(--muted)">
              {d}
            </text>
          ))}
          <text x={CW - 10} y={24} fontSize="9" textAnchor="end" fill="var(--accent)">train</text>
          <text x={CW - 10} y={36} fontSize="9" textAnchor="end" fill="var(--accent2)">test</text>
        </svg>
      </div>
      <div className="pg-side">
        <Box title="Controls">
          <Slider label="polynomial degree" value={deg} min={0} max={15} onChange={setDeg} />
          <Slider label="training points" value={n} min={4} max={100} onChange={setN} />
          <Slider label="noise" value={noise} min={0} max={0.8} step={0.05} onChange={setNoise} />
          <LogSlider label="L2 strength λ" value={lambda} min={1e-6} max={1} allowZero onChange={setLambda} />
        </Box>
        <Scenarios pg="overfitting" items={scenarios} />
      </div>
    </div>
  );
}
