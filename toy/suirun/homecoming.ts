import { Plan,BASE,seek,bound,ease,tau } from "./world"
import { type EpisodeScript, depart, holdFrame, unlock, speak, focusNear, popItem } from "./episode"
import { AQUA, GOLD, CREAM, RED, INK, type Paper } from "./paper"
import { suits } from "./story"
import type { Run } from "./engine"
import { halo, indicator } from "./scene"

export const homecoming:EpisodeScript[]=[]

const pantry=["黄油","棉花糖","花生"]
const ingredients=[[1747,326],[2219,266],[2016,172]]
const bottom=(x:number,wok:boolean)=>wok?421-123*Math.pow((bound(x,1617,2357)-1987)/370,2):366
function toss(g:Run,i:number){
   const {story:s,local:v}=g
   if(i!==s[0])return
   const q=g.area.items.find(a=>a.id==="ingredient"+i)
   if(!q)return
   popItem(g,q)
   s[0]++;g.cpStory[0]=s[0]
   v[2+i]=.001;g.burst(q.x,q.y,GOLD,13)
   g.cue(["splash","spring","peanut"][i])
   g.note([392+i*98,493+i*98,587+i*99],.073)
   if(i===0)v[8]=.001
   if(i===1){g.p.vy=Math.min(-514,g.p.vy);g.p.ground=false;g.edge=0;g.standing=undefined;g.ceiling=.21;g.p.jumps=1;g.p.airtime=0}
   if(i===2){
      g.bonus=v[8]&&v[8]<2.96?1:0
      g.punch(.11,6);g.cue("crown");g.score+=710
      g.banner("等一等，怎么只出了一颗？！","饼干岁惊")
   }
}
const wok:EpisodeScript={
 map(){
   const a=new Plan(28,4170)
   a.ground(0,1502,"counter")
   a.power(323)
   a.prop("饼干岁",514,BASE,105)
   a.tile(621,336,224,"hold","brass","flat")
   a.tile(947,244,229,"hold","brass","wok")
   a.mark(1,727,232,"刮刀")
   a.row(917,177,5,59)
   a.wall(1256,"choose")
   a.stamp(1341)
   a.tile(1617,366,740,"ice","brass","pan")
   ingredients.forEach(([x,y],i)=>a.loot("story",x,y,pantry[i],0,"ingredient"+i))
   a.mark(2,2268,140,"铁锅")
   a.wall(2384,"mix")
   a.tile(2320,305,464,"hold","nougat-bar","giant")
   a.arc(2405,242,7,441,74,73)
   a.ground(2796,4170,"brass")
   a.stamp(2894)
   a.power(3005,BASE-34,"pepper")
   a.enemy("chili-blob",3118,3251,BASE,"slide",84)
   a.tile(3308,331,188,"ledge","nougat-bar")
   a.mark(3,3396,242,"大牛轧糖")
   a.tile(3609,249,170,"ledge","nougat-bar")
   a.row(3638,188,6,47,-4)
   a.cellar(3067,3480,r=>{
       r.prop("辣子鸡",398,BASE,172)
       r.prop("铁锅",830,BASE,148)
       r.tile(341,269,192,"hold","brass")
       r.tile(798,314,173,"hold","brass")
       r.loot("letter",648,139,"辣子鸡")
       r.row(342,199,4);r.row(792,264,4)
       r.say(596,144,"花生味里，怎么还有一点辣？","饼干岁惊",571)
   },"galley")
   return a.route
 },
 cupboard:"铁锅上回炒的菜",
 task(g){
    const s=g.story
    if(!s[1])return "往锅沿跳，选平底锅或铁锅"
    if(s[0]<3)return (s[1]===2?"大铁锅":"平底锅")+" · 碰一下"+pantry[s[0]]+"   "+s[0]+" / 3"
    return "一块这么大，刚好铺路！"
 },
 goal:g=>g.story[0]===3,
 focus(g,x){
   if(g.story[0]===3)return x
   if(g.p.x<1386)return !g.story[1]?focusNear(g,x,911,726,1235,69):x
   return focusNear(g,x,1991,1701,2394,132)
 },
 shows(g,q){
    return !q.id.startsWith("ingredient")||g.story[1]!==0&&q.id==="ingredient"+g.story[0]
 },
 take(g,q){if(q.id.startsWith("ingredient"))toss(g,Number(q.id.slice(-1)))},
 land(g,q){
   if(q.id!=="flat"&&q.id!=="wok"||g.story[0])return
   const n=q.id==="wok"?2:1
   if(g.story[1]===n)return
   g.story[1]=n;g.cpStory[1]=n
   g.cue("bonk");g.burst(g.p.x,g.p.y,AQUA,14)
   g.word(q.x+94,q.y-71,n===2?"炒菜锅！":"平底锅！",GOLD,.94)
 },
 tile(g,q){
   const s=g.story
   if(q.id==="choose"&&s[1]||q.id==="mix"&&s[0]===3)q.visible=false
   if(q.id==="pan")q.y=bottom(g.p.x,s[1]===2)
   if(q.id==="giant")q.visible=s[0]===3
 },
 advance(g,dt){
   if(g.underground)return
   const {p,story:s,local:v}=g
   if(p.x<508)speak(g,0)
   else if(p.x<883)speak(g,1)
   else if(p.x<1354)speak(g,2)
   if(p.x>1098&&!s[1])g.prompt("← 要踩到锅沿才能选中哦。","铁锅")
   for(let i=2;i<=8;i++)if(v[i])v[i]+=dt
   if(s[0]<3&&s[1]){
     if(g.standing?.id==="pan"&&s[1]===2){
        p.vx=bound(p.vx+(1987-p.x)*3*dt,-409,409)
     }
     const [x,y]=ingredients[s[0]]
     if(p.x>1611&&Math.abs(p.x-x)>142){
        const hint=s[0]===0?"黄油先化开。":s[0]===1?"再揉进棉花糖。":"这回一定做花生味的！"
        g.prompt((x<p.x?"← ":"→ ")+hint,pantry[s[0]])
     }
     if(g.team&&g.buddy.hp&&Math.hypot(x-g.buddy.x,y-g.buddy.y)<66)toss(g,s[0])
   }
 },
 surface(d,g,q){
    const {story:s,local:v}=g
    if(q.id==="flat"||q.id==="wok"){
       const n=q.id==="flat"?1:2,x=q.x+q.w*.5
       if(s[1]===n)halo(d,x,q.y+31,130,GOLD)
       d.art(n===1?"平底锅":"铁锅",q.x-15,q.y-27,q.w+35,136)
       d.badge(x-59,q.y+23,118,36,s[1]===n?AQUA:CREAM,INK,2,16)
       d.label((s[1]===n?"✓ ":"")+(n===1?"平底锅":"大铁锅"),x,q.y+42,18)
       if(!s[1])indicator(d,x,q.y-67+Math.sin(g.t*6)*5)
       return true
    }
    if(q.id==="choose"||q.id==="mix"){
       d.box(q.x,63,36,399,"#a32c37",15,INK,4)
       d.icon("刮刀",q.x+19,230,154,false,-.67)
       return true
    }
    if(q.id==="pan"){
       const wokTop=s[1]===2
       const curve:number[]=[]
       for(let k=0;k<=64;k++){
          const x=1617+740*k/64
          curve.push(x,bottom(x,wokTop)+8)
       }
       d.line([2346,curve[curve.length-1]+17,2542,236],INK,42)
       d.line([2346,curve[curve.length-1]+17,2542,236],"#e34332",25)
       d.line(curve.concat([2345,503,2283,562,1696,562,1625,503]),INK,7,"#442939",true)
       d.line(curve,"#ae8173",14);d.line(curve,"#fce6d0",6)
       if(s[0]){
          const tint=s[0]>1?CREAM:"#ffd35d"
          const top=curve.map((val,i)=>i%2?val-4+Math.sin(g.t*4+i*.66)*5:val)
          d.line(top,tint,s[0]===1?14:27)
          for(let j=0;j<12;j++){
            const x=1707+j*47,phase=(g.t*.72+j*.723)%1
            d.fade((1-phase)*.82,()=>d.ellipse(x,bottom(x,wokTop)-phase*71,6+phase*12,12+phase*12,tint))
          }
       }
       return true
    }
    if(q.id==="giant"){
       const u=v[4]?ease(v[4]/.62):1
       d.art("大牛轧糖",q.x-6-(1-u)*128,q.y-24+42*(1-u),q.w*(.55+u*.52),169)
       d.fade(.5+.5*u,()=>d.art("nougat-bar",q.x,q.y,q.w,30))
       return true
    }
    return false
 },
 above(d,g){
    if(g.underground||!g.seen(1977,569))return
    for(let i=0;i<3;i++){
       const t=g.local[2+i]
       if(t>0&&t<.61){
          const [x,y]=ingredients[i],u=t/.61
          d.icon(pantry[i],x+u*(1993-x),y+u*(383-y)-85*Math.sin(u*Math.PI),102-u*37,false,u*tau)
       }
    }
    if(g.story[0]<3&&g.standing?.id==="pan")d.icon("刮刀",g.p.x+g.p.face*36,g.p.y-41,91,g.p.face<0,.18*Math.sin(g.t*6))
 },
 postcard(d,g,x,y,w,h){
    const k=Math.min(w*.944,h*1.275)
    d.icon("小岁和王子抱糖",x+w*.5,y+h*.584,k)
    d.icon(g.story[1]===2?"铁锅":"平底锅",x+w*.76,y+h*.193,k*.31,false,-.27)

 },
 bonus:g=>(g.story[1]===1?"平底锅":"大铁锅")+(g.bonus?" · 一口气出锅":" · 花生味"),
}
homecoming.push(wok)

// A page from the bird's story. For the duration of this page the player
// controls the little biscuit. The crown stays behind on the low branch.
const canopies=[[1519,241],[2162,393],[2799,239]]
const hoops=[[1142,345],[1757,189],[2444,344],[3103,182]]
function inFlight(g:Run){
   return !g.underground&&!!g.story[0]&&!g.story[1]
}
const woodland:EpisodeScript={
 map(){
   const a=new Plan(29,4640)
   a.ground(0,989,"shelf")
   a.prop("饼干岁",344,BASE,114,"","royal")
   a.power(485)
   a.prop("树屋",745,BASE,235)
   a.prop("森林树枝",855,302,108)
   a.stamp(906)
   a.row(976,365,3,48,-10)
   a.mark(1,1243,263,"森林树枝")
   a.arc(1363,243,6,325,41,-28)
   a.mark(2,1908,228,"小鸟岁飞")
   a.row(1993,256,5,54,27)
   a.row(2577,333,6,42,-18)
   a.mark(3,3089,195,"无冠饼干岁")
   a.ground(3298,3820,"shelf")
   a.stamp(3431)
   a.power(3549,BASE-34,"pepper")
   a.tile(3896,319,196,"hold","shelf","oak")
   a.tile(4146,224,136,"hold","shelf","oak")
   a.arc(3824,304,10,505,116,-87)
   a.ground(4120,4640,"shelf")
   a.cellar(3528,3744,r=>{
      r.prop("小屋亮灯",613,BASE,223)
      r.prop("无冠饼干岁",464,BASE,94)
      r.prop("小鸟岁",744,BASE,86,"","",true)
      r.tile(280,309,202,"hold","shelf","oak")
      r.tile(784,309,202,"hold","shelf","oak")
      r.loot("letter",612,154,"树屋")
      r.row(354,222,4);r.row(766,222,4)
      r.say(625,174,"这里大家都住在树上，楼下没有卫兵。","小鸟岁",552)
   },"forest")
   return a.route
 },
 cupboard:"小鸟住在哪里",
 task(g){
   if(!g.story[0])return "把王冠挂在低枝上"
   if(g.story[1])return "上树屋吧，今天不当王子"
   return "→ 往前，按住跳升高，松开下降"
 },
 goal:g=>!!g.story[1],
 move(g,dt){
    if(!inFlight(g))return false
    const {local:v,story:s,p}=g
    const up=g.heldJump
    if(up&&!v[3]){g.cue("flutter");g.burst(p.x,p.y,CREAM,5)}
    v[3]=up?1:0
    p.inv-=dt;p.boost-=dt;p.stun-=dt
    p.face=g.direction||p.face
    const vx=seek(p.vx,g.direction*322,dt*1620)
    const vy=seek(p.vy,up?-304:g.pressedDown?524:211,dt*(up?1494:828))
    let x=bound(p.x+vx*dt,829,3373)
    let y=bound(p.y+vy*dt,151,461)
    for(let i=0;i<canopies.length;i++){
       const [xx,yy]=canopies[i]
       const low=yy+81,high=yy-35
       if(Math.abs(x-xx)<61){
           if(y>low||y<high){
              if(p.x<=xx-61)x=xx-61
              else if(p.x>=xx+61)x=xx+61
              else y=bound(y,high,low)
           }
       }
    }
    if(x>=3356){
       s[1]=1;v[9]=.001;g.note([587,659,880,1175],.085);g.cue("letter")
       g.p.x=3357;g.p.y=bound(y,272,BASE)
       depart(g,156,-292)
       return true
    }
    holdFrame(g,x,y,vx,y<=151||y>=461?0:vy)
    return true
 },
 advance(g,dt){
    if(g.underground)return
    const {p,local:v,story:s}=g
    if(p.x<364)speak(g,0)
    else if(p.x<602)speak(g,1)
    else if(p.x<932)speak(g,2)
    if(!s[0]&&p.x>808){
       s[0]=1;g.cpStory[0]=1;v[0]=.001
       holdFrame(g,p.x,385,p.vx,-228)
       g.note([740,587,440],.12);g.burst(p.x,299,GOLD,17)
       g.banner("这段路，交给小鸟和小饼干。","无冠饼干岁",1.39)
    }
    if(v[0])v[0]+=dt
    if(v[9])v[9]+=dt
    if(inFlight(g)){
        for(let i=0;i<hoops.length;i++){
           if(s[4+i])continue
           const [x,y]=hoops[i]
           const wing=g.team&&g.buddy.hp>0&&Math.hypot(g.buddy.x-x,g.buddy.y-y)<62
           if(wing||Math.hypot(p.x-x,p.y-36-y)<72){
              s[4+i]=1;g.cpStory[4+i]=1;g.score+=165;g.bonus++;g.note([493+i*98,740+i*147],.08)
              g.burst(x,y,CREAM,14)
           }
        }
        for(const [x,y] of canopies){
           if(p.x<x-15&&p.x>x-196){
              if(p.y>y+81)g.prompt("按住跳，往上飞一点。","小鸟岁飞")
              if(p.y<y-35)g.prompt("松开，钻到树枝下面。","小鸟岁")
           }
        }
    }
    if(s[1]&&p.x>3415&&p.x<4053)g.prompt("没有皇冠，我也认得你。","小红帽7")
 },
 surface(d,g,q){
    if(q.id!=="oak")return false
    d.art("森林树枝",q.x-15,q.y-21,q.w+22,89)
    return true
 },
 prop(d,g,p){
    if(p.id!=="royal")return false
    if(!g.story[0]){
       const x=bound(g.p.x+184,344,763)
       d.feet(g.p.x<289?"饼干岁":"饼干岁跑",x,BASE-Math.abs(Math.sin(g.t*13))*11,p.size)
    }else d.feet(suits[g.journal.skin]+7,722,BASE,118)
    return true
 },
 under(d,g){
    if(g.underground)return
    const {story:s,local:v}=g
    if(s[0]&&g.seen(891)){
       const u=v[0]?ease(v[0]/.69):1
       d.icon("王子皇冠",809+66*u,287-79*u-58*Math.sin(u*Math.PI),63,false,u*.21)
    }
    if(!s[0])d.icon("小鸟岁飞",827,222+12*Math.sin(g.t*7),84,true)
    if(!g.seen(2143,1495))return
    for(let i=0;i<canopies.length;i++){
       const [x,y]=canopies[i],low=y+81,hi=y-105
       const bark=(y1:number,y2:number)=>{
          d.box(x-42,y1,84,y2-y1,"#612e33",9,INK,5)
          for(let k=0;k<3;k++)d.line([x-26+k*21,y1+7,x-23+k*21,y2-5],"#b4613e",7)
       }
       bark(-256,hi-8);bark(low+18,855)
       d.art("森林树枝",x-101,low-17,239,121)
       d.c.save();d.c.translate(x,hi+29);d.c.rotate(Math.PI)
       d.art("森林树枝",-129,0,223,93);d.c.restore()
       for(let k=0;k<4;k++)d.star(x-89+k*47,y+Math.sin(k+g.t*3)*6,6,GOLD,.1,INK)
    }
    for(const [i,[x,y]] of hoops.entries()){
       if(g.story[4+i])continue
       halo(d,x,y,93,AQUA)
       d.ellipse(x,y,36,66,"#c3fff225",CREAM,7)
       d.ellipse(x,y,35,63,"",GOLD,3)
       d.star(x+19,y-56,12,CREAM,g.t)
    }
    if(g.seen(3416,445)){
       d.feet("小屋亮灯",3428,BASE,186)
       if(s[1]){
          const u=v[9]?ease(v[9]/.81):1
          d.feet(u<.91?"无冠饼干岁开心":"无冠饼干岁落地",3318+126*u,BASE-96*Math.sin(u*Math.PI),u<.91?84:69,false,-.1)
          d.pin("小鸟岁",3516,BASE-82,94,true)
       }
    }
 },
 hero(d,g){
    if(!inFlight(g))return false
    const {p}=g,flip=p.face<0,t=g.t
    const lift=g.heldJump?5*Math.sin(t*15):3*Math.sin(t*7)
    const lean=bound(p.vy*.0007,-.21,.18)
    const wingKeys=["展翅","停翅","滑翔","拍翅","滑翔","停翅"]
    const frame=g.heldJump?wingKeys[Math.floor(t*16)%6]:"滑翔"
    const mood=g.sparks.some(q=>q.color===CREAM)?"开心":p.vy>160?"摇晃":"悬空"
    d.c.save()
    d.c.translate(p.x,p.y+lift)
    d.c.rotate(lean*p.face)
    d.feet("无冠饼干岁"+mood,0,0,80,flip)
    d.pin("小鸟岁"+frame,30*p.face,-99,66,flip)
    d.c.restore()
    for(let j=0;j<4;j++)d.star(p.x-p.face*26-.069*j*p.vx,p.y-42-.026*j*p.vy+8*Math.sin(g.t*6+j),8-j,CREAM,t+j)
    return true
 },
 postcard(d,g,x,y,w,h){
   const k=Math.min(h,w)
   d.icon("树屋",x+w*.198,y+h*.32,k*.396)
   d.icon("小鸟牵手回家",x+w*.5,y+h*.566,Math.min(w*.962,h*1.48))
 },
 bonus:g=>"林间光圈  "+g.bonus+" / 4",
}
homecoming.push(woodland)

// The punchline at the checkpoint is the same passenger twice. The tandem
// stays outside. Its two riders come through on foot, fresh out of the mould.
const lineUp=[
 {art:"公交车",name:"两块钱的公交",cookie:false,reply:"公交车也要绕路！"},
 {art:"饼干岁跑",name:"一位饼干岁",cookie:true,reply:"自己人，快请！"},
 {art:"嘉嘉饼干",name:"嘉嘉也烤成了饼干",cookie:true,reply:"小心，别碰倒杯子。"},
 {art:"双人自行车",name:"饼干骑的双人车",cookie:false,reply:"车不行，你俩下来！"},
 {art:"合影饼干",name:"下车的两块饼干",cookie:true,reply:"这下都能进啦！"}
]
function shift(g:Run){
    return !g.underground&&g.local[1]>0&&!g.story[2]
}
function cafe(d:Paper,x:number,bottom:number,h:number){
    d.feet("四川饭店",x,bottom,h)
    d.label("四川饭店",x,bottom-h*.637,h*.135,"#ffec91","center","#8c1c19",Math.max(1,h*.012))
}
function candyGate(d:Paper,x:number,y:number,up:number){
   d.c.save();d.c.translate(x+6,y-60);d.c.rotate(-up*1.38)
   d.box(-10,-15,150,30,RED,9,INK,4)
   for(let j=0;j<4;j++)d.line([6+j*33,10,21+j*33,-10],CREAM,10)
   d.c.restore()
   d.box(x-23,y-88,54,91,GOLD,14,INK,4)
   d.ellipse(x+4,y-102,17,17,up>.5?AQUA:RED,INK,4)
   d.icon("饼干岁",x+4,y-48,52)
}
const street:EpisodeScript={
 map(){
   const a=new Plan(30,4205)
   a.ground(0,2476,"brass")
   a.prop("饼干岁",418,BASE,112)
   a.power(266)
   a.tile(558,332,271,"hold","brass","mould")
   a.mark(1,695,207,"小岁饼干")
   a.row(887,266,6,45,22)
   a.wall(957,"ticket")
   a.stamp(1200)
   a.prop("门边灯",1361,BASE,184)
   a.prop("饼干路障",1635,BASE,118,"","barrier")
   a.wall(1701,"street")
   a.power(1984,BASE-29,"pepper").id="streetPepper"
   a.arc(2118,327,7,432,107,-38)
   a.mark(2,2369,189,"饼干城通行证")
   a.tile(2454,341,194,"hold","brass","table")
   a.tile(2721,283,183,"hold","brass","table")
   a.tile(2980,348,177,"hold","brass","table")
   a.row(2749,201,3,62)
   a.ground(3112,4205,"brass")
   a.stamp(3219)
   a.prop("门边灯",3501,BASE,169)
   a.tile(3444,323,184,"ledge","brass")
   a.mark(3,3540,223,"双人自行车")
   a.tile(3686,235,137,"hold","brass","table")
   a.row(3697,173,6,47)
   a.cellar(3309,3633,r=>{
      r.prop("饼干路障",411,BASE,114)
      r.prop("双人自行车",789,BASE,151)
      r.prop("合影饼干",576,BASE,118)
      r.tile(272,303,185,"hold","brass","table")
      r.tile(786,274,184,"hold","brass","table")
      r.loot("letter",617,166,"饼干城通行证")
      r.arc(297,253,11,613,99,-9)
      r.say(628,167,"车在外面等。两个座位，进去吃饭。","合影饼干",549)
   },"restaurant")
   return a.route
 },
 cupboard:"门口的双人车",
 shows:(g,q)=>q.id!=="streetPepper"||!!g.story[2],
 task(g){
    if(!g.story[0])return "跳上金色票根，烤一张通行证"
    if(g.story[2])return "走！包下四川饭店"
    return shift(g)?"跳 · 放饼干     ↓ · 拦车":"带上通行证，去街口值班"
 },
 goal:g=>!!g.story[2],
 focus(g,x){
    if(g.story[2])return x
    return focusNear(g,x,1668,1420,1783,65)
 },
 land(g,q){
    if(q.id!=="mould"||g.story[0])return
    unlock(g,0,"小岁饼干","烤好了！");g.cpStory[0]=1
    g.local[0]=.001;g.cue("magic");g.note([523,659,784,1047],.084)
    g.burst(g.p.x,g.p.y-46,GOLD,19,"coin")
 },
 tile(g,q){
    if(q.id==="ticket"&&g.story[0]||q.id==="street"&&g.story[2])q.visible=false
 },
 move(g,dt){
    if(!shift(g))return false
    const {p,local:v,story:s}=g
    const guest=lineUp[s[1]]
    v[1]+=dt
    const lift=v[3]===1?Math.sin(Math.PI*bound(v[2]/.49,0,1))*84:0
    holdFrame(g,seek(p.x,1554,439*dt),v[3]?BASE-lift:seek(p.y,BASE,dt*777))
    p.face=1
    v[5]=seek(v[5],v[3]===1?1:0,dt*5.9)
    if(v[3]){
       v[2]+=dt
       if(v[2]>.62){
          s[1]++
          if(s[1]===lineUp.length){
            s[2]=1;v[8]=.001
            g.cpStory=s.slice()
            p.ground=true;p.jumps=0;p.vy=0;p.y=BASE;p.inv=.49
            g.banner("饼干岁，演出完吃什么？","小岁饼干",1.36)
            g.cue("letter");g.note([587,740,880,1175],.07)
            g.score+=500;g.burst(1669,308,GOLD,18,"coin")
          }
          v[1]=.001;v[2]=0;v[3]=0;v[4]=0;v[7]=0
       }
       return true
    }
    v[6]=Math.max(0,v[6]-dt)
    if(g.pressedDown||g.pressedJump)v[7]=g.pressedJump?1:-1
    if(v[1]<.39||v[6]||!v[7])return true
    const admit=v[7]===1;v[7]=0
    if(guest.cookie!==admit){
        v[6]=.4;v[4]=1
        g.cue("box");g.burst(1769,395,RED,6)
        return true
    }
    if(!v[4]){g.bonus++;g.score+=158}
    g.score+=125;g.cue(admit?"letter":"bonk")
    v[3]=admit?1:-1;v[2]=.001
    g.note([392+49*s[1],523+65*s[1]],.072)
    g.burst(1712,343,admit?AQUA:GOLD,11)
    return true
 },
 advance(g,dt){
    if(g.underground)return
    const {p,story:s,local:v}=g
    if(p.x<395)speak(g,0)
    else if(p.x<801)speak(g,1)
    else if(p.x<1245)speak(g,2)
    if(p.x>852&&!s[0])g.prompt("← 站上金票，印出自己的模样。","饼干城通行证")
    if(s[0]&&!s[2]&&p.x>=1456&&!v[1]){
       v[1]=.001;g.p.face=1;g.cue("stamp")
    }
    if(v[0])v[0]+=dt
    if(shift(g)){
       const t=lineUp[s[1]]
       const tip=t.cookie?"这是饼干，按跳就开门。":"有轮子的，按 ↓ 拦下来。"
       if(!v[3])g.prompt(v[4]?tip:"今天不走车，只有饼干能进。",v[4]?t.art:"小岁饼干")
    }
    if(s[2]){
       v[5]=seek(v[5],1,dt*5.9)
       if(v[8])v[8]+=dt
       if(p.x>1897&&p.x<2581)g.prompt("四川饭店！我早就看好位置啦。","饼干岁")
       if(p.x>3263)g.prompt("回来啦？还特地给你留了位置。","饼干岁赞")
    }
 },
 surface(d,g,q){
    if(q.id==="ticket"||q.id==="street")return true
    if(q.id==="mould"){
        d.art("饼干城通行证",q.x-5,q.y-38,q.w+10,134)
        if(!g.story[0])indicator(d,q.x+54,q.y-81+Math.sin(g.t*6)*5)
        return true
    }
    if(q.id!=="table")return false
    d.art("回家餐桌",q.x-14,q.y-39,q.w+28,143)
    d.line([q.x+5,q.y+2,q.x+q.w-5,q.y+2],INK,10)
    d.line([q.x+5,q.y+1,q.x+q.w-5,q.y+1],GOLD,5)
    return true
 },
 prop(d,g,q){
    if(q.id!=="barrier")return false
    candyGate(d,q.x,q.y,g.story[2]?1:ease(g.local[5]))
    return true
 },
 under(d,g){
   if(g.underground)return
   if(g.seen(898)&&!g.story[0])d.feet("饼干路障",968,BASE,97,true)
   if(g.seen(4053,344))cafe(d,4085,BASE,253)
   if(g.seen(2098,391)&&g.story[2]){
      const t=g.local[8]?ease(g.local[8]/1.1):1
      d.feet("饼干岁赞",1819+t*248,BASE-35*Math.abs(Math.sin(g.t*5)),102,true)
      d.feet("嘉嘉饼干",1736+t*47,BASE,75,true,-.1)
   }
 },
 above(d,g){
   if(!shift(g))return
   const {local:v,story:s}=g,guest=lineUp[s[1]],dt=ease(v[2]/.56)
   let x=1797+(1-ease(v[1]/.43))*308-dt*(v[3]===1?612:-379)
   const y=BASE-(v[3]===1?25:4)*Math.abs(Math.sin(g.t*8))
   if(v[6])x+=Math.sin(v[6]*43)*16
   const h=guest.cookie?104:179
   if(s[1]===3)d.icon("合影饼干",x-2,y-138,75)
   d.icon(guest.art,x,y-(guest.cookie?51:52),h,guest.cookie?false:!v[3],.04*Math.sin(g.t*8))
   if(s[1]===4&&v[1]<.64)d.fade(1-ease(v[1]/.64),()=>d.icon("双人自行车",x+v[1]*302,y-45,163))
   const accent=v[6]?RED:v[3]?AQUA:CREAM
   const boxX=1668
   d.badge(boxX-188,109,376,115,"#481d31eb",INK,4,22)
   for(let i=0;i<lineUp.length;i++){
      const done=i<s[1]||i===s[1]&&v[3]!==0,xx=boxX-128+i*64
      d.circleArt(lineUp[i].art,xx,144,i===s[1]?27:22,done?AQUA:i===s[1]?GOLD:"#f8d6ab")
      if(done)d.label("✓",xx+18,157,21,AQUA,"center",INK,4)
   }
   d.label(v[3]?guest.reply:v[6]?"等等，再看一眼！":guest.name,boxX,194,23,accent,"center","",0,900,338)
   if(!v[3]){
      d.badge(1456,248,147,42,"#ffe5ad",INK,3,13)
      d.label("跳 · 放行",1529,269,21)
      d.badge(1456,303,147,42,"#ffe5ad",INK,3,13)
      d.label("↓ · 拦车",1529,324,21)
   }
 },
 hero(d,g){
   if(!g.story[0]||g.underground||g.p.x>=3174||g.phase!=="run")return false
   const {p,local:v}=g,stamp=v[0]?ease(v[0]/.27):1
   const moving=shift(g)?.05*Math.sin(g.t*6):p.ground?.23*Math.sin(p.run*.033):bound(p.vy*.0007,-.41,.34)
   const u=shift(g)&&v[3]===-1?.77:1
   d.ellipse(p.x,p.y+1,31,6,"#47202e4b")
   d.feet("小岁饼干",p.x,p.y,(p.power?91:76)*(.66+.34*stamp),p.face<0,moving+(1-stamp)*tau,1+p.squish,u-p.squish)
   return true
 },
 postcard(d,g,x,y,w,h){
   const k=Math.min(w,h)
   cafe(d,x+w*.525,y+h*.85,k*.793)
   d.feet("小岁领通行证",x+w*.497,y+h*.988,Math.min(k*.558,w*.613))
 },
 bonus:g=>"街口第一次就认对  "+g.bonus+" / 5",
}
homecoming.push(street)

// The seven previous chapters hang like paper windows on the way home.
// Landing on their sills adds one voice to the last chord. A quiet path
// underneath is always open, even if a player misses every jump.
const windows=[
 {x:493,y:329,person:"嘉嘉眯眼",thing:"cat-cup",line:"喵。杯子没倒。",edge:"shelf",note:392},
 {x:840,y:241,person:"小海豹",thing:"海豹碗",line:"这只碗，带回家啦。",edge:"towel",note:494},
 {x:1197,y:345,person:"栞栞伸手",thing:"电脑包",line:"这次换我帮你拿。",edge:"counter",note:587},
 {x:1615,y:286,person:"饼干岁捧糖",thing:"咬过一口",line:"留给你的第一口！",edge:"nougat-bar",note:659},
 {x:1951,y:209,person:"瑞娅递蛋挞",thing:"蛋挞",line:"刚出炉的，还热着呢。",edge:"brass",note:784},
 {x:2330,y:332,person:"栞栞比心",thing:"回信雾窗",line:"窗上的字还在。",edge:"shelf",note:880},
 {x:2714,y:267,person:"小鸟岁飞",thing:"舞台拍立得",line:"这次全都拍到了！",edge:"stage",note:988}
]
const doorstep=3217,turnHome=3953
function setLamp(g:Run,i:number){
  if(g.story[4+i])return
  g.story[4+i]=1;g.cpStory[4+i]=1
  const w=windows[i]
  g.score+=170;g.bonus++;g.local[4+i]=.001
  g.burst(w.x,w.y-16,GOLD,9);g.note([w.note,w.note*1.26],.084)
  g.word(w.x+87,w.y-59,w.line,CREAM,1.16,w.person)
}
function roomMood(g:Run){
  return g.phase==="celebrate"||g.phase==="finish"
}
function leaveTheCandy(g:Run){
  if(g.back)return
  g.back=true;g.story[0]=1;g.local[1]=.001
  g.p.face=-1;g.p.vx=Math.min(0,g.p.vx);g.cam=bound(g.cam,0,g.area.width-g.width)
  g.p.inv=1;g.note([740,587,494],.173)
  g.burst(g.p.x-41,g.p.y-72,CREAM,11)
  g.saveHere(2,"",true)
  g.banner("不去拿了。小岁要在这儿陪你。","小红帽7",2.57)
}
const door:EpisodeScript={
 map(){
    const a=new Plan(31,4244,doorstep)
    a.route.back=true
    a.ground(0,1380,"tin-edge")
    a.prop("tin-missing",162,BASE,113)
    a.power(293)
    a.arc(381,303,6,333,95,-84)
    a.mark(1,839,148,"海豹碗")
    a.row(995,264,4,67,12)
    a.stamp(1326)
    a.tile(1433,385,134,"hold","wrapper","paper")
    a.arc(1448,217,6,368,55,-30)
    a.ground(1835,2837,"shelf")
    a.mark(2,1954,127,"蛋挞")
    a.power(2068,BASE-47,"pepper")
    a.row(2229,272,4,60,-5)
    a.mark(3,2725,173,"舞台拍立得")
    for(const [i,r] of windows.entries())a.tile(r.x-(i===2?157:97),r.y,i===2?254:194,"ledge",r.edge,"window"+i)
    a.ground(2837,4244,"shelf",BASE,"floorboard")
    a.cellar(2154,2535,r=>{
       r.prop("饼干岁读信",601,BASE,117)
       r.prop("tin-missing",875,BASE,93)
       r.prop("小屋亮灯",375,BASE,150)
       r.tile(333,258,164,"hold","tin-edge")
       r.tile(755,276,183,"hold","tin-edge")
       r.loot("letter",630,142,"letter")
       r.row(305,208,4,64);r.row(711,215,5,56,9)
       r.say(617,136,"信纸背面，还有七个歪歪扭扭的签名。","饼干岁举信",598)
    },"tin-town")
    a.side="back"
    a.stamp(turnHome-15)
    a.tile(3697,342,185,"ledge","tin-edge","cushion")
    a.tile(3436,253,181,"ledge","tin-edge","cushion")
    a.arc(3791,288,8,-416,114,-92)
    return a.route
 },
 cupboard:"大臣信纸的背面",
 goal:g=>g.back,
 hideGoal:()=>true,
 task(g){
    if(g.back)return "← 回去，拉响门铃"
    if(g.p.x<2682)return "跳上窗台点灯  "+g.bonus+" / 7   ·   往家走"
    return g.p.x<3391?"门口有个空糖袋……":"客厅还有几袋，去拿吗？"
 },
 land(g,q){
    if(q.id.startsWith("window"))setLamp(g,Number(q.id.slice(-1)))
    if(q.id==="cushion")g.burst(g.p.x,g.p.y,AQUA,4)
 },
 focus(g,x){
    if(g.p.x<3047)return x
    if(g.phase==="celebrate"||g.phase==="post"||g.phase==="finish")return doorstep-47-g.width*.5
    if(g.back)return bound(g.p.x-g.width*.69,doorstep-52-g.width*.55,turnHome+194-g.width)
    return x
 },
 advance(g,dt){
    if(g.underground)return
    const {p,local:v,story:s}=g
    if(p.x<384)g.prompt("还差你这一块，就能盖上盒盖啦。","tin-missing")
    if(p.x>421&&p.x<772)g.prompt("落在窗台上，听听谁在喊你。","嘉嘉")
    if(p.x>1500&&p.x<1900)g.prompt("大臣说，大家都会回来的。","饼干岁读信")
    for(let i=0;i<windows.length;i++){
       if(v[4+i])v[4+i]+=dt
       const w=windows[i]
       if(g.team&&g.buddy.hp>0&&Math.abs(g.buddy.x-w.x)<67&&Math.abs(g.buddy.y-w.y+61)<69)setLamp(g,i)
    }
    if(!g.back){
       if(p.x>2767&&p.x<3202)speak(g,0)
       if(p.x>=3202&&p.x<3603)speak(g,1)
       if(p.x>=3603)g.prompt("房间里那一袋，吃完啦。","bag-clear")
       if(p.x>=turnHome||p.x>3714&&g.direction<0)leaveTheCandy(g)
    }else{
       v[1]+=dt
       if(p.x>3515)g.prompt("←  回去找饼干岁。","饼干岁")
       else speak(g,2)
       if(!s[3]&&p.x<3588){s[3]=1;g.note([392,494,587],.17)}
    }
 },
 backdrop(d,g){
    if(g.underground)return
    const dark=1-ease((g.p.x-2370)/664)
    if(dark>0)d.fade(dark,()=>d.cover("forest",0,0,d.W,d.H,bound(g.cam/2370,0,1),.43,1.08))
    if(dark<1)d.fade(1-dark,()=>d.cover("last-light",0,0,d.W,d.H,bound((g.cam-2344)/1215,0,1),.59))
 },
 surface(d,g,q){
    if(q.id==="floorboard"){
       // Walk directly on the boards. Keep the room and warm pool of light.
       d.fill(q.x,q.y+3,q.w,231,d.grad(q.y,124,"#55282010","#4e231eab"))
       d.line([q.x,q.y+1,q.x+q.w,q.y+1],"#f9c65ead",4)
       return true
    }
    if(q.id==="cushion"){
       d.box(q.x,q.y+6,q.w,41,"#a33337",20,INK,4)
       d.box(q.x,q.y,q.w,34,"#f9ba56",17,INK,4)
       d.box(q.x+9,q.y+5,q.w-18,17,CREAM,10)
       d.icon("bow",q.x+q.w*.5,q.y+27,44)
       return true
    }
    if(q.id==="paper"){
       d.art("letter",q.x-13,q.y-5,q.w+25,94)
       return true
    }
    if(!q.id.startsWith("window"))return false
    const i=Number(q.id.slice(-1)),w=windows[i],on=g.story[4+i],x=w.x,y=w.y
    if(on)halo(d,x,y-53,123,GOLD)
    d.box(x-84,y-132,168,155,"#cb7241",41,INK,4)
    d.box(x-75,y-124,150,137,on?"#ffdb75":"#352d53",36,INK,3)
    if(!on){
       for(let k=0;k<4;k++)d.star(x-53+k*33,y-77+24*Math.cos(g.t*4+k*2),7,CREAM)
       d.icon(w.thing,x,y-66,75)
    }else{
       d.feet(w.person,x,y+5,119,false,.056*Math.sin(i*3+g.t*4))
    }
    d.art(q.surface,q.x,q.y,q.w,45)
    if(on)d.ellipse(x,y+20,9,9,GOLD,INK,2)
    return true
 },
 under(d,g){
   if(g.underground)return
   if(g.seen(3137,451)){
     const x=doorstep-166,b=roomMood(g)
     const stage=b?(g.timer<.25?3:g.timer<1.06?4:5):g.phase==="post"?3:g.back||g.p.x>3139?2:g.p.x>2837?1:0
     if(stage)halo(d,x,302,188+Math.sin(g.t*4)*11,GOLD)
     d.feet(["小屋熄灯","小屋亮灯","小屋探头","小屋开门","小屋迎接","小屋团聚"][stage],x,BASE,290)
     if(!g.back&&g.p.x>2884)d.icon("bag-clear",doorstep+95,BASE-38,95,false,.368)
     if(b){
        const beat=ease((g.timer-.46)/.97)
        d.icon(beat>.7?"tin-full":"tin-missing",doorstep+48,BASE-57,144)
        if(beat<.7)d.icon("饼干岁",x+beat*255,BASE-83-192*Math.sin(beat*Math.PI),82-42*beat)
     }
   }
   if(g.seen(4049,256)){
     d.feet("回家餐桌",4100,BASE,165)
     d.icon("sweet-bag",4042,267,151,false,-.1)
     d.icon("sweet-bag",4149,276,134,false,.24)
     d.icon("大牛轧糖",4102,308,132,false,-.25)
     if(!g.back){
        d.badge(3928,118,191,53,CREAM,INK,4,17)
        d.label("客厅  →",4023,145,27)
     }else if(g.phase==="run"){
        d.badge(3808,131,186,48,GOLD,INK,4,19)
        d.label("←  留下来",3901,155,24)
     }
   }
   if(g.back&&g.seen(doorstep,385)&&!roomMood(g)){
      const x=doorstep,y=BASE
      const closer=g.phase==="post"?ease(g.timer/.74):0
      d.box(x-6,151,13,291,"#e64337",6,INK,3)
      d.line([x,162,x+53,162,x+53,y-222+closer*117],INK,7)
      d.line([x,162,x+53,162,x+53,y-222+closer*117],GOLD,4)
      d.icon("门边灯",x+38,y-226+closer*117,107,false,Math.sin(g.t*3)*.07)
      d.star(x,151,22,GOLD,g.t*.7,INK)
      if(!closer)d.label("叮咚！",x+71,130,20,CREAM,"center",INK,5)
   }
 },
 above(d,g){
   if(g.underground||!g.back||g.phase!=="run"||g.p.x<3495)return
   for(let j=0;j<3;j++)indicator(d,3588+j*65,383,Math.PI*.5,AQUA,1.18-.2*j)
 },
 hero(d,g){
    if(g.underground)return false
    const {p}=g
    if(roomMood(g)){
       if(g.timer<1.12){
          const u=ease(g.timer/1.12)
          d.fade(1-ease((u-.79)/.21),()=>d.feet(suits[g.journal.skin]+(2+Math.floor(g.timer*12)%4),doorstep+16-u*144,BASE-78*Math.sin(u*Math.PI),128,true))
       }
       return true
    }
    if(g.phase==="post"){
       d.feet(suits[g.journal.skin]+6,p.x,p.y,119,true)
       d.icon("letter",p.x-37,p.y-46,54,true,.1)
       return true
    }
    return false
 },
 foreground(d,g){
   if(!roomMood(g)||g.underground)return
   const u=ease((g.timer-.67)/.451)
   d.fade(u,()=>{
      const x=d.W*.5,y=d.H-53
      d.badge(x-173,y-29,346,54,"#45243aee",CREAM,3,26,2)
      d.label(g.timer>2?"你看，这一盒齐啦。":"饼干岁，我们回来啦。",x,y,22,CREAM)
      const dx=Math.min(55,(d.W-118)/7)
      for(let i=0;i<7;i++){
         const px=x+dx*(i-3),ready=g.story[i+4]
         d.fade(ready?1:.64,()=>d.circleArt(ready?windows[i].person:windows[i].thing,px,118+Math.abs(3-i)*6,21,ready?GOLD:CREAM))
      }
   })
 },
 finale(g,dt){
    if(g.phase==="post"){
       const u=ease((g.timer-.08)/.624)
       g.p.y=g.flagY+(BASE-g.flagY)*u
       if(u===1){
          g.phase="celebrate";g.timer=0;g.p.ground=true;g.cue("opened")
          g.burst(doorstep-145,266,GOLD,11)
       }
    }else if(g.timer>3.42||g.timer>1.47&&g.pressedJump)g.finish()
    else if(g.timer>1.26&&g.timer-dt<=1.26){
       g.note([784,659,587,494,523],.188);g.burst(doorstep+39,BASE-98,GOLD,14)
    }
 },
 postcard(d,g,x,y,w,h){
    d.feet("小屋团聚",x+w*.5,y+h*.993,Math.min(h*.924,w*.81))
    d.icon("tin-full",x+w*.214,y+h*.814,Math.min(h*.418,w*.36),false,-.13)
    d.icon("letter",x+w*.796,y+h*.815,Math.min(h*.357,w*.31),false,.16)
 },
 bonus:g=>"亮着灯的窗户  "+g.bonus+" / 7",
}
homecoming.push(door)

