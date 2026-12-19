// Pack the illustrated source sheets into WebP without altering their layout.
// This is an authoring step. Runtime assets and frame metadata are checked in.
const fs=require("node:fs");
const path=require("node:path");
const {execFileSync}=require("node:child_process");
const directory=path.resolve(__dirname,"../assets");
const frames={};
const pictures={};
fs.mkdirSync(directory,{recursive:true});
const invoke=(program,args)=>execFileSync(program,args,{windowsHide:true,maxBuffer:64*1024*1024});
const sheets=JSON.parse(fs.readFileSync(path.join(__dirname,"sheets.json"),"utf8").replace(/^\uFEFF/,""));
function readGrid(file,width,height,name,grid){
 const alpha=invoke("ffmpeg",["-v","error","-i",file,"-vf","alphaextract","-frames:v","1","-pix_fmt","gray","-f","rawvideo","-"]);
 const {names,columns,lines}=grid;
 const rows=names.length/columns;
 const edge=(n,count,size)=>Math.round(size*n/count);
 if(rows!==Math.floor(rows)) throw Error(name+" grid is incomplete");
 for (let i=0;i<names.length;i++){
    if(!names[i]) continue;
    const row=Math.floor(i/columns), col=i%columns;
    const r=lines?.[row]||{};
    const top=r.top??edge(row,rows,height), bottom=r.bottom??edge(row+1,rows,height);
    const left=r.x?.[col]??edge(col,columns,width),right=r.x?.[col+1]??edge(col+1,columns,width);
    let x0=right,x1=left,y0=bottom,y1=top;
    for(let y=top;y<bottom;y++)for(let x=left;x<right;x++) {
      if(alpha[y*width+x]<64) continue;
      x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
    }
    if(x1<=x0||y1<=y0) throw Error("No alpha: "+names[i]);
    if(x0===left||x1===right-1||y0===top||y1===bottom-1) console.log("CHECK",name,names[i],[x0-left,right-x1-1,y0-top,bottom-y1-1]);
    const x=Math.max(x0-2,left),y=Math.max(y0-2,top);
    frames[names[i]]=[name,x,y,Math.min(x1+3,right)-x,Math.min(y1+3,bottom)-y];
 }
}
for(const group of ["raw","cast"]){
 const folder=path.resolve(__dirname,group);
 for(const entry of fs.readdirSync(folder).filter(v=>v.endsWith(".png")).sort()){
  const name=entry.slice(0,-4);
  const src=path.resolve(folder,entry),dest=path.resolve(directory,name+".webp");
  const grid=sheets[name];
  if(group==="raw"&&!grid)continue;
  const mapFile=path.resolve(folder,name+".json");
  if(group==="cast"&&!fs.existsSync(mapFile))continue;
  const [w,h]=invoke("ffprobe",["-v","error","-show_entries","stream=width,height","-of","csv=p=0",src]).toString().trim().split(",").map(Number);
  if(!fs.existsSync(dest)||fs.statSync(dest).mtimeMs<fs.statSync(src).mtimeMs||process.argv.includes("--force")){
    invoke("ffmpeg",["-v","error","-y","-i",src,"-c:v","libwebp","-compression_level","6","-quality",String(grid?.quality||89),"-frames:v","1",dest]);
  }
  if(group==="cast"){
    const clips=JSON.parse(fs.readFileSync(mapFile,"utf8").replace(/^\uFEFF/,""));
    for(const [k,v] of Object.entries(clips)){
      if(frames[k])throw Error("Duplicate illustration: "+k)
      frames[k]=[name,...v.rect]
    }
  }
  if(grid?.names)readGrid(src,w,h,name,grid);
  if(grid?.scenes){
    for (const [id,bounds] of Object.entries(grid.scenes))frames[id]=[name,...bounds];
  }
  if(group==="raw"&&!grid?.names&&!grid?.scenes)frames[name]=[name,0,0,w,h];
  pictures[name]=[w,h];
 }
}
for(const [id,[key,x,y,w,h]] of Object.entries(frames)){
 const [width,height]=pictures[key];
 if(x<0||y<0||w<=0||h<=0||x+w>width||y+h>height)throw Error(id+" invalid rectangle");
}
fs.writeFileSync(path.resolve(__dirname,"../atlas.json"),JSON.stringify({pictures,frames},null,2)+"\n");
console.log(Object.keys(pictures).length+" sheets, "+Object.keys(frames).length+" named frames");
