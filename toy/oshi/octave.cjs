process.env.FIXED = '36';
const assert = require('node:assert/strict');
const {Game,fresh,dreamStart,bars,musicStart,barAt,codes,microphone,readSave} = require('./sim.cjs');
const {verify}=require('./verify.cjs');
const newGame=()=>{
 const g=new Game(fresh());
 dreamStart(g,true,true);
 return g;
};
for(const hz of [30,60,90,120,144])for(const run of [false,true]){
 const g=newGame(),p=g.player;
 const s=g.save;
 for(let i=0;i<2*hz;i++)g.tick(1/hz);
 assert.equal(g.dream.music.started,-1);
 g.keys.add('KeyW');
 if(run)g.keys.add('ShiftLeft');
 for(let n=0;n<8;n++){
   g.key('Space');
   let t=0;
   while(p.jumping&&t++<hz*2)g.tick(1/hz);
   assert.equal(barAt(p),n,[hz,run,n,p.x,p.y]);
   assert.equal(g.dream.music.splits.length,n+1);
 }
 assert(g.dream.music.record&&s.octaveSplits.length===8&&s.octaveTrail.length>150);
 for(let i=0;i<hz/2;i++)g.tick(1/hz);
 assert.equal(g.mode,'result');
 const restored=readSave(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(restored.octaveTrail,s.octaveTrail);
 assert.deepEqual(restored.octaveSplits,s.octaveSplits);
 assert.deepEqual(readSave({...s,octaveSplits:[7,6,5,4,3,2,1,0]}).octaveSplits,[]);
 assert.deepEqual(readSave({...s,octaveTrail:new Array(4800).fill(0)}).octaveTrail,[]);
 assert.equal(s.bank+s.alloy+s.runs+s.dreams+s.octaves,0);
}
{
 const g=newGame();
 Object.assign(g.player,bars[4]);
 g.tick(1/60);
 assert.equal(g.dream.music.splits.length,0);
 g.key('KeyT');
 assert.equal(g.player.x,musicStart.x);
 g.keys.add('KeyS');
 for(let n=0;n<94;n++)g.tick(1/60);
 assert.equal(g.player.x,musicStart.x);
 assert(g.dream.respawns===1&&g.dream.music.started===-1);
}
{
 const s=fresh();
 s.owned=['sui'];
 const g=new Game(s);
 dreamStart(g);
 g.boss=true;
 g.dream.plug=true;
 for(const bar of bars.slice().reverse()){
   Object.assign(g.player,bar);
   g.tick(1/60);
 }
 assert.equal(g.dream.music.splits.length,8);
 for(const cap of codes){Object.assign(g.player,cap);g.tick(1/60);}
 Object.assign(g.player,microphone);
 g.interact();
 assert.equal(g.mode,'result');
 assert.equal(s.dreams,1);
 assert.equal(s.octaves,1);
 assert.equal(s.alloy,6);
 assert.equal(s.bank,128+g.player.bag);
}
console.log('Octave: 10 continuous jump routes, idle, skip, retry, fall and rewards passed.');
if(!process.argv.includes('sim'))verify(async ({page,step,snap,state})=>{
 const key=k=>page.keyboard.press(k);
 await key('F1');
 await snap('notesMenu');
 await page.click('#octave');
 await step(240);
 await snap('notesStart');
 assert((await state()).dream.music.race);
 await key('m');
 await snap('notesMap');
 await key('m');
 await page.keyboard.down('w');
 await key('Space');
 await step(350);
 await snap('notesAir');
 const tag=await page.locator('.keyAim').boundingBox();
 assert(tag&&tag.x>695&&tag.x+tag.width<1280,'Keep the central jump clear');
 await page.keyboard.up('w');
 await key('t');
 await step(60);
 assert.equal((await state()).player.x,musicStart.x);
 for(let n=0;n<2;n++){
    await page.keyboard.down('w');
    for(let i=0;i<8;i++){
       await key('Space');
       await step(336);
       if(i===3)await snap(n?'notesGhost':'notesHalf');
       await step(n?231:294);
       const st=await state();
       assert.equal(st.dream.music.splits.length,i+1,JSON.stringify({i,x:st.player.x,y:st.player.y,mode:st.mode,act:st.player.act}));
    }
    await page.keyboard.up('w');
    await snap(n?'notesFaster':'notesAll');
    await step(500);
    const st=await state();
    assert(st.dream.music.record);
    assert.equal(st.mode,'result');
    assert.equal(st.save.bank,0);
    await snap(n?'notesNew':'notesEnd');
    if(!n){await key('t');await step(80);}
 }
 await page.click('#rehearse');
 await step(120);
 await snap('notesExit');
 assert.equal((await state()).dream.music.race,false);
},process.argv[2],1280,720);
