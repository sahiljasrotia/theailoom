import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { topicBySlug } from '../content';
import ExplainerView from '../explainers/ExplainerView';
import { EXPLAINERS, explainerById } from '../explainers/registry';
import { transcriptOf } from '../explainers/transcript';
import { PrerenderData, type TranscriptSection } from '../ssr';

/** The narration as text: in the prerendered page from the start, otherwise loaded with the script. */
function Transcript({ id }: { id: string }) {
  const ssr = useContext(PrerenderData).transcript;
  const [sections, setSections] = useState<TranscriptSection[] | null>(ssr?.id === id ? ssr.sections : null);
  useEffect(() => {
    if (sections) return;
    let live = true;
    explainerById
      .get(id)
      ?.load()
      .then((m) => live && setSections(transcriptOf(m.default)))
      .catch(() => {});
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  if (!sections) return null;
  return (
    <details className="transcript card">
      <summary>Read the transcript</summary>
      {sections.map((s, i) => (
        <section key={i}>
          <h3>{s.title}</h3>
          {s.lines.map((l, k) => (
            <p key={k}>{l}</p>
          ))}
        </section>
      ))}
    </details>
  );
}

export function VideoList() {
  const total = EXPLAINERS.reduce((n, v) => n + v.minutes, 0);
  return (
    <div className="page">
      <h1>🎬 Animated videos</h1>
      <p className="lead">
        Each one explains an idea from zero with animation, a voice-over and subtitles. Pause any time, change the speed, or jump between chapters.
      </p>
      <p className="muted">
        {EXPLAINERS.length} videos · about {total} minutes in total. Watch them in order for a guided tour from the history of AI to doing AI research.
      </p>
      <ol className="video-grid">
        {EXPLAINERS.map((v, i) => {
          const t = topicBySlug.get(v.topics[0] ?? v.also?.[0] ?? '');
          return (
            <li key={v.id} className="video-card">
              <Link to={`/videos/${v.id}`} className="video-thumb" aria-label={`Play: ${v.title}`}>
                <span className="video-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="video-play">▶</span>
                <span className="video-len">{v.minutes} min</span>
              </Link>
              <div className="video-body">
                {t && (
                  <span className="muted small">
                    {t.module.emoji} {t.module.title}
                  </span>
                )}
                <h3>
                  <Link to={`/videos/${v.id}`}>{v.title}</Link>
                </h3>
                <p className="muted">{v.blurb}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function Watch() {
  const { id = '' } = useParams();
  const v = explainerById.get(id);
  if (!v) {
    return (
      <div className="page">
        <h1>Video not found</h1>
        <Link to="/videos">← All videos</Link>
      </div>
    );
  }
  const i = EXPLAINERS.indexOf(v);
  const prev = EXPLAINERS[i - 1];
  const next = EXPLAINERS[i + 1];
  return (
    <div className="page watch">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/videos">Videos</Link> / <span>{String(i + 1).padStart(2, '0')}</span>
      </nav>
      <h1>{v.title}</h1>
      <p className="lead">{v.blurb}</p>
      <div className="js-only">
        <ExplainerView key={v.id} id={v.id} />
      </div>
      <p className="nojs-only muted">The animated player needs JavaScript. The full narration is in the transcript below.</p>
      <Transcript key={`t-${v.id}`} id={v.id} />
      <h3>Go deeper</h3>
      <div className="week-topics">
        {v.history && (
          <Link className="chip" to="/history">
            The full timeline →
          </Link>
        )}
        {v.how && (
          <Link className="chip" to={`/history?how=${v.how}`}>
            Read it: How it works →
          </Link>
        )}
        {[...v.topics, ...(v.also ?? [])].map((s) => {
          const t = topicBySlug.get(s);
          return t ? (
            <Link key={s} className="chip" to={`/topic/${s}`}>
              Lesson: {t.title} →
            </Link>
          ) : null;
        })}
      </div>
      <div className="pager">
        {prev ? (
          <Link className="btn" to={`/videos/${prev.id}`}>
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link className="btn primary" to={`/videos/${next.id}`}>
            Next: {next.title} →
          </Link>
        )}
      </div>
    </div>
  );
}
