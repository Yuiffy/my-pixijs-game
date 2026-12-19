import atlas from "./atlas.json"
import { bound } from "./world"

export const INK="#411e30",DEEP="#281929",CREAM="#fff8df",RED="#db3239",AQUA="#56dfcd",GOLD="#ffce44"
export const fontName='"Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Source Han Sans SC","Noto Sans CJK SC","Heiti SC",sans-serif'
export type Frame=[string,number,number,number,number]
const frames=atlas.frames as unknown as Record<string,Frame>
export const images:Record<string,HTMLImageElement>={}
export const has=(key:string)=>!!frames[key]
export const ratio=(key:string)=>frames[key]?frames[key][3]/frames[key][4]:1
export const stem=(key:string)=>frames[key]?.[0]||""
export const dimension=(key:string)=>frames[key]?.slice(3)||[0,0]
export const abs=(n:number)=>Math.abs(n)
export async function preload(on:(loaded:number,total:number)=>void){
 const sheets=Object.keys(atlas.pictures)
 let loaded=0
 const failures:string[]=[]
 const batch=async(name:string)=>{
   const elem=document.createElement("img")
   const inline=document.getElementById("art-"+name)
   const url=inline?.textContent||"assets/"+name+".webp"
   const success=await new Promise<boolean>(resolve=>{
     elem.onload=()=>resolve(true)
     elem.onerror=()=>resolve(false)
     elem.src=url
   })
   if(!success){failures.push(name);return}
   images[name]=elem;on(++loaded,sheets.length)
 }
 const rush=["story-cover","lettering","red-run","mascots","pantry","housewares","tin-town","ledges"]
 await Promise.all(rush.filter(id=>sheets.includes(id)).map(batch))
 const rest=sheets.filter(id=>!rush.includes(id))
 for(let i=0;i<rest.length;i+=6)await Promise.all(rest.slice(i,i+6).map(batch))
 return failures
}
export interface Button {
  id:string,x:number,y:number,w:number,h:number,fn:()=>void,label:string
}
export class Paper {
 width=960
 height=540
 time=0
 buttons:Button[]=[]
 hover=""
 down=""
 touch=false
 font=fontName
 constructor(public c:CanvasRenderingContext2D){}
 get W(){return this.width}
 get H(){return this.height}
 start(time:number){
   this.time=time;this.buttons=[]
   this.c.lineCap="round";this.c.lineJoin="round"
   this.c.textBaseline="middle"
   this.c.imageSmoothingEnabled=true
 }
 fill(x:number,y:number,w:number,h:number,color:string|CanvasGradient|CanvasPattern){
   this.c.fillStyle=color;this.c.fillRect(x,y,w,h)
 }
 path(x:number,y:number,w:number,h:number,r:number){
   const c=this.c
   r=Math.min(Math.max(0,r),w/2,h/2)
   c.beginPath()
   if(c.roundRect)c.roundRect(x,y,w,h,r)
   else{
    c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
   }
 }
 box(x:number,y:number,w:number,h:number,fill:string|CanvasGradient,r=11,stroke="",weight=2){
   const c=this.c;this.path(x,y,w,h,r)
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke&&weight>0){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke()}
 }
 ellipse(x:number,y:number,rx:number,ry:number,color:string,stroke="",lw=2){
    const c=this.c;c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),0,0,2*Math.PI)
    if(color){c.fillStyle=color;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
 }
 line(points:number[],stroke:string,w=2,fill="",closed=false){
   const c=this.c
   c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
   if(closed)c.closePath()
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
 }
 star(x:number,y:number,r:number,fill=CREAM,angle=0,stroke=""){
   const p:number[]=[]
   for(let i=0;i<8;i++){const a=angle+i*Math.PI/4,size=r*(i%2?.29:1);p.push(x+Math.cos(a)*size,y+Math.sin(a)*size*1.2)}
   this.line(p,stroke,1.6,fill,true)
 }
 label(t:string|number,x:number,y:number,sz:number,color=INK,align:CanvasTextAlign="center",outline="",stroke=4,weight=900,maxWidth=9999){
   const c=this.c;c.font=weight+" "+sz+"px "+this.font;c.textAlign=align;c.textBaseline="middle"
   if(outline){c.strokeStyle=outline;c.lineWidth=stroke;c.strokeText(String(t),x,y,maxWidth)}
   c.fillStyle=color;c.fillText(String(t),x,y,maxWidth)
 }
 measure(t:string,sz:number,weight=900){
    this.c.font=weight+" "+sz+"px "+this.font
    return this.c.measureText(t).width
 }
 para(text:string,x:number,y:number,maxWidth:number,size:number,line:number,color=INK,align:CanvasTextAlign="left",weight=750,outline=""){
   const lines:string[]=[]
   let row=""
   for(const ch of text){
      if(ch==="\n"||(this.measure(row+ch,size,weight)>maxWidth&&!/[，。？！、；”）]/.test(ch))){lines.push(row);row=""}
      if(ch!=="\n")row+=ch
   }
   if(row)lines.push(row)
   lines.forEach((s,i)=>this.label(s,x,y+line*i,size,color,align,outline,3,weight,maxWidth+size))
   return lines.length*line
 }
 hit(id:string,x:number,y:number,w:number,h:number,fn:()=>void,label=id){
   this.buttons.push({id,x,y,w,h,fn,label})
 }
 find(x:number,y:number){
   for(let i=this.buttons.length-1;i>=0;i--){
     const b=this.buttons[i]
     if(x>=b.x&&y>=b.y&&x<=b.x+b.w&&y<=b.y+b.h)return b
   }
 }
 source(key:string){
   const rect=frames[key]
   if(!rect)return
   const image=images[rect[0]]
   if(!image)return
   return {image,rect}
 }
 art(key:string,x:number,y:number,w:number,h:number){
   const f=this.source(key);if(!f)return
   const [,sx,sy,sw,sh]=f.rect
   this.c.drawImage(f.image,sx,sy,sw,sh,x,y,w,h)
 }
 pin(key:string,x:number,y:number,h:number,flip=false,angle=0,sx=1,sy=1,ay=.5){
   const c=this.c,w=h*ratio(key)
   if(!angle&&!flip&&sx===1&&sy===1){this.art(key,x-w/2,y-ay*h,w,h);return}
   c.save();c.translate(x,y);if(angle)c.rotate(angle)
   c.scale(flip?-sx:sx,sy);this.art(key,-w/2,-h*ay,w,h);c.restore()
 }
 icon(key:string,x:number,y:number,limit:number,flip=false,angle=0){
    this.pin(key,x,y,Math.min(limit,limit/ratio(key)),flip,angle)
 }
 feet(key:string,x:number,y:number,h:number,flip=false,angle=0,sx=1,sy=1){
    this.pin(key,x,y,h,flip,angle,sx,sy,1)
 }
 cover(key:string,x:number,y:number,w:number,h:number,focus=.5,fy=.5,mag=1){
    const f=this.source(key);if(!f)return
    const [,sx,sy,sw,sh]=f.rect
    const k=Math.max(w/sw,h/sh)*mag
    this.c.drawImage(f.image,sx+(sw-w/k)*bound(focus,0,1),sy+(sh-h/k)*bound(fy,0,1),w/k,h/k,x,y,w,h)
 }
 circleArt(key:string,x:number,y:number,r:number,fill=CREAM,edge=INK,portrait=false){
   this.ellipse(x,y,r,r,fill,edge,2.3)
   this.c.save();this.c.beginPath();this.c.arc(x,y,r-.6,0,Math.PI*2);this.c.clip()
   if(portrait)this.cover(key,x-r,y-r,r*2,r*2,.5,.065)
   else this.icon(key,x,y,r*1.79)
   this.c.restore()
 }
 fade(alpha:number,fn:()=>void){
   if(alpha<=0)return
   const a=this.c.globalAlpha;this.c.globalAlpha=a*bound(alpha,0,1);fn();this.c.globalAlpha=a
 }
 grad(y:number,h:number,from:string,to:string){
   const g=this.c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,from);g.addColorStop(1,to);return g
 }
 badge(x:number,y:number,w:number,h:number,fill:string,edge=INK,depth=4,r=h*.38,lw=2.7){
   if(depth>0)this.box(x,y+depth,w,h,edge,r,edge,lw)
   this.box(x,y,w,h,fill,r,edge,lw)
 }
 button(id:string,x:number,y:number,w:number,h:number,line:string,fn:()=>void,fill=CREAM,ink=INK,size=19,art="",radius=15){
   const pressed=this.down===id,focus=this.hover===id&&!pressed
   const e=pressed?3:focus?-2:0
   this.hit(id,x,y-3,w,h+9,fn,line);y+=e
   this.badge(x,y,w,h,fill,INK,4-e,radius)
   if(focus)this.box(x+4,y+4,w-8,h-8,"",Math.max(2,radius-4),ink+"af",1.6)
   if(art)this.icon(art,x+h*.59,y+h/2,h*.73)
   this.label(line,x+w/2+(art?h*.24:0),y+h*.51,size,ink,"center","",0,900,w-(art?h+12:12))
 }
}
