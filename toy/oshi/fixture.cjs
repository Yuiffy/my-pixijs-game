// Test-only HTML: use the game assets but mount the current TypeScript entry
// with a scene director. The production pack has no hooks or debug controls.
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('../../tmp/oshi/node_modules/esbuild');
module.exports = function fixture(name, extra = '') {
  const input = 'output/oshi/' + (process.env.OSHI_BUILD || 'dev') + '.html';
  const src = fs.readFileSync(input, 'utf8');
  const first = src.indexOf('const assets=');
  const last = src.indexOf('};', first);
  if (first < 1 || last < 0) throw Error('Asset table not found');
  const build = esbuild.buildSync({
    stdin: {
      contents:
        fs.readFileSync('toy/oshi/main.ts', 'utf8') +
        '\nObject.assign(window,{stage:{g,menu,v:()=>v,advance,persist}});\n' +
        extra,
      loader: 'ts',
      resolveDir: path.resolve('toy/oshi'),
      sourcefile: 'fixture.ts',
    },
    bundle: true,
    minify: true,
    write: false,
  });
  const file = 'tmp/oshi/' + name + '-test';
  const html = fs.readFileSync('toy/oshi/index.html', 'utf8').split('</body>')[0];
  fs.writeFileSync(
    file + '.html',
    html + '<script>' + src.slice(first, last + 2) + build.outputFiles[0].text + '</script></body></html>',
  );
  process.env.OSHI_BUILD = '../../' + file;
};
