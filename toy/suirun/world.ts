import { epAt } from "./story"
export const BASE=437, CANVAS=540, ROOM=960
export const bound=(v:number, lo:number, hi:number)=>Math.max(lo,Math.min(v,hi))
export const seek=(a:number,b:number,r:number)=>a<b?Math.min(b,a+r):Math.max(b,a-r)
export const ease=(v:number)=>v<0?0:v>1?1:v*v*(3-2*v)
export const tau=2*Math.PI
export type Side = "both"|"out"|"back"
export type Form = "floor"|"ledge"|"break"|"lift"|"spring"|"gate"|"hold"|"belt"|"note"|"block"|"ice"|"raft"|"rail"|"fade"|"dish"|"cup"
export interface Rect { x:number,y:number,w:number }
export interface Tile extends Rect {
 form:Form, originX:number,originY:number,h:number, surface:string,id:string,side:Side,
 rideX:number,rideY:number,cycle:number,beat:number, visible:boolean, gone:number, crack:number, speed:number, shake:number,
}
export interface Point {x:number,y:number}
export type Loot="coin"|"power"|"mark"|"letter"|"heart"|"charge"|"story"
export interface Item extends Point {kind:Loot,art:string,bit:number,side:Side,id:string,taken:boolean,ox:number,oy:number,fly:number}
export interface Mob extends Point {art:string,from:number,to:number,bottom:number,dx:number,mode:"walk"|"hop"|"swoop"|"jet"|"slide"|"blink",side:Side,t:number,off:boolean,size:number,faint:number}
export interface Prop extends Point {art:string,size:number,caption:string,id:string,side:Side,flip:boolean}
export interface Callout extends Point {line:string,who:string,side:Side,id:string,range:number}
export interface Tube extends Point {toX:number}
export interface Mail extends Point {side:Side, number:number, hint:string}
export interface Area {
 width:number,backdrop:string,tiles:Tile[],items:Item[],mobs:Mob[],props:Prop[],words:Callout[],tubes:Tube[],mail:Mail[]
}
export interface Route {
 level:number,start:Point, end:Point, road:Area, room:Area,back:boolean, checkpoints:Mail[]
}
function area(width:number,backdrop:string):Area {
 return {width,backdrop,tiles:[],items:[],mobs:[],props:[],words:[],tubes:[],mail:[]}
}
export class Plan {
  route:Route
  part:Area
  skin:string
  side:Side="both"
  constructor(level:number,width:number, end=width-238, start=114){
    const e=epAt(level)
    this.skin=e.skin
    this.part=area(width,e.art)
    this.route={level, start:{x:start,y:BASE},end:{x:end,y:BASE},road:this.part,room:area(1240,"pantry-room"),back:false,checkpoints:[]}
  }
  tile(x:number,y:number,w:number,form:Form="ledge",surface=this.skin,id="",h=36){
    const t:Tile={x,y,w,h,form,side:this.side,originX:x,originY:y,surface,id,rideX:0,rideY:0,cycle:3,beat:0,visible:true,gone:0,crack:0,speed:0,shake:0}
    this.part.tiles.push(t)
    return t
  }
  ground(x:number,right:number,surface=this.skin,y=BASE,id=""){return this.tile(x,y,right-x,"floor",surface,id,900-y)}
  steps(points:number[][],skin=this.skin,form:Form="ledge"){
    points.forEach(([x,y,w])=>this.tile(x,y,w,form,skin))
  }
  lift(x:number,y:number,w:number,dx:number,dy:number,cycle=3,skin=this.skin,beat=0,id=""){
    const t=this.tile(x,y,w,"lift",skin,id)
    Object.assign(t,{rideX:dx,rideY:dy,cycle,beat})
    return t
  }
  wall(x:number,id:string,skin=this.skin,top=0,w=36){return this.tile(x,top,w,"gate",skin,id,BASE-top+20)}
  loot(kind:Loot,x:number,y:number,art:string=kind,bit=0,id=""){
    const q:Item={kind,x,y,art,bit,side:this.side,id,taken:false,ox:x,oy:y,fly:0}
    this.part.items.push(q);return q
  }
  row(x:number,y:number,n:number,step=53,slope=0){for(let i=0;i<n;i++)this.loot("coin",x+step*i,y+slope*i)}
  arc(x:number,y:number,n:number,reach:number,h:number,dy=0){
    for(let i=0;i<n;i++){const u=i/(n-1); this.loot("coin",x+reach*u,y-4*h*u*(1-u)+dy*u)}
  }
  mark(i:number,x:number,y:number,art=epAt(this.route.level).item,id=""){return this.loot("mark",x,y,art,1<<(i-1),id)}
  power(x:number,y=BASE-34,art="cake"){return this.loot("power",x,y,art)}
  enemy(art:string,from:number,to:number,bottom=BASE,mode:Mob["mode"]="walk",speed=70,size=57){
    const m:Mob={art,x:to,y:bottom,from,to,bottom,mode,side:this.side,t:from%7,off:false,dx:-speed,size,faint:0}
    this.part.mobs.push(m);return m
  }
  prop(art:string,x:number,y=BASE,size=96,caption="",id="",flip=false){
    const p={art,x,y,size,caption,id,side:this.side,flip};this.part.props.push(p);return p
  }
  say(x:number,y:number,line:string,who="",range=237,id=""){this.part.words.push({x,y,line,who,id,side:this.side,range})}
  stamp(x:number,y=BASE,hint="已存档"){
    const mail={x,y,side:this.side,number:1+this.route.checkpoints.length,hint}
    this.part.mail.push(mail);this.route.checkpoints.push(mail); return mail
  }
  tube(x:number,y:number,toX:number){this.part.tubes.push({x,y,toX})}
  // Different ends of the same passage are usable in either direction.
  cellar(a:number,b:number,build?:(p:Plan)=>void,backdrop="pantry-room",aY=BASE,bY=BASE){
    const side=this.side,skin=this.skin
    this.tube(a,aY,112); this.tube(b,bY,1128)
    this.part=this.route.room;this.side="both"
    this.part.backdrop=backdrop;this.skin="counter"
    this.tube(112,BASE,a);this.tube(1128,BASE,b)
    this.ground(0,this.part.width)
    if(build) build(this)
    else {
      this.steps([[278,341,157],[805,341,157]],"wafer")
      this.lift(525,301,190,0,-108,3,"tin-edge")
      this.row(293,291,3,61);this.row(825,291,3,57)
      this.row(455,385,7);this.loot("letter",620,152)
    }
    this.part=this.route.road;this.side=side;this.skin=skin
  }
  flagStairs(x=this.route.end.x,skin=this.skin,dir=1){
    const center=(offset:number,w:number)=>x-dir*offset-w/2
    this.tile(center(504,190),BASE-83,190,"ledge",skin)
    this.tile(center(293,158),BASE-164,158,"ledge",skin)
    this.arc(x-dir*298,BASE-202,5,dir*258,75,-31)
  }
}

