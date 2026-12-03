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

After exporting a new model from Blender, run `node art/optimize_model.mjs`: it reads the uncompressed export (`art/terminal.source.glb`) and writes a Meshopt-compressed `public/works/terminal.glb` (about 420 KB instead of 1.3 MB), keeping the node names the animation uses. `node art/measure_perf.mjs` (with `npx astro preview --port 4322` running) reports load timings and main-thread cost while idle, tilting and scrolling. `node art/walkthrough.mjs` walks every chapter with the keyboard at 1920×1080 and 1366×768 and reports any screen that needs scrolling. `npx tsx art/talk_timing.ts` estimates the full talk length (spoken script plus time to explain each screen); it fails if the talk runs over 15 minutes.

On projector-sized screens each chapter is laid out at a fixed slide width and scaled to fit the window, so nothing needs scrolling during the talk; phones keep the normal scrolling layout.


The editable model lives at `art/terminal.blend`. The Blender script in the same directory regenerates the GLB from the model recipe and produces transparent poster renders in `review/`. The packaged WebP posters use those source renders. The selected CRT artwork and the three frames for each exhibit come from the approved media archive.

Framework pages come from `src/frameworks.ts` (facts, code sample, fit, survey numbers, spoken script, sources); `src/chapters.ts` adds the intro, map, survey and wrap-up around them. The CRT screen animations are drawn live by `src/terminal/crt.ts`. After changing chapters, build, run `npx astro preview --port 4322` and then `node art/capture_posters.mjs` to re-capture the poster stills.

