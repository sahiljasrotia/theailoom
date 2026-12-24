import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { modules } from './content';
import { useProgress } from './store';
import { SearchModal } from './components/SearchModal';
import Home from './pages/Home';
import TopicPage from './pages/TopicPage';
import Questions from './pages/Questions';
import Practice from './pages/Practice';
import Roadmap from './pages/Roadmap';
import Glossary from './pages/Glossary';
import History from './pages/History';
import { VideoList, Watch } from './pages/Videos';
import { videoForTopic } from './explainers/registry';
import About from './pages/About';
import { HOME_TITLE, SITE, pageMeta } from './seo';
import { useHydrated } from './ssr';

function ThemeToggle() {
  // the saved theme is applied by a script in index.html; the prerendered button starts as "light"
  const hydrated = useHydrated();
  const [picked, setTheme] = useState<string | null>(null);
  const theme = picked ?? (hydrated ? document.documentElement.dataset.theme ?? 'light' : 'light');
  useEffect(() => {
    if (!picked) return;
    document.documentElement.dataset.theme = picked;
    try {
      localStorage.setItem('ailoom-theme', theme);
    } catch {
      /* ignore */
    }
  }, [picked]);
  return (
    <button className="icon-btn js-only" aria-label="Toggle theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      {theme === 'dark' ? '☀' : '☾'}
    </button>
  );
}

function Sidebar({ open, desktop, onClose }: { open: boolean; desktop: boolean; onClose: () => void }) {
  const p = useProgress();
  return (
    <aside className={`sidebar ${open ? 'open' : ''} ${desktop ? '' : 'mobile-only'}`}>
      <nav className="side-mainnav" aria-label="Pages">
        {[
          ['/', 'Topics'],
          ['/history', 'History'],
          ['/videos', 'Videos'],
          ['/questions', 'Questions'],
          ['/practice', 'Practice'],
          ['/roadmap', 'Roadmap'],
          ['/glossary', 'Glossary'],
        ].map(([to, label]) => (
          <NavLink key={to} to={to} end onClick={onClose}>
            {label}
          </NavLink>
        ))}
      </nav>
      <nav aria-label="Topics">
        {modules.map((m) => {
          const done = m.topics.filter((t) => p.completed[t.slug]).length;
          return (
            <div key={m.id} className="side-group">
              <div className="side-head">
                <span>
                  {m.emoji} {m.title}
                </span>
                <span className="side-count">
                  {done}/{m.topics.length}
                </span>
              </div>
              <ul>
                {m.topics.map((t) => (
                  <li key={t.slug}>
                    <NavLink to={`/topic/${t.slug}`} onClick={onClose} className={({ isActive }) => (isActive ? 'active' : '')}>
                      <span className={`dot ${p.completed[t.slug] ? 'done' : ''}`} />
                      <span>{t.title}</span>
                      {videoForTopic(t.slug) && (
                        <span className="side-video" title="Has a video">
                          🎬
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    const m = pageMeta(loc.pathname);
    document.title = m?.fullTitle ?? HOME_TITLE;
    document.getElementById('canonical')?.setAttribute('href', SITE + (m?.path ?? loc.pathname));
    if (m?.description) document.querySelector('meta[name="description"]')?.setAttribute('content', m.description);
  }, [loc.pathname]);

  const showSidebar = loc.pathname === '/' || loc.pathname.startsWith('/topic/');

  return (
    <>
      <header className="topbar">
        <button className="icon-btn menu-btn js-only" aria-label="Open menu" onClick={() => setSideOpen((o) => !o)}>
          ☰
        </button>
        <Link to="/" className="brand">
          <span className="brand-mark">◈</span>
          The AI <span className="accent">Loom</span>
        </Link>
        <nav className="mainnav" aria-label="Main">
          <NavLink to="/" end>
            Topics
          </NavLink>
          <NavLink to="/history">History</NavLink>
          <NavLink to="/videos">Videos</NavLink>
          <NavLink to="/questions">Questions</NavLink>
          <NavLink to="/practice">Practice</NavLink>
          <NavLink to="/roadmap">Roadmap</NavLink>
          <NavLink to="/glossary">Glossary</NavLink>
        </nav>
        <div className="topbar-right">
          <button className="search-btn js-only" onClick={() => setSearchOpen(true)}>
            <span>Search</span>
            <kbd>Ctrl K</kbd>
          </button>
          <ThemeToggle />
        </div>
      </header>

      <div className={`shell ${showSidebar ? 'with-side' : ''}`}>
        <Sidebar open={sideOpen} desktop={showSidebar} onClose={() => setSideOpen(false)} />
        {sideOpen && <div className="drawer-backdrop" onClick={() => setSideOpen(false)} />}
        <main className="content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/topic/:slug" element={<TopicPage />} />
            <Route path="/history" element={<History />} />
            <Route path="/videos" element={<VideoList />} />
            <Route path="/videos/:id" element={<Watch />} />
            <Route path="/questions" element={<Questions />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/glossary" element={<Glossary />} />
            <Route path="/about" element={<About />} />
            <Route
              path="*"
              element={
                <div className="page">
                  <h1>Page not found</h1>
                  <Link to="/">← Back to topics</Link>
                </div>
              }
            />
          </Routes>
          <footer className="footer">
            <div>
              <strong>The AI Loom</strong>: AI from basics to advanced, learned by doing. Progress is saved in this browser only.
            </div>
            <div className="footer-links">
              <Link to="/about">About, privacy &amp; credits</Link>
              <a href="https://thejavaloom.vercel.app/" target="_blank" rel="noreferrer">
                The Java Loom
              </a>
              <a href="https://systemdesignmadeeasy.vercel.app/" target="_blank" rel="noreferrer">
                SysDesign Atlas
              </a>
            </div>
          </footer>
        </main>
      </div>
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </>
  );
}
