# Modern Web Frameworks

An interactive tour of the web frameworks people use today, the ones to watch, and how to choose. The 3D terminal opens 18 chapters: what a framework is, a map of the landscape, one page per framework (React, Vue, Angular, Svelte, Solid, htmx, Next.js, Nuxt, SvelteKit, Astro, React Router, Qwik, TanStack Start, Remix 3), real survey data and a wrap-up.

## Preview

```text
npm ci
npm run dev
```

Use Left and Right on the terminal to browse and Enter to open. Use the footer or N and P to move between chapters. Expand Presenter notes for the speaking cues and sources.

## Verify

```text
npm run check
npm run build
node art/validate_model.mjs
npx playwright install chromium firefox webkit
npm test
```

Deploy the static `dist/` directory. Home and the chapters are ordinary HTML. Home loads Three.js after its poster and controls are available.

## Art and project additions

The editable model lives at `art/terminal.blend`. The Blender script in the same directory regenerates the GLB from the model recipe and produces transparent poster renders in `review/`. The packaged WebP posters use those source renders. The selected CRT artwork and the three frames for each exhibit come from the approved media archive.

Framework pages come from `src/frameworks.ts` (facts, code sample, fit, survey numbers, spoken script, sources); `src/chapters.ts` adds the intro, map, survey and wrap-up around them. The CRT screen animations are drawn live by `src/terminal/crt.ts`. After changing chapters, build, run `npx astro preview --port 4322` and then `node art/capture_posters.mjs` to re-capture the poster stills.

