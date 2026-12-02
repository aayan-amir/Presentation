import {asset, home, chapters as projects, route} from '../chapters';
import type {TerminalScene} from './scene';
import {palette} from './crt';

type Command = 'left' | 'open' | 'right';
const root = document.querySelector<HTMLElement>('[data-archive]');

if (root) mount(root);

function mount(root: HTMLElement) {
  const viewport=root.querySelector<HTMLElement>('.viewport')!;
  const overlay=root.querySelector<HTMLElement>('.keys')!;
  const stage=root.querySelector<HTMLElement>('.stage')!;
  const poster=root.querySelector<HTMLImageElement>('.poster')!;
  const orbit=root.querySelector<HTMLButtonElement>('[data-orbit]')!;
  const motion=root.querySelector<HTMLButtonElement>('[data-motion]')!;
  const entry=root.querySelector<HTMLImageElement>('.entry img')!;
  const mediaMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=false;
  try{paused=localStorage.getItem('index-works-motion')==='pause';}catch{}
  const reduced=()=>paused||mediaMotion.matches;
  let scene:TerminalScene|undefined;
  let requested=fromUrl(), shown=requested;
  let opening=false;
  let timer:number|undefined;
  let sceneRequest=0;
  const posterUrl=(index:number)=>asset(projects[index],'poster');
  function fromUrl(){
    const slug=new URLSearchParams(location.search).get('chapter');
    return Math.max(0,projects.findIndex(project=>project.slug===slug));
  }
  function show(index:number, writeUrl=false){
    const project=projects[index];
    shown=index;
    root.dataset.atmosphere=project.atmosphere;
    root.querySelector('[data-title]')!.textContent=project.title;
    root.querySelector('[data-discipline]')!.textContent=project.discipline;
    root.querySelector('[data-count]')!.textContent=`${String(index+1).padStart(2,'0')} / ${String(projects.length).padStart(2,'0')}`;
    for(const anchor of root.querySelectorAll<HTMLAnchorElement>('a[data-command="open"],a[data-key="open"]')) anchor.href=route(project);
    const nextPoster=posterUrl(index);
    if(poster.getAttribute('src')!==nextPoster)poster.src=nextPoster;
    scene?.select(project);
    if(writeUrl)history.replaceState(history.state,'',home(project));
  }
  function setOrbit(moving:boolean){
    root.toggleAttribute('data-orbiting', moving);
    orbit.innerHTML=moving?'↺ <span>Reset view</span>':'↻ <span>Orbit PC</span>';
  }
  // Loader: the counter eases toward real progress, then the page is revealed.
  const loader=document.querySelector<HTMLElement>('[data-loader]');
  const counter=loader?.querySelector<HTMLElement>('[data-loader-count]');
  let loadTarget=0, loadShown=0, loaderDone=!loader, counting=false;
  function setProgress(fraction:number){
    loadTarget=Math.max(loadTarget,Math.min(fraction,1));
    if(!counting&&!loaderDone){counting=true;requestAnimationFrame(countUp);}
  }
  function countUp(){
    if(loaderDone){counting=false;return;}
    const goal=loadTarget*100;
    loadShown=Math.min(goal,loadShown+Math.max((goal-loadShown)*.14,loadTarget>=1?2.4:.25));
    if(counter)counter.textContent=String(Math.floor(loadShown));
    if(loadTarget>=1&&loadShown>=100){counting=false;window.setTimeout(reveal,160);return;}
    requestAnimationFrame(countUp);
  }
  // Returning from a lesson (its Terminal links set this marker): the page starts inside the CRT.
  let returning=false;
  try{
    const marker=JSON.parse(sessionStorage.getItem('index-works-return')||'null');
    sessionStorage.removeItem('index-works-return');
    returning=!!marker&&Date.now()-marker.time<6000&&marker.slug===projects[fromUrl()].slug;
  }catch{}
  function playReturn(){
    if(!scene||reduced())return;
    onScroll();
    root.dataset.returning='';
    root.dataset.emerging='';
    void stage.offsetWidth;
    scene.emerge();
    requestAnimationFrame(()=>{
      delete root.dataset.emerging;
      window.setTimeout(()=>delete root.dataset.returning,1200);
    });
  }
  function reveal(){
    if(loaderDone)return;
    loaderDone=true;
    if(returning)playReturn();
    if(counter)counter.textContent='100';
    root.dataset.reveal='';
    loader!.dataset.done='';
    window.setTimeout(()=>{loader!.hidden=true;},600);
  }
  window.setTimeout(()=>setProgress(1),9000);
  function stopScene(){
    setProgress(1);
    sceneRequest++;
    stopScroll();
    scene?.dispose();
    scene=undefined;
    root.dataset.mode='poster';
    orbit.disabled=true;
    setOrbit(false);
  }
  // Scroll story: Lenis smooths the wheel; progress drives the scene pose, chrome fade and stage zoom.
  const track=document.querySelector<HTMLElement>('[data-track]');
  let lenis:{destroy():void; scrollTo(target:number,options?:object):void}|undefined;
  function onScroll(){
    if(!track)return;
    const max=track.offsetHeight-innerHeight;
    const p=max>0?Math.min(Math.max(scrollY/max,0),1):0;
    const dive=p<=.4?0:Math.min((p-.4)/.6,1);
    const eased=dive*dive*(3-2*dive);
    const cover=Math.max(innerWidth,innerHeight)/Math.max(stage.offsetWidth,1)*1.08;
    root.style.setProperty('--p',p.toFixed(4));
    root.style.setProperty('--dive',eased.toFixed(4));
    root.style.setProperty('--cover',cover.toFixed(3));
    root.toggleAttribute('data-scrolled',p>.08);
    root.toggleAttribute('data-fullscreen',p>.97);
    // End frame: the CRT fits the window (letterboxed by its own bezel) rather than overfilling it.
    const canvasSize=Math.max(stage.offsetWidth,1)*cover;
    scene?.setScroll(p,Math.min(innerHeight*.92,innerWidth*.96*.75)/canvasSize);
  }
  async function startScroll(){
    if(lenis||!track)return;
    const {default:Lenis}=await import('lenis');
    if(!scene||lenis)return;
    lenis=new Lenis({autoRaf:true,lerp:.09,wheelMultiplier:.9});
    onScroll();
  }
  function stopScroll(){
    lenis?.destroy();
    lenis=undefined;
    root.style.setProperty('--p','0');
    root.style.setProperty('--dive','0');
    root.removeAttribute('data-scrolled');
    root.removeAttribute('data-fullscreen');
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);
  async function startScene(){
    const token=++sceneRequest;
    if(reduced()) return;
    root.dataset.mode='loading';
    setProgress(.04);
    try{
      const {createScene}=await import('./scene');
      if(token!==sceneRequest||reduced())return;
      setProgress(.1);
      const ready=await createScene(viewport,overlay,projects[shown],setOrbit,stopScene,setProgress);
      if(token!==sceneRequest||reduced()){ready.dispose();return;}
      scene=ready;
      scene.select(projects[shown]);
      root.dataset.mode='three';
      orbit.disabled=false;
      void startScroll();
    }catch{
      if(token===sceneRequest)stopScene();
    }
  }
  function applyMotion(){
    root.toggleAttribute('data-reduced',reduced());
    motion.setAttribute('aria-pressed',String(reduced()));
    motion.textContent=reduced()?'Resume motion':'Pause motion';
    motion.disabled=mediaMotion.matches;
    if(reduced()){stopScene();reveal();}
    else if(!scene)void startScene();
  }
  function command(action:Command){
    if(opening)return;
    if(timer!==undefined){clearTimeout(timer);timer=undefined;}
    scene?.reset();
    if(action==='open'){
      opening=true;
      if(shown!==requested)show(requested,true);
      const project=projects[requested];
      if(reduced()){location.assign(route(project));return;}
      scene?.press('open');
      const live=scene;
      if(live){
        // Odama-style handoff: chrome fades, the stage grows to cover the viewport while
        // the camera dives into the CRT, the screen glitches, then the lesson loads.
        const cover=Math.max(innerWidth,innerHeight)/Math.max(stage.offsetWidth,1)*1.08;
        root.style.setProperty('--cover',cover.toFixed(3));
        root.style.setProperty('--entry-bg',palette(project).bg);
        window.setTimeout(async()=>{
          root.dataset.diving='';
          await Promise.race([live.enter(),new Promise(resolve=>setTimeout(resolve,1300))]);
          root.dataset.opening='';
          try{sessionStorage.setItem('index-works-arrival',JSON.stringify({slug:project.slug,time:Date.now()}));}catch{}
          window.setTimeout(()=>location.assign(route(project)),120);
        },85);
        return;
      }
      entry.src=asset(project,'poster');
      window.setTimeout(()=>{
        root.dataset.opening='';
        try{sessionStorage.setItem('index-works-arrival',JSON.stringify({slug:project.slug,time:Date.now()}));}catch{}
        window.setTimeout(()=>location.assign(route(project)),220);
      },85);
      return;
    }
    requested=(requested+(action==='right'?1:-1)+projects.length)%projects.length;
    if(reduced()){show(requested,true);return;}
    scene?.press(action);
    timer=window.setTimeout(()=>{timer=undefined;show(requested,true);},85);
  }
  for(const control of root.querySelectorAll<HTMLElement>('[data-command],[data-key]')){
    control.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      command((control.dataset.command||control.dataset.key) as Command);
    });
  }
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){scene?.reset();return;}
    if(event.key==='Enter' && event.target instanceof HTMLElement && event.target.closest('a,button'))return;
    const action=({ArrowLeft:'left',ArrowRight:'right',Enter:'open'} as const)[event.key as 'ArrowLeft'];
    if(!action||event.ctrlKey||event.altKey||event.metaKey||event.defaultPrevented)return;
    event.preventDefault();
    if(!event.repeat)command(action);
  });
  orbit.addEventListener('click',()=>scene?.orbit());
  motion.addEventListener('click',()=>{
    paused=!paused;
    try{localStorage.setItem('index-works-motion',paused?'pause':'play');}catch{}
    applyMotion();
  });
  mediaMotion.addEventListener('change',applyMotion);
  window.addEventListener('pageshow',event=>{
    if(!event.persisted) return;
    opening=false;
    delete root.dataset.opening;
    const dived=root.hasAttribute('data-diving');
    delete root.dataset.diving;
    scene?.reset();
    onScroll();
    if(dived)playReturn();
    requested=fromUrl();
    show(requested);
    applyMotion();
  });
  window.addEventListener('pagehide',event=>{if(!event.persisted)stopScene();});
  window.addEventListener('popstate',()=>{requested=fromUrl();show(requested);});
  show(requested);
  overlay.hidden=false;
  root.querySelector<HTMLElement>('.actions')!.hidden=false;
  root.querySelector<HTMLElement>('.project-links')!.hidden=true;
  if(new URLSearchParams(location.search).has('chapter')) stage.focus({preventScroll:true});
  requestAnimationFrame(()=>requestAnimationFrame(applyMotion));
}
