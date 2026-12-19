import { BASE, Plan, bound, ease, seek, tau } from "./world"
import { type EpisodeScript, depart, focusNear, holdFrame, popItem, speak, unlock } from "./episode"
import { AQUA, CREAM, GOLD, INK, RED } from "./paper"
import { indicator, halo } from "./scene"
import { suits } from "./story"
import type { Run } from "./engine"

const counters=[1217,1465]
const jackets:EpisodeScript={
 map(){
   const a=new Plan(16,3790)
   a.ground(0,1787,"counter")
   a.power(321)
   a.prop("瑞娅",479,BASE,133)
   a.tile(571,337,197,"ledge","counter")
   a.mark(1,662,247,"瑞娅风衣")
   a.row(743,287,5,57,20)
   a.stamp(982)
   for(const [i,x] of counters.entries())a.tile(x-75,332,150,"hold","stage","shop"+i)
   a.wall(1651,"coat")
   a.mark(2,1343,187,"瑞娅沙漏")
   a.tile(1908,336,174,"lift","brass").rideY=-101
   a.tile(2171,260,160,"ledge","brass")
   a.row(1930,174,6,57,6)
   a.ground(2405,3060,"brass")
   a.stamp(2495)
   a.power(2636,BASE-39,"pepper")
   a.enemy("tart",2693,2930,BASE,"hop",101)
   a.mark(3,2822,179,"八只蛋挞")
   a.tile(3009,330,188,"hold","stage","takeoff")
   a.ground(3280,3790,"counter")
   a.tile(3285,247,136,"ledge","brass")
   a.arc(3120,285,8,355,105,-88)
   a.prop("瑞娅递蛋挞",3693,BASE,140,"","paid",true)
   a.cellar(2583,2977,r=>{
      r.prop("瑞娅沙漏",681,BASE,182)
      r.prop("瑞娅风衣",326,BASE,136)
      r.lift(419,267,181,95,42,3.46,"handle")
      r.tile(792,347,203,"ledge","brass")
      r.loot("letter",694,179,"蛋挞")
      r.row(479,384,4)
      r.say(625,146,"零下两度，蛋挞倒还热着。","瑞娅",567)
   },"custard")
   return a.route
 },
 cupboard:"零下两度的蛋挞摊",
 task(g){
    const n=g.story[0]
    if(n===4)return "八个卖完！趁热送回去"
    if(g.p.x<810)return "给瑞娅的风衣找四位客人"
    return "换身衣服，排"+(n%2?"右":"左")+"边   "+n*2+" / 8"
 },
 focus(g,x){return g.story[0]===4?x:focusNear(g,x,1341,1109,1669,52)},
 goal:g=>g.story[0]===4,
 tile(g,q,dt){
   if(q.id==="coat"&&g.story[0]===4)q.visible=false
   if(q.id.startsWith("shop")){
     const i=Number(q.id.slice(-1)),now=g.story[0]
     q.y=seek(q.y,now>=4?390:now%2===i?318:369,dt*244)
   }
 },
 land(g,q){
   const n=g.story[0]
   if(q.id==="takeoff"&&g.story[0]>=4){
     depart(g,173,-731);g.burst(q.x+94,q.y,GOLD,14,"蛋挞")
   }
   if(n===4||q.id!=="shop"+n%2)return
   g.story[0]++;g.local[0]=.001;g.local[1]=g.p.x
   g.local[2]=g.p.y;g.cue("box");g.note([523+n*72,784+n*72],.079)
   if(g.local[4]<1.77)g.bonus++
   g.local[4]=0;g.score+=210;g.punch(.041,3)
   g.burst(g.p.x,q.y,GOLD,9)
   if(n<3){
     g.word(g.p.x-47,g.p.y-116,["两只！","又来两只","再来两只！"][n],CREAM,.79,"蛋挞")
     depart(g,n%2?-292:292,-631)
   }else{
     g.cue("win");g.banner("小瑞，下一炉什么时候出？","八只蛋挞")
     g.burst(1335,214,GOLD,24)
   }
 },
 advance(g,dt){
   if(g.underground)return
   const {p,story:s,local:v}=g
   if(p.x<538)speak(g,0)
   else if(p.x<869)speak(g,1)
   else if(p.x<1142)speak(g,2)
   if(v[0])v[0]+=dt
   if(s[0]&&s[0]<4)v[4]+=dt
   if(s[0]<4&&p.x>1127&&v[4]>2)g.prompt(s[0]%2?"右边那个客人，好眼熟。":"左边还排着人呀！","瑞娅")
   if(p.x>1483&&!s[0])g.prompt("← 先跳上左边，两只起卖。","瑞娅递蛋挞")
   if(s[0]===4&&p.x>1711&&p.x<2280)g.prompt("四位客人，都叫岁己？","瑞娅")
   if(p.x>2861&&p.x<3202)g.prompt("最后两只，给你！","小红帽7")
 },
 hero(d,g){
   const n=g.story[0]
   if(!n||n===4||g.underground)return false
   const {p}=g
   const id=(g.journal.skin+n)%4
   if(g.local[0]<.39)halo(d,p.x,p.y-61,79,AQUA)
   d.feet(suits[id]+(p.ground?(Math.abs(p.vx)>15?2:0):p.vy<0?4:5),p.x,p.y,p.power?118:91,p.face<0)
   return true
 },
 surface(d,g,q){
   if(q.id==="coat")return true
   if(!q.id.startsWith("shop")&&q.id!=="takeoff")return false
   const x=q.x+q.w*.5,i=Number(q.id.slice(-1)),n=g.story[0]
   const active=q.id==="takeoff"||i===n%2&&n<4
   const edge=i===1?28:0
   d.badge(q.x+edge,q.y,q.w-(q.id.startsWith("shop")?28:0),31,active?GOLD:"#a6575c",INK,4,10)
   if(active){
      for(let j=0;j<2;j++)d.icon("蛋挞",x-32+64*j+(i===0?-16:edge*.5),q.y+7,63)
      indicator(d,x,q.y-78+5*Math.sin(g.t*6))
   }else d.label(n>=4?"卖光啦":"排队中",x+edge-13,q.y+17,17,CREAM)
   return true
 },
 under(d,g){
   if(g.underground||!g.seen(1341,452))return
   const n=g.story[0],t=g.local[0],u=ease(t/.51)
   const vendor=["瑞娅八挞","瑞娅六挞","瑞娅四挞","瑞娅两挞","瑞娅卖光"][n]
   d.feet(g.p.x<866&&!n?"瑞娅合风衣":vendor,1341,BASE,190,false,.042*Math.sin(g.t*5))
   d.badge(1162,100,358,42,"#593056",INK,4,20)
   for(let j=0;j<8;j++)d.fade(j<n*2?.16:1,()=>d.icon("蛋挞",1190+43*j,121,31))

   if(n>0){
      for(let i=0;i<n;i++){
        const k=n===4?ease((t-.05*i)/.94):0
        const x=1126-i*60+k*(495+i*6)
        const y=BASE-33*Math.sin(k*Math.PI)
        d.feet(suits[(g.journal.skin+i)%4]+(k>0&&k<1?2:7),x,y,73,false,.06*Math.sin(g.t*4+i))
        d.icon("蛋挞",x+26,y-17,40)
      }
   }
   if(t&&u<1){
     for(let j=0;j<2;j++){
       const x=g.local[1]+u*(1126-(n-1)*60-g.local[1])
       d.icon("蛋挞",x-18+j*37,g.local[2]+(BASE-33-g.local[2])*u-169*Math.sin(Math.PI*u),61-26*u,false,u*tau)
     }
   }
 },
 bonus:g=>"换装连购  "+g.bonus+" / 4",
}
export const meet:EpisodeScript[]=[jackets]

const sketches=["空画板","水煮鱼画板","辣椒水煮鱼画板"]
const dish=(g:Run)=>g.story[0]===2?"水煮鱼":"泡澡鱼"
function recolor(g:Run){
 for(const item of g.route.road.items){
    if(item.kind!=="coin"||item.ox<2019||item.ox>2221||item.taken)continue
    const i=Math.round((item.ox-2052)/80)
    item.y=g.story[0]===2?[142,153,212][i]:item.oy
 }
}
const doodle:EpisodeScript={
 boot:recolor,
 map(){
    const a=new Plan(17,3810)
    a.ground(0,1490,"shelf")
    a.prop("灰泽满画鱼",364,BASE,164)
    a.prop("水煮鱼画板",554,BASE,177)
    a.power(686)
    a.stamp(769)
    a.tile(855,324,188,"hold","counter","blue")
    a.tile(1109,224,187,"hold","counter","red")
    a.mark(1,1230,153,"签绘羽毛笔")
    a.row(827,272,5,57,-16)
    a.wall(1450,"page")
    a.lift(1519,342,197,138,0,3,"wrapper",.18,"drawing0")
    a.lift(1861,269,194,121,0,2.74,"wrapper",.34,"drawing1")
    a.lift(2182,315,190,103,0,3.67,"wrapper",.57,"drawing2")
    a.arc(1488,276,10,725,87,-19)
    a.mark(2,1999,132,"蓝鱼")
    a.ground(2460,3124,"shelf")
    a.stamp(2543)
    a.power(2722,BASE-39,"pepper")
    a.enemy("ink",2733,2975,BASE,"hop",97)
    a.mark(3,2920,224,"满分奖章")
    a.tile(3040,325,146,"hold","counter","submit")
    a.ground(3344,3810,"shelf")
    a.tile(3302,251,158,"ledge","counter","award")
    a.arc(3153,258,6,299,49,-83)
    a.prop("灰泽满",3719,BASE,146,"","grade",true)
    a.cellar(2661,2973,r=>{
       r.prop("灰泽满画鱼",436,BASE,176)
       r.prop("满区",756,BASE,130)
       r.tile(481,299,276,"ledge","shelf")
       r.loot("letter",609,199,"满区")
       r.row(256,296,4);r.row(828,296,4)
       r.say(647,158,"只画鸡不行，我还画了切呢！","小红帽7",560)
    },"sketch")
    return a.route
 },
 cupboard:"白切鸡到底怎么画",
 task(g){
   if(!g.story[0])return "踩颜料补一笔，蓝色或红色"
   if(g.p.x<1450)return "换主意？跳去另一种颜色"
   if(!g.story[1])return g.story[0]===2?"踩着热气，跳过一整碗鱼！":"小鱼动了，踩鱼背游过去！"
   return "小满给《"+dish(g)+"》打几分？"
 },
 goal:g=>!!g.story[1],
 focus(g,x){return g.story[0]?x:focusNear(g,x,1129,915,1465,65)},
 land(g,q){
   const n=g.story[0],pick=q.id==="blue"?1:q.id==="red"?2:0
   if(pick&&pick!==n){
      g.story[0]=pick;g.cpStory[0]=pick;g.local[0]=.001;g.cue("splash")
      recolor(g)
      g.word(q.x+50,q.y-111,pick===2?"加点辣！":"加条鱼",CREAM,1.04,pick===2?"pepper":"蓝鱼")
      g.burst(g.p.x,g.p.y,pick===1?"#007bcf":RED,25)
      g.note(pick===1?[523,659,784]:[587,740,880],.092)
   }
   if(q.id.startsWith("drawing")&&n){
      const i=Number(q.id.slice(-1))
      if(!g.story[4+i]){g.story[4+i]=1;g.cpStory[4+i]=1;g.bonus++;g.score+=210}
      g.local[4+i]=.001
      if(n===2){depart(g,g.p.vx,i===1?-694:-755);g.punch(.045,4)}
      else g.cue("splash")
   }
   if(q.id==="submit"&&!g.story[1]){
      unlock(g,1,"满分奖章",n===2?"十分！":"……也十分！")
      g.local[2]=.001
      g.note([392,494,587,784],.1)
   }
 },
 tile(g,q){
   const n=g.story[0]
   if(q.id==="page"&&n)q.visible=false
   if(q.id.startsWith("drawing")){
     if(!n){q.visible=false;return}
     if(n===2)q.x=q.originX+q.rideX*.5-(q.id==="drawing2"?70:0)
     q.y=q.originY+Math.sin(g.t*(n===2?3:2)+q.originX*.081)*(n===2?10:31)
   }
 },
 advance(g,dt){
   if(g.underground)return
   const {story:s,local:v,p}=g
   if(v[0])v[0]+=dt
   if(v[2])v[2]+=dt
   for(let i=4;i<7;i++)if(v[i])v[i]+=dt
   if(p.x<354)speak(g,0)
   else if(p.x<683)speak(g,1)
   else if(p.x<1168)speak(g,2)
   else if(p.x<1465&&!s[0])g.prompt("← 跳进蓝色或红色颜料。","灰泽满伸手")
   if(p.x>1474&&p.x<2030)g.prompt(s[0]===1?"是一家温泉呀！":"鱼汤开锅，快跳！","灰泽满")
   if(p.x>3154&&!s[1])g.prompt("← 跳上画板，交卷啦。","满区")
   if(p.x>3126&&s[1])g.prompt(s[0]===1?"算了，给小鱼放一天假。":"手慢一点，它游出去了！","灰泽满庆贺")
 },
 under(d,g){
   if(g.underground)return
   const n=g.story[0],h=g.t
   if(g.seen(1117,421)){
      d.pin(sketches[n||1],1120,300,242,false,-.07)
      if(n===1)d.icon("蓝鱼",1184,349,69,false,-.16)
   }
   if(!n)return
   const color=n===2?"#d64c39":"#3393e0"
   d.box(1452,104,1049,573,"#fff8e8",37,"#5e3022",9)
   for(let i=0;i<11;i++)d.line([1482,143+i*45,2476,143+i*45],"#977a6729",2)
   const p=[]
   for(let i=0;i<37;i++)p.push(1474+i*28,390+Math.sin(h*2.5+i*.71)*14)
   d.line(p.concat(2482,682,1474,682),"",0,color+"49",true)
   d.line(p,color,8)
   for(let i=0;i<15;i++){
       const t=(h*.67+i*.23)%1
       d.fade(1-t,()=>d.ellipse(1516+63*i,471-228*t,9+t*22,10+21*t,CREAM,color,2))
   }
   if(g.seen(2865,329)){
       d.feet(sketches[n],2858,BASE,206)
       const v=ease(g.local[2]/.76)
       if(n===1)d.icon("蓝鱼",2909-23*v,377,58,false,-.16)
       else if(v>0&&v<1)d.icon("蓝鱼",2848+361*v,374-160*Math.sin(v*Math.PI),69,true,4*v)
    }
 },
 surface(d,g,q){
    const n=g.story[0],x=q.x+q.w*.5
    if(q.id==="page"){
       d.art("签绘羽毛笔",q.x-58,89,146,353)
       return true
    }
    if(q.id==="red"||q.id==="blue"){
       const k=q.id==="red"?2:1,color=k===1?"#246cdf":"#e93a2b"
       d.box(q.x,q.y,q.w,44,color,22,INK,5)
       d.line([q.x+22,q.y+8,q.x+q.w-21,q.y+8],CREAM,4)
       d.circleArt(k===1?"蓝鱼":"pepper",x,q.y+22,31,n===k?GOLD:CREAM)
       if(n===k)d.label("✓",x+56,q.y+23,26,CREAM,"center",INK,4)
       if(!n)indicator(d,x,q.y-52,0,CREAM,.75)
       return true
    }
    if(q.id.startsWith("drawing")){
       const v=g.local[4+Number(q.id.slice(-1))]
       d.ellipse(x,q.y+4,q.w*.45,9,CREAM,n===1?"#225cdb":RED,3)
       d.pin(n===1?"蓝鱼":"pepper",x,q.y+34,99,n!==1,n===1?-.12+.052*Math.sin(g.t*3):.41,1,v&&v<.3?1-.24*Math.sin(v*Math.PI/.3):1)
       if(n===2)for(let j=0;j<3;j++){
         const a=(g.t*1.95+j*.33)%1
         d.fade(1-a,()=>d.ellipse(x+Math.sin(g.t+j*3)*38,q.y-65*a,8+a*6,16,CREAM))
       }
       return true
    }
    if(q.id==="submit"){
       d.art("空画板",q.x-5,q.y-10,q.w+10,73)
       d.label(g.story[1]?"满分！":"交卷",x,q.y+33,21)
       if(!g.story[1])indicator(d,x,q.y-54+6*Math.sin(g.t*6))
       return true
    }
    return false
 },
 prop(d,g,p){if(p.id!=="grade")return false
    d.feet(g.story[1]?"灰泽满庆贺":"灰泽满",p.x,BASE,p.size,true)
    return true
 },
 reward:g=>g.story[0]===1?"小满，一条鱼不够寂寞吗？所以我又添了一条。看，两个朋友一起泡澡。":g.episode.reward,
 bonus:g=>"《"+dish(g)+"》  落笔 "+g.bonus+" / 3",
}
meet.push(doodle)

// A jump is the microphone. Each take-off sends a syllable to the next gap.
// Echoes hold their position until the next jump, so waiting is always safe.
const pawX=[774,1046,1328,1634,2432,2706,3013,3333]
const pawY=[332,261,316,261,322,265,234,309]
const echo:EpisodeScript={
 map(){
   const a=new Plan(18,4430)
   a.ground(0,865,"stage")
   a.power(268)
   a.prop("犬绒呼喊",502,BASE,151,"","call")
   a.stamp(605)
   for(const [i,x] of pawX.entries()){
      a.tile(x-94,pawY[i],188,"hold","stage","echo"+i)
      if(i===1||i===6)continue
      a.row(x-47,pawY[i]-42,3,46)
   }
   a.mark(1,1046,183,"回声爪印")
   a.ground(1835,2307,"stage")
   a.power(1994,BASE-40,"pepper")
   a.stamp(2240)
   a.mark(2,2297,216,"闭麦话筒")
   a.mark(3,3013,146,"满分奖章")
   a.ground(3489,4430,"stage")
   a.prop("犬绒",3643,BASE,133,"","dog",true)
   a.enemy("speaker",3798,3954,BASE,"hop",77)
   a.tile(3805,316,190,"hold","stage","mic")
   a.arc(3741,254,6,383,70,-47)
   a.cellar(1919,2118,r=>{
     r.prop("犬绒呼喊",270,BASE,122)
     r.prop("犬绒回声",961,BASE,129,"","",true)
     r.tile(393,327,184,"spring","stage")
     r.tile(710,253,188,"ledge","stage")
     r.loot("letter",755,147,"满分奖章")
     r.arc(320,242,7,428,73,-45)
     r.say(646,152,"等试好麦，这道题大家都答完啦。","犬绒",548)
   },"echo-hall")
   return a.route
 },
 cupboard:"来自天外的考题",
 task(g){
   if(g.p.x>3478)return "终于只剩一个犬绒啦！"
   return g.p.x<1824?"你一跳，犬绒的回音就铺路":"一声汪，两声汪，再跳一次！"
 },
 tile(g,q){
   if(!q.id.startsWith("echo"))return
   const i=Number(q.id.slice(-1)),v=g.local
   if(v[i]<.22)q.visible=false
   else q.y=q.originY+5*Math.sin(g.t*4+i*2)
 },
 boot(g){if(g.cp>=2)for(let i=0;i<4;i++)g.local[i]=2},
 advance(g,dt){
   if(g.underground)return
   const {p,local:v}=g
   if(p.x<499)speak(g,0)
   else if(p.x<851)speak(g,1)
   else if(p.x<1320)speak(g,2)
   if(p.x>3500&&p.x<4082)g.prompt("终于听得见我说话啦。","犬绒")
   const call=p.vy<0&&p.airtime<=dt*1.36
   for(const [i,x] of pawX.entries()){
     if(!v[i]&&call&&p.x>x-453&&p.x<x+112){
       v[i]=.001;v[i+8]=p.x;v[i+16]=p.y-g.height*.62
       g.note([440+i%4*66],.09)
     }
     if(!v[i])continue
     if(v[i]<.22&&v[i]+dt>=.22){
       g.note([660+i%4*88,824+i%4*112],.083);g.burst(x,pawY[i],AQUA,10)
     }
     v[i]+=dt
   }
 },
 land(g,q){
   if(!q.id.startsWith("echo"))return
   const i=Number(q.id.slice(-1))
   if(g.story[i])return
   g.story[i]=1;g.cpStory[i]=1;g.bonus++;g.score+=175
   g.local[24+i]=g.t+.001
   g.burst(g.p.x,g.p.y,AQUA,8)
   if(g.bonus===8){g.banner("一个犬绒，八个回音！","犬绒庆贺");g.cue("crown")}
 },
 surface(d,g,q){
   if(!q.id.startsWith("echo"))return false
   const i=Number(q.id.slice(-1)),x=pawX[i],age=g.local[i]-.22
   const u=age>.33?1:ease(age/.25)
   const n=g.local[i+24],active=g.story[i]!==0
   d.box(q.x,q.y,q.w,33,active?"#25bece":"#b6f5f8",16,INK,4)
   for(let j=0;j<7;j++){
     const y=q.y+17,h=4+Math.sin(j*1.82+g.t*7)*3.2
     d.line([x-68+j*23,y-h,x-68+j*23,y+h],INK,4)
   }
   d.circleArt(active?"回声爪印":"犬绒回声",x,q.y+14,30+6*(1-u),CREAM)
   if(n&&g.t-n<1.14){
      const t=g.t-n
      d.fade(1-ease(t/1.14),()=>{
         d.icon("犬绒回声",x-76,q.y-31-52*t,85)
         d.label(["喂！","喂？","喂……","汪！"][i%4],x-125,q.y-97-37*t,21,CREAM,"center",INK,4)
      })
   }
   return true
 },
 under(d,g){
   if(g.underground)return
   const v=g.local
   for(const [i,x] of pawX.entries()){
     if(!g.seen(x,413))continue
     const y=pawY[i],u=ease(v[i]/.22)
     if(u>=1)continue
     d.fade(.73,()=>{
       d.c.setLineDash([10,6]);d.box(x-93,y,186,33,"#20173f94",18,CREAM,2.5);d.c.setLineDash([])
       d.circleArt("回声爪印",x,y+17,24,CREAM)
     })
     if(v[i]){
        const px=v[i+8]+(x-v[i+8])*u,py=v[i+16]+(y-v[i+16])*u-65*Math.sin(u*Math.PI)
        halo(d,px,py,71,AQUA);d.icon("犬绒回声",px,py,104,false,-.27+u*.39)
     }
   }
 },
 prop(d,g,p){
   if(p.id!=="dog"&&p.id!=="call")return false
   const bounce=Math.sin(g.t*6),n=p.id==="call"
   if(!n&&(g.phase==="celebrate"||g.phase==="finish")){
     const u=g.phase==="finish"?1:ease((g.timer-.12)/.74)
     if(u<1)d.fade(1-u*.91,()=>d.feet("犬绒回声",p.x+(g.target.x-68-p.x)*u,BASE-96*Math.sin(u*Math.PI),p.size))
     return true
   }
   d.feet(n?"犬绒呼喊":g.bonus===8?"犬绒庆贺":"犬绒",p.x,BASE,p.size,p.flip,.042*bounce)
   if(!n)return true
   for(let j=0;j<3;j++){
     const v=(g.t*1.07+j*.333)%1
     d.fade(1-v,()=>d.ellipse(p.x+58+51*v,BASE-86,6+v*12,20+v*33,"",AQUA,4))
   }
   return true
 },
 bonus:g=>"接到回声  "+g.bonus+" / 8",
}
meet.push(echo)

const bonbons=[[1406,321],[1672,258],[1926,296],[2193,241],[2479,315]]
const pauseSweets=(g:Run)=>g.story[0]&&!g.story[1]&&g.heldJump&&g.local[2]<30
const extra:EpisodeScript={
 map(){
   const a=new Plan(19,4060)
   a.ground(0,1286,"stage")
   a.prop("弥月按表",347,BASE,169,"","watch")
   a.power(521)
   a.stamp(874)
   a.tile(995,311,213,"hold","stage","wind")
   a.mark(1,1099,183,"发条")
   a.wall(1283,"wait")
   bonbons.forEach(([x,y],i)=>{
      a.tile(x-91,y,182,"hold","wrapper","sweet"+i)
      if(i!==2)a.row(x-48,Math.max(131,y-105),3,46)
   })
   a.mark(2,1926,176,"倒计时秒表")
   a.ground(2652,4060,"counter")
   a.power(2712,BASE-34,"pepper")
   a.stamp(2773)
   a.prop("弥月",3297,BASE,148,"","mate",true)
   a.tile(2874,314,172,"hold","stage","taste0")
   a.tile(3081,242,172,"hold","stage","taste1")
   a.mark(3,3361,191,"同色糖果")
   a.wall(3362,"match")
   a.tile(3522,313,173,"ledge","wrapper")
   a.arc(3460,221,7,313,62,-14)
   a.cellar(594,767,r=>{
     r.prop("小博兔探头",604,BASE,161,"","fries")
     r.tile(296,315,132,"hold","wrapper","tomato")
     r.tile(828,315,132,"hold","wrapper","cheese")
     r.row(385,222,4);r.row(708,222,4)
     r.loot("letter",606,147,"薯条")
     r.say(625,174,"默契题，薯条蘸哪边？","小博兔举糖",551)
   },"half-minute")
   return a.route
 },
 cupboard:"小博兔的薯条",
 task(g){
   if(!g.story[0])return "跳上发条，把一分半拨成两分"
   if(!g.story[1])return g.p.x>2642?"同色的两颗糖，挑一颗！":g.local[2]>=30?"时间到，糖停好啦！":"按住跳，糖就停在半空"
   return g.story[1]===1?"烤棉花糖味！你呢？":"怪味！你的也这样吗？"
 },
 goal:g=>!!g.story[1],
 focus(g,x){
   if(!g.story[0])return focusNear(g,x,1060,826,1327,68)
   if(!g.story[1]&&g.p.x>2580)return focusNear(g,x,3094,2830,3381,58)
   return x
 },
 land(g,q){
   if(g.underground){
      if(q.id==="cheese"||q.id==="tomato"){
         const a=q.id==="cheese";g.local[18]=a?2:1;g.local[19]=.001
         g.cue("splash");g.burst(q.x+71,q.y,a?GOLD:RED,16)
         depart(g,a?-169:169,-717)
      }
      return
   }
   if(q.id==="wind"&&!g.story[0]){
     g.story[0]=1;g.cpStory[0]=1;g.local[1]=.001;g.note([392,523,659,784,1046],.072)
     g.score+=300;g.punch(.067,4);g.burst(1101,292,GOLD,16)
     g.word(1051,213,"＋30 秒！",GOLD,1.04,"倒计时秒表")
   }
   if(q.id.startsWith("sweet")&&g.story[0]){
     const i=Number(q.id.slice(-1))
     if(!g.story[6+i]){
        g.story[6+i]=1;g.cpStory[6+i]=1;g.score+=110
        if(pauseSweets(g))g.bonus++
        g.note([[523,587,659,784,987][i]],.095)
        g.burst(q.x+96,q.y,CREAM,10)
     }
   }
   if(q.id.startsWith("taste")&&!g.story[1]){
       g.story[1]=Number(q.id.slice(-1))+1;g.local[6]=.001
       g.cue(g.story[1]===1?"heart":"splash");g.note([880,659,880],.09);g.punch(.063,3)
       g.score+=400;g.burst(q.x+88,q.y,AQUA,20);g.burst(3297,313,GOLD,17)
   }
 },
 advance(g,dt){
   const {p,local:v,story:s}=g
   if(g.underground){
      if(v[19])v[19]+=dt
      if(v[18])g.prompt(v[18]===2?"芝士也好吃，再试一根！":"番茄酱派，击掌！","小博兔举糖")
      return
   }
   if(v[1])v[1]+=dt
   if(v[6])v[6]+=dt
   if(!pauseSweets(g))v[0]+=dt
   else v[2]=Math.min(30,v[2]+dt)
   if(!v[5]&&pauseSweets(g)){g.note([1046,784],.051);g.burst(p.x,p.y,AQUA,7)}
   v[5]=pauseSweets(g)?1:0
   if(p.x<848)speak(g,0)
   else if(!s[0]&&p.x>1164)g.prompt("往左跳上发条钟，能多半分钟！","弥月按表")
   else if(p.x<1328)speak(g,1)
   else if(p.x<1854)speak(g,2)
   if(p.x>3054&&!s[1])g.prompt("真是同一个颜色哦，先挑哪个？","弥月")
   if(s[1]&&p.x<3793)g.prompt(s[1]===1?"你这颗甜，为什么我的……":"你别动，咱俩换一下。","弥月按表")
 },
 tile(g,q,dt){
   if(q.id==="wait"&&g.story[0]||q.id==="match"&&g.story[1])q.visible=false
   if(q.id==="wind")q.y=seek(q.y,g.story[0]?362:311,dt*211)
   if(q.id.startsWith("sweet")){
      const i=Number(q.id.slice(-1)),u=g.local[0]*2.24+1.97*i
      const scale=g.local[2]>=30?0:1
      q.x=seek(q.x,q.originX+23*Math.sin(u*1.18)*scale,dt?dt*166:55)
      q.y=seek(q.y,q.originY+41*Math.cos(u)*scale,dt?dt*204:79)
   }
 },
 surface(d,g,q){
    const x=q.x+q.w*.5,s=g.story
    if(q.id==="tomato"||q.id==="cheese"){
       d.feet(q.id==="tomato"?"番茄酱":"芝士酱",x,q.y+87,102)
       return true
    }
    if(q.id==="wait"||q.id==="match"){
       d.line([x,109,x,BASE],INK,13);d.line([x,109,x,BASE],"#cd5160",8)
       d.circleArt(q.id==="wait"?"发条":"同色糖果",x,151,35,CREAM)
       return true
    }
    if(q.id==="wind"){
       d.feet("半分钟发条钟",x,q.y+116,143,false,g.local[1]?Math.sin(g.local[1]*22)*.1*(1-ease(g.local[1]/.55)):0)
       d.icon("发条",x,q.y,82,false,g.local[1]?tau*ease(g.local[1]/.54):0)
       if(!s[0])indicator(d,x,q.y-63+Math.sin(g.t*4)*6)
       return true
    }
    if(q.id.startsWith("sweet")){
       if(pauseSweets(g)){
         halo(d,x,q.y+26,95,AQUA)
         d.box(q.x-5,q.y-7,q.w+10,48,"#99eeed8c",18,CREAM,4)
       }
       d.art("糖纸台",q.x-2,q.y,q.w+4,46)
       if(s[6+Number(q.id.slice(-1))])d.star(x,q.y+24,12,GOLD,0,INK)
       return true
    }
    if(q.id.startsWith("taste")){
       const i=Number(q.id.slice(-1))
       d.art("stage",q.x,q.y,q.w,33)
       if(!s[1]){
          d.icon("同色糖果",x,q.y-29,87,false,Math.sin(g.t*5)*.13)
          indicator(d,x,q.y-89,0,i?GOLD:AQUA)
       }
       return true
    }
    return false
 },
 prop(d,g,p){
   if(p.id==="fries"){
     d.feet(g.local[18]?"小博兔举糖":"小博兔探头",p.x,BASE,127)
     d.icon("薯条",p.x+94,BASE-55,92,false,.18)
     if(g.local[19]&&g.local[19]<.83){
       const u=ease(g.local[19]/.83)
       d.icon(g.local[18]===2?"芝士酱":"番茄酱",p.x+(g.local[18]===2?251:-251)*(1-u),312-106*Math.sin(Math.PI*u),83-44*u)
     }
     return true
   }
   if(p.id==="mate"){
      if(g.phase==="celebrate"||g.phase==="finish")return true
      d.feet(g.story[1]?"弥月庆贺":"弥月伸手",p.x,BASE,p.size,true)
      const u=ease(g.local[6]/.38)
      d.icon(!g.story[1]?"同色糖果":g.story[1]===1?"怪味糖果":"烤棉花糖味",p.x-69,BASE-76-59*u,68,false,-.38)
      return true
   }
   return false
 },
 under(d,g){
   if(g.underground)return
   const v=g.local
   if(g.p.x>2854)return

   if(v[1]&&g.p.x<2678){
     for(let i=0;i<18;i++){
       const k=(v[0]*.55+i*.0881)%1
       d.fade(Math.sin(k*Math.PI)*.71,()=>d.star(1190+83*i,124+k*342,4+i%7,CREAM,k*tau))
     }
   }
 },
 hero(d,g){
    const t=g.local[6]
    if(g.underground||t<=0||t>1.03||g.journal.skin!==0||!g.p.ground)return false
    const key=t<.42?"小岁尝糖":g.story[1]===1?"小岁大笑":"小岁嫌弃"
    d.feet(key,g.p.x,g.p.y,g.p.power?120:94,g.p.face<0)
    return true
 },
 foreground(d,g){
   if(g.underground||g.p.x>2854||g.phase!=="run")return
   const v=g.local,x=86,y=g.team?154:128
   const txt=g.story[0]?(g.p.x>1280?"＋"+Math.ceil(30-v[2])+" 秒":"02:00"):"01:30"
   d.badge(x-67,y-19,134,39,pauseSweets(g)?AQUA:CREAM,INK,3,19)
   d.icon("倒计时秒表",x-45,y,39,false,.18*Math.sin(v[0]*4))
   d.label(txt,x+15,y,21,INK)
 },
 bonus:g=>"定格落地 "+g.bonus+" / 5",
}
meet.push(extra)
