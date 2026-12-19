import { BASE,Plan,ease,seek,bound,tau } from "./world"
import { type EpisodeScript,speak,unlock,popItem,depart,holdFrame,focusNear } from "./episode"
import { indicator,halo } from "./scene"
import { INK,CREAM,GOLD,RED,AQUA } from "./paper"

const dinner:EpisodeScript={
 map(){
   const a=new Plan(12,4600)
   a.ground(0,1539,"counter")
   a.prop("干锅",256,BASE,118)
   a.power(387)
   a.tile(589,339,191,"hold","shelf","smell")
   a.tile(842,227,185,"hold","shelf","smell")
   a.arc(531,304,7,389,51,-117)
   a.mark(1,973,165,"pepper")
   a.tile(1209,365,168,"spring","towel","fan")
   a.wall(1492,"chimney","shelf")
   a.row(1345,137,4,53,5)
   a.ground(1629,2477,"brass")
   a.enemy("chili-blob",1737,1954,BASE,"hop",84)
   a.stamp(2020)
   a.power(2107,BASE-36,"pepper")
   a.tile(2198,327,154,"ledge","sticks")
   a.mark(2,2279,208,"ladle")
   a.tile(2495,253,162,"lift","shelf").rideY=96
   a.arc(2356,244,7,357,52,89)
   a.ground(2759,4600,"counter")
   a.tile(2920,317,200,"hold","brass","dome0")
   a.tile(3292,317,200,"hold","brass","dome1")
   a.stamp(2877)
   a.mark(3,3391,223,"辣子鸡")
   a.wall(3618,"smell")
   a.flagStairs(undefined,"sticks")
   a.prop("干锅",4491,BASE,151)
   a.cellar(1910,2155,r=>{
      r.prop("饼干岁",544,BASE,83)
      r.prop("干锅",751,BASE,148)
      r.tile(318,354,118,"spring","sticks")
      r.row(331,271,3)
      r.steps([[565,243,224]],"shelf")
      r.loot("letter",673,154,"辣子鸡")
      r.say(672,140,"到底是辣子鸡，还是干锅排骨？","小红帽6",547)
   },"hotpot")
   return a.route
 },
 cupboard:"找找妈妈的锅",
 task(g){
    if(!g.story[0])return "跟着香味，踩上排风口"
    if(!g.story[1]||!g.story[2])return "踩锅盖，找出辣子鸡"
    return "两锅居然是一个味！"
 },
 goal:g=>!!g.story[2]&&!!g.story[1],
 focus(g,x){return !g.story[2]||!g.story[1]?focusNear(g,x,3210,3024,3563):x},
 tile(g,q,dt){
   if(q.id==="chimney"&&g.story[0])q.visible=false
   if(q.id==="smell"&&q.form==="gate"&&g.story[1]&&g.story[2])q.visible=false
   if(q.id.startsWith("dome")){
     q.y=seek(q.y,g.story[Number(q.id.slice(-1))+1]?395:317,dt*412)
   }
 },
 land(g,q){
   if(q.id==="fan")unlock(g,0,"pepper","找到了！")
   if(q.id.startsWith("dome")){
     const i=Number(q.id.slice(-1))
     if(!g.story[1+i]){
       g.story[1+i]=1;g.score+=225;g.local[i]=.001
       g.cue("hot");g.burst(q.x+100,q.y,GOLD,19);g.punch(.07,6)
       depart(g,g.p.vx,-583)
       if(g.story[2-i]){g.bonus=2;g.note([622,587,523,392],.13)}
     }
   }
 },
 advance(g,dt){
   if(g.underground)return
   const {x}=g.p
   if(x<435)speak(g,0)
   else if(x<1002)speak(g,1,"heart")
   else if(x<1660)speak(g,2)
   if(x>2844){
      if(!g.story[1]&&!g.story[2])g.prompt("闻着就是这一家，开盖！","小红帽7")
      else if(g.story[1]&&g.story[2])g.prompt("妈，这两锅怎么一个味啊！","小红帽6")
      else g.prompt(g.story[1]?"右边呢？":"左边再试一口？","饼干岁")
   }
   for(let i=0;i<2;i++)if(g.local[i])g.local[i]+=dt
 },
 surface(d,g,q){
   if(q.id==="fan"){d.art(g.story[0]?"起风排风口":"排风口",q.x,q.y-1,q.w,39);return true}
   if(q.id==="chimney"||q.id==="smell"&&q.form==="gate"){
      d.line([q.x+18,64,q.x+18,BASE],INK,24)
      d.line([q.x+18,64,q.x+18,BASE],"#ff9b46",15)
      for(let i=0;i<3;i++)d.icon("pepper",q.x+21,148+i*81,73,false,Math.sin(i+g.t*3)*.2)
      return true
   }
   if(!q.id.startsWith("dome"))return false
   const i=Number(q.id.slice(-1)),x=q.x+q.w*.5,n=g.local[i],open=g.story[1+i]
   d.feet(i?"辣子鸡":"干锅",x,BASE,113)
   if(!open||n>0&&n<.45)d.icon("锅盖",x+(i?1:-1)*n*416,337-Math.sin(Math.PI*n*1.9)*157,204,false,(i?1:-1)*n*7)
   if(open){
      const height=233+5*Math.sin(g.t*3+i)
      for(let j=0;j<4;j++){
        const phase=(g.t*.68+j*.25)%1
        d.fade(1-phase,()=>d.ellipse(x+Math.cos(9*phase+i)*31,335-phase*157,phase*21+17,28,"#ffefe4b6"))
      }
      const tag=x+(i?1:-1)*126
      d.badge(tag-60,height,120,36,AQUA,INK,2,17)
      d.label("干锅味！",tag,height+18,19)
   }else indicator(d,x,214+7*Math.sin(g.t*6))
   return true
 },
 under(d,g){
   if(g.underground)return
   for(let i=0;i<29;i++){
     const x=391+(i*139+213*g.t)%2656
     if(!g.seen(x))continue
     const y=295-97*Math.sin((x-460)*.0041)+Math.cos(g.t+i)*22
     d.star(x,y,4+(i%3)*2,CREAM,g.t)
   }
   for(const [i,x] of [529,840,1229].entries()){
     const y=[327,207,279][i]
     d.badge(x-13,y-118,88,39,RED,INK,3,7)
     d.label((i+1)+" 楼",x+31,y-98,18,CREAM)
   }
 },
}
export const kitchen:EpisodeScript[]=[dinner]

const tea:EpisodeScript={
 map(){
   const a=new Plan(13,4760)
   a.ground(0,946)
   a.power(408)
   a.prop("奶茶",246,BASE,155)
   a.row(515,366,5,57,-11)
   a.tile(730,337,173,"hold","towel","straw")
   a.mark(1,817,136,"短吸管")
   a.wall(989,"lid","towel",279)
   a.steps([[1100,258,169],[1353,329,147]],"wrapper")
   a.arc(984,145,6,313,53,118)
   a.ground(1579,2239,"towel")
   a.enemy("milk-tea",1645,1807,BASE,"hop",76)
   a.stamp(1875)
   a.power(2017,BASE-32,"pepper")
   a.tile(2135,321,153,"hold","towel","straw2")
   a.mark(2,2388,146,"伸缩吸管")
   a.tile(2476,285,228,"lift","wrapper").rideX=94
   a.row(2513,221,4)
   a.ground(2810,4760)
   a.prop("奶茶",3364,BASE,230,"","cup")
   a.tile(2994,319,177,"hold","wrapper","tip")
   a.wall(3664,"jelly")
   a.stamp(3784)
   a.mark(3,3889,276,"方块Q果")
   a.flagStairs(undefined,"wrapper")
   a.cellar(1960,2112,r=>{
      r.prop("筷子夹沙冰",634,BASE,164)
      r.tile(466,281,319,"ledge","sticks")
      r.loot("letter",624,173,"筷子夹沙冰")
      r.arc(229,354,5,321,105,-85)
      r.say(624,145,"没有勺，那就……筷子夹沙冰！","小红帽7",520)
   },"boba")
   return a.route
 },
 cupboard:"沙冰没有勺",
 task(g){
   const s=g.story
   if(!s[0])return "站在吸管上，它能拉长！"
   if(!s[2])return "踩杯把，倒出杯底的Q果"
   if(s[3]<3)return "捡到 Q 果   "+s[3]+" / 3"
   return "杯底也喝干净啦"
 },
 goal:g=>g.story[3]===3,
 focus(g,x){return g.story[3]<3?focusNear(g,x,3350,3104,3635,56):x},
 land(g,q){
   const s=g.story
   if(q.id==="straw"||q.id==="straw2"){
     const i=q.id==="straw"?0:1
     if(!s[i]){s[i]=1;g.cue("spring");g.punch(.026,2);g.word(q.x+121,q.y-142,"拉长！",AQUA,.91,"伸缩吸管")}
   }
   if(q.id==="tip"&&!s[2]){s[2]=1;g.note([659,494,392],.06);g.cue("splash");g.burst(3350,264,CREAM,14)}
 },
 tile(g,q,dt){
   const s=g.story
   if(q.id==="straw"||q.id==="straw2"){
      const i=q.id==="straw"?0:1
      const target=s[i]?174:q.originY
      q.y=dt?seek(q.y,target,dt*248):target
   }
   if(q.id==="lid"&&s[0]||q.id==="jelly"&&s[3]===3)q.visible=false
   if(q.id==="tip")q.y=seek(q.y,s[2]?387:319,dt*158)
 },
 advance(g,dt){
   if(g.underground)return
   const x=g.p.x,l=g.local,s=g.story
   if(x<666)speak(g,0)
   if(x>679&&x<1091)speak(g,1)
   if(x>1266&&x<1725)speak(g,2)
   if(g.standing?.id.startsWith("straw")&&g.standing.y>195&&g.direction>0)g.p.x-=268*dt
   if(s[0]===0&&x>910)g.prompt("← 先跳到吸管的顶端！","短吸管")
   if(x>3227&&!s[2])g.prompt("← 左边杯把往下踩！","饼干岁")
   if(s[2]){
     l[4]+=dt
     for(let i=0;i<3;i++){
       if(s[6+i])continue
       const f=pearl(l[4],i)
       if(!f.live)continue
       const byWing=g.team&&Math.hypot(f.x-g.buddy.x,f.y-g.buddy.y)<57
       if(Math.hypot(f.x-x,f.y-g.p.y+g.height*.5)<66||byWing){
         s[6+i]=1;s[3]++;g.cue("peanut");g.note([523,659+i*94],.063)
         if(l[4]<1.59+i*.2)g.bonus++
         g.burst(f.x,f.y,AQUA,2,"方块Q果",.95)
         g.burst(f.x,f.y,GOLD,8,"",.74)
         g.score+=160
         if(s[3]===3){g.cue("crown");g.punch(.074,3);g.banner("最后一口也不浪费！","奶茶")}
       }
     }
   }
 },
 surface(d,g,q){
   if(q.id==="tip"){
     const t=g.local[4],v=ease(t/.68)*(1-ease((t-2)/1.34))
     const ax=q.x+161,ay=q.y+16,dx=3290+18*v-ax,dy=345-35*v-ay
     const len=Math.hypot(dx,dy),w=Math.sqrt(len*len-196)/.82
     d.c.save()
     d.c.translate(ax,ay);d.c.rotate(Math.atan2(dy,dx)-Math.asin(14/len))
     d.art("杯把接头",-.106*w,-16,w,42)
     d.c.restore()
     d.art("杯把",q.x,q.y-5,q.w,42)
     return true
   }
   if(q.id==="lid"||q.id==="jelly"){
     d.box(q.x+10,q.y-42,18,BASE-q.y+42,"#b84771",6,INK,2.5)
     d.circleArt(q.id==="lid"?"短吸管":"方块Q果",q.x+18,214,40,GOLD)
     return true
   }
   if(q.id==="straw"||q.id==="straw2"){
     const x=q.x+q.w/2
     d.feet("奶茶",x,553,177)
     d.art("伸缩吸管",x-30,q.y+6,60,396-q.y)
     d.art("奶茶杯盖",q.x,q.y-2,q.w,36)
     if(q.y>220)indicator(d,x,q.y-72+4*Math.sin(g.t*6))
     return true
   }
   return false
 },
 prop(d,g,p){
   if(p.id!=="cup")return false
   const v=ease(g.local[4]/.68)*(1-ease((g.local[4]-2)/1.34))
   d.pin("奶茶",3353+42*v,314-35*v,229,false,v*1.82)
   if(!g.story[2])indicator(d,3081,225+4*Math.sin(g.t*6))
   return true
 },
 above(d,g){
   if(g.underground||!g.story[2])return
   for(let i=0;i<3;i++){
      const f=pearl(g.local[4],i)
      if(!f.live||g.story[6+i])continue
      halo(d,f.x,f.y,48,AQUA)
      d.icon("方块Q果",f.x,f.y,53,false,(i%2?-1:1)*g.t*1.91)
   }
 },
 reward:g=>g.bonus?g.episode.reward:"我把吸管拉得比人都高，最后还是得蹲下捡。",
 bonus:g=>"空中拦截  "+g.bonus+" / 3",
}
function pearl(time:number,i:number){
 const t=time-.45-i*.236,u=bound(t/.85,0,1),rest=Math.max(0,t-.85)
 return {live:t>0,x:3458+[-250,-55,131][i]*u,y:252+136*u-u*(1-u)*(424-i*45)-Math.abs(Math.sin(rest*5))*56*Math.exp(-rest*1.32)}
}
kitchen.push(tea)

// The ninth prawn is a rally, with readable incoming arcs and an unlimited retry.
// Each miss lands on the plate. The next throw waits if both players walk off.
const throws=[2666,2842,2733]
const relay:EpisodeScript={
 map(){
   const a=new Plan(14,4290)
   a.ground(0,733,"brass")
   a.power(299)
   a.prop("九只小龙虾",503,BASE,163)
   a.prop("九虾菜单",629,BASE,114)
   a.tile(676,320,163,"ledge","sticks")
   a.mark(1,723,232,"九虾菜单")
   a.tile(919,258,214,"hold","brass","portion0")
   a.row(945,213,4,52)
   a.ground(1197,1635,"counter")
   a.enemy("chili-blob",1251,1479,BASE,"hop",72)
   a.stamp(1553)
   a.lift(1711,331,203,0,-98,3.5,"brass",.33,"portion1")
   a.row(1740,190,4,48)
   a.mark(2,2017,228,"四只小龙虾")
   a.ground(2134,4290,"brass")
   a.power(2166,BASE-40,"pepper")
   a.wall(3069,"share")
   a.stamp(3196)
   a.mark(3,3418,263,"筷子夹小龙虾")
   a.flagStairs(undefined,"sticks")
   a.prop("空虾盘",4175,BASE,110)
   a.cellar(2262,2443,r=>{
     r.prop("九虾菜单",624,BASE,202)
     for(let i=0;i<3;i++)r.row(414,194+i*91,3,212)
     r.tile(343,268,167,"ledge","sticks")
     r.tile(738,268,166,"ledge","sticks")
     r.loot("letter",624,110,"小龙虾")
     r.say(621,118,"以为十只？一只一只数数看。","栞栞",499)
   },"shrimp")
   return a.route
 },
 cupboard:"九个格子，对得上吗？",
 task:g=>g.story[0]>=3?"这一只，一人一半！":g.p.x<2160?"我四只，你四只，怎么还剩？":"跳起来，让给栞栞！   "+g.story[0]+" / 3",
 goal:g=>g.story[0]>=3,
 focus(g,x){return g.story[0]>=3&&g.local[1]<=0?x:focusNear(g,x,2828,2592,3106,44)},
 tile(g,q){if(q.id==="share"&&g.story[0]>=3&&g.local[1]<=0)q.visible=false},
 advance(g,dt){
   if(g.underground)return
   const {p,local:v,story:s}=g
   if(p.x<631)speak(g,0)
   else if(p.x<1329)speak(g,1)
   else if(p.x<2039)speak(g,2)
   v[1]=Math.max(0,v[1]-dt)
   if(s[0]>=3){
      v[8]+=dt
      if(v[8]>.63&&v[8]-dt<=.63){g.cue("heart");g.burst(2956,306,GOLD,14)}
      if(p.x<3509&&v[8]>.78)g.prompt("半只也算一只，两个人都吃到啦。","栞栞庆贺")
      return
   }
   if(p.x<2450)return
   const i=s[0],tx=throws[i],delay=[1.26,1.05,.94][i]+Math.min(.48,v[6]*.16)
   if(v[1]>0){
      g.prompt(i===1?"还是你吃吧！":"这只真的给你！","栞栞伸手")
      return
   }
   if(p.x<2526){g.prompt("她又给夹回来了！","小红帽6");return}
   v[0]+=dt
   const u=bound((v[0]-.33)/delay,0,1)
   v[2]=2961+(tx-2961)*u
   v[3]=294-(i===1?32:0)*u-Math.sin(Math.PI*u)*(i===1?140:113)
   if(u>=1)v[3]+=12*Math.sin((v[0]-delay-.33)*9)
   const assist=g.team&&g.buddy.hp>0&&Math.hypot(g.buddy.x-v[2],g.buddy.y-v[3])<56
   const hit=!p.ground&&Math.abs(p.x-v[2])<75&&Math.abs(p.y-g.height*.58-v[3])<70
   if(u>.34&&(hit||assist)){
      s[0]++;v[0]=0;v[1]=.65
      if(!v[6])g.bonus++
      v[6]=0;g.cue("prawn"+i);g.score+=350
      g.burst(v[2],v[3],GOLD,12);g.punch(.04,4)
      g.word(v[2]-54,v[3]-91,["你吃！","你吃嘛！","一人一半！"][i],CREAM,.73,"小龙虾")
      if(i===2){g.cue("win");g.burst(3008,266,RED,27)}
   }else if(v[0]>delay+1.02){
      v[0]=0;v[6]++;g.cue("box")
      g.burst(tx,349,CREAM,7);g.word(tx,260,"再夹一次！",AQUA,.85,"空筷子")
   }else if(!i||v[6])g.prompt(v[6]?"光圈正上方，跳一下！":"跳起来，把第九只夹回去。",g.team?"小鸟岁飞":"空筷子")
 },
 surface(d,g,q){
    if(q.id==="share")return true
    if(!q.id.startsWith("portion"))return false
    d.feet("四只小龙虾",q.x+q.w*.5,q.y+91,130)
    d.art("sticks",q.x-6,q.y,q.w+12,20)
    return true
 },
 above(d,g){
   if(g.underground||!g.seen(2810,366))return
   const i=g.story[0],v=g.local,u=1-v[1]/.65
   d.feet(i===3&&v[8]>.64?"栞栞庆贺":"栞栞伸手",3036,BASE,195,true,.04*Math.sin(g.t*3))
   d.feet("空虾盘",2875,447,117)
   if(v[8]>.61&&v[8]<1.57){
      const t=ease((v[8]-.61)/.96)
      for(const [x,y] of [[g.p.x,g.p.y-61],[3042,336]])d.icon("heart",2956+(x-2956)*t,294+(y-294)*t-86*Math.sin(t*Math.PI),50-19*t)
   }
   if(i<3){
     const x=throws[i]
     d.ellipse(x,BASE-3,65,11,"#ffde60b7",CREAM,2.4)
     d.ellipse(x,BASE-3,53+4*Math.sin(9*g.t),7,"#bd4932",GOLD,1.9)
     indicator(d,x,355+Math.sin(g.t*7)*5,Math.PI,GOLD,.86)
     for(let j=0;j<8;j++){
        const t=j*.12
        d.ellipse(2961+(x-2961)*t,294-(i===1?32:0)*t-Math.sin(t*Math.PI)*(i===1?140:113),3,3,CREAM,INK,1.4)
     }
     if(g.p.x>2490)d.icon("空筷子",g.p.x+27,g.p.y-g.height*.57,73,true,-1.72)
   }
   if(v[1]>0||i<3){
      const x=v[1]>0?v[2]+(2961-v[2])*u:g.p.x>2526&&v[0]?v[2]:2961
      const y=v[1]>0?v[3]+(294-v[3])*u-116*Math.sin(u*Math.PI):v[0]?v[3]:294
      halo(d,x,y,48,CREAM);d.icon("小龙虾",x,y,76,v[1]>0,.36*Math.cos(g.t*8))
   }
 },
 bonus:g=>"一次夹回 "+g.bonus+" / 3",
}
kitchen.push(relay)

const smears=[[2768,338],[2994,252]]
const ice:EpisodeScript={
 map(){
   const a=new Plan(15,4450)
   a.ground(0,705)
   a.prop("翻盖手机",294,BASE,105)
   a.power(404)
   a.loot("story",576,369,"巧克力脆皮雪糕",0,"ice")
   a.tile(775,345,187,"ice","wrapper","shell0")
   a.tile(1056,262,187,"ice","wrapper","shell1")
   a.tile(1324,313,187,"ice","wrapper","shell2")
   a.arc(787,296,9,647,92,-46)
   a.mark(1,1138,122,"巧克力脆皮雪糕")
   a.ground(1596,3560,"counter")
   a.enemy("truffle",1680,1888,BASE,"walk",78)
   a.stamp(1998)
   a.mark(2,2166,270,"翻盖手机")
   a.power(2303,BASE-35,"pepper")
   a.row(2364,372,4)
   smears.forEach(([x,y],i)=>a.tile(x-86,y,172,"hold","wrapper","drip"+i))
   a.wall(3337,"glass")
   a.mark(3,3180,144,"一勺雪糕")
   a.stamp(3468)
   a.arc(3514,345,6,287,75,-49)
   a.tile(3626,352,175,"ice","wrapper","shell3")
   a.tile(3835,258,152,"ice","wrapper","shell4")
   a.ground(3874,4450,"brass")
   a.row(3932,196,4,51,-7)
   a.cellar(2079,2257,r=>{
      r.prop("饼干岁打盹",371,BASE,114)
      r.prop("一勺雪糕",621,BASE,146)
      r.tile(449,317,180,"lift","brass").rideY=-67
      r.tile(829,342,152,"spring","wrapper")
      r.loot("letter",630,162,"heart")
      r.row(752,268,4,43)
      r.say(620,166,"嘘，第一口留给谁？","小红帽0",512)
   },"ice-pop")
   return a.route
 },
 cupboard:"把最好的一口先存起来",
 task(g){
   const s=g.story
   if(s[3])return "第一口，给屏幕那边的你。"
   if(s[2])return "踩着奶印，跳到饼干岁身边"
   if(g.p.x<2080)return "咔嚓！巧克力底下还有一层"
   return "往玻璃上蹭两下   "+(s[1]?"1":"0")+" / 2"
 },
 take(g,q){g.story[0]=1;popItem(g,q,"先别咬！")},
 goal:g=>!!g.story[3],
 focus:gIceFocus,
 land(g,q){
    if(!q.id.startsWith("shell"))return
    const i=Number(q.id.slice(-1))
    if(!g.story[6+i]){
       g.story[6+i]=1;g.local[6+i]=.001;g.punch(.033,4);g.cue("snap")
       g.burst(q.x+97,q.y,"#793433",14)
       g.burst(q.x+97,q.y+11,CREAM,16)
       if(i===0)g.word(q.x+18,q.y-137,"脆的！",GOLD,.84)
    }
 },
 tile(g,q,dt){
    if(q.id==="glass"&&g.story[3])q.visible=false
    if(q.id.startsWith("drip")&&!g.story[1+Number(q.id.slice(-1))])q.visible=false
    if(q.id.startsWith("shell")){
       const i=Number(q.id.slice(-1))
       q.y=seek(q.y,q.originY+(g.story[6+i]?22:0),dt*228)
    }
 },
 advance(g,dt){
    if(g.underground)return
    const {p,local:v,story:s}=g
    for(let i=0;i<=4;i++)if(v[6+i])v[6+i]+=dt
    if(p.x>2420&&!s[0])s[0]=1
    if(p.x>1990&&p.x<2480)speak(g,0)
    if(p.x>=2480&&p.x<3470){
      if(!s[1])speak(g,1)
      else if(!s[2])speak(g,2)
      else if(!s[3])g.prompt("别擦！我能踩着它过去。","小红帽7")
      else g.prompt("……好甜。","饼干岁赞")
    }
    for(let i=0;i<2;i++){
       if(s[i+1]||!s[i])continue
       const [x,y]=smears[i]
       const wing=g.team&&g.buddy.hp>0&&Math.hypot(g.buddy.x-x,g.buddy.y-y)<63
       if(wing||!p.ground&&Math.abs(p.x-x)<104&&p.y-g.height<y+34&&p.y>y-91){
         s[1+i]=1;v[i]=.001;g.burst(x,y,CREAM,20);g.cue("splash")
         g.note([740+i*99,987+i*165],.086);g.score+=280;g.punch(.037,3)
         if(!i)v[4]=.001
       }
    }
    for(let i=0;i<2;i++)if(v[i])v[i]+=dt
    if(v[4])v[4]+=dt
    if(s[2]&&!s[3]&&Math.abs(p.x-3205)<101&&p.y<283){
       s[3]=1;v[2]=.001;v[3]=p.x;v[5]=p.y-g.height*.5;g.score+=640
       g.bonus=v[4]<2.18?1:0;g.cue("heart");g.note([659,784,987,1318],.08);g.punch(.14,3)
       g.burst(3220,233,CREAM,31);g.banner("我最喜欢的那一口，给你！","小红帽7",1.52)
    }
    if(v[2])v[2]+=dt
 },
 under(d,g){
    if(g.underground||!g.seen(2971,478))return
    const s=g.story,v=g.local
    d.box(2550,74,810,407,"#161733",31,INK,7)
    d.box(2569,93,772,354,d.grad(91,340,"#6c5a9a","#f38fa1"),18,"#e4aea0",4)
    for(let i=0;i<20;i++){
       const k=i*511.029,t=g.t
       const tx=2608+Math.floor(k%697)
       d.star(tx,121+Math.floor(k*2.31%277),4+i%3,CREAM,t+i)
    }
    d.box(2611,125,112,32,RED,15,INK,2)
    d.ellipse(2627,141,6,6,CREAM)
    d.label("直播中",2676,141,18,CREAM)
    d.circleArt(s[3]?"饼干岁赞":"饼干岁惊",3224,250,74,s[3]?GOLD:CREAM)
    if(s[3]){
       const u=v[2]?ease(v[2]/.53):1
       if(u<1)d.icon("一勺雪糕",v[3]+(3224-v[3])*u,v[5]+(258-v[5])*u-48*Math.sin(Math.PI*u),73*(1-u*.7),false,-.35+u)
       if(u>.44)d.icon("heart",3266,191-13*u,49,false,.25)
    }else if(s[2])indicator(d,3128,217+6*Math.sin(g.t*6),-Math.PI/2)
    for(const [i,[x,y]] of smears.entries()){
       if(s[i+1]||!s[i])continue
       const t=g.t*5
       d.ellipse(x,y-5,54+6*Math.sin(t),29,"#7dfaf666",CREAM,3)
       d.icon("雪糕白心",x,y-6,78,false,1.07+.21*Math.sin(t))
       indicator(d,x,y-83+4*Math.sin(t))
    }
 },
 surface(d,g,q){
   if(q.id==="glass")return true
   if(q.id.startsWith("drip")){
      const i=Number(q.id.slice(-1)),v=g.local[i]
      const scale=v?.53+.47*ease(v/.16):1
      d.art("奶白痕",q.x+86-98*scale,q.y-9,196*scale,52)
      d.line([q.x+19,q.y+4,q.x+q.w-19,q.y+4],CREAM,5)
      return true
   }
   if(!q.id.startsWith("shell"))return false
   const i=Number(q.id.slice(-1)),m=g.story[6+i],key=m?"雪糕白心":"巧克力脆皮雪糕"
   const v=g.local[6+i]
   d.pin(key,q.x+q.w*.5,q.y+54,q.w+20,false,Math.PI/2)
   if(v>0&&v<.55){
     const u=v/.55
     for(let j=0;j<6;j++)d.box(q.x+2+j*34,q.y+257*u*u-u*(126+Math.sin(j)*23),18,15,"#713027",5,INK,2)
   }
   return true
 },
 above(d,g){
    if(!g.underground&&g.story[0]&&!g.story[3])d.icon(g.story[1]?"咬过一口":"巧克力脆皮雪糕",g.p.x+g.p.face*33,g.p.y-41,69,false,.4*g.p.face)
 },
 bonus:g=>g.bonus?"两道奶印，一气呵成":"好吃的要一起吃",
}
function gIceFocus(g:import("./engine").Run,x:number){
 return g.story[3]?x:focusNear(g,x,2942,2690,3362,62)
}
kitchen.push(ice)
