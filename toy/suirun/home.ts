import { BASE,Plan,bound,ease,seek,tau } from "./world"
import { type EpisodeScript,depart,holdFrame,focusNear,popItem,unlock,speak } from "./episode"
import { CREAM,INK,GOLD,AQUA,RED } from "./paper"
import { halo,indicator } from "./scene"

const morning:EpisodeScript={
 map(){
  const a=new Plan(4,4980)
  a.ground(0,1255)
  a.prop("饼干岁打盹",255,BASE,93)
  a.power(364)
  a.tile(487,328,156,"spring","towel","ring")
  a.wall(810,"dawn","shelf")
  a.row(497,274,3,59)
  a.loot("coin",715,127);a.loot("coin",785,182);a.arc(862,196,4,191,29,161)
  a.mark(1,856,208,"双铃钟")
  a.enemy("alarm",989,1127,BASE,"hop")
  a.stamp(1187)
  a.tile(1345,336,164,"hold","towel","pillow1")
  a.tile(1586,255,168,"hold","towel","pillow2")
  a.mark(2,1665,157,"草莓枕头")
  a.ground(1819,2398,"shelf")
  a.power(1934,BASE-36,"pepper")
  a.prop("电钻",2163,BASE,176,"","drill",true)
  a.row(1893,312,4,55,-19)
  a.ground(2398,3073,"towel")
  a.tile(2448,334,193,"spring","towel","twin")
  a.wall(2810,"tomorrow","shelf")
  a.prop("翻页日历",2657,BASE,133,"","calendar")
  a.stamp(2940)
  a.tile(3162,358,170,"hold","towel","pillow3")
  a.tile(3422,276,170,"hold","towel","pillow4")
  a.tile(3672,221,172,"break","towel","pillow5")
  a.row(3192,258,3);a.row(3446,182,3,59)
  a.mark(3,3752,142,"纸箱枕头")
  a.ground(3910,4980)
  a.prop("饼干岁坐直",4196,BASE,76)
  a.flagStairs(undefined,"shelf")
  a.cellar(2004,2256,r=>{
    r.prop("纸箱枕头",619,BASE,193)
    r.tile(519,326,190,"spring","towel","parcel")
    r.row(294,394,5);r.row(765,394,5)
    r.loot("letter",623,106,"草莓枕头")
    r.say(620,165,"我的第六个枕头终于发货了！","小红帽7",445)
  },"dawn")
  return a.route
 },
 task:g=>!g.story[0]?"跳到闹钟上，再睡一会":!g.story[1]?"枕头在抖！去按第二个钟":"太阳升起来了，开播！",
 cupboard:"预售枕头到了吗",
 land(g,q){
   if(q.id==="ring"||q.id==="twin"){
     const first=q.id==="ring",index=first?0:1
     if(!g.story[index]){
       unlock(g,index,"双铃钟",first?"再睡五分钟":"明天见！")
       g.note(first?[988,784,523]:[784,784,1047,1397],.09)
       g.local[3]=.71;g.local[4]=q.x+q.w*.5
       if(!first)g.bonus=1
     }
   }
   if(q.id.startsWith("pillow")){g.cue("peanut");q.shake=.14}
 },
 tile(g,q){
   if(q.id==="dawn"&&g.story[0])q.visible=false
   if(q.id==="tomorrow"&&g.story[1])q.visible=false
   if(q.id.startsWith("pillow")){
     const elapsed=(g.t*1.3-q.x*.0015)%1
     const u=(1+elapsed)%1
     const wave=u<.47?Math.sin(Math.PI*u/.47):0
     q.y=q.originY-31*wave
   }
 },
 advance(g,dt){
   if(g.underground)return
   const x=g.p.x
   if(g.local[3]>0)g.local[3]-=dt
   if(x<775&&!g.story[0])g.prompt("小声点呀，按掉就不响了。","饼干岁打盹")
   if(x>766&&x<1394)speak(g,0)
   if(x>1412&&x<2262)speak(g,1)
   if(x>2355&&x<3180)speak(g,2)
   if(x>3755&&x<4500)g.prompt("现在倒好，连太阳也醒啦。","饼干岁坐直")
   if(x>970&&x<3930&&Math.floor(g.t*1.3)!==g.local[5]){
      g.local[5]=Math.floor(g.t*1.3)
      g.cue("snap");g.burst(2150,400,GOLD,7);if(g.journal.motion)g.shake=2.5
   }
 },
 surface(d,g,q){
   if(q.id.startsWith("pillow")||q.id==="parcel"){
      const drop=q.shake*75
      d.art("草莓枕头",q.x,q.y+drop-13,q.w,81-drop)
      d.line([q.x+19,q.y+2,q.x+q.w-19,q.y+2],INK,5);d.line([q.x+19,q.y,q.x+q.w-19,q.y],CREAM,3)
      return true
   }
   if(q.id==="ring"||q.id==="twin"){
      const index=q.id==="ring"?0:1,center=q.x+q.w*.5,pressed=g.story[index]
      if(!pressed)halo(d,center,q.y+44,93,GOLD)
      d.feet("双铃钟",center,BASE,115,false,pressed?.11:Math.sin(g.t*32)*.085,1,pressed?.72:1)
      d.art("towel",q.x+10,q.y-5,q.w-20,26)
      if(!pressed){
        indicator(d,center,q.y-92+Math.sin(g.t*7)*6)
        for(const dir of [-1,1])d.label("♪",center+dir*82,q.y+28+9*Math.sin(g.t*8),22,GOLD,"center",INK,4)
      }
      return true
   }
   return false
 },
 prop(d,g,p){
   if(p.id==="drill"){
      d.feet(p.art,p.x,BASE-2,143,true,Math.sin(g.t*52)*.037)
      for(let i=0;i<4;i++){
        const x=p.x-95-163*((g.t*1.3+i*.23)%1)
        d.line([x,BASE-7,x-9,BASE-22,x-23,BASE-5],GOLD,4)
      }
      return true
   }
   if(p.id==="calendar"){
     d.feet(p.art,p.x,p.y,118)
     d.label(g.story[1]?"明天":"今天",p.x,p.y-45,19,INK,"center",CREAM,4)
     return true
   }
   return false
 },
 above(d,g){
    if(g.underground)return
    const n=g.local[3]
    if(n>0)for(let i=0;i<3;i++){
      d.fade(n*1.8,()=>d.pin("翻页日历",g.local[4]+(i-1)*89*(1-n),BASE-341+235*n,80*n,false,i+g.t*6))
    }
 },
}
export const home:EpisodeScript[]=[morning]

const washing:EpisodeScript={
 map(){
  const a=new Plan(5,5310)
  a.ground(0,1166,"counter")
  a.prop("晾衣篮",252,BASE,116)
  a.loot("story",449,BASE-61,"白衣服",0,"shirt")
  a.power(621)
  a.wall(1130,"machine","counter")
  a.arc(1061,194,6,429,64,161)
  a.ground(1303,2154)
  a.mark(1,1260,171,"晾衣篮")
  a.enemy("soda",1542,1739,BASE,"slide",88,60)
  a.stamp(1860)
  a.power(1979,BASE-40,"pepper")
  a.lift(2143,315,187,75,-60,3.24,"towel")
  a.arc(2110,256,5,319,64,-28)
  a.ground(2424,3110)
  a.tile(2420,331,174,"ledge","towel")
  a.tile(2636,243,157,"hold","handle","clip")
  a.wall(2872,"sheet","towel")
  a.mark(2,2719,169,"翻页日历")
  a.stamp(2981)
  a.tile(3094,310,129,"rail","towel","uStart")
  a.ground(3935,4534,"towel")
  a.mark(3,3994,163,"对折的被子")
  a.tile(4250,337,190,"ledge","shelf")
  a.prop("嘉嘉抬头",4201,BASE,90)
  a.ground(4693,5310)
  a.flagStairs(undefined,"towel")
  a.prop("白衣服",5230,BASE,137)
  a.cellar(1916,2516,r=>{
    r.prop("晾衣篮",423,BASE,165)
    r.loot("story",411,BASE-130,"白衣服",0,"lost")
    r.loot("letter",871,226,"晾衣夹")
    r.tile(686,315,238,"ledge","towel")
    r.arc(484,331,5,307,79,-61)
    r.say(608,147,"盆里好像还有一件……","小红帽0",604)
  },"wardrobe")
  return a.route
 },
 cupboard:"翻翻洗衣盆",
 shows(g,o){return !(g.underground&&o.kind==="letter"&&!g.story[5])},
 take(g,item){
   popItem(g,item)
   if(item.id==="lost"){g.story[5]=1;g.note([698,932,1047]);g.banner("也晾上去！","白衣服",1.12)}
   if(item.id==="shirt")g.story[2]=1
 },
 task(g){return g.story[1]?"顺着被子滑到阳光下":g.story[0]?"踩开窗边的晾衣夹":"别洗了！跳出滚筒"},
 goal:g=>!!g.story[1],
 boot(g){
   g.local[6]=g.story[1]?1:0
 },
 tile(g,t){
   if(t.id==="machine"&&g.story[0])t.visible=false
   if(t.id==="sheet"&&g.story[1])t.visible=false
   if(t.id==="uStart"&&!g.story[1])t.visible=false
 },
 move(g,dt){
   if(g.underground)return false
   const f=g.local
   if(f[1]>0){
     f[1]+=dt
     const u=bound(f[1]/.87,0,1),theta=u*Math.PI*1.54
     holdFrame(g,956-87*Math.sin(theta),314+89*Math.cos(theta))
     if(g.pressedJump&&u>.48||u>=1){
       g.p.x=1037;g.p.y=249
       g.story[0]=1;g.story[2]=1;f[1]=0
       g.p.face=1;depart(g,377,-532,.37)
       g.note([523,660,784],.061)
     }
     return true
   }
   if(f[2]>0){
     f[2]+=dt
     const u=bound(f[2]/1.31,0,1)
     const x=3150+803*u,y=310+139*Math.sin(u*Math.PI)-83*u
     holdFrame(g,x,y,529,359*Math.cos(Math.PI*u)-65)
     g.p.run+=dt*539;g.p.face=1
     if(Math.floor(u*10)>f[7]){
       f[7]=Math.floor(u*10)
       g.burst(x,y,AQUA,6,"",.5)
       g.note([392+g.local[7]*45],.046)
     }
     if(u>=1||g.pressedJump&&u>.42){
       f[2]=0;depart(g,413,u>=1?-484:-617)
     }
     return true
   }
   return false
 },
 land(g,t){
   if(g.underground)return
   if(t.id==="clip"&&!g.story[1]){
     unlock(g,1,"晾衣夹","对折！");g.cue("zip")
     g.fast=1.87
   }
   if(t.id==="uStart"&&g.story[1]&&g.p.face>0){g.local[2]=.0001;g.local[7]=0;g.cue("zip")}
 },
 advance(g,dt){
   const p=g.p,f=g.local
   if(g.underground){if(g.story[5])g.prompt("这下空了。","晾衣篮");return}
   if(p.x<545)speak(g,0)
   else if(p.x<908)speak(g,1)
   else if(p.x<1488)speak(g,2)
   if(!g.story[0]&&p.x>891&&p.y>141&&!f[1]){f[1]=.0001;g.cue("splash")}
   if(p.x>2209&&p.x<2808&&!g.story[1])g.prompt("把这边的夹子踩开！","饼干岁")
   if(p.x>2769&&!g.story[1])g.prompt("← 夹子在左上边！","饼干岁惊")
   if(g.story[1]){
      f[6]=seek(f[6],1,dt*2.54)
      if(p.x>2875&&p.x<3259)g.prompt("跳上蓝边，滑过去！","饼干岁跑")
      if(p.x>3038&&p.x<3184&&p.ground&&p.y>384&&g.p.face>0){f[2]=.0001;f[7]=0;g.cue("zip")}
   }
 },
 under(d,g){
   if(g.underground)return
   const f=g.local,p=g.p
   if(g.seen(963,333)){
     d.feet("洗衣机",952,BASE,285)
     if(!g.story[0]){
       d.ellipse(958,307,105,105,"#164f74c7",INK,3)
       for(let j=0;j<3;j++){
         const phase=g.t*3+j*tau/3
         const cx=958+74*Math.cos(phase),cy=307+74*Math.sin(phase)
         d.ellipse(cx,cy,23,23,"#a3eceabc",CREAM,3);d.label(j+1,cx,cy,23)
       }
       if(g.local[1]>0)d.icon("白衣服",957,303,100,false,g.t*4)
       indicator(d,859,293,-Math.PI/2,AQUA)
     }
   }
   if(!g.seen(3028,1133))return
   d.fill(g.cam,-217,d.W,1044,"rgba(26, 24, 59, "+(.23*ease((p.x-1437)/522)*(1-f[6]))+")")
   d.line([2556,127,2876,182,3480,159,4081,138],"#673b39",5)
   if(!g.story[1]){
      d.pin("展开的被子",3141,297,334)
      d.icon("晾衣夹",2721,236,56,false,-.22)
      indicator(d,2721,121+6*Math.sin(g.t*7))
   }
   if(f[6]>0){
      d.fade(f[6],()=>{
        const c=d.c
        c.save()
        const path=new Path2D()
        for(let i=0;i<=64;i++){
          const u=i/64
          const x=3150+803*u,y=314+139*Math.sin(u*Math.PI)-83*u
          if(i)path.lineTo(x,y);else path.moveTo(x,y)
        }
        for(const [width,color] of [[44,INK],[37,"#fff0ba"],[21,"#248caa"],[13,CREAM]] as const){
          c.lineWidth=width;c.strokeStyle=color;c.stroke(path)
        }
        c.setLineDash([6,13]);c.strokeStyle="#2c8e9d";c.lineWidth=5;c.stroke(path);c.restore()
        for(let i=0;i<7;i++){
          const u=(i+.5)/7
          const x=3150+803*u,y=314+139*Math.sin(u*Math.PI)-83*u
          const press=g.local[2]>0&&Math.abs(x-g.p.x)<49
          d.icon("草莓枕头",x,y+9,press?30:51,false,.055*Math.sin(g.t*2+i))
        }
        d.feet("白衣服",2771,290,149)
        d.icon("晾衣夹",2764,139,48)
        d.feet("对折的被子",4210,203,92)
      })
   }
 },
 above(d,g){
    if(g.story[2]&&!g.story[1]&&!g.underground&&g.local[1]===0)d.icon("白衣服",g.p.x-35*g.p.face,g.p.y-34,51,false,Math.sin(g.t*6)*.17)
 },
}
home.push(washing)


const streams=[
  {x:836,end:1600,y:214,wind:1},
  {x:2180,end:3070,y:183,wind:-1},
  {x:3460,end:4251,y:204,wind:1},
]
const flights:EpisodeScript={
  backdrop(d,g){if(!g.underground)d.fade(ease((g.p.x-3486)/758),()=>d.cover("balcony",0,0,d.W,d.H,.61,.53,1.16))},
  map(){
    const p=new Plan(6,5240)
    p.ground(0,1025)
    p.power(337)
    p.prop("猫垫",544,BASE,105)
    p.prop("空调机",684,225,94,"","unit")
    p.loot("story",765,390,"纸飞机",0,"boarding")
    p.arc(777,358,6,420,88,-126)
    p.tile(1273,312,173,"ledge","towel")
    p.mark(1,1299,191,"纸飞机")
    p.ground(1528,2372,"shelf")
    p.stamp(1671)
    p.prop("猫爪印",1883,BASE,66)
    p.power(1996,BASE-37,"pepper")
    p.enemy("battery",2098,2190,BASE,"hop",74,58)
    p.tile(2370,365,226,"ledge","towel")
    p.tile(2594,265,146,"ledge","shelf")
    p.mark(2,2703,157,"客机")
    p.row(2764,209,6,52,7)
    p.ground(2937,3597)
    p.prop("空调机",3316,248,106,"","unit")
    p.stamp(3234)
    p.arc(3417,344,8,510,112,-116)
    p.mark(3,4055,175,"猫爪印")
    p.tile(3983,302,198,"ledge","towel")
    p.ground(4223,5240,"shelf")
    p.prop("猫垫",4327,BASE,152)
    p.prop("嘉嘉抬头",4311,BASE,116,"","kitten")
    p.flagStairs(undefined,"towel")
    p.cellar(1774,1946,r=>{
      r.prop("空调机",410,300,125)
      r.loot("letter",649,174,"嘉嘉抬头")
      r.steps([[447,317,159],[703,232,153]],"towel")
      r.row(489,371,5)
      r.prop("猫垫",861,BASE,107)
      r.say(660,124,"空调声比飞机还响。","小红帽0",560)
    },"dawn")
    return p.route
  },
  cupboard:"猫垫里有什么",
  task(g){return g.p.x<684?"空猫垫，嘉嘉呢？":g.p.x>4147?"降落！嘉嘉在阳台":"迎风起跳，再跳可以拉高"},
  take(g,q){popItem(g,q,"起飞！");g.story[0]=1},
  advance(g,dt){
    if(g.underground)return
    const p=g.p,l=g.local
    const wind=streams.find(x=>p.x>x.x-62&&p.x<x.end)
    l[0]=seek(l[0],wind?1:0,dt*3.5)
    if(wind&&!p.ground&&p.y<(l[2]?BASE+19:BASE-7)&&p.y>114&&g.drop<0){
       const t=bound((p.x-wind.x)/(wind.end-wind.x),0,1)
       const target=wind.y+(wind.wind===-1?38*Math.sin(t*tau)-6:56*(1-t))+(g.heldJump?-41:49)
       // Light pitch changes are intentional. Tap again to kick upward, release to sink.
       const lift=bound((p.y-target)*14,-350,740)
       p.vy-=dt*(1606+lift)
       if(p.y<target+40&&p.vy>48)p.vy=seek(p.vy,48,dt*653)
       p.vy=bound(p.vy,-333,297)
       p.x+=dt*(g.direction<0?-22:wind.wind===1?92:8)
       if(!l[2]){g.cue("plane");l[2]=1}
       if(Math.floor(g.t*9)!==l[3]){
         l[3]=Math.floor(g.t*9)
         g.burst(p.x-17,p.y,CREAM,3,"",.41)
       }
    }else l[2]=0
    if(p.x<587)speak(g,0)
    if(p.x>1180&&p.x<1780)speak(g,1)
    if(p.x>2002&&p.x<2560)g.prompt("松开跳，下降一点。","纸飞机")
    if(p.x>4100&&p.x<4688){
      speak(g,2)
      if(!g.story[1]){g.story[1]=1;g.cue("cat");g.burst(4311,371,CREAM,16)}
    }
  },
  prop(d,g,p){
    if(p.id==="unit"){
      d.feet(p.art,p.x,p.y,p.size)
      d.ellipse(p.x-4,p.y-p.size*.59,p.size*.23,p.size*.23,GOLD,INK,2)
      d.label("暖",p.x-4,p.y-p.size*.59,22,INK)
      return true
    }
    if(p.id==="kitten"){
      const u=ease((g.p.x-4315)/386)
      d.feet(u<.58?"嘉嘉抬头":"嘉嘉背对",p.x-39*u,p.y-15*Math.sin(u*Math.PI),p.size,false,.04*Math.sin(g.t*2))
      return true
    }
    return false
  },
  under(d,g){
    if(g.underground)return
    for(const s of streams){
      if(g.cam+d.W<s.x-140||g.cam>s.end+80)continue
      for(let j=0;j<3;j++){
        const c=d.c,dist=s.end-s.x
        const path=new Path2D()
        const y=s.y+27+j*33
        path.moveTo(s.x-138,236+j*16)
        path.bezierCurveTo(s.x+dist*.26,443+j*7,s.x+dist*.52,y-149,s.end+29,y)
        c.save()
        c.lineCap="round";c.lineWidth=25;c.strokeStyle=j===1?"#fff0999b":"#ffe59068";c.stroke(path)
        c.lineWidth=3;c.setLineDash([51,31,9,19]);c.lineDashOffset=-g.t*134-j*212;c.strokeStyle=CREAM;c.stroke(path);c.restore()
        const t=(g.t*.23+j/3)%1
        d.icon("纸飞机",s.x+t*dist,y+Math.sin(t*tau)*51+12,37,false,-.22)
      }
    }
  },
  above(d,g){
    if(g.underground)return
    const x=g.p.x,k=g.local[0]
    if(k>0&&g.local[2])d.fade(k,()=>d.icon("纸飞机",x-g.p.face*21,g.p.y+6,95,g.p.face<0,bound(g.p.vy*.00077,-.28,.28)))
    if(g.story[1]&&x>3931)d.icon("纸飞机",4356+Math.sin(g.t*1.9)*14,420+6*Math.cos(g.t*3),63,true,.18)
  },
}
home.push(flights)


const bowls=["候选碗一","纯白碗","候选碗三"]
const seal:EpisodeScript={
 map(){
   const p=new Plan(7,5020)
   p.ground(0,689)
   p.prop("裂开的猫碗",278,BASE,99)
   p.power(419)
   p.row(473,361,4,54,-26)
   p.tile(741,344,282,"raft","counter","bowl0")
   p.tile(1363,268,209,"raft","counter","bowl1")
   p.tile(1980,344,205,"raft","counter","bowl2")
   p.mark(1,1048,226,"候选碗一")
   p.row(1411,206,5,63)
   p.mark(2,1990,211,"纯白碗")
   p.row(2275,276,4)
   p.ground(2504,5020)
   p.stamp(2629)
   p.power(2768,BASE-33,"pepper")
   p.prop("嘉嘉眯眼",3074,BASE,88,"","sleepcat")
   p.tile(3098,318,159,"ledge","sticks")
   p.tile(3331,310,392,"hold","counter","dinner")
   p.wall(3921,"meal")
   p.mark(3,3494,179,"海豹碗")
   p.prop("猫垫",3807,BASE,119)
   p.prop("嘉嘉",3878,BASE,110,"","feed")
   p.flagStairs()
   p.prop("海豹水果碗",4937,BASE,118)
   p.cellar(2858,3015,r=>{
     r.prop("小海豹",641,BASE,93,"","peek")
     r.loot("letter",663,201,"小海豹")
     r.steps([[267,354,261],[541,275,199],[787,354,261]],"towel")
     r.say(688,148,"左下角，就这只！","小红帽7",556)
     r.row(335,284,4,53);r.row(829,284,4,53)
   },"china")
   return p.route
 },
 task(g){
   if(g.story[0])return "开饭啦！"
   if(g.cp===0)return "踩着三只猫碗渡水槽"
   return g.local[1]>.6?"站上右边碗沿，送出罐头":"找找左下角的小海豹"
 },
 cupboard:"小海豹藏哪儿啦",
 goal:g=>!!g.story[0],
 focus(g,x){if(g.story[0])return x;return focusNear(g,x,3632,3529,3889,59)},
 boot(g){g.local[2]=3382;g.local[3]=0},
 land(g,q){
   if(q.id.startsWith("bowl")){
     const i=Number(q.id.slice(4))
     if(!g.story[4+i]){g.story[4+i]=1;g.word(q.x+32,q.y-76,["第一只","第二只","第三只"][i],GOLD,1.1,bowls[i]);g.cue("splash")}
     g.local[10+i]=Math.max(.02,g.local[10+i])
   }
 },
 tile(g,q,dt){
   if(q.id.startsWith("bowl")){
     const i=Number(q.id.slice(4)),l=g.local
     if(l[10+i]>0){
       // The bowl sails out while occupied and comes back for missed jumps.
       l[10+i]=bound(l[10+i]+dt*(g.standing===q?.78:-.44),0,1)
     }
     q.x=q.originX+245*ease(l[10+i])
     q.y=q.originY+18*Math.sin(g.t*2.12+i)
   }
   if(q.id==="dinner"){
     q.visible=g.local[1]>.62||!!g.story[0]
     q.y=310+(g.story[0]?0:g.local[4])
   }
   if(q.id==="meal"&&g.story[0])q.visible=false
 },
 advance(g,dt){
   if(g.underground)return
   const f=g.local,p=g.p,s=g.story
   if(p.x<440)g.prompt("买哪只给嘉嘉呢？","小红帽0")
   else if(p.x<1392)g.prompt("先别急，让碗自己漂。","小海豹")
   if(p.x>2188&&p.x<2754)g.prompt("三个都不选！还有一只。","小红帽7")
   if(p.x>2760&&p.x<3170)speak(g,0)
   if(p.x>3067)f[1]=Math.min(1,f[1]+dt*1.48)
   if(p.x>3165&&p.x<3421)speak(g,1)
   if(s[0]){if(p.x<4362)speak(g,2);return}
   if(p.x>3692&&p.ground&&p.y>365)g.prompt("跳上碗沿，压低右边！","小海豹")
   if(f[1]<=.68)return
   const riding=g.standing?.id==="dinner"&&p.ground
   const tilt=riding?bound((p.x-3527)/137,-1,1):0
   f[4]=seek(f[4],tilt*14,dt*61)
   f[3]=seek(f[3],tilt*468,dt*1080)
   f[2]=Math.max(3382,f[2]+dt*f[3])
   if(f[2]>3682){
     f[2]=3806
     g.bonus=1;unlock(g,0,"小海豹","开饭啦！")
     g.cue("cat");g.burst(3836,371,GOLD,18,"heart")
   }
 },
 under(d,g){
   if(g.underground)return
   const top=BASE+31
   for(let i=0;i<68;i++){
     const x=537+i*31
     if(!g.seen(x))continue
     const y=top+10*Math.sin(g.t*3+i*.97)
     d.fill(x,y,32,419,"#117f9bbd")
     d.ellipse(x+17,y,24,13,"#5acad3",CREAM,2.7)
     d.ellipse(x+9,y+56+11*Math.sin(i+g.t*4),6,5,"#e1fffe70")
   }
   if(g.local[1]>0)d.feet("小海豹",3329,BASE+79*(1-g.local[1]),80)
 },
 surface(d,g,q){
   if(q.id.startsWith("bowl")){
     const i=Number(q.id.slice(4))
     d.art(bowls[i],q.x-8,q.y-17,q.w+16,114)
     d.line([q.x+7,q.y,q.x+q.w-7,q.y],INK,5);d.line([q.x+9,q.y-2,q.x+q.w-9,q.y-2],CREAM,3)
     if(g.standing===q&&g.local[10+i]<.88)indicator(d,q.x+q.w*.87,q.y-46,-Math.PI/2,AQUA,.81)
     return true
   }
   if(q.id==="dinner"){
     const c=d.c
     const angle=g.story[0]?0:g.local[4]*.009
     c.save();c.translate(3527,310);c.rotate(angle)
     d.art("海豹碗",-201,-31,402,150)
     d.line([-180,0,180,0],INK,6);d.line([-179,-2,179,-2],CREAM,3)
     if(!g.story[0]){
       d.icon("猫罐头",g.local[2]-3527,-36,69,false,Math.sin(g.t*4)*.05)
       indicator(d,125,-51+Math.sin(g.t*6)*6,0,RED)
     }
     c.restore()
     if(g.story[0]){
       d.icon("猫罐头",3802,406,72,false,.3)
       d.feet("饼干岁赞",3452,BASE,77,false,.14*Math.sin(g.t*4))
     }
     return true
   }
   return false
 },
 prop(d,g,p){
   if(p.id!=="feed")return false
   d.feet(g.story[0]?"嘉嘉吐舌":"嘉嘉抬头",p.x,p.y,p.size)
   return true
 },
}
home.push(seal)
