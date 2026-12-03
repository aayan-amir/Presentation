// Walk the whole talk the way the presenter will: every chapter, in order, with the keyboard.
// Reports, per screen and projector size, whether the content fits without scrolling, and how
// long each step to the next chapter takes.
// Usage: build, run `npx astro preview --port 4322`, then `node art/walkthrough.mjs [baseUrl]`.
import {chromium} from '@playwright/test';
const base = process.argv[2] ?? 'http://localhost:4322';
const browser = await chromium.launch();
for (const [width, height] of [[1920, 1080], [1366, 768]]) {
  const page = await browser.newPage({viewport: {width, height}});
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto(`${base}/chapters/what-is-a-framework/`);
  const rows = [];
  for (;;) {
    await page.waitForTimeout(1600); // arrival animation
    const info = await page.evaluate(() => {
      const nav = document.querySelector('.chapter-nav')?.getBoundingClientRect().height ?? 0;
      const visible = innerHeight - nav;
      const body = document.querySelector('.lesson-body');
      const last = [...(body?.children ?? [])].filter(el => !el.classList.contains('notes-hint')).at(-1);
      const bottom = last ? last.getBoundingClientRect().bottom + scrollY : 0;
      const lesson = document.querySelector('.lesson');
      return {slug: document.querySelector('[data-slug]')?.getAttribute('data-slug'), overflow: Math.max(0, Math.round(bottom - visible)), next: !!document.querySelector('a[rel="next"]'), natural: lesson?.getAttribute('data-slide-height'), scale: lesson?.style.getPropertyValue('--slide-scale'), left: Math.round(document.querySelector('.lead h1')?.getBoundingClientRect().left ?? 0)};
    });
    rows.push(info);
    if (!info.next) break;
    const t0 = Date.now();
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(slug => document.querySelector('[data-slug]')?.getAttribute('data-slug') !== slug, info.slug);
    info.stepMs = Date.now() - t0;
  }
  const over = rows.filter(row => row.overflow > 0);
  console.log(`\n${width}×${height}: ${rows.length} screens, ${over.length} need scrolling`);
  for (const row of rows) console.log(`  ${row.slug.padEnd(24)} ${row.overflow ? `overflows by ${row.overflow}px` : 'fits'} · design height ${row.natural} · scale ${row.scale} · title x=${row.left}${row.stepMs ? ` · next in ${row.stepMs}ms` : ''}`);
  await page.close();
}
await browser.close();
