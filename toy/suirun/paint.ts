import { DOWN, RESERVE, type Run } from "./engine"
import { stageName, suits } from "./story"
import { Paper, GOLD, RED, AQUA, INK, DEEP, CREAM, has, ratio } from "./paper"
import { BASE, CANVAS, bound, ease, type Item } from "./world"
import { background, material, scenery, storyUnder, showHelp, halo, indicator, overlaySpecial } from "./scene"
import { storyActive } from "./playbook"

function hero(d:Paper,g:Run){
 const {p,t}=g
 const c=d.c
 if(g.phase==="revive"){
   d.icon("heart",p.x,p.y-46+Math.sin(t*6)*5,54)
   if(g.rescueT>0)d.label("快来接我！",p.x,p.y-104,21,CREAM,"center",INK,5)
   return
 }
 if(g.script.hero?.(d,g))return
 const running=Math.abs(p.vx)>12
 const frame=(g.phase==="celebrate"&&g.timer>.8)||g.phase==="finish"?7:p.stun>0?6:g.phase==="post"?4:!p.ground?p.vy>0?5:4:running?[1,2,3,2][Math.floor(p.run/27)%4]:0
 const name=suits[g.journal.skin]+frame
 let height=p.power?118:91
 const flip=p.face<0
 const bob=!running&&p.ground?Math.sin(t*4)*.016:0
 const sx=1+p.squish*1.64-bob*.5
 const sy=1-p.squish*1.92+bob
 if(p.boost>0)height*=1+.12*Math.sin(p.boost*37)
 if(g.phase==="pipe")height*=Math.min(1,Math.pow(Math.abs(g.timer-.27)/.25,.7))
 d.ellipse(p.x,p.y+1,height*.33,p.ground?6:2,p.ground?"#2c102979":"#2c102921")
 if(p.power>=2){
   halo(d,p.x,p.y-45,69,"#ff8a48")
   for(let j=0;j<4;j++){
    const k=t*2.5+j*Math.PI*.5
    d.star(p.x+Math.cos(k)*43,p.y-54+45*Math.sin(k),3+j%2*2,j%2?GOLD:"#fff6e1",k)
   }
 }
 if(p.inv>.15&&p.inv<2)d.ellipse(p.x,p.y-height*.48,height*.48,height*.61,"#fff7bd19","#ffe994ad",2)
 const blink=p.inv>0&&p.stun<0&&Math.floor(p.inv*12)%2===1&&p.boost<0
 const angle=frame===6?-.21*p.face:p.ground?0:bound(p.vy*.000085,-.08,.076)*p.face
 d.fade(blink?.76:1,()=>{
   c.save()
   c.shadowColor="#fff7e2";c.shadowBlur=4;c.shadowOffsetY=0
   d.feet(name,p.x,p.y,height,flip,angle,sx,sy)
   c.restore()
 })
 if(p.aim>0)d.star(p.x+p.face*37,p.y-45,15*p.aim/.14,GOLD)
 if(g.back&&g.level===1){
   const handoff=g.phase==="finish"?1:g.phase==="celebrate"?ease((g.timer-.26)/.76):0
   const hx=p.x-p.face*28,hy=p.y-37+3*Math.sin(t*12)
   const x=hx+(169-hx)*handoff,y=hy+(BASE-53-hy)*handoff-88*Math.sin(handoff*Math.PI)
   d.pin("sweet-bag",x,y,54+49*handoff,flip,-p.face*.22*(1-handoff))
   if(handoff>.3){
     const f=ease((handoff-.3)/.7)
     d.fade(f,()=>d.pin("cat-cup",228+85*f,BASE-31-29*Math.sin(f*Math.PI),63,false,f*.26))
   }
 }
 if(g.level===2&&!g.underground&&g.fruit){
  for(let i=0;i<3;i++){
    const u=g.phase==="finish"?1:g.phase==="celebrate"?ease((g.timer-i*.123)/.58):0
    const x=p.x-p.face*(37+i*21),y=p.y-30-i*7+Math.sin(t*6+i)*4
    if((g.fruit&(1<<i))&&u<1)d.icon(i===2?"cat-cup":"glass",x+(5308-x)*u,y+(315-y)*u-47*Math.sin(Math.PI*u),28+u*5)
  }
 }
 if(g.magnet>0)d.ellipse(p.x,p.y-46,64+10*Math.sin(t*7),61,"","#ffeca9bc",2)
}
function item(d:Paper,g:Run,q:Item){
 if(q.taken||!g.on(q.side)||!g.seen(q.x))return
 if(!storyActive(g,q)){
   if(q.id.startsWith("glass")){
      const idx=Number(q.id.slice(5)),base=[279,214,284][idx]
      d.icon(q.art,q.ox+(idx===1?82:-77),base-25,55,false,.08*Math.sin(g.t*3))
   }
   return
 }
 const {x,kind}=q, t=g.t, k=t*4+q.ox*.013
 const y=q.y+(q.fly>0?0:Math.sin(k)*(kind==="coin"?3:6))
 if(kind==="coin"){
    const scale=.56+.44*Math.abs(Math.sin(k*.79))
    d.ellipse(x,y,14.2*scale,14.2,"#fff2b7",INK,2.1);d.pin(q.art,x,y,28,false,0,scale,1)
    if(Math.cos(k)>.47)d.star(x-8,y-12,5*Math.cos(k),CREAM,k)
    return
 }
 const mark=kind==="mark"
 const art=q.art
 const size=kind==="story"?165:kind==="letter"?71:mark?51:56
 const pulse=.5+.5*Math.sin(k)
 halo(d,x,y,size*(.91+.12*pulse),mark?AQUA:GOLD)
 if(mark&&q.fly===0){
    d.ellipse(x,y,34,34,"#fffbddba",INK,2.5)
    d.ellipse(x,y,30,30,"","#39a796",2.7)
 }
 d.icon(art,x,y,size,false,Math.sin(k*.75)*.079)
 if(q.fly>0&&q.fly<.8){indicator(d,x,y-50,0,AQUA,.68)}
 if(kind==="story"||kind==="letter")indicator(d,x,y-size*.62-23+pulse*8)
 if(kind==="mark"&&q.fly<=0)d.star(x+24,y-22,9+pulse*2,CREAM,k*.2,INK)
 if(kind==="power"){
   d.star(x+21,y-25,6+3*pulse,GOLD,k,INK)
   if(g.level===0&&Math.abs(x-g.p.x)<304&&g.p.power<2){
    d.label(g.p.power?"喷火":"长大",x,y-45,16,CREAM,"center",INK,4)
   }
 }
}
function actors(d:Paper,g:Run){
 for(const enemy of g.area.mobs){
   const {x,y,t,size,art,dx}=enemy
   if(!g.seen(x)||!g.on(enemy.side))continue
   if(enemy.off&&enemy.faint<=0)continue
   if(enemy.mode==="jet"&&y>BASE+31){
     d.ellipse(x,BASE-1,29+6*Math.sin(t*7),5,"#ff4538",GOLD,2);continue
   }
   const wobble=Math.sin(t*13)*.043
   const yy=y-Math.abs(Math.sin(t*9))*4
   d.ellipse(x,y-2,size*.39,5,"#25112f50")
   const angle=enemy.off?(1-enemy.faint/.35)*4.8:wobble
   const scale=enemy.off?Math.max(.014,enemy.faint/.35):1
   d.feet(art,x,yy-(enemy.off?21:0),size,dx>0,angle,(1+wobble)*scale,(1-wobble)*scale)
 }
 if(g.team){
   const b=g.buddy
   if(b.beam>0){d.line([b.x,b.y,b.targetX,b.targetY],AQUA,9);d.line([b.x,b.y,b.targetX,b.targetY],CREAM,4)}
   if(b.hp>0){
     d.fade(b.inv>0?.8:1,()=>d.pin(b.vy<0?"小鸟岁飞":"小鸟岁跳",b.x,b.y+Math.sin(g.t*5)*2,59,b.face<0,b.vy*.00051))
     d.label("2P",b.x,b.y-45,14,AQUA,"center",INK,4)
   }else d.icon("heart",b.x,b.y,36)
 }
 for(const s of g.shots){
    const trail=Math.sign(s.vx)
    d.ellipse(s.x-trail*17,s.y-1,20,6,"#ff5b28aa")
    d.pin("flame",s.x,s.y,30,s.vx>0,Math.sin(g.t*22)*.19)
 }
}
function prize(d:Paper,g:Run){
 if(g.underground||(g.route.back&&!g.back)||!g.seen(g.target.x,396)||g.script.hideGoal?.(g))return
 const {x,y}=g.target,dir=g.route.back?-1:1
 const down=g.phase==="post"?bound((g.p.y-g.flagY)/Math.max(1,y-g.flagY),0,1):g.phase==="celebrate"||g.phase==="finish"?1:0
 d.box(x-8,y-302,16,303,"#d7493a",7,INK,3)
 for(let j=0;j<15;j++)d.line([x-4,y-9-j*19,x+4,y-16-j*19],CREAM,6)
 d.ellipse(x,y-302,14,14,GOLD,INK,3)
 d.box(x-31,y-25,62,25,GOLD,8,INK,3)
 d.icon("pennant",x+dir*63,y-251+down*183,118,dir<0,.037*Math.sin(g.t*7))
 if(!down){
    d.star(x,y-303,8+5*Math.sin(g.t*4),CREAM)
    if(Math.abs(g.p.x-x)<526)d.label("够到旗尖！",x-98*dir,y-316,17,CREAM,"center",INK,4.5)
 }
 const office=x+dir*155
 if(g.level>=4&&g.level<30)d.feet("post-office",office,y,187)
 if(g.phase==="celebrate"&&g.level===0){
    const f=ease((g.timer-.14)/.85)
    if(f<1)d.feet("饼干岁跑",x-208+f*368,BASE-84*f-144*Math.sin(f*Math.PI),91-46*f)
 }else if(g.phase==="celebrate"){
    const key=g.episode.friend+"庆贺"
    const cheer=has(key)?key:g.level===1?"饼干岁赞":g.level===2?"嘉嘉眯眼":"饼干岁赞"
    d.feet(cheer,x-dir*(g.level===1?173:68),y-Math.abs(Math.sin(g.timer*9))*21,108,dir<0)
 }
}
function particles(d:Paper,g:Run){
 for(const f of g.flares)d.fade(ease(f.life/.18),()=>{
    const art=f.art==="饼干岁赞"?"饼干岁托举":f.art
    d.pin(art,f.x,f.y,65,f.flip,.21*f.life)
 })
 for(const a of g.sparks){
   if(!g.seen(a.x))continue
   d.fade(Math.min(1,3*(1-a.age/a.duration)),()=>{
      if(a.art)d.icon(a.art,a.x,a.y,a.size,false,a.spin*a.age)
      else d.star(a.x,a.y,a.size,a.color,a.spin*a.age)
   })
 }
 for(const a of g.words){
   let y=Math.max(118,a.y);const size=(19+4*ease(1-a.age/.23))*a.scale
   d.fade((a.duration-a.age)*4,()=>{
      const w=d.measure(a.line,size)
      let x=bound(a.x,g.cam+47+w*.5,g.cam+g.width-25-w*.5)
      if(Math.abs(x-g.p.x)<w*.5+63&&y>g.p.y-159&&y<g.p.y+22){if(g.p.y>290)y=g.p.y-162;else x=g.p.x<g.cam+d.W/2?g.p.x+w*.5+86:g.p.x-w*.5-72}
      if(a.icon)d.icon(a.icon,x-w/2-19,y,32)
      d.label(a.line,x,y,size,a.color,"center",INK,5.4)
   })
 }
}
export type Actions={tap:(key:number)=>void, pause:()=>void,guide:()=>void}
function hud(d:Paper,g:Run,ui:Actions){
 const {W}=d,narrow=W<780
 const h=42,y=13
 const body=DEEP+"ed"
 const total=g.allItems().filter(q=>q.kind==="coin").length
 const life=narrow?107:127
 d.box(14,y,life,h,body,21,CREAM,2.4)
 for(let i=0;i<3;i++)d.fade(g.p.hp<=i?.22:1,()=>d.icon("heart",14+(i+.5)*life/3,y+21,life/3-2))
 const coinX=22+life,coinW=g.journal.coinGuide?118:78
 d.box(coinX,y,coinW,h,body,21,g.journal.coinGuide?GOLD:CREAM,2.4)
 d.icon("coin",coinX+22,y+21,27)
 d.label(g.journal.coinGuide?g.coins+"/"+total:g.coins,coinX+(coinW+26)/2,y+21,19,GOLD,"center","",0,950,coinW-40)
 d.hit("trace",coinX,y,coinW,h,ui.guide,"找币")
 const collectX=coinX+coinW+8,sw=110
 d.box(collectX,y,sw,h,body,21,CREAM,2.4)
 const marks=g.route.road.items.filter(q=>q.kind==="mark")
 for(let j=0;j<3;j++){
   const cx=collectX+21+j*34,grab=!!(g.fruit&(1<<j))
   d.ellipse(cx,y+21,14,14,grab?"#a5f5d5":"#fff7e624",grab?GOLD:"#fff9df45",1.1)
   d.fade(grab?1:.43,()=>d.icon(marks.find(v=>v.bit===1<<j)?.art||g.episode.item,cx,y+21,25))
   if(grab&&g.stampTime>.13)d.star(cx+8,y+12,6,GOLD,g.t*5)
 }
 const end=W-62
 d.badge(end,y,46,h,CREAM,INK,3,17,2.4)
 for(const x of [end+15,end+26])d.box(x,y+11,6,20,INK,2)
 d.hit("pause",end-5,y-4,54,h+12,ui.pause,"暂停")
 const rest=end-(collectX+sw)-18
 const caption=stageName(g.level)+"  "+g.episode.title
 if(rest>176)d.label(caption,end-14,y+22,narrow?18:21,CREAM,"right",INK,5.7,900,Math.min(258,rest))
 else d.label(stageName(g.level),end-13,y+22,20,CREAM,"right",INK,5.7)
 let badgeX=21
 if(g.p.power||g.reserve){
    const fire=g.p.power===2
    const len=g.reserve?131:fire?104:71
    d.badge(16,67,len,30,fire?"#f5503d":GOLD,INK,2,15,2)
    d.icon(fire?"pepper":"cake",32,81,28)
    d.label(fire?(d.touch?"火 · 连发":"J 连发"):g.p.power?"大":"小",49,82,15,fire?CREAM:INK,"left")
    if(g.reserve){d.circleArt("pepper",16+len-10,81,19,CREAM);d.hit("reserve",16+len-32,59,46,44,()=>ui.tap(RESERVE),"备用辣椒")}
    badgeX=len+42
 }
 if(g.hasLetter)d.icon(g.level===1?"box-three":"letter",badgeX+10,80,37)
 if(g.team){
   d.label("2P    "+"♥".repeat(g.buddy.hp),18,114,16,AQUA,"left",INK,4)
 }
 const endX=W-15,top=67
 const words=g.topic||g.objective
 if(g.phase==="run"){
    const w=Math.min(d.measure(words,16)+32,narrow?W-173:374)
    d.box(endX-w,top,w,31,body,15)
    d.label(words,endX-w*.5,top+16,16,CREAM,"center","",0,800,w-12)
 }
 if(g.journal.coinGuide){
    const gy=d.H-16
    d.box(18,gy-3,W-36,7,body,4)
    const pos=(x:number)=>18+x/g.area.width*(W-36)
    for(const q of g.area.items)if(!q.taken&&q.kind==="coin"&&g.on(q.side))d.ellipse(pos(q.x),gy,3,3,GOLD)
    d.ellipse(pos(g.p.x),gy,6,6,AQUA,INK,2)
 }
 if(g.toastTime>0){
   const v=ease(Math.min((g.toastTotal-g.toastTime)/.129,g.toastTime/.16))
   const w=Math.min(W-32,d.measure(g.toast,21)+97)
   const x=(W-w)/2,y=(d.H>695?d.H-121:483)+10*(1-v)
   d.fade(v,()=>{
     d.badge(x,y-24,w,48,GOLD,INK,4,22)
     if(g.toastIcon)d.circleArt(g.toastIcon,x+22,y,26,CREAM)
     d.label(g.toast,W/2+(g.toastIcon?15:0),y,21,INK,"center","",0,900,w-69)
   })
 }
}
export function paintGame(d:Paper,g:Run,ui:Actions){
 const c=d.c,offset=Math.max(0,(d.H-CANVAS)*.6)+Math.max(0,g.panY-(d.H-CANVAS)*.51)
 background(d,g,offset)
 c.save()
 c.translate(-g.cam+Math.sin(g.t*131)*g.shake,offset+g.shake*Math.cos(g.t*77)*.66)
 if(!g.underground&&g.level===3){
   const wave=BASE+21+8*Math.sin(g.t*3)
   d.fill(g.cam-10,wave,d.W+20,500,"#ad201d")
   d.line([g.cam-10,wave,g.cam+d.W+10,wave],"#ffc43e",6)
 }
 for(const q of g.area.tiles)if(q.form==="floor"&&q.x<=g.cam+d.W+65&&q.x+q.w>=g.cam-66)material(d,g,q)
 for(const q of g.area.props)scenery(d,g,q)
 storyUnder(d,g)
 for(const q of g.area.tiles)if(q.form!=="floor"&&g.seen(q.x,q.w+70))material(d,g,q)
 for(const a of g.area.tubes){
   if(!g.seen(a.x))continue
   d.ellipse(a.x,a.y+1,51,8,"#371c35a1")
   d.feet("portal",a.x,a.y,97)
   if(g.pipe!==a)indicator(d,a.x,a.y-116+5*Math.sin(g.t*5),0,AQUA,.74)
 }
 for(const m of g.area.mail)if(g.seen(m.x)&&g.on(m.side)){
   d.feet("mail",m.x,m.y,85)
   if(m.number<=g.cp)d.label("✓",m.x+23,m.y-81,31,AQUA,"center",INK,4)
 }
 prize(d,g)
 g.script.above?.(d,g)
 for(const q of g.area.items)item(d,g,q)
 actors(d,g);hero(d,g);particles(d,g)
 showHelp(d,g)
 const tube=g.pipe
 if(tube){
   const x=bound(g.p.x+(g.p.x<g.cam+g.width/2?155:-155),g.cam+94,g.cam+g.width-94)
   d.badge(x-84,tube.y-166,168,39,AQUA,INK,3,17)
   d.label((d.touch?"点此":"↓  ")+(g.underground?"离开饼干罐":"钻进饼干罐"),x,tube.y-147,18)
   d.hit("pipe",x-g.cam-88,tube.y+offset-179,176,63,()=>ui.tap(DOWN),"进出饼干罐")
   d.hit("pot",tube.x-g.cam-49,tube.y+offset-107,98,111,()=>ui.tap(DOWN),"饼干罐")
 }
 c.restore()
 if(g.phase==="pipe")d.fade(1-Math.abs(g.timer-.27)/.25,()=>d.fill(0,0,d.W,d.H,DEEP))
 if(g.phase==="revive"&&g.timer>.3+g.rescueT)d.fade((g.timer-.3-g.rescueT)*2,()=>d.fill(0,0,d.W,d.H,DEEP))
 if(g.white>0&&g.journal.motion)d.fade(.31*g.white,()=>d.fill(0,0,d.W,d.H,CREAM))
 hud(d,g,ui)
 overlaySpecial(d,g)
 g.script.foreground?.(d,g)
}
