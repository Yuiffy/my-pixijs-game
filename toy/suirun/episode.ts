import type { Run } from "./engine"
import type { Paper } from "./paper"
import type { Route,Item,Tile,Prop } from "./world"
// Scripts keep decisions in g.story (checkpointed) and short motions in g.local.
// Loading a map never runs media code, so the same route can be played in Node.
export interface EpisodeScript {
  map:()=>Route
  task?:(g:Run)=>string
  goal?:(g:Run)=>boolean
  hideGoal?:(g:Run)=>boolean
  boot?:(g:Run,first:boolean)=>void
  shows?:(g:Run,item:Item)=>boolean
  take?:(g:Run,item:Item)=>void
  action?:(g:Run)=>boolean
  tile?:(g:Run,tile:Tile,dt:number)=>void
  land?:(g:Run,tile:Tile)=>void
  bonk?:(g:Run,tile:Tile)=>void
  advance?:(g:Run,dt:number)=>void
  move?:(g:Run,dt:number)=>boolean
  focus?:(g:Run,x:number)=>number
  backdrop?:(d:Paper,g:Run)=>void
  under?:(d:Paper,g:Run)=>void
  above?:(d:Paper,g:Run)=>void
  foreground?:(d:Paper,g:Run)=>void
  prop?:(d:Paper,g:Run,prop:Prop)=>boolean
  surface?:(d:Paper,g:Run,tile:Tile)=>boolean
  hero?:(d:Paper,g:Run)=>boolean
  finale?:(g:Run,dt:number)=>void
  reward?:(g:Run)=>string
  postcard?:(d:Paper,g:Run,x:number,y:number,w:number,h:number)=>void
  bonus?:(g:Run)=>string
  cupboard?:string
}
export function speak(g:Run,i:number,who?:string){
 const line=g.episode.talk[i]
 if(!line)return
 const person=line.who
 const look:Record<string,string>={"小岁":i===2?"小红帽6":"小红帽0","妈妈":"heart","嘉嘉":"嘉嘉眯眼","饼干岁":"饼干岁"}
 g.prompt(line.line,who||look[person]||person)
}
export function unlock(g:Run,at:number,art:string,msg:string,amount=320){
  if(g.story[at])return
  g.story[at]=1;g.score+=amount;g.punch(.044,4);g.cue("stamp")
  g.word(g.p.x-99,g.p.y-112,msg,"#ffe47d",1,art)
  g.burst(g.p.x,g.p.y-57,"#ffd769",15)
}
export function holdFrame(g:Run,x:number,y:number,vx=0,vy=0){
 Object.assign(g.p,{x,y,vx,vy,ground:false,jumps:1})
 g.standing=undefined;g.edge=0;g.buffered=0
}
export function depart(g:Run,vx:number,vy:number,air=.26){
 holdFrame(g,g.p.x,g.p.y,vx,vy);g.ceiling=air;g.p.airtime=0
 g.cue("spring");g.burst(g.p.x,g.p.y,"#fff4ca",14)
}
export function focusNear(g:Run,camera:number,middle:number,lo:number,hi:number,padding=85){
 // Softly frame both ends of a mechanism without stealing the camera on approach.
 const m=middle-g.width/2
 if(g.p.x<lo)return Math.min(m,camera)
 if(g.p.x>hi)return camera
 return Math.max(g.p.x-g.width+padding,Math.min(g.p.x-padding,m))
}
export function popItem(g:Run,q:Item,msg="",color="#ffe56c"){
 q.taken=true;g.score+=110;g.cue("box")
 g.burst(q.x,q.y,color,11)
 if(msg)g.word(q.x-71,q.y-62,msg,color,.94,q.art)
}
export function nearest(g:Run,id:string){
 return g.area.tiles.find(q=>q.id===id)
}
export function releaseNote(g:Run){
 g.area.items.forEach(q=>{
  if(q.kind==="letter"&&!q.taken){g.burst(q.x,q.y,"#ffda37",18);g.cue("letter")}
 })
}
