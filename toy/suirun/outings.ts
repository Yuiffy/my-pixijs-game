import { Plan,BASE,bound,ease,seek,tau } from "./world"
import { suits } from "./story"
import { type EpisodeScript, depart,holdFrame,unlock,speak,focusNear,popItem } from "./episode"
import { CREAM,INK,GOLD,AQUA,RED } from "./paper"
import { indicator,halo } from "./scene"

const bus:EpisodeScript={
 map(){
   const a=new Plan(8,5360)
   a.ground(0,1710)
   a.prop("公交站牌",274,BASE,195,"北","bus")
   a.prop("饼干岁坐直",425,BASE,80)
   a.loot("story",593,BASE-78,"两元钱袋",0,"pocket")
   a.tile(723,339,172,"ledge","handle")
   a.power(721)
   a.mark(1,803,266,"公交车票")
   a.row(950,309,5,57,18)
   a.prop("公交站牌",1230,BASE,207,"南","bus")
   a.stamp(1374)
   a.prop("公交车",1536,BASE,146,"","coach")
   a.wall(1729,"line","counter",265)
   a.tile(1489,297,192,"hold","handle","walk")
   a.arc(1624,253,5,267,64,-37)
   a.tile(1834,272,192,"ledge","counter")
   a.tile(2065,345,155,"break","shelf")
   a.ground(2196,2895)
   a.power(2314,BASE-34,"pepper")
   a.enemy("tart",2425,2577,BASE,"hop",78)
   a.row(2488,306,6,47,-17)
   a.tile(2631,333,236,"spring","towel")
   a.mark(2,2909,139,"透明钱袋")
   a.lift(2957,258,188,137,84,3.7,"handle")
   a.row(3057,239,4,56,18)
   a.ground(3357,4051)
   a.prop("公交站牌",3574,BASE,224,"中","bus")
   a.stamp(3651)
   a.mark(3,3893,273,"面包")
   a.lift(4140,335,172,23,-105,3,"towel")
   a.arc(3935,359,8,510,117,-23)
   a.ground(4484,5360,"shelf")
   a.flagStairs(undefined,"counter")
   a.prop("纸面包袋",5261,BASE,138,"","snacks")
   a.cellar(3761,3971,r=>{
     r.prop("面包",634,BASE,188)
     r.tile(443,326,374,"ledge","counter")
     r.loot("letter",628,213,"公交车票")
     r.prop("饼干岁",742,326,80)
     r.say(648,143,"我写完啦！作文题就叫……","小红帽0",612)
     r.row(288,393,4);r.row(815,393,4)
   },"bakery")
   return a.route
 },
 cupboard:"作文课 · 半节课的路",
 task(g){
   if(g.story[2])return g.local[0]?"下一站，幸福大道中":"下车了，快去上作文课！"
   if(g.p.x<987)return "幸福大道，到底哪一站？"
   if(g.p.x<1683)return "跳上去走近路，或按 ↓ 乘车"
   return g.p.x<3390?"两块零食钱都要留住！":"终于到了，看看手里的钱"
 },
 take(g,q){popItem(g,q,"两块！");g.story[0]=1;g.note([784,987],.068)},
 action(g){
   if(g.underground||g.local[0]>0||g.story[2]||Math.abs(g.p.x-1536)>142||g.p.y<385)return false
   g.local[0]=.001;g.story[2]=1;g.bonus=0;g.note([1046,784],.1);g.word(g.p.x,329,"买票啦",GOLD,1.05,"公交车票")
   return true
 },
 move(g,dt){
   if(g.underground||!g.local[0])return false
   g.local[0]+=dt
   const u=bound(g.local[0]/3.04,0,1)
   const x=1536+ease(u)*1970
   g.p.face=1;holdFrame(g,x,350+4*Math.sin(u*31))
   g.p.inv=.35
   if(u>=1){
     g.local[0]=0;g.p.y=BASE;g.p.ground=true;g.banner("幸福大道中路，到站了！","公交站牌")
     g.cue("box")
   }
   return true
 },
 advance(g){
   if(g.underground)return
   const x=g.p.x
   if(x<476)speak(g,0)
   if(x>660&&x<1056)speak(g,1)
   if(x>1070&&x<1386)speak(g,2)
   if(x>=1386&&x<1693&&!g.story[2])g.prompt("跳上车顶，走回去省两块！","透明钱袋")
   if(x>3385&&!g.story[2])g.bonus=2
   if(x>3520&&x<4241&&!g.story[2])g.prompt("辛苦啦，两块都还在。","饼干岁赞")
 },
 bonus:g=>g.story[2]?"买票赶上了课":"保住两块零食钱",
 reward:g=>g.story[2]?"上课铃和车门一起叮了一声。今天的作文题就叫《先到的我，没到的零食》。":g.episode.reward,
 prop(d,g,p){
   if(p.id==="bus"){
      d.feet(p.art,p.x,BASE,p.size)
      d.badge(p.x-58,BASE-p.size*.73,116,37,CREAM,INK,2,6,2)
      d.label("幸福大道"+p.caption,p.x,BASE-p.size*.73+19,18,INK)
      return true
   }
   if(p.id==="coach"){
      if(!g.local[0])d.feet(p.art,1536,BASE,p.size)
      return true
   }
   if(p.id==="snacks"&&g.story[2]){d.feet("公交车票",p.x,BASE,102);return true}
   return false
 },
 surface(d,g,q){
   if(q.id==="walk"){
     if(!g.local[0])d.art("handle",q.x,q.y,q.w,20)
     return true
   }
   if(q.id==="line"){
     d.box(q.x+9,287,17,149,"#58b7a5",5,INK,3);d.box(q.x-23,266,78,43,GOLD,10,INK,3)
     d.label("步行",q.x+16,288,19,INK);indicator(d,q.x+16,236,Math.PI,AQUA,.76);return true
   }
   return false
 },
 above(d,g){
   if(g.underground)return
   if(g.local[0]){
     d.ellipse(g.p.x,439,137,7,"#3712256a")
   }else if(g.story[0]&&!g.story[2]&&g.p.x<4876){
     d.icon("两元钱袋",g.p.x-29*g.p.face,g.p.y-31,49,false,.08*Math.sin(g.t*7))
   }
   if(g.p.x>1288&&g.p.x<1677&&!g.story[2]){
     indicator(d,1620,251+6*Math.sin(g.t*5),0,GOLD)
   }
 },
}
// A ticket changes the ride itself. The audience sees her in the passenger window.
bus.hero=(d,g)=>{
 if(!g.local[0]||g.underground)return false
 const x=g.p.x,y=g.p.y+96
 d.feet("公交车",x,y,180)
 d.box(x-83,y-141,86,55,"#6f4770",9,INK,3)
 d.c.save()
 d.c.beginPath();d.c.rect(x-81,y-139,82,51);d.c.clip()
 d.feet(suits[g.journal.skin]+0,x-40,y-60,78)
 d.c.restore()
 d.box(x-83,y-90,87,7,"#ffc368",3,INK,2)
 for(let j=0;j<2;j++){
   const h=bound((g.local[0]-.19*j)/.71,0,1)
   if(h<1)d.icon("一元钱",x-77+172*h,y-181+78*h-76*Math.sin(h*Math.PI),36-j*3)
 }
 return true
}
export const outings:EpisodeScript[]=[bus]


const routeIcons=["衣架招牌","cat-cup","锅盔"]
const order=[1,2,0]
const bakery:EpisodeScript={
  map(){
    const a=new Plan(9,5210)
    a.ground(0,933,"shelf")
    a.prop("饼干岁跑",261,BASE,87)
    a.power(384)
    a.tile(533,336,192,"hold","handle","shop0")
    a.mark(1,634,226,"衣架招牌")
    a.arc(814,356,6,297,103,28)
    a.ground(1083,1764)
    a.tile(1187,308,188,"hold","counter","shop1")
    a.row(1215,272,4,45)
    a.enemy("tart",1451,1594,BASE,"slide",92)
    a.stamp(1660)
    a.tile(1858,338,182,"hold","counter","shop2")
    a.mark(2,1315,210,"cat-cup")
    a.ground(2103,5210,"counter")
    a.power(2194,BASE-36,"pepper")
    a.prop("面包售罄小店",2711,BASE,291,"","bread")
    a.loot("story",2673,350,"空面包袋",0,"empty")
    a.wall(3021,"bag")
    a.stamp(3240)
    a.mark(3,1952,231,"锅盔")
    a.tile(3272,357,152,"ledge","handle")
    order.forEach((j,i)=>{
       a.tile(3622+i*159,322-(i%2)*48,135,"hold","counter","door"+j)
    })
    a.wall(4206,"return")
    a.flagStairs(undefined,"shelf")
    a.prop("贝果脆",5105,BASE,92)
    a.cellar(2310,2946,r=>{
      r.row(485,384,6)
      r.prop("贝果脆",623,BASE,145)
      r.tile(272,343,184,"lift","counter")
      r.tile(765,271,199,"ledge","counter")
      r.loot("letter",853,172,"贝果脆碎片")
      r.say(596,148,"大面包卖完了，袋底还有贝果脆。","饼干岁赞",547)
    },"bakery")
    return a.route
  },
  cupboard:"摸摸空口袋",
  task(g){
    if(!g.story[0])return "记住沿路三家店"
    if(g.story[1]>=3)return "不靠导航，也能认路！"
    return "倒着踩店招回车站   "+g.story[1]+" / 3"
  },
  goal:g=>g.story[1]>=3,
  boot(g){if(g.cp>=2)g.story[0]=1},
  take(g,q){
     popItem(g,q)
     g.story[0]=1;g.local[1]=1.7
     g.note([622,493,392,247],.085)
     g.burst(q.x,q.y,CREAM,6,"贝果脆碎片")
     g.punch(.09,5)
  },
  focus(g,cam){
    return g.story[0]&&g.story[1]<3?focusNear(g,cam,3843,3759,4137,50):cam
  },
  advance(g,dt){
    if(g.underground)return
    const x=g.p.x
    g.local[1]-=dt;g.local[2]-=dt
    if(!g.story[0]){
      if(x<362)g.prompt("导航说，再拐十个弯！","小红帽7")
      if(x>2322)speak(g,0)
      if(x>2863)g.prompt("← 看看店门的袋子","饼干岁")
    }else if(g.story[1]<3){
      if(x<3190)speak(g,1)
      if(x>3372){
        g.local[0]+=dt
        if(g.local[2]>0)g.prompt("呀，方向反了，看招牌！","饼干岁惊")
        else if(g.local[0]<4)g.prompt("按来时的反方向，跳上招牌。","小红帽0")
        else g.prompt(["先回锅盔店。","下一家卖猫猫杯。","最后是挂着衣架的那间。"][g.story[1]],routeIcons[2-g.story[1]])
      }
    }else if(x<4715)speak(g,2)
  },
  tile(g,q){
    if(q.id==="return"&&g.story[1]>=3)q.visible=false
    if(q.id==="bag"&&g.story[0])q.visible=false
    if(q.id.startsWith("shop"))q.y=q.originY+12*Math.sin(g.t*2+Number(q.id.slice(4)))
  },
  land(g,q){
    if(!q.id.startsWith("door")||g.underground)return
    const which=Number(q.id.slice(4)),s=g.story
    if(which===2-s[1]){
      s[1]++;q.shake=.18;g.score+=270
      g.note([[587,740,988][s[1]-1]],.106)
      g.burst(q.x+q.w*.5,q.y,AQUA,17)
      if(g.local[0]<4)g.bonus++
      g.local[0]=0
      if(s[1]===3){g.cue("magic");g.banner("导航还没醒，我先到了。","地铁拉环",1.53)}
    }else if(which<2-s[1]){
      g.local[2]=1.32;g.local[0]=4;g.cue("bonk");q.shake=.34
    }
  },
  above(d,g){
    if(g.underground)return
    const s=g.story
    if(s[0]&&g.seen(2711)){
       d.badge(2626,214,171,59,RED,INK,5,11)
       d.label("今日售罄",2711,244,29,CREAM)
    }
    if(!s[0]&&g.p.x<2461){
       const x=g.p.x+81,y=189
       d.badge(x-73,y-25,146,46,CREAM,INK,3,23)
       for(let j=0;j<3;j++)d.fade([636,1278,1950][j]<g.p.x?1:.29,()=>d.icon(routeIcons[j],x-44+44*j,y,36))
       d.label("去程",x,y-40,14,CREAM,"center",INK,4)
    }
  },
  surface(d,g,q){
    if(g.underground)return false
    if(q.id==="bag"||q.id==="return"){
       const center=q.x+q.w*.5
       d.art("衣架招牌",center-76,78,152,208)
       d.line([center,222,center,BASE],INK,16);d.line([center,219,center,BASE],"#cb773c",8)
       d.badge(center-49,278,98,49,RED);d.label(q.id==="bag"?"先取袋":"认路",center,303,20,CREAM)
       return true
    }
    const far=q.id.startsWith("shop"),close=q.id.startsWith("door")
    if(!far&&!close)return false
    const idx=Number(q.id.slice(4)),x=q.x+q.w/2,y=q.y
    const used=close&&idx>2-g.story[1]
    const target=close&&idx===2-g.story[1]&&g.local[0]>3
    d.line([x-29,y+17,x-29,y+49,x+29,y+49,x+29,y+17],INK,6)
    d.art("handle",q.x,y,q.w,34)
    d.circleArt(routeIcons[idx],x,y+65,37,used?AQUA:CREAM,INK)
    if(used)d.label("✓",x+36,y+43,24,AQUA,"center",INK,4)
    if(target)indicator(d,x,y-48+Math.sin(g.t*6)*4)
    return true
  },
  hero(d,g){
    const v=g.local[1]
    if(g.underground||v<=.48||!g.p.ground||Math.abs(g.p.vx)>167||g.journal.skin!==0)return false
    d.feet(v>1?"小岁倒空袋":"小岁递贝果",g.p.x,g.p.y,g.p.power?119:96,g.p.face<0)
    return true
  },
  bonus:g=>"认路  "+g.bonus+" / 3",
}
outings.push(bakery)


const straps=[814,1314,2848]
const seat:EpisodeScript={
 map(){
   const p=new Plan(10,4650)
   p.ground(0,744)
   p.prop("地铁纸袋",241,BASE,109)
   p.power(410)
   p.row(523,367,4,58,-27)
   for(let i=0;i<3;i++){
     const x=straps[i]
     p.tile(x-88,297,176,"rail","stage","strap"+i)
   }
   p.ground(839,1530,"stage",BASE+23)
   p.ground(1677,2614)
   p.arc(845,195,7,374,66,52)
   p.mark(1,1076,153,"地铁纸袋")
   p.mark(2,1569,158,"地铁拉环")
   p.prop("饼干岁坐直",1780,BASE,98)
   p.prop("饼干岁坐直",1914,BASE,101)
   p.prop("饼干岁打盹",2044,BASE,108)
   p.stamp(2188)
   p.power(2306,BASE-32,"pepper")
   p.row(2440,347,6,50,-22)
   p.ground(2684,3011,"counter",BASE+20)
   p.ground(3189,4650)
   p.mark(3,3084,147,"翻盖手机")
   p.tile(3320,339,154,"ledge","handle")
   p.tile(3555,363,177,"hold","counter","seat")
   p.wall(3864,"ride")
   p.flagStairs()
   p.prop("翻盖手机",4578,BASE,113)
   p.cellar(2388,3256,r=>{
     r.ground(417,871,"towel",331)
     r.loot("letter",763,211,"地铁纸袋")
     r.row(494,284,5)
     r.prop("饼干岁打盹",572,331,99)
     r.say(567,168,"这头强冷，那头弱冷，走！","小红帽0",583)
   },"metro")
   return p.route
 },
 cupboard:"换个车厢看看",
 task(g){if(g.story[0])return "有座啦，赶紧回消息！";if(g.p.x>3090)return "等座位空出来，再跳上去";return g.local[1]>0?"摆到右边时，按跳松手":"跳上拉环，荡过车厢"},
 tile(g,t){
   if(t.id==="ride"&&g.story[0])t.visible=false
   if(t.id==="seat"&&!g.story[0]&&g.local[2]<1.01)t.visible=false
   if(t.id.startsWith("strap")){
     const i=Number(t.id.slice(5)),theta=.59*Math.sin(g.t*2.06+i*1.21)
     t.x=straps[i]-t.w/2+222*Math.sin(theta)
     t.y=91+215*Math.cos(theta)
   }
 },
 focus(g,x){return g.story[0]?x:focusNear(g,x,3600,3453,3860)},
 goal:g=>!!g.story[0],
 land(g,q){
   if(q.id.startsWith("strap")){
      const i=Number(q.id.slice(5))
      if(!g.story[2+i]){g.story[2+i]=1;g.cpStory[2+i]=1;g.bonus++;g.cue("snap");g.burst(g.p.x,g.p.y-3,AQUA,13)}
   }
   if(q.id==="seat"&&!g.story[0]){
      unlock(g,0,"地铁空座","坐下啦！")
      g.local[3]=1.24;g.p.vx=0
      g.note([880,988,1174],.08)
   }
 },
 advance(g,dt){
   if(g.underground)return
   const p=g.p,l=g.local
   l[3]=Math.max(0,l[3]-dt)
   const strap=g.standing?.id.startsWith("strap")
   if(strap){
     l[1]=.11
   }else{
     if(l[1]>0&&p.vy<-500&&g.direction>0){p.vx=465;g.fast=.69;g.cue("flutter");l[1]=0}
     l[1]=Math.max(0,l[1]-dt)
   }
   if(p.x<590)speak(g,0)
   if(p.x>1620&&p.x<2100)speak(g,1)
   if(p.x>2161&&p.x<2470)speak(g,2)
   if(p.x>2979&&l[2]<1.81){
     if(l[2]===0)g.note([740,554],.22)
     l[2]+=dt
     if(l[2]>=1.01&&l[2]-dt<1.01){g.cue("posted");g.burst(3628,337,AQUA,23)}
   }
   if(l[2]>=1&&!g.story[0]&&p.x>3730)g.prompt("← 空座在这边，跳上去！","地铁空座")
   if(g.story[0]&&p.x<4120)g.prompt("第一件事，查查坐过站没。","翻盖手机")
 },
 surface(d,g,q){
    if(q.id==="ride"){
       d.box(q.x+8,-194,23,631,"#92c7c8",9,INK,4);d.circleArt("地铁拉环",q.x+19,225,43)
       return true
    }
    if(q.id==="seat")return true
    if(!q.id.startsWith("strap"))return false
    const i=Number(q.id.slice(5)),x=q.x+q.w/2
    d.line([straps[i],-135,straps[i],91,x,q.y-6],INK,14)
    d.line([straps[i],-135,straps[i],91,x,q.y-5],GOLD,7)
    d.ellipse(straps[i],91,15,15,RED,INK,3)
    d.pin("地铁拉环",x,q.y-60,123,false,.36*Math.sin(g.t*2.06+i*1.21))
    d.art("handle",q.x,q.y-3,q.w,25)
    return true
 },
 above(d,g){
    if(g.underground)return
    const v=g.local[2]
    d.feet("地铁空座",3637,BASE,155)
    if(v<1.01)d.feet(v<.44?"饼干岁打盹":"饼干岁坐直",3637+324*ease((v-.44)/.57),367+70*ease(v),87)
    else if(!g.story[0]){halo(d,3638,357,87,AQUA);indicator(d,3638,256+Math.sin(g.t*5)*8)}
    if(!g.story[0]){
      d.feet("地铁纸袋",g.p.x-23*g.p.face,g.p.y-4,49,false,g.p.vx*.00065)
    }else{
      d.feet("地铁纸袋",3571,BASE,85)
      if(g.local[3]>0)d.icon("翻盖手机",g.p.x+43,g.p.y-72,62,false,.23)
    }
 },
 bonus:g=>"拉环接力 "+g.bonus+"/3",
}
outings.push(seat)

const luggage:EpisodeScript={
 map(){
   const a=new Plan(11,5430)
   a.ground(0,981,"counter")
   a.prop("笔电",257,BASE,104,"","missing")
   a.power(414)
   a.row(517,372,4,55,-29)
   a.tile(610,332,186,"ledge","handle")
   a.mark(1,717,233,"笔电")
   a.ground(1140,1987)
   a.arc(857,344,6,351,84,10)
   a.enemy("battery",1289,1452,BASE,"hop",92,61)
   a.stamp(1553)
   a.tile(1657,328,209,"hold","shelf","lever")
   a.wall(1891,"cart")
   a.row(1703,255,3)
   const cart=a.tile(1818,354,284,"raft","counter","ride")
   cart.cycle=4.08
   a.tile(2242,247,201,"ledge","handle")
   a.mark(2,2332,165,"电脑包")
   a.arc(2410,295,6,388,67)
   const first=a.part.items[a.part.items.length-6]
   first.y=first.oy=212
   a.tile(2760,211,185,"ledge","handle")
   a.row(2789,164,3)
   a.ground(3064,4100)
   a.stamp(3207)
   a.power(3310,BASE-31,"pepper")
   a.tile(3563,318,192,"ledge","handle")
   a.tile(3786,234,213,"hold","stage","terminal")
   a.wall(4048,"pass")
   a.mark(3,3897,158,"客机")
   a.ground(4271,5430,"counter")
   a.arc(4053,287,7,353,75,87)
   a.prop("行李箱",4422,BASE,143)
   a.flagStairs(undefined,"stage")
   a.cellar(3429,3963,r=>{
      r.prop("双人自行车",595,BASE,204,"","bike")
      r.loot("letter",561,229,"双人自行车")
      r.row(294,287,5);r.row(749,287,4)
      r.tile(310,349,217,"ledge","counter")
      r.tile(720,349,217,"ledge","counter")
      r.say(622,146,"手刹！咱俩的车又跑啦！","栞栞",570)
   },"bakery")
   return a.route
 },
 task(g){
   if(!g.story[0])return "跳到行李车前面的踏板"
   if(!g.story[1])return g.cp<2?"跳上行李车，陪栞栞走":"帮栞栞点亮上层登机口"
   return "谢谢你多走的那一段"
 },
 goal:g=>!!g.story[1],
 cupboard:"别让单车溜了",
 boot(g){
   g.local[1]=g.cp>=2?1:0
   if(g.cp>=2)g.story[0]=1
 },
 focus(g,cam){return !g.story[0]?focusNear(g,cam,1742,1650,1870):cam},
 land(g,q){
   if(q.id==="lever"&&!g.story[0]){
     unlock(g,0,"行李车","放下踏板")
     g.cue("snap");g.local[0]=.002
   }
   if(q.id==="ride"&&!g.story[1])g.local[3]=1
   if(q.id==="terminal"&&!g.story[1]){
     unlock(g,1,"客机","给你开门！")
     g.cue("star");g.bonus=1;g.local[5]=.001
   }
 },
 tile(g,q,dt){
   const l=g.local
   if(q.id==="cart"&&g.story[0]||q.id==="pass"&&g.story[1])q.visible=false
   if(q.id==="lever"&&g.story[0])q.y=seek(q.y,395,dt*189)
   if(q.id==="ride"){
     q.visible=!!g.story[0]
     if(!q.visible)return
     const on=g.standing===q
     if(l[3]&&l[1]<1&&(on||g.p.x>2247||g.p.x>q.x-89))l[1]=bound(l[1]+dt/4.28,0,1)
     q.x=1818+l[1]*1095
     q.y=354-32*Math.sin(l[1]*Math.PI)
   }
 },
 advance(g,dt){
   if(g.underground){
     const m=g.area.items.find(it=>it.kind==="letter")
     if(m)m.x=570+155*Math.sin(g.t*1.93)
     return
   }
   const l=g.local,p=g.p
   if(p.x<474)g.prompt("奇怪，我桌上的电脑呢？","小红帽0")
   if(p.x>502&&p.x<993)speak(g,0)
   if(p.x>1017&&p.x<1433)speak(g,1)
   if(p.x>1464&&p.x<1868)speak(g,2)
   if(g.story[0]){
      l[0]=Math.min(1,l[0]+dt*1.9)
      if(p.x>1854&&p.x<2201)g.prompt("站上车，让它自己走！","栞栞")
      if(l[3]&&p.x>2704&&p.x<3331)g.prompt("你登机口在那边吧，我先帮你开！","小红帽7")
   }
   if(g.story[1])l[5]=Math.min(6,l[5]+dt)
   if(p.x>3780&&p.x<4056&&!g.story[1]&&p.y>330)g.prompt("← 上面那条路我帮你开。","小红帽0")
 },
 prop(d,g,p){
   if(p.id==="missing"){
     d.fade(.26,()=>d.feet(p.art,p.x,p.y,p.size))
     d.label("？",p.x,BASE-97,39,CREAM,"center",INK,6)
     return true
   }
   if(p.id==="bike"){
     d.feet(p.art,p.x+155*Math.sin(g.t*1.93),BASE,p.size,true)
     return true
   }
   return false
 },
 surface(d,g,q){
   if(q.id==="ride"){
      d.art("行李车",q.x-4,q.y-145,q.w+7,213)
      d.art("handle",q.x,q.y-4,q.w,28)
      return true
   }
   if(q.id==="pass"||q.id==="cart"){
      d.box(q.x+5,100,26,337,"#28999f",9,INK,3)
      d.box(q.x-40,130,121,69,INK,10,CREAM,2)
      d.label(q.id==="pass"?"A 02":"来接你",q.x+18,165,24,GOLD)
      return true
   }
   return false
 },
 above(d,g){
   if(g.underground||g.phase==="post"||g.phase==="celebrate"||g.phase==="finish")return
   const v=g.local
   let x=Math.min(1740,g.p.x+306),y=BASE
   if(g.story[0]){
     x=1740+ease(v[0])*313+v[1]*1095
     y=BASE-ease(v[0])*83-32*Math.sin(Math.PI*v[1])-102*Math.sin(Math.PI*v[0])
   }
   if(g.cp>=2||g.p.x>3121){
     x=seek(3173,g.p.x+190,Math.max(0,g.p.x-3119)*1.5)
     x=Math.min(3901,x)+v[5]*228
     y=BASE-168*ease(v[5]/1.1)-150*ease((v[5]-1.1)/1.7)
   }
   d.fade(1-ease((v[5]-1.27)/.69),()=>{
     d.feet("栞栞",x,y,126,g.story[0]!==0,Math.sin(g.t*6)*.024)
     d.icon("电脑包",x+(x<g.p.x?-32:32),y-39,58,false,Math.sin(g.t*7)*.109)
   })
   if(!g.story[0]){
     d.icon("行李车",1987,365,153)
     indicator(d,1762,194+6*Math.sin(g.t*6))
   }
   if(g.p.x>3260){
     d.feet("客机",4210+v[5]*44,184-v[5]*47,121)
     if(g.story[1]){
       for(let j=0;j<9;j++)d.ellipse(3966+44*j,279-j*11,8,8,v[5]*12>j?GOLD:INK,CREAM,2)
     }else indicator(d,3890,119+5*Math.sin(g.t*7),0,AQUA)
   }
 },
}
outings.push(luggage)
