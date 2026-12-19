import { Paper,INK,DEEP,CREAM,RED,GOLD,AQUA,ratio,has } from "./paper"
import { type Session } from "./session"
import memories from "./memories.json"
import { souvenirPhoto } from "./photos"
import { episodes,stageName,chapters,suits } from "./story"
import { souvenirs,suitTargets,popcount } from "./journal"
import { bound,ease } from "./world"
import { paintGame } from "./paint"
const milk="#fff2ca",maroon="#a62035"
function paper(d:Paper,green=false){
  d.fill(0,0,d.W,d.H,d.grad(0,d.H,green?"#79dccc":"#ffe295",green?"#267e87":"#f6a04d"))
  for(let y=14;y<d.H;y+=27)for(let x=14+(Math.floor(y/27)%2)*13;x<d.W;x+=27)d.ellipse(x,y,1.5,1.5,"#fff9e760")
  d.box(9,9,d.W-18,d.H-18,"",19,green?milk:maroon,3)
  d.box(14,14,d.W-28,d.H-28,"",16,green?milk:maroon,1.2)
}
function cover(a:Session){
 const {d,save:s}=a,{W,H,time:t,c}=d,skinny=W/H<1.34
 if(!skinny){
    d.cover("story-cover",0,0,W,H,.56,.5)
 }else{
    paper(d)
    const h=H*.59
    d.cover("story-cover",0,0,W,h,.94,0)
    d.fill(0,h-96,W,118,d.grad(h-96,118,"#ffd66a00","#ffd66a"))
    d.fill(0,h+20,W,H-h-20,"#ffd66a")
 }
 const x=skinny?W*.5:Math.min(W*.211,213),zoom=skinny?Math.min(1.65,W/398,(H*.69)/442):bound(W/952,.76,1.064)
 const y=skinny?H*.4:Math.max(23,H*.5-219*zoom)
 const bob=s.motion?Math.sin(t*2.8)*2:0
 c.save();c.translate(x,y);c.scale(zoom,zoom)
 const h=skinny?163:250
 d.pin("lettering",0,h/2+bob,h,false,-.016)
 c.restore()
 const w=269*zoom,bw=(w-11*zoom)/2
 const top=y+(h+22)*zoom
 const resume=s.checkpoint>0||s.level>0||s.taken.length>0
 const name=resume?"继续  "+stageName(s.level):"开盒冒险"
 const start=()=>a.single()
 d.button("play",x-w*.5,top,w,57*zoom,name,start,RED,CREAM,26*zoom,"饼干岁跑",25*zoom)
 const row=top+72*zoom,sm=43*zoom
 d.button("map",x-w/2,row,bw,sm,"选关",()=>a.visit("map"),CREAM,INK,19*zoom,"tin")
 d.button("album",x+w/2-bw,row,bw,sm,"回信",()=>a.visit("album"),CREAM,INK,19*zoom,"letter")
 d.button("styles",x-w/2,row+55*zoom,bw,sm,"衣柜",()=>a.visit("styles"),milk,INK,19*zoom,"wardrobe-open")
 d.button("team",x+w/2-bw,row+55*zoom,bw,sm,"双人",()=>a.go("team"),AQUA,INK,19*zoom,"小鸟岁飞")
 const iy=skinny?27:22,side=skinny?60:45
 d.button("sound",W-side*2-32,iy,side,side,s.mute?"静":"♪",()=>a.toggle("mute"),s.mute?milk:GOLD,INK,side*.51,"",side/2)
 d.button("help",W-side-21,iy,side,side,"?",()=>a.visit("guide"),CREAM,INK,side*.6,"",side/2)
 if(s.motion&&!skinny)for(let i=0;i<5;i++){
   const xx=[.83,.52,.96,.445,.737][i]
   const yy=[.6,.087,.43,.88,.81][i]
   d.star(W*xx,H*yy,8+4*Math.sin(t*3+i*3),CREAM,Math.sin(t*2+i)*.27)
 }
 if(!a.stored)d.label("当前浏览器无法保存",W*.5,H-18,15,CREAM,"center",INK,4)
}
function head(a:Session,title:string,art:string,blurb=""){
 const {d}=a, {W}=d
 d.button("return",29,28,85,39,"‹ 返回",()=>a.back(),CREAM,INK,18)
 d.icon(art,W*.5-d.measure(title,30)/2-27,46,49,false,-.12)
 d.label(title,W*.5+6,47,30,INK)
 if(blurb&&W>725)d.label(blurb,W-38,48,17,INK,"right")
}
function map(a:Session){
 const {d,save:s}=a,{W,H}=d,start=Math.floor(a.select/4)*4,chapter=start/4
 const tall=H>680,cols=tall||W<764?2:4
 paper(d);head(a,"冒险选集","tin",souvenirs(s)+" 件纪念品")
 const cap="第"+["一","二","三","四","五","六","七","八"][chapter]+"盒    "+chapters[chapter]
 d.badge(W/2-165,90,330,44,maroon,INK,4,22)
 d.label(cap,W/2,112,21,CREAM)
 function move(dir:number){a.select=(start+dir*4+episodes.length)%episodes.length}
 if(episodes.length>4){
   d.button("prev",W/2-226,90,44,42,"‹",()=>move(-1),CREAM,INK,31)
   d.button("next",W/2+182,90,44,42,"›",()=>move(1),CREAM,INK,31)
 }
 const margin=cols===2?32:36,gap=cols===2?13:17
 const w=(W-margin*2-gap*(cols-1))/cols
 const h=cols===2?Math.min(339,(H-237)*.5):271
 for(let j=0;j<4;j++){
   const x=margin+j%cols*(w+gap),y=159+Math.floor(j/cols)*(h+15)
   const i=start+j,ep=episodes[i]
   if(!ep)continue
   const selected=a.select===i,locked=i>s.open
   const rise=selected?-3:0,top=y+rise
   d.fade(locked?.58:1,()=>{
     d.badge(x,top,w,h,selected?GOLD:CREAM,INK,5,17,selected?4:2.5)
     const ph=h*.58
     d.c.save();d.path(x+6,top+6,w-12,ph,13);d.c.clip()
     d.cover(ep.art,x+6,top+6,w-12,ph,.6,.53)
     const key=ep.friend==="饼干岁"&&i===1?"饼干岁捧糖":ep.friend
     d.feet(key,x+w*.67,top+ph+16,ph*.85,false,.07)
     d.c.restore()
     d.box(x+12,top+13,61,28,INK,14);d.label(stageName(i),x+42,top+27,17,CREAM)
     d.circleArt(ep.item,x+w*.21,top+ph-10,Math.min(29,w*.13),CREAM)
     const titleY=top+ph+(h-ph)*.31
     d.label(ep.title,x+w/2,titleY,Math.min(23,w/8.9),INK,"center","",0,900,w-10)
     if(locked)d.label("上一关通关后开启",x+w/2,top+h-23,15,INK)
     else{
       for(let b=0;b<3;b++){
         const xx=x+w*.5+(b-1)*31
         d.ellipse(xx,top+h-27,12,12,"#69303239")
         if(s.best[i]&(1<<b))d.icon(ep.item,xx,top+h-27,26)
       }
       if(s.postcards[i])d.icon("letter",x+w-25,top+h-27,32,false,.15)
       if(s.finished[i])d.label("✓",x+23,top+h-25,23,"#087d75")
     }
   })
   d.hit("stage"+i,x,y,w,h,()=>{a.select=i;if(!locked)a.choose()},ep.title)
 }
 d.label(a.select>s.open?"前一关还没通关":episodes[a.select].prompt,W/2,H-56,tall?23:19,INK,"center","",0,800,W-40)
}
function album(a:Session){
 const {d,save:s,book:i}=a,{W,H}=d,e=episodes[i],tall=H>686||W<749
 paper(d,true);head(a,"小岁的回信","letter")
 const x=34,y=92,w=W-68,bottom=H-94,h=bottom-y
 d.badge(x,y,w,h,CREAM,INK,6,19)
 const iw=tall?w-27:w*.43,ih=tall?h*.4:h-30
 d.c.save();d.path(x+14,y+14,iw,ih,11);d.c.clip()
 d.cover(e.art,x+14,y+14,iw,ih)
 const live=a.g?.level===i&&a.g.phase==="finish"?a.g:null
 if(live?.script.postcard)live.script.postcard(d,live,x+14,y+14,iw,ih)
 else if(!live||!souvenirPhoto(d,live,x+14,y+14,iw,ih))
   d.icon(s.finished[i]?"饼模"+stageName(i):e.friend,x+14+iw*.5,y+14+ih*.51,Math.min(iw,ih)*.78)
 d.c.restore()
 d.button("sources",W-157,26,124,39,a.readSource?"看回信":"直播原型",()=>{a.readSource=!a.readSource},GOLD,INK,18)
 if(a.readSource){
    const memory=memories[i],scale=H>690?21:W<742?16:18
    d.box(x+4,y+4,w-8,h-8,CREAM,17)
    d.label(stageName(i)+"   "+e.title+"   ·   直播原型",x+25,y+34,22,maroon,"left")
    const yy=y+70+d.para(memory.article,x+25,y+70,w-67,scale,scale*1.44,INK,"left",700)
    memory.sources.forEach((z,j)=>d.label(z.date+"   "+z.time+"    "+z.streamer+"    "+z.subject,x+25,yy+12+j*(scale+12),scale-1,"#16615c","left","",0,700,w-52))
 }else{
 const left=tall?x+27:x+iw+40,top=tall?y+ih+39:y+44
 const tw=w+x-left-23
 const known=s.finished[i]||s.postcards[i]
 d.label(stageName(i)+"   "+e.title,left,top,tall?24:25,INK,"left","",0,900,tw)
 d.label(e.source+"  ·  "+e.tag,left,top+35,16,maroon,"left","",0,800,tw)
 const z=tall?20:17
 let yy=top+75+d.para(e.note,left,top+75,tw-19,z,z*1.52,INK,"left",700)
 if(known)yy+=d.para(e.reward,left,yy+14,tw-15,z,z*1.53,"#12766f")
 else d.label("跑到终点，拆开这封回信。",left,yy+19,17,"#7c504d","left","",0,700,tw)
 const stats= s.fastest[i]? (s.fastest[i]*.001).toFixed(2)+" 秒"+(s.clean[i]?"  ·  零复活":""):""
 if(known&&yy<bottom-52)d.label("纪念品 "+popcount(s.best[i])+"/3     "+stats,left,bottom-27,16,INK,"left")
 }
 d.button("prev",39,H-72,111,41,"‹ 上封",()=>a.book=(i+episodes.length-1)%episodes.length)
 d.button("next",W-150,H-72,111,41,"下封 ›",()=>a.book=(i+1)%episodes.length)
 if(i<=s.open)d.button("fromBook",W/2-88,H-74,176,44,"进入 "+stageName(i),()=>a.start(i,false),GOLD)
}
function wardrobe(a:Session){
 const {d,save:s}=a,{W,H}=d,total=souvenirs(s)
 paper(d);head(a,"小岁的衣柜","wardrobe-open",total+" 件纪念品")
 const tall=W<760||H>718,cols=tall?3:6,sp=12
 const h=tall?Math.min((H-222)*.5,348):313
 const w=(W-69-(cols-1)*sp)/cols
 suits.forEach((name,i)=>{
   const x=34+(i%cols)*(w+sp),y=112+Math.floor(i/cols)*(h+sp+5)
   const locked=total<suitTargets[i],pick=s.skin===i
   d.badge(x,y,w,h,pick?AQUA:CREAM,INK,6,19,pick?4:2.8)
   const hero=name+(pick?[1,2,3,2][Math.floor(d.time*7)%4]:0)
   const height=Math.min(h*.63,w*.98/ratio(hero))
   d.ellipse(x+w/2,y+h*.68,w*.31,8,"#7c332135")
   d.feet(hero,x+w*.5,y+h*.68,height)
   d.label(name,x+w*.5,y+h*.79,20)
   d.label(pick?"已穿上":locked?suitTargets[i]+" 件解锁":"换上",x+w*.5,y+h*.906,17,locked?"#845d5d":"#0b5551")
   d.hit("outfit"+i,x,y,w,h,()=>{if(!locked){s.skin=i;a.store()}},name)
 })
 d.label("关卡纪念品  "+total+" / "+episodes.length*3,W/2,H-61,22)
}
function help(a:Session){
 const {d,save:s}=a,{W,H}=d
 paper(d);head(a,"一起出发吧","饼干岁赞")
 const x=39,w=W-78,y=97,h=H-202
 d.badge(x,y,w,h,CREAM,INK,5,20)
 const rows=[
   ["小红帽4","左右移动","A / D 或方向键。空格、W 或 ↑ 跳。"],
   ["饼干岁托举","空中接力","再按跳，饼干岁托你一把。按得久，跳得高。"],
   ["pepper","吃两口","先长大，再按住 J 或 X 喷火。E 用备用。"],
   ["portal","藏在罐底","罐口 ↓ 或点提示。下键还能穿过薄平台。"],
   ["mail","留个脚印","路过邮筒存档、回满三心。Esc 暂停。"],
   ["小鸟岁飞","双人同行","小岁用字母键。小鸟岁按 ← → 和 ↑ 飞，靠近救人。"],
 ]
 const line=h/rows.length
 rows.forEach(([icon,t,desc],i)=>{
    const yy=y+line*(i+.5)
    if(i)d.line([x+25,yy-line*.5,x+w-25,yy-line*.5],"#78414546",1.3)
    d.icon(icon,x+44,yy,Math.min(49,line*.87))
    d.label(t,x+86,yy,19,maroon,"left")
    if(W<736)d.para(desc,x+177,yy-12,w-204,17,23,INK,"left")
    else d.label(desc,x+207,yy,18,INK,"left","",0,730,w-222)
 })
 const bw=(w-30)/3
 for(const [i,txt,fn] of [
   [0,s.mute?"声音关":"声音开",()=>a.toggle("mute")],
   [1,s.music?"配乐开":"配乐关",()=>a.toggle("music")],
   [2,s.motion?"完整动效":"减少动效",()=>a.toggle("motion")],
 ] as const)d.button("option"+i,x+(bw+15)*i,H-82,bw,45,txt,fn,i===0?GOLD:CREAM)
}


function teamRoom(a:Session){
 const {d,page,link}=a,{W,H}=d
 paper(d,true);head(a,"饼干小分队","小鸟岁飞")
 const y=H/2+20,x=W/2
 if(page==="join"){
   d.badge(x-202,y-171,404,329,CREAM)
   d.label(a.code.padEnd(6,"·").split("").join("  "),x,y-126,30,maroon)
   for(let i=0;i<12;i++){
     const n=i===9?"删":i===10?"0":i===11?"加入":String(i+1)
     d.button("key"+i,x-160+(i%3)*110,y-79+Math.floor(i/3)*55,99,43,n,()=>i===11?a.confirm():a.type(i===9?"del":n),i===11?AQUA:GOLD)
   }
   return
 }
 const ww=Math.min(W-68,619)
 d.badge(x-ww/2,y-170,ww,339,CREAM,INK,5,24)
 d.feet("小红帽7",x-ww*.337,y+26,174)
 d.feet("小鸟岁飞",x+ww*.34,y+4,114,true,.08)
 if(page==="lobby"){
    d.label(link.code?"房间号":"连接房间",x,y-126,21)
    d.label(link.code||"······",x,y-68,45,maroon)
    d.label(link.notice,x,y+22,18,INK,"center","",0,800,ww-109)
    if(a.host&&link.ready){
       d.button("together",x-176,y+72,199,51,"一起出发",()=>a.start(),RED,CREAM,23)
       d.button("select",x+39,y+72,137,51,"选关",()=>a.visit("map"),GOLD)
    }else d.button("leave",x-99,y+72,198,51,"离开",()=>a.back(),GOLD)
    return
 }
 d.label(a.notice||"小岁 & 小鸟岁",x,y-127,a.notice?18:24,maroon,"center","",0,800,ww-34)
 d.button("local",x-118,y-72,236,52,"共用键盘",()=>a.pair(),RED,CREAM,21)
 d.label("1P    A、D、空格、J",x,y+18,16,INK)
 d.label("2P    ←  →  ↑",x,y+49,17,INK)
 if(link.available){
   d.button("create",x-180,y+84,170,47,"创建房间",()=>a.invite(),GOLD)
   d.button("join",x+10,y+84,170,47,"输入房号",()=>{a.code="";a.go("join")},AQUA)
 }else d.label("小鸟岁能捡饼干、救队友、自动出击。",x,y+107,17,"#236665")
}
function pause(a:Session){
 const {g,d}=a
 if(!g)return
 const {W,H}=d
 d.fill(0,0,W,H,"#1e1029a8")
 const w=Math.min(W-34,537),left=(W-w)/2,y=H*.5-203,center=W/2
 d.badge(left,y,w,405,CREAM,INK,7,25,4)
 d.icon("饼干岁举信",center-w*.33,y+49,80,false,-.11)
 d.label("歇一会儿",center,y+44,29,maroon)
 const remaining=(underground:boolean)=>(underground?g.route.room:g.route.road).items.filter(q=>!q.taken&&q.kind==="coin").length
 d.label("剩余饼干    路上 "+remaining(false)+"    罐底 "+remaining(true),center,y+93,17)
 if(a.guest){
   d.label("等房主继续",center,y+172,24)
   d.button("leave",center-111,y+263,222,54,"离开房间",()=>a.home(),GOLD)
   return
 }
 if(a.host&&!a.link.ready)d.label("等搭档重连   "+a.link.code,center,y+146,23,maroon)
 else d.button("resume",left+33,y+121,w-66,50,"继续冒险",()=>a.pause(),RED,CREAM,21)
 const col=(w-80)/2
 d.button("retry",left+33,y+190,col,43,"重玩本关",()=>a.start(g.level,false),GOLD)
 d.button("map",center+7,y+190,col,43,"选择关卡",()=>a.visit("map"),GOLD)
 d.button("help",left+33,y+252,col,43,"玩法与设置",()=>a.visit("guide"))
 d.button("home",center+7,y+252,col,43,"返回封面",()=>a.home())
 d.button("styles",left+33,y+314,col,43,"换装",()=>a.visit("styles"),AQUA)
 d.button("sound",center+7,y+314,col,43,a.save.mute?"打开声音":"静音",()=>a.toggle("mute"))
 d.label(a.stored?"复活点    "+(g.cp?"第 "+g.cp+" 个邮筒":"关卡起点"):"临时游玩 · 本页无法保存",center,y+383,15,"#6b4450")
}
function win(a:Session){
 const {g,d}=a
 if(!g)return
 const {W,H}=d,c=d.c,portrait=W<740||H>757,ep=g.episode
 d.fill(0,0,W,H,"#220d2799")
 const width=Math.min(W-48,portrait?586:827),height=portrait?Math.min(H-56,713):436
 const left=(W-width)/2,y=(H-height)/2,center=W/2
 c.save()
 c.translate(0,(1-ease(a.since/.28))*57)
 d.badge(left,y,width,height,CREAM,INK,7,26,4)
 d.box(left+12,y+12,width-24,height-24,"",18,maroon,2.3)
 const w=portrait?width-58:width*.394
 const h=portrait?height*.315:height-128
 c.save();d.path(left+29,y+31,w,h,15);c.clip()
 d.cover(ep.art,left+29,y+31,w,h,.6,.6)
 const px=left+29+w*.5,feet=y+39+h
 const key=g.level===1?"饼干岁捧糖":g.level===2?"嘉嘉眯眼":g.level===3?"feast":has(ep.friend+"庆贺")?ep.friend+"庆贺":ep.friend
 const pose=g.level===0?"岁己抱饼干":suits[g.journal.skin]+7
 if(g.script.postcard)g.script.postcard(d,g,left+29,y+31,w,h)
 else if(!souvenirPhoto(d,g,left+29,y+31,w,h)){
    d.feet(pose,g.level===0?px:px-w*.15,feet,h*.84)
    if(g.level!==0)d.feet(key,px+w*.194,feet-7*Math.sin(a.since*6),Math.min(h*.61,w*.45/ratio(key)),true,.052)
 }
 c.restore()
 const x=portrait?left+39:left+w+53,top=portrait?y+h+66:y+62,ww=left+width-x-36
 d.label(stageName(g.level)+"   "+ep.title,x,top,24,maroon,"left","",0,900,ww)
 const statsY=top+(portrait?112:136)
 d.para(g.script.reward?.(g) || ep.reward,x,top+45,ww-15,18,28)
 d.line([x,statsY-13,x+ww,statsY-13],"#bd503249",2)
 const marks=g.route.road.items.filter(o=>o.kind==="mark")
 for(let i=0;i<3;i++){
   const q=marks.find(v=>v.bit===1<<i)
   d.fade(g.fruit&(1<<i)?1:.3,()=>d.circleArt(q?.art||ep.item,x+20+i*47,statsY+17,19,GOLD))
 }
 d.icon("coin",x+176,statsY+17,31);d.label(g.coins,x+201,statsY+17,20,INK,"left")
 if(g.hasLetter)d.icon(g.level===1?"box-three":"letter",x+ww-41,statsY+17,57,false,-.085)
 d.label((g.level===31?"门铃响啦": ["","旗脚","半旗","摸到旗尖！"][g.flagGrade])+"     "+g.score+" 分     "+g.elapsed.toFixed(1)+" 秒",x,statsY+68,18,INK,"left","",0,900,ww)
 if(statsY+107<y+height-95)d.label((g.falls===0?"★ 一次送达":"复活  "+g.falls+"  次")+"     "+(g.script.bonus?.(g)||""),x,statsY+105,16,"#127264","left")
 const bottom=y+height-80
 if(a.guest)d.button("leave",center-100,bottom,200,46,"离开房间",()=>a.home(),GOLD)
 else{
    const b=(width-94)/3
    d.button("map",left+33,bottom,b,46,"选关",()=>a.visit("map"),milk)
    d.button("again",center-b/2,bottom,b,46,"再来一次",()=>a.start(g.level,false),AQUA)
    d.button("next",left+width-33-b,bottom,b,46,g.level+1===episodes.length?"读完回信":"下一关  ›",()=>a.next(),RED,CREAM,20)
 }
 c.restore()
}
function ending(a:Session){
 const {d}=a,{W,H}=d
 d.cover("last-light",0,0,W,H)
 d.fill(0,0,W,H,"#25122a80")
 const w=Math.min(W-49,658),x=(W-w)/2,y=H/2-198
 d.badge(x,y,w,396,CREAM,INK,6,21)
 d.label("中间那格，留给你。",W/2,y+58,28,maroon)
 d.feet("回家陪坐",W/2,y+278,192)
 d.button("read",W/2-199,y+307,187,47,"翻翻回信",()=>a.visit("album"),AQUA)
 d.button("home",W/2+12,y+307,187,47,"回到封面",()=>a.home(),GOLD)
}
export function render(a:Session){
 const {d,page,g}=a
 d.start(a.clock)
 if(a.inWorld&&g){
    paintGame(d,g,{tap:bits=>a.tap(bits),pause:()=>a.guest?a.home():a.pause(),guide:()=>a.guide()})
    if(page!=="play")d.buttons=[]
    if(page==="pause")pause(a)
    if(page==="win")win(a)
    return
 }
 switch(page){
    case "menu":cover(a);break
    case "map":map(a);break
    case "album":album(a);break
    case "styles":wardrobe(a);break
    case "guide":help(a);break
    case "team":case "join":case "lobby":teamRoom(a);break
    case "ending":ending(a);break
    case "error":case "loading":{
       paper(d)
       d.label(page==="error"?"图画没装进盒子":"正在开盒",d.W/2,d.H/2-37,25)
       d.badge(d.W/2-155,d.H/2,310,21,milk)
       if(a.progress)d.box(d.W/2-151,d.H/2+4,a.progress*302,13,RED)
       if(a.notice)d.label(a.notice,d.W/2,d.H/2+59,15)
       break
    }
 }
}
