/**
 * Serves dist/ the way Vercel does for this site, to test the prerendered build locally:
 * a file if it exists, else <path>/index.html, else 404.html with status 404. No SPA fallback.
 *
 *   npm run build && npm run serve:dist     (http://localhost:4174)
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('dist');
const PORT = Number(process.env.PORT) || 4174;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
};

function resolve(urlPath) {
  const p = path.join(ROOT, decodeURIComponent(urlPath));
  if (!p.startsWith(ROOT)) return null;
  if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  const index = path.join(p, 'index.html');
  return fs.existsSync(index) ? index : null;
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    // like Vercel's trailingSlash: false
    if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
      res.writeHead(308, { Location: url.pathname.replace(/\/+$/, '') + url.search }).end();
      return;
    }
    const file = resolve(url.pathname);
    const status = file ? 200 : 404;
    const body = fs.readFileSync(file ?? path.join(ROOT, '404.html'));
    const type = TYPES[path.extname(file ?? '404.html')] ?? 'application/octet-stream';
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : body);
  })
  .listen(PORT, () => console.log(`serving dist/ on http://localhost:${PORT}`));
