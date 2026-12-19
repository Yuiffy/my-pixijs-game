import type { Run } from "./engine"
import { BASE, seek, bound, type Item, type Tile, ease } from "./world"

const amber="#ffda62"
export function want(g:Run){
 const s=g.story
 if(g.script.task)return g.script.task(g)
 switch(g.level){
   case 0:return g.p.power<1&&g.cp===0?"追！中间那块跑啦":g.cp<1?"再吃一口就能喷火":"陪王子跑回饼干盒"
   case 1:
     if(g.back)return "抱紧 50 颗  ←  回桌上"
     if(!s[0])return "①  跳上黑袋的结"
     if(!s[2])return !s[1]?"②  压下右边提手":"←  回跳拉开左提手"
     return "③  去拿透明袋里的糖"
   case 2:return g.fruit===7?"三杯都在，快进衣柜！":"接住杯子，送进衣柜"
   case 3:return s[0]===3?"端上来，一起吃！":g.p.x>4200?"踩住筷尖  "+s[0]+" / 3":"追上最后一片肥牛"
 }
 return g.episode.prompt
}
export function stageWord(g:Run,id:string){
 if(!id)return true
 if(id==="spice")return !g.story[11]&&g.p.power<2
 if(id==="first")return g.level===0?g.elapsed<6&&g.p.x<627:!g.story[0]
 if(id==="tilt")return !g.story[1]&&!g.story[2]
 if(id==="shift")return g.story[1]&&!g.story[2]
 if(id==="pot")return !g.story[0]
 return true
}
export function storyActive(g:Run,q:Item){
 if(g.script.shows)return g.script.shows(g,q)
 if(g.underground)return true
 if(g.level===1&&!g.back&&((q.x>552&&!g.story[0])||(q.x>1860&&!g.story[2])))return false
 if(q.id==="yellow")return !!g.story[1]
 if(q.id.startsWith("glass"))return q.fly>0
 return true
}
export function tileStory(g:Run,q:Tile,dt:number){
 if(g.script.tile)g.script.tile(g,q,dt)
 const s=g.story
 if(g.level===1){
    if(q.id==="black"&&s[0])q.visible=false
    if(q.id==="yellow"&&s[2])q.visible=false
    if(q.id==="left")q.y=seek(q.y,s[1]?222:352,dt*330)
    if(q.id==="right")q.y=seek(q.y,s[1]?353:294,dt*237)
 }
 if(g.level===3&&q.id==="pot"&&s[0]===3)q.visible=false
}
export function onLand(g:Run,q:Tile){
 g.script.land?.(g,q)
 if(g.underground)return
 const p=g.p,s=g.story
 if(g.level===1){
   if(q.id==="knot"&&!s[0]){
     s[0]=1;g.cue("zip");g.word(p.x,p.y-89,"啪！",amber,1,"bag-black",1.6);g.burst(p.x,p.y-21,"#61e0fa",18)
     g.punch(.07,4);g.audio.say("bag")
   }
   if(q.id==="right"&&!s[1]){
     s[1]=1;g.cue("snap");g.burst(p.x,p.y-3,amber)
     g.word(q.x+q.w/2+106,q.y-71,"翘起来啦！");g.punch(.045,5)
   }
   if(q.id==="left"&&s[1]&&!s[2])unlace(g)
 }
}
function unlace(g:Run){
 g.story[2]=1;g.cue("zip")
 g.burst(1440,191,amber,24);g.word(1601,170,"开啦！",amber,1.2,"bag-yellow",1.25)
 g.punch(.066,4);g.fast=1.66
}
export function arrive(g:Run,item:Item){
 if(item.id==="yellow"&&!g.story[2])unlace(g)
 if(item.id.startsWith("glass")){
    g.cue("cat");g.burst(item.x,item.y,"#97eeff",14);const caught=item.fly<[1.46,1.27,1.61][Number(item.id.slice(5))];if(caught){g.bonus++;g.score+=150};g.word(item.x-103,254,caught?"接住啦！":"捡回来啦",amber,.9,item.art,.88)
 }
}
export function onAction(g:Run){return g.script.action?.(g)??false}
export function collectStory(g:Run,item:Item){
 if(g.script.take){g.script.take(g,item);return}
 if(item.id!=="fifty")return
 item.taken=true
 g.phase="pickup";g.timer=0;g.local[4]=0
 g.p.vx=0;g.p.vy=0;g.p.face=-1;g.p.ground=true;g.p.y=BASE;g.p.x=3580
 g.cue("sugar");g.punch(.064,4);g.burst(item.x,item.y,amber,29)
 g.talk=null;g.toastTime=0;g.standing=undefined;g.shots=[]
}
export function onReset(g:Run,_first:boolean){
 g.topic=""
 g.script.boot?.(g,_first)
 if(g.level===0)g.local[0]=g.p.x+512
 if(g.level===1){
   for(const i of g.route.road.items){
     if(i.id==="fifty")i.taken=g.back
   }
   if(g.back)g.returnTime=0
   if(g.cp>=1)g.story[0]=1
   if(g.cp>=2){g.story[1]=1;g.story[2]=1}
 }
 if(g.level===3)g.local[0]=g.p.x+388
}
export function canFinish(g:Run){
 if(g.script.goal)return g.script.goal(g)
 if(g.route.back&&!g.back)return false
 return g.level!==3||g.story[0]===3
}
export function tickStory(g:Run,dt:number){
 if(g.script.advance){g.script.advance(g,dt);return}
 const p=g.p,v=g.local,s=g.story
 if(g.level===0){
    v[0]=Math.max(v[0],Math.min(5022,p.x+244))
    if(p.x>810&&p.x<1138&&p.y>BASE-54&&g.elapsed>5)g.prompt("长按跳得更远。","饼干岁",994,263)
    if(p.x>2360&&p.x<2925&&p.jumps===2&&v[2]===0){v[2]=1;g.audio.say("buddy")}
 }
 if(g.level===1){
   if(g.phase==="pickup"){
     g.timer+=dt
     const count=Math.floor(50*ease((g.timer-.09)/.945))
     if(count!==v[4]){
       if(Math.floor(count/5)>Math.floor(v[4]/5))g.note([452*Math.pow(2,count/45)],.045)
       v[4]=count
       if(count===50){g.cue("crown");g.burst(3680,258,amber,28,"nougat",1.45)}
     }
     if(g.timer>1.49){
       g.phase="run";g.timer=0;g.back=true;g.turn=2.03;g.fast=1.8;g.p.inv=1.74
       s[3]=50;g.score+=1000;g.returnTime=0;g.saveHere(3,"",true);g.buffered=0
       g.cue("zip");g.banner("五十颗！抱紧，往左跑！","sweet-bag",1.87)
       g.tiles(0);g.p.face=-1;g.p.jumps=0
     }
     return
   }
   if(!g.back){
     if(!s[0]&&p.x>590&&p.y>350)g.prompt("← 跳回去，踩黑袋结！","饼干岁惊",518,190)
     else if(s[0]&&p.x<800&&p.x>276&&!g.words.length)g.prompt("里面还有一层！","饼干岁惊",648,165)
     else if(s[1]&&!s[2]&&p.x>1856)g.prompt("左边升高啦！跳回去。","饼干岁",1774,185)
     else if(!s[1]&&p.x>1840)g.prompt("← 先跳上右边提手","饼干岁",1724,156)
     if(p.x>3310&&p.x<3790)g.prompt("在这儿！整整一包！","小红帽7",3640,169)
   }else{
     g.returnTime+=dt
     if(g.returnTime>2&&p.x>3240)g.prompt("← 往回跑！","饼干岁赞",3345,237)
     if(p.x<1190&&v[7]===0){v[7]=1;g.cue("peanut")}
     if(p.x<555&&g.elapsed-g.checkpointTime<9)g.bonus=1
   }
 }
 if(g.level===2){
   const marks=g.area.items.filter(o=>o.kind==="mark")
   marks.forEach((q,i)=>{
     if(q.taken||q.ox-p.x>414)return
     q.fly+=dt
     const delay=[.72,.56,.63][i],u=q.fly-delay
     if(u<0){
       g.prompt("嘉嘉，爪下留杯！","小红帽6",q.ox,Math.max(110,q.oy-69))
       const held=i===0?279:i===1?214:284
       q.y=held-25+(q.oy-held+25)*ease(q.fly/delay)
       q.x=q.ox+(i===1?82:-77)*(1-ease(q.fly/delay))+Math.sin(q.fly*33)*3
       if(q.fly<dt*1.1){g.cue("cat");if(i===0)g.audio.say("cat")}
     }else{
       const target=q.ox+[57,-94,100][i],h=[212,249,198][i]
       const ground=BASE-43
       q.x=q.ox+(target-q.ox)*ease(u/.74)
       q.y=bound(q.oy+436*u*u,q.oy,ground)
       const bounce=u-Math.sqrt((ground-q.oy)/436)
       if(bounce>0){
         if(bounce<dt&&i===2){g.cue("spring");g.burst(q.x,ground,amber,10)}
         q.y=ground-Math.max(0,Math.sin(bounce*3.94))*h*(i===2?.77:.21)*Math.max(0,1-bounce/2.11)
       }
     }
   })
   g.topic=p.x>4634?"藏进衣柜，关门！":""
 }
 if(g.level===3){
   v[0]=Math.max(v[0],Math.min(4318,p.x+312))
   if(p.x>4100&&s[0]<3){
    v[1]+=dt
    const on=chop(g)
    if(v[5]>0)v[5]-=dt
    const before=p.y-p.vy*dt
    if(v[5]<=0&&Math.abs(p.x-on.x)<75&&p.y>=on.y-21&&before<on.y+33&&p.vy>=0){
      g.burst(on.x,on.y,amber,20);g.cue(s[0]===2?"crown":"snap");g.punch(.09,6)
      s[0]++;v[5]=.47;g.score+=300;g.bonus=s[0]
      p.vy=-685;p.ground=false;p.jumps=1;g.ceiling=.19;g.standing=undefined
      if(s[0]===3){v[6]=g.t;g.banner("最后一片夹到了！","beef",1.7);g.note([659,784,987,1318]);g.audio.say("hot")}
      else g.word(on.x,on.y-81,s[0]+" / 3",amber,.8,"beef")
    }
    if(p.x>5081&&v[5]<=0)g.prompt("← 跳踩发光的筷尖","饼干岁",4946,167)
    if(v[1]>9&&s[0]===0&&p.x>4550)g.prompt("踩筷尖上那圈光！","饼干岁",on.x,on.y-101)
   }
 }
}
export function chop(g:Run){
 const k=g.story[0],t=g.local[1]
 return {x:[4565,4939,4776,4765][k]+Math.sin(t*1.28)*31,y:[307,284,194,162][k]+Math.sin(t*2.2)*9}
}
