import { useEffect, useRef, useState } from 'react';
import { Box, Metric, Scenarios, Slider, fmt } from './ui';

const MAP = ['S....#.', '.##..#.', '.C#....', '..#.##.', '...P..G'];
const R = MAP.length;
const C = MAP[0].length;
const ACTIONS = [
  [-1, 0, '↑'],
  [0, 1, '→'],
  [1, 0, '↓'],
  [0, -1, '←'],
] as const;
const cellAt = (r: number, c: number) => MAP[r]?.[c] ?? '#';
const START = { r: 0, c: 0 };
const REWARD: Record<string, number> = { G: 10, C: 2, P: -10 };
const terminal = (ch: string) => ch === 'G' || ch === 'C' || ch === 'P';

type Q = number[][][];
const zeroQ = (): Q => Array.from({ length: R }, () => Array.from({ length: C }, () => [0, 0, 0, 0]));

function argmaxRandom(v: number[]) {
  const m = Math.max(...v);
  const idx = v.map((x, i) => (x === m ? i : -1)).filter((i) => i >= 0);
  return idx[Math.floor(Math.random() * idx.length)];
}

export default function QLearning() {
  const [alpha, setAlpha] = useState(0.5);
  const [gamma, setGamma] = useState(0.9);
  const [eps, setEps] = useState(0.2);
  const [stepCost, setStepCost] = useState(-0.1);
  const [slip, setSlip] = useState(0);
  const [running, setRunning] = useState(false);
  const [, setTick] = useState(0);
  const q = useRef<Q>(zeroQ());
  const returns = useRef<{ g: number; goal: boolean; coin: boolean }[]>([]);
  const agent = useRef<{ r: number; c: number } | null>(null);
  const watch = useRef<{ r: number; c: number; g: number; steps: number } | null>(null);
  const cfg = useRef({ alpha, gamma, eps, stepCost, slip });
  cfg.current = { alpha, gamma, eps, stepCost, slip };

  const move = (r: number, c: number, a: number) => {
    const { slip: s } = cfg.current;
    const act = Math.random() < s ? Math.floor(Math.random() * 4) : a;
    const nr = r + ACTIONS[act][0];
    const nc = c + ACTIONS[act][1];
    if (nr < 0 || nc < 0 || nr >= R || nc >= C || cellAt(nr, nc) === '#') return { r, c };
    return { r: nr, c: nc };
  };

  /** One Q-learning transition. Returns the reward and whether the episode ended. */
  const transition = (s: { r: number; c: number }) => {
    const { alpha: al, gamma: ga, eps: ep, stepCost: sc } = cfg.current;
    const a = Math.random() < ep ? Math.floor(Math.random() * 4) : argmaxRandom(q.current[s.r][s.c]);
    const n = move(s.r, s.c, a);
    const ch = cellAt(n.r, n.c);
    const rwd = REWARD[ch] ?? sc;
    const done = terminal(ch);
    const target = rwd + (done ? 0 : ga * Math.max(...q.current[n.r][n.c]));
    q.current[s.r][s.c][a] += al * (target - q.current[s.r][s.c][a]);
    return { n, rwd, done, ch };
  };

  const runEpisode = () => {
    let s = { ...START };
    let g = 0;
    let disc = 1;
    let goal = false;
    let coin = false;
    for (let t = 0; t < 100; t++) {
      const { n, rwd, done, ch } = transition(s);
      g += disc * rwd;
      disc *= cfg.current.gamma;
      s = n;
      if (done) {
        goal = ch === 'G';
        coin = ch === 'C';
        break;
      }
    }
    returns.current.push({ g, goal, coin });
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      for (let i = 0; i < 10; i++) runEpisode();
      if (returns.current.length >= 3000) setRunning(false);
      setTick((t) => t + 1);
    }, 60);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const watchStep = () => {
    if (!watch.current) {
      watch.current = { ...START, g: 0, steps: 0 };
      agent.current = { ...START };
      setTick((t) => t + 1);
      return;
    }
    const w = watch.current;
    const { n, rwd, done, ch } = transition(w);
    w.g += rwd;
    w.steps++;
    agent.current = n;
    w.r = n.r;
    w.c = n.c;
    if (done || w.steps >= 100) {
      returns.current.push({ g: w.g, goal: ch === 'G', coin: ch === 'C' });
      watch.current = null;
    }
    setTick((t) => t + 1);
  };

  const [watching, setWatching] = useState(false);
  useEffect(() => {
    if (!watching) return;
    const id = setInterval(() => {
      watchStep();
      if (!watch.current) {
        setWatching(false);
      }
    }, 180);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watching]);

  const reset = () => {
    q.current = zeroQ();
    returns.current = [];
    agent.current = null;
    watch.current = null;
    setRunning(false);
    setWatching(false);
    setTick((t) => t + 1);
  };

  const last = returns.current.slice(-50);
  const avg = last.length ? last.reduce((s, x) => s + x.g, 0) / last.length : NaN;
  const goalRate = last.length ? last.filter((x) => x.goal).length / last.length : NaN;
  const coinRate = last.length ? last.filter((x) => x.coin).length / last.length : NaN;

  const maxAbs = Math.max(1, ...q.current.flat().map((v) => Math.max(...v.map(Math.abs))));

  const apply = (o: { alpha?: number; gamma?: number; eps?: number; stepCost?: number; slip?: number }) => {
    reset();
    setAlpha(o.alpha ?? 0.5);
    setGamma(o.gamma ?? 0.9);
    setEps(o.eps ?? 0.2);
    setStepCost(o.stepCost ?? -0.1);
    setSlip(o.slip ?? 0);
    setTimeout(() => setRunning(true), 30);
  };

  const scenarios = [
    { id: 'learn', name: 'Watch value flow back from the goal', note: 'Run training and watch the colours: cells next to the goal turn green first, then their neighbours, step by step back to the start. Each Bellman update propagates value one step. The arrows show the greedy policy.', apply: () => apply({}) },
    { id: 'greedy', name: 'No exploration (ε = 0)', note: 'With ε = 0 the agent always exploits what it knows. It typically stumbles on the nearby **+2 coin** first, that path becomes "the best known", and it never explores far enough to find the **+10 goal**. Check the coin vs goal rates. (Run it a couple of times: results vary.)', apply: () => apply({ eps: 0, stepCost: -0.05 }) },
    { id: 'myopic', name: 'Short-sighted agent (γ = 0.5)', note: 'With γ = 0.5, a reward 9 steps away is worth 0.5⁹ ≈ 0.002 of its value, so the distant +10 is almost worthless compared with the nearby +2. The agent rationally settles for the coin. The discount factor encodes **how much the future matters**.', apply: () => apply({ gamma: 0.5 }) },
    { id: 'farsighted', name: 'Far-sighted agent (γ = 0.99)', note: 'With γ close to 1 the +10 goal clearly beats the +2 coin, and the policy routes around the walls to reach it.', apply: () => apply({ gamma: 0.99 }) },
    { id: 'slippery', name: 'Slippery floor (30% random moves)', note: 'When moves randomly slip, walking right next to the pit is risky. The learned policy keeps a safer distance and the values become lower and noisier: RL learns to handle **uncertainty**, not just shortest paths.', apply: () => apply({ slip: 0.3, gamma: 0.95 }) },
    { id: 'alpha', name: 'Learning rate α = 1 with slippery moves', note: 'α = 1 overwrites each Q-value with the latest single sample. In a noisy (slippery) world the values thrash around instead of averaging, and performance becomes erratic. Smaller α averages over many experiences.', apply: () => apply({ alpha: 1, slip: 0.3 }) },
  ];

  const W = returns.current.length;
  const chart = (() => {
    const pts: number[] = [];
    const arr = returns.current;
    const step = Math.max(1, Math.floor(arr.length / 120));
    for (let i = 0; i < arr.length; i += step) {
      const win = arr.slice(Math.max(0, i - 25), i + 1);
      pts.push(win.reduce((s, x) => s + x.g, 0) / win.length);
    }
    return pts;
  })();

  return (
    <div className="pg">
      <div className="pg-main">
        <div className="pg-toolbar">
          <button className="btn small primary" onClick={() => { setWatching(false); setRunning(!running); }}>
            {running ? '❚❚ Pause' : '▶ Train (fast)'}
          </button>
          <button className="btn small" onClick={() => { setRunning(false); setWatching(!watching); }}>
            {watching ? '❚❚ Stop watching' : '👁 Watch one episode'}
          </button>
          <button className="btn small" onClick={reset}>
            ↺ Reset Q-table
          </button>
        </div>
        <div className="metrics">
          <Metric label="episodes" value={W} />
          <Metric label="avg return (last 50)" value={fmt(avg)} />
          <Metric label="reach goal +10" value={isNaN(goalRate) ? '—' : `${Math.round(goalRate * 100)}%`} tone={goalRate > 0.7 ? 'good' : undefined} />
          <Metric label="take coin +2" value={isNaN(coinRate) ? '—' : `${Math.round(coinRate * 100)}%`} />
        </div>
        <div className="grid-world" style={{ gridTemplateColumns: `repeat(${C}, 54px)` }}>
          {MAP.flatMap((row, r) =>
            [...row].map((ch, c) => {
              const v = q.current[r][c];
              const best = Math.max(...v);
              const isAgent = agent.current && agent.current.r === r && agent.current.c === c;
              const bg =
                ch === '#'
                  ? 'var(--text)'
                  : ch === 'G'
                    ? '#16a34a'
                    : ch === 'P'
                      ? '#dc2626'
                      : ch === 'C'
                        ? '#f59e0b'
                        : best >= 0
                          ? `rgba(22,163,74,${Math.min(0.85, best / maxAbs)})`
                          : `rgba(220,38,38,${Math.min(0.85, -best / maxAbs)})`;
              const label = ch === 'G' ? 'GOAL +10' : ch === 'P' ? 'PIT −10' : ch === 'C' ? 'COIN +2' : ch === 'S' ? 'start' : '';
              return (
                <div key={`${r}-${c}`} className="gw-cell" style={{ background: bg, color: terminal(ch) ? '#fff' : 'var(--text)' }}>
                  {ch !== '#' && !terminal(ch) && v.some((x) => x !== 0) && <span className="arrow">{ACTIONS[v.indexOf(best)][2]}</span>}
                  {label && <span style={{ position: 'absolute', bottom: 2, fontSize: '0.6rem', fontWeight: 700 }}>{label}</span>}
                  {ch !== '#' && !terminal(ch) && v.some((x) => x !== 0) && <span style={{ position: 'absolute', top: 2, right: 4, fontSize: '0.58rem' }}>{best.toFixed(1)}</span>}
                  {isAgent && <span style={{ position: 'absolute', fontSize: '1.4rem' }}>🤖</span>}
                </div>
              );
            }),
          )}
        </div>
        <div className="viz-cap">Cell colour = best Q-value (green positive, red negative); arrow = greedy action; number = max Q.</div>
        {chart.length > 1 && (
          <svg className="viz" viewBox="0 0 380 110">
            <text x={6} y={12} fontSize="9" fill="var(--muted)">return per episode (moving average)</text>
            {(() => {
              const mn = Math.min(...chart, -1);
              const mx = Math.max(...chart, 1);
              const y = (v: number) => 100 - ((v - mn) / (mx - mn)) * 80;
              return (
                <>
                  <line x1={10} x2={370} y1={y(0)} y2={y(0)} stroke="var(--border)" />
                  <polyline fill="none" stroke="var(--accent)" strokeWidth={2} points={chart.map((v, i) => `${10 + (i / (chart.length - 1)) * 360},${y(v)}`).join(' ')} />
                </>
              );
            })()}
          </svg>
        )}
      </div>
      <div className="pg-side">
        <Box title="Hyperparameters">
          <Slider label="learning rate α" value={alpha} min={0.05} max={1} step={0.05} onChange={setAlpha} />
          <Slider label="discount γ" value={gamma} min={0} max={0.99} step={0.01} onChange={setGamma} />
          <Slider label="exploration ε" value={eps} min={0} max={1} step={0.05} onChange={setEps} />
          <Slider label="reward per step" value={stepCost} min={-1} max={0} step={0.05} onChange={setStepCost} />
          <Slider label="slip probability" value={slip} min={0} max={0.5} step={0.05} onChange={setSlip} />
        </Box>
        <Scenarios pg="q-learning" items={scenarios} />
      </div>
    </div>
  );
}
