// The home page only needs a small index of chapters (titles, labels, colours). It is embedded
// in the HTML as JSON by index.astro, so the home script doesn't bundle every framework page's
// content. The full chapter data loads with the 3D scene, which needs it for the CRT screens.
export interface ChapterSummary {
  slug: string;
  title: string;
  discipline: string;
  atmosphere: 'warm' | 'cool';
  /** CRT background colour, used for the Enter handoff. */
  bg: string;
  index: number;
}

const element = document.getElementById('chapter-data');
export const chapters: ChapterSummary[] = element ? JSON.parse(element.textContent || '[]') : [];
export const route = (chapter: ChapterSummary) => `/chapters/${chapter.slug}/`;
export const home = (chapter: ChapterSummary) => `/?chapter=${chapter.slug}`;
export const asset = (chapter: ChapterSummary, kind: 'poster') => `/lesson/${chapter.slug}-${kind}.webp`;
