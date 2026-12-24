import { useState } from 'react';
import { Box, Metric, Scenarios, Select } from './ui';

type Op = 'broadcast' | 'matmul' | 'cat' | 'stack' | 'reshape' | 'permute';
type Status = 'ok' | 'bc' | 'bad' | 'empty' | '';
interface Cell {
  text: string;
  status: Status;
}
interface Result {
  shape?: number[];
  error?: string;
  rows: { label: string; cells: Cell[] }[];
  notes: string[];
}

function parse(s: string, allowNeg = false): number[] | string {
  const t = s.replace(/[()[\]\s]/g, '');
  if (t === '') return [];
  const parts = t.split(',').filter((p) => p !== '');
  const out: number[] = [];
  for (const p of parts) {
    const n = Number(p);
    if (!Number.isInteger(n)) return `“${p}” is not an integer`;
    if (n < 0 && !(allowNeg && n === -1)) return `negative size ${n} is not allowed`;
    if (n === 0 && !allowNeg) return 'size 0 is allowed in PyTorch but not in this lab';
    out.push(n);
  }
  return out;
}

const fmtShape = (s: number[]) => `(${s.join(', ')}${s.length === 1 ? ',' : ''})`;
const numel = (s: number[]) => s.reduce((a, b) => a * b, 1);

/** Right-aligned broadcasting of two shapes. */
function broadcast(a: number[], b: number[], nameA = 'a', nameB = 'b') {
  const L = Math.max(a.length, b.length);
  const ca: Cell[] = [];
  const cb: Cell[] = [];
  const out: number[] = [];
  let error: string | undefined;
  for (let i = 0; i < L; i++) {
    const x = a[i - (L - a.length)];
    const y = b[i - (L - b.length)];
    let st: Status;
    if (x === undefined || y === undefined) {
      st = 'bc';
      out.push((x ?? y) as number);
    } else if (x === y) {
      st = 'ok';
      out.push(x);
    } else if (x === 1 || y === 1) {
      st = 'bc';
      out.push(x === 1 ? y : x);
    } else {
      st = 'bad';
      out.push(NaN);
      error = `The size of tensor ${nameA} (${x}) must match the size of tensor ${nameB} (${y}) at non-singleton dimension ${i}`;
    }
    ca.push(x === undefined ? { text: '–', status: 'empty' } : { text: String(x), status: st === 'bc' && x !== 1 ? 'ok' : st });
    cb.push(y === undefined ? { text: '–', status: 'empty' } : { text: String(y), status: st === 'bc' && y !== 1 ? 'ok' : st });
  }
  return { out, error, ca, cb };
}

function compute(op: Op, aStr: string, bStr: string, dim: number): Result {
  const a = parse(aStr);
  const b = parse(bStr, op === 'reshape');
  if (typeof a === 'string') return { error: `Shape A: ${a}`, rows: [], notes: [] };
  if (typeof b === 'string' && op !== 'permute') return { error: `Shape B: ${b}`, rows: [], notes: [] };
  const plain = (s: number[]): Cell[] => s.map((x) => ({ text: String(x), status: '' }));

  if (op === 'broadcast') {
    const B = b as number[];
    const r = broadcast(a, B);
    const notes = [
      'Shapes are aligned on the right. Each position must be equal, or one side must be 1 or missing.',
      'Orange = stretched (size 1 or missing), green = equal, red = incompatible.',
    ];
    if ((a.length === 2 && a[1] === 1 && B.length === 1 && B[0] === a[0]) || (B.length === 2 && B[1] === 1 && a.length === 1 && a[0] === B[0]))
      notes.push('⚠ (N, 1) with (N,) silently becomes (N, N). This is the classic loss-function bug: squeeze or unsqueeze first.');
    return { shape: r.error ? undefined : r.out, error: r.error, rows: [{ label: 'A', cells: r.ca }, { label: 'B', cells: r.cb }], notes };
  }

  if (op === 'matmul') {
    const B = b as number[];
    if (a.length === 0 || B.length === 0) return { error: 'both arguments to matmul need to be at least 1D', rows: [], notes: [] };
    const a2 = a.length === 1 ? [1, ...a] : a;
    const b2 = B.length === 1 ? [...B, 1] : B;
    const ka = a2[a2.length - 1];
    const kb = b2[b2.length - 2];
    const n = a2[a2.length - 2];
    const m = b2[b2.length - 1];
    const bat = broadcast(a2.slice(0, -2), b2.slice(0, -2), 'A batch', 'B batch');
    const kOk: Status = ka === kb ? 'ok' : 'bad';
    const rows = [
      { label: 'A', cells: [...bat.ca, { text: `n=${n}`, status: '' as Status }, { text: `k=${ka}`, status: kOk }] },
      { label: 'B', cells: [...bat.cb, { text: `k=${kb}`, status: kOk }, { text: `m=${m}`, status: '' as Status }] },
    ];
    const notes = ['Last dim of A must equal second-to-last dim of B (k); k disappears. Leading (batch) dims broadcast.'];
    if (a.length === 1) notes.push('A is 1-D, so it is treated as a row (1, k) and that dim is removed from the result.');
    if (B.length === 1) notes.push('B is 1-D, so it is treated as a column (k, 1) and that dim is removed from the result.');
    if (ka !== kb) return { error: `shapes cannot be multiplied: A has k = ${ka} but B has k = ${kb}`, rows, notes };
    if (bat.error) return { error: `batch dims do not broadcast: ${bat.error}`, rows, notes };
    const out = [...bat.out];
    if (a.length > 1) out.push(n);
    if (B.length > 1) out.push(m);
    return { shape: out, rows, notes };
  }

  if (op === 'cat' || op === 'stack') {
    const B = b as number[];
    const n = a.length;
    const maxDim = op === 'stack' ? n : n - 1;
    if (n === 0) return { error: 'zero-dimensional tensors cannot be concatenated', rows: [], notes: [] };
    if (dim < -(maxDim + 1) || dim > maxDim) return { error: `Dimension out of range (expected to be in range of [${-(maxDim + 1)}, ${maxDim}], but got ${dim})`, rows: [], notes: [] };
    const d = dim < 0 ? dim + maxDim + 1 : dim;
    if (B.length !== n) return { error: `Tensors must have same number of dimensions: got ${n} and ${B.length}`, rows: [{ label: 'A', cells: plain(a) }, { label: 'B', cells: plain(B) }], notes: [] };
    const ca: Cell[] = [];
    const cb: Cell[] = [];
    let error: string | undefined;
    for (let i = 0; i < n; i++) {
      const free = op === 'cat' && i === d;
      const st: Status = free ? 'bc' : a[i] === B[i] ? 'ok' : 'bad';
      if (st === 'bad') error ??= op === 'cat' ? `Sizes of tensors must match except in dimension ${d}. Expected size ${a[i]} but got size ${B[i]} for tensor number 1 in the list.` : `stack expects each tensor to be equal size, but got ${fmtShape(a)} at entry 0 and ${fmtShape(B)} at entry 1`;
      ca.push({ text: String(a[i]), status: st });
      cb.push({ text: String(B[i]), status: st });
    }
    const notes =
      op === 'cat'
        ? [`cat joins along an existing dim (${d}): sizes there add up, every other dim must match.`]
        : [`stack inserts a new dim at position ${d} whose size is the number of tensors (2 here); all shapes must be identical.`];
    const out = op === 'cat' ? a.map((x, i) => (i === d ? x + B[i] : x)) : [...a.slice(0, d), 2, ...a.slice(d)];
    return { shape: error ? undefined : out, error, rows: [{ label: 'A', cells: ca }, { label: 'B', cells: cb }], notes };
  }

  if (op === 'reshape') {
    const B = b as number[];
    const total = numel(a);
    const negs = B.filter((x) => x === -1).length;
    const rows = [{ label: 'A', cells: plain(a) }, { label: 'target', cells: B.map((x) => ({ text: String(x), status: (x === -1 ? 'bc' : '') as Status })) }];
    const notes = ['reshape/view keep the elements in the same order and only change how they are grouped. The number of elements must stay the same.', 'At most one -1 is allowed; it is inferred.'];
    if (negs > 1) return { error: 'only one dimension can be inferred', rows, notes };
    if (B.some((x) => x === 0)) return { error: 'size 0 is not supported in this lab', rows, notes };
    const known = numel(B.filter((x) => x !== -1));
    if (negs === 1) {
      if (total % known !== 0) return { error: `shape '[${B.join(', ')}]' is invalid for input of size ${total}`, rows, notes };
      return { shape: B.map((x) => (x === -1 ? total / known : x)), rows, notes };
    }
    if (known !== total) return { error: `shape '[${B.join(', ')}]' is invalid for input of size ${total}`, rows, notes };
    if (a.length === 3 && B.length === 3 && a[0] === B[0] && a[1] === B[2] && a[2] === B[1] && a[1] !== a[2])
      notes.push('⚠ This swaps the last two sizes with reshape: the shape is right but the data is scrambled. Use transpose(1, 2) or permute(0, 2, 1).');
    return { shape: B, rows, notes };
  }

  // permute
  const perm = bStr.replace(/[()[\]\s]/g, '').split(',').filter((x) => x !== '').map(Number);
  if (perm.some((x) => !Number.isInteger(x))) return { error: 'dims must be integers, e.g. 0, 2, 1', rows: [], notes: [] };
  const n = a.length;
  const norm = perm.map((p) => (p < 0 ? p + n : p));
  const valid = norm.length === n && norm.every((p) => p >= 0 && p < n) && new Set(norm).size === n;
  const rows = [{ label: 'A', cells: a.map((x, i) => ({ text: `${i}:${x}`, status: '' as Status })) }];
  const notes = ['permute reorders dims by index: new dim i is old dim dims[i]. Data moves with its dim, unlike reshape.', 'The result is usually non-contiguous, so a following .view() needs .contiguous() first.'];
  if (!valid) return { error: `number of dims don't match in permute: give each index 0..${n - 1} exactly once`, rows, notes };
  return { shape: norm.map((p) => a[p]), rows, notes };
}

export default function ShapeLab() {
  const [op, setOp] = useState<Op>('broadcast');
  const [aStr, setA] = useState('32, 10');
  const [bStr, setB] = useState('10');
  const [dimStr, setDimStr] = useState('0');
  const dim = Number.isInteger(Number(dimStr)) ? Number(dimStr) : 0;

  const res = compute(op, aStr, bStr, dim);
  const bLabel = op === 'reshape' ? 'target shape (one -1 allowed)' : op === 'permute' ? 'new order of dims' : 'shape B';
  const symbol = { broadcast: 'A + B', matmul: 'A @ B', cat: `torch.cat([A, B], dim=${dim})`, stack: `torch.stack([A, B], dim=${dim})`, reshape: `A.reshape(${bStr})`, permute: `A.permute(${bStr})` }[op];

  const set = (o: Op, a: string, b: string, d = 0) => {
    setOp(o);
    setA(a);
    setB(b);
    setDimStr(String(d));
  };
  const scenarios = [
    { id: 'bias', name: 'Add a bias to every row', note: '(32, 10) + (10,): B is missing the batch dim, so it is broadcast across all 32 rows. This is exactly how nn.Linear adds its bias.', apply: () => set('broadcast', '32, 10', '10') },
    { id: 'silent', name: 'The silent (N, 1) − (N,) bug', note: 'Predictions of shape (32, 1) minus targets of shape (32,) give a **32 × 32** matrix, not 32 errors. Nothing crashes and the loss is wrong. Try B = "32, 1" to fix it.', apply: () => set('broadcast', '32, 1', '32') },
    { id: 'mismatch', name: 'A real broadcasting error', note: '(3, 4) and (4, 3): aligned on the right, 4 vs 3 differ and neither is 1, so PyTorch refuses.', apply: () => set('broadcast', '3, 4', '4, 3') },
    { id: 'linear', name: 'Linear layer: x @ W.T', note: 'A batch of 32 flattened MNIST images (32, 784) times the transposed weight (784, 128). k = 784 cancels and the output is (32, 128).', apply: () => set('matmul', '32, 784', '784, 128') },
    { id: 'attn', name: 'Attention scores q @ kᵀ', note: 'q (2, 8, 128, 64) and kᵀ (2, 8, 64, 128): batch 2, 8 heads, 128 tokens, head size 64. The result (2, 8, 128, 128) has one score per query–key pair, so it grows with the square of the sequence length.', apply: () => set('matmul', '2, 8, 128, 64', '2, 8, 64, 128') },
    { id: 'bmm', name: 'Batch dims broadcast in matmul', note: 'Leading dims broadcast like element-wise ops: (10, 1) and (5,) become (10, 5), then the matrix part (3, 4) @ (4, 2) gives (3, 2).', apply: () => set('matmul', '10, 1, 3, 4', '5, 4, 2') },
    { id: 'heads', name: 'Split into attention heads', note: '(2, 128, 512) → (2, 128, 8, 64): 512 features become 8 heads of 64. The next step in real code is transpose(1, 2) to get (2, 8, 128, 64); switch to **permute** with "0, 2, 1, 3" on that shape to see it.', apply: () => set('reshape', '2, 128, 512', '2, 128, 8, -1') },
    { id: 'reshape-trap', name: 'Reshape is not transpose', note: 'Reshaping (B, T, C) to (B, C, T) is legal (same number of elements) but scrambles the data. The lab warns you; real PyTorch does not.', apply: () => set('reshape', '4, 16, 32', '4, 32, 16') },
    { id: 'catstack', name: 'cat vs stack', note: 'cat of two (3, 4) along dim 0 gives (6, 4). Switch the operation to **stack** with the same inputs to get (2, 3, 4): a new dim.', apply: () => set('cat', '3, 4', '3, 4', 0) },
  ];

  return (
    <div className="pg">
      <div className="pg-main">
        <div className={`shape-result ${res.error ? 'bad' : 'ok'}`}>
          <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>{symbol}</div>
          {res.error ? <div>RuntimeError: {res.error}</div> : <div>→ result shape {fmtShape(res.shape ?? [])}</div>}
        </div>
        <div className="metrics">
          <Metric label="dims (A → result)" value={res.shape ? `${(parse(aStr) as number[]).length ?? 0} → ${res.shape.length}` : '—'} />
          <Metric label="elements in result" value={res.shape ? numel(res.shape).toLocaleString() : '—'} />
          <Metric label="float32 memory" value={res.shape ? `${((numel(res.shape) * 4) / 1024).toLocaleString(undefined, { maximumFractionDigits: 1 })} KB` : '—'} />
          <Metric label="status" value={res.error ? 'error' : 'ok'} tone={res.error ? 'bad' : 'good'} />
        </div>
        {res.rows.length > 0 && (
          <div className="shape-grid">
            {res.rows.map((r) => (
              <div className="row" key={r.label}>
                <span className="lbl">{r.label}</span>
                {r.cells.map((c, i) => (
                  <span key={i} className={`cell ${c.status}`}>
                    {c.text}
                  </span>
                ))}
              </div>
            ))}
            {res.shape && (
              <div className="row">
                <span className="lbl">result</span>
                {res.shape.map((x, i) => (
                  <span key={i} className="cell ok">
                    {x}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
        <ul className="viz-cap">
          {res.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
      <div className="pg-side">
        <Box title="Controls">
          <Select
            label="operation"
            value={op}
            onChange={setOp}
            options={[
              { value: 'broadcast', label: 'Element-wise (A + B), broadcasting' },
              { value: 'matmul', label: 'Matrix multiply (A @ B)' },
              { value: 'cat', label: 'torch.cat([A, B], dim)' },
              { value: 'stack', label: 'torch.stack([A, B], dim)' },
              { value: 'reshape', label: 'A.reshape(target)' },
              { value: 'permute', label: 'A.permute(dims)' },
            ]}
          />
          <label className="ctl">
            <span className="ctl-row">
              <span>shape A</span>
            </span>
            <input type="text" value={aStr} onChange={(e) => setA(e.target.value)} placeholder="e.g. 32, 10" />
          </label>
          <label className="ctl">
            <span className="ctl-row">
              <span>{bLabel}</span>
            </span>
            <input type="text" value={bStr} onChange={(e) => setB(e.target.value)} placeholder="e.g. 10" />
          </label>
          {(op === 'cat' || op === 'stack') && (
            <label className="ctl">
              <span className="ctl-row">
                <span>dim</span>
              </span>
              <input type="text" value={dimStr} onChange={(e) => setDimStr(e.target.value)} />
            </label>
          )}
        </Box>
        <Scenarios pg="shapes" items={scenarios} />
      </div>
    </div>
  );
}
