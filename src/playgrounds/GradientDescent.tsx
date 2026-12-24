import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Check, LogSlider, Metric, Scenarios, Select, Slider, fmt, gauss, rng } from './ui';

type Mode = 'batch' | 'sgd' | 'mini';

interface Pt {
  x: number;
  y: number;
}

function makeData(seed: number, noise: number, scale: number, outlier: boolean): Pt[] {
  const r = rng(seed);
  const pts: Pt[] = [];
  for (let i = 0; i < 30; i++) {
    const x = r() * 4;
    pts.push({ x: x * scale, y: 1.5 * x + 1 + gauss(r) * noise });
  }
  if (outlier) pts.push({ x: 3.6 * scale, y: -6 });
  return pts;
}

function loss(pts: Pt[], w: number, b: number) {
  let s = 0;
  for (const p of pts) s += (w * p.x + b - p.y) ** 2;
  return s / pts.length;
}

function grads(pts: Pt[], w: number, b: number) {
  let gw = 0;
  let gb = 0;
  for (const p of pts) {
    const e = w * p.x + b - p.y;
    gw += 2 * e * p.x;
    gb += 2 * e;
  }
  return [gw / pts.length, gb / pts.length];
}

function closedForm(pts: Pt[]) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  let sxy = 0;
  let sxx = 0;
  for (const p of pts) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
  }
  const w = sxy / sxx;
  return { w, b: my - w * mx };
}

export default function GradientDescent() {
  const [lr, setLr] = useState(0.05);
  const [noise, setNoise] = useState(0.6);
  const [scaleX, setScaleX] = useState(false);
  const [outlier, setOutlier] = useState(false);
  const [mode, setMode] = useState<Mode>('batch');
  const [seed, setSeed] = useState(7);
  const [start, setStart] = useState({ w: -0.5, b: 4 });
  const [hist, setHist] = useState<{ w: number; b: number; l: number; s: number }[]>([]);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(8);

  const scale = scaleX ? 10 : 1;
  const pts = useMemo(() => makeData(seed, noise, scale, outlier), [seed, noise, scale, outlier]);
  const opt = useMemo(() => closedForm(pts), [pts]);
  const optLoss = loss(pts, opt.w, opt.b);

  const cur = hist.length ? hist[hist.length - 1] : { ...start, l: loss(pts, start.w, start.b), s: 0 };
  const diverged = !isFinite(cur.l) || cur.l > 1e8;
  const converged = !diverged && hist.length > 5 && Math.abs(cur.l - optLoss) < 1e-3 * Math.max(1, optLoss);

  const reset = (s = start) => {
    setHist([{ w: s.w, b: s.b, l: loss(pts, s.w, s.b), s: 0 }]);
  };

  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pts, start]);

  const stepRef = useRef<() => void>(() => {});
  stepRef.current = () => {
    setHist((h) => {
      const last = h[h.length - 1];
      if (!last || !isFinite(last.l) || last.l > 1e8) return h;
      let batch = pts;
      if (mode !== 'batch') {
        const size = mode === 'sgd' ? 1 : 8;
        batch = [];
        for (let i = 0; i < size; i++) batch.push(pts[Math.floor(Math.random() * pts.length)]);
      }
      const [gw, gb] = grads(batch, last.w, last.b);
      const w = last.w - lr * gw;
      const b = last.b - lr * gb;
      const next = [...h, { w, b, l: loss(pts, w, b), s: last.s + 1 }];
      return next.length > 400 ? next.slice(next.length - 400) : next;
    });
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => stepRef.current(), 1000 / speed);
    return () => clearInterval(id);
  }, [running, speed]);

  useEffect(() => {
    if (diverged || converged) setRunning(false);
  }, [diverged, converged]);

  // ---- views ----
  const W = 340;
  const H = 240;
  const xmax = 4.2 * scale;
  const ymin = -7;
  const ymax = 10;
  const sx = (x: number) => 30 + (x / xmax) * (W - 40);
  const sy = (y: number) => H - 20 - ((y - ymin) / (ymax - ymin)) * (H - 30);

  // loss surface
  const spanW = 2.5 / scale;
  const spanB = 4;
  const G = 34;
  const surf = useMemo(() => {
    const cells: { i: number; j: number; v: number }[] = [];
    let mn = Infinity;
    let mx = -Infinity;
    for (let i = 0; i < G; i++)
      for (let j = 0; j < G; j++) {
        const w = opt.w - spanW + (2 * spanW * (i + 0.5)) / G;
        const b = opt.b + spanB - (2 * spanB * (j + 0.5)) / G;
        const v = Math.log(loss(pts, w, b) + 1e-6);
        mn = Math.min(mn, v);
        mx = Math.max(mx, v);
        cells.push({ i, j, v });
      }
    return { cells, mn, mx };
  }, [pts, opt.w, opt.b, spanW]);
  const S = 240;
  const pw = (w: number) => ((w - (opt.w - spanW)) / (2 * spanW)) * S;
  const pb = (b: number) => ((opt.b + spanB - b) / (2 * spanB)) * S;
  const clampS = (v: number) => Math.max(-20, Math.min(S + 20, v));

  // loss curve
  const LW = 340;
  const LH = 120;
  const ls = hist.map((h) => Math.log10(Math.max(h.l, 1e-6)));
  const lmax = Math.max(...ls.filter(isFinite), 1);
  const lmin = Math.min(Math.log10(Math.max(optLoss, 1e-6)) - 0.2, ...ls.filter(isFinite));

  const scenarios = [
    { id: 'good', name: 'Healthy: learning rate 0.05', note: 'Loss falls quickly, then flattens. The path on the loss surface curves smoothly into the minimum.', apply: () => { setScaleX(false); setOutlier(false); setMode('batch'); setLr(0.05); setStart({ w: -0.5, b: 4 }); setRunning(true); } },
    { id: 'tiny', name: 'Learning rate too small (0.002)', note: 'Every step is correct but tiny. After hundreds of steps the line is still far off: wasted compute. Watch how slowly the loss curve falls.', apply: () => { setScaleX(false); setOutlier(false); setMode('batch'); setLr(0.002); setStart({ w: -0.5, b: 4 }); setRunning(true); } },
    { id: 'zigzag', name: 'Slightly too high (0.14): zig-zag', note: 'Each step overshoots across the valley, so the path zig-zags. It still converges because each overshoot is smaller than the last.', apply: () => { setScaleX(false); setOutlier(false); setMode('batch'); setLr(0.14); setStart({ w: -0.5, b: 4 }); setRunning(true); } },
    { id: 'diverge', name: 'Far too high (0.2): divergence', note: 'Each overshoot is **bigger** than the previous one, so the error grows geometrically until it is infinite. This is the "loss became NaN" you will meet in real training.', apply: () => { setScaleX(false); setOutlier(false); setMode('batch'); setLr(0.2); setStart({ w: -0.5, b: 4 }); setRunning(true); } },
    { id: 'unscaled', name: 'Unscaled feature (x × 10)', note: 'With x ranging 0–40, the loss surface becomes a long, thin valley. At η = 0.003 the steep w-direction already **diverges**. Lower η to ~0.0015: now it is stable, but b barely moves, because the same step size is far too small for the flat direction. **This is why we standardise features.**', apply: () => { setScaleX(true); setOutlier(false); setMode('batch'); setLr(0.003); setStart({ w: -0.05, b: 4 }); setRunning(true); } },
    { id: 'sgd', name: 'Stochastic GD (batch of 1)', note: 'Each step uses one random point, so the path is noisy and the loss jitters, but it heads in the right direction at a fraction of the cost per step. Mini-batches (8) are the usual compromise.', apply: () => { setScaleX(false); setOutlier(false); setMode('sgd'); setLr(0.03); setStart({ w: -0.5, b: 4 }); setRunning(true); } },
    { id: 'outlier', name: 'One outlier drags the line', note: 'A single bad point at (3.6, −6) pulls the MSE line down noticeably, because squared error makes far points dominate. Robust losses (MAE, Huber) reduce this.', apply: () => { setScaleX(false); setOutlier(true); setMode('batch'); setLr(0.05); setStart({ w: -0.5, b: 4 }); setRunning(true); } },
  ];

  return (
    <div className="pg">
      <div className="pg-main">
        <div className="pg-toolbar">
          <button className="btn small primary" onClick={() => setRunning(!running)} disabled={diverged}>
            {running ? '❚❚ Pause' : '▶ Run'}
          </button>
          <button className="btn small" onClick={() => stepRef.current()} disabled={diverged}>
            Step
          </button>
          <button className="btn small" onClick={() => { setRunning(false); reset(); }}>
            ↺ Reset
          </button>
          <button className="btn small ghost" onClick={() => setSeed((s) => s + 1)}>
            New data
          </button>
          <span className="muted" style={{ fontSize: '0.8rem' }}>
            Tip: click the loss surface to choose a starting point.
          </span>
        </div>
        <div className="metrics">
          <Metric label="step" value={cur.s} />
          <Metric label="w (slope)" value={fmt(cur.w)} />
          <Metric label="b (intercept)" value={fmt(cur.b)} />
          <Metric label="MSE loss" value={fmt(cur.l)} tone={diverged ? 'bad' : converged ? 'good' : undefined} />
          <Metric label="best possible" value={fmt(optLoss)} />
          <Metric label="status" value={diverged ? 'diverged' : converged ? 'converged' : running ? 'training' : 'paused'} tone={diverged ? 'bad' : converged ? 'good' : undefined} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', gap: 12 }}>
          <div>
            <svg className="viz" viewBox={`0 0 ${W} ${H}`}>
              <line x1={30} y1={sy(0)} x2={W - 10} y2={sy(0)} stroke="var(--border)" />
              <line x1={30} y1={10} x2={30} y2={H - 20} stroke="var(--border)" />
              <text x={W - 12} y={sy(0) - 4} fontSize="9" textAnchor="end" fill="var(--muted)">x</text>
              {pts.map((p, i) => (
                <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={3.5} fill="var(--accent)" opacity={0.75} />
              ))}
              <line x1={sx(0)} y1={sy(opt.b)} x2={sx(xmax)} y2={sy(opt.w * xmax + opt.b)} stroke="var(--good)" strokeDasharray="4 4" opacity={0.7} />
              {isFinite(cur.w) && isFinite(cur.b) && <line x1={sx(0)} y1={sy(cur.b)} x2={sx(xmax)} y2={sy(cur.w * xmax + cur.b)} stroke="var(--accent2)" strokeWidth={2.5} />}
            </svg>
            <div className="viz-cap">Data, current line (pink) and the best possible line (dashed green).</div>
          </div>
          <div>
            <svg
              className="viz"
              viewBox={`0 0 ${S} ${S}`}
              style={{ cursor: 'crosshair' }}
              onClick={(e) => {
                const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
                const fx = (e.clientX - r.left) / r.width;
                const fy = (e.clientY - r.top) / r.height;
                setRunning(false);
                setStart({ w: opt.w - spanW + fx * 2 * spanW, b: opt.b + spanB - fy * 2 * spanB });
              }}
            >
              {surf.cells.map((c) => {
                const t = (c.v - surf.mn) / (surf.mx - surf.mn || 1);
                return <rect key={`${c.i}-${c.j}`} x={(c.i * S) / G} y={(c.j * S) / G} width={S / G + 0.5} height={S / G + 0.5} fill={`hsl(${265 - t * 230}, 70%, ${30 + t * 35}%)`} />;
              })}
              <polyline points={hist.filter((h) => isFinite(h.w) && isFinite(h.b)).map((h) => `${clampS(pw(h.w))},${clampS(pb(h.b))}`).join(' ')} fill="none" stroke="#fff" strokeWidth={1.5} />
              {isFinite(cur.w) && <circle cx={clampS(pw(cur.w))} cy={clampS(pb(cur.b))} r={4} fill="#fff" stroke="#000" />}
              <circle cx={pw(opt.w)} cy={pb(opt.b)} r={3} fill="none" stroke="#fff" strokeDasharray="2 2" />
              <text x={4} y={S - 4} fontSize="9" fill="#fff">w →</text>
              <text x={4} y={11} fontSize="9" fill="#fff">b ↑</text>
            </svg>
            <div className="viz-cap">Loss surface over (w, b): dark = low loss. White = the path taken.</div>
          </div>
        </div>
        <svg className="viz" viewBox={`0 0 ${LW} ${LH}`}>
          <text x={6} y={12} fontSize="9" fill="var(--muted)">log₁₀ loss per step</text>
          {ls.length > 1 && (
            <polyline
              fill="none"
              stroke="var(--accent)"
              strokeWidth={1.8}
              points={ls
                .map((v, i) => {
                  const vv = isFinite(v) ? v : lmax;
                  return `${10 + (i / Math.max(ls.length - 1, 1)) * (LW - 20)},${LH - 10 - ((Math.min(vv, lmax) - lmin) / (lmax - lmin || 1)) * (LH - 25)}`;
                })
                .join(' ')}
            />
          )}
        </svg>
      </div>
      <div className="pg-side">
        <Box title="Controls">
          <LogSlider label="learning rate η" value={lr} min={0.0005} max={0.5} onChange={setLr} />
          <Slider label="steps per second" value={speed} min={1} max={60} onChange={setSpeed} />
          <Slider label="label noise" value={noise} min={0} max={2} step={0.1} onChange={setNoise} />
          <Select label="gradient from" value={mode} onChange={setMode} options={[{ value: 'batch', label: 'all 30 points (batch)' }, { value: 'mini', label: 'mini-batch of 8' }, { value: 'sgd', label: '1 random point (SGD)' }]} />
          <Check label="unscaled feature (x × 10)" checked={scaleX} onChange={setScaleX} />
          <Check label="add an outlier" checked={outlier} onChange={setOutlier} />
        </Box>
        <Scenarios pg="gradient-descent" items={scenarios} />
      </div>
    </div>
  );
}
