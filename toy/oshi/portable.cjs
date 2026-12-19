process.env.FIXED='40';
const {verify}=require('./verify.cjs');
verify(async({page,step,state,snap,assert})=>{
  await page.context().setOffline(true);
  await page.reload();
  await page.waitForSelector('#book');
  await page.click('#book');
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.stories img')).filter(x=>x.naturalWidth>0).length===6);
  await snap('portableMenu');
  await page.keyboard.press('1');
  await step(700);
  const key=k=>page.keyboard.press(k);
  await key('q');
  for(let k=0;k<50;k++){
    const s=await state(), a=s.actors[1],p=s.player,r=Math.hypot(a.x-p.x,a.z-p.z);
    if (a.act==='down'&&r<2.83) {await key('e');await step(170);break;}
    if(s.lock<0&&r<22)await key('q');
    if(r>3.4){await page.keyboard.down('w');await step(350);await page.keyboard.up('w');}
    else{
      if(p.charge===100 && p.act==='idle')await key('c');
      if(p.stamina<12)await step(400);
      await page.mouse.down();await step(330);await page.mouse.up();
    }
  }
  const s=await state();
  assert.equal(s.captive,'sui');
  assert.equal(s.stepNo,8);
  assert.equal(s.focus.name,'南口车站');
  await snap('portableCapture');
  if(s.lock>=0) await key('q');
  for(let i=0;i<28;i++){
    const v=await state(),p=v.player;
    if(Math.hypot(p.x,p.z-79)<2.8)break;
    await page.evaluate(([ang,old])=>window.turnOshi(Math.round((ang-old)/.0026)),[Math.atan2(-p.x,p.z-79),v.yaw]);
    await page.keyboard.down('w');await step(290);await page.keyboard.up('w');
  }
  await key('e');await step(6330);
  const f=await state();
  assert(f.save.owned.includes('sui'));
  assert.equal(f.save.jobs.sui,'采矿');
  await snap('portableWin');
  await page.reload();await page.waitForSelector('#base');
  await page.click('#base');await step(320);await key('b');await page.click('[data-tab="6"]');
  await step(9000);
  const end=await state();
  assert(end.save.bank>f.save.bank);
  await snap('portableRoom');
  console.log('Offline pack',s.ticket,f.save.bank,end.save.bank,end.save.jobs);
},'../../tmp/oshi/portable/play',1366,768);
