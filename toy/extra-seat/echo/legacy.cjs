// A prior playthrough at the player's old-house checkpoint. The former
// storage entry must stay usable even after starting another night.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({channel:"chrome",args:["--mute-audio","--disable-speech-api"]});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
    await page.addInitScript(()=>{
      Element.prototype.requestPointerLock=()=>Promise.reject(new Error("test, no native mouse capture"));
      document.exitPointerLock=()=>{};
      window.requestAnimationFrame=()=>0;
    });
    const slot="chopsticks.echo.full";
    const save={stage:7,items:[1,5,8],time:741.5,lost:2,echoGates:[true,true],open:[true,true,true]};
    await page.goto(pathToFileURL(process.env.ECHO_FILE||"output/extra-seat/echo/play.html").href);
    await page.waitForFunction(()=>typeof window.render_game_to_text==="function",undefined,{polling:80,timeout:45000});
    await page.evaluate(([slot,save])=>localStorage.setItem(slot,JSON.stringify(save)),[slot,save]);
    const start=(id)=>page.evaluate(id=>{
      document.getElementById(id).click();
      window.advanceTime(51);
      return JSON.parse(window.render_game_to_text());
    },id);
    await page.reload();
    await page.waitForFunction(()=>typeof window.render_game_to_text==="function",undefined,{polling:80,timeout:45000});
    const fresh=await start("start-btn");
    assert.equal(fresh.story.chapter,"feast");
    assert.equal(fresh.lost,0);
    await page.reload();
    await page.waitForFunction(()=>typeof window.render_game_to_text==="function",undefined,{polling:80,timeout:45000});
    const fromOld=await start("legacy-btn");
    assert.equal(fromOld.story.chapter,"city");
    assert.equal(fromOld.stage,7);
    assert.equal(fromOld.lost,2);
    assert.equal(fromOld.location,"老屋");
    assert.deepEqual(fromOld.items,save.items);
    assert.deepEqual(await page.evaluate(slot=>JSON.parse(localStorage.getItem(slot)),slot),save);
    assert.deepEqual(errors,[]);
    console.log("Legacy old-house slot intact, three items and two previous deaths restored");
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
