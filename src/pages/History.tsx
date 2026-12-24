import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useClientSearchParams } from '../ssr';
import { topicBySlug } from '../content';
import { eras, eventCount, historyUpdated, kindLabel, type EventKind } from '../content/history';
import { explainerById, explainers } from '../content/howItWorks';
import { Inline, Markdown } from '../components/Markdown';
import { playgrounds } from '../playgrounds';
import VideoSection from '../explainers/VideoSection';
import { EXPLAINERS, videoForHow } from '../explainers/registry';

function TopicLinks({ slugs }: { slugs: string[] }) {
  return (
    <div className="week-topics">
      {slugs.map((s) => {
        const t = topicBySlug.get(s);
        return t ? (
          <Link key={s} to={`/topic/${s}`} className="chip">
            {t.title} →
          </Link>
        ) : null;
      })}
    </div>
  );
}

function Timeline({ initial }: { initial: string }) {
  const [kind, setKind] = useState<EventKind | 'all'>('all');
  const [q, setQ] = useState(initial);
  const s = q.trim().toLowerCase();
  const shown = eras
    .map((e) => ({ ...e, events: e.events.filter((v) => (kind === 'all' || v.kind === kind) && (!s || `${v.date} ${v.title} ${v.what} ${v.why}`.toLowerCase().includes(s))) }))
    .filter((e) => e.events.length > 0);
  const filtered = kind !== 'all' || s !== '';
  const story = EXPLAINERS.find((v) => v.history);

  return (
    <>
      <div className="filters">
        <input className="input" placeholder="Search events…" aria-label="Search events" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" aria-label="Type of event" value={kind} onChange={(e) => setKind(e.target.value as EventKind | 'all')}>
          <option value="all">All types</option>
          {Object.entries(kindLabel).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {story && !filtered && <VideoSection v={story} label={`🎬 Watch the story in ${story.minutes} minutes`} />}
      <nav className="week-topics" aria-label="Jump to an era">
        {shown.map((e) => (
          <button key={e.id} className="chip" onClick={() => document.getElementById(`era-${e.id}`)?.scrollIntoView({ behavior: 'smooth' })}>
            {e.years}
          </button>
        ))}
      </nav>
      {shown.length === 0 && <p className="muted">No events match. Try another word or type.</p>}
      {shown.map((e) => (
        <section key={e.id} id={`era-${e.id}`} className="era">
          <div className="week-phase">{e.years}</div>
          <h2>{e.title}</h2>
          {!filtered && (
            <p>
              <Inline text={e.summary} />
            </p>
          )}
          <ol className="events">
            {e.events.map((v) => {
              const t = v.topic ? topicBySlug.get(v.topic) : undefined;
              return (
                <li key={v.title} className={`event k-${v.kind}`}>
                  <div className="event-date">{v.date}</div>
                  <div className="card event-body">
                    <span className="event-kind">{kindLabel[v.kind]}</span>
                    <h3>{v.title}</h3>
                    <p>
                      <Inline text={v.what} />
                    </p>
                    <p className="event-why">
                      <b>Why it mattered:</b> <Inline text={v.why} />
                    </p>
                    {(t || v.source) && (
                      <div className="event-links">
                        {t && <Link to={`/topic/${t.slug}`}>Learn it: {t.title} →</Link>}
                        {v.source && (
                          <a href={v.source.url} target="_blank" rel="noreferrer">
                            Source: {v.source.label} ↗
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          {!filtered && (
            <div className="era-lesson">
              <b>What this era teaches:</b> <Inline text={e.lesson} />
            </div>
          )}
        </section>
      ))}
      <p className="muted">Timeline last checked on {historyUpdated}. It is a selection, not a complete record.</p>
    </>
  );
}

function HowItWorks({ id, onPick }: { id: string; onPick: (id: string) => void }) {
  const cur = explainerById.get(id) ?? explainers[0];
  const i = explainers.indexOf(cur);
  const Pg = cur.playground ? playgrounds[cur.playground] : undefined;
  const next = explainers[i + 1];
  const video = videoForHow(cur.id);
  return (
    <>
      <nav className="how-steps" aria-label="Explanations">
        {explainers.map((e, j) => (
          <button key={e.id} className={e.id === cur.id ? 'on' : ''} aria-current={e.id === cur.id ? 'step' : undefined} onClick={() => onPick(e.id)}>
            <b>{j + 1}</b> {e.title}
          </button>
        ))}
      </nav>
      {video && <VideoSection key={cur.id} v={video} />}
      <article className="card how-card">
        <h2>{cur.title}</h2>
        <p className="lead">{cur.question}</p>
        <Markdown text={cur.body} />
        <h4>Go deeper</h4>
        <TopicLinks slugs={cur.topics} />
      </article>
      {Pg && (
        <section className="playground">
          <h3>{cur.playgroundName}</h3>
          <Pg key={cur.id} />
        </section>
      )}
      <div className="how-next">
        {next ? (
          <button className="btn primary" onClick={() => onPick(next.id)}>
            Next: {next.title} →
          </button>
        ) : (
          <Link className="btn primary" to="/topic/what-is-ai">
            Start the lessons →
          </Link>
        )}
      </div>
    </>
  );
}

export default function History() {
  const [params, setParams] = useClientSearchParams();
  const how = params.get('how');
  const pick = (id: string | null) => {
    setParams(id ? { how: id } : {});
    window.scrollTo(0, 0);
  };
  return (
    <div className="page history">
      <h1>The story of AI, and how it works</h1>
      <p className="lead">
        From an 18th-century essay on probability to today’s AI agents: {eventCount} turning points, and plain explanations of the machinery behind them.
      </p>
      <div className="hseg" role="tablist" aria-label="History sections">
        <button role="tab" aria-selected={how === null} className={how === null ? 'on' : ''} onClick={() => pick(null)}>
          Timeline
        </button>
        <button role="tab" aria-selected={how !== null} className={how !== null ? 'on' : ''} onClick={() => how === null && pick(explainers[0].id)}>
          How it works
        </button>
      </div>
      {how === null ? <Timeline key={params.get('q') ?? ''} initial={params.get('q') ?? ''} /> : <HowItWorks id={how} onPick={pick} />}
    </div>
  );
}
