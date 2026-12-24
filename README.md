# The AI Loom

Learn AI from the basics to advanced, by doing: https://theailoom.vercel.app

- 36 lessons with interactive playgrounds, interview questions and quizzes
- 35 narrated, animated explainer videos (voice-over made locally with Kokoro-82M)
- A history of AI, a glossary, practice rounds and a 14-week roadmap
- No accounts or tracking; progress stays in your browser. Installable and works offline (PWA).

Every page is prerendered to static HTML, so it can be read without JavaScript.

## Run it

```
npm install
npm run dev          # http://localhost:5173
npm run build        # type-check, build, prerender all pages, sitemap.xml and llms.txt
npm run serve:dist   # serve the build like Vercel does, on http://localhost:4174
```

Videos: `npm run voice:video <id>` regenerates a voice-over (needs ffmpeg and a local Kokoro model), and `npm run check:videos` checks every script. See `PLAN.md` for how the site is put together.

Built with React, React Router, Vite and vite-plugin-pwa.
