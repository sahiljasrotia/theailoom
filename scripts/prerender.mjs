/**
 * Prerenders every page of the site to static HTML after `vite build` and `vite build --ssr`:
 *
 *   dist/index.html, dist/<path>/index.html   one file per page, with its own <head> and JSON-LD
 *   dist/404.html                             served by Vercel, with a 404 status, for unknown URLs
 *   public/sitemap.xml, public/llms.txt       (and copies in dist/), from the same page list
 *
 * The template is dist/shell.html: the built app with an empty root, which stays as the offline
 * fallback. Run through `npm run build`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DIST = 'dist';
const ssr = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href);
const { PAGES, SITE, SITE_NAME, render, jsonLd, videoFacts } = ssr;
const template = fs.readFileSync(`${DIST}/shell.html`, 'utf8');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// JSON inside <script>: "<" escaped so text can never close the tag
const scriptJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

/** replace the generic <head> tags of the template with a page's own */
function headFor({ title, description, url, ogType = 'website', ld = [], robots }) {
  let h = template;
  const set = (re, tag) => {
    if (!re.test(h)) throw new Error(`template is missing ${re}`);
    h = h.replace(re, tag);
  };
  set(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  set(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`);
  set(/<link rel="canonical"[^>]*>/, url ? `<link rel="canonical" href="${esc(url)}" id="canonical" />` : '');
  set(/<meta property="og:type"[^>]*>/, `<meta property="og:type" content="${ogType}" />`);
  set(/<meta property="og:url"[^>]*>/, url ? `<meta property="og:url" content="${esc(url)}" />` : '');
  set(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}" />`);
  set(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(description)}" />`);
  set(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(title)}" />`);
  set(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(description)}" />`);
  const extra = [
    robots ? `<meta name="robots" content="${robots}" />` : '',
    ...ld.map((o) => `<script type="application/ld+json">${scriptJson(o)}</script>`),
  ].filter(Boolean);
  if (extra.length) h = h.replace('</head>', `    ${extra.join('\n    ')}\n  </head>`);
  return h;
}

function page(head, html, data) {
  if (!head.includes('<div id="root"></div>')) throw new Error('template has no empty #root');
  const ssrData = Object.keys(data).length ? `<script type="application/json" id="ssr-data">${scriptJson(data)}</script>\n    ` : '';
  return head.replace('<div id="root"></div>', `<div id="root">${html}</div>\n    ${ssrData}`.trimEnd());
}

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

const t0 = Date.now();
let count = 0;
for (const m of PAGES) {
  const url = SITE + (m.path === '/' ? '/' : m.path);
  const data = {};
  let video;
  if (m.kind === 'video') {
    const id = m.path.split('/')[2];
    const facts = await videoFacts(id);
    video = facts;
    data.transcript = { id, sections: facts.sections };
  }
  const html = render(m.path, data);
  const doc = page(
    headFor({ title: m.fullTitle, description: m.description, url, ogType: m.kind === 'lesson' || m.kind === 'video' ? 'article' : 'website', ld: jsonLd(m, video) }),
    html,
    data,
  );
  write(m.path === '/' ? `${DIST}/index.html` : `${DIST}${m.path}/index.html`, doc);
  count++;
}

// 404: rendered fresh in the browser (its URL can be anything), never indexed
{
  const data = { notFound: true };
  const doc = page(
    headFor({ title: `Page not found · ${SITE_NAME}`, description: 'This page does not exist. Browse the lessons, videos and roadmap of The AI Loom.', robots: 'noindex' }),
    render('/404', data),
    data,
  );
  write(`${DIST}/404.html`, doc);
}

// sitemap.xml and llms.txt from the same list
const today = new Date().toISOString().slice(0, 10);
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  PAGES.map((m) => `  <url><loc>${SITE}${m.path === '/' ? '/' : m.path}</loc><lastmod>${today}</lastmod><priority>${m.priority}</priority></url>`).join('\n') +
  '\n</urlset>\n';

const home = PAGES.find((m) => m.kind === 'home');
const list = (kind) => PAGES.filter((m) => m.kind === kind).map((m) => `- [${m.title}](${SITE}${m.path}): ${m.description}`);
const llms = [
  `# ${SITE_NAME}`,
  '',
  `> ${home.description}`,
  '',
  'A free, open learning site. Every page below is plain HTML: lessons include every step, interview questions with answers and a quiz; video pages include the full narration as a transcript. No sign-up; progress is kept only in the visitor’s browser.',
  '',
  '## Lessons',
  '',
  ...list('lesson'),
  '',
  '## Videos',
  '',
  ...list('video'),
  '',
  '## Pages',
  '',
  ...[home, ...PAGES.filter((m) => m.kind === 'page')].map((m) => `- [${m.title}](${SITE}${m.path === '/' ? '/' : m.path}): ${m.description}`),
  '',
].join('\n');

for (const dir of ['public', DIST]) {
  write(`${dir}/sitemap.xml`, sitemap);
  write(`${dir}/llms.txt`, llms);
}
console.log(`prerendered ${count} pages + 404.html in ${((Date.now() - t0) / 1000).toFixed(1)} s; sitemap.xml and llms.txt: ${PAGES.length} URLs`);
