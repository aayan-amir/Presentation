import {
  ACESFilmicToneMapping, AmbientLight, Box3, CanvasTexture, Color, DirectionalLight, Group, MathUtils,
  Mesh, MeshBasicMaterial, Object3D, PerspectiveCamera, PMREMGenerator,
  Raycaster, Scene, SRGBColorSpace, Texture, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {asset, chapters as projects, type Chapter as Project} from '../chapters';
import {drawGlitch, drawProgram, palette} from './crt';

type Key = 'left' | 'open' | 'right';
export interface TerminalScene {
  select(project: Project): void;
  press(key: Key): void;
  /** Dive the camera into the CRT; resolves when the screen fills the canvas. */
  enter(): Promise<void>;
  /** Scroll story progress 0–1: turn to face the viewer, then push into the CRT. */
  setScroll(progress:number, fill:number): void;
  /** Start inside the CRT and pull the camera back out (returning from a lesson). */
  emerge(): void;
  orbit(): void;
  reset(): void;
  dispose(): void;
}

const FRONT = Math.atan2(3.28, 7.6);
const HEIGHT = 3.80;
const DISTANCE = Math.hypot(3.28, 7.6);
const viewTarget = new Vector3(0, 1.48, .16);
const keys = {left:'Key_Left',open:'Key_Enter',right:'Key_Right'} as const;
const smooth = (t:number) => t*t*(3-2*t);

export async function createScene(
  host: HTMLElement,
  overlay: HTMLElement,
  initial: Project,
  onOrbit: (moving:boolean)=>void,
  onLost: ()=>void,
  onProgress: (fraction:number)=>void = ()=>{},
): Promise<TerminalScene> {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'default'});
  if (!gl) throw new Error('WebGL 2 unavailable');
  const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
  const software = /swiftshader|llvmpipe|software/i.test(String(debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : ''));
  let lastDraw = 0;
  const renderer = new WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const events = new AbortController();
  const signal = events.signal;
  let disposed = false;
  let frame = 0;
  let resize: ResizeObserver | undefined;
  let visible: IntersectionObserver | undefined;
  let model: Group | undefined;
  const textures = new Map<string,Texture>();
  const extras: Texture[] = [];
  const previousMaterials = new Set<import('three').Material>();
  const scene = new Scene();
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    events.abort();
    cancelAnimationFrame(frame);
    resize?.disconnect();
    visible?.disconnect();
    model?.traverse(node => {
      if (node instanceof Mesh) {
        node.geometry.dispose();
        for(const material of Array.isArray(node.material)?node.material:[node.material]) previousMaterials.add(material);
      }
    });
    previousMaterials.forEach(material=>material.dispose());
    textures.forEach(texture=>texture.dispose());
    extras.forEach(texture=>texture.dispose());
    environment?.dispose();
    renderer.dispose();
    canvas.remove();
  };
  let environment: ReturnType<PMREMGenerator['fromScene']> | undefined;
  try {
    renderer.setClearColor(0,0);
    renderer.toneMapping=ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.05;
    scene.add(new AmbientLight(0xfff6e8,.42));
    const light=new DirectionalLight(0xfff4db,1.38);
    light.position.set(-4,5,4);
    scene.add(light);
    const fill=new DirectionalLight(0xd9f5ff,.83);
    fill.position.set(4,4,-3);
    scene.add(fill);

    // Progress budget: model bytes 10→80%, shader compile 80→100%.
    const gltf=await new GLTFLoader().loadAsync('/works/terminal.glb',event=>{
      const total=event.total||1312236;
      onProgress(.1+.7*Math.min(event.loaded/total,1));
    });
    onProgress(.8);
    model=gltf.scene;
    scene.add(model);
    const screen=model.getObjectByName('CRT_Display');
    if(!(screen instanceof Mesh)) throw new Error('Model is missing the CRT display');
    const base = Array.isArray(screen.material) ? screen.material : [screen.material];
    base.forEach(material=>previousMaterials.add(material));
    const monitor=new MeshBasicMaterial({toneMapped:false});
    screen.material=monitor;
    const pivots=new Map<Key,{node:Object3D, rest:number, button:HTMLElement|null, time:number}>();
    for(const [key,name] of Object.entries(keys) as [Key,string][]){
      const node=model.getObjectByName(name);
      if(!node) throw new Error(`Model is missing ${name}`);
      pivots.set(key,{node,rest:node.position.y,button:overlay.querySelector(`[data-key="${key}"]`),time:-1000});
    }
    // The CRT is a live 2D canvas: chapter artwork + a scrolling ticker + scanlines.
    const crt=document.createElement('canvas');
    crt.width=768;crt.height=576;
    const ink=crt.getContext('2d')!;
    const screenTexture=new CanvasTexture(crt);
    screenTexture.flipY=false;
    screenTexture.colorSpace=SRGBColorSpace;
    screenTexture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    monitor.map=screenTexture;
    extras.push(screenTexture);
    const scan=document.createElement('canvas');
    scan.width=crt.width;scan.height=crt.height;
    {const s=scan.getContext('2d')!;s.fillStyle='rgba(0,0,0,.16)';for(let y=0;y<scan.height;y+=4)s.fillRect(0,y,scan.width,2);}
    const tickerHeight=56, tickerTop=crt.height-tickerHeight;
    let current:Project=initial, programAt=performance.now(), glitchAt=-Infinity, glitchSeed=1;
    let tickerText='', tickerWidth=1, tickerColor='#ff7021', tickerAt=performance.now();
    const pad=(n:number)=>String(n).padStart(2,'0');
    const setTicker=(project:Project)=>{
      tickerText=`  ${pad(project.index+1)}/${pad(projects.length)}  ·  ${project.screen}  ·  ${project.discipline.toUpperCase()}  ·  PRESS ENTER  ·`;
      ink.font='28px "Geist Pixel", ui-monospace, monospace';
      tickerWidth=Math.max(1,ink.measureText(tickerText).width);
      tickerAt=performance.now();
    };
    const drawScreen=(now:number)=>{
      drawProgram(ink,current,projects.length,Math.max(0,now-programAt)/1000,crt.width,tickerTop);
      ink.fillStyle='#05080b';
      ink.fillRect(0,tickerTop,crt.width,tickerHeight);
      ink.font='28px "Geist Pixel", ui-monospace, monospace';
      ink.textBaseline='middle';
      ink.fillStyle=tickerColor;
      const offset=((now-tickerAt)*.06)%tickerWidth;
      for(let x=-offset;x<crt.width;x+=tickerWidth) ink.fillText(tickerText,x,tickerTop+tickerHeight/2+1);
      drawGlitch(ink,(now-glitchAt)/340,crt.width,crt.height,glitchSeed+Math.floor((now-glitchAt)/50));
      ink.drawImage(scan,0,0);
      const flicker=.035+.02*Math.sin(now*.011);
      ink.fillStyle=`rgba(255,255,255,${flicker})`;
      ink.fillRect(0,(now*.12)%(crt.height+120)-120,crt.width,120);
      screenTexture.needsUpdate=true;
    };
    const applyScreen=(project:Project)=>{
      const now=performance.now();
      if(project.slug!==current.slug){glitchAt=now;glitchSeed=1+Math.floor(Math.random()*1e6);programAt=now+200;}
      current=project;
      tickerColor=palette(project).accent;
      setTicker(project);
      drawScreen(now);
    };
    // The screen is drawn live, so it needs no image files; wait for the pixel font before the first frame.
    await Promise.race([document.fonts.load('28px "Geist Pixel"'),new Promise(resolve=>setTimeout(resolve,1500))]).catch(()=>{});
    applyScreen(initial);
    const studio = new RoomEnvironment();
    const pmrem = new PMREMGenerator(renderer);
    environment = pmrem.fromScene(studio,.045);
    scene.environment=environment.texture;
    scene.environmentIntensity=.69;
    pmrem.dispose();
    studio.dispose();
    const bounds=new Box3().setFromObject(model);
    if (bounds.isEmpty() || bounds.max.y < 2.5 || bounds.max.y > 3.5) throw new Error('Unexpected terminal dimensions');
    const camera=new PerspectiveCamera(33.93,1,.1,50);
    let yaw=FRONT, lift=0, targetYaw=FRONT, targetLift=0;
    let orbitAt=-1, last=0, inView=true, activePointer:number|undefined;
    let lightMix=initial.atmosphere==='warm'?1:0;
    let lightFrom=lightMix, lightTarget=lightMix, lightAt=-Infinity;
    const coolRim=new Color(0xd9f5ff), warmRim=new Color(0xffc999);
    let moving=false;
    const projected=new Vector3();
    const machine=host.parentElement!;
    const feet=[new Vector3(-.94,.015,1.19),new Vector3(.94,.015,1.19),new Vector3(-.94,.015,-.55),new Vector3(.94,.015,-.55)];
    const raycast=new Raycaster();
    const pointer=new Vector2();
    const announce=(value:boolean)=>{if(moving!==value){moving=value;onOrbit(value);}};

    // Cursor tilt: the camera leans toward the pointer, damped so it glides.
    let tiltX=0, tiltY=0, aimX=0, aimY=0;
    window.addEventListener('pointermove',event=>{
      if(event.pointerType==='touch') return;
      aimX=event.clientX/window.innerWidth*2-1;
      aimY=event.clientY/window.innerHeight*2-1;
    },{signal});
    document.documentElement.addEventListener('pointerleave',()=>{aimX=0;aimY=0;},{signal});
    const restY=model.position.y;
    // Enter: the camera dives into the CRT until the screen fills the canvas.
    const DIVE=720;
    let diveAt=-1, glitched=false, diveDone:(()=>void)|undefined;
    const diveFrom=new Vector3(), diveTo=new Vector3(), lookFrom=new Vector3(), lookTo=new Vector3(), look=new Vector3();
    const easeInOut=(t:number)=>t<.5?8*t*t*t*t:1-Math.pow(-2*t+2,4)/2;
    // Where the camera sits when the CRT exactly fills the canvas.
    const screenBox=new Box3(), screenSize=new Vector3();
    function screenTarget(position:Vector3, target:Vector3, fill=1/.86){
      model!.updateMatrixWorld(true);
      screenBox.setFromObject(screen as Mesh);
      screenBox.getCenter(target);
      screenBox.getSize(screenSize);
      const fit=screenSize.y/(2*fill*Math.tan(MathUtils.degToRad(camera.fov/2)));
      position.set(target.x,target.y,screenBox.max.z+fit);
    }
    function startDive(){
      orbitAt=-1;
      if(activePointer!==undefined && canvas.hasPointerCapture(activePointer)) canvas.releasePointerCapture(activePointer);
      activePointer=undefined;
      screenTarget(diveTo,lookTo);
      diveFrom.copy(camera.position);
      lookFrom.copy(look);
      diveAt=performance.now();
      glitched=false;
      resume();
      return new Promise<void>(resolve=>{diveDone=resolve;});
    }
    // Scroll pose: 6–40% turns the machine to face you, 40–100% pushes into the screen.
    let scroll=0, scrollTarget=0, scrollFill=.5;
    const EMERGE=1100;
    let emergeAt=-1;
    const restPos=new Vector3(), restLook=new Vector3();
    const scrollTo=new Vector3(), scrollLook=new Vector3();
    look.copy(viewTarget);
    function placeCamera() {
      const free=orbitAt<0&&activePointer===undefined;
      const turn=MathUtils.smoothstep(scroll,.06,.4), dive=MathUtils.smoothstep(scroll,.4,1);
      const lean=free?1-turn:0;
      const y=MathUtils.lerp(yaw,0,turn)+tiltX*.28*lean;
      const l=MathUtils.lerp(lift,-.9,turn)+tiltY*.55*lean;
      camera.position.set(Math.sin(y)*DISTANCE,HEIGHT+l,Math.cos(y)*DISTANCE);
      look.copy(viewTarget);
      if(dive>0){
        screenTarget(scrollTo,scrollLook,scrollFill);
        const e=easeInOut(dive);
        camera.position.lerp(scrollTo,e);
        look.lerp(scrollLook,e);
      }
      camera.lookAt(look);
      camera.updateMatrixWorld();
    }
    function layout() {
      const w=host.clientWidth,h=host.clientHeight;
      if(!w||!h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,w<530?1.25:1.5));
      renderer.setSize(w,h,false);
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
    }
    function update(now:number) {
      const delta=Math.min((now-last)/1000,.05);
      last=now;
      lightMix=MathUtils.lerp(lightFrom,lightTarget,smooth(MathUtils.clamp((now-lightAt)/650,0,1)));
      fill.color.copy(coolRim).lerp(warmRim,lightMix);
      if(orbitAt>=0) {
        const t=Math.min((now-orbitAt)/4150,1);
        yaw=FRONT+Math.PI*2*smooth(t);
        lift=.57*Math.sin(Math.PI*t);
        if(t===1){yaw=FRONT;targetYaw=FRONT;targetLift=0;orbitAt=-1;announce(false);}
      } else {
        yaw=MathUtils.damp(yaw,targetYaw,13,delta);
        lift=MathUtils.damp(lift,targetLift,13,delta);
        if(activePointer===undefined && Math.abs(yaw-FRONT)<.055 && Math.abs(lift)<.07) announce(false);
      }
      scroll=MathUtils.damp(scroll,scrollTarget,10,delta);
      if(Math.abs(scroll-scrollTarget)<.0005) scroll=scrollTarget;
      tiltX=MathUtils.damp(tiltX,aimX,3.2,delta);
      tiltY=MathUtils.damp(tiltY,aimY,3.2,delta);
      // Idle life: a slow breathing bob and sway so the object never freezes.
      const t=now/1000;
      model!.position.y=restY+Math.sin(t*Math.PI*2/6)*.018;
      model!.rotation.y=Math.sin(t*Math.PI*2/11)*.022;
      if(diveAt>=0){
        const p=Math.min((now-diveAt)/DIVE,1), e=easeInOut(p);
        camera.position.lerpVectors(diveFrom,diveTo,e);
        look.lerpVectors(lookFrom,lookTo,e);
        camera.lookAt(look);
        camera.updateMatrixWorld();
        if(p>.55 && !glitched){glitched=true;glitchAt=now;glitchSeed=7+Math.floor(Math.random()*1e6);}
        if(p===1 && diveDone){const done=diveDone;diveDone=undefined;done();}
      } else {
        placeCamera();
        if(emergeAt>=0){
          // Return from a lesson: start inside the CRT and pull back out to the resting pose.
          const p=Math.min((now-emergeAt)/EMERGE,1), e=p===1?1:1-Math.pow(2,-10*p);
          restPos.copy(camera.position); restLook.copy(look);
          screenTarget(diveTo,lookTo);
          camera.position.lerpVectors(diveTo,restPos,e);
          look.lerpVectors(lookTo,restLook,e);
          camera.lookAt(look);
          camera.updateMatrixWorld();
          if(p===1) emergeAt=-1;
        }
      }
      drawScreen(now);
      feet.forEach((point,index)=>{
        projected.copy(point).project(camera);
        machine.style.setProperty(`--foot${index}`,`${(projected.x*.5+.5)*100}% ${(-projected.y*.5+.5)*100}%`);
      });
      for(const part of pivots.values()){
        const travel=(now-part.time)/85;
        const down=travel<=0||travel>=2 ? 0 : travel<1 ? smooth(travel) : 1-smooth(travel-1);
        part.node.position.y=part.rest-down*.086;
        part.node.getWorldPosition(projected);
        projected.y+=.15;
        projected.project(camera);
        part.button?.style.setProperty('--x',`${(projected.x*.5+.5)*100}%`);
        part.button?.style.setProperty('--y',`${(-projected.y*.5+.5)*100}%`);
      }
      renderer.render(scene,camera);
    }
    function loop(now:number) {
      if(disposed || document.hidden || !inView) {frame=0;return;}
      // Full frame rate while something is moving; ~30fps when idle, ~15fps on software GPUs.
      const busy=orbitAt>=0 || diveAt>=0 || emergeAt>=0 || scroll!==scrollTarget || activePointer!==undefined || now-lightAt<650 ||
        [...pivots.values()].some(part=>now-part.time<170);
      const gap=software?66:busy?0:32;
      if(now-lastDraw<gap){frame=requestAnimationFrame(loop);return;}
      lastDraw=now;
      update(now);
      // Always alive while visible; pauses when hidden/offscreen, and the controller
      // tears the scene down entirely for reduced motion.
      frame=requestAnimationFrame(loop);
    }
    function resume(){
      if(!frame && inView && !document.hidden && !disposed){last=performance.now();frame=requestAnimationFrame(loop);}
    }
    function reset(){
      orbitAt=-1;
      diveAt=-1;diveDone=undefined;
      targetYaw=FRONT+Math.round((yaw-FRONT)/(2*Math.PI))*2*Math.PI;
      yaw-=targetYaw-FRONT;
      targetYaw=FRONT;
      targetLift=0;
      if(activePointer!==undefined && canvas.hasPointerCapture(activePointer)) canvas.releasePointerCapture(activePointer);
      activePointer=undefined;
      resume();
    }
    canvas.addEventListener('webglcontextlost', (event)=>{event.preventDefault();onLost();},{signal});
    let lastX=0,lastY=0;
    canvas.addEventListener('pointerdown', event=>{
      if(event.button!==0 || activePointer!==undefined || !model || diveAt>=0) return;
      const rect=canvas.getBoundingClientRect();
      pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
      raycast.setFromCamera(pointer,camera);
      if(!raycast.intersectObject(model,true).length) return;
      reset();
      activePointer=event.pointerId;
      canvas.setPointerCapture(activePointer);
      lastX=event.clientX;
      lastY=event.clientY;
      announce(true);
    },{signal});
    canvas.addEventListener('pointermove',event=>{
      if(activePointer!==event.pointerId) return;
      targetYaw+=(lastX-event.clientX)*.012;
      targetLift=MathUtils.clamp(targetLift+(event.clientY-lastY)*.012,-1.2,1.65);
      lastX=event.clientX;
      lastY=event.clientY;
      resume();
    },{signal});
    for(const event of ['pointerup','pointercancel','lostpointercapture']){
      canvas.addEventListener(event,()=>{activePointer=undefined;},{signal});
    }
    layout();
    await renderer.compileAsync(scene,camera);
    onProgress(1);
    host.append(canvas);
    update(performance.now());
    resize=new ResizeObserver(()=>{layout();if(!frame && inView) update(performance.now());});
    resize.observe(host);
    visible=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;resume();});
    visible.observe(host);
    document.addEventListener('visibilitychange',()=>{if(document.hidden) reset();else resume();},{signal});
    resume();
    return {
      enter:startDive,
      emerge(){diveAt=-1;diveDone=undefined;emergeAt=performance.now();glitchAt=emergeAt;glitchSeed=11+Math.floor(Math.random()*1e6);resume();},
      setScroll(progress,fill){scrollTarget=MathUtils.clamp(progress,0,1);scrollFill=fill;resume();},
      select(project){
        applyScreen(project);
        const next=project.atmosphere==='warm'?1:0;
        if(next!==lightTarget){lightFrom=lightMix;lightTarget=next;lightAt=performance.now();}
        resume();
      },
      press(key){const part=pivots.get(key);if(part)part.time=performance.now();resume();},
      orbit(){if(moving){reset();return;}reset();yaw=FRONT;lift=0;orbitAt=performance.now();announce(true);resume();},
      reset,dispose,
    };
  } catch(error) {
    dispose();
    throw error;
  }
}
