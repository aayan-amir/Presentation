import {frameworks, tiers, type Framework} from './frameworks';

type Kind = 'intro' | 'map' | 'framework' | 'survey' | 'choose';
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
    slug: 'what-is-a-framework', title: 'What is a web framework?', discipline: 'Start here', screen: 'WEB FRAMEWORKS', kind: 'intro', seconds: 60,
    claim: 'A framework gives you ready-made answers for the jobs every website has: pages, URLs, data and interactivity.',
    notes: {
      script: [
        'Every website is built from the same three things the browser understands: HTML for structure, CSS for looks and JavaScript for behaviour.',
        'Frameworks sit on top of that in two layers. UI frameworks like React build the interactive pieces. Full-stack frameworks like Next.js add pages, URLs, servers and data loading around them.',
        'Today we will meet the main ones in both layers, then look at which ones people actually like using.',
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
  slug: fw.slug, title: fw.name, discipline: `${tiers[fw.tier].label} · ${fw.tagline}`, screen: fw.name.toUpperCase(),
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
        'Learn the web platform underneath first. Every framework we saw is built on the same HTML, CSS and JavaScript. Thank you, any questions?',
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
