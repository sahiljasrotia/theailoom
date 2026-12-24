import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { allTopics, modules } from '../content';
import { Inline } from '../components/Markdown';
import { progress, useProgress } from '../store';
import { useHydrated } from '../ssr';

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export default function Practice() {
  const p = useProgress();
  // the prerendered page shows the questions in course order; the shuffled round replaces it on load
  const hydrated = useHydrated();
  const [mod, setMod] = useState('all');
  const [round, setRound] = useState(0);
  const [size, setSize] = useState(10);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const deck = useMemo(
    () => {
      const all = allTopics.filter((t) => mod === 'all' || t.module.id === mod).flatMap((t) => t.quiz.map((qz) => ({ ...qz, topic: t })));
      return (hydrated ? shuffle(all) : all).slice(0, size);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mod, round, size, hydrated],
  );

  const restart = () => {
    setRound((r) => r + 1);
    setIdx(0);
    setPicked(null);
    setScore(0);
  };

  const item = deck[idx];
  const finished = idx >= deck.length;

  return (
    <div className="page practice">
      <h1>Practice</h1>
      <p className="lead">A random round of questions from across the course. Each answer comes with an explanation.</p>
      <div className="filters">
        <select
          className="input"
          value={mod}
          onChange={(e) => {
            setMod(e.target.value);
            restart();
          }}
        >
          <option value="all">All modules</option>
          {modules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.emoji} {m.title}
            </option>
          ))}
        </select>
        <div className="seg">
          {[5, 10, 20].map((n) => (
            <button
              key={n}
              className={n === size ? 'active' : ''}
              onClick={() => {
                setSize(n);
                restart();
              }}
            >
              {n} questions
            </button>
          ))}
        </div>
        <span className="muted">
          Lifetime: {p.practice.correct}/{p.practice.answered} correct
        </span>
      </div>

      {finished ? (
        <div className="card center">
          <h2>
            Round score: {score}/{deck.length}
          </h2>
          <p className="muted">
            {score === deck.length ? 'Perfect round!' : score / deck.length >= 0.7 ? 'Solid. Review the misses and go again.' : 'Revisit the lessons linked from each miss, then try again.'}
          </p>
          <button className="btn primary" onClick={restart}>
            New round
          </button>
        </div>
      ) : (
        item && (
          <div className={`card practice-card ${hydrated ? '' : 'prehydrate'}`}>
            <div className="practice-top">
              <span className="muted">
                Question {idx + 1} of {deck.length} · score {score}
              </span>
              <Link to={`/topic/${item.topic.slug}`} className="small-link">
                {item.topic.module.emoji} {item.topic.title}
              </Link>
            </div>
            <div className="bar thin">
              <div style={{ width: `${(idx / deck.length) * 100}%` }} />
            </div>
            <h3 className="practice-q">
              <Inline text={item.q} />
            </h3>
            <div className="quiz-opts">
              {item.options.map((o, j) => {
                const reveal = picked !== null;
                const cls = reveal ? (j === item.answer ? 'right' : picked === j ? 'wrong' : 'dim') : '';
                return (
                  <button
                    key={j}
                    className={`opt ${cls}`}
                    disabled={reveal}
                    onClick={() => {
                      setPicked(j);
                      const ok = j === item.answer;
                      if (ok) setScore((s) => s + 1);
                      progress.recordPractice(ok);
                    }}
                  >
                    <Inline text={o} />
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <>
                <div className={`explain ${picked === item.answer ? 'ok' : 'bad'}`}>
                  {picked === item.answer ? '✓ Correct. ' : '✗ Not quite. '}
                  <Inline text={item.explain} />
                </div>
                <div className="step-nav">
                  <span />
                  <button
                    className="btn primary"
                    onClick={() => {
                      setIdx(idx + 1);
                      setPicked(null);
                    }}
                  >
                    {idx + 1 < deck.length ? 'Next question →' : 'See score →'}
                  </button>
                </div>
              </>
            )}
          </div>
        )
      )}
    </div>
  );
}
