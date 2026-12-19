// Re-capture the six in-game location previews from a local playable build.
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const shots = { hunt: 'card0', shops: 'shop0', mall: 'steps', boat: 'liner', tunnel: 'mine', dream: 'giant' };
if (!process.argv[2]) {
  fs.mkdirSync('toy/oshi/stills', { recursive: true });
  for (const script of Object.keys(shots)) {
    const result = spawnSync(process.execPath, [__filename, script], { stdio: 'inherit', windowsHide: true });
    if (result.status !== 0) throw Error(script);
  }
} else {
  const script = process.argv[2];
  const api = require('./verify.cjs');
  const verify = api.verify;
  const done = new Error('Preview ready');
  api.verify = (run, file, width, height) =>
    verify(
      async (ctx) => {
        const { page, state, assert } = ctx;
        ctx.snap = async (name) => {
          if (name !== shots[script]) return;
          const snapshot = await state();
          assert(snapshot.ready);
          await page.addStyleTag({
            content: '#overlay,#marks,#hud,#vignette,#homeHud{visibility:hidden!important}',
          });
          const { width: w, height: h } = page.viewportSize();
          const clip =
            script === 'hunt'
              ? {
                  x: Math.floor(w * 0.44),
                  y: Math.floor(h * 0.061),
                  width: Math.floor(w * 0.55),
                  height: Math.floor(w * 0.29),
                }
              : {
                  x: Math.floor(w * 0.07),
                  y: Math.floor(h * 0.089),
                  width: Math.floor(w * 0.86),
                  height: Math.floor(w * 0.45),
                };
          const image = await page.screenshot({
            clip,
            type: 'jpeg',
            quality: 94,
            path: 'toy/oshi/stills/' + script + '.jpg',
          });
          const stats = await require('../../tmp/oshi/node_modules/sharp')(image).stats();
          assert(stats.channels[0].stdev > 8 && stats.channels[1].mean > 10);
          console.log(script, snapshot.mode, snapshot.time, image.length);
          throw done;
        };
        try {
          await run(ctx);
          throw Error('No preview');
        } catch (e) {
          if (e !== done) throw e;
        }
      },
      'play',
      width,
      height,
    );
  require('./' + script + '.cjs');
}
