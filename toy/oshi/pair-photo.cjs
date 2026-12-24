// Exercise the real award, render, drag and download paths without changing a save.
process.env.FIXED = '40';
const { verify } = require('./verify.cjs');
const sharp = require('../../tmp/oshi/node_modules/sharp');
require('./fixture.cjs')('pair-photo', `
  import { actor as spawnGuest, names as displayNames } from './entity';
  import { ensureModel as loadGuest } from './models';
  import { Vector3 as PhotoVector } from 'three';
  window.pairWin=async (roles)=>{
    await Promise.all(roles.map(loadGuest));
    g.start(40);
    g.save.homeTech.carry=3;
    for (const role of roles) {
      const target=spawnGuest(role,g.player,g.actors.length);
      target.act='down';
      g.actors.push(target);
      g.pickUpAgent(target);
    }
    g.finish(true,'成功撤离');
    menu('result');
    return roles.map(r=>displayNames[r]);
  };
  window.projected=()=>[portrait.figure,portrait.companion].filter(Boolean).map(f=>{
    const q=new PhotoVector();
    let left=1,right=0,top=1,bottom=0;
    f.body.traverse(mesh=>{
      if(!mesh.geometry) return;
      for(let i=0; i<mesh.geometry.attributes.position.count; ++i) {
        mesh.getVertexPosition(i,q).applyMatrix4(mesh.matrixWorld).project(portrait.cam);
        left=Math.min(left,.5+q.x*.5);
        right=Math.max(right,.5+q.x*.5);
        top=Math.min(top,.5-q.y*.5);
        bottom=Math.max(bottom,.5-q.y*.5);
      }
    });
    return {left,right,top,bottom,yaw:f.yaw};
  });
`);
verify(async ({ page, snap, state, step, assert }) => {
  const bounds = async (card = false) => {
    const panels = await page.evaluate(() => window.projected());
    const [a, b] = panels;
    if (b) {
      console.log(card ? 'card' : 'live', JSON.stringify(panels, (_, n) => typeof n === 'number' ? +n.toFixed(3) : n));
      assert(a.left > (card ? 0.42 : 0.58) && a.right < b.left && b.right < 1);
      for (const f of panels) assert(f.top > 0 && f.bottom < (card ? 1 : 0.92));
    }
    return panels;
  };
  for (const [key, roles, width, height] of [
    ['pair', ['sui', 'mofu'], 1366, 768],
    ['pairMascot', ['manqu', 'otter'], 1024, 768],
    ['pairCoat', ['izayoi', 'sui-cat'], 960, 540],
    ['pairLong', ['xingsha', 'nailv'], 1280, 720],
    ['pairSingle', ['sui'], 1100, 640],
  ]) {
    await page.setViewportSize({ width, height });
    const names = await page.evaluate((ids) => window.pairWin(ids), roles);
    await step(790);
    await page.waitForTimeout(560);
    assert((await state()).celebrating);
    assert.equal(await page.locator('.arrival h2 em').textContent(), names.join('、'));
    const shown = await bounds();
    assert.equal(shown.length, roles.length);
    await snap(key + 'Win');
    const download = page.waitForEvent('download');
    await page.click('#souvenir');
    const file = await download;
    assert(file.suggestedFilename().includes(names.join('-')));
    const path = 'output/oshi/' + key + 'Photo.png';
    await file.saveAs(path);
    const image = sharp(path);
    const dims = await image.metadata();
    assert(dims.width === 1920 && dims.height === 1080 && (await image.stats()).channels[1].stdev > 10);
    await bounds(true);
    await page.evaluate(() => window.dispatchEvent(new MouseEvent('mousemove', {
      buttons: 1, movementX: 45, clientX: window.innerWidth * .75,
    })));
    await step(350);
    const turned = await bounds();
    assert(turned.every((panel, i) => Math.abs(panel.yaw - shown[i].yaw) > 0.4));
    if (key === 'pair') await snap('pairTurn');
  }
}, undefined, 1366, 768);
