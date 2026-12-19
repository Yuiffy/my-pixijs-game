import { LEFT, RIGHT, JUMP, DOWN, UP, FIRE, RESERVE } from "./engine"
import { Paper, preload } from "./paper"
import { Session } from "./session"
import { render } from "./menus"
import { bound } from "./world"
import { episodes } from "./story"

const root=document.querySelector("main")!
const canvas=document.querySelector("canvas")!
const nav=document.querySelector("nav")!
const fire=root.querySelector<HTMLButtonElement>('[data-key="fire"]')!
const jump=root.querySelector<HTMLButtonElement>('[data-key="jump"]')!
const down=root.querySelector<HTMLButtonElement>('[data-key="down"]')!
const c=canvas.getContext("2d",{alpha:false})!
const d=new Paper(c)
const app=new Session(d)
const moveByKey:Record<string,number>={
  ArrowLeft:LEFT,ArrowRight:RIGHT,ArrowDown:DOWN,ArrowUp:JUMP|UP,
  KeyA:LEFT,KeyD:RIGHT,KeyS:DOWN,Space:JUMP,KeyW:JUMP|UP,
  KeyJ:FIRE,KeyX:FIRE,KeyE:RESERVE,
}
const touchBits:Record<string,number>={left:LEFT,right:RIGHT,jump:JUMP,fire:FIRE,down:DOWN}
const touches=new Map<number,HTMLButtonElement>()
const held=new Set<string>()
let focused=""
function readKeys(){
 let main=0,partner=0
 for(const key of held){
   const value=moveByKey[key]||0
   if(app.local&&key.startsWith("Arrow"))partner|=value===DOWN?FIRE:value
   else main|=value
 }
 for(const btn of touches.values())main|=touchBits[btn.dataset.key||""]
 return {main,partner}
}
function clear(){
  touches.forEach(b=>b.classList.remove("active"))
  touches.clear();held.clear();focused="";d.down="";app.pulse=0
}
function updateButtons(){
 const trigger=!app.guest&&app.g?.p.power===2
 if(fire.hidden===trigger)fire.hidden=!trigger
 if(down.hidden!==app.guest)down.hidden=app.guest
}
function draw(){
   render(app);updateButtons()
   canvas.style.cursor=d.hover?"pointer":"default"
}
function fit(){
 const live=app.page==="play"
 root.classList.toggle("live",live)
 jump.textContent=app.guest?"飞":"跳"
 root.querySelector("footer")!.textContent=app.guest?"按住上升 · 松开下降 · 靠近小岁救援":"空中再按跳 · 饼干岁接住你"
 const w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight)
 const portrait=w/h<=.8
 d.touch=matchMedia("(pointer: coarse)").matches||w<=720||portrait
 const wideTouch=live&&d.touch&&!portrait
 const avail=live&&portrait?h*.745:wideTouch?h*.896:h
 root.classList.toggle("wideTouch",wideTouch)
 root.style.setProperty("--control",Math.max(44,Math.min(90,.17*h,.091*w))+"px")
 root.style.setProperty("--leap",Math.max(52,Math.min(102,.202*h,.108*w))+"px")
 d.width=bound(540*w/avail,live?558:600,wideTouch?1360:1190)
 d.height=portrait?Math.min(live?875:1230,d.W*avail/w):540
 const scale=Math.min(w/d.W,avail/d.H),pr=Math.min(2,devicePixelRatio||1)
 canvas.width=Math.max(1,Math.round(d.W*scale*pr));canvas.height=Math.max(1,Math.round(d.H*scale*pr))
 canvas.style.width=d.W*scale+"px";canvas.style.height=d.H*scale+"px"
 c.setTransform(canvas.width/d.W,0,0,canvas.height/d.H,0,0)
 c.imageSmoothingQuality="high"
 if(app.g){app.g.width=d.W;app.g.camera(0,true)}
 draw()
}
app.uiReset=clear;app.uiFit=fit
function acquire(){
   try{canvas.focus({preventScroll:true})}catch{canvas.focus()}
}
function locate(e:PointerEvent){
 const r=canvas.getBoundingClientRect()
 return d.find((e.clientX-r.left)*d.W/r.width,(e.clientY-r.top)*d.H/r.height)
}
canvas.addEventListener("pointerdown",e=>{
   if(e.button!==0)return
   e.preventDefault();acquire();app.unlock()
   d.down=locate(e)?.id||"";d.hover=d.down
   canvas.setPointerCapture?.(e.pointerId)
})
canvas.addEventListener("pointermove",e=>{d.hover=locate(e)?.id||""})
canvas.addEventListener("pointerleave",()=>{d.hover=""})
canvas.addEventListener("pointercancel",()=>{d.down="";d.hover=""})
canvas.addEventListener("pointerup",e=>{
   const b=locate(e)
   const accept=b&&b.id===d.down
   d.down="";d.hover=""
   if(accept)b.fn()
})
function touchButton(ev:PointerEvent){
 const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest("button")
 return hit&&nav.contains(hit)?hit:undefined
}
function moveTouch(ev:PointerEvent,first=false){
   ev.preventDefault()
   if(app.page!=="play"||!first&&!touches.has(ev.pointerId))return
   const prev=touches.get(ev.pointerId),btn=touchButton(ev)
   if(!btn||btn===prev)return
   const role=btn.dataset.key||""
   if(prev&&prev!==btn&&!["left","right"].includes(role))return
   prev?.classList.remove("active")
   touches.set(ev.pointerId,btn);btn.classList.add("active")
   app.tap(touchBits[role])
}
nav.addEventListener("pointerdown",e=>{
  if(!touchButton(e))return
  e.preventDefault();acquire();app.unlock();nav.setPointerCapture?.(e.pointerId);moveTouch(e,true)
})
nav.addEventListener("pointermove",e=>moveTouch(e))
function release(e:PointerEvent){
 const b=touches.get(e.pointerId)
 touches.delete(e.pointerId)
 if(b&&![...touches.values()].includes(b))b.classList.remove("active")
}
window.addEventListener("pointerup",release,true)
window.addEventListener("pointercancel",release,true)
nav.addEventListener("lostpointercapture",release)
root.addEventListener("contextmenu",e=>e.preventDefault())
function normalize(e:KeyboardEvent){
   const key=e.key||""
   if(e.code&&e.code!=="Unidentified")return e.code
   if(/^[a-z]$/i.test(key))return "Key"+key.toUpperCase()
   return key===" "?"Space":key
}
window.addEventListener("keydown",e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return
   const code=normalize(e),mask=moveByKey[code]
   if(!mask&&!["Enter","NumpadEnter","KeyP","Escape","KeyR","KeyC","KeyM","KeyF","Tab","KeyL","Backspace"].includes(code)&&app.page!=="join")return
   e.preventDefault()
   if(app.page==="loading"||app.page==="error")return
   if(e.repeat)return
   app.unlock()
   if(code==="Escape"||code==="KeyP"){app.back();return}
   if(code==="KeyM"){app.toggle("mute");return}
   if(code==="KeyF"){
     if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})
     else root.requestFullscreen?.().catch(()=>{})
     return
   }
   if(app.page==="play"){
     if(code==="KeyC"){app.guide();return}
     if(mask){
       held.add(code)
       if(!(app.local&&code.startsWith("Arrow")))app.tap(mask)
     }
     return
   }
   if(app.page==="join"){
     if(/^[0-9]$/.test(e.key)){app.type(e.key);return}
     if(code==="Backspace"){app.type("del");return}
   }
   if((app.page==="map"||app.page==="album")&&code.startsWith("Arrow")){
      const delta=code==="ArrowLeft"?-1:code==="ArrowRight"?1:code==="ArrowDown"?4:-4
      const name=app.page==="map"?"select":"book"
      app[name]=(app[name]+episodes.length+delta)%episodes.length
      focused="";d.hover="";return
   }
   if(code==="Tab"){
      const row=d.buttons
      if(!row.length)return
      const idx=row.findIndex(x=>x.id===focused)
      focused=row[(idx+row.length+(e.shiftKey?-1:1))%row.length].id;d.hover=focused
      return
   }
   if(code==="Enter"||code==="NumpadEnter"||code==="Space"){
     const btn=d.buttons.find(b=>b.id===focused)
     if(btn)btn.fn()
     else app.confirm()
     return
   }
   if(code==="KeyL"&&app.page==="menu")app.visit("map")
   if(code==="KeyR"&&app.page==="win"&&!app.guest)app.start(app.level,false)
},true)
window.addEventListener("keyup",e=>held.delete(normalize(e)),true)
function inactive(){
   clear()
   if(app.page==="play"&&!app.guest)app.pause()
   app.music()
}
window.addEventListener("blur",inactive)
document.addEventListener("visibilitychange",()=>{if(document.hidden)inactive()})
window.addEventListener("resize",fit)
if(typeof ResizeObserver==="function")new ResizeObserver(fit).observe(root)
const bridge = document.getElementById("bridge");
// The desktop publisher draws a mock phone outside the SDK's app container.
const previewParams = new URLSearchParams(window.location.search);
const mockPhone =
  bridge &&
  previewParams.get("preview") === "1" &&
  previewParams.get("mobile") === "1";
if (mockPhone) root.style.inset = "94px 0 68px";
async function safeArea() {
  type Insets = {
    safeArea: { top: number; right: number; bottom: number; left: number };
  };
  const sdk = (
    window as Window & {
      toy?: {
        getContainerState: () => Promise<Insets>;
        onContainerChange: (fn: (data: Insets) => void) => void;
      };
    }
  ).toy;
  if (!sdk) return;
  const apply = (data: Insets) => {
    const s = data.safeArea;
    if (s) {
      root.style.inset = [
        Math.max(s.top || 0, mockPhone ? 94 : 0),
        s.right,
        Math.max(s.bottom || 0, mockPhone ? 68 : 0),
        s.left,
      ]
        .map((n) => `${n || 0}px`)
        .join(" ");
      fit();
    }
  };
  try {
    apply(await sdk.getContainerState());
    sdk.onContainerChange(apply);
  } catch {
    fit();
  }
}
if (bridge) {
  bridge.addEventListener("load", safeArea);
  safeArea();
}


let last=performance.now()
function step(sec:number){
 const {main,partner}=readKeys();app.frame(sec,main,partner);draw()
}
function loop(now:number){
   step(bound((now-last)/1000,0,.078));last=now;requestAnimationFrame(loop)
}
Object.assign(window,{
  advanceTime:(ms:number)=>{step(bound(ms,0,180000)/1000);last=performance.now()},
  render_game_to_text:()=>app.state()
})
fit()
preload((loaded,total)=>{app.progress=loaded/total;draw()}).then(missing=>{
 if(missing.length){app.notice=missing.join(", ");app.go("error",true);return}
 app.go("menu",true);if(window.self===window.top)acquire();last=performance.now()
 requestAnimationFrame(loop)
})
