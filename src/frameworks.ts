// One entry per framework page. Facts checked against official blogs/docs in December 2026.
// Anything not yet stable is labelled as such in `status` — re-check right before presenting.

export type Tier = 'ui' | 'fullstack' | 'upcoming';
export type Render = 'CSR' | 'SSR' | 'SSG' | 'Streaming' | 'Islands' | 'Resumable' | 'Server components';

export interface Framework {
  slug: string;
  name: string;
  tier: Tier;
  /** Overrides the tier label, e.g. "HTML-first library". */
  kindLabel?: string;
  /** File name shown on the code window. */
  file: string;
  /** Short line for the CRT and menus. */
  tagline: string;
  /** The one sentence you want the room to remember. */
  bigIdea: string;
  by: string;
  since: string;
  status: string;
  builtOn?: string;
  reactivity: string;
  renders: readonly Render[];
  code: string;
  codeLang: string;
  codeNote: string;
  useWhen: readonly string[];
  skipWhen: readonly string[];
  fact: string;
  /** Spoken script, ~45–60 seconds. */
  script: readonly string[];
  sources: readonly (readonly [string, string])[];
  color: string;
  ink: string;
  /** State of JS 2025: % who have used it, % of users who would use it again. */
  survey?: {usage: number; satisfaction: number; label?: string};
}

export const tiers: Record<Tier, {label: string; blurb: string}> = {
  ui: {label: 'UI framework', blurb: 'Builds the interactive pieces of a page in the browser.'},
  fullstack: {label: 'Full-stack framework', blurb: 'Adds routing, server rendering and data loading around a UI framework.'},
  upcoming: {label: 'One to watch', blurb: 'New, newly stable, or small but influential.'},
};

export const frameworks: readonly Framework[] = [
  {
    slug: 'react', file: 'Counter.jsx', survey: {usage: 85, satisfaction: 72}, name: 'React', tier: 'ui', color: '#61dafb', ink: '#06222b',
    tagline: 'Components + a virtual DOM',
    bigIdea: 'Describe what the screen should look like for the current state, and React works out what to change.',
    by: 'Meta', since: '2013', status: 'React 19.3 (Sept 2026) · React Compiler 1.0 stable',
    reactivity: 'Re-runs the component, compares it with the last version, and patches only the differences',
    renders: ['CSR', 'SSR', 'Streaming', 'Server components'],
    codeLang: 'jsx', codeNote: 'State lives in a hook. Calling setCount re-runs the function and React updates only what changed.',
    code: `function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count}
    </button>
  );
}`,
    useWhen: ['You want the biggest ecosystem, job market and component libraries', 'Your team already knows it', 'You need React Native for mobile too'],
    skipWhen: ['The site is mostly static content', 'You want the smallest possible JavaScript bundle'],
    fact: 'React on its own does not do routing or data loading. That is why Next.js, React Router and TanStack Start exist.',
    script: [
      'React is the one most of you will meet first. It came out of Facebook in 2013 and it is still the default choice for a lot of companies.',
      'The idea: a component is a function. You give it state, it returns what the screen should look like, and React compares that with the last version and patches the page.',
      'Keep this counter in mind: we will see the same button written in six other frameworks.',
    ],
    sources: [['React docs', 'https://react.dev/learn'], ['React 19.3 release', 'https://react.dev/blog/2026/09/09/react-19-3'], ['React Compiler 1.0', 'https://react.dev/blog/2025/10/07/react-compiler-1']],
  },
  {
    slug: 'vue', file: 'Counter.vue', survey: {usage: 52, satisfaction: 84}, name: 'Vue', tier: 'ui', color: '#42b883', ink: '#0b2a1f',
    tagline: 'Approachable, template-first',
    bigIdea: 'HTML-like templates plus reactive state: change a value and the template that uses it updates.',
    by: 'Evan You & community', since: '2014', status: 'Vue 3.5 stable · 3.6 in release candidate',
    reactivity: 'Reactive values: change one and the template updates',
    renders: ['CSR', 'SSR'],
    codeLang: 'vue', codeNote: 'A single-file component: script, template and styles live together. count++ just works.',
    code: `<script setup>
import { ref } from 'vue'
const count = ref(0)
</script>

<template>
  <button @click="count++">Clicked {{ count }}</button>
</template>`,
    useWhen: ['You like templates that look like HTML', 'You want a gentle learning curve', 'You want official router and state libraries'],
    skipWhen: ['You need the React-only ecosystem', 'Hiring in your area is React-heavy'],
    fact: 'Vue is independent and community-funded. It is not backed by a big tech company the way React and Angular are.',
    script: [
      'Vue was created by Evan You after working with AngularJS at Google. He wanted the good parts with less ceremony.',
      'Look at the code: a template that reads like HTML, and count plus plus just works because count is reactive.',
      'The next big step, Vapor Mode, updates the page directly instead of comparing copies of it. It is in release candidate right now.',
    ],
    sources: [['Vue docs', 'https://vuejs.org/guide/introduction.html'], ['Vue 3.6 RC notes', 'https://github.com/vuejs/core/releases']],
  },
  {
    slug: 'angular', file: 'counter.ts', survey: {usage: 48, satisfaction: 48}, name: 'Angular', tier: 'ui', color: '#ff4f6d', ink: '#2e0611',
    tagline: 'The batteries-included platform',
    bigIdea: 'One opinionated platform with routing, forms, HTTP and testing built in, so big teams build the same way.',
    by: 'Google', since: '2016 (AngularJS 2010)', status: 'Angular 22 (2026), rebuilt around signals',
    reactivity: 'Signals: values that update exactly what uses them',
    renders: ['CSR', 'SSR', 'SSG'],
    codeLang: 'ts', codeNote: 'A class with a decorator. The count is a signal: read it with count(), change it with update.',
    code: `@Component({
  selector: 'app-counter',
  template: \`
    <button (click)="count.update(n => n + 1)">
      Clicked {{ count() }}
    </button>\`,
})
export class Counter {
  count = signal(0);
}`,
    useWhen: ['Large teams and long-lived enterprise apps', 'You want one official answer for everything', 'You like TypeScript classes and structure'],
    skipWhen: ['Small or quick projects', 'Content sites and blogs'],
    fact: 'Angular has quietly reinvented itself: new apps track changes with signals, which makes them faster and easier to debug than older Angular.',
    script: [
      'Angular is Google\'s framework and it is the most complete out of the box: router, forms, HTTP client and test runner are all included.',
      'Modern Angular looks very different from a few years ago. State is a signal, and the framework updates exactly the parts that read it.',
      'You see it a lot in banks, airlines and big internal tools, where many teams need to build the same way.',
    ],
    sources: [['Angular docs', 'https://angular.dev/overview'], ['Angular v22 event page', 'https://angular.dev/events/v22']],
  },
  {
    slug: 'svelte', file: 'Counter.svelte', survey: {usage: 27, satisfaction: 86}, name: 'Svelte', tier: 'ui', color: '#ff3e00', ink: '#2b0a00',
    tagline: 'The compiler-first framework',
    bigIdea: 'Svelte is a compiler: most of the work happens at build time, so the browser gets small, direct page updates and only a tiny runtime.',
    by: 'Rich Harris & community', since: '2016', status: 'Svelte 5 (runes) stable',
    reactivity: 'Compiled: mark values with $state and they update the page',
    renders: ['CSR', 'SSR'],
    codeLang: 'svelte', codeNote: 'The least code of any counter here. $state marks the reactive value; the compiler does the rest.',
    code: `<script>
  let count = $state(0);
</script>

<button onclick={() => count++}>
  Clicked {count}
</button>`,
    useWhen: ['You want small bundles and fast pages', 'You like writing close to plain HTML, CSS and JS', 'Interactive graphics and data stories'],
    skipWhen: ['You need a huge third-party component market', 'Your team is already invested in React'],
    fact: 'Rich Harris created Svelte while building interactive news graphics, where small, fast pages matter.',
    script: [
      'Svelte flips the model. Instead of doing the work in the browser, it does most of it at build time, turning your components into lean JavaScript with only a tiny runtime.',
      'Compare this counter with React\'s: no hooks, no setState. You mark a value with dollar-state and assign to it.',
      'It regularly tops developer satisfaction surveys, even though fewer people use it day to day.',
    ],
    sources: [['Svelte docs', 'https://svelte.dev/docs/svelte/overview'], ['What are runes?', 'https://svelte.dev/blog/runes']],
  },
  {
    slug: 'solid', file: 'Counter.jsx', survey: {usage: 10, satisfaction: 89}, name: 'Solid', tier: 'ui', color: '#4f88c6', ink: '#07182b',
    tagline: 'React-like syntax, no re-renders',
    bigIdea: 'Components run once; fine-grained signals update the exact text or attribute that changed.',
    by: 'Ryan Carniato & community', since: '2018 (1.0 in 2021)', status: 'Solid 2.0 stable (Nov 2026) · SolidStart for full-stack apps',
    reactivity: 'Fine-grained signals, no virtual DOM',
    renders: ['CSR', 'SSR', 'Streaming'],
    codeLang: 'jsx', codeNote: 'Looks like React, behaves differently: count() is a signal read, and the function never runs again.',
    code: `function Counter() {
  const [count, setCount] = createSignal(0);
  return (
    <button onClick={() => setCount(count() + 1)}>
      Clicked {count()}
    </button>
  );
}`,
    useWhen: ['Performance-critical UI', 'You know React and want something faster with similar syntax', 'You want to learn how signals work'],
    skipWhen: ['You need lots of ready-made components', 'Mainstream hiring matters most'],
    fact: 'Solid helped popularise "signals" (values that notify exactly what depends on them). Angular and Qwik now build on them too.',
    script: [
      'Solid looks almost exactly like React, which is the point. But the component function runs only once.',
      'When count changes, Solid does not re-render the component. It updates the single text node that reads count.',
      'Version 2.0 went stable just weeks ago, after five years, and its "signals" idea now shows up in Angular and Qwik too.',
    ],
    sources: [['Solid docs', 'https://docs.solidjs.com/'], ['Solid release notes', 'https://github.com/solidjs/solid/releases']],
  },
  {
    slug: 'next-js', file: 'app/missions/page.tsx', survey: {usage: 59, satisfaction: 55}, name: 'Next.js', tier: 'fullstack', builtOn: 'React', color: '#f2f2f2', ink: '#0a0a0a',
    tagline: 'Full-stack React',
    bigIdea: 'React that runs on the server too: pages can fetch data before they reach the browser.',
    by: 'Vercel', since: '2016', status: 'Next.js 16 · 16.4 latest (Oct 2026)',
    reactivity: 'React, split into server and browser components',
    renders: ['SSR', 'SSG', 'Streaming', 'Server components'],
    codeLang: 'tsx', codeNote: 'This component runs on the server: it can await the database directly, and no data-fetching code ships to the browser.',
    code: `// app/missions/page.tsx: runs on the server
export default async function Page() {
  const missions = await db.mission.findMany();
  return (
    <ul>
      {missions.map(m => <li key={m.id}>{m.name}</li>)}
    </ul>
  );
}`,
    useWhen: ['Data-heavy React apps: dashboards, shops, SaaS', 'You want SEO and fast first loads with React', 'You deploy to Vercel or a Node host'],
    skipWhen: ['A simple static site (it is a lot of machinery)', 'You want to avoid one company steering your stack'],
    fact: 'Next.js is the most used meta-framework in the State of JS 2025 survey, at 59%.',
    script: [
      'Next.js is what most people mean by "full-stack React". It adds file-based routing, server rendering and data fetching on top of React.',
      'The key idea is the Server Component you see here: it runs on the server, can talk to the database directly, and sends HTML.',
      'It is the most used meta-framework by far. Keep that in mind when we get to the satisfaction numbers.',
    ],
    sources: [['Next.js docs', 'https://nextjs.org/docs'], ['Next.js 16', 'https://nextjs.org/blog/next-16'], ['Next.js 16.4', 'https://nextjs.org/blog/next-16-4']],
  },
  {
    slug: 'nuxt', file: 'pages/missions.vue', survey: {usage: 23, satisfaction: 80}, name: 'Nuxt', tier: 'fullstack', builtOn: 'Vue', color: '#00dc82', ink: '#022a18',
    tagline: 'Full-stack Vue',
    bigIdea: 'Next.js for Vue: file-based pages, server rendering and API routes, with less setup.',
    by: 'NuxtLabs (part of Vercel since 2025) & community', since: '2016', status: 'Nuxt 4 (4.6, Oct 2026) · Nuxt 5 in development',
    reactivity: 'Vue reactivity',
    renders: ['SSR', 'SSG', 'CSR'],
    codeLang: 'vue', codeNote: 'A file in pages/ becomes a route. useFetch loads data on the server and hands it to the browser.',
    code: `<!-- pages/missions.vue -->
<script setup>
const { data: missions } = await useFetch('/api/missions')
</script>

<template>
  <ul>
    <li v-for="m in missions" :key="m.id">{{ m.name }}</li>
  </ul>
</template>`,
    useWhen: ['You like Vue', 'You want conventions and auto-imports instead of configuration', 'Content plus app features in one project'],
    skipWhen: ['Your team is React-first', 'You only need a client-side widget'],
    fact: 'Nuxt\'s server engine, Nitro, is used outside Nuxt too, for example by other frameworks needing a portable server.',
    script: [
      'If Vue is your UI framework, Nuxt is the full-stack layer: the same role Next.js plays for React.',
      'Drop a file in the pages folder and it becomes a route. useFetch runs on the server for the first load.',
      'Nuxt leans hard on conventions and auto-imports, so there is very little setup code.',
    ],
    sources: [['Nuxt docs', 'https://nuxt.com/docs'], ['Nuxt 4 announcement', 'https://nuxt.com/blog/v4']],
  },
  {
    slug: 'sveltekit', file: '+page.server.ts · +page.svelte', survey: {usage: 17, satisfaction: 88}, name: 'SvelteKit', tier: 'fullstack', builtOn: 'Svelte', color: '#ff6a33', ink: '#2b0d00',
    tagline: 'Full-stack Svelte',
    bigIdea: 'Routes are folders; a load function on the server feeds data to the page.',
    by: 'Svelte team (Vercel-sponsored)', since: '2022 (1.0)', status: 'SvelteKit 2 stable · SvelteKit 3 in release candidate',
    reactivity: 'Svelte 5 runes',
    renders: ['SSR', 'SSG', 'CSR'],
    codeLang: 'ts', codeNote: 'The server file loads data; the page receives it as props. SvelteKit 3 adds "remote functions" as a shortcut.',
    code: `// src/routes/missions/+page.server.ts
export async function load() {
  return { missions: await db.getMissions() };
}

<!-- src/routes/missions/+page.svelte -->
<script>
  let { data } = $props();
</script>
{#each data.missions as m}<li>{m.name}</li>{/each}`,
    useWhen: ['You want Svelte\'s small bundles with routing and SSR', 'Forms that work without JavaScript', 'Small teams moving fast'],
    skipWhen: ['You need a React-only library', 'You need very mature enterprise tooling'],
    fact: 'Svelte and SvelteKit score near the top for satisfaction: 88% of SvelteKit users would use it again (State of JS 2025).',
    script: [
      'SvelteKit is to Svelte what Next.js is to React.',
      'Every route is a folder. A plus-page-server file loads the data on the server and the page component receives it.',
      'Version 3 is in release candidate and adds remote functions, which let you call server code like a normal function.',
    ],
    sources: [['SvelteKit docs', 'https://svelte.dev/docs/kit/introduction'], ['SvelteKit 3 RC', 'https://svelte.dev/blog/sveltekit-3-release-candidate']],
  },
  {
    slug: 'astro', file: 'src/pages/index.astro', survey: {usage: 27, satisfaction: 94}, name: 'Astro', tier: 'fullstack', builtOn: 'Any (React, Vue, Svelte, Solid…)', color: '#bc52ee', ink: '#1f0729',
    tagline: 'Content first, islands of JS',
    bigIdea: 'Ship HTML by default, and add JavaScript only to the interactive "islands" that need it.',
    by: 'The Astro team', since: '2021 (1.0 in 2022)', status: 'Astro 6 (March 2026)',
    reactivity: 'None by default; each island uses its own UI framework',
    renders: ['SSG', 'SSR', 'Islands'],
    codeLang: 'astro', codeNote: 'The top runs at build or request time. Only <Counter> ships JavaScript, and only when it scrolls into view.',
    code: `---
import Counter from '../components/Counter.jsx';
const missions = await getCollection('missions');
---
<ul>
  {missions.map(m => <li>{m.data.name}</li>)}
</ul>

<Counter client:visible />`,
    useWhen: ['Blogs, docs, marketing and portfolio sites', 'You care about load speed and SEO', 'You want to mix React, Vue or Svelte components'],
    skipWhen: ['Highly interactive apps where every screen is dynamic', 'Complex client-side state across pages'],
    fact: 'This presentation site is built with Astro. The 3D terminal is one big island; the lesson text is plain HTML.',
    script: [
      'Astro starts from the opposite end: most websites are content, so it sends plain HTML and zero JavaScript by default.',
      'When you need interaction, you drop in a component from React, Vue, Svelte or Solid and tell Astro when to load it. That is an island.',
      'Fun fact: this whole presentation is an Astro site. It had the highest satisfaction in the survey at 94%.',
    ],
    sources: [['Astro docs', 'https://docs.astro.build/'], ['Astro 6', 'https://astro.build/blog/astro-6'], ['Islands architecture', 'https://docs.astro.build/en/concepts/islands/']],
  },
  {
    slug: 'react-router', file: 'app/routes/missions.tsx', survey: {usage: 14, satisfaction: 68, label: 'as Remix'}, name: 'React Router', tier: 'fullstack', builtOn: 'React', color: '#f44250', ink: '#2b0509',
    tagline: 'Remix lives on here',
    bigIdea: 'Web-standard routing for React: each route can load data and handle form posts on the server.',
    by: 'Shopify (Remix team)', since: '2014 · framework mode since v7 (2024)', status: 'React Router v8 (June 2026) · Remix v2 merged into it',
    reactivity: 'React',
    renders: ['SSR', 'SSG', 'CSR', 'Streaming'],
    codeLang: 'tsx', codeNote: 'The loader runs on the server before the page renders; the component just reads loaderData.',
    code: `// app/routes/missions.tsx
export async function loader() {
  return { missions: await db.getMissions() };
}

export default function Missions({ loaderData }) {
  return (
    <ul>
      {loaderData.missions.map(m => <li key={m.id}>{m.name}</li>)}
    </ul>
  );
}`,
    useWhen: ['React apps built around forms and URLs', 'You want web standards (Request, Response, forms)', 'Upgrading an older React Router or Remix app'],
    skipWhen: ['Mostly static content sites', 'You want React Server Components as the main model'],
    fact: 'Remix version 2 was merged into React Router v7. "Remix 3", the last framework in this talk, is a completely different project.',
    script: [
      'React Router is the oldest router for React, and since version 7 it can be a full framework. That is because Remix merged into it.',
      'Each route exports a loader for reading data and an action for handling forms, both on the server.',
      'It is a good fit for apps that are mostly forms and URLs, like admin panels and checkouts.',
    ],
    sources: [['React Router docs', 'https://reactrouter.com/home'], ['React Router v8', 'https://remix.run/blog/react-router-v8']],
  },
  {
    slug: 'qwik', file: 'counter.tsx', survey: {usage: 3, satisfaction: 64}, name: 'Qwik', tier: 'upcoming', builtOn: 'Its own (JSX)', color: '#ac7ef4', ink: '#170a2e',
    tagline: 'Resumable, not hydrated',
    bigIdea: 'The page resumes where the server left off, so almost no JavaScript runs until you interact.',
    by: 'Builder.io (Miško Hevery, creator of AngularJS)', since: '2022 (1.0 in 2023)', status: 'Qwik 1.x stable · Qwik 2.0 in release candidate',
    reactivity: 'Signals, plus picking up exactly where the server stopped',
    renders: ['SSR', 'SSG', 'Resumable', 'Streaming'],
    codeLang: 'tsx', codeNote: 'The $ marks code Qwik can split out and load lazily: the click handler downloads only when someone clicks.',
    code: `export const Counter = component$(() => {
  const count = useSignal(0);
  return (
    <button onClick$={() => count.value++}>
      Clicked {count.value}
    </button>
  );
});`,
    useWhen: ['Large pages that must become interactive instantly', 'E-commerce and landing pages where load time costs money'],
    skipWhen: ['You need a large ecosystem today', 'Small apps where hydration cost does not matter'],
    fact: 'Most frameworks "hydrate": they re-run component code in the browser. Qwik skips that and serializes state into the HTML.',
    script: [
      'Qwik attacks a problem the others share: hydration, where the browser re-runs your components just to make the page clickable.',
      'Qwik serializes everything into the HTML and resumes. The dollar signs mark code that can be downloaded only when needed.',
      'It comes from the creator of AngularJS. Version 2 is in release candidate.',
    ],
    sources: [['Qwik docs', 'https://qwik.dev/docs/'], ['Resumability concept', 'https://qwik.dev/docs/concepts/resumable/']],
  },
  {
    slug: 'htmx', file: 'index.html', survey: {usage: 9, satisfaction: 69}, name: 'htmx', tier: 'ui', kindLabel: 'HTML-first library', builtOn: 'Any server (Python, Go, PHP, Node…)', color: '#7ec3e8', ink: '#06202e',
    tagline: 'HTML-first, almost no JavaScript',
    bigIdea: 'Let any HTML element talk to the server and swap in the HTML it sends back. No build step, no components.',
    by: 'Carson Gross (Big Sky Software)', since: '2020 (from intercooler.js, 2013)', status: 'htmx 2 stable',
    reactivity: 'None: the server sends new HTML',
    renders: ['SSR'],
    codeLang: 'html', codeNote: 'Clicking sends a POST; the server replies with a snippet of HTML, which htmx drops into #count. That is the whole app.',
    code: `<script src="https://unpkg.com/htmx.org@2"></script>

<button hx-post="/clicked"
        hx-target="#count"
        hx-swap="innerHTML">
  Clicked <span id="count">0</span>
</button>`,
    useWhen: ['Your backend is Python, Go, PHP, Ruby or .NET', 'Mostly server-rendered sites that need a bit of interactivity', 'You want to avoid a JavaScript build pipeline'],
    skipWhen: ['Rich client apps (editors, offline, complex state)', 'Lots of instant UI that should not wait for the server'],
    fact: 'htmx is under 20 KB and has no dependencies. Its small cousin Alpine.js handles purely client-side bits the same way.',
    script: [
      'htmx is the rebel on this list. Instead of moving more work to JavaScript, it moves it back to the server.',
      'Any element can send a request, and the server answers with plain HTML that htmx swaps into the page. No build step, no components.',
      'It is popular with Python, Go and PHP developers who want interactivity without a JavaScript framework.',
    ],
    sources: [['htmx docs', 'https://htmx.org/docs/'], ['Hypermedia Systems (free book)', 'https://hypermedia.systems/']],
  },
  {
    slug: 'tanstack-start', file: 'src/routes/missions.tsx', name: 'TanStack Start', tier: 'upcoming', builtOn: 'React (Solid too)', color: '#ffb547', ink: '#2b1a00',
    tagline: 'Type-safe full-stack React',
    bigIdea: 'TypeScript checks your URLs, their search parameters and your server calls, so many bugs are caught before the app even runs.',
    by: 'Tanner Linsley & TanStack', since: '2024 (alpha)', status: 'TanStack Start 1.0 stable (Oct 13, 2026)',
    reactivity: 'React (or Solid)',
    renders: ['SSR', 'Streaming', 'CSR', 'SSG'],
    codeLang: 'tsx', codeNote: 'createServerFn runs on the server but is called like a normal function, and TypeScript knows exactly what it returns.',
    code: `const getMissions = createServerFn().handler(
  () => db.getMissions()
);

export const Route = createFileRoute('/missions')({
  loader: () => getMissions(),
  component: () => {
    const missions = Route.useLoaderData();
    return <ul>{missions.map(m => <li key={m.id}>{m.name}</li>)}</ul>;
  },
});`,
    useWhen: ['TypeScript-heavy teams', 'Apps where filters and state live in the URL', 'You already use TanStack Query'],
    skipWhen: ['You want the largest community and hosting support', 'Static content sites'],
    fact: 'TanStack also makes TanStack Query and TanStack Table, which millions of React apps already use.',
    script: [
      'TanStack Start is the newest serious option for React. It hit 1.0 in October this year.',
      'Its pitch is type safety everywhere: the URL, its search parameters, and server functions are all checked by TypeScript.',
      'If Next.js feels like too much magic, this is one of the strongest alternatives. It was a popular write-in on the 2025 survey before it even hit 1.0.',
    ],
    sources: [['TanStack Start docs', 'https://tanstack.com/start/latest/docs'], ['TanStack Start 1.0', 'https://tanstack.com/blog/tanstack-start-1-0']],
  },
  {
    slug: 'remix-3', file: 'app/routes.ts', name: 'Remix 3', tier: 'upcoming', builtOn: 'Its own (forked from Preact)', color: '#8ab4ff', ink: '#071733',
    tagline: 'Back to web standards',
    bigIdea: 'A fresh full-stack framework built directly on Request, Response and HTML, with no React underneath.',
    by: 'Shopify (Remix team)', since: '2026', status: 'Remix 3.0 stable (Oct 1, 2026) · 3.2 latest',
    reactivity: 'Its own lightweight component model',
    renders: ['SSR', 'Streaming'],
    codeLang: 'ts', codeNote: 'A simplified sketch, not the exact final API. The idea is that a route is a function from a web Request to a Response.',
    code: `// Sketch: a route is Request in, Response out
router.get('/missions', async ({ request }) => {
  const missions = await db.getMissions();
  return html\`
    <ul>\${missions.map(m => html\`<li>\${m.name}</li>\`)}</ul>
  \`;
});`,
    useWhen: ['Experiments and learning how the web platform works', 'Teams who want fewer dependencies'],
    skipWhen: ['Teams that need a large, proven ecosystem today', 'Anything relying on React components and libraries'],
    fact: 'Despite the name, Remix 3 is not an upgrade of Remix 2. Remix 2 users were moved to React Router.',
    script: [
      'Remix 3 is the most radical one on the list. The Remix team left React and built a framework directly on web standards.',
      'A route takes a standard Request and returns a standard Response, the same objects your browser uses.',
      'Version 3.0 shipped in October, so it is brand new. Treat it as one to watch rather than one to bet a big project on yet.',
    ],
    sources: [['Remix newsletter #47: Remix 3 is stable', 'https://remix.run/newsletter/47'], ['Remix 3 release candidate', 'https://remix.run/blog/remix-3-release-candidate'], ['Remix 3 beta preview (InfoQ)', 'https://infoq.com/news/2026/07/remix-3-beta-preview']],
  },
];

/** UI framework → the full-stack frameworks built on it (for the map page). */
export const pairs: readonly {ui: string; uiSlug?: string; stacks: readonly {name: string; slug?: string}[]}[] = [
  {ui: 'React', uiSlug: 'react', stacks: [{name: 'Next.js', slug: 'next-js'}, {name: 'React Router', slug: 'react-router'}, {name: 'TanStack Start', slug: 'tanstack-start'}]},
  {ui: 'Vue', uiSlug: 'vue', stacks: [{name: 'Nuxt', slug: 'nuxt'}]},
  {ui: 'Angular', uiSlug: 'angular', stacks: [{name: 'Angular SSR (built in)'}, {name: 'Analog'}]},
  {ui: 'Svelte', uiSlug: 'svelte', stacks: [{name: 'SvelteKit', slug: 'sveltekit'}]},
  {ui: 'Solid', uiSlug: 'solid', stacks: [{name: 'SolidStart'}, {name: 'TanStack Start', slug: 'tanstack-start'}]},
  {ui: 'Any / its own', stacks: [{name: 'Astro (any UI)', slug: 'astro'}, {name: 'Qwik', slug: 'qwik'}, {name: 'Remix 3', slug: 'remix-3'}]},
  {ui: 'HTML-first', uiSlug: 'htmx', stacks: [{name: 'Any server: Django, Laravel, Go…'}]},
];

/** Also in the survey, but not given their own page. */
export const alsoRan = 'Also out there: Preact (15% use it), Lit (10%), Alpine.js (9%), and Gatsby, which 20% have used but only 24% would use again.';
