// Compare the same quiet Chrome route with all render passes counted,
// including reflections, without GPU timing extensions or an unmuted tab.
process.env.FIXED = '43';
require('./fixture.cjs')('profile43');
require('./verify.cjs').verify(
  async ({ page, step, state, assert }) => {
    await page.click('#roam');
    await step(100);
    const profile = await page.evaluate(async () => {
      const { stage } = window;
      const v = stage.v(),
        g = stage.g,
        r = v.renderer,
        gl = r.getContext(),
        debug = gl.getExtension('WEBGL_debug_renderer_info');
      r.info.autoReset = false;
      const info = {
        gl: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : 'unknown',
        quality: g.save.quality,
        static: [],
        cases: [],
      };
      info.static = v.scene.children
        .filter((o) => o.geometry?.index?.count)
        .map((o) => [
          o.geometry.index.count / 3,
          o.material?.name || o.material?.type,
          Math.round(o.geometry?.boundingSphere?.radius || 0),
        ])
        .sort((a, b) => b[0] - a[0]);
      info.batches = info.static.length;
      info.static = info.static.slice(0, 13);
      const buffer = new Uint8Array(4);
      const bench = (draw, n) => {
        const prev = performance.now();
        let calls = 0,
          triangles = 0;
        for (let j = 0; j < n; j++) {
          r.info.reset();
          draw(j);
          calls += r.info.render.calls;
          triangles += r.info.render.triangles;
        }
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buffer);
        return {
          ms: +((performance.now() - prev) / n).toFixed(2),
          calls: Math.round(calls / n),
          triangles: Math.round(triangles / n),
        };
      };
      for (const [site, x, z, yaw, y = 0] of [
        ['centre', 0, 17, 0],
        ['bridge', 187, 91, 1.36],
        ['gate', 189, 84, 0],
        ['west', -114, 49, 3.14],
        ['north', -18, -174, -1.11],
        ['roof', 0, -252, 0, 4.5],
        ['underground', -86, -65, 0, -6],
        ['low', 43, -46, 2.4],
      ]) {
        if (site === 'low') {
          g.save.quality = 0;
          v.resize();
        }
        Object.assign(g.player, { x, y, z, yaw, vy: 0, jumping: false });
        Object.assign(g, { yaw, pitch: 0.07, weather: 0 });
        const draw = (i) => {
          g.yaw = yaw + i * 0.022;
          stage.advance(1 / 60);
        };
        bench(draw, 7);
        const stats = bench(draw, 26);
        info.cases.push([site, stats]);
      }
      info.memory = r.info.memory;
      return info;
    });
    console.log(JSON.stringify(profile));
    assert((await state()).roaming);
  },
  'dev',
  1366,
  768,
);
