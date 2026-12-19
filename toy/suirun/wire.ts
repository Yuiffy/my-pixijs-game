import { Run, type RunPhase } from "./engine"
import { fresh } from "./journal"
import { episodes, suits } from "./story"
import { bound } from "./world"
const fields=["t","elapsed","cam","panY","cp","coins","score","fruit","reserve","falls","magnet","stampTime","timer","flagY","flagGrade","fast","bonus","back","hasLetter","underground","turn","returnTime","rescueT"] as const
const defaults=["run","pipe","post","celebrate","finish","pickup","revive"]
const round=(n:number)=>Math.round(n*100)/100
export function pack(g:Run,mode:string){
 return JSON.stringify({
    i:g.level,m:mode,phase:g.phase,skin:g.journal.skin,stand:g.standing?g.area.tiles.indexOf(g.standing):-1,held:g.held,
    d:fields.map(f=>typeof g[f]==="boolean"?Number(g[f]):round(Number(g[f]))),
    hero:g.p,partner:g.buddy,s:g.story.map(round),a:g.local.map(n=>Math.round(n*1000)/1000),
    q:g.area.tiles.map(o=>[round(o.x),round(o.y),Number(o.visible),o.crack,o.gone,o.shake]),
    v:g.area.items.map(o=>[Number(o.taken),round(o.x),round(o.y),round(o.fly)]),
    e:g.area.mobs.map(o=>[round(o.x),round(o.y),o.dx,round(o.t),Number(o.off),round(o.faint)]),
    r:g.shots.slice(0,12),talk:g.talk,toast:g.toastTime>0?[g.toast,g.toastIcon,g.toastTime,g.toastTotal]:null
 })
}
function finite(n:unknown){return typeof n==="number"&&Number.isFinite(n)?bound(n,-1e6,1e6):0}
function update<T extends object>(dest:T,src:T){
  const put=(key:keyof T,value:T[keyof T])=>{dest[key]=value}
  for(const k of Object.keys(dest) as (keyof T)[]){
    if(typeof dest[k]==="number")put(k,finite(src[k]) as T[keyof T])
    else if(typeof dest[k]==="boolean")put(k,!!src[k] as T[keyof T])
  }
}
export function unpack(raw:string,guest:Run|null,width:number){
 try{
    const packet=JSON.parse(raw)
    if(!Number.isInteger(packet.i)||packet.i<0||packet.i>=episodes.length||!defaults.includes(packet.phase))return
    const mode=packet.m==="pause"?"pause":packet.m==="win"?"win":"play"
    const g=guest&&guest.level===packet.i?guest:new Run(packet.i,fresh(),undefined,{team:true,width})
    if(!Array.isArray(packet.d)||packet.d.length!==fields.length)return
    g.journal.skin=bound(finite(packet.skin)|0,0,suits.length-1)
    fields.forEach((key,i)=>{const value=finite(packet.d[i]);Object.assign(g,{[key]:typeof g[key]==="boolean"?!!value:value})})
    update(g.p,packet.hero);update(g.buddy,packet.partner)
    g.phase=packet.phase as RunPhase
    g.width=width;g.area=g.underground?g.route.room:g.route.road
    g.held=finite(packet.held)|0
    g.standing=Number.isInteger(packet.stand)?g.area.tiles[packet.stand]:undefined
    g.story=g.story.map((_,i)=>finite(packet.s[i]));g.local=g.local.map((_,i)=>finite(packet.a[i]))
    g.area.tiles.forEach((t,i)=>{const a=packet.q[i];t.x=finite(a[0]);t.y=finite(a[1]);t.visible=!!a[2];t.crack=finite(a[3]);t.gone=finite(a[4]);t.shake=finite(a[5])})
    g.area.items.forEach((q,i)=>{const a=packet.v[i];q.taken=!!a[0];q.x=finite(a[1]);q.y=finite(a[2]);q.fly=finite(a[3])})
    g.area.mobs.forEach((q,i)=>{const a=packet.e[i];q.x=finite(a[0]);q.y=finite(a[1]);q.dx=finite(a[2]);q.t=finite(a[3]);q.off=!!a[4];q.faint=finite(a[5])})
    g.shots=[]
    if(Array.isArray(packet.r))for(const s of packet.r.slice(0,12))g.shots.push({x:finite(s.x),y:finite(s.y),vx:finite(s.vx),vy:finite(s.vy),age:finite(s.age),friend:false})
    g.talk=typeof packet.talk?.line==="string"?{x:finite(packet.talk.x),y:finite(packet.talk.y),line:packet.talk.line.slice(0,40),who:""}:null
    if(typeof packet.toast?.[0]==="string"){g.toast=packet.toast[0].slice(0,40);g.toastIcon="";g.toastTime=finite(packet.toast[2]);g.toastTotal=finite(packet.toast[3])}else g.toastTime=0
    g.cam=bound(g.cam,Math.max(0,g.buddy.x-width+68),Math.max(0,Math.min(g.area.width-width,g.buddy.x-68)))
    return {mode,g}
 }catch{return}
}
