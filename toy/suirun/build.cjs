// Bundle our own static, local modules without eval or an external runtime.
const ts = require("typescript");
const fs = require("node:fs");
const path = require("node:path");
function compile(name, online=false) {
 if(!online&&name==="network") name="network-stub"
 if(name.endsWith(".json")){
    const data=JSON.parse(fs.readFileSync(path.join(__dirname,name),"utf8").replace(/^\uFEFF/,""))
    return "exports.default="+JSON.stringify(data)+";"
 }
 const s=fs.readFileSync(path.join(__dirname,name+".ts"),"utf8")
 const out=ts.transpileModule(s,{
    fileName:name+".ts",reportDiagnostics:true,
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,removeComments:true,esModuleInterop:false},
 })
 if(out.diagnostics?.length)throw Error(ts.formatDiagnostics(out.diagnostics,{getCurrentDirectory:()=>__dirname,getCanonicalFileName:x=>x,getNewLine:()=>"\n"}))
 return out.outputText
}
function bundle(online=false) {
 const names = new Set()
 const blocks=[]
 function add(name){
    if(names.has(name)) return
    if(!/^[a-z0-9_-]+(?:\.json)?$/.test(name)) throw Error("Invalid module "+name)
    names.add(name)
    const source=compile(name,online).replace(/require\("\.\/([^"]+)"\)/g,(_,ref)=>{
       add(ref)
       return "bank["+JSON.stringify(ref)+"]"
    })
    if(source.includes("require("))throw Error("Unbundled import in "+name)
    blocks.push("((exports)=>{\n"+source+"\n})(bank["+JSON.stringify(name)+"]={});\n")
 }
 add("game")
 const code="(()=>{const bank=Object.create(null);\n"+blocks.join("")+"})();"
 if(!online&&/new WebSocket|wss?:\/\/|suirun-rooms/.test(code))throw Error("Unexpected network code in offline build")
 return code
}
module.exports={bundle,compile}
if(require.main===module){
 const root=path.resolve(__dirname,"../../output/suirun")
 const files=Object.keys(require("./atlas.json").pictures).map(name=>name+".webp")
 const html=fs.readFileSync(path.join(__dirname,"index.html"),"utf8").replace(/^\uFEFF/,"")
 for(const online of [false,true]){
   const dest=path.join(root,online?"online/box":"box")
   fs.mkdirSync(path.join(dest,"assets"),{recursive:true})
   const js=bundle(online)
   fs.writeFileSync(path.join(dest,"index.html"),html)
   fs.writeFileSync(path.join(dest,"game.js"),js)
   const imgs=[]
   for(const f of files){
     const src=path.join(__dirname,"assets",f)
     fs.copyFileSync(src,path.join(dest,"assets",f))
     if(!online)imgs.push('<script type="text/plain" id="art-'+f.split(".")[0]+'">data:image/webp;base64,'+fs.readFileSync(src,"base64")+'</script>')
   }
   if(!online){
      const page=html.replace(/<script\s+id="bridge"[^>]*><\/script>/,"").replace('<script src="game.js"></script>',()=>imgs.join("\n")+"<script>"+js.replace(/<\/script/gi,"<\\/script")+"</script>")
      fs.writeFileSync(path.join(root,"play.html"),page)
   }
   console.log(dest,files.length+" illustrations,",Buffer.byteLength(js)+" JS bytes")
 }
}
