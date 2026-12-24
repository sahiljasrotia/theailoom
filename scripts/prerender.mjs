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
import sharp from 'sharp';

const DIST = 'dist';
const ssr = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href);
const { PAGES, SITE, SITE_NAME, AUTHOR, render, jsonLd, videoFacts } = ssr;
const template = fs.readFileSync(`${DIST}/shell.html`, 'utf8');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// JSON inside <script>: "<" escaped so text can never close the tag
const scriptJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

/** split text into lines of at most `max` characters */
function wrap(text, max) {
  const lines = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    if (cur && (cur + ' ' + w).length > max) {
      lines.push(cur);
      cur = w;
    } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  return lines;
}

/**
 * A video's thumbnail (1280×720): its title card, as the video opens with it (title, tagline, length).
 * Written to dist/explainers/<id>/thumb.png.
 */
async function thumbnail(id, title, tagline, seconds) {
  const F = 'Segoe UI, Arial, sans-serif';
  const t = wrap(title, 24).slice(0, 3);
  // a tagline that only repeats the title is left out
  const g = tagline && !title.toLowerCase().includes(tagline.toLowerCase()) ? wrap(tagline, 40).slice(0, 2) : [];
  const top = 300 - (t.length - 1) * 44;
  const titleSvg = t.map((l, i) => `<text x="96" y="${top + i * 92}" font-family="${F}" font-size="80" font-weight="800" fill="#ffffff">${esc(l)}</text>`).join('');
  const tagTop = top + t.length * 92 + 8;
  const tagSvg = g.map((l, i) => `<text x="96" y="${tagTop + i * 56}" font-family="${F}" font-size="44" font-weight="700" fill="#fbbf24">${esc(l)}</text>`).join('');
  const mins = `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#140b2e"/><stop offset="1" stop-color="#0b1023"/></linearGradient>
  <linearGradient id="logo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#db2777"/></linearGradient></defs>
  <rect width="1280" height="720" fill="url(#bg)"/>
  ${Array.from({ length: 32 }, (_, i) => `<line x1="${i * 40}" y1="0" x2="${i * 40}" y2="720" stroke="#fff" stroke-opacity="0.04"/>`).join('')}
  ${Array.from({ length: 18 }, (_, i) => `<line x1="0" y1="${i * 40}" x2="1280" y2="${i * 40}" stroke="#fff" stroke-opacity="0.04"/>`).join('')}
  <rect x="96" y="70" width="64" height="64" rx="15" fill="url(#logo)"/><path d="M128 84 L146 102 L128 120 L110 102 Z" fill="#fff"/>
  <text x="178" y="115" font-family="${F}" font-size="40" font-weight="700" fill="#fff">The AI <tspan fill="#a78bfa">Loom</tspan></text>
  ${titleSvg}${tagSvg}
  <rect x="96" y="590" width="300" height="64" rx="32" fill="#7c3aed"/>
  <path d="M128 606 L156 622 L128 638 Z" fill="#fff"/>
  <text x="172" y="633" font-family="${F}" font-size="30" font-weight="700" fill="#fff">Video · ${mins}</text>
  <text x="1184" y="633" font-family="${F}" font-size="28" font-weight="600" fill="#cbd5e1" text-anchor="end">theailoom.vercel.app</text>
</svg>`;
  const file = `${DIST}/explainers/${id}/thumb.png`;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(file);
  return `${SITE}/explainers/${id}/thumb.png`;
}

/** replace the generic <head> tags of the template with a page's own */
function headFor({ title, description, url, ogType = 'website', ld = [], robots, image }) {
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
  if (image) {
    for (const [prop, v] of [['og:image', image.url], ['og:image:width', image.w], ['og:image:height', image.h], ['og:image:alt', image.alt]]) set(new RegExp(`<meta property="${prop}"[^>]*>`), `<meta property="${prop}" content="${esc(v)}" />`);
    set(/<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${esc(image.url)}" />`);
  }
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
    video = { ...facts, thumbnailUrl: await thumbnail(id, m.title, facts.tagline, facts.seconds) };
    data.transcript = { id, sections: facts.sections };
  }
  const html = render(m.path, data);
  const doc = page(
    headFor({ title: m.fullTitle, description: m.description, url, ogType: m.kind === 'lesson' || m.kind === 'video' ? 'article' : 'website', ld: jsonLd(m, video), image: video && { url: video.thumbnailUrl, w: 1280, h: 720, alt: `${m.title}: title card of the video` } }),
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
  `Written and built by ${AUTHOR.name} (${AUTHOR.url}).`,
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
