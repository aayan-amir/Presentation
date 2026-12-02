// Capture each chapter's poster (the still shown before the 3D loads, or with motion paused)
// straight from the live terminal, so the poster always matches the animated CRT.
//
// Usage: build, start `npx astro preview --port 4322`, then
//   node art/capture_posters.mjs [baseUrl] [slug ...]   (no slugs = every chapter)
import fs from 'node:fs';
import path from 'node:path';
import {chromium} from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:4322';
const out = path.resolve('public/lesson');
const browser = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1400, height: 834}, deviceScaleFactor: 1});

const html = await (await fetch(`${base}/`)).text();
const all = [...new Set([...html.matchAll(/href="\/chapters\/([a-z0-9-]+)\/"/g)].map(match => match[1]))];
const wanted = process.argv.slice(3);
const slugs = wanted.length ? all.filter(slug => wanted.includes(slug)) : all;
console.log(`Capturing ${slugs.length} posters from ${base}`);

for (const slug of slugs) {
  await page.goto(`${base}/?chapter=${slug}`);
  await page.waitForSelector('[data-archive][data-mode="three"][data-reveal]', {timeout: 60_000});
  await page.addStyleTag({content: `
    html,body,.archive{background:transparent!important}
    .studio,.loader,.mast,.catalogue,.controls,.scroll-cue,.screen-hint,.machine::before{display:none!important}`});
  await page.waitForTimeout(6200); // let the chapter's CRT program reach a readable frame
  const png = await page.locator('.viewport').screenshot({omitBackground: true, animations: 'allow'});
  const webp = await page.evaluate(async source => {
    const image = new Image();
    image.src = `data:image/png;base64,${source}`;
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), {width: 800, height: 800});
    canvas.getContext('2d').drawImage(image, 0, 0, 800, 800);
    return canvas.toDataURL('image/webp', 0.86).split(',')[1];
  }, png.toString('base64'));
  fs.writeFileSync(path.join(out, `${slug}-poster.webp`), Buffer.from(webp, 'base64'));
  console.log(`  ${slug}-poster.webp`);
}
await browser.close();
