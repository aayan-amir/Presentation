import {frameworks, tiers, type Framework} from './frameworks';

type Kind = 'intro' | 'map' | 'framework' | 'survey' | 'choose' | 'refs';
/** script: what you say (it walks the screen); qa: prepared answers, not part of the timed talk. */
interface Notes {script: readonly string[]; sources: readonly (readonly [string, string])[]; qa?: readonly string[]}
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
  /** Estimated time on this chapter: spoken script + explaining the screen + transition. */
  seconds: number;
  kind: Kind;
  framework?: Framework;
  notes: Notes;
  index: number;
}

const opening: Omit<Chapter, 'index' | 'atmosphere'>[] = [
  {
    slug: 'what-is-a-framework', title: 'What is a web framework?', discipline: 'Start here', screen: 'WEB FRAMEWORKS', kind: 'intro', seconds: 80,
    claim: 'Pre-written code that does the jobs every website needs, so you only write the part that makes yours different.',
    notes: {
      script: [
        'A web framework is pre-written code that does the jobs every website needs, so you only write the part that makes your site different.',
        'Here is the same like button twice. On the left, plain JavaScript: you find the button, listen for clicks and update the page yourself, step by step. On the right, with a framework, you just describe what the button shows, and the framework keeps the page in sync. Both buttons work, try them.',
        'The card lists the four jobs it takes off your hands. UI frameworks like React do the first two; full-stack frameworks like Next.js do all four.',
        'Along the bottom are the words you will see on every page: built in the browser, by a server per visit, or once ahead of time, islands, and hydration. The rest you can read when they come up.',
        'My point today: there is no best framework, only the best fit for what your site mostly does.',
      ],
      sources: [['MDN: Introduction to client-side frameworks', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Frameworks_libraries/Introduction']],
    },
  },
  {
    slug: 'the-map', title: 'The map', discipline: 'Who builds on whom', screen: 'THE MAP', kind: 'map', seconds: 45,
    claim: 'Pick a UI framework and you mostly pick its full-stack partner too.',
    notes: {
      script: [
        'Here is the whole landscape on one screen. Each row is a UI framework, and the arrow points to the full-stack frameworks built on it.',
        'React has three serious options: Next.js, React Router and TanStack Start. Vue has Nuxt. Svelte has SvelteKit.',
        'And a few do their own thing: Astro works with any UI framework, while Qwik and Remix 3 bring their own.',
      ],
      sources: [],
    },
  },
];

// The eyebrow shows where the room is in the run of framework slides, e.g. 'UI framework 3/6'.
const fromFramework = (fw: Framework, _: number, all: readonly Framework[]): Omit<Chapter, 'index' | 'atmosphere'> => {
  const group = all.filter(other => other.tier === fw.tier);
  const position = `${group.indexOf(fw) + 1}/${group.length}`;
  return {
  slug: fw.slug, title: fw.name, // A library like htmx is counted in the UI run but not called a framework; its badge says what it is.
  discipline: `${fw.kindLabel ? 'UI layer' : tiers[fw.tier].label} ${position} · ${fw.tagline}`, screen: fw.name.toUpperCase(),
  claim: fw.bigIdea, kind: 'framework', framework: fw, seconds: 50, notes: {script: fw.script, sources: fw.sources},
  };
};

const closing: Omit<Chapter, 'index' | 'atmosphere'>[] = [
  {
    slug: 'usage-and-satisfaction', title: 'Usage vs satisfaction', discipline: 'What developers say', screen: 'USAGE ≠ LOVE', kind: 'survey', seconds: 50,
    claim: 'The most used framework is not the most loved one.',
    notes: {
      script: [
        'These numbers are from the State of JavaScript 2025 survey. Usage means people who have used it. Satisfaction means users who would use it again.',
        'Next.js leads usage by a mile at 59%, but has the lowest satisfaction of the full-stack frameworks. Astro and SvelteKit are used less but loved more.',
        'The UI frameworks on the right tell the same story: React is used by 85%, but only 72% would use it again. Solid is used by just 10% and is the most loved at 89%.',
        'So popular is not the same as pleasant. One caveat: people chose to answer this survey, so it is a strong signal rather than the whole truth.',
      ],
      sources: [['State of JavaScript 2025: meta-frameworks', 'https://2025.stateofjs.com/en-US/libraries/meta-frameworks/'], ['State of JavaScript 2025: front-end frameworks', 'https://2025.stateofjs.com/en-US/libraries/front-end-frameworks/']],
    },
  },
  {
    slug: 'pick-a-stack', title: 'Pick a stack', discipline: 'Wrap-up', screen: 'PICK A STACK', kind: 'choose', seconds: 60,
    claim: 'Choose by what your site spends most of its time doing, not by what is trending.',
    notes: {
      script: [
        'To finish: there is no best framework, only a best fit.',
        'Mostly content? Astro. A React app with lots of data? Next.js or TanStack Start. Love Svelte or Vue? SvelteKit or Nuxt. Love Solid? SolidStart. A big enterprise team? Angular. Server in Python, Go or PHP? htmx. On React Router or Remix 2, stay there. And if your users are mostly on slow phones, keep an eye on Qwik.',
        'And if you are wondering what to learn first, it is on the right: the web platform, then one UI framework, then its partner from the map.',
      ],
      sources: [],
    },
  },
  {
    slug: 'references', title: 'References & questions', discipline: 'Thank you', screen: 'QUESTIONS?', kind: 'refs', seconds: 20,
    claim: 'Every fact in this talk links back to its source. Thank you for listening. Questions?',
    notes: {
      script: [
        'Thank you. All my sources are on this page. Happy to take questions.',
      ],
      qa: [
        '"Which should I learn first?" Plain JavaScript first, then React for jobs, or Svelte or Vue for the gentlest start.',
        '"Is jQuery dead?" Still on many old sites, but new projects use the browser’s built-in features or a framework instead.',
        '"Why not Express, Django or Laravel?" Those are back-end frameworks. This talk covers front-end and full-stack JavaScript frameworks, though htmx shows how they work together.',
        '"Why trust the survey?" It is self-selected, so I treat it as a signal and pair it with release data from each project’s official blog.',
      ],
      sources: [],
    },
  },
];

/** Speaking pace and per-screen allowances used for every timing in the talk (see art/talk_timing.ts). */
export const WORDS_PER_MINUTE = 125; // a realistic classroom pace, not a fast read-through
export const SCREEN_SECONDS: Record<Kind, number> = {intro: 15, map: 10, framework: 15, survey: 10, choose: 10, refs: 5}; // framework: walking through the code
export const TRANSITION_SECONDS = 2;
const timed = (chapter: Omit<Chapter, 'index' | 'atmosphere'>) => {
  const words = chapter.notes.script.join(' ').split(/\s+/).filter(Boolean).length;
  return {...chapter, seconds: Math.round(words / WORDS_PER_MINUTE * 60) + SCREEN_SECONDS[chapter.kind] + TRANSITION_SECONDS};
};

const tierOrder = ['ui', 'fullstack', 'upcoming'];
const ordered = [...frameworks].sort((a, b) => tierOrder.indexOf(a.tier) - tierOrder.indexOf(b.tier));
export const chapters: readonly Chapter[] = [...opening, ...ordered.map(fromFramework), ...closing]
  .map((chapter, index) => ({...timed(chapter), index, atmosphere: index % 2 ? 'cool' : 'warm'}));

export const route = (chapter: Chapter) => `/chapters/${chapter.slug}/`;
export const home = (chapter: Chapter) => `/?chapter=${chapter.slug}`;
export const asset = (chapter: Chapter, kind: 'poster') => `/lesson/${chapter.slug}-${kind}.webp`;
const bySlug = (slug: string) => chapters.find(chapter => chapter.slug === slug)!;
export const frameworkLinks = frameworks.map(fw => [fw.name, route(bySlug(fw.slug))] as const);
export const frameworkGroups = (['ui', 'fullstack', 'upcoming'] as const).map(tier => ({
  label: tiers[tier].label,
  links: frameworks.filter(fw => fw.tier === tier).map(fw => [fw.name, route(bySlug(fw.slug))] as const),
}));
