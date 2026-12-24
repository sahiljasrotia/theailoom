import { Link } from 'react-router-dom';
import { topicBySlug } from '../content';
import { roadmap } from '../content/roadmap';
import { progress, useProgress } from '../store';

export default function Roadmap() {
  const p = useProgress();
  const total = roadmap.reduce((n, w) => n + w.tasks.length, 0);
  const done = roadmap.reduce((n, w) => n + w.tasks.filter((_, i) => p.roadmap[`${w.week}-${i}`]).length, 0);

  return (
    <div className="page">
      <h1>{roadmap.length}-week roadmap: AI from zero to production</h1>
      <p className="lead">
        About 6–8 hours a week. Each week pairs lessons with something to build, because you only really learn ML by training models and
        watching them fail.
      </p>
      <div className="card">
        <div className="bar-label">
          <span>Roadmap tasks done</span>
          <span>
            {done}/{total}
          </span>
        </div>
        <div className="bar">
          <div style={{ width: `${(done / total) * 100}%` }} />
        </div>
      </div>
      <div className="timeline">
        {roadmap.map((w) => (
          <div key={w.week} className="week">
            <div className="week-badge">
              <span>Week</span>
              <b>{w.week}</b>
            </div>
            <div className="week-body card">
              <div className="week-phase">{w.phase}</div>
              <h3>{w.title}</h3>
              <p className="muted">{w.goal}</p>
              <div className="week-topics">
                {w.topics.map((s) => {
                  const t = topicBySlug.get(s);
                  return t ? (
                    <Link key={s} to={`/topic/${s}`} className={`chip ${p.completed[s] ? 'done' : ''}`}>
                      {p.completed[s] ? '✓ ' : ''}
                      {t.title}
                    </Link>
                  ) : null;
                })}
              </div>
              <ul className="checklist">
                {w.tasks.map((task, i) => {
                  const id = `${w.week}-${i}`;
                  return (
                    <li key={id}>
                      <label>
                        <input type="checkbox" checked={!!p.roadmap[id]} onChange={() => progress.toggleRoadmap(id)} />
                        <span>{task}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              <div className="week-build">
                <b>Build:</b> {w.build}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
