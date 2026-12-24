import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ExplainerView from './ExplainerView';
import type { ExplainerEntry } from './registry';

/** "Watch the N-minute video" button that opens the player in place. */
export default function VideoSection({ v, label, link = true }: { v: ExplainerEntry; label?: string; link?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="video-section" ref={ref}>
      {/* without JavaScript: a link to the video's own page (transcript there) */}
      <Link className="btn video-btn primary nojs-only" to={`/videos/${v.id}`}>
        {label ?? `🎬 Watch the ${v.minutes}-minute animated video`}
      </Link>
      <button
        className={`btn video-btn js-only ${open ? '' : 'primary'}`}
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          if (!open) requestAnimationFrame(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        }}
      >
        {open ? '✕ Close the video' : label ?? `🎬 Watch the ${v.minutes}-minute animated video`}
      </button>
      {open && (
        <div className="card video-card-open">
          <div className="pg-title">
            🎬 {v.title}
            {link && (
              <Link className="small-link" to={`/videos/${v.id}`}>
                open on its own page →
              </Link>
            )}
          </div>
          <ExplainerView id={v.id} />
        </div>
      )}
    </div>
  );
}
