// Real controls for the wardrobe. The optional director only moves the
// player to the upstairs mirror and inspects skinned vertices.
const { verify } = require('./verify.cjs');
const serial = require('./serial.cjs');
const sharp = require('../../tmp/oshi/node_modules/sharp');

const fixture = require('./fixture.cjs');

const packed = process.argv.includes('--packed');
process.env.FIXED = '6';
const prefix = `${process.env.OSHI_CAPTURE || 'look59'}-`;
if (!packed) {
  fixture(
    'wardrobe59',
    'Object.assign(window.stage,{home:()=>house,fit:()=>fitting,ready:()=>preload(["sui","otter"])})',
  );
}

verify(
  async ({ page, step, state, snap, assert }) => {
    const click = async (selector) => {
      await page.click(selector, { timeout: process.env.OSHI_SOFTWARE === '1' ? 45000 : 5500 });
      await step(48);
    };
    const equip = (type, i) => click(`[data-${type}="${i}"]`);
    const key = async (k, ms = 75) => {
      await page.keyboard.press(k);
      await step(ms);
    };
    const enter = async (sel, mode) => {
      await click(sel);
      assert.equal((await state()).mode, mode);
    };
    const look = (s) => [s.guise, s.body, s.suit, s.jacket, s.gear, s.shirt];
    const pose = async (source) => {
      if (packed) return;
      const cloth = await page.evaluate((which) => {
        const t = window.stage;
        const actor = which === 'home' ? t.home().puppet : which === 'fitting' ? t.fit().figure : t.v().bodies[0];
        const layer = actor.body.getObjectByName('Tailored');
        if (!layer?.visible) return null;
        const { position: p, skinIndex: i, skinWeight: w } = layer.geometry.attributes;
        let err = 0;
        let bad = 0;
        const v = layer.position.clone();
        for (let j = 0; j < p.count; j++) {
          if (Math.min(w.getX(j), w.getY(j), w.getZ(j), w.getW(j)) < -1e-6) bad++;
          const weight = w.getX(j) + w.getY(j) + w.getZ(j) + w.getW(j);
          if (Math.max(i.getX(j), i.getY(j), i.getZ(j), i.getW(j)) >= layer.skeleton.bones.length) bad++;
          err = Math.max(err, Math.abs(weight - 1));
          layer.applyBoneTransform(j, v.fromBufferAttribute(p, j));
          if (!Number.isFinite(v.lengthSq()) || v.lengthSq() > 3) bad++;
        }
        return { err, bad, vertices: p.count, triangles: layer.geometry.index.count / 3 };
      }, source);
      assert(cloth && cloth.err < 1e-5 && !cloth.bad, JSON.stringify(cloth));
      console.log(source, cloth);
    };
    const fitScreen = async (width, height) => {
      await page.setViewportSize({ width, height });
      await step(60);
      const layout = await page.evaluate(() => {
        const selectors = ['#overlay', '.fitRail', '.fitPicker', '.fitControls', '#fitStage', '[data-fit=apply]'];
        return selectors.map((s) => {
          const e = document.querySelector(s);
          const r = e.getBoundingClientRect();
          return [s, e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight, r.left, r.top, r.right, r.bottom];
        });
      });
      for (const [name, dx, dy, x, y, r, b] of layout) {
        assert(dx <= 1 && x >= -1 && y >= -1 && r <= width + 1 && b <= height + 1, JSON.stringify(layout));
        if (name === '.fitPicker' && width >= 1000 && height >= 675) assert(dy <= 1, JSON.stringify(layout));
      }
    };
    const reload = async () => {
      await page.reload();
      await page.waitForSelector('#launch');
      await step(85);
    };
    await step(85);
    assert.deepEqual(look((await state()).save), [0, 0, 0, 0, 0, 0]);
    await click('#outfitter');
    if (process.argv.includes('--catalogue')) {
      // Each cut on the turntable, with the three heads rotated through
      // both frames. Check that trying on all 12 never edits the live save.
      await serial(Array.from({ length: 12 }, (_, i) => i), async (i) => {
        const body = Math.floor(i / 6);
        const shirt = Math.floor(i / 3) % 2;
        const suit = i % 3;
        const face = (body + shirt + suit) % 3;
        const color = (suit + body * 3 + shirt) % 4;
        await page.evaluate((opts) => {
          for (const [k, v] of Object.entries(opts)) document.querySelector(`[data-${k}="${v}"]`).click();
        }, { body, shirt, suit, look: face, coat: color });
        await step(80);
        const { fitting: f, save } = await state();
        assert.deepEqual([f.body, f.shirt, f.suit, f.look, f.coat, f.view], [body, shirt, suit, face, color, 'plain']);
        assert.deepEqual(look(save), [0, 0, 0, 0, 0, 0]);
        if (i) await pose('fitting');
        const png = await snap(`${prefix}look-${i}`);
        // The cookie is the one head embedded in the jacket mesh. A
        // wardrobe change must not dye its face or crown. Isolate the
        // face above the collar on the 1280 x 720 studio turntable.
        if (!face) {
          const pixels = await sharp(png)
            .extract({ left: 307, top: 56, width: 123, height: 108 })
            .removeAlpha()
            .raw()
            .toBuffer();
          let biscuit = 0;
          for (let j = 0; j < pixels.length; j += 3) {
            const r = pixels[j];
            const g = pixels[j + 1];
            const b = pixels[j + 2];
            if (r > 112 && r > g * 1.1 && g > b * 1.22) biscuit++;
          }
          assert(biscuit > 2100, `Cookie face recoloured by outfit ${i}: ${biscuit} warm pixels`);
        }
      });
      await equip('coat', 4);
      assert.equal((await state()).fitting.wearable, 2);
      await key('Escape');
      assert.deepEqual(look((await state()).save), [0, 0, 0, 0, 0, 0]);
      console.log('PASS all 12 cuts, locked neon preview, cancel');
      return;
    }
    await equip('look', 1);
    await equip('body', 1);
    await equip('suit', 1);
    await equip('shirt', 1);
    await equip('coat', 1);
    await pose('fitting');
    await snap(`${prefix}denim`);
    await equip('fit', 'walk');
    const walking = (await state()).fitting;
    assert.equal(walking.view, 'walk');
    await step(410);
    await pose('fitting');
    await snap(`${prefix}stride`);
    await equip('suit', 2);
    const changed = (await state()).fitting;
    assert.equal(changed.view, 'walk');
    assert(changed.stride > walking.stride);
    assert.equal(changed.yaw, walking.yaw);
    await equip('suit', 1);
    await equip('fit', 'plain');
    assert.equal((await state()).fitting.stride, 0);
    await key('ArrowLeft');
    const angle = (await state()).fitting.yaw;
    await equip('shirt', 0);
    assert.equal((await state()).fitting.yaw, angle);
    await equip('fit', 'face');
    await equip('suit', 2);
    await equip('coat', 2);
    assert.equal((await state()).fitting.view, 'plain');
    await pose('fitting');
    await snap(`${prefix}pleats`);
    await fitScreen(320, 600);
    await fitScreen(568, 320);
    await fitScreen(390, 780);
    await snap(`${prefix}portrait`);
    await fitScreen(844, 390);
    await snap(`${prefix}wide`);
    await fitScreen(1280, 720);
    await key('Escape');
    assert.deepEqual(look((await state()).save), [0, 0, 0, 0, 0, 0]);
    await click('#outfitter');
    await equip('suit', 1);
    await equip('shirt', 1);
    await equip('gear', 1);
    await equip('fit', 'apply');
    await reload();
    assert.deepEqual(look((await state()).save), [0, 0, 1, 0, 1, 1]);
    await enter('#launch', 'raid');
    await step(450);
    await snap(`${prefix}sortie`);
    await pose('raid');
    if (!packed) {
      await page.evaluate(() => {
        const { g } = window.stage;
        // An in-run pickup is deliberately different from future starter gear.
        g.player.weapon = 4;
        g.actors = [g.player];
        g.save.showPack = false;
        g.save.homeTech.carry = 0;
      });
    }
    await step(45);
    await key('Escape');
    assert.equal((await state()).mode, 'pause');
    await snap(`${prefix}paused`);
    const before = await state();
    const noFieldWardrobe = async () => {
      assert.equal(await page.locator('#outfitter, #fitStage').count(), 0);
      assert.doesNotMatch(await page.locator('#overlay').innerText(), /换装/);
      // A stale tap from a previous screen must not bypass the mode check.
      await page.evaluate(() => {
        const button = document.createElement('button');
        button.id = 'outfitter';
        document.querySelector('#overlay').append(button);
        button.click();
        button.remove();
      });
      assert.equal((await state()).fitting, undefined);
    };
    await noFieldWardrobe();
    assert.equal(before.frameLimit, 60);
    await page.selectOption('#frameLimit', '45');
    await key('v');
    const now = await state();
    assert.equal(now.frameLimit, 45);
    assert.equal(now.mode, 'pause');
    assert.equal(now.time, before.time);
    assert.deepEqual(now.player, before.player);
    assert.deepEqual(look(now.save), look(before.save));
    await pose('raid');
    await enter('#resume', 'raid');
    await step(180);
    await snap(`${prefix}resumed`);
    await page.keyboard.down('w');
    await key('Space', 205);
    await page.keyboard.up('w');
    assert((await state()).player.jumping);
    await pose('raid');
    await snap(`${prefix}leap`);
    await step(800);
    await key('z', 124);
    await pose('raid');
    await snap(`${prefix}roll`);
    await step(720);
    await page.mouse.down();
    await step(145);
    await page.mouse.up();
    await snap(`${prefix}strike`);
    await pose('raid');
    if (!packed) {
      await step(1130);
      await page.evaluate(async () => {
        const { g, ready } = window.stage;
        await ready();
        Object.assign(g.player, { x: 128, z: 29.1, y: 0, yaw: 0, vy: 0, act: 'idle' });
        Object.assign(g, { captive: 'sui', yaw: 2.653, pitch: 0.207, lock: -1 });
        g.save.homeTech.carry = 0;
      });
      const guest = async (style) => {
        const person = await page.evaluate(() => {
          const { g, v } = window.stage;
          const b = v().bodies[0];
          return [g.captive, g.carryStyle, b.carried, b.guest?.visible, b.arm.visible, !!b.secondGuest?.visible];
        });
        assert.deepEqual(person, [
          'sui',
          style,
          'sui',
          true,
          ['back', 'twin'].includes(style),
          ['mixed', 'twin'].includes(style),
        ]);
        if (style === 'cradle') {
          const check = await page.evaluate(() => {
            const v = window.stage.v();
            const chest = v.bodies[0].root.position.clone();
            chest.y += 1;
            chest.project(v.camera);
            return { z: v.camera.position.z, chest: chest.toArray() };
          });
          console.log('print shop clearance', check);
          assert(check.z > 26 && check.chest.every((n) => Math.abs(n) < 1), JSON.stringify(check));
        }
        await pose('raid');
      };
      await step(330);
      await guest('cradle');
      await snap(`${prefix}cradle`);
      await key('Escape');
      await noFieldWardrobe();
      await enter('#resume', 'raid');
      await step(233);
      await guest('cradle');
      await snap(`${prefix}carry`);
      await serial(['back', 'mixed', 'twin'], async (style) => {
        await page.evaluate((s) => {
          const { g } = window.stage;
          g.save.homeTech.carry = ['cradle', 'back', 'mixed', 'twin'].indexOf(s);
          if (s !== 'back') g.secondRecovery = { role: 'otter' };
          g.yaw = s === 'mixed' ? 1.22 : 0.332;
        }, style);
        await step(199);
        await guest(style);
        await snap(prefix + style);
      });
    }
    await reload();
    assert.deepEqual(look((await state()).save), [0, 0, 1, 0, 1, 1]);
    assert.equal((await state()).frameLimit, 45);
    // Simulate a real v58 save, keeping the current history and inventory.
    await page.evaluate(() => {
      const slot = 'oshi.wuxing.1';
      const s = JSON.parse(localStorage.getItem(slot));
      delete s.body;
      delete s.suit;
      delete s.shirt;
      Object.assign(s, { room: 2, guise: 1, jacket: 3, homeTech: { loft: 1, dance: 1, closet: 1 }, bank: 4321 });
      localStorage.setItem(slot, JSON.stringify(s));
    });
    await reload();
    assert.deepEqual(look((await state()).save), [1, 0, 0, 3, 1, 0]);
    await enter('#base', 'house');
    await step(260);
    await snap(`${prefix}home`);
    await key('b');
    await click('[data-tab="2"]');
    await click('#outfitter');
    assert.equal((await state()).mode, 'base');
    assert.equal((await state()).fitting.wardrobe, false);
    await equip('look', 2);
    await key('ArrowRight');
    const side = (await state()).fitting.yaw;
    await equip('suit', 2);
    assert.equal((await state()).fitting.yaw, side);
    await key('Escape');
    assert.deepEqual(look((await state()).save), [1, 0, 0, 3, 1, 0]);
    await click('#outfitter');
    await equip('body', 1);
    await equip('shirt', 1);
    await equip('suit', 1);
    await equip('fit', 'apply');
    assert.equal((await state()).mode, 'base');
    assert.deepEqual(look((await state()).save), [1, 1, 1, 3, 1, 1]);
    await enter('#house', 'house');
    await pose('home');
    await snap(`${prefix}dressed`);
    if (!packed) {
      await serial(['dance', 'closet'], async (id) => {
        await page.evaluate((station) => {
          const { g, home } = window.stage;
          const h = home();
          const spot = h.choices.find((a) => a.id === station);
          if (!spot) throw Error(`missing ${station}`);
          // Approach from the aisle, facing the door rather than putting
          // the camera inside the back panel of the wardrobe.
          g.yaw = station === 'closet' ? Math.PI : spot.yaw;
          Object.assign(h.player, { x: spot.x, z: spot.z, y: 0, yaw: g.yaw });
        }, id);
        await step(370);
        const here = (await state()).house.player;
        assert((await page.locator('#homeTip').innerText()).includes('换装'));
        await snap(prefix + id);
        await key('v');
        assert((await state()).fitting.wardrobe);
        assert.equal(await page.locator('[data-gear]:visible').count(), 0);
        await equip('fit', 'walk');
        assert.equal((await state()).fitting.view, 'walk');
        await equip('body', 1);
        await equip('shirt', 1);
        await equip('suit', id === 'dance' ? 1 : 2);
        await equip('fit', 'apply');
        await step(180);
        const after = await state();
        assert.equal(after.mode, 'house');
        assert(Math.hypot(here.x - after.house.player.x, here.z - after.house.player.z) < 0.08);
        await pose('home');
        await snap(`${prefix + id}-back`);
        await key('f');
        assert.equal((await state()).house.action, id);
        await step(450);
        await pose('home');
        await snap(`${prefix + id}-use`);
        await key('f');
      });
      await reload();
      assert.deepEqual(look((await state()).save), [1, 1, 2, 3, 1, 1]);
    }
    console.log(`PASS new & v58 saves, menu and dorm fitting, cancel, no raid wardrobe, pause/resume, movement, mirror=${!packed}`);
  },
  'play',
  1280,
  720,
);
