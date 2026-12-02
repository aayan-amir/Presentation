import {frameworks, tiers, type Framework} from './frameworks';

type Kind = 'intro' | 'map' | 'framework' | 'survey' | 'choose' | 'refs';
interface Notes {script: readonly string[]; sources: readonly (readonly [string, string])[]}
export interface Chapter {
  slug: string;
  title: string;
  /** Small label above the title (and on the home screen edge). */
  discipline: string;
  /** Short uppercase title for the CRT. */
  screen: string;
  /** One sentence shown under the title. */
  claim: string;
  atmosphere: 'warm' | 'cool';
  seconds: number;
  kind: Kind;
  framework?: Framework;
  notes: Notes;
  index: number;
}

const opening: Omit<Chapter, 'index' | 'atmosphere'>[] = [
  {
    slug: 'what-is-a-framework', title: 'What is a web framework?', discipline: 'Start here', screen: 'WEB FRAMEWORKS', kind: 'intro', seconds: 80,
    claim: 'There is no best framework, only the best fit for what your site mostly does. Let’s find out what each one is good at.',
    notes: {
      script: [
        'My point today: there is no best framework, only the best fit for what your site mostly does. Keep that in mind on every page.',
        'Every website is built from the same three things the browser understands: HTML for structure, CSS for looks and JavaScript for behaviour. A framework gives you ready-made answers for the jobs every site has: pages, URLs, data and interactivity.',
        'One idea you need for the rest of the talk: a page can be built in the browser, on your device, or on the server, a computer somewhere else that sends finished HTML. Fast content sites lean on the server; very interactive apps lean on the browser.',
        'Frameworks come in two layers. UI frameworks like React build the interactive pieces. Full-stack frameworks like Next.js add pages, servers and data loading around them. We will meet the main ones in both layers, then see which ones developers actually like.',
      ],
      sources: [['MDN: Introduction to client-side frameworks', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Frameworks_libraries/Introduction']],
    },
  },
  {
    slug: 'the-map', title: 'The map', discipline: 'Who builds on whom', screen: 'THE MAP', kind: 'map', seconds: 45,
    claim: 'Pick a UI framework and you mostly pick its full-stack partner too.',
    notes: {
      script: [
        'Here is the whole landscape on one screen. On the left, UI frameworks. On the right, the full-stack frameworks built on top of them.',
        'React has three serious options: Next.js, React Router and TanStack Start. Vue has Nuxt. Svelte has SvelteKit.',
        'And a few do their own thing: Astro works with any UI framework, while Qwik and Remix 3 bring their own.',
      ],
      sources: [],
    },
  },
];

const fromFramework = (fw: Framework): Omit<Chapter, 'index' | 'atmosphere'> => ({
  slug: fw.slug, title: fw.name, discipline: `${fw.kindLabel ?? tiers[fw.tier].label} · ${fw.tagline}`, screen: fw.name.toUpperCase(),
  claim: fw.bigIdea, kind: 'framework', framework: fw, seconds: 50, notes: {script: fw.script, sources: fw.sources},
});

const closing: Omit<Chapter, 'index' | 'atmosphere'>[] = [
  {
    slug: 'usage-and-satisfaction', title: 'Usage vs satisfaction', discipline: 'What developers say', screen: 'USAGE ≠ LOVE', kind: 'survey', seconds: 50,
    claim: 'The most used framework is not the most loved one.',
    notes: {
      script: [
        'These numbers are from the State of JavaScript 2025 survey. Usage means people who have used it. Satisfaction means users who would use it again.',
        'Next.js leads usage by a mile at 59%, but has the lowest satisfaction here. Astro and SvelteKit are used less but loved more.',
        'So popular is not the same as pleasant. Both numbers matter when you choose.',
        'One caveat: the people who answer this survey are keen developers who chose to take part, not a random sample, so read it as a strong signal rather than the whole truth.',
      ],
      sources: [['State of JavaScript 2025: meta-frameworks', 'https://2025.stateofjs.com/en-US/libraries/meta-frameworks/']],
    },
  },
  {
    slug: 'pick-a-stack', title: 'Pick a stack', discipline: 'Wrap-up', screen: 'PICK A STACK', kind: 'choose', seconds: 60,
    claim: 'Choose by what your site spends most of its time doing, not by what is trending.',
    notes: {
      script: [
        'To finish: there is no best framework, only a best fit.',
        'Mostly content? Astro. A React app with lots of data? Next.js or TanStack Start. Love Svelte or Vue? SvelteKit or Nuxt. A big enterprise team? Angular.',
        'Learn the web platform underneath first. Every framework we saw is built on the same HTML, CSS and JavaScript.',
      ],
      sources: [],
    },
  },
  {
    slug: 'references', title: 'References & questions', discipline: 'Thank you', screen: 'QUESTIONS?', kind: 'refs', seconds: 20,
    claim: 'Every fact in this talk links back to its source. Thank you for listening. Questions?',
    notes: {
      script: [
        'Thank you. All my sources are on this page, and the code and numbers are on each framework page. Happy to take questions.',
        'If asked "which should I learn first?": learn plain JavaScript first, then React for jobs or Svelte or Vue for the gentlest start.',
        'If asked "is jQuery dead?": still on many old sites, but new projects use the browser’s built-in features or a framework instead.',
        'If asked "why not Express, Django or Laravel?": those are back-end frameworks. This talk covers front-end and full-stack JavaScript frameworks, though htmx shows how they can work together.',
        'If asked "why trust the survey?": it is self-selected, so I treat it as a signal and pair it with release data from each project’s official blog.',
      ],
      sources: [],
    },
  },
];

const tierOrder = ['ui', 'fullstack', 'upcoming'];
const ordered = [...frameworks].sort((a, b) => tierOrder.indexOf(a.tier) - tierOrder.indexOf(b.tier));
export const chapters: readonly Chapter[] = [...opening, ...ordered.map(fromFramework), ...closing]
  .map((chapter, index) => ({...chapter, index, atmosphere: index % 2 ? 'cool' : 'warm'}));

export const route = (chapter: Chapter) => `/chapters/${chapter.slug}/`;
export const home = (chapter: Chapter) => `/?chapter=${chapter.slug}`;
export const asset = (chapter: Chapter, kind: 'poster') => `/lesson/${chapter.slug}-${kind}.webp`;
const bySlug = (slug: string) => chapters.find(chapter => chapter.slug === slug)!;
export const frameworkLinks = frameworks.map(fw => [fw.name, route(bySlug(fw.slug))] as const);
export const frameworkGroups = (['ui', 'fullstack', 'upcoming'] as const).map(tier => ({
  label: tiers[tier].label,
  links: frameworks.filter(fw => fw.tier === tier).map(fw => [fw.name, route(bySlug(fw.slug))] as const),
}));
