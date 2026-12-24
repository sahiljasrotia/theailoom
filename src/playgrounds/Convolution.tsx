import { useMemo, useState } from 'react';
import { Box, Check, Metric, Scenarios, Select, fmt } from './ui';

const SIZE = 24;

type ImgKind = 'shapes' | 'letter' | 'checker';

function makeImage(kind: ImgKind): number[][] {
  const g = Array.from({ length: SIZE }, () => new Array(SIZE).fill(0));
  if (kind === 'shapes') {
    for (let y = 3; y < 11; y++) for (let x = 3; x < 11; x++) g[y][x] = 1; // square
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const d = Math.hypot(x - 17, y - 7);
        if (d < 4.6 && d > 2.8) g[y][x] = 1; // ring
      }
    for (let i = 0; i < 9; i++) g[14 + i][3 + i] = 1; // diagonal
    for (let y = 14; y < 22; y++) for (let x = 14; x < 22; x++) g[y][x] = (x - 14) / 8; // gradient
  } else if (kind === 'letter') {
    const A = ['....######....', '...########...', '..###....###..', '..##......##..', '.###......###.', '.############.', '.############.', '.##........##.', '.##........##.', '.##........##.', '.##........##.', '.##........##.'];
    A.forEach((row, y) => [...row].forEach((ch, x) => (g[y + 6][x + 5] = ch === '#' ? 1 : 0)));
  } else {
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) g[y][x] = (Math.floor(x / 4) + Math.floor(y / 4)) % 2;
  }
  return g;
}

const PRESETS: Record<string, { name: string; k: number[] }> = {
  identity: { name: 'Identity', k: [0, 0, 0, 0, 1, 0, 0, 0, 0] },
  blur: { name: 'Box blur', k: [1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9] },
  sharpen: { name: 'Sharpen', k: [0, -1, 0, -1, 5, -1, 0, -1, 0] },
  sobelx: { name: 'Vertical edges (Sobel x)', k: [1, 0, -1, 2, 0, -2, 1, 0, -1] },
  sobely: { name: 'Horizontal edges (Sobel y)', k: [1, 2, 1, 0, 0, 0, -1, -2, -1] },
  laplace: { name: 'Outline (Laplacian)', k: [-1, -1, -1, -1, 8, -1, -1, -1, -1] },
  diag: { name: 'Diagonal line detector', k: [2, -1, -1, -1, 2, -1, -1, -1, 2] },
  emboss: { name: 'Emboss', k: [-2, -1, 0, -1, 1, 1, 0, 1, 2] },
};

function conv(img: number[][], k: number[], stride: number, pad: number, relu: boolean) {
  const n = img.length;
  const out: number[][] = [];
  const at = (y: number, x: number) => (y < 0 || x < 0 || y >= n || x >= n ? 0 : img[y][x]);
  for (let y = -pad; y + 2 <= n - 1 + pad; y += stride) {
    const row: number[] = [];
    for (let x = -pad; x + 2 <= n - 1 + pad; x += stride) {
      let s = 0;
      for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) s += k[dy * 3 + dx] * at(y + dy, x + dx);
      row.push(relu ? Math.max(0, s) : s);
    }
    out.push(row);
  }
  return out;
}

function maxPool(m: number[][]) {
  const out: number[][] = [];
  for (let y = 0; y + 1 < m.length; y += 2) {
    const row: number[] = [];
    for (let x = 0; x + 1 < m[0].length; x += 2) row.push(Math.max(m[y][x], m[y][x + 1], m[y + 1][x], m[y + 1][x + 1]));
    out.push(row);
  }
  return out;
}

function Grid({ m, cell, signed, highlight, onPick }: { m: number[][]; cell: number; signed: boolean; highlight?: { y: number; x: number; s: number } | null; onPick?: (y: number, x: number) => void }) {
  const mx = Math.max(1e-9, ...m.flat().map(Math.abs));
  const h = m.length;
  const w = m[0]?.length ?? 0;
  return (
    <svg viewBox={`0 0 ${w * cell} ${h * cell}`} className="viz" style={{ width: w * cell, maxWidth: '100%', cursor: onPick ? 'pointer' : undefined }}>
      {m.map((row, y) =>
        row.map((v, x) => {
          const t = v / mx;
          const fill = signed ? (t >= 0 ? `rgba(219,39,119,${t})` : `rgba(14,165,233,${-t})`) : `rgb(${Math.round(255 * (1 - Math.max(0, v)))},${Math.round(255 * (1 - Math.max(0, v)))},${Math.round(255 * (1 - Math.max(0, v)))})`;
          return <rect key={`${y}-${x}`} x={x * cell} y={y * cell} width={cell} height={cell} fill={fill} stroke="var(--border)" strokeWidth={0.3} onClick={() => onPick?.(y, x)} />;
        }),
      )}
      {highlight && <rect x={highlight.x * cell} y={highlight.y * cell} width={highlight.s * cell} height={highlight.s * cell} fill="none" stroke="#f59e0b" strokeWidth={2} />}
    </svg>
  );
}

export default function Convolution() {
  const [imgKind, setImgKind] = useState<ImgKind>('shapes');
  const [preset, setPreset] = useState('sobelx');
  const [kText, setKText] = useState<string[]>(PRESETS.sobelx.k.map((v) => String(Number(v.toFixed(3)))));
  const k = useMemo(() => kText.map((t) => (isNaN(Number(t)) ? 0 : Number(t))), [kText]);
  const [stride, setStride] = useState(1);
  const [pad, setPad] = useState(1);
  const [relu, setRelu] = useState(false);
  const [pool, setPool] = useState(false);
  const [pick, setPick] = useState<{ y: number; x: number } | null>({ y: 6, x: 3 });

  const img = useMemo(() => makeImage(imgKind), [imgKind]);
  const convOut = useMemo(() => conv(img, k, stride, pad, relu), [img, k, stride, pad, relu]);
  const out = pool ? maxPool(convOut) : convOut;
  const choose = (p: string) => {
    setPreset(p);
    setKText(PRESETS[p].k.map((v) => String(Number(v.toFixed(3)))));
  };

  // selected output cell → its input patch (only when not pooled)
  const patch = !pool && pick && pick.y < convOut.length && pick.x < convOut[0].length ? { y: pick.y * stride - pad, x: pick.x * stride - pad } : null;
  const at = (y: number, x: number) => (y < 0 || x < 0 || y >= SIZE || x >= SIZE ? 0 : img[y][x]);

  const scenarios = [
    { id: 'vedge', name: 'Find vertical edges', note: 'The Sobel-x kernel subtracts the right column from the left. Flat regions give 0; a left-to-right bright→dark edge gives a big positive value (pink), dark→bright gives negative (blue). Horizontal edges are invisible to it.', apply: () => { setImgKind('shapes'); choose('sobelx'); setRelu(false); setPool(false); setStride(1); setPad(1); } },
    { id: 'hedge', name: 'Find horizontal edges', note: 'Rotate the kernel 90° and it responds to top/bottom edges instead. A CNN’s first layer learns dozens of such oriented edge detectors on its own.', apply: () => { setImgKind('shapes'); choose('sobely'); setRelu(false); setPool(false); setStride(1); setPad(1); } },
    { id: 'diag', name: 'A pattern detector', note: 'This kernel has positive weights along its diagonal and negative elsewhere, so it fires most strongly on the diagonal line and weakly on everything else. That is what a learned filter is: a **template** that lights up where its pattern appears, anywhere in the image (weight sharing).', apply: () => { setImgKind('shapes'); choose('diag'); setRelu(true); setPool(false); setStride(1); setPad(1); } },
    { id: 'relu', name: 'ReLU keeps only positive evidence', note: 'Toggle ReLU on the Sobel-x output: negative responses (blue) become 0. In a CNN, conv → ReLU means "where is this feature present?"', apply: () => { setImgKind('letter'); choose('sobelx'); setRelu(true); setPool(false); setStride(1); setPad(1); } },
    { id: 'pool', name: 'Max pooling halves the size', note: '2×2 max pooling keeps the strongest response in each block: the output is half the width and height, but the feature is still there. Small shifts in the input barely change the pooled output.', apply: () => { setImgKind('letter'); choose('laplace'); setRelu(true); setPool(true); setStride(1); setPad(1); } },
    { id: 'stride', name: 'Stride 2, no padding', note: 'Stride 2 skips every other position; with no padding the border is lost too. Output size = (24 − 3 + 0) / 2 + 1 = 11 (rounded down). Check the size metric.', apply: () => { setImgKind('shapes'); choose('sobelx'); setRelu(false); setPool(false); setStride(2); setPad(0); } },
    { id: 'blur', name: 'Blur vs sharpen', note: 'A kernel of all 1/9 averages neighbours (blur); a strong positive centre with negative neighbours exaggerates differences (sharpen). Same operation, different weights. Training a CNN is just learning the weights.', apply: () => { setImgKind('checker'); choose('blur'); setRelu(false); setPool(false); setStride(1); setPad(1); } },
  ];

  return (
    <div className="pg">
      <div className="pg-main">
        <div className="metrics">
          <Metric label="input" value={`${SIZE}×${SIZE}`} />
          <Metric label="conv output" value={`${convOut.length}×${convOut[0]?.length ?? 0}`} />
          <Metric label="after pooling" value={pool ? `${out.length}×${out[0]?.length ?? 0}` : '—'} />
          <Metric label="kernel params" value="9 (+1 bias)" />
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div>
            <Grid m={img} cell={10} signed={false} highlight={patch ? { ...patch, s: 3 } : null} />
            <div className="viz-cap">Input image (orange box = receptive field)</div>
          </div>
          <div>
            <Grid m={out} cell={pool ? 20 : 10} signed onPick={(y, x) => setPick({ y, x })} />
            <div className="viz-cap">Output feature map: pink = positive, blue = negative. Click a cell.</div>
          </div>
        </div>
        {patch && (
          <div className="pg-box" style={{ marginTop: 6 }}>
            <h5>How output cell ({pick!.y}, {pick!.x}) is computed</h5>
            <code style={{ fontSize: '0.8rem', whiteSpace: 'normal' }}>
              {k.map((kv, i) => `${fmt(kv, 2)}×${fmt(at(patch.y + Math.floor(i / 3), patch.x + (i % 3)), 2)}`).join(' + ')} = <b>{fmt(convOut[pick!.y][pick!.x])}</b>
              {relu ? ' (after ReLU)' : ''}
            </code>
          </div>
        )}
      </div>
      <div className="pg-side">
        <Box title="Kernel (3×3, editable)">
          <div className="kernel-grid">
            {kText.map((v, i) => (
              <input
                key={i}
                type="text"
                inputMode="decimal"
                aria-label={`kernel weight ${i + 1}`}
                value={v}
                onChange={(e) => {
                  const nk = [...kText];
                  nk[i] = e.target.value;
                  setKText(nk);
                  setPreset('custom');
                }}
              />
            ))}
          </div>
          <Select label="preset" value={preset} onChange={(p) => p !== 'custom' && choose(p)} options={[...Object.entries(PRESETS).map(([v, p]) => ({ value: v, label: p.name })), { value: 'custom', label: 'Custom' }]} />
        </Box>
        <Box title="Layer settings">
          <Select label="image" value={imgKind} onChange={setImgKind} options={[{ value: 'shapes', label: 'shapes' }, { value: 'letter', label: 'letter A' }, { value: 'checker', label: 'checkerboard' }]} />
          <Select label="stride" value={String(stride)} onChange={(v) => setStride(Number(v))} options={[{ value: '1', label: '1' }, { value: '2', label: '2' }]} />
          <Select label="padding" value={String(pad)} onChange={(v) => setPad(Number(v))} options={[{ value: '0', label: '0 (valid)' }, { value: '1', label: '1 (same)' }]} />
          <Check label="apply ReLU" checked={relu} onChange={setRelu} />
          <Check label="2×2 max pooling" checked={pool} onChange={setPool} />
        </Box>
        <Scenarios pg="convolution" items={scenarios} />
      </div>
    </div>
  );
}
