import { useState, type ReactNode } from 'react';
import { progress, useProgress } from '../store';
import { Inline } from '../components/Markdown';

export function Slider(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  const { label, value, min, max, step = 1, onChange, format } = props;
  return (
    <label className="ctl">
      <span className="ctl-row">
        <span>{label}</span>
        <b>{format ? format(value) : value}</b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

/** Log-scale slider: value is the real number, the range is in log10 space. */
export function LogSlider(props: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; format?: (v: number) => string; allowZero?: boolean }) {
  const { label, value, min, max, onChange, format, allowZero } = props;
  const lo = Math.log10(min);
  const hi = Math.log10(max);
  const pos = value <= 0 ? lo - (hi - lo) / 40 : Math.log10(value);
  return (
    <label className="ctl">
      <span className="ctl-row">
        <span>{label}</span>
        <b>{format ? format(value) : fmt(value)}</b>
      </span>
      <input
        type="range"
        min={allowZero ? lo - (hi - lo) / 40 : lo}
        max={hi}
        step={(hi - lo) / 200}
        value={pos}
        onChange={(e) => {
          const p = Number(e.target.value);
          onChange(allowZero && p < lo ? 0 : Math.pow(10, p));
        }}
      />
    </label>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="ctl">
      <span className="ctl-row">
        <span>{label}</span>
      </span>
      <select value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Metric({ label, value, tone }: { label: string; value: ReactNode; tone?: 'good' | 'bad' }) {
  return (
    <div className={`metric ${tone ?? ''}`}>
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

export function Box({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="pg-box">
      <h5>{title}</h5>
      {children}
    </div>
  );
}

export interface Scenario {
  id: string;
  name: string;
  note: string;
  apply: () => void;
}

export function Scenarios({ pg, items }: { pg: string; items: Scenario[] }) {
  const p = useProgress();
  const [active, setActive] = useState<string | null>(null);
  const tried = p.playgrounds[pg] ?? [];
  const cur = items.find((s) => s.id === active);
  return (
    <Box title={`Break-it scenarios · ${tried.filter((t) => items.some((i) => i.id === t)).length}/${items.length} tried`}>
      <div className="scenarios">
        {items.map((s) => (
          <button
            key={s.id}
            className={`scn ${tried.includes(s.id) ? 'tried' : ''} ${active === s.id ? 'active' : ''}`}
            onClick={() => {
              setActive(s.id);
              progress.triedScenario(pg, s.id);
              s.apply();
            }}
          >
            <span className="ck">{tried.includes(s.id) ? '●' : '○'}</span>
            <span>{s.name}</span>
          </button>
        ))}
      </div>
      {cur && (
        <div className="scn-note">
          <Inline text={cur.note} />
        </div>
      )}
    </Box>
  );
}

export function fmt(v: number, digits = 3): string {
  if (!isFinite(v)) return v > 0 ? '∞' : v < 0 ? '−∞' : 'NaN';
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e5 || a < 1e-3) return v.toExponential(1);
  return Number(v.toPrecision(digits)).toString();
}

/** Deterministic PRNG so scenarios are reproducible. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gauss(r: () => number) {
  const u = Math.max(r(), 1e-12);
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Read a CSS custom property so canvas drawings follow the theme. */
export function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888';
}

export const PALETTE = ['#7c3aed', '#db2777', '#0ea5e9', '#16a34a', '#f59e0b', '#ef4444', '#14b8a6', '#6366f1'];
