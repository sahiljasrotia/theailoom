import { useMemo, useState } from 'react';
import { Box, Metric, Scenarios, Slider, fmt, gauss, rng } from './ui';

const N = 4000;
const sig = (z: number) => 1 / (1 + Math.exp(-z));

export default function Metrics() {
  const [thr, setThr] = useState(0.5);
  const [sep, setSep] = useState(2.5);
  const [prev, setPrev] = useState(0.2);
  const [cfp, setCfp] = useState(1);
  const [cfn, setCfn] = useState(5);

  const data = useMemo(() => {
    const r = rng(42);
    const nPos = Math.max(1, Math.round(N * prev));
    const out: { s: number; y: 0 | 1 }[] = [];
    for (let i = 0; i < N; i++) {
      const y: 0 | 1 = i < nPos ? 1 : 0;
      out.push({ s: sig((y ? sep / 2 : -sep / 2) + gauss(r)), y });
    }
    return out;
  }, [sep, prev]);

  const at = (t: number) => {
    let tp = 0, fp = 0, fn = 0, tn = 0;
    for (const d of data) {
      const p = d.s >= t;
      if (p && d.y) tp++;
      else if (p) fp++;
      else if (d.y) fn++;
      else tn++;
    }
    return { tp, fp, fn, tn };
  };

  const curves = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 100; i++) {
      const t = 1 - i / 100;
      const c = at(t);
      const tpr = c.tp / (c.tp + c.fn || 1);
      const fpr = c.fp / (c.fp + c.tn || 1);
      const prec = c.tp + c.fp ? c.tp / (c.tp + c.fp) : 1;
      pts.push({ t, tpr, fpr, prec, cost: c.fp * cfp + c.fn * cfn });
    }
    let auc = 0;
    let ap = 0;
    for (let i = 1; i < pts.length; i++) {
      auc += (pts[i].fpr - pts[i - 1].fpr) * (pts[i].tpr + pts[i - 1].tpr) / 2;
      ap += (pts[i].tpr - pts[i - 1].tpr) * pts[i].prec;
    }
    const best = pts.reduce((a, b) => (b.cost < a.cost ? b : a));
    return { pts, auc, ap, best };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, cfp, cfn]);

  const c = at(thr);
  const precision = c.tp + c.fp ? c.tp / (c.tp + c.fp) : NaN;
  const recall = c.tp / (c.tp + c.fn || 1);
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  const acc = (c.tp + c.tn) / N;
  const fpr = c.fp / (c.fp + c.tn || 1);
  const cost = c.fp * cfp + c.fn * cfn;

  // histogram
  const BINS = 40;
  const hist = useMemo(() => {
    const pos = new Array(BINS).fill(0);
    const neg = new Array(BINS).fill(0);
    for (const d of data) {
      const b = Math.min(BINS - 1, Math.floor(d.s * BINS));
      (d.y ? pos : neg)[b]++;
    }
    return { pos, neg, max: Math.max(...pos, ...neg) };
  }, [data]);
  const HW = 380;
  const HH = 150;
  const bw = (HW - 20) / BINS;
  const hy = (v: number) => (Math.sqrt(v) / Math.sqrt(hist.max)) * (HH - 25);

  const CS = 170;
  const scenarios = [
    { id: 'balanced', name: 'Balanced classes, threshold 0.5', note: 'With 50/50 classes and a decent model, accuracy, precision and recall all look similar. This is the easy case most tutorials show.', apply: () => { setPrev(0.5); setSep(2.5); setThr(0.5); setCfp(1); setCfn(1); } },
    { id: 'rare', name: 'The accuracy trap: 1% positives', note: 'Only 1% of cases are positive. Drag the threshold to 1.0 (predict "negative" for everyone): accuracy is still ~99% while recall is **0**. ROC-AUC stays high too; look at **PR-AUC** and precision instead.', apply: () => { setPrev(0.01); setSep(2.5); setThr(0.5); setCfp(1); setCfn(1); } },
    { id: 'screening', name: 'Cancer screening: favour recall', note: 'A missed case costs 50× a false alarm. The cost-optimal threshold (green marker) drops far below 0.5: you accept many false positives to catch nearly every real case.', apply: () => { setPrev(0.05); setSep(2.5); setCfp(1); setCfn(50); setThr(0.15); } },
    { id: 'spam', name: 'Spam filter: favour precision', note: 'Losing a real email (false positive) costs 20× letting spam through. The optimal threshold rises: flag only when very confident.', apply: () => { setPrev(0.3); setSep(2.5); setCfp(20); setCfn(1); setThr(0.85); } },
    { id: 'weak', name: 'A weak model (low separation)', note: 'When the score distributions overlap heavily, **no** threshold is good: you can only trade one kind of mistake for the other. ROC-AUC drops towards 0.5. Better features beat threshold tuning.', apply: () => { setPrev(0.2); setSep(0.6); setThr(0.5); setCfp(1); setCfn(1); } },
    { id: 'strong', name: 'A strong model (high separation)', note: 'Well-separated scores give a wide range of thresholds with both high precision and high recall. The ROC curve hugs the top-left corner.', apply: () => { setPrev(0.2); setSep(5); setThr(0.5); setCfp(1); setCfn(1); } },
  ];

  return (
    <div className="pg">
      <div className="pg-main">
        <div className="metrics">
          <Metric label="accuracy" value={`${(acc * 100).toFixed(1)}%`} />
          <Metric label="precision" value={isNaN(precision) ? '—' : precision.toFixed(3)} />
          <Metric label="recall (TPR)" value={recall.toFixed(3)} />
          <Metric label="F1" value={f1.toFixed(3)} />
          <Metric label="false positive rate" value={fpr.toFixed(3)} />
          <Metric label="total cost" value={fmt(cost)} tone={Math.abs(thr - curves.best.t) < 0.02 ? 'good' : undefined} />
        </div>
        <svg className="viz" viewBox={`0 0 ${HW} ${HH}`}>
          {hist.neg.map((v, i) => (
            <rect key={`n${i}`} x={10 + i * bw} y={HH - 15 - hy(v)} width={bw - 1} height={hy(v)} fill="var(--muted)" opacity={0.45} />
          ))}
          {hist.pos.map((v, i) => (
            <rect key={`p${i}`} x={10 + i * bw} y={HH - 15 - hy(v)} width={bw - 1} height={hy(v)} fill="var(--accent2)" opacity={0.65} />
          ))}
          <line x1={10 + thr * (HW - 20)} x2={10 + thr * (HW - 20)} y1={5} y2={HH - 12} stroke="var(--text)" strokeWidth={2} />
          <line x1={10 + curves.best.t * (HW - 20)} x2={10 + curves.best.t * (HW - 20)} y1={5} y2={HH - 12} stroke="var(--good)" strokeDasharray="3 3" />
          <text x={10} y={HH - 2} fontSize="9" fill="var(--muted)">score 0</text>
          <text x={HW - 10} y={HH - 2} fontSize="9" textAnchor="end" fill="var(--muted)">1</text>
          <text x={HW - 12} y={14} fontSize="9" textAnchor="end" fill="var(--accent2)">positives</text>
          <text x={HW - 12} y={26} fontSize="9" textAnchor="end" fill="var(--muted)">negatives</text>
        </svg>
        <div className="viz-cap">Model scores by true class (√-scaled heights). Black line = your threshold, dashed green = the cost-optimal threshold.</div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <table className="md" style={{ borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <tbody>
              <tr>
                <th style={{ padding: 6 }}></th>
                <th style={{ padding: 6 }}>pred +</th>
                <th style={{ padding: 6 }}>pred −</th>
              </tr>
              <tr>
                <th style={{ padding: 6 }}>actual +</th>
                <td style={{ padding: 8, background: 'var(--good-soft)' }}>TP {c.tp}</td>
                <td style={{ padding: 8, background: 'var(--bad-soft)' }}>FN {c.fn}</td>
              </tr>
              <tr>
                <th style={{ padding: 6 }}>actual −</th>
                <td style={{ padding: 8, background: 'var(--bad-soft)' }}>FP {c.fp}</td>
                <td style={{ padding: 8, background: 'var(--good-soft)' }}>TN {c.tn}</td>
              </tr>
            </tbody>
          </table>
          <svg className="viz" viewBox={`0 0 ${CS} ${CS}`} style={{ width: 170 }}>
            <text x={6} y={12} fontSize="9" fill="var(--muted)">ROC · AUC {curves.auc.toFixed(3)}</text>
            <line x1={10} y1={CS - 10} x2={CS - 10} y2={10} stroke="var(--border)" strokeDasharray="3 3" />
            <polyline fill="none" stroke="var(--accent)" strokeWidth={2} points={curves.pts.map((p) => `${10 + p.fpr * (CS - 20)},${CS - 10 - p.tpr * (CS - 20)}`).join(' ')} />
            <circle cx={10 + fpr * (CS - 20)} cy={CS - 10 - recall * (CS - 20)} r={4} fill="var(--accent2)" />
          </svg>
          <svg className="viz" viewBox={`0 0 ${CS} ${CS}`} style={{ width: 170 }}>
            <text x={6} y={12} fontSize="9" fill="var(--muted)">PR · AP {curves.ap.toFixed(3)}</text>
            <line x1={10} y1={CS - 10 - prev * (CS - 20)} x2={CS - 10} y2={CS - 10 - prev * (CS - 20)} stroke="var(--border)" strokeDasharray="3 3" />
            <polyline fill="none" stroke="var(--accent)" strokeWidth={2} points={curves.pts.map((p) => `${10 + p.tpr * (CS - 20)},${CS - 10 - p.prec * (CS - 20)}`).join(' ')} />
            {!isNaN(precision) && <circle cx={10 + recall * (CS - 20)} cy={CS - 10 - precision * (CS - 20)} r={4} fill="var(--accent2)" />}
          </svg>
        </div>
      </div>
      <div className="pg-side">
        <Box title="Controls">
          <Slider label="threshold" value={thr} min={0} max={1} step={0.01} onChange={setThr} />
          <Slider label="class separation (model quality)" value={sep} min={0} max={6} step={0.1} onChange={setSep} />
          <Slider label="positive rate" value={prev} min={0.01} max={0.5} step={0.01} onChange={setPrev} format={(v) => `${Math.round(v * 100)}%`} />
          <Slider label="cost of a false positive" value={cfp} min={1} max={50} onChange={setCfp} />
          <Slider label="cost of a false negative" value={cfn} min={1} max={50} onChange={setCfn} />
          <button className="btn small" onClick={() => setThr(curves.best.t)}>
            Jump to cost-optimal threshold ({curves.best.t.toFixed(2)})
          </button>
        </Box>
        <Scenarios pg="metrics" items={scenarios} />
      </div>
    </div>
  );
}
