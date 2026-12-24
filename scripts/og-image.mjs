// Renders public/og-image.png (1200×630), the picture shown when a link to the site is shared.
// Run: node scripts/og-image.mjs
import sharp from 'sharp';

const threads = Array.from({ length: 14 }, (_, i) => {
  const y = 60 + i * 38;
  const c = i % 3 === 0 ? '#a78bfa' : i % 3 === 1 ? '#22d3ee' : '#f472b6';
  return `<path d="M 850 ${y} C 960 ${y - 60}, 1040 ${y + 60}, 1200 ${y}" stroke="${c}" stroke-width="3" fill="none" opacity="0.55"/>`;
}).join('');
const warp = Array.from({ length: 11 }, (_, i) => `<line x1="${880 + i * 32}" y1="20" x2="${880 + i * 32}" y2="610" stroke="#c4b5fd" stroke-width="2" opacity="0.18"/>`).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#140b2e"/><stop offset="1" stop-color="#0b1023"/></linearGradient>
    <linearGradient id="logo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#db2777"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  ${warp}${threads}
  <rect x="80" y="96" width="76" height="76" rx="18" fill="url(#logo)"/>
  <path d="M118 112 L140 134 L118 156 L96 134 Z" fill="#fff"/>
  <text x="178" y="152" font-family="Segoe UI, Arial, sans-serif" font-size="54" font-weight="700" fill="#ffffff">The AI <tspan fill="#a78bfa">Loom</tspan></text>
  <text x="80" y="290" font-family="Segoe UI, Arial, sans-serif" font-size="62" font-weight="700" fill="#ffffff">Learn AI from the basics</text>
  <text x="80" y="366" font-family="Segoe UI, Arial, sans-serif" font-size="62" font-weight="700" fill="#fbbf24">to advanced, by doing</text>
  <text x="80" y="456" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#cbd5e1">36 lessons · 35 narrated videos · playgrounds · roadmap</text>
  <text x="80" y="548" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="600" fill="#a78bfa">Free · no sign-up · theailoom.vercel.app</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og-image.png');
console.log('public/og-image.png written');
