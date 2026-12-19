import type { Run } from "./engine"
import { suits } from "./story"
import { Paper,GOLD,CREAM,RED,AQUA,INK,has,ratio } from "./paper"
import { BASE,bound,ease,type Tile,type Prop } from "./world"
import { chop } from "./playbook"
export function background(d:Paper,g:Run,offset:number){
 const {W,H}=d,area=g.area,level=g.level
 const progress=bound(g.cam/Math.max(1,area.width-W),0,1)
 const room=g.underground
 const scene=(id:string,pos=progress,bias=.5)=>{
   if(!has(id))return
   d.cover(id,0,0,W,H,pos,bias,1.12)
 }
 d.fill(0,0,W,H,g.episode.dark)
 if(level===1&&!room){
   const x=g.p.x
   const blend=(art:string,f:number,c:number)=>{
      if(f>=1){scene(art,c);return}
      if(f<=0)return
      const edge=W+46-(W+92)*f,ctx=d.c
      ctx.save()
      const path=new Path2D()
      path.moveTo(edge-37,0)
      for(let y=0;y<H+20;y+=20)path.lineTo(edge-32+60*(y/H)+Math.cos(y*.027)*6,y)
      path.lineTo(W+45,H+28);path.lineTo(W+45,-12);path.closePath()
      ctx.clip(path)
      scene(art,c)
      ctx.restore()
      ctx.lineWidth=11;ctx.strokeStyle=INK;ctx.stroke(path);ctx.lineWidth=6;ctx.strokeStyle=CREAM;ctx.stroke(path)
   }
   const first=ease((x-537)/254), mango=ease((x-1100)/268),aqua=ease((x-1910)/310)
   scene("pantry-room",.28)
   if(first>0&&mango<1)blend("bag-0",first,bound(x/1300,0,1))
   if(mango>0&&aqua<1)blend("bag-1",mango,bound((x-1154)/1150,0,1))
   if(aqua>0)blend("bag-2",aqua,bound((x-2088)/1606,0,1))
 }else scene(area.backdrop)
 g.script.backdrop?.(d,g)
 const tint=g.level===1?"#fff4c4":"#fff8e8"
 d.fill(0,0,W,H,tint+(room?"45":g.level===1?"43":"4a"))
 d.fill(0,0,W,H,d.grad(0,H,"#27152a4a","#2b1b2b05"))
    d.fill(0,0,W,H,d.grad(H*.6,H*.4,"#34122f00","#3b19344a"))
 // Paper dust moving at a different focal plane than the illustrated backplates.
 if(g.journal.motion){
   for(let i=0;i<31;i++){
     const x=(i*391+Math.sin(i+g.t*.55)*21-g.cam*(.09+i%3*.076)+236*(W+100))%(W+100)-50
     const y=((i*241-g.t*(6+i%6)+731*H)%H)
     if(y>BASE+offset)continue
     d.star(x,y,i%4+1.4,"#fff6d389",Math.sin(i+g.t)*.5)
   }
 }
 if(!room&&g.level===3){
   for(let i=0;i<10;i++){
     const x=((200+i*161+W*23-g.cam*.28)%(W+110))-50
     const y=offset+BASE+23-((g.t*40+i*31)%109)
     d.ellipse(x,y,4+i%7,4+i%7,"#ffae3aab","#fff6cda6",1)
   }
 }
}
export function indicator(d:Paper,x:number,y:number,rotation=0,color=GOLD,r=1){
 const c=d.c;c.save();c.translate(x,y);c.rotate(rotation);c.scale(r,r)
 d.line([-15,-6,-4,-6,-4,-18,4,-18,4,-6,15,-6,0,9],INK,3.3,color,true)
 d.line([-8,-4,-2,-4,-2,-13],CREAM,1.7)
 c.restore()
}
export function halo(d:Paper,x:number,y:number,r:number,color=GOLD){
 const f=d.c.createRadialGradient(x,y,r*.1,x,y,r)
 f.addColorStop(0,color+"df");f.addColorStop(.45,color+"7b");f.addColorStop(1,color+"00")
 d.fill(x-r,y-r,r*2,r*2,f)
}
export function material(d:Paper,g:Run,q:Tile){
 const {x,w,form}=q
 const y=q.y+(q.crack>0?Math.sin(q.crack*91)*2.1:0)+(q.shake>0?Math.sin(q.shake*30)*q.shake*12:0)
 if(!q.visible){
   if(q.gone>0&&g.on(q.side)){
     d.c.setLineDash([8,7]);d.box(x,y,w,27,"#30234530",10,CREAM,2);d.c.setLineDash([])
     d.box(x+5,y+9,(w-10)*(1-q.gone/1.32),8,AQUA,4,INK,1)
   }
   return
 }
 if(g.script.surface?.(d,g,q))return
 if(form==="floor"){
   const e=g.episode
   const colors:Record<string,string[]>={
     "tin-edge":["#bf2731","#721b35"],plastic:["#404577","#161737"],handle:["#ffb820","#a33d2a"],
     wrapper:["#5ad9cc","#237580"],counter:["#48b99b","#176373"],shelf:["#b86839","#642533"],brass:["#cd3824","#762535"],
     wafer:["#e3933d","#9e4729"],towel:["#e88589","#992954"],stage:["#743877","#221c48"]
   }
   const [top,bottom]=colors[q.surface]||[e.main,e.dark]
   d.fill(x+3,y+24,w-6,560,d.grad(y+14,133,top,bottom))
   d.fill(x+3,y+45,w-6,33,"#371a3039")
   d.line([x+3,y+28,x+3,y+561],"#311426",5)
   d.line([x+w-3,y+28,x+w-3,y+561],"#321627",5)
   const cut=Math.max(1,Math.round(w/315)),sw=w/cut
   for(let j=0;j<cut;j++){
     const xx=x+j*sw
     if(!g.seen(xx,sw+40))continue
     d.art(q.surface,xx-.4,y-1,sw+.8,Math.min(63,Math.max(39,sw*.18)))
     d.line([xx+12,y+74,xx+sw-12,y+74],"#ffda8642",2.4)
     for(let j=0;j<6;j++){
       d.star(xx+(j+.5)*sw/6,y+92,4+j%2*2,"#f7e4993d")
     }
   }
   return
 }
 if(form==="gate"){
    if(g.level===4||g.level===5||g.level===7){
      const cx=x+w/2
      const color=g.level===7?"#3d9ba7":g.level===4?"#c43555":"#eaa64c"
      d.box(cx-19,-190,38,BASE+190,color,5,INK,3)
      for(let i=0;i<5;i++)d.line([cx-14+i*7,-154,cx-10+i*7,BASE-6],i%2?"#43264360":"#fff4bb5e",4)
      d.line([cx-18,259,cx+17,251],INK,18)
      d.line([cx-18,257,cx+17,249],GOLD,11)
      d.icon(g.level===7?"猫爪印":g.level===4?"bow":q.id==="machine"?"zip-aqua":"bow",cx,249,75,false,Math.sin(g.t*8)*.09)
      return
    }
    const color=q.id==="yellow"?GOLD:q.id==="black"?"#344678":g.episode.main
    const end=y+q.h
    const bar=q.w*.62
    d.box(x+(q.w-bar)/2,y-240,bar,q.h+240,color,6,INK,3)
    for(let b=y-105;b<end;b+=21){
      d.box(x+1,b,q.w*.52,8,CREAM,3,INK,2);d.box(x+q.w*.46,b+10,q.w*.52,8,CREAM,3,INK,2)
    }
    if(q.id==="black"||q.id==="yellow")d.pin(q.id==="black"?"zip-red":"zip-aqua",x+q.w/2,213,93,false,.08*Math.sin(g.t*4))
    else d.circleArt(q.id==="pot"?"beef":eIcon(g),x+q.w/2,214+Math.sin(g.t*3)*4,32,CREAM)
    return
 }
 if(form==="block"){
    d.badge(x,y,w,q.h-5,g.story[11]?"#b79178":GOLD,INK,5,13,3)
    d.box(x+6,y+6,w-12,q.h-17,"",9,g.story[11]?"#674953":"#ffe99f",2)
    if(!g.story[11])d.pin("pepper",x+w/2,y+31,45,false,Math.sin(g.t*3)*.11)
    else d.label("✓",x+w/2,y+32,27,CREAM)
    return
 }
 const height=Math.min(q.h,w*.27)
 if(form==="lift"){
   d.c.save();d.c.setLineDash([3,10])
   d.line([q.originX+w/2,q.originY+14,q.originX+w/2+q.rideX,q.originY+14+q.rideY],"#fffdf3c9",3)
   d.c.restore()
 }
 if(form==="spring"&&q.id!=="knot"){
   for(const sx of [x+w*.25,x+w*.75]){
     const l=8+Math.sin(g.t*5)*2
     d.line([sx-8,y+18,sx+7,y+25+l,sx-7,y+30+l,sx+7,y+36+l],INK,5)
     d.line([sx-8,y+18,sx+7,y+25+l,sx-7,y+30+l,sx+7,y+36+l],GOLD,2.2)
   }
 }
 if(form==="spring"&&q.id==="knot"&&!g.story[0]){
    d.ellipse(x+w/2,y+2,w*.35,9,"#ffe64775",GOLD,2.5)
 }else{
    d.art(q.surface,x,y-1,w,height+1)
    if(form==="break"){
      for(let j=1;j<4;j++){
        const pos=x+j*w/4
        d.line([pos-5,y+2,pos+3,y+11,pos-6,y+19,pos+3,y+height],INK,3.2)
      }
      if(q.crack>0)d.box(x+2,y-6,(w-4)*q.crack/.82,5,RED,2,CREAM,1)
    }
 }
 if(form==="spring"&&q.id!=="knot"){
   const pos=x+w/2
   d.line([pos-17,y+18,pos,y+7,pos+17,y+18],INK,7);d.line([pos-17,y+18,pos,y+7,pos+17,y+18],CREAM,3.5)
 }
}
function eIcon(g:Run){return g.episode.item}
export function scenery(d:Paper,g:Run,prop:Prop){
 if(!g.on(prop.side))return
 if(g.script.prop?.(d,g,prop))return
 let {x,y,size,art,flip}=prop
 const {id}=prop
 const bob=Math.sin(g.t*4+x)*.018
 let a=bob
 const p=g.p
 if(id==="prince"||id==="meat"){
   if(g.underground||g.local[0]>=(id==="prince"?5020:4317))return
   x=g.local[0];y=Math.min(BASE,p.y+72)-Math.abs(Math.sin(g.t*10))*16
   a=Math.sin(g.t*9)*.092
 }
 if(!g.seen(x,size+100))return
 if(id==="prince"){
   if(p.x<490)y-=Math.min(60,Math.max(0,470-p.x)*.25)
   art=g.elapsed<.58?"饼干岁惊":"饼干岁跑"
 }
 if(g.level===2&&art==="cat-cup"&&g.elapsed<.57)a-=.226*Math.cos(g.elapsed*14)*(1-ease(g.elapsed/.57))
 if(id==="meat")y-=96
 if(id==="serving")return
 if(id==="return-tin"&&(g.phase==="finish"||g.phase==="celebrate"&&g.timer>1))art="tin-full"
 if((id==="home"||id==="closet-cat")&&(g.phase==="celebrate"||g.phase==="finish"))return
 if(id==="home"&&g.p.x>5301){x=Math.min(g.target.x-208,g.p.x-76);art="饼干岁跑";y-=11*Math.abs(Math.sin(g.t*11))}
 if(id==="dinner-tray"&&!g.story[0])return
 if(id==="knot"){
   if(g.story[0]){size=78;art="bag-black";a=-.26}
   else{
     indicator(d,x,212+7*Math.sin(g.t*6),0,GOLD,1.1)
   }
 }
 if(id==="bag"){
    if(g.story[2])size=110
    else size=135
    y+=20
 }
 if(id.startsWith("cat")){
   const qi=g.area.items.find(q=>q.id==="glass"+id.slice(3))
   if(qi){
      if(qi.taken)art=id==="cat2"?"嘉嘉吐舌":"嘉嘉眯眼"
      else if(qi.fly>.24)art=qi.fly<1.25?"嘉嘉探爪":"嘉嘉扑"
      else art="嘉嘉"
      flip=qi.ox<x
      if(g.level===2&&id==="cat0"&&g.elapsed<.69){flip=true;art="嘉嘉抬头"}
      if(qi.fly>0&&qi.fly<1.1&&!qi.taken){
        const dx=qi.ox-x
        const step=ease((qi.fly-.14)/.5)*(1-ease((qi.fly-.66)/.39))
        x+=Math.sign(dx)*(Math.abs(dx)-size*.4)*step
        y-=Math.max(0,y-qi.oy-29)*step
        a+=Math.sign(dx)*.14*step
      }
      if(!qi.taken&&qi.fly>0&&qi.fly<.76){
        d.label("!",x+38,y-size,41,RED,"center",CREAM,6)
      }
   }
 }
 if(id==="closet"&&(g.phase==="finish"||g.phase==="celebrate"&&g.timer>.88))art="wardrobe-shut"
 if(id==="stove"&&g.story[0]===3){const elapsed=g.t-g.local[6];if(elapsed<1.35)d.icon("beef-strip",x,y-size-54+Math.min(elapsed*48,48),85,false,.14*elapsed)}
 if(id==="box"&&p.x<420)d.star(x+6,y-size*.35,8+4*Math.sin(g.t*4),GOLD)
 d.ellipse(x,y-2,size*.32,5,"#240d264b")
 d.feet(art,x,y,size,flip,a,1-bob*.55,1+bob)
 if(prop.caption)d.label(prop.caption,x,y-size-17,16,INK,"center",CREAM,4)
}
export function storyUnder(d:Paper,g:Run){
 g.script.under?.(d,g)
 if(g.underground)return
 const s=g.story,t=g.t
 if(g.level===1&&!g.back&&g.seen(1682,568)){
   const left=g.area.tiles.find(q=>q.id==="left")!,right=g.area.tiles.find(q=>q.id==="right")!
   const a=left.x+left.w/2,b=right.x+right.w/2
   const path=[a,left.y+9,a,110,1595,110,b,110,b,right.y+7]
   d.line(path,INK,12);d.line(path,GOLD,7);d.line(path,"#fff3ac",2)
   for(const xx of [a,b]){d.icon("pulley",xx,110,54)}
   if(!s[2]){
     const x=s[1]?a:b,y=s[1]?left.y:right.y
     indicator(d,x,y-69+5*Math.sin(t*7),0,RED)
     if(s[1])indicator(d,1593,213+5*Math.sin(t*5),Math.PI/2,AQUA,1.27)
   }
 }
 if(g.level===1&&g.back&&g.phase==="run"){
   for(let i=0;i<4;i++){
     const x=1084*i+474
     if(!g.seen(x))continue
     for(let j=0;j<3;j++)d.fade(.45+.25*Math.sin(t*6-j),()=>indicator(d,x-j*38,120+9*Math.sin(t*3+i),Math.PI/2,CREAM))
   }
 }
 if(g.level===3&&g.seen(4812,652)&&s[0]<3&&g.phase==="run"){
   const o=chop(g)
   d.fade(.75,()=>d.line([o.x,89,o.x,o.y],"#ffe291",3))
   halo(d,o.x,o.y,67)
   d.icon("chopsticks",o.x+27,o.y-61,159,false,.036*Math.sin(t*6))
   d.ellipse(o.x,o.y+5,53,9,"#ffb920af",CREAM,3)
   indicator(d,o.x-13,o.y-55+Math.sin(t*7)*5)
 }
}
export function overlaySpecial(d:Paper,g:Run){
 if(g.level!==1||g.phase!=="pickup")return
 const {W,H}=d
 const count=g.local[4], u=ease(g.timer/.18)*ease((1.5-g.timer)/.24),c=d.c
 d.fade(u,()=>d.fill(0,0,W,H,"#1b102bac"))
 c.save();c.translate(W*.5,H*.5);c.scale(.7+u*.3,.7+u*.3)
 d.fade(u,()=>{
    const w=Math.min(526,W-48)
    d.badge(-w/2,-181,w,356,CREAM,INK,8,31,5)
    d.box(-w/2+10,-171,w-20,336,"",24,RED,2.5)
    d.label(count===50?"一颗都没丢！":"还好，还没扔……",0,-134,29,INK)
    d.box(-w*.42,-101,w*.84,194,"#d9f2e5",19,"#236574",2.7)
    for(let i=0;i<50;i++){
       const x=(i%10-4.5)*w*.079,y=-79+Math.floor(i/10)*37
       if(i<count)d.icon("nougat",x,y,36,false,(i%2?1:-1)*.17)
       else d.ellipse(x,y,9,6,"#3478843b")
    }
    d.label(count+" / 50",0,127,35,RED)
    d.feet("饼干岁捧糖",w*.386,162,114,true,.1)
    d.icon("bag-clear",-w*.385,130,87,false,-.23)
 })
 c.restore()
}
const cast=["小鸟岁","饼干岁","嘉嘉","栞栞","灰泽满","犬绒","瑞娅","弥月","小博兔","獭獭栞","满区","小礼猫","花礼","小海豹"]
// Only substitute an expression for a speaking character. Item cues such as
// 嘉嘉饼干 and 小岁饼干 are game pieces and must retain their silhouettes.
export function faceOf(who:string,line:string,skin:number){
 if(!who||/饼干$|贴纸$|头像|风衣蛋挞|奖章|印签/.test(who))return who
 const actor=/^小岁|^岁己/.test(who)||suits.some(v=>who.startsWith(v))?suits[skin]:cast.find(n=>who.startsWith(n))
 if(!actor)return who
 let mood="普通"
 if(/不许|气死|哼[，！。]|生气|不可以|别碰|挡住/.test(line))mood="生气"
 else if(/看错|落下|痛|没(有|赶上|捡)|摔|哭|丢了|呜|糟|好累|累了|完蛋|委屈/.test(line))mood="委屈"
 else if(/[？?]|怎么|等等|哎[？呀]|小心|哇|什么|啊啊/.test(line)||who.endsWith("惊"))mood="惊讶"
 else if(/[！!]|好呀|回家|陪你|在呢|欢迎|喜欢|嘿|笑|啦[，。]|哈哈|谢谢/.test(line)||/赞|笑|眯眼|庆贺/.test(who))mood="开心"
 const key=actor+"头像"+mood
 return has(key)?key:who
}
export function showHelp(d:Paper,g:Run){
 if(g.phase!=="run"||!g.talk||g.toastTime>0||g.pipe)return
 const {line}=g.talk,who=faceOf(g.talk.who,line,g.journal.skin)
 const s=d.W<699?20:18
 const portrait=has(who)&&ratio(who)<.82&&!who.includes("头像")
 const w=Math.min(d.W-40,d.measure(line,s)+72)
 const x=g.cam+d.W*.5
 const ry=494+Math.sin(g.t*3)*1.5+Math.max(0,(d.H-540)*.065)-Math.max(0,g.panY-(d.H-540)*.51)
 const l=x-w/2
 d.badge(l,ry-21,w,42,CREAM,INK,3,21,2.4)
 if(who)d.circleArt(who,l+21,ry,who.includes("头像")?27:21,GOLD,INK,portrait)
 d.label(line,x+(who?17:0),ry+.5,s,INK,"center","",0,900,w-56)
}
