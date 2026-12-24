import { Link } from 'react-router-dom';
import { AUTHOR } from '../seo';
import { EXPLAINERS } from '../explainers/registry';
import { stats } from '../content';

export default function About() {
  return (
    <div className="page about">
      <h1>About The AI Loom</h1>
      <p className="lead">
        A free place to learn AI from the basics to advanced topics, by doing: {stats.topics} lessons with playgrounds and quizzes, {EXPLAINERS.length}{' '}
        narrated animated videos, interview questions, a glossary, a history of AI and a 14-week roadmap. No account, no sign-up, no ads.
      </p>

      <h2>Who made it</h2>
      <p>
        The AI Loom is written and built by{' '}
        <a href={AUTHOR.url} target="_blank" rel="author noreferrer">
          {AUTHOR.name}
        </a>
        , who also makes The Java Loom and SysDesign Atlas.
      </p>
      <h2>Your privacy</h2>
      <ul>
        <li>There are no accounts, no cookies, no analytics and no tracking scripts.</li>
        <li>
          Your progress, quiz scores, theme and where you stopped in each video are saved only in this browser (local storage). Clearing your browser
          data removes them. Nothing is sent to us.
        </li>
        <li>The site is hosted on Vercel, which, like any web host, handles the requests your browser makes to load the pages.</li>
        <li>It can be installed as an app and works offline once loaded. Videos you have played are kept for offline use.</li>
      </ul>

      <h2>How accurate is it?</h2>
      <p>
        The lessons and videos are written to be correct and are checked, but they are teaching material, not a reference. Some numbers in the videos are
        made up to show an idea, and the videos say so when they are. The history timeline is a selection, not a complete record. If something looks
        wrong, trust the original papers and official documentation.
      </p>

      <h2>Credits</h2>
      <ul>
        <li>
          Video narration is generated with the open <b>Kokoro-82M</b> text-to-speech model (Apache 2.0 licence), run locally with kokoro-onnx.
        </li>
        <li>Built with React, React Router, Vite and vite-plugin-pwa. The video engine is shared with SysDesign Atlas.</li>
        <li>Fonts are your device's own system fonts.</li>
      </ul>

      <h2>Sister sites</h2>
      <p className="week-topics">
        <a className="chip" href="https://thejavaloom.vercel.app/" target="_blank" rel="noreferrer">
          The Java Loom →
        </a>
        <a className="chip" href="https://systemdesignmadeeasy.vercel.app/" target="_blank" rel="noreferrer">
          SysDesign Atlas →
        </a>
      </p>

      <p>
        <Link to="/">← Start learning</Link>
      </p>
    </div>
  );
}
