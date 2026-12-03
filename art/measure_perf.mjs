// Measure load and runtime performance of the built site.
// Usage: build, run `npx astro preview --port 4322`, then `node art/measure_perf.mjs [baseUrl]`.
// Frame rates under headless software rendering are pessimistic; the main-thread numbers
// (style recalcs, layouts, script time per second) are the useful, GPU-independent signal.
import {chromium} from '@playwright/test';
const base=process.argv[2]??'http://localhost:4322';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});

async function metrics(cdp){const {metrics}=await cdp.send('Performance.getMetrics');return Object.fromEntries(metrics.map(m=>[m.name,m.value]));}
async function window3s(page,cdp,action){
  const a=await metrics(cdp);
  const frames=page.evaluate(()=>new Promise(res=>{const t=[];let last=performance.now();const end=last+3000;function f(now){t.push(now-last);last=now;if(now<end)requestAnimationFrame(f);else{t.sort((x,y)=>x-y);res({fps:Math.round(t.length/3),p95ms:+t[Math.floor(t.length*.95)].toFixed(1)})}}requestAnimationFrame(f);}));
  await action();
  const f=await frames; const b=await metrics(cdp);
  const per=(k)=>Math.round((b[k]-a[k])/3);
  return {...f,styleRecalcsPerSec:per('RecalcStyleCount'),layoutsPerSec:per('LayoutCount'),scriptMsPerSec:Math.round((b.ScriptDuration-a.ScriptDuration)*1000/3),styleMsPerSec:Math.round((b.RecalcStyleDuration-a.RecalcStyleDuration)*1000/3),layoutMsPerSec:Math.round((b.LayoutDuration-a.LayoutDuration)*1000/3)};
}
async function run(label,url,{throttle=false}={}){
  const page=await browser.newPage({viewport:{width:1440,height:860}});
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Network.enable'); await cdp.send('Performance.enable');
  if(throttle) await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6e6/8,uploadThroughput:750e3/8});
  let bytes=0; cdp.on('Network.loadingFinished',e=>{bytes+=e.encodedDataLength;});
  await page.addInitScript(()=>{window.__lcp=0;new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
    window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value;}).observe({type:'layout-shift',buffered:true});});
  const t0=Date.now();
  await page.goto(base+url,{waitUntil:'load'});
  const out={label,loadMs:Date.now()-t0};
  const home=url.startsWith('/?')||url==='/';
  if(home){try{await page.waitForSelector('[data-archive][data-reveal]',{timeout:60000});out.revealMs=Date.now()-t0;}catch{}}
  await page.waitForTimeout(1500);
  Object.assign(out,await page.evaluate(()=>({fcpMs:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),lcpMs:Math.round(window.__lcp),cls:+window.__cls.toFixed(3),mode:document.querySelector('[data-archive]')?.dataset.mode})));
  out.kbTransferred=Math.round(bytes/1024);
  if(home&&!throttle){
    out.idle=await window3s(page,cdp,()=>page.waitForTimeout(3000));
    out.mouseTilt=await window3s(page,cdp,async()=>{for(let i=0;i<60;i++){await page.mouse.move(200+i*17,150+(i%10)*40);await page.waitForTimeout(45);}});
    out.scrollDive=await window3s(page,cdp,async()=>{for(let i=0;i<30;i++){await page.mouse.wheel(0,90);await page.waitForTimeout(95);}});
  }
  console.log(JSON.stringify(out));
  await page.close();
}
await run('home','/?chapter=react');
await run('home slow4G','/?chapter=react',{throttle:true});
await run('chapter','/chapters/react/');
await run('chapter slow4G','/chapters/react/',{throttle:true});
await browser.close();
