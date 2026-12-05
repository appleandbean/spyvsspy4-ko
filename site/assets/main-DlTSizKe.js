(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={up:`KeyY`,down:`KeyB`,left:`KeyG`,right:`KeyH`,actions:[[`선택`,`KeyN`],[`시작`,`KeyJ`],[`킥`,`KeyM`],[`펀치`,`KeyK`]]},t=`
html, body { margin: 0; background: #000; overflow: hidden; touch-action: none;
  -webkit-user-select: none; user-select: none; }
body > canvas:not(.window) { display: none; }
#console { display: none; }
canvas.window { position: fixed; left: 50%; top: 0; transform: translateX(-50%);
  border: none; width: min(100vw, calc(100vh * 4 / 3)); height: auto;
  image-rendering: pixelated; }
#pad { position: fixed; left: 0; right: 0; bottom: 0; height: 42vh;
  display: flex; justify-content: space-between; align-items: center; padding: 0 4vw;
  box-sizing: border-box; pointer-events: none; z-index: 10; }
@media (orientation: landscape) { #pad { height: 100vh; } }
#pad .cluster { pointer-events: auto; position: relative; }
#pad .dpad { width: 38vmin; height: 38vmin; }
#pad .dpad button { position: absolute; width: 13vmin; height: 13vmin; }
#pad .dpad .up { left: 12.5vmin; top: 0; }
#pad .dpad .down { left: 12.5vmin; bottom: 0; }
#pad .dpad .left { left: 0; top: 12.5vmin; }
#pad .dpad .right { right: 0; top: 12.5vmin; }
#pad .actions { display: grid; grid-template-columns: repeat(2, 15vmin); gap: 3vmin; }
#pad button { border-radius: 50%; border: 2px solid #888; background: rgba(255,255,255,0.15);
  color: #fff; font-size: 3.6vmin; font-weight: bold; touch-action: none; }
#pad button.held { background: rgba(255,255,255,0.5); }
#pad .actions button { width: 15vmin; height: 15vmin; }
`;function n(e,n){let r=document.createElement(`style`);r.textContent=t,document.head.appendChild(r);let i=document.createElement(`div`);i.id=`pad`;let a=(e,t,r=``)=>{let i=document.createElement(`button`);i.textContent=e,i.className=r;let a=!1,o=e=>{e.preventDefault(),!a&&(a=!0,i.classList.add(`held`),n(`keydown`,t))},s=e=>{e.preventDefault(),a&&(a=!1,i.classList.remove(`held`),n(`keyup`,t))};return i.addEventListener(`pointerdown`,e=>{i.setPointerCapture(e.pointerId),o(e)}),i.addEventListener(`pointerup`,s),i.addEventListener(`pointercancel`,s),i.addEventListener(`lostpointercapture`,s),i.addEventListener(`contextmenu`,e=>e.preventDefault()),i},o=document.createElement(`div`);o.className=`cluster dpad`,o.append(a(`▲`,e.up,`up`),a(`▼`,e.down,`down`),a(`◀`,e.left,`left`),a(`▶`,e.right,`right`));let s=document.createElement(`div`);s.className=`cluster actions`;for(let[t,n]of e.actions)s.append(a(t,n));i.append(o,s),document.body.appendChild(i)}var r=44100,i=16384;function a(){return new SharedArrayBuffer(65544)}var o=`
class RingPlayer extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const ring = options.processorOptions.ring;
    this.frames = options.processorOptions.frames;
    this.pos = new Int32Array(ring, 0, 2);
    this.data = new Int16Array(ring, 8);
    this.step = options.processorOptions.rate / sampleRate;
    this.frac = 0;
    this.peak = 0;
    this.blocks = 0;
  }
  process(inputs, outputs) {
    const out = outputs[0];
    const left = out[0], right = out[1] || out[0];
    const mask = this.frames - 1;
    let w = Atomics.load(this.pos, 0);
    let r = Atomics.load(this.pos, 1);
    for (let i = 0; i < left.length; i++) {
      if (((w - r) | 0) <= 0) { left[i] = 0; right[i] = 0; continue; }
      const at = (r & mask) * 2;
      const l = this.data[at] / 32768, rr = this.data[at + 1] / 32768;
      left[i] = l; right[i] = rr;
      const a = Math.abs(l); if (a > this.peak) this.peak = a;
      this.frac += this.step;
      while (this.frac >= 1) { this.frac -= 1; r = (r + 1) | 0; }
    }
    Atomics.store(this.pos, 1, r);
    if (++this.blocks >= 64) {
      this.port.postMessage({ peak: this.peak, queued: (w - r) | 0 });
      this.peak = 0; this.blocks = 0;
    }
    return true;
  }
}
registerProcessor("ring-player", RingPlayer);
`;function s(e){let t={started:!1,peak:0,queued:0,sampleRate:0};window.theseusAudio=t;let n,a=async()=>{if(n){n.state!==`running`&&await n.resume();return}try{n=new AudioContext({sampleRate:r,latencyHint:`interactive`})}catch{n=new AudioContext({latencyHint:`interactive`})}t.sampleRate=n.sampleRate;let a=URL.createObjectURL(new Blob([o],{type:`text/javascript`}));await n.audioWorklet.addModule(a);let s=new Int32Array(e,0,2);Atomics.store(s,1,Atomics.load(s,0));let c=new AudioWorkletNode(n,`ring-player`,{numberOfInputs:0,outputChannelCount:[2],processorOptions:{ring:e,frames:i,rate:r}});c.port.onmessage=e=>{t.peak=Math.max(t.peak,e.data.peak),t.queued=e.data.queued},c.connect(n.destination),await n.resume(),t.started=n.state===`running`};for(let e of[`pointerdown`,`keydown`,`touchend`])window.addEventListener(e,()=>void a().catch(e=>console.error(`audio`,e)),{capture:!0});document.addEventListener(`visibilitychange`,()=>{!document.hidden&&n&&n.resume()})}var c=3145728,l=32;function u(){return new SharedArrayBuffer(6291488)}function d(e,t,n){let r=new Int32Array(e,0,l/4),i=0,a=()=>{let o=Atomics.load(r,0);if(o!==i){n(o-i),i=o;let a=o&1,s=r[1+2*a],u=r[2+2*a];t(s,new Uint8ClampedArray(e,l+a*c,u).slice())}requestAnimationFrame(a)};return requestAnimationFrame(a),()=>Atomics.load(r,0)}var f={Escape:[1,27,!1],Backspace:[14,8,!1],Tab:[15,9,!1],Enter:[28,13,!1],ControlLeft:[29,162,!1],ShiftLeft:[42,160,!1],ShiftRight:[54,161,!1],AltLeft:[56,164,!1],Space:[57,32,!1],ArrowUp:[72,38,!0],ArrowLeft:[75,37,!0],ArrowRight:[77,39,!0],ArrowDown:[80,40,!0],NumpadEnter:[28,13,!0],ControlRight:[29,163,!0],Numpad0:[82,96,!1],Numpad1:[79,97,!1],Numpad2:[80,98,!1],Numpad3:[81,99,!1],Numpad4:[75,100,!1],Numpad5:[76,101,!1],Numpad6:[77,102,!1],Numpad7:[71,103,!1],Numpad8:[72,104,!1],Numpad9:[73,105,!1],NumpadDecimal:[83,110,!1],NumpadAdd:[78,107,!1],F1:[59,112,!1],F2:[60,113,!1],F3:[61,114,!1],F4:[62,115,!1],F5:[63,116,!1],F6:[64,117,!1],F7:[65,118,!1],F8:[66,119,!1],F9:[67,120,!1],F10:[68,121,!1],Digit1:[2,49,!1],Digit2:[3,50,!1],Digit3:[4,51,!1],Digit4:[5,52,!1],Digit5:[6,53,!1],Digit6:[7,54,!1],Digit7:[8,55,!1],Digit8:[9,56,!1],Digit9:[10,57,!1],Digit0:[11,48,!1],KeyQ:[16,81,!1],KeyW:[17,87,!1],KeyE:[18,69,!1],KeyR:[19,82,!1],KeyT:[20,84,!1],KeyY:[21,89,!1],KeyU:[22,85,!1],KeyI:[23,73,!1],KeyO:[24,79,!1],KeyP:[25,80,!1],KeyA:[30,65,!1],KeyS:[31,83,!1],KeyD:[32,68,!1],KeyF:[33,70,!1],KeyG:[34,71,!1],KeyH:[35,72,!1],KeyJ:[36,74,!1],KeyK:[37,75,!1],KeyL:[38,76,!1],KeyZ:[44,90,!1],KeyX:[45,88,!1],KeyC:[46,67,!1],KeyV:[47,86,!1],KeyB:[48,66,!1],KeyN:[49,78,!1],KeyM:[50,77,!1]},p=class extends Event{code;constructor(e,t){super(e),this.code=t}},m=class{messages=[];waiter;poll(){return this.messages.shift()}wait(){let e=this.poll();if(e!==void 0)return Promise.resolve(e);let{promise:t,resolve:n}=Promise.withResolvers();return this.waiter=n,t}enqueue=e=>{e.preventDefault(),this.waiter?(this.waiter(e),this.waiter=void 0):this.messages.push(e)};discard=e=>{e.preventDefault()};key(e){this.enqueue(e)}listen(e){window.addEventListener(`keydown`,e=>{e.code in f&&this.enqueue(e)}),window.addEventListener(`keyup`,e=>{e.code in f&&this.enqueue(e)}),e.onmousedown=this.enqueue,e.onmouseup=this.enqueue,e.onmousemove=this.enqueue,e.oncontextmenu=this.discard}},h=class{wasmMemory;consoleDom=document.createElement(`pre`);consoleOutputDecoder=new TextDecoder;consoleOutput=``;window_;surfaces=new Map;nextSurface=1;messageQueue=new m;stats={perSec:{},memoryMB:0,startedAt:performance.now(),firstFrameMs:0,firstPictureMs:0,waits:{pixels:0,poll:0,other:0,period:0}};counts={};framesProduced=()=>0;constructor(e){this.wasmMemory=e,this.consoleDom.id=`console`,document.body.appendChild(this.consoleDom),window.theseusStats=this.stats;let t=0;setInterval(()=>{let e=this.framesProduced();this.counts.frames=e-t,t=e,this.stats.perSec=this.counts,this.counts={},this.stats.memoryMB=Math.round(this.wasmMemory.buffer.byteLength/(1<<20))},1e3)}onMessage(e){let t=e.data;this.counts[t.func]=(this.counts[t.func]??0)+1;let n=this[t.func](...t.args);if(t.retAddr){if(n instanceof Promise){n.then(e=>this.finishSync(t.retAddr,e));return}this.finishSync(t.retAddr,n)}}finishSync(e,t){let n=Array.isArray(t)?t:[t];if(!Number.isFinite(n[0])||n[0]==0)throw Error();let r=new Int32Array(this.wasmMemory.buffer,e,n.length);r.set(n),Atomics.notify(r,0,1)}report_timings(e){this.stats.load=JSON.parse(e)}report_waits(e,t,n,r,i=0,a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0){let g=e=>Math.round(e);this.stats.waits={pixels:g(e),poll:g(t),other:g(n),period:g(r)},this.stats.busy={blit:g(i),present:g(a),mix:g(o),spin:g(s),clockCalls:c,paints:l,sleep:g(u),sleepAsked:g(d),blitFast:g(f),blitRop:g(p),blitSlow:g(m),blitMpx:Math.round(h/1e5)/10}}console_write(e,t){let n=new Uint8Array(this.wasmMemory.buffer,e,t).slice();this.consoleOutput+=this.consoleOutputDecoder.decode(n,{stream:!0}),this.consoleDom.innerText=this.consoleOutput}create_surface(e,t){let n=document.createElement(`canvas`);n.width=e,n.height=t,document.body.appendChild(n);let r=this.nextSurface++;return this.surfaces.set(r,n),r}create_window(e,t,n){return this.window_=document.createElement(`canvas`),this.window_.className=`window`,this.window_.width=t,this.window_.height=n,document.body.appendChild(this.window_),this.messageQueue.listen(this.window_),1}resize_window(e,t,n){this.window_.width=t,this.window_.height=n}render(e,t){let n=this.surfaces.get(t);this.window_.getContext(`2d`).drawImage(n,0,0),this.stats.firstFrameMs||(this.stats.firstFrameMs=Math.round(performance.now()-this.stats.startedAt))}set_pixels(e,t,n){let r=new Uint8ClampedArray(this.wasmMemory.buffer,t,n).slice();return this.drawSurface(e,r),1}drawQueued(e,t){this.counts.present=(this.counts.present??0)+1,this.drawSurface(e,t),this.render(1,e)}drawSurface(e,t){let n=this.surfaces.get(e);if(!this.stats.firstPictureMs){for(let e=0;e<t.length;e+=4100)if(t[e]|t[e+1]|t[e+2]){this.stats.firstPictureMs=Math.round(performance.now()-this.stats.startedAt);break}}let r=new ImageData(t,n.width);n.getContext(`2d`).putImageData(r,0,0)}serializeMessage(e){let t={mousedown:2,mouseup:3,mousemove:4,keydown:5,keyup:6},n=t[e.type];if(n===void 0)throw Error();switch(e.type){case`mousedown`:case`mouseup`:case`mousemove`:{let n=e;return[t[n.type],n.offsetX,n.offsetY,1<<n.button]}case`keydown`:case`keyup`:{let t=e,[r,i,a]=f[t.code],o=t instanceof KeyboardEvent&&t.repeat;return[n,r,i,!!a|(o?2:0)]}default:throw Error()}}poll_message(){let e=this.messageQueue.poll();return e?this.serializeMessage(e):[-1]}async wait_message(){let e=await this.messageQueue.wait();return this.serializeMessage(e)}write_file(e,t,n){throw Error(`unimplemented`)}};function g(e){let t=document.createElement(`pre`);t.style.cssText=`position:fixed;left:0;top:0;z-index:20;margin:0;padding:4px;font:11px monospace;color:#0f0;background:rgba(0,0,0,0.6);pointer-events:none;white-space:pre`,document.body.appendChild(t),setInterval(()=>{let n=e.perSec??{},r=e.busy??{},i=e.waits??{},a=window.theseusAudio??{},o=Math.max(0,(i.period??1e3)-(r.blit??0)-(r.present??0)-(r.mix??0)-(i.poll??0)-(r.spin??0)-(r.sleep??0));t.textContent=`fps ${r.paints??0} (sent ${n.frames??0}, shown ${n.present??0})
ms/s game ${o} blit ${r.blit??0} present ${r.present??0} poll ${i.poll??0}
blit fast ${r.blitFast??0} rop ${r.blitRop??0} slow ${r.blitSlow??0} (${r.blitMpx??0}Mpx)
sleep ${r.sleep??0}/${r.sleepAsked??0} mix ${r.mix??0} spin ${r.spin??0}
mem ${e.memoryMB}MB load ${JSON.stringify(e.load??{})} picture ${e.firstPictureMs}ms
audio ${a.started?a.sampleRate+`Hz`:`off`} queued ${a.queued??0}
${navigator.userAgent.slice(0,60)}`},1e3)}var _=new Map([[`mine`,{}],[`basicdd`,{}],[`winapi`,{}],[`spy4`,{files:`spy4`,pad:e,options:{screen:`400x300`}}]]);async function v(){if(!window.SharedArrayBuffer){document.body.innerText=`SharedArrayBuffer is not supported; possibly try reloading`;return}let e=65536,t=new WebAssembly.Memory({initial:(16<<20)/e,maximum:(512<<20)/e,shared:!0}),r=new h(t);window.theseusHost=r;let i=new Worker(new URL(``+new URL(`worker-CXI47Zqw.js`,import.meta.url).href,``+import.meta.url),{type:`module`});i.onmessage=e=>r.onMessage(e);let o=new URLSearchParams(window.location.search),c=o.get(`exe`)??`spy4`,l=_.get(c);if(!l){document.body.innerText=`no such program ${c}`;return}let{pad:f,options:m,...v}=l;f&&n(f,(e,t)=>r.messageQueue.key(new p(e,t)));let y=a();s(y);let b=u();r.framesProduced=d(b,(e,t)=>r.drawQueued(e,t),()=>{}),o.get(`stats`)===`1`&&g(r.stats);let x=[...Object.entries(m??{}),...[...o].filter(([e])=>e!==`exe`)],S={...v,name:c,memory:t,audio:y,frames:b,options:x,page:window.location.href};i.postMessage(S)}v().catch(e=>console.error(e));