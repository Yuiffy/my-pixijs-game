import { BASE,bound,ease,Plan,seek,tau } from "./world"
import { AQUA, CREAM, GOLD, INK, RED, type Paper } from "./paper"
import { suits } from "./story"
import { type EpisodeScript, depart, focusNear, holdFrame, popItem, speak, unlock } from "./episode"
import { halo, indicator } from "./scene"
import type { Run } from "./engine"
export const gala:EpisodeScript[]=[]

const shots=[[710,437],[1793,329],[2962,267]]
function instant(d:Paper,g:Run,i:number,cx:number,cy:number,size:number,angle:number){
    const m=g.story[1+i],c=d.c
    c.save();c.translate(cx,cy);c.rotate(angle);c.scale(size/132,size/132)
    d.badge(-66,-76,132,152,CREAM,INK,3,5,3)
    c.save();c.beginPath();c.rect(-57,-66,114,111);c.clip()
    d.cover("stage-pola",-57,-66,114,111,.27*(i+1),.64)
    d.fill(-57,-66,114,111,["#ea536936","#9456dc2c","#ffbd0134"][i])
    if(!m)d.label("?",0,-9,31,CREAM,"center",INK,4)
    else{
        const key=m===1?suits[g.journal.skin]+"蹲下":suits[g.journal.skin]+(m===4?[5,0,"比耶"][i]:m===3?4:2)
        d.feet(key,0,m===1?112:m===2?83:m===4?38:46,m===1?119:m===2?126:103,g.story[8+i]===1)
        d.star(42,-52,7,CREAM,.34)
    }
    c.restore()
    d.label(["咔嚓","脑袋！","半身","起跳","全身！"][m],0,60,16,INK)
    c.restore()
}
function shutter(g:Run,i:number){
   const [x,y]=shots[i],s=g.story
   if(s[1+i])return
   const crouch=g.local[6]>0||!i&&g.p.ground
   const distance=Math.abs(g.p.y-y)
   const pose=crouch?1:distance<49?4:!g.p.ground&&distance<103?3:2
   s[0]++;s[i+1]=pose;s[8+i]=g.p.face<0?1:2
   g.cpStory[0]=s[0];g.cpStory[i+1]=pose;g.cpStory[8+i]=s[8+i]
   if(pose===4)g.bonus++
   g.local[i]=.001;g.cue("snap")
   if(g.journal.motion)g.white=.67
   g.note([523+i*114,784+i*114],.082);g.score+=pose===4?430:180;g.burst(x,y-45,GOLD,14)
}
const camera:EpisodeScript={
 map(){
   const a=new Plan(24,3970)
   a.ground(0,958,"stage")
   a.prop("回信雾窗",272,BASE,107)
   a.power(427)
   a.tile(869,343,142,"ledge","stage")
   a.mark(1,935,221,"头顶拍立得")
   a.lift(1118,268,164,70,55,3.1,"stage")
   a.row(1109,206,5,48,11)
   a.ground(1417,2121,"stage")
   a.stamp(1494)
   a.tile(1647,329,294,"hold","stage","podium")
   a.power(1516,BASE-38,"pepper")
   a.mark(2,1905,172,"场务拍立得")
   a.enemy("camera",1938,2071,BASE,"hop",83)
   a.ground(2268,2683,"stage")
   a.arc(2080,348,6,295,91,26)
   a.stamp(2311)
   a.tile(2581,343,168,"hold","stage","podium")
   a.tile(2830,267,274,"hold","stage","podium")
   a.mark(3,3048,145,"舞台拍立得")
   a.ground(3148,3970,"stage")
   a.tile(3299,323,171,"ledge","stage")
   a.arc(3256,263,8,418,82,-37)
   a.cellar(2413,2577,r=>{
      r.prop("场务拍立得",621,BASE,147)
      r.tile(330,342,162,"hold","stage","sheet0")
      r.tile(573,261,149,"hold","stage","sheet1")
      r.tile(797,342,148,"hold","stage","sheet2")
      r.loot("letter",636,164,"头顶拍立得")
      r.row(307,226,4);r.row(791,226,4)
      r.say(586,131,"拍舞蹈的诀窍？给脑袋留个位置。","饼干岁赞",555)
   },"stage-pola")
   return a.route
 },
 cupboard:"翻翻场务拍的底片",
 task(g){
    if(g.story[0]===3)return "拍完啦，去冲洗三张照片"
    return "对准取景框，↓ 也能蹲   "+g.story[0]+" / 3"
 },
 action(g){
    if(g.underground||!g.p.ground)return false
    g.local[6]=.49
    return true
 },
 tile(g,q){
   if(q.id==="podium")q.shake=0
 },
 advance(g,dt){
   if(g.underground)return
   const {p,local:v,story:s}=g
   v[6]=Math.max(0,v[6]-dt)
   for(const [i,[x]] of shots.entries()){
       if(s[i+1]){if(v[i])v[i]+=dt;continue}
       if(p.x>x-136&&p.x<x-6&&!i&&p.ground)v[6]=.36
       if(p.x>=x-8&&p.x<=x+136&&p.y<=BASE+9)shutter(g,i)
   }
   if(p.x<488){if(g.journal.finished[24])g.prompt("看到蛋糕就起跳，落在框里！","饼干岁赞");else speak(g,0)}
   else if(p.x<1288)speak(g,1)
   else if(p.x>2857){if(g.bonus===3)g.prompt("场务，你是不是也跳起来了？","小红帽7");else speak(g,2)}
   if(p.x>1296&&p.x<2714)g.prompt("踩着台阶走到白框里，别蹲！","饼干岁")
 },
 hero(d,g){
   if(g.underground||!g.p.ground||!g.local[6])return false
   d.feet(suits[g.journal.skin]+"蹲下",g.p.x,g.p.y,g.p.power?88:72,g.p.face<0)
   return true
 },
 under(d,g){
    if(g.underground)return
    const {story:s,local:v}=g
    if(g.seen(426)){d.ellipse(430,BASE-4,38,7,GOLD,INK,3);indicator(d,430,337,Math.PI,AQUA,.94)}
    for(const [i,[x,y]] of shots.entries()){
       if(!g.seen(x,384))continue
       const time=v[i]
       if(!s[i+1]){
          d.ellipse(x+2,y,87,11,"#ffdf86",INK,3)
          d.line([x-65,16,x-106,y,x+106,y,x+65,16],"",0,"#fffaba85",true)
          const top=y-145
          d.box(x-78,top,156,151,"#fffefa26",18,CREAM,3)
          for(const u of [-1,1])for(const h of [-1,1]){
             const xx=x+u*77,yy=top+76+h*74
             d.line([xx-u*28,yy,xx,yy,xx,yy-h*25],INK,9)
             d.line([xx-u*28,yy,xx,yy,xx,yy-h*25],GOLD,4.7)
          }
          d.ellipse(x,y-63,11,11,"",CREAM,2)
          d.icon("场务拍立得",x-147,BASE-43,113,false,-.12)
          const n=Math.ceil(bound((x-g.p.x)/100,1,3))
          d.label(n,x-140,BASE-126,32,CREAM,"center",INK,6)
       }else if(time>0&&time<2.58){
          const u=ease(time/.43)
          instant(d,g,i,x-106+236*u,380-(395-Math.max(137,y-110))*u,123*u+.02,.12*u)
       }
    }
 },
 surface(d,g,q){
    if(q.id.startsWith("sheet")){
       const i=Number(q.id.slice(-1))
       instant(d,g,i,q.x+q.w*.5,q.y+61,123,0)
       return true
    }
    if(q.id!=="podium")return false
    d.box(q.x,q.y,q.w,219,"#42183a",9,INK,3)
    d.art("stage",q.x,q.y,q.w,37)
    for(let i=0;i<7;i++)d.ellipse(q.x+(i+.5)*q.w/7,q.y+52,7,7,(Math.floor(g.t*6)+i)%3?GOLD:RED)
    return true
 },
 postcard(d,g,x,y,w,h){
    const k=Math.min(w*.389,h*.59)
    for(let i=0;i<3;i++)instant(d,g,i,x+w*(.19+.31*i),y+h*(i===1?.62:.416),k,[.092,-.136,.11][i])
 },
 reward:g=>g.story.slice(1,4).includes(1)?g.episode.reward:"这回拍清楚啦！下一支舞还要麻烦你，蹲下去的时候也跟我一起蹲。",
 bonus:g=>"拍到全身  "+g.bonus+" / 3",
}
gala.push(camera)

const routine=[{bit:1,key:"←",what:"往左甩腿",art:"岁己甩腿"},{bit:2,key:"→",what:"换一条腿",art:"小岁换腿"},{bit:16,key:"↓",what:"蹲下",art:"岁己蹲下"},{bit:4,key:"跳",what:"跳一下",art:"小岁比耶"}]
function dancing(g:Run){return !g.underground&&g.local[0]>0&&g.local[4]===0}
const recess:EpisodeScript={
 map(){
   const a=new Plan(25,3650)
   a.ground(0,842,"stage")
   a.prop("休息椅",311,BASE,135)
   a.prop("饼干岁打拍子",609,BASE,127)
   a.power(456)
   a.tile(706,322,172,"ledge","stage")
   a.mark(1,795,218,"应援棒")
   a.tile(992,277,208,"lift","stage").rideY=69
   a.arc(891,235,8,429,78,110)
   a.ground(1284,2215,"stage")
   a.stamp(1357)
   a.tile(1561,353,417,"hold","stage","dance")
   a.wall(2041,"show")
   a.mark(2,1771,188,"休息椅")
   a.tile(2227,343,159,"ledge","stage")
   a.ground(2471,3650,"stage")
   a.stamp(2542)
   a.power(2702,BASE-35,"pepper")
   a.tile(2839,319,161,"hold","stage","chair")
   a.mark(3,2924,241,"小岁喘气")
   a.tile(3106,250,187,"ledge","stage")
   a.row(3156,182,5,50,-6)
   a.cellar(2627,3025,r=>{
       r.prop("休息椅",613,BASE,141)
       r.prop("饼干岁打盹",615,377,89)
       r.tile(373,261,147,"ledge","stage")
       r.tile(718,275,175,"ledge","stage")
       r.loot("letter",603,147,"休息椅")
       r.row(310,213,4);r.row(785,223,4)
       r.say(573,147,"别告诉她，原本只安排了休息。","饼干岁打拍子",515)
   },"dance")
   return a.route
 },
 cupboard:"谁动了休息时间",
 task(g){
    if(dancing(g)){
       const n=routine[g.story[0]]
       return n?"跟着做   "+n.key+"  "+n.what:"累了……歇会儿！"
    }
    if(g.story[1])return "歇好啦，去拉下帷幕！"
    return g.story[0]===4?"找到椅子，真的坐一下":"跳上聚光灯下的舞台"
 },
 goal:g=>g.story[0]===4,
 focus(g,x){return g.local[4]?x:focusNear(g,x,1770,1519,2046,56)},
 land(g,q){
    if(q.id==="dance"&&g.story[0]<4){
       g.local[0]=.001;g.local[1]=.001
       g.note([523,659,784],.091);g.p.inv=1.3
    }
    if(q.id==="chair"&&!g.story[1]){
       g.story[1]=1;g.local[6]=.001;g.score+=250
       g.p.hp=3;g.cue("heart");g.burst(g.p.x,q.y,GOLD,12)
    }
 },
 tile(g,q){
    if(q.id==="show"&&g.story[0]===4)q.visible=false
 },
 move(g,dt){
    if(!dancing(g))return false
    const {story:s,local:v,p}=g
    const n=s[0]
    v[0]+=dt;v[1]+=dt
    const jump=n===4?Math.max(0,Math.sin(bound(v[1]/.79,0,1)*Math.PI))*124:0
    holdFrame(g,seek(p.x,1770,dt*513),353-jump)
    if(n===4){
       if(v[1]>.84){
          v[4]=.001;g.p.ground=true;g.p.jumps=0;g.p.face=1
          g.p.squish=.11;g.burst(p.x,353,GOLD,16)
          g.note([659,494,440],.145)
          g.banner("说好的中场休息呢？","小岁喘气",1.32)
       }
       return true
    }
    for(const [at,sound] of [[.335,"dance-tick"],[.62,"dance-beat"]] as const){
      if(v[1]>=at&&(v[1]-at)%.57<dt)g.cue(sound)
    }
    const miss=(g.pressed&23)&&!(g.pressed&routine[n].bit)
    if(v[1]>.23&&miss){v[3]=.31;g.cue("box")}
    v[3]=Math.max(0,v[3]-dt)
    if(v[1]>.21&&(g.held&routine[n].bit||g.pressed&routine[n].bit||v[7])){
       const pulse=v[1]-.62
       if(Math.abs(pulse-Math.round(pulse/.57)*.57)<.176){
          g.bonus++;g.cue("dance-hit");g.word(1889,248,"合拍！",GOLD,.57,"应援棒")
       }
       g.score+=220;v[7]=0;s[0]++;v[1]=0
       g.note([[392,493,587,784][n]],.081)
       g.burst(p.x,p.y-52,[RED,AQUA,GOLD,CREAM][n],14)
       g.punch(.035,3)
    }else if((g.pressed&routine[n].bit)&&v[0]>.21)v[7]=1
    return true
 },
 advance(g,dt){
    if(g.underground)return
    const {p,story:s,local:v}=g
    if(p.x<467)speak(g,0)
    else if(p.x<1050)speak(g,1)
    else if(p.x<1580)speak(g,2)
    if(!s[0]&&p.x>1930&&!v[0])g.prompt("← 聚光灯正中，跳上去。","饼干岁打拍子")
    if(dancing(g))g.prompt(s[0]<4?"亮了就跟我做，做错能再来！":"这叫……休息？",s[0]<4?"饼干岁打拍子":"小岁喘气")
    if(v[4])v[4]+=dt
    if(v[6])v[6]+=dt
    if(s[1]&&p.x>2884)g.prompt("这回真歇到了！","小岁求夸")
 },
 surface(d,g,q){
    if(q.id==="show"){
       d.box(q.x-6,27,57,413,"#c22244",19,INK,4)
       for(let i=0;i<4;i++)d.line([q.x+i*14,55,q.x+i*14,415],i%2?"#901435":"#f75d54",5)
       d.icon("bow",q.x+19,273,105)
       return true
    }
    if(q.id==="chair"){
       d.feet("休息椅",q.x+79,BASE,169)
       d.art("stage",q.x,q.y,q.w,22)
       return true
    }
    if(q.id!=="dance")return false
    d.art("stage",q.x,q.y,q.w,49)
    d.box(q.x+4,q.y+43,q.w-8,43,"#5d2155",8,INK,3)
    for(let j=0;j<14;j++)d.ellipse(q.x+j*29+19,418,7,7,Math.floor(g.t*7+j)%4?GOLD:CREAM)
    return true
 },
 hero(d,g){
    if(g.underground)return false
    const v=g.local,p=g.p,n=g.story[0]
    if(dancing(g)){
       const k=n?suits[g.journal.skin]+["甩腿","甩腿","蹲下","比耶"][n-1]:"小岁甩腿预备"
       const h=n===3?117:159
       d.feet(k,p.x,p.y,h,n===2,.13*Math.sin(Math.PI*bound(v[1]/.42,0,1))*(n===1?-1:1))
       return true
    }
    if(!p.ground)return false
    if(v[4]&&v[4]<.56&&Math.abs(p.vx)<130){d.feet(suits[g.journal.skin]+"喘气",p.x,p.y,103);return true}
    if(g.standing?.id==="chair"&&Math.abs(p.vx)<185){
       d.feet("岁己累瘫",p.x,393,161)
       return true
    }
    return false
 },
 under(d,g){
    if(g.underground||!g.seen(1770,513))return
    d.line([1650,40,1486,352,2048,352,1887,40],"",0,"#ffedab8a",true)
    if(!g.local[0]&&!g.story[0])indicator(d,1632,268+Math.sin(g.t*6)*7)
    d.feet("饼干岁打拍子",1510,BASE,113,false,.12*Math.sin(g.t*8))
 },
 above(d,g){
    if(!dancing(g))return
    const i=g.story[0],v=g.local
    const rhythm=.5+.5*Math.cos((v[1]-.62)/.57*tau)
    for(const [j,p] of routine.entries()){
       const x=1618+102*j,y=139+(i===j?-rhythm*11:0)
       const fill=i>j?AQUA:i===j?v[3]?RED:GOLD:CREAM
       d.badge(x-42,y-34,84,73,fill,INK,4,16)
       d.label(i>j?"✓":p.key,x,y-7,31)
       d.label(p.what,x,y+21,15)
    }
    d.icon("应援棒",1947,279,104,false,-.5+rhythm)
 },
 postcard(d,g,x,y,w,h){
    const size=Math.min(w,h),rest=g.story[1]
    d.feet("休息椅",x+w*.665,y+h*.99,size*.664)
    d.feet(rest?"岁己累瘫":suits[g.journal.skin]+"甩腿",x+w*(rest?.642:.568),y+h*(rest?.854:.99),size*.81,!rest)
    d.feet("饼干岁打拍子",x+w*.206,y+h*.943,size*.477)
    for(let i=0;i<4;i++)d.star(x+w*(.122+.094*i),y+h*(.282-.178*Math.sin((i+1)*.64)),size*(i<g.bonus?.062:.04),i<g.bonus?GOLD:CREAM,.22,INK)
 },
 bonus:g=>"合拍  "+g.bonus+" / 4"+(g.story[1]?"   歇到了":""),
}
gala.push(recess)

const notesAt=[
  [1113,389],[1390,247],[1672,389],[1961,216],
  [2821,381],[3087,252],[3396,260],[3682,389],
]
function nextTone(g:Run){
 const i=g.story[0]
 if(i>=8)return
 const [x,y]=notesAt[i],p=g.p
 const duet=g.team&&g.buddy.hp>0&&Math.hypot(x-g.buddy.x,y-g.buddy.y)<59
 const caught=duet||Math.hypot(x-p.x,y-p.y+g.height*.52)<72
 if(!caught&&p.x<x+83)return
 // The audience sings every syllable the player missed. The song never breaks.
 const s=g.story,v=g.local
 s[0]++;s[2+i]=caught?1:2;v[2+i]=.001
 if(caught){g.bonus++;g.score+=225}
 else g.score+=55
 g.cpStory[0]=s[0];g.cpStory[2+i]=s[2+i]
 g.cue("choir"+i)
 g.burst(x,y,caught?GOLD:AQUA,11)
 if(!caught)g.word(x-22,y-69,"我来！",CREAM,.64,"饼干岁唱歌")
 if(i===7){
    g.burst(p.x,p.y-28,CREAM,25,"音符",1.2)
    g.banner(g.bonus===8?"八个音，小岁自己唱完啦！":"后半句，我们一起唱！","饼干岁唱歌")
 }
}
const chorus:EpisodeScript={
 map(){
   const a=new Plan(26,4720)
   a.ground(0,936,"stage")
   a.prop("饼干岁递话筒",312,BASE,132)
   a.power(517)
   a.tile(627,330,162,"hold","stage","console")
   a.mark(1,710,219,"游戏手柄")
   a.stamp(849)
   a.tile(936,BASE,956,"ice","wrapper","rink")
   a.row(1197,346,2,51,-61)
   a.row(1507,292,2,50,60)
   a.power(1726,BASE-37,"pepper")
   a.mark(2,2063,224,"音符")
   a.ground(2132,2683,"stage")
   a.stamp(2279)
   a.tile(2683,BASE,375,"ice","wrapper","rink")
   a.tile(3141,336,211,"hold","stage","lyrics")
   a.tile(3452,BASE,542,"ice","wrapper","rink")
   a.row(3186,289,3)
   a.arc(3808,348,6,320,105,-47)
   a.mark(3,4055,193,"滑冰鞋")
   a.tile(3945,323,184,"hold","stage","lyrics")
   a.tile(4214,236,146,"ledge","stage")
   a.ground(4164,4720,"stage")
   a.row(4269,184,4,49,-6)
   a.cellar(2385,2597,r=>{
      r.prop("游戏手柄",621,BASE,152)
      r.prop("小岁手柄卡住",810,BASE,139,"","controller")
      r.tile(392,313,170,"ledge","stage")
      r.tile(689,247,174,"ledge","stage")
      r.loot("letter",687,148,"游戏手柄")
      r.row(267,228,4);r.row(841,224,4)
      r.say(592,171,"怎么动不了……哦，手柄拿反了。","小红帽6",521)
   },"skating")
   return a.route
 },
 cupboard:"游戏怎么动不了啦",
 task(g){
    if(g.p.x<834)return "游戏我来打，你来唱！"
    const n=g.story[0]
    if(n===8)return "合唱完成！小岁 "+g.bonus+" · 饼干岁 "+(8-g.bonus)
    return "高音跳起，低音贴地    "+n+" / 8"
 },
 land(g,q){
   if(q.id==="console"&&!g.story[20])unlock(g,20,"游戏手柄","开机！")
 },
 advance(g,dt){
   if(g.underground)return
   const {p,local:v}=g
   if(p.x<387)speak(g,0)
   else if(p.x<765)speak(g,1)
   else if(p.x<1197)speak(g,2)
   if(p.x>2172&&p.x<2671)g.prompt("上半句唱完，下一句你起头！","饼干岁唱歌")
   nextTone(g)
   for(let i=2;i<10;i++)if(v[i])v[i]+=dt
 },
 prop(d,g,p){
   if(p.id!=="controller")return false
   d.icon("小鸟岁指人笑",p.x+33,p.y-108,116)
   return true
 },
 surface(d,g,q){
    if(q.id==="rink"){
       d.box(q.x,q.y,q.w,340,d.grad(q.y,113,"#edfffe","#399cc0"),12,INK,4)
       d.line([q.x+11,q.y+23,q.x+q.w-12,q.y+23],"#58cde7",10)
       for(let i=0;i<q.w/75-1;i++)d.line([q.x+16+i*75,q.y+53,q.x+44+i*75,q.y+37],"#ffffff89",6)
       return true
    }
    if(q.id==="console"){
       d.art("游戏手柄",q.x-8,q.y-7,q.w+16,106)
       return true
    }
    if(q.id==="lyrics"){
       d.badge(q.x,q.y,q.w,37,"#632f6b",INK,3,13)
       for(let i=0;i<8;i++)d.box(q.x+9+(q.w-16)*i/8,q.y+4,(q.w-31)/8,25,i%3===1?AQUA:CREAM,3)
       return true
    }
    return false
 },
 under(d,g){
    if(g.underground)return
    if(g.seen(689)){
       d.badge(564,134,272,171,INK,CREAM,5,21)
       const k=Math.floor(g.t*4)%4
       const t=["岁己打游戏","岁己左倾","岁己打游戏","岁己右倾"][k]
       d.feet(g.story[20]?t:"小岁手柄卡住",701+[-2,-7,-2,6][k],294,145)
    }
    for(const [i,[x,y]] of notesAt.entries()){
       if(!g.seen(x,298))continue
       const prev=notesAt[i-1],hit=g.story[2+i],a=g.local[2+i]
       if(i%4&&prev){
         d.c.setLineDash([3,11])
         d.line([prev[0],prev[1],x,y],hit?"#fff495":"#fff8dbea",6)
         d.c.setLineDash([])
       }
       if(hit){
          if(a&&a<.87)d.fade(1-ease(a/.87),()=>{
            if(hit===2)d.circleArt("音符",x,y-58*a,27,AQUA)
            d.icon("音符",x-19,y-a*151,64,false,a*.34)
          })
          continue
       }
       const radius=bound(44+Math.abs(x-g.p.x)*.21,44,98)
       const color=i%2===1?GOLD:AQUA
       d.ellipse(x,y,radius,radius,"#2b193a33",CREAM,2)
       d.circleArt("音符",x,y,38,color)
       if(g.story[0]===i&&g.p.x<x-82){
          d.label(y<330?"跳":"滑",x,y-62,21,CREAM,"center",INK,5)
       }
    }
    if(g.p.x>938&&g.p.x<4010){
      const t=g.t
      d.feet("饼干岁唱歌",g.p.x-139,BASE-Math.abs(Math.sin(t*5))*26,91,false,.11*Math.sin(t*5))
      for(let j=0;j<3;j++)d.star(g.p.x-38-j*26,g.p.y-12-6*Math.sin(g.t+j),6-j,CREAM,t+j)
    }
 },
 hero(d,g){
    if(g.underground||g.phase!=="run"||g.p.x<949||g.p.x>3973||g.journal.skin!==0)return false
    const {p}=g
    const t=bound(p.vx/299,-1,1)
    d.feet("岁己滑冰",p.x,p.y,p.power?119:98,t<0,t*.09+.045*Math.cos(g.t*8))
    return true
 },
 postcard(d,g,x,y,w,h){
    d.feet(g.bonus===8?"岁己边玩边唱":"岁己打游戏",x+w*.312,y+h*.99,Math.min(w*.56,h*.84))
    d.feet(g.bonus===8?"饼干岁打拍子":"饼干岁唱歌",x+w*.778,y+h*.94,Math.min(w*.38,h*.59),true)
    for(let i=0;i<8;i++){
       const k=i/7
       d.circleArt("音符",x+w*(.104+.795*k),y+h*(.19-.082*Math.sin(Math.PI*k)),Math.min(15,w*.05),g.story[2+i]===1?GOLD:AQUA)
    }
 },
 bonus:g=>"独唱  "+g.bonus+"   接唱  "+(8-g.bonus),
 reward:g=>g.bonus===8?"我居然顾得过来了！饼干岁，你是来陪唱的，怎么在帮我数拍子呀。":g.episode.reward,
}
gala.push(chorus)

// A cut rehearsal gets its turn on stage. Every audible footstep also sends
// visible rings and a caption. Neither headphones nor stereo sound are needed.
const guests=["饼干岁踩鸡","小鸟岁踩猪"]
const squeak=["尖叫鸡","哼哼小猪"]
const squeal=["咯——","哼哼"]
function opponents(g:Run,i:number){
   const v=g.local
   const t=v[4+i]
   const x=i===0?1645+209*Math.sin(t*1.67+.133):2146+177*Math.cos(t*1.37)
   const y=i===0?BASE:282
   const pulse=v[7+i]
   return {x,y,pulse}
}
function grab(g:Run){
 const {p,story:s,local:v}=g
 if(v[11]>0||v[13]>0)return
 for(let i=0;i<2;i++){
    if(s[i+1])continue
    const {x,y}=opponents(g,i)
    const reach=v[0]>10?146:111
    if(Math.abs(p.x-x)>reach||Math.abs(p.y-y)>103)continue
    s[1+i]=1;g.cpStory[1+i]=1
    v[11]=.71;v[12]=i
    g.p.face=x>=p.x?1:-1;g.score+=540;g.cue(i?"pig":"chicken")
    if(!v[15])g.bonus++
    v[15]=0;g.punch(.094,6);g.burst(x,y-68,GOLD,19)
    g.word(x,y-152,i?"听见你啦！":"谁在咯咯笑！",CREAM,.94,squeak[i])
    if(s[1]&&s[2]){
        v[16]=.001;g.note([523,659,784,1046],.096)
        s[3]=1;g.cpStory[3]=1;g.burst(p.x,p.y-68,AQUA,25)
    }
    return
 }
 v[13]=.29;v[15]=1;g.cue("box");g.word(p.x,p.y-114,"扑空啦",AQUA,.56,"红眼罩")
}
const hunt:EpisodeScript={
 map(){
   const a=new Plan(27,3720)
   a.ground(0,812,"stage")
   a.prop("应援棒",333,BASE,139)
   a.power(453)
   a.tile(599,332,167,"ledge","stage")
   a.mark(1,673,239,"红眼罩")
   a.arc(785,325,5,279,98,18)
   a.ground(1026,2654,"stage")
   a.stamp(1158)
   a.prop("红眼罩",1308,BASE,96,"","mask")
   a.wall(2469,"curtain")
   a.tile(1846,282,524,"hold","stage","balcony")
   a.tile(1585,340,133,"ledge","stage","step")
   a.mark(2,1765,216,"尖叫鸡")
   a.mark(3,1885,176,"哼哼小猪")
   a.power(2545,BASE-36,"pepper")
   a.tile(2692,331,192,"hold","stage","toy")
   a.arc(2615,275,7,383,76,37)
   a.ground(2960,3720,"stage")
   a.stamp(3004)
   a.tile(3170,284,195,"ledge","stage")
   a.row(3244,219,4,52,-11)
   a.cellar(3072,3249,r=>{
      r.prop("扁扁尖叫鸡",394,BASE,89)
      r.prop("扁扁小猪",871,BASE,89)
      r.tile(325,357,165,"spring","stage")
      r.tile(801,357,165,"spring","stage")
      r.loot("letter",604,162,"红眼罩")
      r.row(290,245,4);r.row(746,245,4)
      r.say(626,106,"被划掉的那一行，今晚补上啦！","小岁揭眼罩",517)
   },"backstage")
   return a.route
 },
 cupboard:"场务的那张节目单",
 task(g){
    const s=g.story
    if(s[3])return "眼罩摘掉！带他们上台谢幕"
    if(!s[0])return "红眼罩戴好，去找两位嘉宾"
    const text=s[1]?"上台抓小猪":s[2]?"下台抓尖叫鸡":"追着声音跑"
    return text+"，靠近按 ↓   "+(s[1]+s[2])+" / 2"
 },
 goal:g=>!!g.story[3],
 focus(g,x){return g.story[3]||g.p.x<1270?x:focusNear(g,x,1882,1467,2479,117)},
 tile(g,q){if(q.id==="curtain"&&g.story[3])q.visible=false},
 action(g){
    if(g.underground||!g.story[0]||g.story[3]||g.p.x<1248)return false
    grab(g);return true
 },
 land(g,q){
    if(q.id==="toy"){depart(g,g.p.vx,-653);g.cue("chicken")}
    if(!g.story[0]||g.story[3])return
    for(let i=0;i<2;i++){
      if(g.story[i+1])continue
      const {x,y}=opponents(g,i)
      if(Math.abs(g.p.x-x)<68&&Math.abs(g.p.y-y)<24){grab(g);return}
    }
 },
 advance(g,dt){
   if(g.underground)return
   const {story:s,local:v,p}=g
   if(p.x<462)speak(g,0)
   else if(p.x<833)speak(g,1)
   else if(p.x<1276)speak(g,2)
   if(!s[0]&&p.x>1260){
      s[0]=1;g.cue("zip");g.note([622,523,392],.15)
      v[7]=v[8]=1.8
   }
   v[11]=Math.max(0,v[11]-dt);v[13]=Math.max(0,v[13]-dt)
   if(v[16])v[16]+=dt
   if(v[16]&&v[16]>.66&&v[16]-dt<=.66)g.banner("这次，一个都没落下！","小岁抱鸡猪",1.43)
   if(!s[0]||s[3]||p.x<1135)return
   v[0]+=dt
   for(let i=0;i<2;i++){
      if(s[1+i])continue
      const {x,y}=opponents(g,i)
      const still=g.team&&g.buddy.hp>0&&Math.abs(g.buddy.x-x)<72&&Math.abs(g.buddy.y-y+47)<69
      const speed=still?.07:v[0]>11?.53:1
      v[4+i]+=dt*speed
      v[7+i]+=dt
      const gap=i?1.49:1.13
      if(v[7+i]>gap&&v[0]>.21+i*.46){
        v[7+i]=0
        const pan=Math.abs(x-p.x)<95?"":x<p.x?"-left":"-right"
        g.cue((i?"pig":"chicken")+pan)
      }
      if(Math.abs(p.x-x)<115&&Math.abs(p.y-y)<101)g.prompt("↓  现在扑！",squeak[i])
   }
   if(s[1]&&p.y>399&&p.x>1781)g.prompt("哼哼声在上层，跳上去！","哼哼小猪")
   if(!s[1]&&p.x>1934&&p.y<303)g.prompt("← 左侧台下还有一只！","尖叫鸡")
 },
 surface(d,g,q){
   if(q.id==="curtain"){
     d.box(q.x-3,0,46,443,"#e42e40",8,INK,4)
     for(let j=0;j<4;j++)d.line([q.x+j*10,0,q.x+4+j*9,BASE],j%2?"#f97359":"#99102d",4)
     d.icon("bow",q.x+19,219,87)
     return true
   }
   if(q.id==="toy"){
      d.art("扁扁尖叫鸡",q.x,q.y,q.w,65)
      return true
   }
   if(q.id==="balcony"||q.id==="step"){
      const half=q.id==="balcony"?2:1
      for(let j=0;j<half;j++)d.art("stage",q.x+q.w*j/half,q.y,q.w/half,34)
      return true
   }
   return false
 },
 prop(d,g,p){
   if(p.id!=="mask")return false
   if(!g.story[0])d.icon("红眼罩",p.x,p.y-79+Math.sin(g.t*4)*9,131)
   return true
 },
 backdrop(d,g){
    if(g.underground||!g.story[0])return
    const v=g.local
    const shade=g.story[3]?(v[16]?1-ease(v[16]/.83):0):ease(v[0]/.38)
    d.fade(shade,()=>{
       d.fill(0,0,d.W,d.H,"#10051ed9")
       const x=g.p.x-g.cam
       d.line([x-31,0,x-162,d.H,x+170,d.H,x+42,0],"",0,"#fed27978",true)
    })
 },
 above(d,g){
   const {story:s,local:v,p}=g
   if(g.underground||!g.seen(1927,706))return
   for(let i=0;i<2;i++){
       const {x,y,pulse}=opponents(g,i)
       const k=s[i+1],bob=Math.sin(g.t*8+i)*.045
       if(k){
          d.icon(i?"扁扁小猪":"扁扁尖叫鸡",x,y-26,86,false,bob)
          continue
       }
       const weight=!s[0]||v[0]>10?1:pulse<.61?1-.67*ease(pulse/.61):.33
       const close=Math.abs(x-p.x)<119&&Math.abs(y-p.y)<105
       if(!close&&s[0]){
          const u=bound(pulse/1.1,0,1)
          d.fade(1-u,()=>{
            for(let j=0;j<3;j++)d.ellipse(x,y-39,55+u*151+j*19,22+u*65+j*14,"",i?AQUA:GOLD,4)
          })
       }
       d.fade(close?1:weight,()=>{
           d.feet(guests[i],x,y,123,x>p.x,bob,1+bob*.63,1-bob*.76)
       })
       if(!s[0])continue
       const pin=bound(x,g.cam+61,g.cam+d.W-63)
       const txt=close?"↓  扑！":(pin>x?"←  ":"")+squeal[i]+(pin<x?"  →":"")
       const top=y-151-(i?0:11)
       if(close||pulse<.86||v[0]>7){
          d.badge(pin-53,top-16,106,33,close?RED:i?AQUA:GOLD,INK,3,16)
          d.label(txt,pin,top,18,close?CREAM:INK)
       }
   }
 },
 hero(d,g){
    const {story:s,local:v,p}=g
    if(g.underground||!s[0]||s[3]&&(!v[16]||v[16]>1.47))return false
    const pose=v[11]?(v[12]?"蒙眼抓猪":"蒙眼抓鸡"):s[3]?"小岁揭眼罩":v[13]?"蒙眼扑空":!p.ground?"蒙眼起跳":Math.abs(p.vx)>39?"蒙眼迈步":"蒙眼侧耳"
    const h=(p.power?123:107)*(v[13]?.83:1)
    d.feet(pose,p.x,p.y,h,p.face<0,p.ground?.032*Math.sin(p.run*.072):-.063)
    return true
 },
 postcard(d,g,x,y,w,h){
   d.feet("小岁抱鸡猪",x+w*.5,y+h,Math.min(w*.83,h*.94))
   d.icon("红眼罩",x+w*.16,y+h*.22,w*.26,false,-.36)
   d.icon("应援棒",x+w*.847,y+h*.437,Math.min(w*.23,h*.36),false,.49)
 },
 bonus:g=>"一扑命中  "+g.bonus+" / 2",
}
gala.push(hunt)
