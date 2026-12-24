import { useMemo, useState, type MouseEvent } from 'react';
import { Box, LogSlider, Metric, PALETTE, Scenarios, Select, Slider, fmt, gauss, rng } from './ui';

type Index = 'flat' | 'ivf' | 'hnsw';
type Filter = 'none' | 'post' | 'during';
interface Pt {
  x: number;
  y: number;
  g: number;
  rare: boolean;
}
interface Found {
  ids: number[];
  seen: Set<number>;
  comparisons: number;
  path: number[];
}

const N = 400;
const K = 5;
const NLIST = 12;
const M = 5;
const GROUPS = ['refunds', 'delivery', 'billing', 'accounts', 'security', 'careers'];
const CENTRES = [[0.2, 0.25], [0.52, 0.18], [0.82, 0.3], [0.2, 0.72], [0.53, 0.62], [0.82, 0.78]];

const d2 = (a: { x: number; y: number }, b: { x: number; y: number }) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

const points: Pt[] = (() => {
  const r = rng(11);
  return Array.from({ length: N }, () => {
    const g = Math.floor(r() * GROUPS.length);
    const lim = (v: number) => Math.max(0.02, Math.min(0.98, v));
    return { x: lim(CENTRES[g][0] + gauss(r) * 0.075), y: lim(CENTRES[g][1] + gauss(r) * 0.075), g, rare: r() < 0.06 };
  });
})();

/** IVF: k-means centres and the list of point ids filed under each. */
const ivf = (() => {
  const r = rng(5);
  let cs = Array.from({ length: NLIST }, () => ({ ...points[Math.floor(r() * N)] }) as { x: number; y: number });
  const nearest = (p: Pt) => cs.reduce((best, c, i) => (d2(p, c) < d2(p, cs[best]) ? i : best), 0);
  for (let it = 0; it < 25; it++) {
    const own = points.map(nearest);
    cs = cs.map((c, i) => {
      const mine = points.filter((_, j) => own[j] === i);
      return mine.length ? { x: mine.reduce((s, p) => s + p.x, 0) / mine.length, y: mine.reduce((s, p) => s + p.y, 0) / mine.length } : c;
    });
  }
  const owner = points.map(nearest);
  return { cs, owner, lists: cs.map((_, i) => owner.flatMap((o, j) => (o === i ? [j] : []))) };
})();

/**
 * Simplified HNSW: points are inserted one by one and linked to their M nearest earlier points on each layer.
 * Early points therefore get long links, which keeps the graph connected. (Real HNSW also prunes links.)
 */
const hnsw = (() => {
  const r = rng(21);
  const level = points.map(() => Math.min(2, Math.floor(-Math.log(Math.max(r(), 1e-9)) / Math.log(6))));
  level[0] = 2;
  const layers = [0, 1, 2].map((l) => {
    const adj = new Map<number, number[]>();
    points.forEach((p, i) => {
      if (level[i] < l) return;
      const near = [...adj.keys()].sort((a, b) => d2(points[a], p) - d2(points[b], p)).slice(0, M);
      adj.set(i, [...near]);
      near.forEach((n) => adj.get(n)!.push(i));
    });
    return adj;
  });
  return { layers, entry: 0 };
})();

function search(q: { x: number; y: number }, index: Index, nprobe: number, ef: number, ok: (i: number) => boolean): Found {
  const dist = (i: number) => d2(points[i], q);
  const byDist = (a: number, b: number) => dist(a) - dist(b);
  if (index === 'flat') {
    const all = points.map((_, i) => i);
    return { ids: all.filter(ok).sort(byDist).slice(0, K), seen: new Set(all), comparisons: N, path: [] };
  }
  if (index === 'ivf') {
    const order = ivf.cs.map((_, i) => i).sort((a, b) => d2(ivf.cs[a], q) - d2(ivf.cs[b], q)).slice(0, nprobe);
    const cand = order.flatMap((c) => ivf.lists[c]);
    return { ids: cand.filter(ok).sort(byDist).slice(0, K), seen: new Set(cand), comparisons: NLIST + cand.length, path: [] };
  }
  const seen = new Set<number>([hnsw.entry]);
  const path = [hnsw.entry];
  let cur = hnsw.entry;
  for (let l = 2; l >= 1; l--) {
    for (;;) {
      const nb = hnsw.layers[l].get(cur) ?? [];
      nb.forEach((i) => seen.add(i));
      const best = nb.reduce((b, i) => (dist(i) < dist(b) ? i : b), cur);
      if (best === cur) break;
      cur = best;
      path.push(cur);
    }
  }
  // Bottom layer: best-first search that keeps the ef best accepted results.
  const visited = new Set<number>([cur]);
  let queue = [cur];
  let results = ok(cur) ? [cur] : [];
  while (queue.length) {
    queue.sort(byDist);
    const c = queue[0];
    queue = queue.slice(1);
    if (results.length >= ef && dist(c) > dist(results[results.length - 1])) break;
    for (const i of hnsw.layers[0].get(c) ?? []) {
      if (visited.has(i)) continue;
      visited.add(i);
      seen.add(i);
      if (results.length < ef || dist(i) < dist(results[results.length - 1])) {
        queue.push(i);
        if (ok(i)) results = [...results, i].sort(byDist).slice(0, ef);
      }
    }
  }
  return { ids: results.slice(0, K), seen, comparisons: seen.size, path };
}

const BYTES: Record<string, (d: number) => number> = { float32: (d) => d * 4, int8: (d) => d, binary: (d) => d / 8, pq: (d) => d / 16 };
const size = (b: number) => (b >= 1e12 ? `${fmt(b / 1e12)} TB` : b >= 1e9 ? `${fmt(b / 1e9)} GB` : b >= 1e6 ? `${fmt(b / 1e6)} MB` : `${fmt(b / 1e3)} KB`);

export default function VectorDb() {
  const [index, setIndex] = useState<Index>('hnsw');
  const [q, setQ] = useState({ x: 0.36, y: 0.46 });
  const [nprobe, setNprobe] = useState(2);
  const [ef, setEf] = useState(10);
  const [filter, setFilter] = useState<Filter>('none');
  const [n, setN] = useState(1e6);
  const [dims, setDims] = useState(1536);
  const [prec, setPrec] = useState<'float32' | 'int8' | 'binary' | 'pq'>('float32');

  const { res, truth, hits } = useMemo(() => {
    const rare = (i: number) => points[i].rare;
    const any = () => true;
    const raw = search(q, index, nprobe, ef, filter === 'during' ? rare : any);
    const ids = filter === 'post' ? raw.ids.filter(rare) : raw.ids;
    const t = search(q, 'flat', 0, 0, filter === 'none' ? any : rare).ids;
    return { res: { ...raw, ids }, truth: t, hits: ids.filter((i) => t.includes(i)).length };
  }, [q, index, nprobe, ef, filter]);

  const recall = hits / truth.length;
  const W = 400;
  const H = 300;
  const px = (v: number) => v * W;
  const py = (v: number) => v * H;
  const onClick = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setQ({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
  };

  const top = res.ids[0];
  const set = (i: Index, x: number, y: number, o: { nprobe?: number; ef?: number; filter?: Filter } = {}) => {
    setIndex(i);
    setQ({ x, y });
    setNprobe(o.nprobe ?? 2);
    setEf(o.ef ?? 10);
    setFilter(o.filter ?? 'none');
  };
  const bytes = n * BYTES[prec](dims);
  const links = index === 'hnsw' ? n * 128 : 0;

  const scenarios = [
    { id: 'flat', name: 'Flat: check everything', note: 'The exact answer, but all 400 vectors are compared. With 100 million vectors that would be 100 million comparisons for **every** question.', apply: () => set('flat', 0.36, 0.46) },
    { id: 'ivf-miss', name: 'IVF misses across a border', note: 'The query sits between clusters and only the single nearest cluster is searched (nprobe = 1). A true neighbour just across the border is never looked at: it is circled in red.', apply: () => set('ivf', 0.35, 0.48, { nprobe: 1 }) },
    { id: 'ivf-fix', name: 'Fix it with a higher nprobe', note: 'Same query, now searching 4 clusters. The missing neighbour is found, at the cost of more comparisons.', apply: () => set('ivf', 0.35, 0.48, { nprobe: 4 }) },
    { id: 'hnsw', name: 'HNSW: hop towards the answer', note: 'The line shows the hops through the upper layers, and the highlighted points are the only ones compared. A graph reaches the right area while looking at a small part of the data.', apply: () => set('hnsw', 0.82, 0.76, { ef: 10 }) },
    { id: 'post', name: 'Filter after searching', note: 'Only records tagged **legal** (squares, about 6%) are allowed. The index returns its 5 nearest first and the filter then throws most of them away, so you get fewer than 5 results.', apply: () => set('hnsw', 0.36, 0.46, { filter: 'post' }) },
    { id: 'during', name: 'Filter during the search', note: 'Same question, but the filter is applied while walking the graph, so it keeps going until it has 5 **legal** records. It compares more vectors and returns a full result.', apply: () => set('hnsw', 0.36, 0.46, { filter: 'during', ef: 10 }) },
    { id: 'big', name: 'Size a 100-million collection', note: 'See the storage numbers below the map: 100 million vectors of 1,536 float32 values need about 614 GB. Change the precision to **int8** or **product quantisation** to see why compression matters.', apply: () => { setN(1e8); setDims(1536); setPrec('float32'); } },
  ];

  return (
    <div className="pg">
      <div className="pg-main">
        <div className="metrics">
          <Metric label="vectors compared" value={`${res.comparisons} / ${N}`} tone={res.comparisons < N / 3 ? 'good' : undefined} />
          <Metric label={`recall@${K}`} value={`${Math.round(recall * 100)}%`} tone={recall === 1 ? 'good' : 'bad'} />
          <Metric label="results returned" value={`${res.ids.length} of ${K}`} tone={res.ids.length < K ? 'bad' : undefined} />
        </div>
        <svg className="viz vdb-map" viewBox={`0 0 ${W} ${H}`} onClick={onClick} role="img" aria-label="Map of stored vectors. Click to move the query.">
          {points.map((p, i) => {
            const on = res.seen.has(i);
            const fill = PALETTE[p.g];
            return p.rare ? (
              <rect key={i} x={px(p.x) - 3} y={py(p.y) - 3} width={6} height={6} fill={fill} opacity={on ? 0.95 : 0.2} />
            ) : (
              <circle key={i} cx={px(p.x)} cy={py(p.y)} r={2.6} fill={fill} opacity={on ? 0.85 : 0.16} />
            );
          })}
          {index === 'ivf' && ivf.cs.map((c, i) => <text key={i} x={px(c.x)} y={py(c.y) + 4} fontSize="13" fontWeight="700" textAnchor="middle" fill="var(--text)">+</text>)}
          {index === 'hnsw' && <polyline points={res.path.map((i) => `${px(points[i].x)},${py(points[i].y)}`).join(' ')} fill="none" stroke="var(--text)" strokeWidth={1.6} strokeDasharray="5 3" />}
          {truth.filter((i) => !res.ids.includes(i)).map((i) => <circle key={i} cx={px(points[i].x)} cy={py(points[i].y)} r={7} fill="none" stroke="var(--bad)" strokeWidth={2} />)}
          {res.ids.map((i) => <circle key={i} cx={px(points[i].x)} cy={py(points[i].y)} r={7} fill="none" stroke="var(--good)" strokeWidth={2} />)}
          <g stroke="var(--text)" strokeWidth={2.5}>
            <line x1={px(q.x) - 7} x2={px(q.x) + 7} y1={py(q.y) - 7} y2={py(q.y) + 7} />
            <line x1={px(q.x) - 7} x2={px(q.x) + 7} y1={py(q.y) + 7} y2={py(q.y) - 7} />
          </g>
        </svg>
        <div className="viz-cap">
          <b>Click the map</b> to move the query (✕). Bright = compared, faint = skipped, green ring = returned, red ring = a true neighbour that was missed. Real vectors have hundreds of dimensions; this map has two so you can see it.
        </div>
        <pre className="code vdb-record">
          {top === undefined
            ? '// no record matched'
            : `// the best match, as the database stores it
{
  "id": "${GROUPS[points[top].g]}-${top}",
  "vector": [${points[top].x.toFixed(3)}, ${points[top].y.toFixed(3)}],
  "payload": { "topic": "${GROUPS[points[top].g]}", "tag": "${points[top].rare ? 'legal' : 'general'}" },
  "distance": ${Math.sqrt(d2(points[top], q)).toFixed(3)}
}`}
        </pre>
        <div className="metrics">
          <Metric label={`${n >= 1e6 ? `${fmt(n / 1e6)} million` : Math.round(n).toLocaleString('en')} vectors need`} value={size(bytes)} />
          <Metric label="bytes per vector" value={BYTES[prec](dims).toLocaleString('en')} />
          <Metric label="extra for HNSW links (M = 16)" value={links ? size(links) : '–'} />
        </div>
      </div>
      <div className="pg-side">
        <Box title="Search">
          <Select label="index" value={index} onChange={setIndex} options={[{ value: 'flat', label: 'Flat (exact)' }, { value: 'ivf', label: 'IVF (clusters)' }, { value: 'hnsw', label: 'HNSW (graph, simplified)' }]} />
          {index === 'ivf' && <Slider label="nprobe (clusters searched)" value={nprobe} min={1} max={NLIST} onChange={setNprobe} />}
          {index === 'hnsw' && <Slider label="ef (candidates kept)" value={ef} min={K} max={60} onChange={setEf} />}
          <Select label="filter: tag = legal (squares)" value={filter} onChange={setFilter} options={[{ value: 'none', label: 'No filter' }, { value: 'post', label: 'After the search' }, { value: 'during', label: 'During the search' }]} />
        </Box>
        <Box title="Storage calculator">
          <LogSlider label="number of vectors" value={n} min={1e4} max={1e9} onChange={setN} format={(v) => (v >= 1e6 ? `${fmt(v / 1e6)} M` : `${fmt(v / 1e3)} K`)} />
          <Slider label="dimensions" value={dims} min={128} max={3072} step={128} onChange={setDims} />
          <Select label="precision" value={prec} onChange={setPrec} options={[{ value: 'float32', label: 'float32 (full)' }, { value: 'int8', label: 'int8 (4× smaller)' }, { value: 'binary', label: 'binary (32× smaller)' }, { value: 'pq', label: 'product quantisation (64×)' }]} />
        </Box>
        <Scenarios pg="vectordb" items={scenarios} />
      </div>
    </div>
  );
}
