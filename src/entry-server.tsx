/**
 * Server entry for prerendering (built with `vite build --ssr`, used by scripts/prerender.mjs).
 * Renders a page to HTML and describes its <head>: title, description, canonical, Open Graph, JSON-LD.
 */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App';
import { allTopics, stats, topicBySlug } from './content';
import { glossary } from './content/glossary';
import { EXPLAINERS, explainerById } from './explainers/registry';
import { timeline } from './explainers/engine';
import { transcriptOf } from './explainers/transcript';
import { AUTHOR, HOME_TITLE, PAGES, SITE, SITE_NAME, pageMeta, type PageMeta } from './seo';
import { PrerenderData, type SsrData, type TranscriptSection } from './ssr';

export { AUTHOR, PAGES, SITE, SITE_NAME, stats, allTopics, EXPLAINERS };

export function render(url: string, data: SsrData): string {
  return renderToString(
    <StrictMode>
      <PrerenderData.Provider value={data}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </PrerenderData.Provider>
    </StrictMode>,
  );
}

export interface VideoFacts {
  /** seconds, from the voice-over timings */
  seconds: number;
  /** date of the voice-over */
  uploadDate?: string;
  /** the second line of the video's title card (its intro scene) */
  tagline?: string;
  /** absolute URL of the thumbnail written by the prerender step */
  thumbnailUrl?: string;
  sections: TranscriptSection[];
}

/** real length and narration of a video, from its script and voice track */
export async function videoFacts(id: string): Promise<VideoFacts> {
  const v = explainerById.get(id)!;
  const [spec, voice] = await Promise.all([v.load(), v.voice?.().catch(() => undefined)]);
  const tl = timeline(spec.default, voice?.default);
  const intro = spec.default.scenes[0]?.actors.find((a) => a.id === 't')?.text ?? '';
  const tagline = intro.split('\n')[1]?.replace(/\*\*/g, '').trim() || undefined;
  return { seconds: tl.duration, uploadDate: voice?.default.produced, tagline, sections: transcriptOf(spec.default) };
}

const plain = (s: string) =>
  s
    .replace(/\*\*|__|`/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

const isoDuration = (sec: number) => {
  const s = Math.round(sec);
  return `PT${Math.floor(s / 60)}M${s % 60}S`;
};

const person = {
  '@type': 'Person',
  '@id': `${SITE}/#author`,
  name: AUTHOR.name,
  url: AUTHOR.url,
};

const organization = {
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: SITE_NAME,
  url: `${SITE}/`,
  logo: `${SITE}/pwa-512x512.png`,
  founder: { '@id': `${SITE}/#author` },
};

/**
 * Structured data for a page. Only facts the site really has: no ratings, prices, authors or
 * dates that aren't real. `video` carries the measured length and the narration for video pages;
 * `uploadDate` is the date of the video's voice-over (`produced` in its voice track).
 */
export function jsonLd(m: PageMeta, video?: VideoFacts): object[] {
  const url = SITE + (m.path === '/' ? '/' : m.path);
  if (m.kind === 'home') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        name: SITE_NAME,
        alternateName: 'AI Loom',
        url: `${SITE}/`,
        description: m.description,
        inLanguage: 'en',
        publisher: { '@id': `${SITE}/#organization` },
        author: { '@id': `${SITE}/#author` },
      },
      { '@context': 'https://schema.org', ...organization },
      { '@context': 'https://schema.org', ...person },
    ];
  }
  if (m.kind === 'lesson') {
    const t = topicBySlug.get(m.path.split('/')[2])!;
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: t.title,
        description: t.summary,
        url,
        inLanguage: 'en',
        learningResourceType: 'Lesson',
        educationalLevel: t.level,
        timeRequired: `PT${t.minutes}M`,
        keywords: t.tags.join(', '),
        teaches: t.steps.map((s) => plain(s.title)),
        isAccessibleForFree: true,
        isPartOf: { '@type': 'WebSite', '@id': `${SITE}/#website`, name: SITE_NAME, url: `${SITE}/` },
        provider: { '@id': `${SITE}/#organization` },
        author: person,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Topics', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: t.title, item: url },
        ],
      },
    ];
  }
  if (m.kind === 'video' && video) {
    const v = explainerById.get(m.path.split('/')[2])!;
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: v.title,
        description: v.blurb,
        url,
        embedUrl: url,
        ...(video.thumbnailUrl ? { thumbnailUrl: video.thumbnailUrl } : {}),
        duration: isoDuration(video.seconds),
        ...(video.uploadDate ? { uploadDate: video.uploadDate } : {}),
        inLanguage: 'en',
        isAccessibleForFree: true,
        author: person,
        transcript: video.sections.map((s) => s.lines.join(' ')).join(' '),
        publisher: { '@id': `${SITE}/#organization` },
      },
    ];
  }
  if (m.path === '/glossary') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'DefinedTermSet',
        '@id': `${url}#terms`,
        name: `${SITE_NAME} glossary`,
        description: m.description,
        url,
        inLanguage: 'en',
        author: person,
        hasDefinedTerm: [...glossary]
          .sort((a, b) => a.term.localeCompare(b.term))
          .map((g) => ({
            '@type': 'DefinedTerm',
            name: g.term,
            description: plain(g.def),
            inDefinedTermSet: `${url}#terms`,
            ...(g.topic && topicBySlug.has(g.topic) ? { url: `${SITE}/topic/${g.topic}` } : {}),
          })),
      },
    ];
  }
  return [];
}

export { pageMeta, HOME_TITLE };
export const lessonCount = allTopics.length;
export const videoCount = EXPLAINERS.length;
