export {};

const lesson=document.querySelector<HTMLElement>('[data-lesson]');
if(lesson)mount(lesson);

function mount(page:HTMLElement){
  // Tell an open speaker-notes window which chapter is on screen.
  try{new BroadcastChannel('mwf-notes').postMessage(page.dataset.slug);}catch{}
  // Going back to the terminal plays the camera pull-out there; mark the trip.
  const markReturn=()=>{try{sessionStorage.setItem('index-works-return',JSON.stringify({slug:page.dataset.slug,time:Date.now()}));}catch{}};
  for(const link of page.querySelectorAll<HTMLAnchorElement>('a[data-return]')) link.addEventListener('click',markReturn);
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.repeat)return;
    if(event.key==='Escape'&&!document.querySelector('details[open]')){
      const terminal=page.querySelector<HTMLAnchorElement>('a[data-return]');
      if(terminal){event.preventDefault();markReturn();location.assign(terminal.href);return;}
    }
    // Presenter clickers send PageDown/PageUp or arrows; N/P work too. They keep working after
    // clicking a demo button; only text fields keep the keys for themselves.
    if(event.target instanceof Element && event.target.closest('input,select,textarea,video,[contenteditable]'))return;
    const key=event.key.toLowerCase();
    // S opens the speaker notes for this chapter in a separate window (for the laptop screen).
    if(key==='s'){event.preventDefault();window.open(`/notes/#${page.dataset.slug}`,'speaker-notes','popup,width=720,height=900');return;}
    // PageDown/PageUp scroll the page first and only change chapter at the bottom/top,
    // so a clicker can still reach content below the fold. Arrows and N/P always change chapter.
    const scroller=document.scrollingElement??document.documentElement;
    const atBottom=scroller.scrollTop+innerHeight>=scroller.scrollHeight-4;
    const atTop=scroller.scrollTop<=4;
    if(key==='pagedown'&&!atBottom)return;
    if(key==='pageup'&&!atTop)return;
    const destination=['n','pagedown','arrowright'].includes(key)?page.dataset.next:['p','pageup','arrowleft'].includes(key)?page.dataset.prev:undefined;
    if(destination){event.preventDefault();location.assign(destination);}
  });
  let motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{
    const arrival=JSON.parse(sessionStorage.getItem('index-works-arrival')||'null');
    sessionStorage.removeItem('index-works-arrival');
    motion=motion&&localStorage.getItem('index-works-motion')!=='pause';
    if(motion&&arrival?.slug===page.dataset.slug&&Date.now()-arrival.time<4500)page.dataset.arrival='';
  }catch{}
  // Stream the headline in word by word (textContent stays identical).
  const heading=page.querySelector<HTMLElement>('.lead h1');
  if(motion&&heading){
    const words=(heading.textContent||'').trim().split(/\s+/);
    heading.replaceChildren(...words.flatMap((word,i)=>{
      const span=document.createElement('span');
      span.className='word';
      span.style.setProperty('--i',String(i));
      span.textContent=word;
      return i<words.length-1?[span,document.createTextNode(' ')]:[span];
    }));
    page.style.setProperty('--words',String(words.length));
    page.dataset.stream='';
  }
  for (const exhibit of page.querySelectorAll<HTMLElement>('[data-switch]')) {
    const controls = [...exhibit.querySelectorAll<HTMLButtonElement>('[data-switch-button]')];
    const copy = exhibit.querySelectorAll<HTMLElement>('[data-copy]');
    const scenes = exhibit.querySelectorAll<HTMLElement>('[data-scene]');
    for (const item of copy) item.hidden = item.dataset.copy !== exhibit.dataset.active;
    exhibit.querySelector<HTMLElement>('.atlas-controls')?.removeAttribute('hidden');
    for (const control of controls) {
      control.addEventListener('click', () => {
        const active = control.dataset.switchButton;
        exhibit.dataset.active = active;
        for (const item of controls) item.setAttribute('aria-pressed', String(item === control));
        for (const item of copy) item.hidden = item.dataset.copy !== active;
        for (const scene of scenes) scene.hidden = scene.dataset.scene !== active;
      });
    }
  }
  const inventory=page.querySelector<HTMLFormElement>('[data-inventory]');
  if(inventory){
    const filter=inventory.querySelector('select')!;
    const link=page.querySelector<HTMLAnchorElement>('[data-inventory-link]')!;
    const allowed=new Set(['all','active','archived']);
    function display(){
      const status=new URLSearchParams(location.search).get('status')||'all';
      filter.value=allowed.has(status)?status:'all';
      for(const row of page.querySelectorAll<HTMLElement>('[data-mission]'))row.hidden=filter.value!=='all'&&row.dataset.mission!==filter.value;
      link.href=location.href;
    }
    inventory.addEventListener('submit',event=>{
      event.preventDefault();
      const url=new URL(location.href);
      if(filter.value==='all')url.searchParams.delete('status');
      else url.searchParams.set('status',filter.value);
      url.hash='tanstack-start';
      history.pushState({},'',url);
      display();
    });
    window.addEventListener('popstate',display);
    display();
  }
  const survey=page.querySelector('[data-survey]');
  if(survey){
    const buttons=[...survey.querySelectorAll<HTMLButtonElement>('[data-metric]')];
    const panels=[...survey.querySelectorAll<HTMLElement>('[data-chart]')];
    buttons.forEach(button=>button.addEventListener('click',()=>{
      buttons.forEach(control=>control.setAttribute('aria-pressed',String(control===button)));
      panels.forEach(panel=>{panel.hidden=panel.dataset.chart!==button.dataset.metric;});
    }));
  }
}


