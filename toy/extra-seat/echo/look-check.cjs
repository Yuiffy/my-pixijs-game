// Only synthetic browser events. Never ask Windows to capture or move its cursor.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",args:["--mute-audio","--disable-speech-api"]});
 try{
  const page=await browser.newPage({viewport:{width:1420,height:790}});
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  page.on("console",msg=>{if(msg.type()==="error")errors.push(msg.text())});
  await page.addInitScript(()=>{
    let lock=null,mode="raw";
    window.lockCases={requests:[],set(v){mode=v}};
    Object.defineProperty(document,"pointerLockElement",{get:()=>lock});
    Element.prototype.requestPointerLock=function(options){
      window.lockCases.requests.push(!!options?.unadjustedMovement);
      if(mode==="denied")return Promise.reject(new DOMException("denied","NotAllowedError"));
      if(mode==="accelerated"&&options?.unadjustedMovement)return Promise.reject(new DOMException("unsupported","NotSupportedError"));
      lock=this;
      document.dispatchEvent(new Event("pointerlockchange"));
      return Promise.resolve();
    };
    document.exitPointerLock=()=>{
      lock=null;
      document.dispatchEvent(new Event("pointerlockchange"));
    };
    window.requestAnimationFrame=()=>0;
    window.motion=(x,y,n)=>{for(let i=0;i<n;i++)document.dispatchEvent(new MouseEvent("mousemove",{movementX:x,movementY:y,buttons:0}))};
  });
  await page.goto(pathToFileURL(process.env.ECHO_FILE || "output/extra-seat/echo/play.html").href);
    await page.waitForFunction(()=>typeof window.render_game_to_text==="function",undefined,{polling:80,timeout:45000});
  const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()));
  const click=async id=>page.evaluate(i=>{document.getElementById(i).click();window.advanceTime(70)},id);
  const look=(x,y,n=1)=>page.evaluate(([dx,dy,m])=>window.motion(dx,dy,m),[x,y,n]);
  const almost=(v,goal)=>assert(Math.abs(v-goal)<.002,String(v)+" vs "+goal);
  await click("start-btn");
  const initial=(await state()).player;
  await look(28,-14);
  const moved=(await state()).player;
  almost(moved.yaw,initial.yaw-28*.00255);
  almost(moved.pitch,initial.pitch+14*.00255);
  await look(1250,-605);
  const spike=(await state()).player;
  console.log("recenter sample (1250,-605) delta in degrees",Math.round((spike.yaw-moved.yaw)*180/Math.PI),Math.round((spike.pitch-moved.pitch)*180/Math.PI));
  if(process.env.SAMPLE_BASELINE)return;
  assert.equal(moved.yaw,spike.yaw);assert.equal(moved.pitch,spike.pitch);
  for (const [x,y] of [[-1440,860],[257,0],[25,-257],[0,420]])await look(x,y);
  assert.equal((await state()).player.yaw,moved.yaw);
  await look(98,0,16);
  const flick=(await state()).player;
  almost(flick.yaw,moved.yaw-98*16*.00255);
  await page.keyboard.down("Alt");await look(30,30);
  assert.equal((await state()).player.yaw,flick.yaw);
  await page.evaluate(()=>window.lockCases.set("accelerated"));
  await page.keyboard.up("Alt");
  await look(-930,612);await look(-19,3);
  const normal=await state();
  assert(normal.mouse.locked);
  almost(normal.player.yaw,flick.yaw+19*.00255);
  assert.deepEqual(await page.evaluate(()=>window.lockCases.requests),[true,true,false]);
  await page.evaluate(()=>{window.lockCases.set("denied");document.exitPointerLock()});
  await look(19,20);
  assert.equal((await state()).mode,"pause");
  await click("resume");await look(910,780);await look(-87,16);
  const fallback=await state();
  assert(!fallback.mouse.locked);
  almost(fallback.player.yaw,normal.player.yaw+87*.00255);
  await page.evaluate(()=>window.dispatchEvent(new Event("blur")));
  await look(-42,8);
  assert.equal((await state()).player.yaw,fallback.player.yaw);
  assert.deepEqual(errors,[]);
  console.log("Mouse spike, ordinary fast turn, Alt, raw input fallback, denied lock, blur passed");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
