const { verify } = require('./verify.cjs');
verify(
  async ({ page, state, assert }) => {
    await page.click('#launch');
    await page.waitForTimeout(1200);
    const info = await page.evaluate(() => {
      const gl = document.querySelector('canvas').getContext('webgl2');
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown';
    });
    console.log(info);
    const a = await state();
    const result = await page.evaluate(async () => {
      const ts = [];
      let prev = performance.now();
      for (let i = 0; i < 120; i++) {
        await new Promise((r) => requestAnimationFrame(r));
        const now = performance.now();
        ts.push(now - prev);
        prev = now;
        document.dispatchEvent(new MouseEvent('mousemove', { movementX: 17, bubbles: true }));
      }
      ts.sort((a, b) => a - b);
      return { p50: ts[60], p95: ts[114], fps: 120000 / ts.reduce((a, b) => a + b) };
    });
    const b = await state();
    console.log(result, 'yaw', a.yaw, b.yaw, 'time', b.time, 'hp', b.player.hp);
    assert(a.yaw !== b.yaw);
  },
  process.argv[2],
  1366,
  768,
);
