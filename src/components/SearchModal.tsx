import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { allTopics } from '../content';
import { glossary } from '../content/glossary';
import { eras } from '../content/history';
import { explainers } from '../content/howItWorks';

interface Hit {
  kind: 'Topic' | 'Question' | 'Term' | 'History';
  title: string;
  sub: string;
  to: string;
}

export function SearchModal({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const nav = useNavigate();
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => input.current?.focus(), []);

  const hits = useMemo<Hit[]>(() => {
    const s = q.trim().toLowerCase();
    if (!s) return allTopics.slice(0, 8).map((t) => ({ kind: 'Topic', title: t.title, sub: t.module.title, to: `/topic/${t.slug}` }));
    const out: Hit[] = [];
    for (const t of allTopics) {
      const hay = `${t.title} ${t.summary} ${t.tags.join(' ')}`.toLowerCase();
      if (hay.includes(s)) out.push({ kind: 'Topic', title: t.title, sub: t.module.title, to: `/topic/${t.slug}` });
    }
    for (const g of glossary) {
      if (g.term.toLowerCase().includes(s)) out.push({ kind: 'Term', title: g.term, sub: g.def.slice(0, 90), to: `/glossary?q=${encodeURIComponent(g.term)}` });
    }
    for (const e of explainers) {
      if (`${e.title} ${e.question}`.toLowerCase().includes(s)) out.push({ kind: 'History', title: e.title, sub: e.question, to: `/history?how=${e.id}` });
    }
    for (const era of eras) {
      for (const v of era.events) {
        if (`${v.date} ${v.title}`.toLowerCase().includes(s)) out.push({ kind: 'History', title: `${v.date}: ${v.title}`, sub: era.title, to: `/history?q=${encodeURIComponent(v.title)}` });
      }
    }
    for (const t of allTopics) {
      for (const qa of t.questions) {
        if (qa.q.toLowerCase().includes(s)) out.push({ kind: 'Question', title: qa.q, sub: t.title, to: `/topic/${t.slug}?step=questions` });
      }
    }
    return out.slice(0, 30);
  }, [q]);

  const go = (h: Hit) => {
    nav(h.to);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Search">
        <input
          ref={input}
          className="search-input"
          placeholder="Search topics, questions, terms: try “attention”, “overfitting”, “rag”…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setSel(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setSel((x) => Math.min(x + 1, hits.length - 1));
            }
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              setSel((x) => Math.max(x - 1, 0));
            }
            if (e.key === 'Enter' && hits[sel]) go(hits[sel]);
          }}
        />
        <ul className="search-hits">
          {hits.length === 0 && <li className="muted pad">No matches.</li>}
          {hits.map((h, i) => (
            <li key={i} className={i === sel ? 'sel' : ''} onMouseEnter={() => setSel(i)} onClick={() => go(h)}>
              <span className={`kind kind-${h.kind}`}>{h.kind}</span>
              <span className="hit-main">
                <span className="hit-title">{h.title}</span>
                <span className="hit-sub">{h.sub}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
