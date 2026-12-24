/**
 * Renders the vertical promo video for The AI Loom (YouTube Shorts, Instagram Reels, TikTok):
 * 1080×1920, 30 fps, H.264 + AAC, Kokoro voice-over and burned-in subtitles.
 *
 *   node promo/make-promo.mjs              everything: audio, subtitles file, 4 parallel render workers, final MP4
 *   node promo/make-promo.mjs still <t> <out.png>   one frame at time t (seconds), for checking layout
 *
 * Inputs: promo/script.json (lines to speak + on-screen captions), promo/build/voice/NNN.wav (from
 * scripts/kokoro_tts.py synth), promo/build/shots/*.png (phone-size screenshots of the live site).
 * Needs ffmpeg/ffprobe on PATH and Python with kokoro-onnx for the audio mix.
 */
import sharp from 'sharp';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';

const W = 1080;
const H = 1920;
const FPS = 30;
const B = 'promo/build';
const FONT = "'Segoe UI', Arial, sans-serif";
const job = JSON.parse(fs.readFileSync('promo/script.json', 'utf8'));

/* ---------- timeline: from the measured voice clip lengths ---------- */
const probe = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const clip = (i) => `${B}/voice/${String(i).padStart(3, '0')}.wav`;
const durs = job.lines.map((_, i) => probe(clip(i)));
const LEAD = 0.45;
const GAP = 0.3;
const TAIL = 2.3;
const starts = [];
{
  let t = LEAD;
  for (const d of durs) {
    starts.push(t);
    t += d + GAP;
  }
}
const ends = starts.map((s, i) => s + durs[i]);
const TOTAL = ends.at(-1) + TAIL;
const NFRAMES = Math.round(TOTAL * FPS);
const beatStart = (i) => (i === 0 ? 0 : starts[i] - 0.12); // pictures change just before the voice

/* ---------- small helpers ---------- */
const clamp = (x) => Math.max(0, Math.min(1, x));
const easeOut = (p) => 1 - Math.pow(1 - clamp(p), 3);
const easeBack = (p) => {
  const q = clamp(p) - 1;
  return 1 + 2.4 * q * q * q + 1.4 * q * q;
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** text that fades and rises in from time `at` (local seconds) */
function text(x, y, s, size, o = {}) {
  const { fill = '#ffffff', weight = 700, anchor = 'middle', lt = 9, at = 0, rise = 26, spacing = 0, raw = false } = o;
  const p = easeOut((lt - at) / 0.35);
  if (p <= 0) return '';
  return `<text x="${x}" y="${(y + rise * (1 - p)).toFixed(1)}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" opacity="${p.toFixed(3)}" letter-spacing="${spacing}">${raw ? s : esc(s)}</text>`;
}
const logo = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect width="100" height="100" rx="24" fill="url(#logo)"/><path d="M50 21 L79 50 L50 79 L21 50 Z" fill="#fff"/></g>`;

/* ---------- images: rounded cards with a shadow, decoded once to raw pixels ---------- */
const PAD = 40;
async function card(file, w, h, crop) {
  let img = sharp(file);
  if (crop) img = img.extract(crop);
  const body = await img.resize(w, h, { fit: 'cover', position: 'top' }).png().toBuffer();
  const r = Math.round(Math.min(w, h) * 0.045);
  const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}"/></svg>`);
  const rounded = await sharp(body).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const outline = Buffer.from(`<svg width="${w}" height="${h}"><rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="${r}" fill="none" stroke="#7c3aed" stroke-opacity="0.75" stroke-width="4"/></svg>`);
  const shadowSvg = Buffer.from(`<svg width="${w + PAD * 2}" height="${h + PAD * 2}"><rect x="${PAD}" y="${PAD + 14}" width="${w}" height="${h}" rx="${r}" fill="#000" fill-opacity="0.6"/></svg>`);
  const shadow = await sharp(shadowSvg).blur(16).png().toBuffer();
  const { data, info } = await sharp(shadow)
    .composite([
      { input: rounded, left: PAD, top: PAD },
      { input: outline, left: PAD, top: PAD },
    ])
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}
const layer = (c, x, y) => ({ input: c.data, raw: { width: c.w, height: c.h, channels: 4 }, left: Math.round(x - PAD), top: Math.round(y - PAD) });

async function loadAssets() {
  const S = `${B}/shots`;
  const tall = (f, h) => card(`${S}/${f}.png`, 760, h, { left: 0, top: 0, width: 1080, height: Math.round((1080 * h) / 760) });
  const [home, playground, roadmap, ...frames] = await Promise.all([
    tall('home', 740),
    tall('playground', 940),
    tall('roadmap', 940),
    ...['ids', 'vectors', 'attention', 'pick'].map((f) => card(`${S}/f-${f}.png`, 980, 551)),
  ]);
  const bgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#170c36"/><stop offset="0.55" stop-color="#0d0b1f"/><stop offset="1" stop-color="#071226"/></linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.38" r="0.6"><stop offset="0" stop-color="#7c3aed" stop-opacity="0.28"/><stop offset="1" stop-color="#7c3aed" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/><rect width="${W}" height="${H}" fill="url(#glow)"/>
    ${Array.from({ length: 28 }, (_, i) => `<line x1="${i * 40}" y1="0" x2="${i * 40}" y2="${H}" stroke="#ffffff" stroke-opacity="0.035"/>`).join('')}
    ${Array.from({ length: 48 }, (_, i) => `<line x1="0" y1="${i * 40}" x2="${W}" y2="${i * 40}" stroke="#ffffff" stroke-opacity="0.035"/>`).join('')}
  </svg>`;
  const bg = await sharp(Buffer.from(bgSvg)).ensureAlpha().raw().toBuffer();
  return { home, playground, roadmap, frames, bg };
}

/* ---------- subtitles: 2–4 words at a time, timed by their share of the line ---------- */
function chunksOf(line) {
  const out = [];
  let cur = [];
  for (const w of line.split(' ')) {
    cur.push(w);
    const s = cur.join(' ');
    if (s.length >= 14 || /[.,:!?]$/.test(w) || cur.length === 4) {
      out.push(s);
      cur = [];
    }
  }
  if (cur.length) out.push(cur.join(' '));
  return out;
}
const CAPS = job.captions.map((line, i) => {
  const cs = chunksOf(line);
  const total = cs.reduce((n, c) => n + c.length + 2, 0);
  let t = starts[i];
  return cs.map((c, k) => {
    const d = ((c.length + 2) / total) * durs[i];
    const item = { text: c, from: t, to: k === cs.length - 1 ? ends[i] + GAP : t + d };
    t += d;
    return item;
  });
}).flat();
function subtitle(t) {
  const c = CAPS.find((x) => t >= x.from && t < x.to);
  if (!c) return '';
  const size = 64;
  const w = Math.min(1000, c.text.length * size * 0.56 + 70);
  const pop = 1 + 0.08 * (1 - easeOut((t - c.from) / 0.14));
  return `<g transform="translate(540 1495) scale(${pop.toFixed(3)})">
    <rect x="${-w / 2}" y="-58" width="${w}" height="104" rx="26" fill="#0a0718" fill-opacity="0.78"/>
    <text x="0" y="20" font-family="${FONT}" font-size="${size}" font-weight="800" fill="#ffffff" text-anchor="middle">${esc(c.text)}</text></g>`;
}

/* ---------- the seven beats ---------- */
const CHIPS = [
  ['Interview Q&As', 0.06],
  ['Glossary', 0.4],
  ['14-week roadmap', 0.63],
];
const FRAME_LABELS = ['Text → token IDs', 'IDs → vectors', 'Attention', 'Scores → chances'];

function beat(i, t, A) {
  const lt = t - beatStart(i);
  const p = durs[i] ? (t - starts[i]) / durs[i] : 1;
  const layers = [];
  let svg = '';
  const rise = (c, x, y, at = 0) => layers.push(layer(c, x, y + 90 * (1 - easeOut((lt - at) / 0.45))));
  switch (i) {
    case 0: {
      svg += text(540, 190, 'THE AI LOOM', 36, { fill: '#a78bfa', lt, spacing: 8 });
      svg += text(540, 640, 'Everyone uses AI.', 96, { lt, at: 0.05 });
      const at = 0.34 * durs[0] + 0.12;
      svg += text(540, 860, 'Almost no one', 96, { fill: '#fbbf24', lt, at });
      svg += text(540, 975, 'knows how it', 96, { fill: '#fbbf24', lt, at: at + 0.18 });
      svg += text(540, 1090, 'actually works.', 96, { fill: '#fbbf24', lt, at: at + 0.36 });
      break;
    }
    case 1: {
      const s = easeBack(lt / 0.45);
      svg += `<g transform="translate(540 230) scale(${s.toFixed(3)}) translate(-60 -60)">${logo(0, 0, 1.2)}</g>`;
      svg += text(540, 410, 'The AI <tspan fill="#a78bfa">Loom</tspan>', 92, { lt, at: 0.1, raw: true });
      svg += text(540, 490, 'From zero to advanced. Free.', 46, { fill: '#fbbf24', weight: 600, lt, at: 0.25 });
      rise(A.home, 160, 560, 0.15);
      break;
    }
    case 2: {
      svg += text(540, 250, '36 hands-on lessons', 84, { lt });
      svg += text(540, 335, 'with playgrounds you can play with', 44, { fill: '#a78bfa', weight: 600, lt, at: 0.15 });
      rise(A.playground, 160, 430, 0.1);
      break;
    }
    case 3: {
      svg += text(540, 250, '35 narrated videos', 84, { lt });
      svg += text(540, 335, 'animated, with voice and subtitles', 44, { fill: '#a78bfa', weight: 600, lt, at: 0.15 });
      // scenes follow the words: vectors + attention during "35 narrated, animated videos",
      // token IDs at "from how text becomes numbers", scores at "to how a chatbot writes its answer"
      const ORDER = [1, 2, 0, 3];
      const AT = [0, 0.18, 0.37, 0.63].map((q, j) => (j === 0 ? beatStart(3) : starts[3] + q * durs[3]));
      let n = 0;
      while (n < 3 && t >= AT[n + 1]) n++;
      const k = ORDER[n];
      const klt = t - AT[n];
      layers.push(layer(A.frames[k], 50, 560 + 70 * (1 - easeOut(klt / 0.35))));
      svg += text(540, 1230, FRAME_LABELS[k], 50, { fill: '#e2e8f0', weight: 600, lt: klt, at: 0.05 });
      svg += [0, 1, 2, 3].map((j) => `<circle cx="${486 + j * 36}" cy="1300" r="9" fill="${j === n ? '#a78bfa' : '#ffffff'}" fill-opacity="${j === n ? 1 : 0.25}"/>`).join('');
      break;
    }
    case 4: {
      svg += text(540, 225, 'Everything in one place', 72, { lt });
      let x = 48;
      for (const [label, at] of CHIPS) {
        const w = label.length * 36 * 0.6 + 48;
        const q = easeBack((p - at) / 0.12);
        if (p >= at)
          svg += `<g transform="translate(${x + w / 2} 330) scale(${q.toFixed(3)})"><rect x="${-w / 2}" y="-36" width="${w}" height="72" rx="36" fill="#2a1d55" stroke="#a78bfa" stroke-width="3"/><text x="0" y="12" font-family="${FONT}" font-size="36" font-weight="700" fill="#fff" text-anchor="middle">${esc(label)}</text></g>`;
        x += w + 20;
      }
      rise(A.roadmap, 160, 440, 0.1);
      break;
    }
    case 5: {
      const rows = [
        ['No sign-up', 0],
        ['No ads', 0.26],
        ['Works offline', 0.47],
      ];
      rows.forEach(([label, at], k) => {
        if (p < at) return;
        const q = easeBack((p - at) / 0.1);
        const y = 720 + k * 190;
        svg += `<g transform="translate(240 ${y}) scale(${q.toFixed(3)})"><circle r="52" fill="#16a34a"/><path d="M-24 2 L-7 19 L26 -16" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
        svg += text(330, y + 32, label, 92, { anchor: 'start', lt: (p - at) * durs[5], rise: 0 });
      });
      break;
    }
    default: {
      const s = easeBack(lt / 0.45);
      svg += `<g transform="translate(540 430) scale(${s.toFixed(3)}) translate(-90 -90)">${logo(0, 0, 1.8)}</g>`;
      svg += text(540, 680, 'The AI <tspan fill="#a78bfa">Loom</tspan>', 100, { lt, at: 0.1, raw: true });
      svg += text(540, 830, 'Start learning today', 66, { lt, at: 0.3 });
      const q = easeBack((lt - 0.55) / 0.35);
      if (q > 0) {
        const pulse = lt > 1.2 ? 1 + 0.025 * Math.sin((lt - 1.2) * 2 * Math.PI * 1.1) : 1;
        svg += `<g transform="translate(540 975) scale(${(q * pulse).toFixed(3)})"><rect x="-450" y="-75" width="900" height="150" rx="75" fill="url(#cta)"/><text x="0" y="22" font-family="${FONT}" font-size="64" font-weight="800" fill="#fff" text-anchor="middle">theailoom.vercel.app</text></g>`;
      }
      svg += text(540, 1150, 'Free · No sign-up · Works offline', 42, { fill: '#cbd5e1', weight: 600, lt, at: 0.8 });
    }
  }
  return { layers, svg };
}

const DEFS = `<defs>
  <linearGradient id="logo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#db2777"/></linearGradient>
  <linearGradient id="cta" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#db2777"/></linearGradient></defs>`;

async function frameAt(t, A) {
  let i = 0;
  while (i < 6 && t >= beatStart(i + 1)) i++;
  const { layers, svg } = beat(i, t, A);
  const fg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${DEFS}${svg}${subtitle(t)}</svg>`;
  return sharp(A.bg, { raw: { width: W, height: H, channels: 4 } })
    .composite([...layers, { input: Buffer.from(fg), left: 0, top: 0 }])
    .raw()
    .toBuffer();
}

/* ---------- render a range of frames into one video segment ---------- */
async function renderSegment(k, n) {
  const A = await loadAssets();
  const from = Math.floor((NFRAMES * k) / n);
  const to = Math.floor((NFRAMES * (k + 1)) / n);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS), `${B}/seg-${k}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = from; f < to; f++) {
    const buf = await frameAt(f / FPS, A);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r, j) => ff.on('close', (c) => (c === 0 ? r() : j(new Error(`ffmpeg exited ${c}`)))));
}

const srtTime = (s) => {
  const ms = Math.round(s * 1000);
  const p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

async function main() {
  const [mode, a, b] = process.argv.slice(2);
  if (mode === 'seg') return renderSegment(Number(a), Number(b));
  if (mode === 'still') {
    const A = await loadAssets();
    await sharp(await frameAt(Number(a), A), { raw: { width: W, height: H, channels: 4 } }).png().toFile(b);
    return;
  }
  console.log(`timeline: ${TOTAL.toFixed(2)} s, ${NFRAMES} frames; lines start at ${starts.map((s) => s.toFixed(2)).join(', ')}`);
  // voice track, placed at the line start times
  fs.writeFileSync(`${B}/plan.json`, JSON.stringify({ duration: TOTAL, clips: job.lines.map((_, i) => ({ file: clip(i), at: starts[i] })) }));
  const py = process.env.KOKORO_PYTHON || 'python';
  const audio = new Promise((r, j) => spawn(py, ['scripts/kokoro_tts.py', 'mix', `${B}/plan.json`, `${B}/voice.wav`], { stdio: 'inherit' }).on('close', (c) => (c ? j(new Error('mix failed')) : r())));
  // subtitle file for platforms that take one (YouTube, LinkedIn, Facebook)
  fs.writeFileSync('promo/ailoom-short.srt', job.captions.map((c, i) => `${i + 1}\n${srtTime(starts[i])} --> ${srtTime(ends[i] + 0.2)}\n${c}\n`).join('\n'));
  // video, in parallel segments
  const N = 4;
  const t0 = Date.now();
  const segs = Array.from({ length: N }, (_, k) => new Promise((r, j) => spawn(process.execPath, [process.argv[1], 'seg', String(k), String(N)], { stdio: 'inherit' }).on('close', (c) => (c ? j(new Error(`segment ${k} failed`)) : r()))));
  await Promise.all([audio, ...segs]);
  console.log(`rendered in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  fs.writeFileSync(`${B}/segs.txt`, Array.from({ length: N }, (_, k) => `file 'seg-${k}.mp4'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', `${B}/segs.txt`, '-i', `${B}/voice.wav`,
    '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', '-shortest', 'promo/ailoom-short.mp4']);
  // cover image (thumbnail) from the call-to-action beat
  const A = await loadAssets();
  await sharp(await frameAt(ends[6] + GAP + 0.8, A), { raw: { width: W, height: H, channels: 4 } }).png().toFile('promo/ailoom-cover.png');
  console.log('wrote promo/ailoom-short.mp4, promo/ailoom-short.srt, promo/ailoom-cover.png');
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
