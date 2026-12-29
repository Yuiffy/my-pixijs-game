/* eslint-disable no-await-in-loop -- membership and actions are ordered */
// Private loopback TLS terminator for testing the contents of the real export.
// All TLS material is created for this run. No certificate goes into the game.
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createServer } = require('node:https');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const WebSocket = require('ws');
const { unzipSync } = require('fflate');

const exec = (app, args) => execFileSync(app, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' });
function testTLS(dir) {
  let ssl = process.env.OPENSSL;
  if (!ssl && process.platform === 'win32') {
    const fromGit = path.resolve(exec('git', ['--exec-path']).trim(), '../../bin/openssl.exe');
    if (fs.existsSync(fromGit)) {
      ssl = fromGit;
    }
  }
  const key = path.join(dir, 'loopback.key');
  const cfg = path.join(dir, 'openssl.cnf');
  fs.writeFileSync(cfg, '[req]\ndistinguished_name=dn\n[dn]\n');
  try {
    const cert = exec(ssl || 'openssl', [
      'req',
      '-x509',
      '-newkey',
      'rsa:2048',
      '-nodes',
      '-days',
      '1',
      '-config',
      cfg,
      '-subj',
      '/CN=127.0.0.1',
      '-addext',
      'subjectAltName=IP:127.0.0.1',
      '-keyout',
      key,
    ]);
    return { cert, key: fs.readFileSync(key) };
  } finally {
    if (fs.existsSync(key)) {
      fs.unlinkSync(key);
    }
    fs.unlinkSync(cfg);
  }
}

async function serveClient(directory) {
  // Use real HTTPS for the embedding site too. An intercepted Playwright URL
  // has no IP address space in Chrome and would misrepresent a loopback test.
  const service = createServer(testTLS(directory), (req, res) => {
    const html = req.url === '/';
    if (!html && !/^\/game\.[0-9a-f]{16}\.js$/.test(req.url)) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'Content-Type': html ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' });
    res.end(fs.readFileSync(path.join(directory, html ? 'index.html' : req.url.slice(1))));
  });
  service.listen(0, '127.0.0.1');
  await once(service, 'listening');
  process.env.SUMMIT_TOY_ORIGIN = `https://127.0.0.1:${service.address().port}`;
  return service;
}
async function proxy(directory, upstream) {
  const tls = createServer(testTLS(directory));
  tls.on('upgrade', (req, sock, head) => upstream.emit('upgrade', req, sock, head));
  tls.listen(0, '127.0.0.1');
  await once(tls, 'listening');
  try {
    const addr = `127.0.0.1:${tls.address().port}`;
    const launcher = path.join(directory, 'pack-toy.cjs');
    assert.throws(() => exec(process.execPath, [launcher, 'http://not-a-host.invalid/path']));
    console.log(exec(process.execPath, [launcher, addr]));
    const packed = unzipSync(fs.readFileSync(path.join(directory, 'toy-online.zip')));
    const js = Object.keys(packed).find((s) => /^game\.[0-9a-f]{16}\.js$/.test(s));
    assert(js);
    assert.deepEqual(Object.keys(packed).sort(), [js, 'index.html']);
    assert(Buffer.from(packed['index.html']).toString().includes(js));
    const script = Buffer.from(packed[js]).toString();
    assert(script.includes(`wss://${addr}/ridge/toy`) && !script.includes('__SUMMIT_WSS__'));
    assert(!script.includes('邀请链接已复制') && !script.includes('id="nick"'));
    for (const file of Object.keys(packed)) {
      fs.writeFileSync(path.join(directory, file), packed[file]);
    }
  } catch (e) {
    tls.close();
    throw e;
  }
  return tls;
}
async function admission(url, code, game) {
  const { origin } = new URL(url);
  const addr = `${origin.replace(/^http:/, 'ws:')}/ridge`;
  const invalid = new WebSocket(`${addr}/toy`, { origin });
  await once(invalid, 'error');
  const join = { op: 'join', code, v: game.version, name: '自选名字', color: 0, hat: 0 };
  const web = new WebSocket(addr, { origin });
  await once(web, 'open');
  web.send(JSON.stringify(join));
  assert.equal(JSON.parse((await once(web, 'message'))[0]).op, 'lost');
  web.close();
  const toy = new WebSocket(`${addr}/toy`, { origin: process.env.SUMMIT_TOY_ORIGIN });
  try {
    await once(toy, 'open');
    const response = (predicate) => new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(Error('Toy response missing')), 3500);
        function read(data) {
          const msg = JSON.parse(data);
          if (!predicate(msg)) {
            return;
          }
          toy.off('message', read);
          clearTimeout(timeout);
          resolve(msg);
        }
        toy.on('message', read);
      });
    toy.send(JSON.stringify(join));
    const welcome = await response((m) => m.op === 'welcome');
    const names = welcome.state.crowd.map((p) => p.name);
    assert.equal(names.length, 3);
    assert.equal(new Set(names).size, names.length);
    assert(names.every((n) => game.callSigns.includes(n)));
    assert.deepEqual(welcome.lan, []);
    for (const action of ['chat', 'horn']) {
      toy.send(JSON.stringify({ op: 'act', action, text: '自选消息' }));
      const out = await response((m) => m.op === 'note' && m.notice.kind === 'fail');
      assert.match(out.notice.text, /短句/);
    }
    toy.send(JSON.stringify({ op: 'act', action: 'exit' }));
  } finally {
    toy.close();
  }
}
module.exports = { testTLS, proxy, serveClient, admission };
