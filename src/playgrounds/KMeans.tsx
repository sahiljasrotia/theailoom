import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Check, Metric, PALETTE, Scenarios, Select, Slider, fmt, gauss, rng } from './ui';

type Dataset = 'blobs' | 'uneven' | 'rings' | 'moons' | 'stretched';
type Init = 'random' | 'kpp' | 'bad';
interface P {
  x: number;
  y: number;
}

function makeData(kind: Dataset, seed: number): P[] {
  const r = rng(seed);
  const pts: P[] = [];
  if (kind === 'blobs') {
    const cs = [[-0.55, -0.5], [0.5, -0.45], [0.0, 0.55], [0.6, 0.55]];
    for (const [cx, cy] of cs) for (let i = 0; i < 60; i++) pts.push({ x: cx + gauss(r) * 0.13, y: cy + gauss(r) * 0.13 });
  } else if (kind === 'uneven') {
    for (let i = 0; i < 200; i++) pts.push({ x: -0.35 + gauss(r) * 0.3, y: gauss(r) * 0.3 });
    for (let i = 0; i < 25; i++) pts.push({ x: 0.65 + gauss(r) * 0.06, y: 0.5 + gauss(r) * 0.06 });
    for (let i = 0; i < 25; i++) pts.push({ x: 0.65 + gauss(r) * 0.06, y: -0.5 + gauss(r) * 0.06 });
  } else if (kind === 'rings') {
    for (let i = 0; i < 120; i++) {
      const a = r() * Math.PI * 2;
      pts.push({ x: Math.cos(a) * 0.25 + gauss(r) * 0.04, y: Math.sin(a) * 0.25 + gauss(r) * 0.04 });
    }
    for (let i = 0; i < 180; i++) {
      const a = r() * Math.PI * 2;
      pts.push({ x: Math.cos(a) * 0.75 + gauss(r) * 0.04, y: Math.sin(a) * 0.75 + gauss(r) * 0.04 });
    }
  } else if (kind === 'moons') {
    for (let i = 0; i < 150; i++) {
      const a = r() * Math.PI;
      pts.push({ x: Math.cos(a) * 0.55 - 0.25 + gauss(r) * 0.05, y: Math.sin(a) * 0.55 - 0.15 + gauss(r) * 0.05 });
      const b = r() * Math.PI;
      pts.push({ x: 0.25 - Math.cos(b) * 0.55 + gauss(r) * 0.05, y: 0.15 - Math.sin(b) * 0.55 + gauss(r) * 0.05 });
    }
  } else {
    // two clusters separated vertically, but x has a huge spread (unscaled feature)
    for (let i = 0; i < 120; i++) pts.push({ x: gauss(r) * 0.55, y: 0.35 + gauss(r) * 0.06 });
    for (let i = 0; i < 120; i++) pts.push({ x: gauss(r) * 0.55, y: -0.35 + gauss(r) * 0.06 });
  }
  return pts.map((p) => ({ x: Math.max(-1, Math.min(1, p.x)), y: Math.max(-1, Math.min(1, p.y)) }));
}

const d2 = (a: P, b: P) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

function initCentroids(pts: P[], k: number, how: Init, r: () => number): P[] {
  if (how === 'bad') return Array.from({ length: k }, (_, i) => ({ x: -0.9 + i * 0.05, y: -0.9 + (i % 2) * 0.05 }));
  if (how === 'random') return Array.from({ length: k }, () => ({ ...pts[Math.floor(r() * pts.length)] }));
  const cs: P[] = [{ ...pts[Math.floor(r() * pts.length)] }];
  while (cs.length < k) {
    const ds = pts.map((p) => Math.min(...cs.map((c) => d2(p, c))));
    const tot = ds.reduce((a, b) => a + b, 0);
    let t = r() * tot;
    let idx = 0;
    while (idx < ds.length - 1 && t > ds[idx]) t -= ds[idx++];
    cs.push({ ...pts[idx] });
  }
  return cs;
}

function assign(pts: P[], cs: P[]) {
  return pts.map((p) => {
    let best = 0;
    for (let j = 1; j < cs.length; j++) if (d2(p, cs[j]) < d2(p, cs[best])) best = j;
    return best;
  });
}

function inertia(pts: P[], cs: P[], lab: number[]) {
  return pts.reduce((s, p, i) => s + d2(p, cs[lab[i]]), 0);
}

function runFull(pts: P[], k: number, seed: number) {
  const r = rng(seed);
  let cs = initCentroids(pts, k, 'kpp', r);
  let lab = assign(pts, cs);
  for (let it = 0; it < 50; it++) {
    cs = cs.map((c, j) => {
      const m = pts.filter((_, i) => lab[i] === j);
      return m.length ? { x: m.reduce((s, p) => s + p.x, 0) / m.length, y: m.reduce((s, p) => s + p.y, 0) / m.length } : c;
    });
    const nl = assign(pts, cs);
    if (nl.every((v, i) => v === lab[i])) break;
    lab = nl;
  }
  return inertia(pts, cs, lab);
}

export default function KMeans() {
  const [dataset, setDataset] = useState<Dataset>('blobs');
  const [k, setK] = useState(4);
  const [init, setInit] = useState<Init>('kpp');
  const [seed, setSeed] = useState(1);
  const [scaled, setScaled] = useState(false);
  const raw = useMemo(() => makeData(dataset, 11), [dataset]);
  const pts = useMemo(() => {
    if (!scaled) return raw;
    const sd = (f: (p: P) => number) => {
      const m = raw.reduce((s, p) => s + f(p), 0) / raw.length;
      return Math.sqrt(raw.reduce((s, p) => s + (f(p) - m) ** 2, 0) / raw.length);
    };
    const sx = sd((p) => p.x);
    const sy = sd((p) => p.y);
    return raw.map((p) => ({ x: Math.max(-1, Math.min(1, (p.x / sx) * 0.3)), y: Math.max(-1, Math.min(1, (p.y / sy) * 0.3)) }));
  }, [raw, scaled]);

  const [cs, setCs] = useState<P[]>([]);
  const [trail, setTrail] = useState<P[][]>([]);
  const [lab, setLab] = useState<number[] | null>(null);
  const [phase, setPhase] = useState<'assign' | 'update'>('assign');
  const [iter, setIter] = useState(0);
  const [done, setDone] = useState(false);
  const [running, setRunning] = useState(false);

  const restart = (s = seed) => {
    const c = initCentroids(pts, k, init, rng(s * 97 + k));
    setCs(c);
    setTrail([c]);
    setLab(null);
    setPhase('assign');
    setIter(0);
    setDone(false);
  };

  useEffect(() => {
    restart();
    setRunning(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pts, k, init, seed]);

  const step = () => {
    if (done || !cs.length) return;
    if (phase === 'assign') {
      const nl = assign(pts, cs);
      if (lab && nl.every((v, i) => v === lab[i])) {
        setDone(true);
        setRunning(false);
        return;
      }
      setLab(nl);
      setPhase('update');
    } else if (lab) {
      const nc = cs.map((c, j) => {
        const m = pts.filter((_, i) => lab[i] === j);
        return m.length ? { x: m.reduce((s, p) => s + p.x, 0) / m.length, y: m.reduce((s, p) => s + p.y, 0) / m.length } : c;
      });
      setCs(nc);
      setTrail((t) => [...t, nc]);
      setPhase('assign');
      setIter((i) => i + 1);
    }
  };
  const stepRef = useRef(step);
  stepRef.current = step;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => stepRef.current(), 450);
    return () => clearInterval(id);
  }, [running]);

  const [elbow, setElbow] = useState<number[] | null>(null);
  useEffect(() => setElbow(null), [pts]);

  const S = 340;
  const tx = (v: number) => ((v + 1.05) / 2.1) * S;
  const ty = (v: number) => S - ((v + 1.05) / 2.1) * S;
  const curInertia = lab ? inertia(pts, cs, lab) : NaN;

  const scenarios = [
    { id: 'blobs', name: 'Four clean blobs, k = 4', note: 'Press Step repeatedly. Each **assign** step colours points by the nearest centroid; each **update** step moves centroids to the mean of their points. It converges in a few iterations.', apply: () => { setDataset('blobs'); setScaled(false); setInit('kpp'); setK(4); setSeed((s) => s + 1); } },
    { id: 'bad', name: 'Terrible initialisation', note: 'All centroids start crammed in one corner. k-means still converges, but often to a **local minimum** with a higher inertia than the clean solution. That is why libraries use k-means++ and several restarts (n_init).', apply: () => { setDataset('blobs'); setScaled(false); setInit('bad'); setK(4); } },
    { id: 'wrongk', name: 'Wrong k (k = 2 on four blobs)', note: 'k-means always returns exactly k clusters, even when that is wrong. Click **Compute elbow** and look for the bend at k = 4.', apply: () => { setDataset('blobs'); setScaled(false); setInit('kpp'); setK(2); } },
    { id: 'rings', name: 'Concentric rings', note: 'The true groups are an inner and outer ring, but k-means cuts the plane into straight-edged regions around centres, so it slices both rings in half. Use **DBSCAN** or spectral clustering for shapes like this.', apply: () => { setDataset('rings'); setScaled(false); setInit('kpp'); setK(2); } },
    { id: 'moons', name: 'Two interleaved moons', note: 'Non-convex shapes again defeat centroid-based clustering: each "cluster" grabs parts of both moons.', apply: () => { setDataset('moons'); setScaled(false); setInit('kpp'); setK(2); } },
    { id: 'uneven', name: 'One big cluster, two tiny ones', note: 'k-means prefers clusters of similar spread, so it splits the large cluster and merges or misplaces the small ones. Gaussian mixture models handle different sizes better.', apply: () => { setDataset('uneven'); setScaled(false); setInit('kpp'); setK(3); } },
    { id: 'scale', name: 'Unscaled feature dominates', note: 'The real groups differ in y, but x has a much bigger spread, so distances are dominated by x and k-means splits left vs right. Tick **standardise features** and run again: now it finds the top and bottom groups.', apply: () => { setDataset('stretched'); setScaled(false); setInit('kpp'); setK(2); } },
  ];

  return (
    <div className="pg">
      <div className="pg-main">
        <div className="pg-toolbar">
          <button className="btn small primary" onClick={() => setRunning(!running)} disabled={done}>
            {running ? '❚❚ Pause' : '▶ Run'}
          </button>
          <button className="btn small" onClick={step} disabled={done}>
            Step ({phase})
          </button>
          <button className="btn small" onClick={() => setSeed((s) => s + 1)}>
            ↻ New initialisation
          </button>
          <button className="btn small ghost" onClick={() => setElbow(Array.from({ length: 8 }, (_, i) => Math.min(...[1, 2, 3, 4, 5].map((s) => runFull(pts, i + 1, s)))))}>
            Compute elbow
          </button>
        </div>
        <div className="metrics">
          <Metric label="iteration" value={iter} />
          <Metric label="inertia" value={isNaN(curInertia) ? '—' : fmt(curInertia)} />
          <Metric label="status" value={done ? 'converged' : running ? 'running' : 'paused'} tone={done ? 'good' : undefined} />
        </div>
        <svg className="viz" viewBox={`0 0 ${S} ${S}`}>
          {pts.map((p, i) => (
            <circle key={i} cx={tx(p.x)} cy={ty(p.y)} r={3} fill={lab ? PALETTE[lab[i] % PALETTE.length] : 'var(--muted)'} opacity={0.75} />
          ))}
          {cs.map((_, j) => (
            <polyline key={`t${j}`} points={trail.map((t) => `${tx(t[j].x)},${ty(t[j].y)}`).join(' ')} fill="none" stroke={PALETTE[j % PALETTE.length]} strokeDasharray="3 2" />
          ))}
          {cs.map((c, j) => (
            <g key={j} transform={`translate(${tx(c.x)},${ty(c.y)})`}>
              <circle r={9} fill="var(--panel)" stroke={PALETTE[j % PALETTE.length]} strokeWidth={3} />
              <text y={4} fontSize="10" textAnchor="middle" fontWeight={700} fill="var(--text)">
                {j + 1}
              </text>
            </g>
          ))}
        </svg>
        <div className="viz-cap">Points coloured by assigned cluster; numbered circles are centroids, dashed lines their paths.</div>
        {elbow && (
          <svg className="viz" viewBox="0 0 340 120">
            <text x={6} y={12} fontSize="9" fill="var(--muted)">elbow: best inertia for k = 1…8</text>
            <polyline fill="none" stroke="var(--accent)" strokeWidth={2} points={elbow.map((v, i) => `${30 + i * 40},${110 - (v / elbow[0]) * 90}`).join(' ')} />
            {elbow.map((v, i) => (
              <g key={i}>
                <circle cx={30 + i * 40} cy={110 - (v / elbow[0]) * 90} r={3.5} fill={i + 1 === k ? 'var(--accent2)' : 'var(--accent)'} />
                <text x={30 + i * 40} y={118} fontSize="8" textAnchor="middle" fill="var(--muted)">
                  {i + 1}
                </text>
              </g>
            ))}
          </svg>
        )}
      </div>
      <div className="pg-side">
        <Box title="Controls">
          <Select label="dataset" value={dataset} onChange={setDataset} options={[{ value: 'blobs', label: 'four blobs' }, { value: 'uneven', label: 'uneven sizes' }, { value: 'rings', label: 'concentric rings' }, { value: 'moons', label: 'two moons' }, { value: 'stretched', label: 'unscaled feature' }]} />
          <Slider label="k (clusters)" value={k} min={1} max={8} onChange={setK} />
          <Select label="initialisation" value={init} onChange={setInit} options={[{ value: 'kpp', label: 'k-means++' }, { value: 'random', label: 'random points' }, { value: 'bad', label: 'all in one corner' }]} />
          <Check label="standardise features" checked={scaled} onChange={setScaled} />
        </Box>
        <Scenarios pg="kmeans" items={scenarios} />
      </div>
    </div>
  );
}
