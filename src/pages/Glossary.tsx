import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useClientSearchParams } from '../ssr';
import { glossary } from '../content/glossary';
import { topicBySlug } from '../content';
import { Inline } from '../components/Markdown';

export default function Glossary() {
  const [params] = useClientSearchParams();
  const [typed, setQ] = useState<string | null>(null);
  const q = typed ?? params.get('q') ?? '';
  const s = q.toLowerCase();
  const items = [...glossary]
    .sort((a, b) => a.term.localeCompare(b.term))
    .filter((g) => !s || g.term.toLowerCase().includes(s) || g.def.toLowerCase().includes(s));

  return (
    <div className="page">
      <h1>Glossary</h1>
      <p className="lead">{glossary.length} AI terms in plain English, each linked to the lesson that teaches it.</p>
      <input className="input wide" placeholder="Search terms…" value={q} onChange={(e) => setQ(e.target.value)} />
      <dl className="glossary">
        {items.map((g) => {
          const t = g.topic ? topicBySlug.get(g.topic) : undefined;
          return (
            <div key={g.term} className="gl-item">
              <dt>{g.term}</dt>
              <dd>
                <Inline text={g.def} />
                {t && (
                  <Link to={`/topic/${t.slug}`} className="small-link">
                    {' '}
                    → {t.title}
                  </Link>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
