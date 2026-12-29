// Bundled into the server distribution so a new hostname needs no npm install.
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const toyFiles = require('./toy-files.cjs');
const { zipSync, unzipSync, strFromU8 } = require('fflate');

function pack(host) {
  if (!host || !/^[a-z\d.-]+(:\d{1,5})?$/i.test(host)) {
    throw Error('请在命令末尾填写获准的服务器域名（可含端口），不用填写协议或路径。');
  }
  const url = new URL(`wss://${host}/ridge/toy`);
  if (
    !url.hostname ||
    url.port === '0' ||
    url.hostname !== host.split(':')[0].toLowerCase() ||
    url.hostname.split('.').some((label) => !/^[a-z\d]([a-z\d-]{0,61}[a-z\d])?$/.test(label))
  ) {
    throw Error('请检查域名及端口。');
  }
  const kit = unzipSync(readFileSync(join(__dirname, 'toy.dat')));
  const js = strFromU8(kit['game.js']);
  const token = '__SUMMIT_WSS__';
  if (js.split(token).length !== 2) {
    throw Error('联机构建模板不匹配。请使用同一版本的完整联机包。');
  }
  const packed = toyFiles(strFromU8(kit['index.html']), js.replace(token, url.href));
  const dest = join(__dirname, 'toy-online.zip');
  writeFileSync(dest, zipSync(packed, { level: 6 }));
  console.log('联机地址', url.href);
  console.log('打包完成', dest);
  console.log('请在服务器设置 SUMMIT_TOY_ORIGIN 为获准的游戏页面来源，并在 Toy 容器里联调。');
}
try {
  pack(process.argv[2]);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
