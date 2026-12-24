import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { allTopics, topicBySlug } from '../content';
import type { QA, QuizItem } from '../content/types';
import { Inline, Markdown } from '../components/Markdown';
import { progress, useProgress } from '../store';
import { playgrounds } from '../playgrounds';
import VideoSection from '../explainers/VideoSection';
import { moreVideosForTopic, videoForTopic } from '../explainers/registry';

function QuestionList({ items }: { items: QA[] }) {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  return (
    <div className="qa-list">
      {items.map((qa, i) => (
        <div key={i} className={`qa ${open[i] ? 'open' : ''}`}>
          <button className="qa-q" onClick={() => setOpen({ ...open, [i]: !open[i] })}>
            <span className={`lvl lvl-${qa.level}`}>{qa.level}</span>
            <span className="qa-text">
              <Inline text={qa.q} />
            </span>
            <span className="chev">{open[i] ? '−' : '+'}</span>
          </button>
          {/* always in the page (readable without JavaScript); CSS hides closed answers */}
          <div className="qa-a">
            <Markdown text={qa.a} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Quiz({ items, slug }: { items: QuizItem[]; slug?: string }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const answered = Object.keys(picked).length;
  const score = items.reduce((n, it, i) => n + (picked[i] === it.answer ? 1 : 0), 0);

  useEffect(() => {
    if (slug && answered === items.length) progress.recordQuiz(slug, score);
  }, [answered, items.length, score, slug]);

  return (
    <div className="quiz">
      {items.map((it, i) => (
        <div key={i} className="quiz-item">
          <div className="quiz-q">
            <b>{i + 1}.</b> <Inline text={it.q} />
          </div>
          <div className="quiz-opts">
            {it.options.map((o, j) => {
              const isPicked = picked[i] === j;
              const reveal = picked[i] !== undefined;
              const cls = reveal ? (j === it.answer ? 'right' : isPicked ? 'wrong' : 'dim') : '';
              return (
                <button key={j} className={`opt ${cls}`} disabled={reveal} onClick={() => setPicked({ ...picked, [i]: j })}>
                  <Inline text={o} />
                </button>
              );
            })}
          </div>
          {picked[i] !== undefined && (
            <div className={`explain ${picked[i] === it.answer ? 'ok' : 'bad'}`}>
              {picked[i] === it.answer ? '✓ Correct. ' : '✗ Not quite. '}
              <Inline text={it.explain} />
            </div>
          )}
        </div>
      ))}
      <div className="quiz-foot">
        {answered === items.length ? (
          <>
            <b>
              Score: {score}/{items.length}
            </b>
            <button className="btn small" onClick={() => setPicked({})}>
              Retry
            </button>
          </>
        ) : (
          <span className="muted">
            {answered}/{items.length} answered
          </span>
        )}
      </div>
    </div>
  );
}

export default function TopicPage() {
  const { slug = '' } = useParams();
  const [search] = useSearchParams();
  const t = topicBySlug.get(slug);
  const p = useProgress();
  const [step, setStep] = useState(0);
  const [showAll, setShowAll] = useState(false);

  const steps = t
    ? [
        ...t.steps.map((s) => ({ title: s.title, kind: 'lesson' as const, body: s.body })),
        { title: 'Interview questions', kind: 'questions' as const, body: '' },
        { title: 'Check yourself', kind: 'quiz' as const, body: '' },
      ]
    : [];

  useEffect(() => {
    if (!t) return;
    setStep(search.get('step') === 'questions' ? steps.length - 2 : 0);
    setShowAll(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') setStep((s) => Math.min(s + 1, steps.length - 1));
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(s - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [steps.length]);

  if (!t) {
    return (
      <div className="page">
        <h1>Topic not found</h1>
        <Link to="/">← Back to topics</Link>
      </div>
    );
  }

  const prev = allTopics[t.index - 1];
  const next = allTopics[t.index + 1];
  const Playground = t.playground ? playgrounds[t.playground] : undefined;
  const done = !!p.completed[t.slug];
  const video = videoForTopic(t.slug);
  const more = moreVideosForTopic(t.slug);

  const renderStep = (i: number) => {
    const s = steps[i];
    return (
      <section key={i} className={`lesson-step ${i === step ? 'current' : ''}`}>
        <h2>
          <span className="step-num">{i + 1}</span>
          {s.title}
        </h2>
        {s.kind === 'lesson' && <Markdown text={s.body} />}
        {s.kind === 'questions' && <QuestionList items={t.questions} />}
        {s.kind === 'quiz' && <Quiz items={t.quiz} slug={t.slug} />}
      </section>
    );
  };

  return (
    <div className="page topic">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Topics</Link> / <span>
          {t.module.emoji} {t.module.title}
        </span>
      </nav>
      <header className="topic-head">
        <h1>{t.title}</h1>
        <div className="meta">
          <span className={`lvl lvl-${t.level}`}>{t.level}</span>
          <span>⏱ {t.minutes} min</span>
          <span>❓ {t.questions.length} questions</span>
          {t.playgroundName && <span>🎛 {t.playgroundName}</span>}
          {video && <span>🎬 {video.minutes}-min video</span>}
          {p.quizBest[t.slug] !== undefined && (
            <span>
              🏁 best quiz {p.quizBest[t.slug]}/{t.quiz.length}
            </span>
          )}
        </div>
        <p className="lead">{t.summary}</p>
        <div className="tags">
          {t.tags.map((g) => (
            <span key={g} className="tag">
              {g}
            </span>
          ))}
        </div>
        <button className={`btn js-only ${done ? 'success' : 'primary'}`} onClick={() => progress.toggleComplete(t.slug)}>
          {done ? '✓ Completed' : 'Mark as complete'}
        </button>
      </header>

      {video && <VideoSection key={t.slug} v={video} />}
      {more.length > 0 && (
        <p className="more-videos">
          <span className="muted small">More videos on this:</span>
          {more.map((m) => (
            <Link key={m.id} className="chip" to={`/videos/${m.id}`}>
              🎬 {m.title} · {m.minutes} min
            </Link>
          ))}
        </p>
      )}

      {Playground && (
        <section className="playground card">
          <div className="pg-title">🎛 {t.playgroundName}</div>
          <Playground />
        </section>
      )}

      <section className={`lesson card ${showAll ? 'all-steps' : 'one-step'}`}>
        <div className="lesson-bar">
          <span className="muted">
            IN THIS LESSON · Step {step + 1} of {steps.length} · use ← → keys
          </span>
          <button className="btn small ghost js-only" onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Show one step' : 'Show all steps'}
          </button>
        </div>
        {!showAll && (
          <div className="step-tabs js-only">
            {steps.map((s, i) => (
              <button key={i} className={`step-tab ${i === step ? 'active' : ''} ${i < step ? 'past' : ''}`} onClick={() => setStep(i)} title={s.title}>
                <span>{i + 1}</span>
                <em>{s.title}</em>
              </button>
            ))}
          </div>
        )}
        {/* every step is in the page; in one-step mode CSS shows only the current one */}
        {steps.map((_, i) => renderStep(i))}
        {!showAll && (
          <div className="step-nav js-only">
            <button className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
              ← Back
            </button>
            {step < steps.length - 1 ? (
              <button className="btn primary" onClick={() => setStep(step + 1)}>
                Next: {steps[step + 1].title} →
              </button>
            ) : (
              !done && (
                <button className="btn primary" onClick={() => progress.toggleComplete(t.slug)}>
                  Mark topic complete ✓
                </button>
              )
            )}
          </div>
        )}
      </section>

      <nav className="prevnext">
        {prev ? (
          <Link to={`/topic/${prev.slug}`} className="pn">
            <span className="muted">← Previous</span>
            <b>{prev.title}</b>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/topic/${next.slug}`} className="pn right">
            <span className="muted">Next →</span>
            <b>{next.title}</b>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
