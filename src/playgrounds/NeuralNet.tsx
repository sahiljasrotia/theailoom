import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Check, LogSlider, Metric, Scenarios, Select, Slider, fmt, gauss, rng } from './ui';

type DS = 'linear' | 'circle' | 'xor' | 'spiral';
type Act = 'tanh' | 'relu' | 'sigmoid' | 'linear';
interface Pt {
  x: number;
  y: number;
  c: 0 | 1;
}

function makeData(kind: DS, seed: number, n = 240): Pt[] {
  const r = rng(seed);
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    if (kind === 'spiral') {
      const c = (i % 2) as 0 | 1;
      const t = (Math.floor(i / 2) / (n / 2)) * 3.2;
      const a = t * 1.9 + c * Math.PI;
      const rad = 0.08 + t * 0.27;
      out.push({ x: rad * Math.cos(a) + gauss(r) * 0.03, y: rad * Math.sin(a) + gauss(r) * 0.03, c });
      continue;
    }
    const x = r() * 2 - 1;
    const y = r() * 2 - 1;
    let c: 0 | 1;
    if (kind === 'linear') c = x + 0.6 * y + gauss(r) * 0.15 > 0.1 ? 1 : 0;
    else if (kind === 'circle') c = Math.sqrt(x * x + y * y) + gauss(r) * 0.05 < 0.55 ? 1 : 0;
    else c = x * y + gauss(r) * 0.03 > 0 ? 1 : 0;
    out.push({ x, y, c });
  }
  return out;
}

const act = {
  tanh: { f: Math.tanh, d: (_z: number, a: number) => 1 - a * a },
  relu: { f: (z: number) => (z > 0 ? z : 0), d: (z: number) => (z > 0 ? 1 : 0) },
  sigmoid: { f: (z: number) => 1 / (1 + Math.exp(-z)), d: (_z: number, a: number) => a * (1 - a) },
  linear: { f: (z: number) => z, d: () => 1 },
};
const sig = (z: number) => 1 / (1 + Math.exp(-z));

interface Net {
  W: number[][][]; // W[l][out][in]
  b: number[][];
  mW: number[][][];
  vW: number[][][];
  mb: number[][];
  vb: number[][];
  t: number;
}

function initNet(sizes: number[], a: Act, seed: number): Net {
  const r = rng(seed);
  const W: number[][][] = [];
  const b: number[][] = [];
  for (let l = 0; l < sizes.length - 1; l++) {
    const fanIn = sizes[l];
    const std = a === 'relu' ? Math.sqrt(2 / fanIn) : Math.sqrt(1 / fanIn);
    W.push(Array.from({ length: sizes[l + 1] }, () => Array.from({ length: fanIn }, () => gauss(r) * std)));
    b.push(new Array(sizes[l + 1]).fill(a === 'relu' ? 0.01 : 0));
  }
  const z3 = () => W.map((m) => m.map((row) => row.map(() => 0)));
  const z2 = () => b.map((v) => v.map(() => 0));
  return { W, b, mW: z3(), vW: z3(), mb: z2(), vb: z2(), t: 0 };
}

function features(p: { x: number; y: number }, extra: boolean) {
  return extra ? [p.x, p.y, p.x * p.x, p.y * p.y, p.x * p.y] : [p.x, p.y];
}

function forward(net: Net, x: number[], a: Act) {
  const zs: number[][] = [];
  const as: number[][] = [x];
  let h = x;
  for (let l = 0; l < net.W.length; l++) {
    const z = net.W[l].map((row, j) => row.reduce((s, w, i) => s + w * h[i], net.b[l][j]));
    zs.push(z);
    h = l === net.W.length - 1 ? z.map(sig) : z.map(act[a].f);
    as.push(h);
  }
  return { zs, as };
}

function trainStep(net: Net, data: Pt[], a: Act, lr: number, extra: boolean, l2: number) {
  const L = net.W.length;
  const gW = net.W.map((m) => m.map((row) => row.map(() => 0)));
  const gb = net.b.map((v) => v.map(() => 0));
  let loss = 0;
  for (const p of data) {
    const { zs, as } = forward(net, features(p, extra), a);
    const out = as[L][0];
    loss += -(p.c * Math.log(out + 1e-9) + (1 - p.c) * Math.log(1 - out + 1e-9));
    let delta = [out - p.c]; // dL/dz for sigmoid + BCE
    for (let l = L - 1; l >= 0; l--) {
      const prev = as[l];
      for (let j = 0; j < delta.length; j++) {
        gb[l][j] += delta[j];
        for (let i = 0; i < prev.length; i++) gW[l][j][i] += delta[j] * prev[i];
      }
      if (l > 0) {
        delta = prev.map((ai, i) => {
          let s = 0;
          for (let j = 0; j < delta.length; j++) s += net.W[l][j][i] * delta[j];
          return s * act[a].d(zs[l - 1][i], ai);
        });
      }
    }
  }
  const n = data.length;
  net.t++;
  const b1 = 0.9;
  const b2 = 0.999;
  const c1 = 1 - b1 ** net.t;
  const c2 = 1 - b2 ** net.t;
  let gnorm = 0;
  for (let l = 0; l < L; l++) {
    for (let j = 0; j < net.W[l].length; j++) {
      for (let i = 0; i < net.W[l][j].length; i++) {
        const g = gW[l][j][i] / n + l2 * net.W[l][j][i];
        gnorm += g * g;
        net.mW[l][j][i] = b1 * net.mW[l][j][i] + (1 - b1) * g;
        net.vW[l][j][i] = b2 * net.vW[l][j][i] + (1 - b2) * g * g;
        net.W[l][j][i] -= (lr * (net.mW[l][j][i] / c1)) / (Math.sqrt(net.vW[l][j][i] / c2) + 1e-8);
      }
      const g = gb[l][j] / n;
      net.mb[l][j] = b1 * net.mb[l][j] + (1 - b1) * g;
      net.vb[l][j] = b2 * net.vb[l][j] + (1 - b2) * g * g;
      net.b[l][j] -= (lr * (net.mb[l][j] / c1)) / (Math.sqrt(net.vb[l][j] / c2) + 1e-8);
    }
  }
  return { loss: loss / n, gnorm: Math.sqrt(gnorm) };
}

export default function NeuralNet() {
  const [ds, setDs] = useState<DS>('circle');
  const [layers, setLayers] = useState(1);
  const [width, setWidth] = useState(4);
  const [a, setA] = useState<Act>('tanh');
  const [lr, setLr] = useState(0.03);
  const [extra, setExtra] = useState(false);
  const [l2, setL2] = useState(0);
  const [seed, setSeed] = useState(1);
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState({ epoch: 0, loss: NaN, acc: NaN, testAcc: NaN, gnorm: 0 });
  const canvas = useRef<HTMLCanvasElement>(null);

  const all = useMemo(() => makeData(ds, 5), [ds]);
  const train = useMemo(() => all.filter((_, i) => i % 4 !== 0), [all]);
  const test = useMemo(() => all.filter((_, i) => i % 4 === 0), [all]);
  const sizes = useMemo(() => [extra ? 5 : 2, ...Array(layers).fill(width), 1], [extra, layers, width]);
  const params = sizes.slice(1).reduce((s, n, i) => s + n * sizes[i] + n, 0);
  const net = useRef<Net>(initNet(sizes, a, seed));

  const accuracy = (pts: Pt[]) => pts.filter((p) => (forward(net.current, features(p, extra), a).as[sizes.length - 1][0] > 0.5 ? 1 : 0) === p.c).length / pts.length;

  const draw = () => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext('2d')!;
    const S = cv.width;
    const G = 60;
    const img = ctx.createImageData(G, G);
    for (let j = 0; j < G; j++)
      for (let i = 0; i < G; i++) {
        const x = -1.1 + (2.2 * (i + 0.5)) / G;
        const y = 1.1 - (2.2 * (j + 0.5)) / G;
        const o = forward(net.current, features({ x, y }, extra), a).as[sizes.length - 1][0];
        const t = isFinite(o) ? o : 0.5;
        const k = (j * G + i) * 4;
        // orange (class 1) ↔ blue (class 0)
        img.data[k] = 245 * t + 59 * (1 - t);
        img.data[k + 1] = 158 * t + 130 * (1 - t);
        img.data[k + 2] = 11 * t + 246 * (1 - t);
        img.data[k + 3] = 40 + Math.abs(t - 0.5) * 2 * 150;
      }
    const off = document.createElement('canvas');
    off.width = G;
    off.height = G;
    off.getContext('2d')!.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, S, S);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, S, S);
    const px = (v: number) => ((v + 1.1) / 2.2) * S;
    const py = (v: number) => S - ((v + 1.1) / 2.2) * S;
    for (const [pts, test] of [[train, false], [all.filter((_, i) => i % 4 === 0), true]] as const) {
      for (const p of pts) {
        ctx.beginPath();
        ctx.arc(px(p.x), py(p.y), 4.2, 0, Math.PI * 2);
        ctx.fillStyle = p.c ? '#f59e0b' : '#3b82f6';
        ctx.fill();
        ctx.lineWidth = test ? 2 : 1;
        ctx.strokeStyle = test ? '#111' : '#fff';
        ctx.stroke();
      }
    }
  };

  const reset = () => {
    net.current = initNet(sizes, a, seed);
    setStats({ epoch: 0, loss: NaN, acc: accuracy(train), testAcc: accuracy(test), gnorm: 0 });
    draw();
  };

  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sizes, a, seed, all]);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let epoch = stats.epoch;
    const loop = () => {
      let res = { loss: 0, gnorm: 0 };
      for (let i = 0; i < 4; i++) {
        res = trainStep(net.current, train, a, lr, extra, l2);
        epoch++;
      }
      setStats({ epoch, loss: res.loss, acc: accuracy(train), testAcc: accuracy(test), gnorm: res.gnorm });
      draw();
      if (epoch < 4000) raf = requestAnimationFrame(loop);
      else setRunning(false);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, lr, l2]);

  const config = (o: { ds: DS; layers: number; width: number; a: Act; lr: number; extra?: boolean }) => {
    setRunning(false);
    setDs(o.ds);
    setLayers(o.layers);
    setWidth(o.width);
    setA(o.a);
    setLr(o.lr);
    setExtra(!!o.extra);
    setL2(0);
    setSeed((s) => s + 1);
    setTimeout(() => setRunning(true), 50);
  };

  const scenarios = [
    { id: 'nohidden', name: 'Circle with no hidden layer', note: 'With zero hidden layers this network **is** logistic regression: its boundary must be a straight line, so it cannot fence off the circle. Accuracy plateaus far from 100%.', apply: () => config({ ds: 'circle', layers: 0, width: 4, a: 'tanh', lr: 0.03 }) },
    { id: 'hidden', name: 'Add one hidden layer of 4 neurons', note: 'Each hidden neuron learns one line; the output combines them into a closed shape around the circle. **Hidden layers learn features.**', apply: () => config({ ds: 'circle', layers: 1, width: 4, a: 'tanh', lr: 0.03 }) },
    { id: 'features', name: 'Or engineer features instead (x², y², xy)', note: 'With hand-made features x², y² and xy, even a network with **no** hidden layer separates the circle, because the boundary x² + y² = r² is linear in those features. Deep learning automates this feature engineering.', apply: () => config({ ds: 'circle', layers: 0, width: 4, a: 'tanh', lr: 0.03, extra: true }) },
    { id: 'linearact', name: 'XOR with linear activations', note: 'Two hidden layers of 8 neurons, but with **linear** activations they collapse into one linear function, so XOR (which needs a non-linear boundary) stays unsolved. Switch the activation to tanh and it works.', apply: () => config({ ds: 'xor', layers: 2, width: 8, a: 'linear', lr: 0.03 }) },
    { id: 'spiral', name: 'Spiral needs depth and width', note: 'Two interleaved spirals need a very wiggly boundary. Try 1 layer × 4 neurons (fails), then 2 layers × 8 neurons with tanh or ReLU (succeeds, given enough epochs).', apply: () => config({ ds: 'spiral', layers: 2, width: 8, a: 'tanh', lr: 0.03 }) },
    { id: 'lrhigh', name: 'Learning rate far too high', note: 'With Adam at η = 1, steps are so large that the boundary thrashes around and the loss jumps instead of falling smoothly. Lower η and reset.', apply: () => config({ ds: 'circle', layers: 1, width: 6, a: 'tanh', lr: 1 }) },
    { id: 'sigdeep', name: 'Deep sigmoid stack (vanishing gradients)', note: 'Six hidden layers of sigmoid units: on the way back, gradients are multiplied by at most 0.25 per layer, so they shrink dramatically. Watch the tiny **gradient norm** and the long plateau before anything is learned. Adam partly hides the problem by rescaling each parameter’s step (one reason adaptive optimisers helped deep nets), but tanh or ReLU at the same depth still learns far faster.', apply: () => config({ ds: 'circle', layers: 6, width: 6, a: 'sigmoid', lr: 0.003 }) },
  ];

  return (
    <div className="pg">
      <div className="pg-main">
        <div className="pg-toolbar">
          <button className="btn small primary" onClick={() => setRunning(!running)}>
            {running ? '❚❚ Pause' : '▶ Train'}
          </button>
          <button className="btn small" onClick={() => { setRunning(false); setSeed((s) => s + 1); }}>
            ↺ Re-initialise weights
          </button>
          <span className="muted" style={{ fontSize: '0.8rem' }}>
            Full-batch Adam · binary cross-entropy · {params} parameters
          </span>
        </div>
        <div className="metrics">
          <Metric label="epoch" value={stats.epoch} />
          <Metric label="train loss" value={Number.isFinite(stats.loss) ? fmt(stats.loss) : "—"} />
          <Metric label="train accuracy" value={isNaN(stats.acc) ? '—' : `${Math.round(stats.acc * 100)}%`} />
          <Metric label="test accuracy" value={isNaN(stats.testAcc) ? '—' : `${Math.round(stats.testAcc * 100)}%`} tone={stats.testAcc > 0.95 ? 'good' : undefined} />
          <Metric label="gradient norm" value={fmt(stats.gnorm)} />
        </div>
        <canvas ref={canvas} width={360} height={360} className="viz" style={{ maxWidth: 420, aspectRatio: '1' }} />
        <div className="viz-cap">Background = the network’s predicted class (orange vs blue, paler = less confident). Dark-outlined points are held-out test points.</div>
        <div className="muted" style={{ fontSize: '0.8rem' }}>
          Architecture: {sizes.join(' → ')} ({a} hidden, sigmoid output)
        </div>
      </div>
      <div className="pg-side">
        <Box title="Controls">
          <Select label="dataset" value={ds} onChange={(v) => { setRunning(false); setDs(v); }} options={[{ value: 'linear', label: 'linearly separable' }, { value: 'circle', label: 'circle' }, { value: 'xor', label: 'XOR (quadrants)' }, { value: 'spiral', label: 'two spirals' }]} />
          <Slider label="hidden layers" value={layers} min={0} max={6} onChange={(v) => { setRunning(false); setLayers(v); }} />
          <Slider label="neurons per layer" value={width} min={1} max={10} onChange={(v) => { setRunning(false); setWidth(v); }} />
          <Select label="activation" value={a} onChange={(v) => { setRunning(false); setA(v); }} options={[{ value: 'tanh', label: 'tanh' }, { value: 'relu', label: 'ReLU' }, { value: 'sigmoid', label: 'sigmoid' }, { value: 'linear', label: 'linear (none)' }]} />
          <LogSlider label="learning rate (Adam)" value={lr} min={0.0005} max={2} onChange={setLr} />
          <LogSlider label="L2 weight decay" value={l2} min={1e-5} max={0.1} allowZero onChange={setL2} />
          <Check label="add features x², y², xy" checked={extra} onChange={(v) => { setRunning(false); setExtra(v); }} />
        </Box>
        <Scenarios pg="neural-net" items={scenarios} />
      </div>
    </div>
  );
}
