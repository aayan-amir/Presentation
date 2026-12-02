// Live CRT programs: one small animated scene per chapter, drawn on a 2D canvas
// that scene.ts maps onto the terminal's screen. Everything is code — no video.
import type {Chapter} from '../chapters';

type Ctx = CanvasRenderingContext2D;
interface Palette {bg:string; fg:string; dim:string; accent:string; hot:string}

const PIXEL = '"Geist Pixel", ui-monospace, monospace';
export const palettes: Record<Chapter['slug'], Palette> = {
  'what-is-a-framework': {bg:'#0f2420', fg:'#f3e3a2', dim:'#3d5a4f', accent:'#9fe0c4', hot:'#ff7021'},
  languages:             {bg:'#0e1430', fg:'#e8eeff', dim:'#2b3870', accent:'#f5e077', hot:'#ff7021'},
  'next-js':             {bg:'#0a1a22', fg:'#c9fff3', dim:'#1f4450', accent:'#8ce7d3', hot:'#ff7021'},
  astro:                 {bg:'#211027', fg:'#ffe5d6', dim:'#4c2a55', accent:'#ffb37a', hot:'#ff5fa2'},
  'remix-3':             {bg:'#1b1230', fg:'#f3e8ff', dim:'#3d2c63', accent:'#dca7ff', hot:'#ff7021'},
  'two-to-watch':        {bg:'#1d130f', fg:'#ffeedd', dim:'#4a3428', accent:'#ff9a52', hot:'#5fd4ff'},
  'usage-and-satisfaction': {bg:'#0d1726', fg:'#e6f0ff', dim:'#263d5c', accent:'#7fb2ff', hot:'#ff7021'},
  'pick-a-stack':        {bg:'#141d08', fg:'#f0ffbd', dim:'#34461a', accent:'#c8f05a', hot:'#ff7021'},
};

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

// 01 · Three layers drop in and stack: platform → UI → framework, then hold, then lift away.
function stack(ctx:Ctx, p:Palette, t:number) {
  const k=loop(t,6), names=['WEB PLATFORM','UI COMPONENTS','APP FRAMEWORK'], colors=[p.accent,'#91bde1',p.fg];
  for(let i=0;i<3;i++){
    const enter=ease((k*6-i*.55)/.7), leave=ease((k*6-5.2)/.6);
    const y=430-i*92 - (1-enter)*260 - leave*30;
    ctx.globalAlpha=enter*(1-leave);
    const w=440-i*40, x=384-w/2;
    ctx.fillStyle=p.dim; ctx.fillRect(x+10,y+12,w,62);
    box(ctx,x,y,w,62,colors[i],p.bg);
    label(ctx,String(i+1).padStart(2,'0'),x+18,y+31,18,colors[i]);
    label(ctx,names[i],x+w/2+10,y+31,24,colors[i],'center');
  }
  ctx.globalAlpha=1;
}

// 02 · A code line types itself, language by language.
const snippets=[['JS',"button.onclick = open"],['TS',"let title: string"],['PY','def forecast(): ...'],['GO','http.HandleFunc(...)'],['RS','fn pixels() -> u32']];
const langColors=['#f5e077','#a9c5ff','#ffe2a3','#8fe5ef','#ffb6a7'];
function languages(ctx:Ctx, p:Palette, t:number) {
  const per=2.6, i=Math.floor(t/per)%snippets.length, k=(t%per)/per;
  const [mark,code]=snippets[i], color=langColors[i];
  font(ctx,150); ctx.textBaseline='alphabetic'; ctx.lineWidth=2; ctx.strokeStyle=color;
  ctx.globalAlpha=.25+.75*ease(k*4); ctx.strokeText(mark,470,330); ctx.globalAlpha=1;
  const shown=code.slice(0,Math.floor(ease(k*1.6)*code.length));
  box(ctx,40,370,688,64,p.dim,'#00000055');
  label(ctx,'> '+shown+(Math.floor(t*2.5)%2?'█':' '),60,403,24,color);
  snippets.forEach(([m],j)=>{label(ctx,m,60+j*62,196,22,j===i?color:p.dim); if(j===i){ctx.fillStyle=color;ctx.fillRect(58+j*62,214,30,3);}});
}

// 03 · Server renders, packets stream to the browser, the browser's bars come alive.
function nextjs(ctx:Ctx, p:Palette, t:number) {
  box(ctx,48,180,250,220,p.accent); label(ctx,'SERVER',173,210,22,p.accent,'center');
  box(ctx,470,180,250,220,p.fg); label(ctx,'BROWSER',595,210,22,p.fg,'center');
  for(let r=0;r<4;r++){const w=150*(.5+.5*Math.abs(Math.sin(t*1.3+r)));ctx.fillStyle=p.dim;ctx.fillRect(78,245+r*34,190,18);ctx.fillStyle=p.accent;ctx.fillRect(78,245+r*34,w,18);}
  ctx.strokeStyle=p.dim; ctx.setLineDash([6,8]); ctx.beginPath(); ctx.moveTo(300,290); ctx.lineTo(468,290); ctx.stroke(); ctx.setLineDash([]);
  for(let n=0;n<4;n++){const k=loop(t+n*.45,1.8);ctx.fillStyle=n%2?p.hot:p.accent;ctx.fillRect(300+k*160,284,12,12);}
  for(let b=0;b<5;b++){const h=40+110*(.5+.5*Math.sin(t*2+b*.9));ctx.fillStyle=b===4?p.hot:p.fg;ctx.fillRect(500+b*42,385-h,28,h);}
}

// 04 · A grey HTML page; interactive islands wake up one at a time.
function astro(ctx:Ctx, p:Palette, t:number) {
  box(ctx,96,170,576,250,p.dim,'#ffffff08');
  for(let r=0;r<6;r++){ctx.fillStyle=p.dim;ctx.fillRect(126,198+r*34,r%3===2?300:480,12);}
  const islands=[[390,190,250,70],[126,320,200,80],[420,320,220,80]], active=Math.floor(t/1.4)%3, k=(t%1.4)/1.4;
  islands.forEach(([x,y,w,h],i)=>{
    const on=i===active, glow=on?ease(k*3):0;
    ctx.fillStyle=on?`rgba(255,179,122,${.15+.25*glow})`:'#ffffff0a'; ctx.fillRect(x,y,w,h);
    ctx.strokeStyle=on?p.accent:p.dim; ctx.lineWidth=on?3:2; ctx.strokeRect(x,y,w,h);
    label(ctx,on?'HYDRATED ●':'static',x+w/2,y+h/2,on?20:18,on?p.accent:p.dim,'center');
  });
}

// 05 · A request travels: Request → Handler → Response, then loops.
function remix(ctx:Ctx, p:Palette, t:number) {
  const steps=['REQUEST','HANDLER','RESPONSE'], k=loop(t,3), pos=k*3;
  steps.forEach((s,i)=>{const x=60+i*232, lit=Math.floor(pos)===i;
    box(ctx,x,240,190,110,lit?p.accent:p.dim,lit?'#dca7ff22':undefined);
    label(ctx,s,x+95,280,22,lit?p.accent:p.fg,'center');
    label(ctx,['GET /missions','loader()','200 · HTML'][i],x+95,318,17,lit?p.fg:p.dim,'center');
    if(i<2){ctx.fillStyle=p.dim;ctx.fillRect(x+192,293,38,4);}
  });
  const x=155+pos/3*464;
  ctx.fillStyle=p.hot; ctx.beginPath(); ctx.arc(x,210,9,0,Math.PI*2); ctx.fill();
}

// 06 · Split screen: typed route on the left, compiled component on the right.
function watch(ctx:Ctx, p:Palette, t:number) {
  box(ctx,40,180,330,230,p.accent); box(ctx,398,180,330,230,p.hot);
  label(ctx,'TANSTACK START',205,208,20,p.accent,'center'); label(ctx,'SVELTEKIT',563,208,20,p.hot,'center');
  const url='/missions?status=active', u=url.slice(0,Math.floor(loop(t,3.2)*1.4*url.length));
  label(ctx,u+(Math.floor(t*2.5)%2?'█':''),62,260,18,p.fg);
  ['Aurora  · active','Meridian · archived','Vega    · active'].forEach((row,i)=>{const show=!u.includes('active')||!row.includes('archived');ctx.globalAlpha=show?1:.2;label(ctx,row,62,310+i*30,17,p.fg);});
  ctx.globalAlpha=1;
  const st=Math.floor(t/1.1)%3;
  ['+page.svelte','load()','<h1>{mission}</h1>'].forEach((s,i)=>{label(ctx,(i===st?'▶ ':'  ')+s,420,268+i*40,19,i===st?p.hot:p.dim);});
}

// 07 · Two series race: usage climbs, satisfaction overtakes.
function survey(ctx:Ctx, p:Palette, t:number) {
  const names=['Next.js','Astro','SvelteKit','Remix'], use=[.59,.39,.26,.2], sat=[.55,.92,.88,.7];
  const k=loop(t,6), mode=k<.5?0:1, g=ease((k%.5)*2/.6);
  label(ctx,mode?'SATISFACTION':'USAGE',40,190,22,mode?p.hot:p.accent);
  names.forEach((n,i)=>{const y=225+i*48, v=(mode?sat:use)[i]*g;
    label(ctx,n,40,y+14,18,p.fg); ctx.fillStyle=p.dim; ctx.fillRect(220,y,460,28);
    ctx.fillStyle=mode?p.hot:p.accent; ctx.fillRect(220,y,460*v,28);
    label(ctx,`${Math.round(v*100)}%`,690,y+14,17,p.fg);});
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

const programs: Record<Chapter['slug'], (ctx:Ctx,p:Palette,t:number)=>void> = {
  'what-is-a-framework':stack, languages, 'next-js':nextjs, astro, 'remix-3':remix,
  'two-to-watch':watch, 'usage-and-satisfaction':survey, 'pick-a-stack':pick,
};

/** Draw one frame of a chapter's CRT program into the area above the ticker. */
export function drawProgram(ctx:Ctx, chapter:Chapter, total:number, seconds:number, width:number, height:number) {
  const p=palettes[chapter.slug];
  ctx.save();
  ctx.fillStyle=p.bg; ctx.fillRect(0,0,width,height);
  const vignette=ctx.createRadialGradient(width/2,height/2,height*.25,width/2,height/2,height*.85);
  vignette.addColorStop(0,'rgba(255,255,255,.05)'); vignette.addColorStop(1,'rgba(0,0,0,.45)');
  header(ctx,p,chapter,seconds,total);
  programs[chapter.slug](ctx,p,seconds);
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
