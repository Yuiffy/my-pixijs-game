process.env.FIXED = '44';
const { techNodes, roster } = require('./sim.cjs');
require('./fixture.cjs')('homeperf44', 'window.getHome=()=>house;');
const { verify } = require('./verify.cjs');
verify(
  async ({ page, step, state, assert }) => {
    const full = process.argv[2] !== 'empty';
    const tech = Object.fromEntries(techNodes.map((n) => [n.id, n.tier]));
    const owned = full ? roster : [];
    const jobs = Object.fromEntries(owned.map((role) => [role, '休息']));
    await page.evaluate((s) => localStorage.setItem('oshi.wuxing.1', JSON.stringify(s)), {
      room: 2,
      homeTech: tech,
      owned,
      jobs,
      autoTeam: false,
    });
    await page.reload();
    await page.click('#base');
    await step(190);
    await page.waitForTimeout(450);
    assert.equal((await state()).house.staff.length, owned.length);
    const stats = await page.evaluate((inspect) => {
      const h = window.getHome(),
        r = h.view.renderer;
      const gl = r.getContext(),
        data = new Uint8Array(4);
      r.info.autoReset = false;
      const measure = (x, z, yaw, n) => {
        Object.assign(h.player, { x, z, yaw });
        Object.assign(h.g, { yaw, pitch: 0.16 });
        const sample = (steps) => {
          const start = performance.now();
          let calls = 0,
            triangles = 0,
            cpu = 0;
          for (let i = 0; i < steps; i++) {
            h.g.yaw = yaw + i * 0.008;
            r.info.reset();
            const first = performance.now();
            h.tick(1 / 60);
            cpu += performance.now() - first;
            h.render();
            calls += r.info.render.calls;
            triangles += r.info.render.triangles;
          }
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, data);
          return {
            ms: +((performance.now() - start) / steps).toFixed(2),
            sim: +(cpu / steps).toFixed(2),
            calls: Math.round(calls / steps),
            triangles: Math.round(triangles / steps),
          };
        };
        if (inspect) {
          sample(2);
          const counts = {};
          const reset = [];
          const roles = new Map(Array.from(h.staff.values(), (w) => [w.puppet.root, 'residents']));
          roles.set(h.puppet.root, 'player');
          h.scene.children.forEach((root, index) => {
            const name = roles.get(root) || root.name || index + '-' + root.type + '-' + root.children.length;
            root.traverse((o) => {
              if (!o.isMesh) return;
              const add = (i) => {
                const info = (counts[name] ??= [0, 0, 0, 0]);
                info[i]++;
                info[i + 1] +=
                  Math.round((o.geometry.index?.count || o.geometry.attributes.position.count) / 3) *
                  (o.isInstancedMesh ? o.count : 1);
              };
              for (const [k, i] of [
                ['onBeforeRender', 0],
                ['onBeforeShadow', 2],
              ]) {
                const before = o[k];
                o[k] = function (...args) {
                  add(i);
                  return before.apply(this, args);
                };
                reset.push(() => {
                  o[k] = before;
                });
              }
            });
          });
          h.render();
          reset.forEach((f) => f());
          return Object.fromEntries(Object.entries(counts).filter(([, v]) => v[0] + v[2] > 9 || v[1] + v[3] > 5000));
        }
        sample(6);
        return sample(n);
      };
      let out = {};
      for (const [area, x, z, yaw] of [
        ['start', 0, 2.28, 0],
        ['cook', 0.69, 0.19, 3.58],
        ['sofa', 6.78, 0.55, 1.45],
        ['window', 33.53, -5.62, 0],
        ['dance', 54.8, 1.6, 3],
        ['wash', 46, -2.86, 0.05],
        ['hall', 22, 0, 1.7],
        ['table', 62, 0.289, 0],
      ]) {
        out[area] = measure(x, z, yaw, 22);
      }
      return { out, mem: r.info.memory };
    }, process.argv.includes('--inspect'));
    console.log(JSON.stringify({ actors: owned.length, ...stats }));
  },
  'dev',
  1366,
  768,
);
