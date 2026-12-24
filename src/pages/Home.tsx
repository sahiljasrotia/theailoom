import { EXPLAINERS } from '../explainers/registry';
import { Link } from 'react-router-dom';
import { allTopics, modules, stats } from '../content';
import { progress, useProgress } from '../store';

export default function Home() {
  const p = useProgress();
  const done = allTopics.filter((t) => p.completed[t.slug]).length;
  const next = allTopics.find((t) => !p.completed[t.slug]) ?? allTopics[0];
  const pct = Math.round((done / allTopics.length) * 100);

  return (
    <div className="page home">
      <section className="hero">
        <div className="pill">
          {stats.playgrounds} interactive playgrounds · {EXPLAINERS.length} animated videos · from zero to transformers, RAG &amp; agents
        </div>
        <h1>
          Learn <span className="grad">AI</span>, from the basics to the frontier.
        </h1>
        <p className="lead">
          Learn it by breaking it: push the learning rate until gradient descent explodes, overfit a polynomial to noise, watch k-means
          get stuck, train a neural net in your browser, crank sampling temperature until the model babbles, and starve a RAG
          pipeline of context. Then answer the questions interviewers actually ask.
        </p>
        <div className="hero-cta">
          <Link className="btn primary" to={`/topic/${next.slug}`}>
            {done === 0 ? 'Start' : 'Continue'}: {next.title} →
          </Link>
          <Link className="btn" to="/topic/attention-transformers">
            Open the attention playground
          </Link>
        </div>
        <div className="stat-row">
          <div className="stat">
            <b>{stats.topics}</b>
            <span>step-by-step topics</span>
          </div>
          <div className="stat">
            <b>{stats.questions}</b>
            <span>interview Q&amp;As</span>
          </div>
          <div className="stat">
            <b>~{Math.round(stats.minutes / 60)}h</b>
            <span>of focused reading</span>
          </div>
          <div className="stat">
            <b>{stats.quiz}</b>
            <span>quiz questions</span>
          </div>
        </div>
      </section>

      <section className="card progress-card">
        <div>
          <h3>Your progress</h3>
          <p className="muted">Mark topics complete, take the quizzes, and tick off roadmap weeks. Everything stays in this browser.</p>
        </div>
        <div className="progress-side">
          <div className="bar-label">
            <span>Topics completed</span>
            <span>
              {done}/{allTopics.length} · {pct}%
            </span>
          </div>
          <div className="bar">
            <div style={{ width: `${pct}%` }} />
          </div>
          <div className="bar-label">
            <span>Practice accuracy</span>
            <span>
              {p.practice.answered ? Math.round((p.practice.correct / p.practice.answered) * 100) : 0}% of {p.practice.answered}
            </span>
          </div>
          <button
            className="btn small ghost"
            onClick={() => {
              if (confirm('Reset all progress saved in this browser?')) progress.reset();
            }}
          >
            Reset progress
          </button>
        </div>
      </section>

      <h2 className="section-title">The path: six modules, basic → advanced</h2>
      <div className="module-grid">
        {modules.map((m, i) => {
          const d = m.topics.filter((t) => p.completed[t.slug]).length;
          return (
            <div key={m.id} className="module-card" style={{ ['--mc' as string]: m.color }}>
              <div className="module-top">
                <span className="module-num">Module {i + 1}</span>
                <span className="module-count">
                  {d}/{m.topics.length}
                </span>
              </div>
              <h3>
                {m.emoji} {m.title}
              </h3>
              <p className="muted">{m.blurb}</p>
              <ul className="module-topics">
                {m.topics.map((t) => (
                  <li key={t.slug}>
                    <Link to={`/topic/${t.slug}`}>
                      <span className={`dot ${p.completed[t.slug] ? 'done' : ''}`} />
                      {t.title}
                      {t.playground && <span className="tag-pg" title="Has a playground">🎛</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
