import { Plan, BASE, ease, bound, seek, tau } from "./world"
import { type EpisodeScript, depart, holdFrame, unlock, speak, focusNear, popItem } from "./episode"
import { CREAM, INK, GOLD, AQUA, RED } from "./paper"
import { indicator, halo } from "./scene"
import type { Run } from "./engine"

export const studio:EpisodeScript[]=[]

const emotes=["小岁贴纸","饼干贴纸","小鸟贴纸"]
const bubbles=["叶子在动！","头发露出来了","左边左边","饼干岁挡一下"]
function conceal(g:Run){return g.standing?.id==="hide"&&Math.abs(g.p.vx)<92}
const peek:EpisodeScript={
 map(){
   const a=new Plan(20,3650,182,3499)
   a.route.back=true
   a.ground(2834,3650,"stage")
   a.prop("大叶子",3560,BASE,149)
   a.power(3217)
   a.prop("饼干岁",3035,BASE,97,"","count")
   a.tile(2716,338,239,"hold","wrapper","msg0")
   a.row(2758,261,4,46)
   a.mark(1,2805,183,"小鸟贴纸")
   a.tile(2399,272,213,"hold","wrapper","msg1")
   a.tile(2095,335,221,"hold","wrapper","msg2")
   a.arc(2078,252,6,408,67,-34)
   a.ground(1067,2041,"counter")
   a.stamp(1941)
   a.power(1815,BASE-36,"pepper")
   a.enemy("camera",1616,1720,BASE,"hop",83)
   a.tile(1331,282,195,"hold","stage","msg3")
   a.mark(2,1445,197,"饼干贴纸")
   a.stamp(1155)
   a.ground(0,958,"wrapper")
   a.tile(865,330,146,"ledge","stage","msg0")
   a.tile(550,332,210,"hold","stage","msg1")
   a.tile(285,239,202,"hold","wrapper","hide")
   a.mark(3,619,206,"小岁贴纸")
   a.row(737,227,4,53,11)
   a.arc(191,149,4,162,32,27)
   a.cellar(1251,1521,r=>{
      for(let j=0;j<3;j++)r.tile(309+232*j,333-(j%2)*92,171,"hold","counter","office"+j)
      r.row(316,272,3);r.row(814,276,3)
      r.loot("letter",632,148,"大叶子")
      r.say(659,123,"躲进办公楼的窗户，能算上班吗？","小红帽0",533)
   },"chat")
   return a.route
 },
 cupboard:"办公楼也算藏身处",
 boot(g){g.back=true;g.cpBack=true;g.p.face=-1},
 task(g){
    if(g.story[0])return "别出声，往左摸旗！"
    if(g.p.x>977)return "←  跳上弹幕，躲去左上角"
    if(conceal(g))return "嘘，别动！按 ↓ 发一张表情"
    if(g.p.x<307)return "往右上双跳，回到叶子上"
    return "跳上左上角的叶子，停住"
 },
 goal:g=>!!g.story[0],
 hideGoal:g=>!g.story[0],
 action(g){
    if(g.underground||g.story[0]||g.standing?.id!=="hide")return false
    if(g.local[2]<=0){
        g.local[2]=.5;g.local[3]=.001
        if(!g.story[1])g.score+=150
        g.story[1]=1;g.bonus=1
        g.burst(g.p.x,g.p.y-56,AQUA,9);g.cue("chat")
    }
    return true
 },
 tile(g,q){
    if(!q.id.startsWith("msg"))return
    const i=Number(q.id.slice(-1))
    const off=q.x>2000?74:25
    q.x=q.originX+off*Math.cos(g.t*1.66+i*.27)
    q.y=q.originY+19*Math.sin(g.t*2.07+i*1.82)
 },
 advance(g,dt){
    if(g.underground)return
    const {p,local:v,story:s}=g
    if(p.x>3168)speak(g,0)
    else if(p.x>2629)speak(g,1)
    else if(p.x>2110)speak(g,2)
    v[2]-=dt
    if(v[3])v[3]+=dt
    if(!s[0]){
       if(conceal(g)){
         const before=Math.floor(v[0]*5)
         v[0]+=dt*(s[1]?2.33:1)
         if(Math.floor(v[0]*5)!==before&&before%2===0)g.note([523+before*36],.049)
         if(v[0]>=2){
            s[0]=1;g.cue("crown");g.burst(p.x,p.y-59,GOLD,18)
            g.word(p.x+75,151,"没看见！",CREAM,1.2,"饼干贴纸");g.score+=525
            v[1]=.001
         }else g.prompt(s[1]?"好了好了，挡住啦！":"弹幕快没了，帮我挡一下！","小岁捂嘴憋笑")
       }else{
         if(v[0]>.3&&!s[1])g.word(p.x,p.y-137,"叶子动了！",CREAM,.71,"饼干岁惊")
         v[0]=0
         if(p.x<307)g.prompt("右上面，叶子后面！","大叶子")
         else if(p.x<511)g.prompt("叶子上站稳，别按方向。","大叶子")
       }
    }else if(v[1])v[1]+=dt
 },
 focus(g,x){return !g.story[0]?focusNear(g,x,426,243,817,59):x},
 surface(d,g,q){
    const x=q.x+q.w*.5
    if(q.id.startsWith("office")){
       const on=g.standing===q
       d.box(q.x,q.y,q.w,347,"#454258",9,INK,4)
       for(let i=0;i<3;i++){
         d.box(q.x+13,q.y+16+i*104,q.w-26,86,on&&i===0?GOLD:"#bbe4f5",4,INK,3)
         d.line([x,q.y+22+i*104,x,q.y+99+i*104],INK,3)
         if(on&&!i)d.icon("小岁贴纸",x+31,q.y+71,52,false,.24*Math.sin(g.t*6))
       }
       return true
    }
    if(q.id==="hide"){
       d.art("wrapper",q.x,q.y,q.w,37)
       if(!g.story[0]&&g.standing!==q)indicator(d,x,118+6*Math.sin(g.t*6))
       return true
    }
    if(!q.id.startsWith("msg"))return false
    const i=Number(q.id.slice(-1)),active=q===g.standing
    d.badge(q.x,q.y,q.w,46,active?GOLD:i===1?AQUA:CREAM,INK,3.4,23,3)
    d.circleArt(emotes[i%3],q.x+26,q.y+23,23,CREAM)
    d.label(bubbles[i],x+20,q.y+24,19,INK,"center","",0,850,q.w-65)
    return true
 },
 under(d,g){
   if(g.underground)return
   for(let i=0;i<13;i++){
     const x=(i*593-167*g.t+9e6)%4157-194,y=136+i%4*77
     if(!g.seen(x,136)||x<720)continue
     d.fade(.48,()=>{
         d.icon(emotes[i%3],x,y,49)
         d.label(["找到啦","好多人！","人呢","？？？","看叶子"][i%5],x+29,y,19,CREAM,"left",INK,5)
     })
   }
   if(g.seen(3162))indicator(d,3150,248+6*Math.sin(g.t*4),Math.PI/2,GOLD,1.6)
   if(g.seen(383)&&!g.story[0]){
     d.feet("大叶子",369,243,133,true,.083*Math.sin(g.t*4))
     d.feet("饼干岁",786,BASE,104,g.p.x<789,.07*Math.sin(g.t*4))
   }
 },
 hero(d,g){
   if(!conceal(g)||g.underground||g.story[0])return false
   const x=g.p.x,y=g.p.y,v=g.local
   const timer=Math.max(1,10-Math.floor(v[0]*5))
   d.feet("小岁捂嘴憋笑",x,y,112,g.p.face<0)
   d.feet("大叶子",x-21,y+17,87,false,.1*Math.cos(g.t*16))
   for(let j=0;j<4;j++){
     const u=g.story[1]?ease(v[3]/.26):1-ease(v[0]/1.6)
     d.fade(u,()=>d.icon(emotes[j%3],x+Math.cos(1.57*j)*56+91*(1-u),y-63+Math.sin(1.57*j)*31,63))
   }
   d.badge(x+71,132,49,43,GOLD,INK,3,20)
   d.label(timer,x+95,154,25)
   return true
 },
 bonus:g=>g.story[1]?"表情包救场成功":"一动不动，藏到了最后",
}
studio.push(peek)

const greeting=["晚上好！","Hello !","周一好！"]
function openMic(g:Run,nose:boolean){
 const v=g.local,s=g.story,idx=nose?1:0
 if(s[idx])return
 s[idx]=1;v[idx]=.001
 if(nose)g.bonus=1
 g.cue("bonk");g.score+=nose?465:285;g.punch(.082,nose?4:7)
 g.note(nose?[987,659,740]:[247,493,740],.068)
 const x=nose?3217:724,y=nose?354:281
 g.burst(x,y,GOLD,19);g.burst(x,y,AQUA,7)
 g.word(x+73,y-63,"咚！",GOLD,.74,"",1.68)
}
const broadcast:EpisodeScript={
 map(){
   const a=new Plan(21,4310)
   a.ground(0,1172,"stage")
   a.prop("饼干岁惊",276,BASE,113)
   a.power(434)
   a.tile(631,205,183,"block","stage","head",82)
   a.mark(1,722,139,"闭麦话筒")
   a.wall(978,"mute")
   a.stamp(1070)
   for(const [i,x] of [1203,1486,1810].entries()){
      const y=[325,261,304][i]
      a.tile(x,y,217,"hold","stage","hi"+i)
      a.row(x+27,y-65,4,55)
   }
   a.mark(2,1622,138,"招呼气泡")
   a.ground(2114,3313,"stage")
   a.enemy("speaker",2184,2389,BASE,"slide",79)
   a.power(2463,BASE-34,"pepper")
   a.stamp(2566)
   a.prop("开麦话筒",3217,402,126,"","nose")
   a.mark(3,3452,173,"开麦话筒")
   a.tile(3332,334,226,"hold","stage","praise")
   a.tile(3670,267,183,"hold","stage","more")
   a.ground(3903,4310,"stage")
   a.arc(3601,238,7,365,68,-51)
   a.cellar(2710,2934,r=>{
       r.prop("饼干岁赞",746,BASE,111)
       r.tile(365,210,151,"block","stage","tiny",61)
       r.loot("coin",552,206);r.loot("coin",605,255);r.row(637,330,3)
       r.loot("letter",395,143,"招呼气泡")
       r.say(624,149,"中英文都说完了，这回能夸我了吧？","小红帽7",581)
   },"live-mic")
   return a.route
 },
 cupboard:"谁听见了，夸我一下",
 task(g){
    if(!g.story[0])return "从下面顶一下闭着的麦克风"
    if(g.p.x<2178)return "刚才没听见的话，全蹦出来了！"
    if(!g.story[1])return g.p.x>3508?"快夸我一下！":"听说鼻子也能开麦？"
    return "今天开播用上了整张脸"
 },
 goal:g=>!!g.story[0],
 focus(g,x){return !g.story[0]?focusNear(g,x,734,634,1002,64):x},
 bonk(g,q){
   if(q.id==="head")openMic(g,false)
   if(q.id==="tiny")g.word(q.x+115,211,"周一好！",GOLD,1.3,"饼干岁赞")
 },
 tile(g,q,dt){
    const s=g.story
    if(q.id==="mute"&&s[0])q.visible=false
    if(q.id==="head")q.y=seek(q.y,s[0]?206:205,dt*68)
    if(q.id.startsWith("hi")){
       const i=Number(q.id.slice(-1)),t=g.local[0]
       q.visible=!!s[0]
       q.x=q.originX-130*(t?1-ease((t-i*.21)/.65):0)
       q.y=q.originY+23*Math.sin(g.t*3+i*1.5)
    }
 },
 land(g,q){
    if(!q.id.startsWith("hi"))return
    const i=Number(q.id.slice(-1))
    q.shake=.24;g.burst(g.p.x,g.p.y,AQUA,7)
    g.note([[392,493,587],[523,659],[587,740,880]][i],.069)
    if(!g.story[i+4]){g.story[i+4]=1;g.score+=120}
 },
 advance(g,dt){
    if(g.underground)return
    const {p,story:s,local:v}=g
    if(v[0])v[0]+=dt
    if(v[1])v[1]+=dt
    if(p.x<374)speak(g,0)
    else if(!s[0]){
       if(p.x<817)speak(g,1)
       else g.prompt("← 返回麦克风正下方，再按跳。","闭麦话筒")
    }else if(p.x<1020)speak(g,2)
    if(p.x>2667&&p.x<3124&&!s[1])g.prompt("礼物在哪里呀？我凑近看看。","小红帽0")
    if(Math.abs(p.x-3217)<57&&Math.abs(p.y-g.height*.83-370)<44&&!s[1])openMic(g,true)
    if(s[1]&&p.x<3623)g.prompt("鼻子也听得很清楚。","饼干岁赞")
 },
 hero(d,g){
    if(g.underground||g.journal.skin)return false
    const v=g.local
    const nose=v[1]>0&&v[1]<.67
    if(!(v[0]>0&&v[0]<.51||nose))return false
    const face=nose?v[1]<.29?"小岁撞鼻子":"小岁揉鼻子":"小岁揉额头"
    d.feet(face,g.p.x,g.p.y,g.p.power?116:96,g.p.face<0)
    return true
 },
 surface(d,g,q){
    const x=q.x+q.w/2
    if(q.id==="mute"){
       d.line([x,0,x,BASE],INK,12)
       d.line([x,0,x,BASE],RED,6)
       d.circleArt("闭麦话筒",x,188,39,CREAM)
       return true
    }
    if(q.id==="tiny"||q.id==="head"){
      const on=q.id==="tiny"||g.story[0],t=g.local[0]
      const angle=on?Math.sin(t*17)*.4*(1-ease(t/1.1)):0
      d.line([x-90,-102,x,194],INK,12)
      d.line([x-90,-102,x,194],"#b8867b",5.7)
      d.badge(q.x,q.y,q.w,q.h,on?"#1f635d":"#8b303d",INK,5,32)
      for(let j=0;j<17;j++){
        const h=on?4+Math.abs(Math.sin(j*2.7+g.t*7))*19:1
        d.line([q.x+11+j*(q.w-22)/16,q.y+q.h/2-h,q.x+11+j*(q.w-22)/16,q.y+q.h/2+h],on?AQUA:CREAM,4)
      }
      d.icon(on?"开麦话筒":"闭麦话筒",x,q.y+q.h-49,q.h+34,false,angle)
      if(!on)indicator(d,x,q.y+q.h+43+4*Math.sin(g.t*6),Math.PI)
      return true
    }
    const hi=q.id.startsWith("hi")
    if(!hi&&q.id!=="praise"&&q.id!=="more")return false
    const idx=hi?Number(q.id.slice(-1)):2
    const color=[AQUA,CREAM,GOLD][idx]
    const y=q.y+q.shake*12*Math.sin(g.t*37)
    d.line([x-17,y+41,x-11,y+67,x+23,y+41],INK,4,color)
    d.box(q.x,y,q.w,51,color,23,INK,4)
    d.circleArt(hi?"饼干贴纸":"饼干岁赞",q.x+29,y+25,23,CREAM)
    d.label(hi?greeting[idx]:q.id==="more"?"真棒！":"快夸我一下！",x+24,y+26,21,INK,"center","",0,950,q.w-63)
    return true
 },
 prop(d,g,p){
    if(p.id!=="nose")return false
    const u=ease(g.local[1]/.82)
    d.line([3233,96,3269,225,3217+107*u,352-u*159],INK,9)
    d.pin("开麦话筒",3217+107*u,348-159*u,124,false,.39+u*2)
    if(!u)d.label("？",3145,311,28,GOLD,"center",INK,4)
    return true
 },
 under(d,g){
   if(g.underground||!g.seen(724,511))return
   const {story:s,local:v}=g
   for(let i=0;i<3;i++){
      const t=v[0],u=s[0]?t?ease((t-.082*i)/.94):1:0
      if(u>=1)continue
      const x=466-i*96+(828+404*i)*u
      const y=234+i*31-60*Math.sin(Math.PI*u)
      d.fade(s[0]?1-u:.62,()=>{
         d.badge(x-59,y-18,118,36,CREAM,INK,3,18)
         d.label(greeting[2-i],x,y,19)
         if(!s[0])d.line([x-42,y+9,x+42,y-8],RED,3)
      })
   }
 },
 bonus:g=>g.bonus?"额头和鼻子都打了招呼":"第一声，额头好",
}
studio.push(broadcast)

const nibs=[[2136,229],[2278,320],[2440,166],[2592,320],[2752,229]]
const signature:EpisodeScript={
 map(){
   const a=new Plan(22,4040)
   a.ground(0,920,"shelf")
   a.prop("饼干岁举信",317,BASE,113)
   a.power(223)
   a.loot("story",608,348,"签绘羽毛笔",0,"pen")
   a.tile(707,334,190,"ledge","shelf")
   a.mark(1,804,223,"签绘羽毛笔")
   a.tile(1011,302,214,"hold","towel","foil0")
   a.tile(1295,250,212,"hold","towel","foil1")
   a.arc(902,294,9,546,113,-64)
   a.ground(1575,3044,"shelf")
   a.stamp(1663)
   a.power(1775,BASE-40,"pepper")
   a.mark(2,1923,281,"包膜色纸")
   a.wall(2898,"blank")
   a.stamp(2990)
   a.tile(2092,290,114,"ledge","wrapper","dot0")
   a.tile(2369,226,133,"ledge","wrapper","dot2")
   a.tile(2699,290,118,"ledge","wrapper","dot4")
   a.tile(3157,328,213,"hold","towel","foil2")
   a.mark(3,3263,212,"霓虹王冠章")
   a.tile(3450,257,194,"hold","towel","foil3")
   a.ground(3642,4040,"shelf")
   a.arc(3386,228,7,355,72,-9)
   a.cellar(1711,1949,r=>{
      r.prop("包膜色纸",617,BASE,226,"","paper")
      r.tile(487,248,253,"hold","towel","wrap")
      r.tile(246,342,156,"ledge","shelf")
      r.tile(838,342,156,"ledge","shelf")
      r.loot("letter",616,342,"空白色纸")
      r.row(388,163,4,44);r.row(679,163,4,44)
      r.say(541,166,"哪支笔画着画着，笔尖还歪了？","饼干岁",549)
   },"feather")
   return a.route
 },
 cupboard:"踩一下边缘，拆开塑封",
 task(g){
    if(!g.story[0]&&g.p.x<883)return "拿起羽毛笔"
    if(g.story[1]===5)return "看，跳的时候会反光！"
    if(g.p.x<1475)return "踩过一条烫金的羽毛"
    return "碰亮五颗星，描出王冠   "+g.story[1]+" / 5"
 },
 focus(g,x){
    if(g.p.x<1780)return x
    const near=focusNear(g,x,2441,2225,3009,65)
    if(g.story[1]<5)return near
    const t=g.local[10]?ease((g.local[10]-.44)/.43):1
    return near+(x-near)*t
 },
 goal:g=>g.story[1]===5,
 shows(g,q){return !g.underground||q.kind!=="letter"||!!g.story[2]},
 take(g,q){popItem(g,q,"烫色笔！");g.story[0]=1},
 land(g,q){
   if(q.id==="wrap"&&!g.story[2]){
     unlock(g,2,"空白色纸","揭开啦");g.cue("zip");g.local[12]=.001
   }
   if(q.id.startsWith("foil")){
     const i=Number(q.id.slice(-1))
     g.local[6+i]=.001;g.note([494+i*65,880+i*72],.068)
     g.burst(g.p.x,g.p.y,GOLD,13)
   }
 },
 tile(g,q){
   if(q.id==="blank"&&g.story[1]===5)q.visible=false
   if(q.id==="wrap"&&g.story[2])q.visible=false
 },
 advance(g,dt){
    const {local:v,p,story:s}=g
    if(g.underground){if(v[12])v[12]+=dt;return}
    if(p.x<665)speak(g,0)
    else if(p.x<1256)speak(g,1)
    else if(p.x>2781&&s[1]===5)speak(g,2)
    else if(!s[0]&&p.x>885)s[0]=1
    for(let j=0;j<11;j++)if(v[j])v[j]+=dt
    if(s[1]<5&&p.x>1889){
       let near=1e9,aim=0
       for(const [i,[x,y]] of nibs.entries()){
          if(s[8+i])continue
          const d=Math.hypot(p.x-x,p.y-g.height*.57-y)
          if(d<near){near=d;aim=i}
          const wing=g.team&&g.buddy.hp>0&&Math.hypot(g.buddy.x-x,g.buddy.y-y)<46
          if(d<73||wing){
             g.note([[523,659,784,880,1046][s[1]]],.14)
             s[1]++;s[8+i]=1;v[i]=.001
             if(!s[4]&&s[1]===1)s[4]=1
             g.burst(x,y,GOLD,14);g.score+=185
             if(s[1]===5){
                g.bonus=s[4]===1?1:0
                g.cue("crown");v[10]=.001;g.punch(.068,4)
                g.banner("你的王冠，签在我名字旁边。","霓虹王冠章")
             }
          }
       }
       if(p.ground&&p.y>=BASE&&s[4])s[4]=2
       if(s[1]<5&&Math.abs(p.vx)<31&&p.ground)v[13]+=dt
       else v[13]=0
       if(v[13]>1.8)g.prompt("还有一颗在"+(nibs[aim][0]>p.x?"右":"左")+"边，按两下跳！","饼干岁")
    }
 },
 surface(d,g,q){
    if(q.id==="blank"){
       d.line([q.x,99,q.x,437],INK,12)
       d.line([q.x,99,q.x,437],GOLD,7)
       return true
    }
    if(q.id==="wrap"){
       d.box(q.x,q.y,q.w,31,"#a2a7f7",12,INK,4)
       d.label("拆 封",q.x+126,q.y+16,19)
       indicator(d,q.x+125,q.y-68+Math.sin(g.t*6)*6)
       return true
    }
    if(q.id.startsWith("foil")||q.id.startsWith("dot")){
       const i=Number(q.id.slice(-1)),dot=q.id.startsWith("dot")
       const bright=dot?g.story[8+i]!==0:g.local[6+i]>0
       const x=q.x+q.w*.5,y=q.y,h=dot?18:31
       d.box(q.x,y,q.w,h,bright?GOLD:"#9a4b66",10,INK,3)
       const sign=Math.sign(g.p.vx)||1
       for(let j=0;j<9;j++){
          const w=(q.w-4)/9,wx=q.x+2+j*w
          const fill=bright?["#fee46d","#fffcca","#ffe665","#efad32","#fff6b9"][(j+Math.floor(g.t*6))%5]:CREAM
          d.line([wx+6,y+h-5,wx+w*.6+sign*6,y+5],fill,3)
       }
       if(bright)d.star(x+Math.sin(g.t*4)*q.w*.41,y,11,CREAM,g.t)
       return true
    }
    return false
 },
 prop(d,g,p){
    if(p.id!=="paper")return false
    const u=g.story[2]?g.local[12]?ease(g.local[12]/.65):1:0
    d.feet("空白色纸",p.x,BASE,p.size)
    if(u<1)d.fade(1-u,()=>d.feet("包膜色纸",p.x-122*u,BASE-138*u,p.size,false,-1.15*u))
    return true
 },
 under(d,g){
   if(g.underground||!g.seen(2432,537))return
   const s=g.story
   d.box(1984,93,911,421,"#fff4d6",19,"#72352c",6)
   d.box(2000,111,879,372,"#fff9e8",12,"#d5af6b",5)
   for(let j=0;j<11;j++)d.line([2011,151+j*25,2867,151+j*25],"#cb846d39",1)
   const corners=[[2188,403],...nibs,[2692,403],[2188,403]]
   for(let j=0;j<7;j++){
      const lit=j===6?s[1]===5:(j===0||s[7+j])&&(j===5||s[8+j])
      const coords=[...corners[j],...corners[j+1]]
      if(!lit)d.c.setLineDash([9,13])
      d.line(coords,lit?"#942e50":"#c99971",lit?23:5)
      if(lit)d.line(coords,GOLD,13)
      d.c.setLineDash([])
   }
   for(const [i,[x,y]] of nibs.entries()){
       const lit=s[8+i]
       const size=lit?16:25+3*Math.cos(g.t*6+i)
       if(!lit)d.ellipse(x,y,31,31,"#8f3350",INK,4)
       d.star(x,y,size,lit?GOLD:CREAM,g.t*.69,lit?INK:"#d77a29")
   }
   if(s[1]===5)d.icon("霓虹王冠章",2442,329,105,false,.1*Math.sin(g.t*4))
 },
 above(d,g){
   if(g.underground||!g.story[0]||g.phase!=="run")return
   const {p}=g
   const a=bound((p.vx+p.vy*.33)*.0005,-.26,.26)
   d.icon("签绘羽毛笔",p.x+37*p.face,p.y-42,77,p.face<0,a)
   for(let i=0;i<3;i++)d.star(p.x+p.face*8-i*p.vx*.052,p.y-5-i*p.vy*.018,4+i%2*3,GOLD,g.t+i,CREAM)
 },
 bonus:g=>g.bonus?"一笔画完王冠":"一颗星也没漏",
}
studio.push(signature)

// The writing really was missed twice. Breathing on the pane is the player's
// chance to bring two separate visits together, as a work of fan fiction.
const twoNotes:EpisodeScript={
 map(){
   const a=new Plan(23,4300)
   a.ground(0,1323,"towel")
   a.prop("栞栞",327,BASE,151)
   a.prop("翻盖手机",445,BASE,93)
   a.power(530)
   a.tile(688,326,188,"ledge","towel")
   a.mark(1,766,208,"充电头")
   a.tile(1042,263,189,"hold","towel","plug")
   a.row(952,213,4,55,-3)
   a.wall(1303,"power")
   a.lift(1431,309,185,145,-43,3.6,"wrapper",0,"wire")
   a.mark(2,1605,161,"翻盖手机")
   a.arc(1511,205,6,342,45,137)
   a.ground(1786,3478,"towel")
   a.stamp(1901)
   a.power(2122,BASE-34,"pepper")
   a.mark(3,2538,206,"留心雾窗")
   a.tile(2458,327,161,"ledge","towel","bed")
   a.wall(3241,"window")
   a.stamp(3371)
   a.tile(3531,309,185,"ledge","wrapper","love")
   a.tile(3780,249,176,"ledge","wrapper","love")
   a.arc(3428,303,10,552,101,-83)
   a.ground(3863,4300,"towel")
   a.cellar(2010,2241,r=>{
      r.prop("翻盖手机",634,BASE,132)
      r.prop("充电头",831,BASE,96)
      r.tile(336,338,202,"spring","towel")
      r.tile(738,280,196,"ledge","towel","bed")
      r.loot("letter",619,142,"充电头")
      r.row(371,266,2);r.loot("coin",477,234);r.loot("coin",530,185)
      r.say(606,121,"这次换我帮你，线放你手边。","小红帽0",503)
   },"last-light")
   return a.route
 },
 cupboard:"睡前的充电头",
 goal:g=>!!g.story[2],
 task(g){
   const s=g.story
   if(!s[0])return "把充电线绕上床头的挂钩"
   if(!s[1])return "窗户上，好像有人写过字"
   if(!s[2])return "站在窗前，按 ↓ 哈口气"
   return "终于看到了，同一扇窗上的两行字"
 },
 focus(g,x){
   if(!g.story[0])return focusNear(g,x,1069,888,1331,85)
   if(g.p.x>2174&&(!g.story[2]||g.local[2]>0&&g.local[2]<1.16))return focusNear(g,x,2826,2618,3268,64)
   return x
 },
 action(g){
   if(g.underground||!g.story[1]||g.story[2]||g.p.x<2510||g.p.x>3241)return false
   g.story[2]=1;g.local[2]=.001
   g.local[3]=g.p.x;g.local[4]=g.p.y-g.height*.7
   g.cue("breath");g.note([392,493,587,784,988,1175],.149);g.score+=720
   g.bonus=g.local[1]<3.56?1:0
   return true
 },
 tile(g,q,dt){
    if(q.id==="power"&&g.story[0]||q.id==="window"&&g.story[2])q.visible=false
    if(q.id==="plug")q.y=seek(q.y,g.story[0]?323:q.originY,dt*244)
 },
 land(g,q){
   if(q.id==="plug"&&!g.story[0]){
      unlock(g,0,"充电头","换到你手边")
      g.local[0]=.001
      g.note([392,494,587,784],.082)
   }
 },
 advance(g,dt){
   if(g.underground)return
   const {p,story:s,local:v}=g
   if(p.x<567)speak(g,0)
   else if(p.x<982)speak(g,1)
   else if(p.x<1706)speak(g,2)
   if(!s[0]&&p.x>1198)g.prompt("← 跳到挂钩上，把线挂好！","充电头")
   if(v[0])v[0]+=dt
   if(!s[1]&&p.x>2360){s[1]=1;v[1]=.001;g.note([587,494,392],.15)}
   if(v[1])v[1]+=dt
   if(v[2]){
     v[2]+=dt
     if(v[2]>=.79&&v[2]-dt<.79){
       if(g.journal.motion)g.white=.43
       g.cue("snap");g.burst(2829,224,CREAM,18)
     }
   }
   if(s[1]&&!s[2]){
      if(p.x>2854)g.prompt("雾散了……按 ↓ 让玻璃再起雾。","栞栞写雾窗")
      else if(p.x>2351)g.prompt("你写的时候，我偏偏没看见。","岁己写雾窗")
   }
   if(s[2]&&p.x>2399&&p.x<3677)g.prompt("天才，回头看看，别再错过啦！","岁己写雾窗")
 },
 surface(d,g,q){
   if(q.id==="power"){
      d.box(q.x+13,101,14,358,"#a997d8",6,INK,3)
      d.circleArt("充电头",q.x+18,157,39,AQUA)
      return true
   }
   if(q.id==="plug"){
      d.box(q.x,q.y,q.w,29,g.story[0]?AQUA:GOLD,14,INK,4)
      d.ellipse(q.x+94,q.y+12,27,27,CREAM,INK,4)
      d.ellipse(q.x+94,q.y+12,13,13,g.story[0]?AQUA:RED,INK,2)
      if(!g.story[0])indicator(d,q.x+94,q.y-64+5*Math.sin(g.t*6))
      return true
   }
   if(q.id==="window")return true
   if(q.id==="love"){
     d.art("towel",q.x,q.y,q.w,31)
     d.icon("heart",q.x+q.w*.5,q.y+21,41)
     return true
   }
   return false
 },
 under(d,g){
   if(g.underground)return
   const {p,local:v,story:s}=g
   if(g.seen(959,708)){
      const k=ease((p.x-492)/192),t=s[0]?v[0]?ease(v[0]/.59):1:0
      const x=(s[0]?1136:p.x-27)*(1-t)+1373*t,y=(s[0]?274:p.y-20)*(1-t)+373*t
      const curve=[479,411],c=d.c
      if(k>0){
         const xx=509+(x-509)*k,yy=411+(y-411)*k
         if(s[0])curve.push(859,416,1134,318)
         for(let j=1;j<=26;j++){
           const a=j/26,xx0=s[0]?1134:479,y0=s[0]?318:411
           curve.push(xx0+(xx-xx0)*a,y0+(yy-y0)*a+Math.sin(a*Math.PI)*25)
         }
         d.line(curve,INK,11);d.line(curve,s[0]?AQUA:CREAM,5)
         d.icon("充电头",xx,yy,74,false,-.31)
      }
      c.save();c.translate(1409,429);c.rotate(.22)
      d.feet("翻盖手机",0,0,117,true);c.restore()
      if(t===1){
         d.ellipse(1401,280,24,24,AQUA,INK,3)
         d.label("✓",1401,281,31)
      }
   }
   if(!g.seen(2825,489))return
   const a=s[1]?1-ease((v[1]-.18)/1.23):1,b=s[2]?v[2]?ease(v[2]/.78):1:0
   d.feet(b>.58?"回信雾窗":a>.37?"留心雾窗":"雾窗",2826,BASE,358)
   const strength=Math.max(a,b)
   if(b>0&&b<1){
      for(let i=0;i<12;i++){
        const x=v[3]+(2826-v[3])*b+108*Math.cos(i*4.79)*b
        const y=v[4]+(246-v[4])*b+75*Math.sin(i*4.79)*b
        d.fade(.31*(1-b),()=>d.ellipse(x,y,b*59+6,29+b*23,CREAM))
      }
   }
   if(strength>0)d.fade(strength,()=>{
      d.label("岁己",2756,323,31,CREAM,"center","#2383a3",4)
      d.label("小猪",2756,367,21,CREAM,"center","#2383a3",3)
   })
   if(b)d.fade(b,()=>{
      d.label("栞栞",2896,323,31,CREAM,"center","#267ea3",4)
      d.label("天才",2896,367,21,CREAM,"center","#2383a3",3)
      d.feet("栞栞庆贺",3095,BASE,154,true,Math.sin(g.t*4)*.04)
   })
   else{
      if(a>0)d.fade(a,()=>d.feet("栞栞写雾窗",3026,BASE,176,true))
      if(a<.44)d.label("↓   哈气",3036,162,23,CREAM,"center",INK,6)
   }
 },
 hero(d,g){
   if(g.underground||!g.story[2]||g.local[2]>1.1||!g.p.ground||g.journal.skin!==0||g.p.x>3141)return false
   d.feet(g.local[2]<.54?"小岁哈气":"小岁贴窗",g.p.x,g.p.y,g.p.power?122:101,g.p.x>2826)
   return true
 },
 postcard(d,g,x,y,w,h){
   const k=Math.min(h*.93,w*.71),cx=x+w/2,cy=y+h*.46
   d.pin("回信雾窗",cx,cy,k)
   for(let i=0;i<2;i++){
      d.label(i?"栞栞":"岁己",cx+(i?.205:-.205)*k,cy+k*.143,k*.091,CREAM,"center","#2375a1",3)
      d.label(i?"天才":"小猪",cx+(i?.205:-.205)*k,cy+k*.255,k*.069,CREAM,"center","#2375a1",2)
   }
   d.feet("小岁贴窗",x+w*.112,y+h*1.02,Math.min(h*.7,w*.39))
   d.feet("栞栞画心",x+w*.892,y+h*1.02,Math.min(h*.72,w*.4),true)
 },
 bonus:g=>g.bonus?"趁雾还在，留下回信":"两个人的字都看见了",
}
studio.push(twoNotes)
