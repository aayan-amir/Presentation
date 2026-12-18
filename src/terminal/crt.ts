// Live CRT programs: one small animated scene per chapter, drawn on a 2D canvas
// that scene.ts maps onto the terminal's screen. Everything is code — no video.
import type {Chapter} from '../chapters';
import {pairs, frameworks, compareSlugs, moreSlugs} from '../frameworks';
import survey from '../survey.json';

type Ctx = CanvasRenderingContext2D;
interface Palette {bg:string; fg:string; dim:string; accent:string; hot:string}

const PIXEL = '"Geist Pixel", ui-monospace, monospace';
const fixed: Record<string, Palette> = {
  'what-is-a-framework': {bg:'#0f2420', fg:'#f3e3a2', dim:'#3d5a4f', accent:'#9fe0c4', hot:'#ff7021'},
  'the-map':             {bg:'#14110e', fg:'#f5ecdf', dim:'#4a3f33', accent:'#ff9a52', hot:'#5fd4ff'},
  'usage-and-satisfaction': {bg:'#0d1726', fg:'#e6f0ff', dim:'#263d5c', accent:'#7fb2ff', hot:'#ff7021'},
  'references':          {bg:'#120d0a', fg:'#fff3e6', dim:'#4a3a2e', accent:'#ff7021', hot:'#ffd29a'},
  'ui-frameworks':       {bg:'#10131c', fg:'#eef1f8', dim:'#2b3247', accent:'#ff8a4c', hot:'#ff7021'},
  'also-worth-knowing':  {bg:'#151020', fg:'#f1ecff', dim:'#3a3052', accent:'#b79cff', hot:'#ff7021'},
  'pick-a-stack':        {bg:'#141d08', fg:'#f0ffbd', dim:'#34461a', accent:'#c8f05a', hot:'#ff7021'},
};
/** CRT colours for a chapter: frameworks glow in their own colour on a deep tint of it. */
export function palette(chapter:Chapter): Palette {
  if(fixed[chapter.slug]) return fixed[chapter.slug];
  const fw=chapter.framework;
  if(!fw) return fixed['the-map'];
  return {bg:mix(fw.color,'#05070a',.86), fg:'#f2f4f8', dim:mix(fw.color,'#05070a',.6), accent:fw.color, hot:'#ff7021'};
}
function mix(a:string, b:string, amount:number) {
  const n=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const [x,y]=[n(a),n(b)];
  return '#'+x.map((v,i)=>Math.round(v*(1-amount)+y[i]*amount).toString(16).padStart(2,'0')).join('');
}

const ease = (t:number) => 1-Math.pow(1-Math.min(Math.max(t,0),1),4);
const loop = (t:number, period:number) => (t%period)/period;
// Text is read through glass at a distance, so everything is drawn 30% larger than its nominal size.
const font = (ctx:Ctx, size:number) => {ctx.font=`${Math.round(size*1.3)}px ${PIXEL}`;};

function header(ctx:Ctx, p:Palette, chapter:Chapter, t:number, total:number) {
  font(ctx,20); ctx.textBaseline='top'; ctx.fillStyle=p.dim;
  ctx.fillText(`CRT-02 / ${String(chapter.index+1).padStart(2,'0')} of ${String(total).padStart(2,'0')}`,40,34);
  ctx.fillStyle=Math.floor(t*2)%2?p.hot:p.dim;
  ctx.beginPath(); ctx.arc(726,44,7,0,Math.PI*2); ctx.fill();
  font(ctx,38); ctx.fillStyle=p.fg; ctx.fillText(chapter.screen,40,66);
}
function box(ctx:Ctx, x:number, y:number, w:number, h:number, stroke:string, fill?:string) {
  if(fill){ctx.fillStyle=fill; ctx.fillRect(x,y,w,h);}
  ctx.strokeStyle=stroke; ctx.lineWidth=2; ctx.strokeRect(x+1,y+1,w-2,h-2);
}
function label(ctx:Ctx, text:string, x:number, y:number, size:number, color:string, align:CanvasTextAlign='left') {
  font(ctx,size); ctx.fillStyle=color; ctx.textAlign=align; ctx.textBaseline='middle'; ctx.fillText(text,x,y); ctx.textAlign='left';
}

// 01 · Without vs with: both buttons count the same clicks at the same speed. The difference is
// who does the work: by hand you write four steps per update; with a framework you write none.
function stack(ctx:Ctx, p:Palette, t:number) {
  const cycle=4, k=loop(t,cycle), likes=Math.floor(t/cycle)+(k>.7?1:0);
  const steps=['FIND BUTTON','LISTEN FOR CLICK','UPDATE TEXT','UPDATE STYLE'], soft=mix(p.fg,p.bg,.45);
  const pop=1-ease((k-.7)*5), scale=k>.7?1+pop*.15:1;
  const heart=(x:number,color:string)=>{ctx.save(); ctx.translate(x,362); ctx.scale(scale,scale); label(ctx,'♥ '+likes,0,0,36,color,'center'); ctx.restore();};
  // Left panel: by hand — the steps tick off before the count changes
  box(ctx,36,150,336,300,p.dim,'#00000040');
  label(ctx,'BY HAND',56,180,20,p.hot);
  steps.forEach((step,i)=>{const done=k*5>i+.7, active=!done&&k*5>i, y=214+i*30;
    label(ctx,(done?'✓ ':active?'▶ ':'· ')+step,56,y,14,done?p.fg:active?p.hot:soft);});
  heart(204,p.fg);
  label(ctx,'YOU WRITE: 4 STEPS',204,412,17,p.hot,'center');
  // Right panel: with a framework — same click, same count, nothing to write
  box(ctx,396,150,336,300,p.accent,'#9fe0c41a');
  label(ctx,'FRAMEWORK',416,180,20,p.accent);
  label(ctx,'<button>♥ {likes}</button>',416,218,14,p.fg);
  label(ctx,'FRAMEWORK UPDATES IT',416,250,14,soft);
  heart(564,p.accent);
  label(ctx,'YOU WRITE: 0 STEPS',564,412,17,p.accent,'center');
}

// 07 · Two series race: usage climbs, satisfaction overtakes.
function surveyProgram(ctx:Ctx, p:Palette, t:number) {
  const rows=survey.rows;
  const k=loop(t,7), mode=k<.5?0:1, g=ease((k%.5)*2/.6);
  label(ctx,mode?'WOULD USE AGAIN':'HAVE USED IT',40,188,22,mode?p.hot:p.accent);
  rows.forEach((row,i)=>{const y=218+i*44, v=(mode?row.satisfaction:row.usage)/100*g;
    label(ctx,row.name,40,y+13,17,p.fg); ctx.fillStyle=p.dim; ctx.fillRect(230,y,430,26);
    ctx.fillStyle=mode?p.hot:p.accent; ctx.fillRect(230,y,430*v,26);
    label(ctx,`${Math.round(v*100)}%`,676,y+13,17,p.fg);});
}

// The map · UI frameworks on the left light up their full-stack partners on the right.
const shortName=(name:string)=>name.split(' (')[0].split(':')[0];
const mapRight=[...new Set(pairs.flatMap(pair=>pair.stacks.map(stack=>shortName(stack.name))))].slice(0,9);
const mapLit=pairs.map(pair=>new Set(pair.stacks.map(stack=>shortName(stack.name))));
function mapProgram(ctx:Ctx, p:Palette, t:number) {
  const active=Math.floor(t/1.5)%pairs.length, k=(t%1.5)/1.5;
  const right=mapRight;
  pairs.forEach((pair,i)=>{const on=i===active, y=180+i*44;
    box(ctx,40,y,200,36,on?p.accent:p.dim,on?'#ff9a5222':undefined); label(ctx,pair.ui,56,y+18,17,on?p.accent:p.dim);});
  const lit=mapLit[active];
  right.forEach((name,i)=>{const on=lit.has(name), y=172+i*36;
    label(ctx,(on?'▶ ':'  ')+name,470,y+16,16,on?p.fg:p.dim);
    if(on){const from=[240,198+active*44], to=[460,y+16], e=ease(k*2);
      ctx.strokeStyle=p.hot; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(from[0],from[1]); ctx.lineTo(from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e); ctx.stroke();}});
}

// Every framework page · its own code sample types itself, then its survey numbers fill in.
const codeLines=new Map<string,{lines:string[];total:number}>();
function frameworkProgram(ctx:Ctx, p:Palette, t:number, chapter:Chapter) {
  const fw=chapter.framework!;
  let cached=codeLines.get(fw.slug);
  if(!cached){
    const lines=fw.code.split('\n').filter(line=>line.trim()).slice(0,7).map(line=>line.length>40?line.slice(0,39)+'…':line);
    cached={lines,total:lines.join('').length};
    codeLines.set(fw.slug,cached);
  }
  const {lines,total}=cached;
  const k=loop(t,9), typed=Math.floor(ease(k*1.8)*total);
  box(ctx,36,150,696,272,p.dim,'#00000040');
  let left=typed;
  lines.forEach((line,i)=>{const shown=line.slice(0,Math.max(0,left)); left-=line.length;
    if(shown) label(ctx,shown+(left<0&&left>-line.length&&Math.floor(t*2.5)%2?'█':''),56,180+i*34,15.5,i===0?p.accent:p.fg);});
  const s=fw.survey;
  if(s){const g=ease((k-.45)*3);
    [['USED',s.usage,p.accent],['AGAIN',s.satisfaction,p.hot]].forEach(([name,v,color],i)=>{const x=36+i*352;
      label(ctx,name as string,x,452,15,p.dim); ctx.fillStyle=p.dim; ctx.fillRect(x+92,444,220,16);
      ctx.fillStyle=color as string; ctx.fillRect(x+92,444,220*(v as number)/100*g,16);
      label(ctx,`${Math.round((v as number)*g)}%`,x+322,452,15,p.fg);});
  } else label(ctx,fw.status.toUpperCase().slice(0,44),36,452,14,p.accent);
}

// Same job, different style · lines needed for one counter, bar by bar, in each framework's colour.
const counterRows=['react',...compareSlugs].map(slug=>{const f=frameworks.find(x=>x.slug===slug)!;
  return {name:f.name.toUpperCase(),color:f.color,lines:f.code.split('\n').filter(l=>l.trim()).length};});
function compareProgram(ctx:Ctx, p:Palette, t:number) {
  const k=loop(t,10), max=Math.max(...counterRows.map(r=>r.lines));
  label(ctx,'LINES FOR ONE COUNTER',40,178,20,p.accent);
  counterRows.forEach((row,i)=>{const y=212+i*50, g=ease((k*10-i*.12)/.5)*(1-ease((k-.94)*18));
    label(ctx,row.name,40,y+16,18,p.fg); ctx.fillStyle=p.dim; ctx.fillRect(220,y,420,32);
    ctx.fillStyle=row.color; ctx.fillRect(220,y,420*row.lines/max*g,32);
    label(ctx,String(Math.round(row.lines*g)),660,y+16,18,p.fg);});
}

// Also worth knowing · six names; each lights up in turn with its one-line twist.
const moreRows=moreSlugs.map(slug=>{const f=frameworks.find(x=>x.slug===slug)!;return {name:f.name.toUpperCase(),color:f.color,tag:f.tagline.toUpperCase()};});
function moreProgram(ctx:Ctx, p:Palette, t:number) {
  const active=Math.floor(t/1.4)%moreRows.length;
  moreRows.forEach((row,i)=>{const on=i===active, x=40+(i%2)*352, y=168+Math.floor(i/2)*84;
    box(ctx,x,y,336,70,on?row.color:p.dim,on?'#ffffff12':undefined);
    label(ctx,row.name,x+18,y+24,19,on?row.color:p.fg);
    label(ctx,row.tag.slice(0,30),x+18,y+52,12,on?p.fg:mix(p.fg,p.bg,.5));});
}

// 08 · A selector dial sweeps across project types and lands on a stack.
function pick(ctx:Ctx, p:Palette, t:number) {
  const opts=['CONTENT SITE → ASTRO','REACT APP → NEXT.JS','URL STATE → TANSTACK','SVELTE TEAM → SVELTEKIT'];
  const i=Math.floor(t/1.6)%opts.length, k=(t%1.6)/1.6, cx=190, cy=320, r=100;
  ctx.strokeStyle=p.dim; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(cx,cy,r,Math.PI,0); ctx.stroke();
  for(let j=0;j<4;j++){const a=Math.PI+(j+.5)/4*Math.PI;ctx.fillStyle=j===i?p.accent:p.dim;ctx.beginPath();ctx.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r,8,0,Math.PI*2);ctx.fill();}
  const from=Math.PI+(((i+3)%4)+.5)/4*Math.PI, to=Math.PI+(i+.5)/4*Math.PI, a=from+(to-from)*ease(k*2.2);
  ctx.strokeStyle=p.hot; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(a)*(r-18),cy+Math.sin(a)*(r-18)); ctx.stroke();
  opts.forEach((o,j)=>label(ctx,(j===i?'▶ ':'  ')+o,330,230+j*44,19,j===i?p.accent:p.dim));
}

// Closing · a big blinking question.
function thanks(ctx:Ctx, p:Palette, t:number) {
  label(ctx,'THANK YOU',384,250,52,p.fg,'center');
  label(ctx,'QUESTIONS?'+(Math.floor(t*1.6)%2?'█':' '),384,330,34,p.accent,'center');
  label(ctx,'SOURCES ON SCREEN · NOTES AT /NOTES',384,420,14,p.dim,'center');
}

const programs: Record<string, (ctx:Ctx,p:Palette,t:number)=>void> = {
  references:thanks,
  'what-is-a-framework':stack, 'the-map':mapProgram, 'ui-frameworks':compareProgram, 'also-worth-knowing':moreProgram, 'usage-and-satisfaction':surveyProgram, 'pick-a-stack':pick,
};

/** Draw one frame of a chapter's CRT program into the area above the ticker. */
const vignettes=new WeakMap<Ctx,CanvasGradient>();
const palettes=new Map<string,Palette>();
export function drawProgram(ctx:Ctx, chapter:Chapter, total:number, seconds:number, width:number, height:number) {
  // Palette and vignette are cached: they never change for a chapter / canvas.
  let p=palettes.get(chapter.slug);
  if(!p){p=palette(chapter);palettes.set(chapter.slug,p);}
  ctx.save();
  ctx.fillStyle=p.bg; ctx.fillRect(0,0,width,height);
  let vignette=vignettes.get(ctx);
  if(!vignette){
    vignette=ctx.createRadialGradient(width/2,height/2,height*.25,width/2,height/2,height*.85);
    vignette.addColorStop(0,'rgba(255,255,255,.05)'); vignette.addColorStop(1,'rgba(0,0,0,.45)');
    vignettes.set(ctx,vignette);
  }
  header(ctx,p,chapter,seconds,total);
  if(programs[chapter.slug]) programs[chapter.slug](ctx,p,seconds);
  else if(chapter.framework) frameworkProgram(ctx,p,seconds,chapter);
  ctx.fillStyle=vignette; ctx.fillRect(0,0,width,height);
  ctx.restore();
}

/** Odama-style switch: orange/teal blocks and RGB-split bars that clear over `progress` 0→1. */
export function drawGlitch(ctx:Ctx, progress:number, width:number, height:number, seed:number) {
  if(progress>=1) return;
  const density=1-ease(progress);
  let s=seed;
  const rand=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  const cols=16, rows=12, cw=width/cols, ch=height/rows;
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    if(rand()>density*.9) continue;
    const r=rand();
    ctx.fillStyle=r<.45?'#ff7021':r<.8?'#2fd6c8':'#05080b';
    ctx.fillRect(x*cw,y*ch,cw*(1+Math.floor(rand()*3)),ch);
  }
  for(let i=0;i<6*density;i++){
    const y=rand()*height, h=4+rand()*14;
    ctx.fillStyle='rgba(255,40,120,.5)'; ctx.fillRect(-8,y,width,h);
    ctx.fillStyle='rgba(40,220,255,.5)'; ctx.fillRect(8,y+3,width,h);
  }
}
