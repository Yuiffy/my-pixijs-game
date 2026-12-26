process.env.FIXED = '36';
require('./fixture.cjs')('atlas');
const { verify } = require('./verify.cjs');
const check = require('node:assert/strict');
const {
  Game,
  fresh,
  overview,
  mapBounds,
  basementBounds,
  floorNumber,
  spawns,
  outposts,
  entries,
  landings,
  sights,
  highSites,
} = require('./sim.cjs');
const g = new Game(fresh());
g.start(36);
const {x:mx,z:mz,size}=mapBounds;
let positions = 0;
for (const p of [...spawns, ...outposts, ...sights, ...highSites, ...entries, ...landings]) {
  for (const zoom of [size, 310, 190, 123, 68]) {
    Object.assign(g.player, p);
    const cx = Math.min(mx + size/2 - zoom / 2, Math.max(mx-size/2 + zoom / 2, p.x));
    const cz = Math.min(mz + size/2 - zoom / 2, Math.max(mz-size/2 + zoom / 2, p.z));
    const text = overview(g, floorNumber(p), cx, cz, zoom, false, g.doors[0]);
    const box = text.match(/<rect x="([-.\d]+)" y="([-.\d]+)" width="42" height="13"/);
    check(box && text.includes('你在这里'), JSON.stringify({p,zoom}));
    if (p.name && zoom === 123) check(text.includes(p.name + '</text>'), p.name);
    const x = +box[1],
      z = +box[2];
    for (const [, a, b] of text.matchAll(/<g transform="translate\(([-.\d]+) ([-.\d]+)\)" data-/g)) {
      check(!(a > x - 4.8 && a < x + 46.8 && b > z - 4.8 && b < z + 17.8), 'Marker covered ' + JSON.stringify(p));
    }
    positions++;
  }
}
console.log('Checked player callouts', positions);
verify(async ({ page, state, step, snap, assert }) => {
  await page.click('#launch');
  await step(200);
  const map = page.locator('#atlas');
  const you = map.locator('[data-locate] circle').first();
  for (const [name, width, height, x, z, y] of [
    ['NW', 960, 540, -140, -105, 0],
    ['East',1366,768,232,81,4.5],
    ['SE', 1366, 768, 139, 148, -6],
    ['Center', 1920, 1080, 0, 6, 0],
    ['Tunnel', 1280, 720, -86, -65, -6],
    ['Bridge', 1024, 576, -88, 68, -6],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate((p) => Object.assign(window.stage.g.player, p), { x, z, y });
    await page.keyboard.press('m');
    const bounds = await map.boundingBox();
    const arrow = await you.boundingBox();
    const px = arrow.x + arrow.width / 2,
      pz = arrow.y + arrow.height / 2;
    const {size:edge,x:cx,z:cz}=floorNumber({x,z,y})===3?basementBounds:mapBounds;
    assert(Math.abs(px - bounds.x - (bounds.width * (edge/2-cx + x)) / edge) < 2);
    assert(Math.abs(pz - bounds.y - (bounds.height * (edge/2-cz + z)) / edge) < 2);
    assert(
      await page.evaluate(({ px, pz }) => !!document.elementFromPoint(px, pz)?.closest('[data-locate]'), {
        px,
        pz,
      }),
    );
    assert.equal(
      await page.locator('nav .selected').innerText(),
      name === 'Tunnel' || name === 'Bridge' ? 'B1' : y===4.5 ? '二层' : '街面',
    );
    assert(await page.locator('#resume').evaluate((el) => el.getBoundingClientRect().bottom <= window.innerHeight));
    if (name === 'Center') {
      const coords = await map
        .locator('[data-sight] circle')
        .evaluateAll((nodes) =>
          Object.fromEntries(
            nodes.map((n) => [n.parentElement.querySelector('title').textContent, n.getBoundingClientRect().y]),
          ),
        );
      assert(coords['金鱼巷'] < coords['公园路'] && coords['公园路'] < coords['五星街']);
    }
    if (name === 'Bridge') assert(await map.locator('text').filter({ hasText: 'E · 龙城路桥头' }).count());
    await snap('atlas' + name);
    await page.locator('.mapTools [data-locate]').click();
    assert.equal(Number((await map.getAttribute('viewBox')).split(' ')[2]), 123);
    if (name === 'Center') {
      const before = await map.getAttribute('viewBox');
      const focus = (await state()).focus;
      await page.mouse.move(px - 100, pz + 80);
      await page.mouse.down();
      await page.mouse.move(px + 50, pz + 125, { steps: 10 });
      await page.mouse.up();
      assert.notEqual(await map.getAttribute('viewBox'), before);
      assert.deepEqual((await state()).focus, focus);
      await page.click('[data-reset]');
      for (const [floor, site, y] of [
        [1, '书店二楼', 4.5],
        [2, '百货天台', 9],
      ]) {
        await page.click('[data-layer="' + floor + '"]');
        assert(await map.getByText('你在街面').count());
        await map
          .locator('g[data-where]')
          .filter({ has: page.locator('text', { hasText: site }) })
          .locator('rect')
          .click({ timeout: 3000 });
        const goal = (await state()).focus;
        assert.equal(goal.y, y);
        assert.equal(goal.name, site);
        assert(await map.locator('[data-on-floor]').count());
        assert(await map.locator('[data-other-floor]').count());
        if (floor === 2) {
          await page.click('[data-layer="0"]');
          assert(await map.getByText('去二层').count());
          await snap('atlasChange');
          await map.locator('g[data-layer="1"] rect').first().click();
          assert.equal(await page.locator('nav .selected').innerText(), '二层');
          assert.equal((await state()).focus.name, site);
          await page.click('[data-layer="2"]');
        }
        await snap('atlasDeck' + floor);
        await page.click('[data-pin="-1"]');
      }
      await page.click('[data-reset]');
    }
    await page.click('[data-detail]');
    assert.equal(await page.locator('[data-detail]').innerText(), '简图');
    await page.click('[data-reset]');
    assert.equal(await page.locator('[data-detail]').innerText(), '物资详图');
    if (name === 'SE') {
      await map.locator('[data-sight="0"] circle').click();
      assert.equal((await state()).focus.name, '五星广场');
      await page.mouse.move(bounds.x + 30, bounds.y + 30);
      await page.mouse.wheel(0, -140);
      await page.waitForTimeout(240);
      assert(await map.getByText('回到自己').count());
      const edge = await you.boundingBox();
      await page.mouse.click(edge.x + edge.width / 2, edge.y + edge.height / 2);
      assert(await map.getByText('你在这里').count());
      await snap('atlasBack');
    }
    await page.click('[data-pin="-1"]');
    await page.keyboard.press('m');
  }
});
