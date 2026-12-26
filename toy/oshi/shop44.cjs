process.env.FIXED='44';
if(!process.argv.includes('--packed'))require('./fixture.cjs')('shop44','window.getHome=()=>house;');
const {verify}=require('./verify.cjs');
verify(async({page,step,state,snap,assert})=>{
 const key=k=>page.keyboard.press(k),click=s=>page.locator(s).click({timeout:8000});
 const go=async()=>{await key('b');await click('[data-tab="5"]');};
 const home=async()=> (await state()).house;
 const saved=async()=> (await state()).save;
 const ready=async()=>{
   await page.waitForFunction(()=>{const items=[...document.querySelectorAll('[data-item-art]')];return items.length>0&&items.every(o=>o.complete&&o.naturalWidth>0);},undefined,{timeout:7000,polling:55}).catch(async err=>{
       console.log('art sizes',await page.evaluate(()=>[document.querySelector('.workshop')?.innerText?.slice(0,218),[...document.querySelectorAll('[data-item-art]')].map(g=>[g.dataset.itemArt,g.naturalWidth])]));
       await snap('decor44-error');throw err;
     });
 };
 await page.evaluate(()=>localStorage.setItem('oshi.wuxing.1',JSON.stringify({bank:4000,room:2})));
 await page.reload();
 await click('#base');await step(380);await go();
 await ready();
 await snap('decor44-all');
 await page.locator('[data-decor="15"]').scrollIntoViewIfNeeded();
 await snap('decor44-all2');
 await page.setViewportSize({width:960,height:540});
 await snap('decor44-small');
 await page.setViewportSize({width:1366,height:768});
 for(const i of [9,10,11,12,14,15,13]){
    await click('[data-decor="'+i+'"]');
    await step(31);
    const t=await home();
    assert.equal(t.decor,i);
    if(i===9||i===14)await snap('decor44-item'+i);
    await key('e');await step(68);
    console.log(i,(await home()).tip,(await saved()).bank);
    assert.equal((await saved()).layout[0]?.kind,i,t.tip);
    if(i===13)break;
    await key('x');await step(83);
    assert.equal((await saved()).bank,4000);
    await go();
 }
 const before=await saved();
 const transfer=async()=>{
    await go();await click('[data-roomlist="1"]');
    await ready();await click('[data-shift="0"]');await step(33);
    assert.equal((await home()).move,0);
    await page.evaluate(()=>window.dispatchEvent(new WheelEvent('wheel',{deltaY:173})));
    await page.waitForTimeout(75);await step(53);
    await key('r');await step(140);
 };
 await transfer();
 await snap('decor44-shift');
 assert.notEqual((await home()).preview.z,before.layout[0].z);
 await key('Escape');await key('Escape');await step(21);
 assert.deepEqual((await saved()).layout,before.layout);
 assert.equal((await home()).move,-1);
 await transfer();
 await key('e');await step(33);
 const after=await saved();
 assert.equal(after.bank,before.bank);
 assert.equal(after.layout.length,1);
 assert.equal(after.layout[0].turn,1);
 assert.notEqual(after.layout[0].z,before.layout[0].z);
 await page.reload();await click('#base');await step(185);await snap('decor44-reload');
 assert.deepEqual((await saved()).layout,after.layout);
 console.log('shop transfers and refunds OK');
},'dev',1366,768);
