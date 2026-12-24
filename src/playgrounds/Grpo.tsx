import { useState } from 'react';
import { Box, Check, Metric, Scenarios, Slider, fmt } from './ui';

const MAXG = 8;

export default function Grpo() {
  const [G, setG] = useState(4);
  const [rewards, setRewards] = useState<number[]>([1, 0, 0, 1, 0, 0, 0, 0]);
  const [useStd, setUseStd] = useState(true);
  const [sampleStd, setSampleStd] = useState(false);
  const [eps, setEps] = useState(0.2);
  const [ratio, setRatio] = useState(1.0);

  const r = rewards.slice(0, G);
  const mean = r.reduce((s, x) => s + x, 0) / G;
  const varPop = r.reduce((s, x) => s + (x - mean) ** 2, 0) / G;
  const std = Math.sqrt(sampleStd && G > 1 ? (varPop * G) / (G - 1) : varPop);
  const adv = r.map((x) => (useStd ? (x - mean) / (std + 1e-4) : x - mean));
  const signal = adv.reduce((s, a) => s + Math.abs(a), 0);
  const up = adv.filter((a) => a > 1e-6).length;
  const scale = Math.max(3, ...adv.map((a) => Math.abs(a)));

  const clip = (x: number) => Math.min(1 + eps, Math.max(1 - eps, x));
  const obj = (x: number, A: number) => Math.min(x * A, clip(x) * A);
  const flowsPos = ratio <= 1 + eps;
  const flowsNeg = ratio >= 1 - eps;

  const W = 380;
  const H = 200;
  const sx = (x: number) => 30 + (x / 2) * (W - 45);
  const sy = (y: number) => H / 2 - (y / 2.2) * (H / 2 - 16);
  const curve = (A: number) =>
    Array.from({ length: 201 }, (_, i) => {
      const x = (2 * i) / 200;
      return `${sx(x)},${sy(obj(x, A))}`;
    }).join(' ');

  const setR = (i: number, v: number) => setRewards((rs) => rs.map((x, j) => (j === i ? v : x)));
  const preset = (g: number, rs: number[], std = true) => {
    setG(g);
    setRewards([...rs, ...new Array(MAXG - rs.length).fill(0)]);
    setUseStd(std);
    setSampleStd(false);
  };

  const scenarios = [
    { id: 'mixed', name: 'Two right, two wrong', note: 'Rewards [1, 0, 0, 1]: mean 0.5, std 0.5, so the correct answers get **+1** and the wrong ones **−1**. Every token of a correct answer is pushed up by the same amount.', apply: () => preset(4, [1, 0, 0, 1]) },
    { id: 'same', name: 'All answers correct: no signal', note: 'When every answer gets the same reward, every advantage is **0** and this prompt teaches nothing. The same happens when all are wrong. That is why GRPO training filters or resamples prompts that are too easy or too hard.', apply: () => preset(4, [1, 1, 1, 1]) },
    { id: 'rare', name: 'One success in eight', note: 'A rare success gets a large push (≈ +2.65) while each failure gets a small one (≈ −0.38). The model learns most from the answers that beat its own average.', apply: () => preset(8, [1, 0, 0, 0, 0, 0, 0, 0]) },
    { id: 'nostd', name: 'Drop the std normalisation', note: 'Same rewards as "one success in eight" with std division switched off (as in Dr. GRPO): advantages are just r − mean, +0.875 and −0.125. Dividing by a small std inflates the weight of prompts the model almost always gets right or wrong.', apply: () => preset(8, [1, 0, 0, 0, 0, 0, 0, 0], false) },
    { id: 'graded', name: 'Tiny reward differences get amplified', note: 'Partial-credit rewards that barely differ (0.80–0.95). With std normalisation those small, possibly noisy, differences are stretched to roughly ±1.3: a reward model’s noise becomes a strong signal. Turn off std to compare.', apply: () => preset(4, [0.9, 0.8, 0.85, 0.95]) },
    { id: 'clippos', name: 'PPO clip: good answer already boosted', note: 'Ratio 1.5 with ε = 0.2. For A > 0 the objective is flat beyond 1.2 (purple line), so the **gradient is zero**: the update has already made this answer more likely enough.', apply: () => { setEps(0.2); setRatio(1.5); } },
    { id: 'clipneg', name: 'PPO clip: bad answer got more likely', note: 'Same ratio 1.5, but look at the pink A < 0 line: it keeps falling, **not clipped**. If an update accidentally made a bad answer more likely, PPO still applies the full penalty. The min() makes the objective pessimistic.', apply: () => { setEps(0.2); setRatio(1.5); } },
  ];

  return (
    <div className="pg">
      <div className="pg-main">
        <div className="metrics">
          <Metric label="group mean reward" value={fmt(mean)} />
          <Metric label={`std (${sampleStd ? 'sample' : 'population'})`} value={fmt(std)} />
          <Metric label="learning signal Σ|Â|" value={fmt(signal)} tone={signal < 1e-3 ? 'bad' : 'good'} />
          <Metric label="answers pushed up" value={`${up} / ${G}`} />
        </div>
        <div className="grpo-rows">
          {r.map((x, i) => {
            const a = adv[i];
            const w = (Math.abs(a) / scale) * 50;
            return (
              <div className="grpo-row" key={i}>
                <span>answer {i + 1}</span>
                <input type="range" min={0} max={1} step={0.05} value={x} onChange={(e) => setR(i, Number(e.target.value))} aria-label={`reward of answer ${i + 1}`} />
                <b>r = {fmt(x, 2)}</b>
                <div className="grpo-bar" title={`advantage ${fmt(a)}`}>
                  <span style={{ left: a >= 0 ? '50%' : `${50 - w}%`, width: `${w}%`, background: a >= 0 ? 'var(--good)' : 'var(--bad)' }} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="viz-cap">Slide each answer’s reward. Bars show the group-relative advantage Â (green pushes the answer’s tokens up, red pushes them down). Values: {adv.map((a) => fmt(a, 2)).join(', ')}</div>

        <svg className="viz" viewBox={`0 0 ${W} ${H}`}>
          <text x={6} y={12} fontSize="9" fill="var(--muted)">PPO clipped objective vs ratio ρ = π_new / π_old</text>
          <line x1={sx(0)} x2={sx(2)} y1={sy(0)} y2={sy(0)} stroke="var(--border)" />
          <rect x={sx(1 - eps)} width={sx(1 + eps) - sx(1 - eps)} y={14} height={H - 30} fill="var(--accent)" opacity={0.07} />
          <polyline points={curve(1)} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
          <polyline points={curve(-1)} fill="none" stroke="var(--accent2)" strokeWidth={2.5} />
          <line x1={sx(ratio)} x2={sx(ratio)} y1={14} y2={H - 16} stroke="var(--text)" strokeDasharray="3 3" />
          <circle cx={sx(ratio)} cy={sy(obj(ratio, 1))} r={4} fill="var(--accent)" />
          <circle cx={sx(ratio)} cy={sy(obj(ratio, -1))} r={4} fill="var(--accent2)" />
          {[0, 0.5, 1, 1.5, 2].map((x) => (
            <text key={x} x={sx(x)} y={H - 4} fontSize="9" textAnchor="middle" fill="var(--muted)">
              {x}
            </text>
          ))}
          <text x={W - 10} y={28} fontSize="9" textAnchor="end" fill="var(--accent)">A = +1</text>
          <text x={W - 10} y={H - 22} fontSize="9" textAnchor="end" fill="var(--accent2)">A = −1</text>
        </svg>
        <div className="metrics">
          <Metric label="A = +1: objective" value={fmt(obj(ratio, 1))} />
          <Metric label="A = +1: gradient" value={flowsPos ? 'flows' : 'zero (clipped)'} tone={flowsPos ? 'good' : 'bad'} />
          <Metric label="A = −1: objective" value={fmt(obj(ratio, -1))} />
          <Metric label="A = −1: gradient" value={flowsNeg ? 'flows' : 'zero (clipped)'} tone={flowsNeg ? 'good' : 'bad'} />
        </div>
      </div>
      <div className="pg-side">
        <Box title="GRPO group">
          <Slider label="group size G" value={G} min={2} max={MAXG} onChange={setG} />
          <Check label="divide by std (standard GRPO)" checked={useStd} onChange={setUseStd} />
          <Check label="use sample std (N − 1)" checked={sampleStd} onChange={setSampleStd} />
        </Box>
        <Box title="PPO clipping">
          <Slider label="clip range ε" value={eps} min={0.05} max={0.5} step={0.05} onChange={setEps} />
          <Slider label="ratio ρ" value={ratio} min={0} max={2} step={0.05} onChange={setRatio} />
        </Box>
        <Scenarios pg="grpo" items={scenarios} />
      </div>
    </div>
  );
}
