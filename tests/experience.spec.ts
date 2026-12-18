import {expect, test} from '@playwright/test';
import {chapters} from '../src/chapters';

test('rapid terminal input opens the latest chapter and Back restores selection', async({page})=>{
  test.setTimeout(120_000); // loads and decodes the 3D model; slow in software-rendered WebKit
  await page.route('**/terminal.glb',request=>request.abort());
  await page.goto('/');
  await expect(page.locator('.actions')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  // Software-rendered Chromium can take several seconds to commit the cross-document view transition.
  await expect(page).toHaveURL(/\/chapters\/react\/$/,{timeout:15_000});
  await expect(page.getByRole('heading',{level:1})).toHaveText('React');
  await expect(page.getByRole('heading',{name:'Use it when'})).toBeVisible();
  await expect(page.locator('.fw-survey')).toContainText('85%');
  await page.getByRole('link',{name:'← Terminal',exact:true}).click();
  await expect(page).toHaveURL(/\?chapter=react$/);
  await expect(page.getByRole('heading',{level:1})).toHaveText('React');
});

test(`all ${chapters.length} chapters form a continuous presentation`, async({page})=>{
  test.setTimeout(chapters.length * 8_000); // every chapter, one after another
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await expect(page.locator('[data-archive]')).toHaveAttribute('data-reduced','');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect.poll(()=>page.locator('.poster').evaluate(img=>(img as HTMLImageElement).naturalWidth)).toBe(800);
  await page.locator('[data-command="open"]').click();
  for(const [index,chapter] of chapters.entries()){
    await expect(page.getByRole('heading',{level:1})).toHaveText(chapter.title);
    if(index<chapters.length-1)await page.locator('a[rel="next"]').click();
  }
  await expect(page.locator('.refs')).toContainText('13,002 respondents');
  await page.keyboard.press('PageUp');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Pick a stack');
  await expect(page.locator('.pick-row')).toHaveCount(11);
  await expect(page.getByText('What should I learn first?')).toBeVisible();
  await page.getByRole('heading',{level:1}).click();
  await page.keyboard.press('p');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Usage vs satisfaction');
});

test('framework menu works; map and survey make their point without clicks', async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await page.getByText('Frameworks',{exact:true}).click();
  await page.getByRole('link',{name:'TanStack Start'}).click();
  // Frameworks without their own slide link to their card on a shared slide.
  await expect(page).toHaveURL(/\/chapters\/also-worth-knowing\/#tanstack-start$/);
  await expect(page.locator('#tanstack-start')).toContainText('Too new for the 2025 survey');
  await page.goto('/chapters/the-map/');
  // Every pair is visible at once: no clicking needed while presenting.
  await expect(page.locator('.map-row')).toHaveCount(7);
  await expect(page.locator('.map-row',{hasText:'Svelte'})).toContainText('SvelteKit');
  await page.goto('/chapters/usage-and-satisfaction/');
  // Usage and satisfaction side by side, sorted by usage: Next.js first, Astro the most loved.
  await expect(page.locator('.survey-row').first()).toContainText('Next.js');
  await expect(page.locator('.survey-row').first()).toContainText('59%');
  await expect(page.locator('.survey-row').first()).toContainText('55%');
  await expect(page.locator('.survey-row',{hasText:'Astro'})).toContainText('94%');
});

test('every framework page shows its own code sample',async({page})=>{
  for(const [slug,snippet] of [['react','useState'],['htmx','hx-post'],['next-js','getMissions'],['astro','client:visible']]){
    await page.goto(`/chapters/${slug}/`);
    await expect(page.locator('.fw-code code')).toContainText(snippet);
  }
  // The other UI frameworks share one slide: the same counter, four ways.
  await page.goto('/chapters/ui-frameworks/');
  for(const [slug,snippet] of [['svelte','$state'],['vue','ref(0)'],['solid','createSignal'],['angular','signal(0)']])
    await expect(page.locator(`#${slug} .cmp-code`)).toContainText(snippet);
});

test.describe('without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('chapter links and the opening definitions remain available',async({page})=>{
    await page.goto('/');
    await page.getByRole('link',{name:'Start chapter 01'}).click();
    await expect(page.getByRole('heading',{level:1})).toHaveText('What is a web framework?');
    await expect(page.getByText('Code that calls your code',{exact:false})).toBeVisible();
    await expect(page.getByText('Without a framework')).toBeVisible();
    await page.locator('a[rel="next"]').click();
    await expect(page.getByRole('heading',{level:1})).toHaveText('The map');
  });
});

test('live orbit is interruptible and context loss exposes the poster',async({page,browserName})=>{
  test.skip(browserName!=='chromium','Live renderer verified in Chromium');
  await page.goto('/');
  await expect(page.locator('[data-archive]')).toHaveAttribute('data-mode','three',{timeout:25_000});
  await page.getByRole('button',{name:'Orbit PC'}).click();
  await expect(page.locator('[data-archive]')).toHaveAttribute('data-orbiting','');
  await page.locator('[data-command="right"]').click();
  await expect(page.getByRole('heading',{level:1})).toHaveText('The map');
  await expect(page.locator('[data-archive]')).not.toHaveAttribute('data-orbiting','',{timeout:15_000});
  await page.locator('canvas').evaluate(canvas=>canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true})));
  await expect(page.locator('[data-archive]')).toHaveAttribute('data-mode','poster');
});
