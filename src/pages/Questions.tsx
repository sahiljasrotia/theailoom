import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { allTopics, modules } from '../content';
import type { Level } from '../content/types';
import { Inline, Markdown } from '../components/Markdown';

const levels: (Level | 'All')[] = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];

export default function Questions() {
  const [mod, setMod] = useState('all');
  const [lvl, setLvl] = useState<Level | 'All'>('All');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const items = useMemo(() => {
    const s = q.toLowerCase();
    return allTopics
      .filter((t) => mod === 'all' || t.module.id === mod)
      .flatMap((t) => t.questions.map((qa, i) => ({ ...qa, topic: t, id: `${t.slug}-${i}` })))
      .filter((x) => lvl === 'All' || x.level === lvl)
      .filter((x) => !s || x.q.toLowerCase().includes(s) || x.a.toLowerCase().includes(s));
  }, [mod, lvl, q]);

  return (
    <div className="page">
      <h1>Interview questions</h1>
      <p className="lead">Every question from every topic, with model answers. Try to answer out loud before you reveal.</p>
      <div className="filters">
        <input className="input" placeholder="Filter questions…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={mod} onChange={(e) => setMod(e.target.value)}>
          <option value="all">All modules</option>
          {modules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.emoji} {m.title}
            </option>
          ))}
        </select>
        <div className="seg">
          {levels.map((l) => (
            <button key={l} className={l === lvl ? 'active' : ''} onClick={() => setLvl(l)}>
              {l}
            </button>
          ))}
        </div>
      </div>
      <p className="muted">{items.length} questions</p>
      <div className="qa-list">
        {items.map((x) => (
          <div key={x.id} className={`qa ${open[x.id] ? 'open' : ''}`}>
            <button className="qa-q" onClick={() => setOpen({ ...open, [x.id]: !open[x.id] })}>
              <span className={`lvl lvl-${x.level}`}>{x.level}</span>
              <span className="qa-text">
                <Inline text={x.q} />
                <small className="muted"> · {x.topic.title}</small>
              </span>
              <span className="chev">{open[x.id] ? '−' : '+'}</span>
            </button>
            <div className="qa-a">
              <Markdown text={x.a} />
              <Link to={`/topic/${x.topic.slug}`} className="small-link">
                Go to the lesson →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
