import { allTopics, stats, topicBySlug } from './content';
import { glossary } from './content/glossary';
import { eventCount } from './content/history';
import { EXPLAINERS, explainerById } from './explainers/registry';

/**
 * The one list of pages on the site. The prerender step (scripts/prerender.mjs) builds an HTML file
 * for each, and writes sitemap.xml and llms.txt from it; the app uses it for the browser tab title.
 */
export const SITE = 'https://theailoom.vercel.app';
export const SITE_NAME = 'The AI Loom';
/** the person who writes and builds the site */
export const AUTHOR = { name: 'Sahil Jasrotia', url: 'https://sahiljasrotia.vercel.app/' };
export const HOME_TITLE = 'The AI Loom: AI from basics to advanced, learned by doing';

export type PageKind = 'home' | 'page' | 'lesson' | 'video';

export interface PageMeta {
  path: string;
  kind: PageKind;
  /** short name, used in the tab title as "<title> · The AI Loom" */
  title: string;
  /** the full <title> */
  fullTitle: string;
  description: string;
  /** sitemap priority */
  priority: string;
}

const page = (path: string, title: string, description: string, priority: string): PageMeta => ({
  path,
  kind: 'page',
  title,
  fullTitle: `${title} · ${SITE_NAME}`,
  description,
  priority,
});

const videoMinutes = EXPLAINERS.reduce((n, v) => n + v.minutes, 0);

export const PAGES: PageMeta[] = [
  {
    path: '/',
    kind: 'home',
    title: SITE_NAME,
    fullTitle: HOME_TITLE,
    description: `Learn AI from basics to advanced, free: ${stats.topics} interactive lessons, ${EXPLAINERS.length} narrated animated videos, playgrounds, interview questions and a 14-week roadmap.`,
    priority: '1.0',
  },
  page('/videos', 'Animated videos', `${EXPLAINERS.length} narrated, animated explainer videos (about ${videoMinutes} minutes) on how AI works, from tokens and embeddings to attention, training and agents.`, '0.9'),
  page('/history', 'History of AI', `The story of AI in ${eventCount} turning points, from 18th-century probability to today’s agents, with plain explanations of how machine learning, tokens and vector databases work.`, '0.8'),
  page('/roadmap', '14-week roadmap', 'A 14-week study plan for learning AI: what to study each week, in order, with links to every lesson and a checklist that saves your progress.', '0.8'),
  page('/questions', 'Interview questions', `${stats.questions} AI and machine learning interview questions with model answers, filterable by module and by level (basic, intermediate, advanced).`, '0.7'),
  page('/practice', 'Practice', `Practise with ${stats.quiz} multiple-choice questions drawn from every lesson, in shuffled rounds, with an explanation for each answer.`, '0.7'),
  page('/glossary', 'Glossary', `${glossary.length} AI and machine learning terms explained in plain English, each linked to the lesson that teaches it.`, '0.6'),
  page('/about', 'About, privacy & credits', 'What The AI Loom is, what it stores (only your progress, in your own browser), how accurate it aims to be, and the open-source tools and voice model it is built with.', '0.3'),
  ...allTopics.map(
    (t): PageMeta => ({
      path: `/topic/${t.slug}`,
      kind: 'lesson',
      title: t.title,
      fullTitle: `${t.title} · ${SITE_NAME}`,
      description: t.summary,
      priority: '0.8',
    }),
  ),
  ...EXPLAINERS.map(
    (v): PageMeta => ({
      path: `/videos/${v.id}`,
      kind: 'video',
      title: v.title,
      // the words 'animated video' keep it apart from a lesson of the same name
      fullTitle: `${v.title}: animated video · ${SITE_NAME}`,
      description: `${v.blurb} A ${v.minutes}-minute narrated, animated video.`,
      priority: '0.7',
    }),
  ),
];

const byPath = new Map(PAGES.map((p) => [p.path, p]));

/** metadata for a path; undefined for an unknown page */
export function pageMeta(path: string): PageMeta | undefined {
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;
  const m = byPath.get(clean);
  if (m) return m;
  // a lesson or video added without rebuilding the list still gets a tab title
  const [, a, b] = clean.split('/');
  const t = a === 'topic' ? topicBySlug.get(b)?.title : a === 'videos' ? explainerById.get(b)?.title : undefined;
  return t ? { path: clean, kind: a === 'topic' ? 'lesson' : 'video', title: t, fullTitle: `${t} · ${SITE_NAME}`, description: '', priority: '0.5' } : undefined;
}
