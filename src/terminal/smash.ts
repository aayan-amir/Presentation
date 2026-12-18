// The finale: a hammer smashes the last slide. Strike one cracks the page, strike two blows every
// element apart into physics-driven shards with sparks, smoke and a shockwave, then the room goes
// dark and "THANK YOU" drops in. Loaded only when the button is pressed (lesson.ts imports it).
type Pt = {x: number; y: number};
interface Shard {el: HTMLElement; x: number; y: number; vx: number; vy: number; r: number; vr: number; rx: number; vrx: number; ry: number; vry: number; cx: number; cy: number; s: number; alive: boolean}
interface Particle {kind: 'spark' | 'debris' | 'smoke' | 'ring' | 'ember'; x: number; y: number; vx: number; vy: number; life: number; age: number; size: number; color: string; rot: number; vr: number}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const SPARKS = ['#fff4c2', '#ffd166', '#ff9f1c', '#ff7021', '#ff4d00'];

export async function smash(page: HTMLElement) {
  if (page.dataset.smashed !== undefined) return;
  page.dataset.smashed = '';
  const stage = document.createElement('div');
  stage.className = 'smash-stage';
  page.append(stage);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    page.dataset.smashHide = '';
    stage.style.background = '#0b0b0c';
    finale(stage, null);
    return;
  }

  const sound = makeSound();
  const fx = new Fx(stage);
  const unit = Math.min(innerWidth, innerHeight) / 900;
  const panel = page.querySelector('.refs') ?? page.querySelector('.lesson-body')!;
  const box = panel.getBoundingClientRect();
  const impact = {x: box.left + box.width * .46, y: Math.min(box.top + box.height * .42, innerHeight * .62)};

  // Strike one: the hammer swings in, the page cracks.
  const hammer = makeHammer(stage, impact, unit);
  await hammer.enter();
  await hammer.strike(35, 300);
  sound?.thud();
  const shards = shatter(page, stage, impact);
  page.dataset.smashHide = '';
  for (const shard of shards) { // hairline gaps open along the cracks
    const dx = shard.cx + shard.x - impact.x, dy = shard.cy + shard.y - impact.y, d = Math.hypot(dx, dy) || 1;
    shard.x += dx / d * rand(1, 4); shard.y += dy / d * rand(1, 4); shard.r += rand(-.6, .6);
    paint(shard);
  }
  cracks(stage, impact, 9, unit, false);
  fx.flash('#ffffff', .55, 160);
  fx.dust(impact, 40);
  fx.ring(impact, 260 * unit, '#ffffff');
  shake(stage, 14, 380);
  await hammer.recoil();

  // Strike two: bigger wind-up, then everything goes.
  await hammer.strike(60, 700, true);
  sound?.boom();
  cracks(stage, impact, 14, unit, true);
  fx.flash('#fff1d6', 1, 420);
  fx.ring(impact, 900 * unit, '#ffb347');
  fx.ring(impact, 600 * unit, '#ffffff');
  fx.sparks(impact, 160);
  fx.debris(impact, 110);
  fx.smoke(impact, 26, unit);
  shake(stage, 34, 900);
  hammer.flyAway();
  launch(shards, impact);
  stage.animate([{background: 'rgba(11,11,12,0)'}, {background: 'rgba(11,11,12,1)'}], {duration: 1600, delay: 250, easing: 'ease-in', fill: 'forwards'});
  fx.loop();
  await run(shards);
  stage.querySelector('.smash-cracks')?.animate([{opacity: 1}, {opacity: 0}], {duration: 500, fill: 'forwards'});
  await wait(200);
  fx.startEmbers();
  finale(stage, sound);
}

/** Clone every visible piece of the slide into clipped shards laid exactly over the original. */
function shatter(page: HTMLElement, stage: HTMLElement, impact: Pt): Shard[] {
  const targets = [
    ...page.querySelectorAll<HTMLElement>('.lesson-head > *, .lead > *, .refs, .refs-group, .refs-foot, .smash-row > *, .chapter-nav > *'),
  ];
  const shards: Shard[] = [];
  for (const el of targets) {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.bottom < 0 || rect.top > innerHeight) continue;
    const w = el.offsetWidth || rect.width, h = el.offsetHeight || rect.height, s = rect.width / w;
    const area = rect.width * rect.height;
    const pieces = area > 200000 ? 16 : area > 60000 ? 9 : area > 15000 ? 6 : area > 3000 ? 3 : 1;
    // Rebuild the element's ancestors (as display:contents shells) so selectors like `.lead h1` still match the copy.
    const shell = (inner: HTMLElement) => {
      let node = inner;
      for (let up = el.parentElement; up && up !== page; up = up.parentElement) {
        const copy = document.createElement(up.tagName === 'DETAILS' ? 'div' : up.tagName.toLowerCase());
        copy.className = up.className;
        for (const name of up.getAttributeNames()) if (name.startsWith('data-') || name === 'style') copy.setAttribute(name, up.getAttribute(name)!);
        copy.style.display = 'contents';
        copy.append(node);
        node = copy;
      }
      return node;
    };
    const inside = {x: (impact.x - rect.left) / rect.width, y: (impact.y - rect.top) / rect.height};
    const centre = inside.x > 0 && inside.x < 1 && inside.y > 0 && inside.y < 1 ? inside : {x: rand(.3, .7), y: rand(.3, .7)};
    for (const poly of fan(centre, pieces)) {
      const wrap = document.createElement('div');
      wrap.className = 'smash-shard';
      Object.assign(wrap.style, {left: `${rect.left}px`, top: `${rect.top}px`, width: `${w}px`, height: `${h}px`, clipPath: `polygon(${poly.map(p => `${(p.x * 100).toFixed(2)}% ${(p.y * 100).toFixed(2)}%`).join(',')})`});
      const clone = el.cloneNode(true) as HTMLElement;
      clone.removeAttribute('id');
      Object.assign(clone.style, {margin: '0', width: '100%', height: '100%', position: 'static', transform: 'none', boxSizing: 'border-box'});
      // The panel itself shatters as an empty card; its groups shatter separately on top of it.
      if (el.classList.contains('refs')) for (const child of clone.children) (child as HTMLElement).style.visibility = 'hidden';
      wrap.append(shell(clone));
      stage.append(wrap);
      const c = poly.reduce((sum, p) => ({x: sum.x + p.x / poly.length, y: sum.y + p.y / poly.length}), {x: 0, y: 0});
      shards.push({el: wrap, x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, rx: 0, vrx: 0, ry: 0, vry: 0, cx: rect.left + c.x * rect.width, cy: rect.top + c.y * rect.height, s, alive: true});
      paint(shards.at(-1)!);
    }
  }
  return shards;
}

/** Split a unit square into `n` wedge-shaped polygons radiating from `c`. */
function fan(c: Pt, n: number): Pt[][] {
  if (n === 1) return [[{x: 0, y: 0}, {x: 1, y: 0}, {x: 1, y: 1}, {x: 0, y: 1}]];
  const at = (t: number): Pt => t < 1 ? {x: t, y: 0} : t < 2 ? {x: 1, y: t - 1} : t < 3 ? {x: 3 - t, y: 1} : {x: 0, y: 4 - t};
  const start = rand(0, 4);
  const cuts = Array.from({length: n}, (_, i) => (start + (i + rand(.15, .85)) * 4 / n) % 4).sort((a, b) => a - b);
  return cuts.map((t, i) => {
    const next = cuts[(i + 1) % n] + (i === n - 1 ? 4 : 0);
    const edge: Pt[] = [at(t)];
    for (let corner = Math.ceil(t); corner < next; corner++) edge.push(at(corner % 4));
    edge.push(at(next % 4));
    return [c, ...edge];
  });
}

function paint(s: Shard) {
  const ox = s.cx - parseFloat(s.el.style.left), oy = s.cy - parseFloat(s.el.style.top);
  s.el.style.transform = `translate(${(s.x + ox).toFixed(1)}px,${(s.y + oy).toFixed(1)}px) perspective(900px) rotate(${s.r.toFixed(1)}deg) rotateX(${s.rx.toFixed(1)}deg) rotateY(${s.ry.toFixed(1)}deg) translate(${(-ox).toFixed(1)}px,${(-oy).toFixed(1)}px) scale(${s.s})`;
}

function launch(shards: Shard[], impact: Pt) {
  for (const s of shards) {
    const dx = s.cx - impact.x, dy = s.cy - impact.y, d = Math.hypot(dx, dy) || 1;
    const power = rand(1100, 2100) / (1 + d / 700);
    s.vx = dx / d * power + rand(-120, 120);
    s.vy = dy / d * power - rand(350, 900);
    s.vr = rand(-540, 540); s.vrx = rand(-400, 400); s.vry = rand(-400, 400);
  }
}

/** Physics loop for shards and particles; resolves once the shards have left the screen. */
function run(shards: Shard[]) {
  return new Promise<void>(resolve => {
    let last = performance.now(), started = last;
    const step = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 30)); last = now;
      let alive = 0;
      for (const s of shards) {
        if (!s.alive) continue;
        s.vy += 2400 * dt; s.vx *= 1 - .25 * dt;
        s.x += s.vx * dt; s.y += s.vy * dt;
        s.r += s.vr * dt; s.rx += s.vrx * dt; s.ry += s.vry * dt;
        paint(s);
        if (s.cy + s.y > innerHeight + 400 || Math.abs(s.cx + s.x - innerWidth / 2) > innerWidth + 400) { s.alive = false; s.el.remove(); } else alive++;
      }
      if (alive && now - started < 4000) requestAnimationFrame(step);
      else { for (const s of shards) s.el.remove(); resolve(); }
    };
    requestAnimationFrame(step);
  });
}

/** Jagged SVG cracks shooting out from the impact; the second set glows hot. */
function cracks(stage: HTMLElement, from: Pt, count: number, unit: number, hot: boolean) {
  let svg = stage.querySelector<SVGSVGElement>('.smash-cracks');
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('smash-cracks');
    stage.append(svg);
  }
  const draw = (start: Pt, angle: number, length: number, width: number, delay: number) => {
    let {x, y} = start, d = `M${x.toFixed(1)} ${y.toFixed(1)}`, travelled = 0;
    while (travelled < length) {
      const seg = rand(14, 46) * unit;
      angle += rand(-.45, .45);
      x += Math.cos(angle) * seg; y += Math.sin(angle) * seg; travelled += seg;
      d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
      if (width > 1.2 && Math.random() < .18) draw({x, y}, angle + rand(-1, 1), length * .4, width * .55, delay + travelled / length * 140);
    }
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    path.setAttribute('class', hot ? 'crack crack--hot' : 'crack');
    path.style.strokeWidth = String(width);
    svg!.append(path);
    const total = path.getTotalLength();
    path.style.strokeDasharray = String(total);
    path.animate([{strokeDashoffset: `${total}px`}, {strokeDashoffset: '0px'}], {duration: 170 + length / 6, delay, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both'});
  };
  for (let i = 0; i < count; i++) draw(from, i / count * Math.PI * 2 + rand(-.3, .3), rand(140, hot ? 620 : 380) * unit, rand(2.2, 4.2), rand(0, 40));
}

function shake(el: HTMLElement, strength: number, duration: number) {
  const frames = Array.from({length: 14}, (_, i) => {
    const k = 1 - i / 14;
    return {transform: `translate(${rand(-1, 1) * strength * k}px,${rand(-1, 1) * strength * k}px) rotate(${rand(-.4, .4) * k}deg)`};
  });
  el.animate([...frames, {transform: 'none'}], {duration, easing: 'linear'});
}

/** A wooden-handled steel hammer, pivoting at the end of its handle so the head lands on `impact`. */
function makeHammer(stage: HTMLElement, impact: Pt, unit: number) {
  const k = Math.max(.6, unit * 1.15), w = 200 * k, h = 360 * k;
  const pivot = {x: impact.x + 290 * k, y: impact.y - 92 * k};
  const el = document.createElement('div');
  el.className = 'smash-hammer';
  Object.assign(el.style, {left: `${pivot.x - w / 2}px`, top: `${pivot.y - h * 350 / 360}px`, width: `${w}px`, height: `${h}px`});
  el.innerHTML = `<svg viewBox="0 0 200 360" aria-hidden="true">
    <defs>
      <linearGradient id="hm-wood" x1="0" x2="1"><stop offset="0" stop-color="#7a4a24"/><stop offset=".45" stop-color="#c58a4f"/><stop offset="1" stop-color="#6a3d1c"/></linearGradient>
      <linearGradient id="hm-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9edf2"/><stop offset=".35" stop-color="#9aa3ad"/><stop offset=".7" stop-color="#5b636d"/><stop offset="1" stop-color="#2d3238"/></linearGradient>
      <linearGradient id="hm-face" x1="0" x2="1"><stop offset="0" stop-color="#3a4047"/><stop offset="1" stop-color="#6b737c"/></linearGradient>
    </defs>
    <rect x="86" y="88" width="28" height="266" rx="12" fill="url(#hm-wood)"/>
    <g fill="#2b1a0e" opacity=".85"><rect x="84" y="270" width="32" height="7" rx="3"/><rect x="84" y="286" width="32" height="7" rx="3"/><rect x="84" y="302" width="32" height="7" rx="3"/><rect x="84" y="318" width="32" height="7" rx="3"/></g>
    <rect x="22" y="26" width="156" height="72" rx="10" fill="url(#hm-steel)"/>
    <rect x="12" y="20" width="22" height="84" rx="6" fill="url(#hm-face)"/>
    <rect x="166" y="20" width="22" height="84" rx="6" fill="url(#hm-face)"/>
    <rect x="40" y="32" width="118" height="8" rx="4" fill="#fff" opacity=".55"/>
    <rect x="80" y="84" width="40" height="22" rx="4" fill="#4a5058"/>
  </svg>`;
  stage.append(el);
  let angle = 20;
  const turn = (to: number, duration: number, easing: string, extra = '') => {
    const anim = el.animate([{transform: `rotate(${angle}deg)`}, {transform: `rotate(${to}deg) ${extra}`}], {duration, easing, fill: 'forwards'});
    angle = to;
    return anim.finished;
  };
  return {
    enter: () => el.animate([
      {transform: 'translate(420px,-520px) rotate(70deg)', opacity: 0},
      {transform: 'translate(0,0) rotate(20deg)', opacity: 1},
    ], {duration: 520, easing: 'cubic-bezier(.2,.9,.25,1.15)', fill: 'forwards'}).finished,
    async strike(windup: number, windupMs: number, heavy = false) {
      await turn(windup, windupMs, 'cubic-bezier(.3,0,.3,1)', heavy ? 'scale(1.12)' : '');
      if (heavy) await wait(120);
      await turn(-93, heavy ? 95 : 120, 'cubic-bezier(.7,0,1,.6)', heavy ? 'scale(1.12)' : '');
    },
    recoil: async () => { await turn(-62, 160, 'cubic-bezier(.2,.8,.3,1)'); await turn(-84, 260, 'ease-in-out'); await wait(160); },
    flyAway: () => el.animate([
      {transform: `rotate(${angle}deg) scale(1.12)`},
      {transform: `translate(${innerWidth * .5}px,${-innerHeight * .9}px) rotate(${angle + 900}deg) scale(.6)`, opacity: .9},
    ], {duration: 1100, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards'}),
  };
}

/** Canvas effects: flash, shockwave rings, sparks, debris, smoke and drifting embers. */
class Fx {
  canvas = document.createElement('canvas');
  ctx = this.canvas.getContext('2d')!;
  parts: Particle[] = [];
  stage: HTMLElement;
  embers = false;
  looping = false;
  constructor(stage: HTMLElement) {
    this.stage = stage;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.className = 'smash-fx';
    this.canvas.width = innerWidth * dpr; this.canvas.height = innerHeight * dpr;
    this.ctx.scale(dpr, dpr);
    stage.append(this.canvas);
  }
  flash(color: string, opacity: number, duration: number) {
    const el = document.createElement('div');
    el.className = 'smash-flash';
    el.style.background = color;
    this.stage.append(el);
    el.animate([{opacity}, {opacity: 0}], {duration, easing: 'ease-out', fill: 'forwards'}).finished.then(() => el.remove());
  }
  add(p: Partial<Particle> & Pick<Particle, 'kind' | 'x' | 'y'>) {
    this.parts.push({vx: 0, vy: 0, life: 1, age: 0, size: 4, color: '#fff', rot: 0, vr: 0, ...p});
  }
  ring(at: Pt, radius: number, color: string) { this.add({kind: 'ring', ...at, size: radius, life: .55, color}); }
  sparks(at: Pt, n: number) {
    for (let i = 0; i < n; i++) { const a = rand(0, Math.PI * 2), v = rand(400, 1700);
      this.add({kind: 'spark', ...at, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, life: rand(.35, 1), size: rand(1.5, 3.2), color: pick(SPARKS)}); }
  }
  debris(at: Pt, n: number) {
    const colors = ['#1a1a1a', '#f5f4f0', '#ff7021', '#d9d6cf', '#3d3d3d', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rand(0, Math.PI * 2), v = rand(250, 1200);
      this.add({kind: 'debris', ...at, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 400, life: rand(1.2, 2.4), size: rand(3, 11), color: pick(colors), rot: rand(0, 6), vr: rand(-14, 14)}); }
  }
  dust(at: Pt, n: number) {
    for (let i = 0; i < n; i++) { const a = rand(Math.PI, Math.PI * 2), v = rand(80, 420);
      this.add({kind: 'debris', ...at, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(.4, .9), size: rand(1.5, 4), color: pick(['#cfcac0', '#8a857c', '#ffffff'])}); }
    this.loop();
  }
  smoke(at: Pt, n: number, unit: number) {
    for (let i = 0; i < n; i++) { const a = rand(0, Math.PI * 2), v = rand(40, 260);
      this.add({kind: 'smoke', x: at.x + rand(-30, 30), y: at.y + rand(-30, 30), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: rand(1.4, 2.6), size: rand(60, 140) * unit, color: pick(['80,74,68', '120,110,100', '60,56,52'])}); }
  }
  startEmbers() { this.embers = true; this.loop(); }
  /** Keep animating on its own once the shard loop has finished. */
  loop() {
    if (this.looping) return;
    this.looping = true;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 30)); last = now;
      this.step(dt);
      if (this.parts.length || this.embers) requestAnimationFrame(tick); else this.looping = false;
    };
    requestAnimationFrame(tick);
  }
  step(dt: number) {
    const {ctx} = this;
    if (this.embers && Math.random() < .5) this.add({kind: 'ember', x: rand(0, innerWidth), y: innerHeight + 10, vx: rand(-20, 20), vy: rand(-90, -30), life: rand(3, 6), size: rand(1, 2.6), color: pick(SPARKS)});
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    this.parts = this.parts.filter(p => (p.age += dt) < p.life);
    for (const p of this.parts) {
      const t = p.age / p.life;
      if (p.kind === 'ring') {
        ctx.strokeStyle = p.color; ctx.globalAlpha = (1 - t) * .9; ctx.lineWidth = 2 + (1 - t) * 10;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - Math.pow(1 - t, 3)), 0, Math.PI * 2); ctx.stroke();
        continue;
      }
      if (p.kind === 'smoke') {
        p.vx *= 1 - 1.2 * dt; p.vy = p.vy * (1 - 1.2 * dt) - 20 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        const r = p.size * (.5 + t), g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, `rgba(${p.color},${(.45 * (1 - t)).toFixed(3)})`); g.addColorStop(1, `rgba(${p.color},0)`);
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      if (p.kind === 'ember') {
        p.x += (p.vx + Math.sin(p.age * 3 + p.y * .01) * 18) * dt; p.y += p.vy * dt;
        ctx.globalAlpha = Math.sin(t * Math.PI) * .9; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      p.vy += (p.kind === 'spark' ? 1300 : 2000) * dt; p.vx *= 1 - .6 * dt;
      const px = p.x, py = p.y;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      ctx.globalAlpha = 1 - t * t;
      if (p.kind === 'spark') {
        ctx.strokeStyle = p.color; ctx.lineWidth = p.size; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px - (p.x - px) * 2, py - (p.y - py) * 2); ctx.lineTo(p.x, p.y); ctx.stroke();
      } else {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * .7); ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }
}

/** Aftermath: THANK YOU drops in letter by letter, then the questions prompt and a rebuild button. */
function finale(stage: HTMLElement, sound: ReturnType<typeof makeSound>) {
  const end = document.createElement('div');
  end.className = 'smash-finale';
  const word = 'THANK YOU';
  end.innerHTML = `<h2 class="pixel" aria-label="${word}">${[...word].map(ch => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')}</h2>
    <p class="pixel smash-questions">Questions?<i aria-hidden="true"></i></p>
    <button type="button" class="chip pixel smash-rebuild">↺ Put it back together</button>`;
  stage.append(end);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  end.querySelectorAll<HTMLElement>('h2 span').forEach((letter, i) => {
    if (reduce) return;
    letter.animate([
      {transform: `translateY(-110vh) rotate(${rand(-40, 40)}deg)`, opacity: 1},
      {transform: 'translateY(0) rotate(0)', offset: .72},
      {transform: 'translateY(-6%) rotate(0)', offset: .86},
      {transform: 'translateY(0) rotate(0)'},
    ], {duration: 900, delay: 120 + i * 85, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'backwards'});
    if (sound) setTimeout(() => sound.tick(i), 120 + i * 85 + 650);
  });
  const fadeIn = (el: Element, delay: number) => el.animate([{opacity: 0, transform: 'translateY(12px)'}, {opacity: 1, transform: 'none'}], {duration: reduce ? 1 : 600, delay: reduce ? 0 : delay, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards'});
  fadeIn(end.querySelector('.smash-questions')!, 1100);
  fadeIn(end.querySelector('.smash-rebuild')!, 1700);
  end.querySelector('.smash-questions i')!.animate([{opacity: 1}, {opacity: 0}], {duration: 1000, iterations: Infinity, easing: 'steps(2, jump-none)'});
  const rebuild = end.querySelector<HTMLButtonElement>('.smash-rebuild')!;
  rebuild.addEventListener('click', () => location.reload());
  setTimeout(() => rebuild.focus({preventScroll: true}), reduce ? 0 : 1800);
}

/** Synthesized sound (no audio files): a thud, a boom and little ticks as the letters land. */
function makeSound() {
  try {
    const ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = .55;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
    const noise = (seconds: number) => {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate), data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buffer; return src;
    };
    const hit = (seconds: number, cutoff: number, endCutoff: number, gainPeak: number, freq: number, endFreq: number) => {
      const t = ctx.currentTime;
      const n = noise(seconds), filter = ctx.createBiquadFilter(), g = ctx.createGain();
      filter.type = 'lowpass'; filter.frequency.setValueAtTime(cutoff, t); filter.frequency.exponentialRampToValueAtTime(endCutoff, t + seconds);
      g.gain.setValueAtTime(gainPeak, t); g.gain.exponentialRampToValueAtTime(.001, t + seconds);
      n.connect(filter).connect(g).connect(master); n.start(t); n.stop(t + seconds);
      const osc = ctx.createOscillator(), og = ctx.createGain();
      osc.frequency.setValueAtTime(freq, t); osc.frequency.exponentialRampToValueAtTime(endFreq, t + seconds * .8);
      og.gain.setValueAtTime(gainPeak, t); og.gain.exponentialRampToValueAtTime(.001, t + seconds * .8);
      osc.connect(og).connect(master); osc.start(t); osc.stop(t + seconds);
    };
    return {
      thud: () => { hit(.35, 2400, 200, .9, 120, 45); },
      boom: () => { hit(2.2, 5000, 60, 1.2, 70, 25); hit(.25, 9000, 1500, .5, 300, 80); },
      tick: (i: number) => {
        const t = ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = 'square'; osc.frequency.value = 220 + i * 40;
        g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + .12);
        osc.connect(g).connect(master); osc.start(t); osc.stop(t + .13);
      },
    };
  } catch { return null; }
}
