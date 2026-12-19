import { course, scriptAt } from "./course"
import { episodes, epAt } from "./story"
import { type Journal, fresh, nextPage, popcount } from "./journal"
import { BASE,bound,seek,type Area,type Point,type Route,type Tile,type Side,type Item,type Mob,type Tube } from "./world"
import { arrive, collectStory, onLand, onReset, tickStory, tileStory, storyActive, want, stageWord, onAction, canFinish } from "./playbook"

export const LEFT=1, RIGHT=2, JUMP=4, FIRE=8, DOWN=16, RESERVE=32, UP=64
export const STEP=1/120
const GOLD="#ffd039",CREAM="#fff6db",RED="#fa4937",AQUA="#76ead5"
function avatar(x:number,y:number){
 return {x,y,vx:0,vy:0,face:1,ground:true,hp:3,power:0,inv:0,stun:0,boost:0,run:0,jumps:0,airtime:0,squish:0,fire:0,carry:0,aim:0}
}
function companion(x:number,y:number){
 return {x:x+67,y:y-95,vx:0,vy:0,face:-1,hp:3,cool:0,inv:1,revive:0,stun:0,beam:0,targetX:0,targetY:0}
}
export interface Motive extends Point { vx:number,vy:number }
export interface Spark extends Motive {age:number,duration:number,size:number,color:string,art:string,spin:number,gravity:number}
export interface Word extends Point {age:number,line:string,color:string,duration:number,icon:string,scale:number}
export interface Shot extends Motive {age:number,friend:boolean}
export interface Flare extends Point {art:string,life:number,flip:boolean}
export type RunPhase="run"|"pipe"|"post"|"celebrate"|"finish"|"pickup"|"revive"
export type Hooks={cue:(name:string)=>void,notes:(f:number[],len?:number)=>void,save:()=>void,say:(id:string)=>void}
export type Prompt={line:string,who:string,x:number,y:number}
const hooks:Hooks={cue:()=>{},save:()=>{},notes:()=>{},say:()=>{}}
export class Run{
  get script(){return scriptAt(this.level)}
  route:Route
  area:Area
  p:ReturnType<typeof avatar>
  buddy:ReturnType<typeof companion>
  standing?:Tile
  team=false
  hpAt=0
  level:number
  cp=0
  score=0
  coins=0
  combo=0
  chain=0
  bestChain=0
  fruit=0
  reserve=0
  magnet=0
  hasLetter=false
  back=false
  underground=false
  resumed=false
  falls=0
  elapsed=0
  t=0
  cam=0
  panY=0
  width=960
  zoom=1
  slide=0
  turn=0
  freeze=0
  shake=0
  white=0
  toast=""
  toastIcon=""
  toastTime=0
  toastTotal=0
  topic=""
  talk:Prompt|null=null
  phase:RunPhase="run"
  timer=0
  flagGrade=0
  flagY=BASE
  fast=0
  excellent=false
  cpPower=0
  cpReserve=0
  cpBack=false
  cpStory:number[]=[]
  story=Array<number>(32).fill(0)
  local=Array<number>(32).fill(0)
  shots:Shot[]=[]
  sparks:Spark[]=[]
  words:Word[]=[]
  flares:Flare[]=[]
  stampTime=0
  hand=0
  held=0
  pressed=0
  wing=0
  before=0
  buffered=0
  edge=0
  drop=0
  ceiling=0
  transition:number|null=null
  lastPipe=0
  rescueT=0
  capTime=0
  bonus=0
  returnTime=0
  checkpointTime=0
  get pressedJump(){return !!(this.pressed&JUMP)}
  get heldJump(){return !!(this.held&JUMP)}
  get pressedDown(){return !!(this.pressed&DOWN)}
  get direction(){return Number(!!(this.held&RIGHT))-Number(!!(this.held&LEFT))}
  get episode(){return epAt(this.level)}
  get objective(){return this.underground?(this.hasLetter?"两边都能回去":this.script.cupboard||(this.level===0?"找到大臣的信":"找一找罐底的信")):want(this)}
  get height(){return this.p.power?82:59}
  get target(){return this.route.end}
  get tone(){
    if(this.level===31&&!this.underground&&this.p.x>2824){
      if(this.phase==="finish"||this.phase==="post"||this.phase==="celebrate")return "goodnight"
      return this.back?"home":"porch"
    }
    return this.phase==="finish"||this.phase==="post"||this.phase==="celebrate"?"win":this.underground?"cave":this.phase==="pickup"?"story":this.level===21&&!this.story[0]?"closed-mic":this.level===25&&this.local[0]>0&&!this.local[4]?"dance":this.back?"chase":this.level%4===3&&this.p.x>this.route.end.x-1400?"boss":"play"}
  constructor(level:number, public journal:Journal=fresh(), public audio:Hooks=hooks,opts:{resume?:boolean,power?:number,reserve?:number,team?:boolean,width?:number}={}){
    this.level=level;this.route=course(level);this.area=this.route.road
    this.width=opts.width||960
    this.team=!!opts.team
    this.p=avatar(this.route.start.x,this.route.start.y)
    this.buddy=companion(this.p.x,this.p.y)
    this.p.power=opts.power||0;this.reserve=opts.reserve||0
    const j=journal
    if(opts.resume&&j.level===level){
      this.cp=Math.min(j.checkpoint,this.route.checkpoints.length)
      this.resumed=this.cp>0||j.taken.length>0
      this.p.power=j.power;this.reserve=j.reserve
      this.fruit=j.fruit;this.score=j.score;this.hasLetter=j.hasLetter;this.bonus=j.bonus
      const items=this.allItems()
      for(const i of j.taken){if(items[i])items[i].taken=true}
      this.coins=items.filter(i=>i.kind==="coin"&&i.taken).length
      for(let i=0;i<j.outcome.length;i++)this.story[i]=j.outcome[i]
      this.back=j.back
    }
    this.cpPower=this.p.power;this.cpReserve=this.reserve;this.cpBack=this.back;this.cpStory=this.story.slice()
    this.reset(true)
    this.hint()
    this.commit()
  }
  allItems(){return this.route.road.items.concat(this.route.room.items)}
  on(side:Side){return side==="both"||(this.back?side==="back":side==="out")}
  seen(x:number,pad=140){return x>this.cam-pad&&x<this.cam+this.width+pad}
  cue(name:string){this.audio.cue(name)}
  note(list:number[],seconds?:number){this.audio.notes(list,seconds)}
  banner(line:string,art="",duration=1.9){
    this.toast=line;this.toastIcon=art;this.toastTime=duration;this.toastTotal=duration
  }
  word(x:number,y:number,line:string,color=CREAM,duration=1.04,icon="",scale=1){
    this.words.push({x,y,line,color,age:0,duration,icon,scale})
  }
  blink(x:number,y:number,art:string,life=.4,flip=false){
    this.flares.push({x,y,art,life,flip})
  }
  burst(x:number,y:number,color=GOLD,n=10,art="",radius=1){
    const l=this.journal.motion?n:Math.min(3,n)
    for(let i=0;i<l;i++){
      const a=(i/l)*Math.PI*2+this.t
      const speed=(65+(i*19+this.t*5)%139)*radius
      this.sparks.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-70*radius,
        size:art?(14+(i%4)*3):3+(i%3)*1.5,age:0,duration:.4+(i%4)*.09,spin:i%2?5:-5,gravity:410,color:i%3?color:CREAM,art})
    }
    if(this.sparks.length>255)this.sparks.splice(0,this.sparks.length-255)
  }
  punch(intensity=.06,amount=6){
    this.freeze=Math.max(this.freeze,intensity)
    if(this.journal.motion)this.shake=Math.max(this.shake,amount)
  }
  prompt(line:string,who:string,x=this.p.x,y=this.p.y-this.height-77){this.talk={line,who,x,y}}
  commit(){
    const j=this.journal
    j.level=this.level;j.open=Math.max(j.open,this.level);j.checkpoint=this.cp;j.power=this.cpPower;j.reserve=this.cpReserve;j.fruit=this.fruit;j.hasLetter=this.hasLetter
    j.bonus=this.bonus;j.back=this.cpBack;j.outcome=this.cpStory.slice();j.score=this.score
    j.taken=this.allItems().map((item,i)=>item.taken?i:-1).filter(i=>i>=0)
    this.audio.save()
  }
  reset(start=false){
    const anchor=this.route.checkpoints[this.cp-1]||this.route.start
    this.p=avatar(anchor.x,anchor.y)
    this.p.power=this.cpPower;this.reserve=this.cpReserve
    this.back=this.cpBack;this.p.face=this.back?-1:1
    this.story=this.cpStory.slice()
    this.local.fill(0)
    this.buddy=companion(this.p.x,this.p.y);this.area=this.route.road;this.underground=false
    this.freeze=0;this.shake=0;this.combo=0;this.chain=0;this.magnet=0;this.ceiling=0;this.held=0;this.pressed=0
    this.talk=null;this.toastTime=0;this.standing=undefined;this.transition=null;this.edge=0;this.drop=0;this.buffered=0;this.phase="run";this.timer=0
    this.shots=[];this.sparks=[];this.words=[];this.flares=[]
    if(!start)this.p.inv=1.65
    for(const a of [this.route.road,this.route.room]){
      for(const tile of a.tiles){
        tile.x=tile.originX;tile.y=tile.originY;tile.shake=tile.gone=tile.crack=0
      }
      for(const q of a.items){
        if(!start&&(q.kind==="power"||q.kind==="heart"))q.taken=false
        q.x=q.ox;q.y=q.oy;q.fly=0
      }
    }
    onReset(this,start)
    this.tiles(0);this.camera(0,true)
    this.checkpointTime=this.elapsed
  }
  saveHere(n:number,remark="",quiet=false){
    if(n<=this.cp||n>this.route.checkpoints.length)return
    this.cp=n;this.stampTime=1;this.cpPower=this.p.power;this.cpReserve=this.reserve;this.cpBack=this.back;this.cpStory=this.story.slice()
    this.p.hp=3;this.buddy.hp=3;this.checkpointTime=this.elapsed
    this.commit()
    if(!quiet){
     this.cue("stamp");this.burst(this.p.x,this.p.y-47,AQUA,15)
     this.word(this.p.x-64,this.p.y-103,remark||"已存档",AQUA,1.25,"mail")
    }
  }
  get pipe(){
    if(this.lastPipe>0||this.phase!=="run"||this.standing?.id==="chair")return undefined
    return this.area.tubes.find(q=>Math.abs(this.p.x-q.x)<75&&Math.abs(this.p.y-q.y)<142)
  }
  travel(q:Tube){
    this.transition=q.toX;this.phase="pipe";this.timer=0;this.cue("pipe")
    this.p.vx=0;this.p.vy=0;this.p.x=q.x;this.p.y=q.y
    this.standing=undefined
    this.p.inv=.9
  }
  travelFrame(dt:number){
    this.timer+=dt
    if(this.timer>.26&&this.transition!==null){
      this.underground=!this.underground
      this.area=this.underground?this.route.room:this.route.road
      const tube=this.area.tubes.find(q=>q.x===this.transition)
      this.p.x=this.transition;this.p.y=tube?.y||BASE;this.p.ground=true;this.p.jumps=0
      this.transition=null
      this.buddy.x=this.p.x+70;this.buddy.y=this.p.y-91
      this.words=[];this.shots=[];this.flares=[];this.sparks=[];this.talk=null
      this.tiles(0);this.camera(0,true)
    }
    if(this.timer>.55){this.phase="run";this.timer=0;this.lastPipe=.43;this.buffered=0}
  }
  grow(){
    const p=this.p
    if(p.power<2){
      p.power++
      p.inv=Math.max(p.inv,1.08);p.boost=.4
      this.word(p.x,p.y-this.height-26,p.power===2?"辣出火！":"长大啦",p.power===2?"#ffb780":GOLD,1.1,p.power===2?"pepper":"cake")
      this.cue(p.power===2?"hot":"magic");this.punch(.04,2)
    }
    else if(!this.reserve){this.reserve=1;this.cue("letter");this.word(p.x,p.y-105,"留一口",CREAM,.9,"pepper")}
    else{this.magnet=7;this.word(p.x,p.y-110,"饼干大吸力！",GOLD);this.cue("magic")}
    this.score+=160
    this.burst(p.x,p.y-49,p.power===2?RED:GOLD,17)
  }
  damage(x:number){
    const p=this.p
    if(p.inv>0||this.phase!=="run")return
    if(p.power>0)p.power--
    else p.hp--
    p.inv=2;p.stun=.25;p.vy=-391;p.vx=(p.x<x?-1:1)*189;p.ground=false;p.jumps=1
    this.standing=undefined;this.chain=0;this.cue("hit");this.punch(.069,8)
    this.burst(p.x,p.y-44,RED,12)
    if(p.hp<=0)this.fail()
  }
  fail(){
    if(this.phase!=="run")return
    this.phase="revive";this.timer=0
    this.rescueT=this.team&&this.buddy.hp>0&&this.buddy.revive<=0?1.85:0
    this.p.y=Math.min(486,this.p.y);this.cue("fall")
  }
  rescue(dt:number){
    this.timer+=dt
    if(this.rescueT){
      this.fly(dt)
      if(Math.hypot(this.p.x-this.buddy.x,this.p.y-49-this.buddy.y)<66){
        const targets=this.area.tiles.filter(q=>q.visible&&q.form!=="gate"&&q.form!=="block"&&q.y>140&&q.y<=BASE+25)
        const near=targets.sort((a,b)=>Math.abs(a.x+a.w/2-this.p.x)-Math.abs(b.x+b.w/2-this.p.x))[0]
        if(!near){this.rescueT=0;return}
        this.p.hp=2;this.p.x=bound(this.p.x,near.x+18,near.x+near.w-18);this.p.y=near.y;this.p.inv=2;this.p.vy=0;this.p.vx=0
        this.phase="run";this.buddy.revive=14;this.cue("heart")
        this.burst(this.p.x,this.p.y-42,AQUA,20);this.word(this.p.x,this.p.y-90,"接住啦！");this.timer=0
        return
      }
    }
    if(this.timer>.68+this.rescueT){
      this.falls++;this.reset()
      this.burst(this.p.x,this.p.y-45,CREAM,14);this.cue("letter")
    }
  }


  tiles(dt:number){
    const p=this.p
    for(const q of this.area.tiles){
      const ox=q.x,oy=q.y
      q.shake=Math.max(0,q.shake-dt)
      if(q.crack>0){
        q.crack-=dt
        if(q.crack<=0){
          q.gone=1.32;this.burst(q.x+q.w*.5,q.y,GOLD,8)
          if(this.seen(q.x))this.cue("snap")
        }
      }else if(q.gone>0){
        q.gone-=dt
        if(q.gone<=0&&this.seen(q.x))this.burst(q.x+q.w*.5,q.y,AQUA,5)
      }
      q.visible=this.on(q.side)&&q.gone<=0
      if(q.form==="lift"){
        const u=.5-.5*Math.cos(2*Math.PI*(this.t/q.cycle+q.beat))
        q.x=q.originX+u*q.rideX;q.y=q.originY+u*q.rideY
      }
      if(q.form==="dish"){
        const h=Math.max(0,Math.sin(this.t*2.1+q.originX*.002))
        q.y=q.originY+(BASE+33-q.originY)*h*h*h
      }
      tileStory(this,q,dt)
      if(q===this.standing&&p.ground){
        if(q.visible){p.x+=q.x-ox+dt*q.speed;p.y+=q.y-oy}
        else{this.standing=undefined;p.ground=false;this.edge=.092}
      }
    }
  }
  jump(force=752,boost=false){
    const p=this.p
    p.vy=-force;p.ground=false;p.airtime=0;this.edge=0;this.buffered=0;this.standing=undefined
    p.squish=-.115
    if(boost){
      p.jumps=2
      this.blink(p.x,p.y+18,"饼干岁赞",.36,p.face<0)
      this.burst(p.x,p.y+4,GOLD,8)
      this.cue("flutter")
    }else{p.jumps=1;this.cue("jump")}
  }
  spring(q:Tile,force=901){
    const p=this.p
    q.shake=.36;p.vy=-force;p.airtime=0;p.ground=false;p.jumps=1;this.edge=0;this.buffered=0
    this.ceiling=.34;this.standing=undefined
    p.squish=-.17
    this.cue("spring");this.burst(p.x,q.y,GOLD,9)
  }
  move(dt:number){
    const p=this.p
    const horizontal=Number(!!(this.held&RIGHT))-Number(!!(this.held&LEFT))
    p.inv-=dt;p.stun-=dt;p.boost-=dt;p.fire-=dt;p.aim-=dt
    this.lastPipe-=dt;this.drop-=dt;this.ceiling-=dt;this.buffered-=dt;this.edge-=dt
    p.squish=seek(p.squish,0,dt)
    if(p.stun<=0){
      if((this.pressed&RESERVE)&&this.reserve&&p.power<2){this.reserve=0;this.grow()}
      if(this.pressed&(DOWN|UP)){
        const tube=this.pipe
        if(tube&&(this.underground||(this.pressed&DOWN))){this.travel(tube);return}
      }
      if((this.pressed&DOWN)&&!onAction(this)){
        if(this.standing&&!["floor","block","rail","gate","hold"].includes(this.standing.form)){
          p.vy=96;p.ground=false;this.standing=undefined;this.drop=.16;p.y+=3
        }else if(!p.ground)p.vy=Math.max(564,p.vy)
      }
      const speed=this.fast>0?426:this.back?353:329
      const ice=this.standing?.form==="ice"
      const grip=p.ground?(ice?637:2640):1930
      if(horizontal)p.face=horizontal
      p.vx=seek(p.vx,speed*horizontal,dt*(horizontal?grip:ice?289:p.ground?2630:1350))
      if(this.buffered>0&&this.drop<=0){
        if(p.ground||this.edge>0)this.jump()
        else if(p.jumps<2&&p.airtime>.068)this.jump(656,true)
      }
      if((this.held&FIRE)&&p.fire<=0&&p.power===2){
        p.fire=.253;p.aim=.14
        this.shots.push({x:p.x+p.face*25,y:p.y-43,vx:p.face*544,vy:-73,age:0,friend:false})
        this.cue("shoot");this.burst(p.x+p.face*31,p.y-49,RED,4)
      }
    }
    const oldX=p.x,from=p.y
    p.x=bound(p.x+p.vx*dt,19,this.area.width-19)
    for(const q of this.area.tiles){
      if(!q.visible||(q.form!=="gate"&&q.form!=="block"))continue
      if(p.y<=q.y+3||p.y-this.height>=q.y+q.h-2)continue
      if(p.x+16>q.x&&oldX+16<=q.x+.01){p.x=q.x-16;p.vx=0}
      if(p.x-16<q.x+q.w&&oldX-16>=q.x+q.w-.01){p.x=q.x+q.w+16;p.vx=0}
    }
    const heldJump=!!(this.held&JUMP)
    const rising=p.vy<0
    p.airtime+=dt
    if(rising&&!heldJump&&p.airtime>.075&&p.vy<-297&&p.stun<=0&&this.ceiling<=0)p.vy=-297
    const feather=!rising&&heldJump&&p.jumps===2&&p.vy>210&&p.airtime<.84
    p.vy=Math.min(feather?252:913,p.vy+(this.fast>0?1765:1782)*dt)
    p.y+=p.vy*dt
    if(p.vy<0){
      for(const q of this.area.tiles){
        if(q.visible&&q.form==="block"&&p.x>q.x-14&&p.x<q.x+q.w+14&&from-this.height>=q.y+q.h-.3&&p.y-this.height<=q.y+q.h){
          p.y=q.y+q.h+this.height;p.vy=72;q.shake=.35;this.cue("bonk")
          if(q.id==="spice"&&!this.story[11]){this.story[11]=1;this.grow();this.burst(q.x+q.w/2,q.y,RED,12,"pepper")}
          else {this.burst(q.x+q.w/2,q.y,GOLD,7)}
          this.script.bonk?.(this,q)
        }
      }
    }
    if(p.y<43){p.y=43;p.vy=Math.max(0,p.vy)}
    let hit:Tile|undefined
    if(p.vy>=0){
      for(const q of this.area.tiles){
        if(!q.visible||q.form==="gate"||q.y<from-(p.ground&&q.form==="floor"?28:4)||q.y>p.y+1.3)continue
        if(this.drop>0&&q.form!=="floor")continue
        if(p.x<=q.x-13||p.x>=q.x+q.w+13)continue
        if(!hit||q.y<hit.y)hit=q
      }
    }
    if(hit){
      const speed=p.vy,wasGround=p.ground&&this.standing===hit
      p.y=hit.y;p.vy=0;p.ground=true;p.jumps=0;p.airtime=0;this.standing=hit;this.edge=.095
      if(!wasGround){
        if(speed>337){p.squish=.096;this.burst(p.x,p.y-5,CREAM,4,"",.39)}
        if(hit.form==="break"&&hit.crack<=0)hit.crack=.82
        if(hit.form==="spring")this.spring(hit)
        onLand(this,hit)
      }
      p.run+=Math.abs(p.vx)*dt
    }else{
      if(p.ground){this.edge=.096;p.jumps=1}
      this.standing=undefined;p.ground=false
    }
    if(p.y>BASE+156)this.fail()
  }
  take(item:Item){
    if(item.taken)return
    if(item.kind==="story"){collectStory(this,item);return}
    item.taken=true
    const {x,y}=item
    switch(item.kind){
      case "coin":{
        this.chain=this.combo>0?this.chain+1:1;this.combo=1.22;this.bestChain=Math.max(this.chain,this.bestChain)
        this.coins++;this.score+=10
        this.burst(x,y,GOLD,5);this.cue("coin")
        if(this.chain%10===0){this.word(x,y-28,this.chain+" 连收",GOLD,1.15,"coin");this.score+=120;this.note([660,880,1108],.058)}
        if(this.coins%20===0){
          if(this.p.hp>=3)this.magnet=5
          else{this.p.hp++;this.cue("heart")}
        }
        break
      }
      case "power":this.grow();break
      case "heart":this.p.hp=3;this.burst(x,y,RED,9);this.cue("heart");break
      case "charge":this.fast=3.7;this.cue("zip");break
      case "mark":{
        this.fruit|=item.bit;this.score+=460
        this.cue("crown");this.burst(x,y,AQUA,19)
        if(this.level!==7&&!item.id.startsWith("glass")&&item.id!=="yellow")this.word(x+(this.back?83:-83),y-17,popcount(this.fruit)+" / 3",AQUA,.86,item.art,.88)
        this.punch(.046,3);this.stampTime=.55;arrive(this,item)
        break
      }
      case "letter":{
        this.hasLetter=true;this.score+=888;this.cue("letter");this.burst(x,y,GOLD,21)
        this.banner(this.level===1?"妈妈的四格糖盒 · 还剩三颗":this.script.cupboard?"藏信 · "+this.script.cupboard:"收到了藏在罐底的信",item.art,1.9)
        this.punch(.09,3);arrive(this,item)
        break
      }
    }
  }
  loot(dt:number){
    const p=this.p
    for(const q of this.area.items){
      if(q.taken||!this.on(q.side)||!storyActive(this,q))continue
      let dx=p.x-q.x,dy=p.y-this.height*.51-q.y
      const coin=q.kind==="coin",power=q.kind==="power",mark=q.kind==="mark"
      const reach=coin?(this.magnet>0?300:78):power?76:mark?58:48
      if((coin||power)&&dx*dx+dy*dy<reach*reach){
        q.x+=dx*Math.min(1,dt*(coin?14:10));q.y+=dy*Math.min(1,dt*(coin?14:10))
        dx=p.x-q.x;dy=p.y-this.height*.51-q.y
      }
      const wing=this.team&&this.buddy.hp>0&&(coin||mark||q.kind==="letter")&&Math.hypot(q.x-this.buddy.x,q.y-this.buddy.y)<46
      const touch=Math.abs(dx)<(q.kind==="story"?75:mark?43:coin?35:38)&&Math.abs(dy)<this.height*.5+(q.kind==="story"?75:mark?31:coin?22:27)
      if(wing||touch)this.take(q)
    }
  }
  defeat(m:Mob,stomp=false){
    if(m.off)return
    m.off=true;m.faint=.35;this.burst(m.x,m.y-30,GOLD,10);this.score+=95
    this.cue(stomp?"bonk":"star");this.punch(.035,2)
    if(stomp){this.p.vy=this.held&JUMP?-674:-446;this.p.airtime=0;this.p.jumps=1;this.ceiling=.15;this.p.ground=false;this.standing=undefined}
  }
  enemies(dt:number){
    const p=this.p
    for(const m of this.area.mobs){
      if(!this.on(m.side))continue
      if(m.off){m.faint-=dt;continue}
      m.t+=dt
      m.x+=m.dx*dt*(m.mode==="slide"?1.1+.65*Math.sin(m.t*3):1)
      if(m.x>m.to||m.x<m.from){m.dx=-m.dx;m.x=bound(m.x,m.from,m.to)}
      m.y=m.bottom
      if(m.mode==="hop")m.y-=Math.max(0,Math.cos(m.t*3.6))*71
      if(m.mode==="swoop")m.y-=Math.sin(m.t*2.6)*66
      if(m.mode==="jet")m.y+=123-237*Math.max(0,Math.sin(m.t*2.3))
      if(!this.seen(m.x)||m.y>BASE+66)continue
      if(Math.abs(p.x-m.x)<m.size*.34+16&&p.y>m.y-m.size+8&&p.y-this.height<m.y-5){
        if(p.vy>34&&p.y<m.y-m.size*.42)this.defeat(m,true)
        else this.damage(m.x)
      }
      if(this.team&&this.buddy.hp>0&&this.buddy.inv<=0&&Math.hypot(this.buddy.x-m.x,this.buddy.y-m.y+m.size/2)<m.size*.37+19){
        this.buddy.hp--;this.buddy.inv=2;this.buddy.stun=this.buddy.hp?.33:5;this.cue("hit");this.burst(this.buddy.x,this.buddy.y,RED)
      }
    }
    for(const s of this.shots){
      s.age+=dt;s.x+=s.vx*dt;const y=s.y;s.vy+=1130*dt;s.y+=s.vy*dt
      for(const q of this.area.tiles){
        if(!q.visible||s.x<q.x||s.x>q.x+q.w)continue
        if(q.form==="gate"){s.age=2;break}
        if(s.vy>0&&y<q.y&&s.y>=q.y){s.y=q.y-3;s.vy=-283}
      }
      for(const m of this.area.mobs){
        if(m.off||!this.on(m.side)||s.age>=2)continue
        if(Math.hypot(m.x-s.x,m.y-m.size*.5-s.y)<m.size*.5+13){this.defeat(m);s.age=2}
      }
    }
    this.shots=this.shots.filter(s=>s.age<1.82&&s.y<581)
  }
  fly(dt:number){
    const b=this.buddy
    b.inv-=dt;b.cool-=dt;b.stun-=dt;b.beam-=dt;b.revive-=dt
    if(b.hp<=0){
      if(b.stun<0||Math.hypot(b.x-this.p.x,b.y-this.p.y+43)<61){
        b.hp=b.stun<0?1:3;b.inv=1.7;b.x=this.p.x+49;b.y=this.p.y-75
        this.cue("heart");this.burst(b.x,b.y,AQUA)
      }else return
    }
    const dir=Number(!!(this.wing&RIGHT))-Number(!!(this.wing&LEFT))
    if(dir)b.face=dir
    b.vx=seek(b.vx,dir*407,2750*dt)
    b.vy=seek(b.vy,this.wing&JUMP?-340:this.wing&FIRE?357:148,2230*dt)
    b.x=bound(b.x+b.vx*dt,this.cam+21,Math.min(this.cam+this.width-21,this.area.width-21))
    b.y=bound(b.y+b.vy*dt,74,BASE-27)
    if(b.cool<=0&&this.phase==="run"){
      const m=this.area.mobs.find(o=>this.on(o.side)&&!o.off&&Math.abs(o.x-b.x)<217&&Math.abs(o.y-o.size*.5-b.y)<60)
      if(m){b.cool=1.05;b.beam=.15;b.targetX=m.x;b.targetY=m.y-m.size*.5;this.defeat(m)}
    }
  }


  checkpoint(){
    const p=this.p
    for(const mail of this.area.mail){
      if(mail.number<=this.cp||!this.on(mail.side))continue
      if(p.y<=mail.y+12&&(this.back?p.x<=mail.x+18:p.x>=mail.x-9))this.saveHere(mail.number,mail.hint)
    }
  }
  flag(){
    const p=this.p,goal=this.target
    if(!canFinish(this)||this.phase!=="run")return
    const sign=this.route.back?-1:1
    if((p.x-goal.x)*sign<-23||p.y>goal.y+20)return
    this.phase="post";this.timer=0
    this.flagY=bound(p.y,goal.y-263,goal.y-24)
    this.flagGrade=p.y<=goal.y-208?3:p.y<=goal.y-102?2:1
    this.score+=[0,200,800,2000][this.flagGrade]
    p.x=goal.x-sign*16;p.y=this.flagY;p.vx=0;p.vy=0;p.face=sign;p.ground=false;p.inv=0
    this.talk=null;this.toastTime=0
    if(this.script.finale){
       this.cue("doorbell")
       this.burst(goal.x,p.y-50,GOLD,14)
       return
    }
    this.cue("posted");this.punch(.065,5)
    this.burst(goal.x,p.y-50,GOLD,30,"",1.5)
    this.word(goal.x-sign*164,goal.y-257,["","摸到啦！","漂亮！","旗尖全中！"][this.flagGrade],GOLD,1.22,"pennant",1.35)
  }
  curtain(dt:number){
    this.timer+=dt
    if(this.script.finale){this.script.finale(this,dt);return}
    const p=this.p,goal=this.target
    const sign=this.route.back?-1:1
    if(this.phase==="post"){
      if(this.timer>.25)p.y=Math.min(goal.y,p.y+452*dt)
      if(p.y>=goal.y){this.phase="celebrate";this.timer=0;p.ground=true;p.squish=.12;this.cue("win");this.burst(p.x,p.y,CREAM,13)}
    }else{
      const step=this.timer*dt
      if(this.timer<.86){p.vx=sign*156;p.x+=p.vx*dt;p.run+=Math.abs(p.vx)*dt}else p.vx=0
      for(let i=0;i<5;i++){
        const at=i*.25+.06
        if(this.timer-dt<at&&this.timer>=at){
          const x=goal.x+sign*(i%2?81:-102)
          this.burst(x,goal.y-197-77*Math.sin(i),[RED,GOLD,AQUA][i%3],23,i%2?"coin":"",1.57)
          this.cue("firework"+i)
        }
      }
      if(this.timer>1.83||(step>.001&&this.pressed&JUMP))this.finish()
    }
  }
  finish(){
    if(this.phase==="finish")return
    this.phase="finish";this.timer=0
    const i=this.level,s=this.journal
    s.best[i]|=this.fruit
    s.finished[i]=true;s.open=Math.max(s.open,Math.min(i+1,episodes.length-1))
    s.flags[i]=Math.max(s.flags[i],this.flagGrade);s.postcards[i]||=this.hasLetter
    s.records[i]=Math.max(s.records[i],this.score);s.treasure[i]=Math.max(s.treasure[i],this.coins)
    s.awards[i]=Math.max(s.awards[i],this.bonus)
    this.filePhoto()
    if(!this.resumed){
     const ms=Math.round(this.elapsed*1000)
     this.excellent=!s.fastest[i]||ms<s.fastest[i];s.fastest[i]=this.excellent?ms:s.fastest[i]
     s.clean[i]||=this.falls===0
    }
    s.won||=i===episodes.length-1
    nextPage(s,Math.min(episodes.length-1,i+1))
    this.audio.save()
  }
  filePhoto(){
    // Keep the latest take of each different performance. A costume change
    // also earns a new print. There is no image data or device input in a save.
    const book=this.journal,i=this.level
    const print=[book.skin,this.fruit,this.bonus,this.coins,this.flagGrade,this.score,Number(this.hasLetter),this.falls,Math.round(this.elapsed*1000),...this.story]
    const key=(row:number[])=>{
      const bit=(k:number)=>row[k+9]
      const variation=i===2?row[1]:i===8?bit(2):i===17?bit(0):i===19||i===20?bit(1):i===24?bit(1)*25+bit(2)*5+bit(3):i===28?bit(1):Math.min(row[2],8)
      return row[0]+"-"+variation
    }
    book.photos[i]=[print,...book.photos[i].filter(older=>key(older)!==key(print))].slice(0,4)
  }
  camera(dt:number,snap=false){
    const dir=this.back?-1:1,p=this.p
    const target=dir*.157*this.width
    const rise=bound(103+this.height-Math.min(p.y,p.y+p.vy*.078),0,77)
    this.panY=snap?rise:this.panY+(rise-this.panY)*Math.min(1,dt*(rise>this.panY?10:5))
    this.slide=snap?target:seek(this.slide,target,this.width*dt*.79)
    let focus=p.x-this.width/2+this.slide
    if(!this.underground&&this.level===1&&!this.back&&!this.story[2]){
       // Stage both ends of the handle puzzle together, even at portrait width.
       const latch=1586-this.width/2
       if(p.x<1586)focus=Math.min(focus,latch)
       else focus=latch+Math.max(0,p.x-1792)*.57
    }
    if(!this.underground&&this.level===3&&this.story[0]<3&&p.x>3952){
       const center=bound(p.x,4659,4954)
       focus=Math.min(focus,center-this.width/2)
    }
    if(!this.underground&&this.script.focus)focus=this.script.focus(this,focus)
    const left=bound(focus,0,Math.max(0,this.area.width-this.width))
    this.cam=snap?left:this.cam+(left-this.cam)*Math.min(1,dt*8.2)
    this.cam=bound(this.cam,Math.max(0,p.x-this.width+78),Math.max(0,Math.min(this.area.width-this.width,p.x-78)))
  }
  hint(){
    this.talk=null
    if(this.phase!=="run")return
    let closest=1e6
    for(const q of this.area.words){
      if(!this.on(q.side)||!stageWord(this,q.id))continue
      const dist=Math.abs(q.x-this.p.x)
      if(dist<q.range&&dist<closest){
        closest=dist;this.prompt(q.line,q.who,q.x,q.y)
      }
    }
  }
  effects(dt:number){
    this.shake=Math.max(0,this.shake-45*dt);this.white=Math.max(0,this.white-3.6*dt)
    this.stampTime-=dt;this.toastTime-=dt;this.hand-=dt;this.turn-=dt;this.fast-=dt;this.capTime-=dt
    for(const q of this.sparks){
      q.age+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.gravity*dt
    }
    for(const w of this.words){w.age+=dt;w.y-=dt*40}
    for(const f of this.flares){f.life-=dt;f.y+=dt*54}
    if(this.sparks.length)this.sparks=this.sparks.filter(v=>v.age<v.duration)
    if(this.words.length)this.words=this.words.filter(v=>v.age<v.duration)
    if(this.flares.length)this.flares=this.flares.filter(v=>v.life>0)
  }
  tick(dt:number,keys:number,wing=0){
    const input=keys&~this.before
    this.held=keys;this.before=keys;this.wing=wing;this.pressed|=input
    if(input&JUMP)this.buffered=.126
    if(this.freeze>0){this.freeze-=dt;return}
    this.t+=dt;this.effects(dt)
    if(this.phase==="run"){
      this.elapsed+=dt;this.combo-=dt;this.magnet-=dt
      this.hint()
      this.tiles(dt)
      if(!this.script.move?.(this,dt))this.move(dt)
      if(this.phase==="run"){
        if(this.team)this.fly(dt)
        if(!this.underground||this.script.advance)tickStory(this,dt)
        if(this.phase==="run"){
          this.enemies(dt)
          if(this.phase==="run"){
            this.loot(dt)
            if(this.phase==="run"&&!this.underground){this.checkpoint();this.flag()}
          }
        }
      }
    }else if(this.phase==="pipe")this.travelFrame(dt)
    else if(this.phase==="pickup")tickStory(this,dt)
    else if(this.phase==="revive")this.rescue(dt)
    else if(this.phase!=="finish")this.curtain(dt)
    this.camera(dt);this.pressed=0
  }
}
