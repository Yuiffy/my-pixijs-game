// Invitation-only two-player relay. Serve only the game build from this process.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { randomInt } = require("node:crypto");
// A distributed LAN build includes ws beside this file. In the source tree
// it comes from Next's bundled dependency.
const { WebSocketServer } = fs.existsSync(path.join(__dirname, "ws/index.js"))
  ? module.require("./ws/index.js")
  : require("next/dist/compiled/ws");

const dir = fs.existsSync(path.join(__dirname, "box/game.js"))
  ? path.join(__dirname, "box")
  : path.resolve(__dirname, "../../output/suirun/online/box");
// Build a fixed manifest at startup. Paths from requests never reach the FS.
const types = {
  ".html": "text/html;charset=utf-8",
  ".js": "text/javascript;charset=utf-8",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
  ".wav": "audio/wav",
};
const assets = new Map();
function include(file) {
  let bytes = fs.readFileSync(path.join(dir, file));
  if (file === "index.html") {
    // Older builds use this marker to expose the online menu.
    bytes = Buffer.from(
      bytes
        .toString()
        .replace(
          /<script\s+id="bridge"[^>]*><\/script>/,
          '<meta name="suirun-rooms" content="yes">',
        ),
    );
  }
  assets.set(`/${file}`, { bytes, type: types[path.extname(file)] });
}
for (const file of fs.readdirSync(dir, { withFileTypes: true })) {
  if (
    file.isFile() &&
    /^(?:index\.html|game\.js|(?:sui|sky|props|worlds|guards|items|caves|blaze)\.png)$/.test(
      file.name,
    )
  ) {
    include(file.name);
  }
  if (file.isDirectory() && file.name === "assets") {
    for (const item of fs.readdirSync(path.join(dir, file.name), {
      withFileTypes: true,
    })) {
      if (
        item.isFile() &&
        /^[a-zA-Z0-9][a-zA-Z0-9_.-]*\.(?:webp|mp3|ogg|m4a|wav)$/.test(item.name)
      ) include(`assets/${item.name}`);
    }
  }
}
if (!assets.has("/index.html") || !assets.has("/game.js")) throw Error(`Missing game build in ${dir}`);
const server = http.createServer((req, res) => {
  const name = req.url.split("?", 1)[0];
  const asset = assets.get(name === "/" ? "/index.html" : name);
  if (!["GET", "HEAD"].includes(req.method) || !asset) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Type": asset.type,
    "Content-Length": asset.bytes.length,
  });
  res.end(req.method === "HEAD" ? undefined : asset.bytes);
});
const capacity = 64 * 1024;
const ws = new WebSocketServer({
  noServer: true,
  maxPayload: capacity,
  perMessageDeflate: false,
});
const rooms = new Map();
const requests = new Map();
let attempts = 0;
server.on("upgrade", (req, socket, head) => {
  const { host, origin } = req.headers;
  const id = req.url.match(/^\/rooms\/(new|\d{6})$/)?.[1];
  const ip = socket.remoteAddress;
  const n = (requests.get(ip) || 0) + 1;
  requests.set(ip, n);
  if (
    !id ||
    ![`https://${host}`, `http://${host}`].includes(origin) ||
    n > 40 ||
    ++attempts > 600 ||
    (rooms.size >= 100 && id === "new")
  ) {
    socket.destroy();
    return;
  }
  ws.handleUpgrade(req, socket, head, (client) => {
    ws.emit("connection", client, id);
  });
});
const send = (c, data) => {
  if (c?.readyState === 1 && c.bufferedAmount < capacity * 2) c.send(data);
};
// A slow guest only needs the most recent snapshot. Keep the legacy numeric
// array transport separate so an older player never joins an incompatible map.
function snapshot(room, data) {
  room.pending = data;
  if (room.timer) return;
  function flush() {
    room.timer = undefined;
    if (!room.guest || !room.pending) return;
    send(room.guest, room.pending);
    room.pending = "";
    room.next = performance.now() + 1000 / 24;
  }
  const wait = room.next - performance.now();
  if (wait > 0) room.timer = setTimeout(flush, Math.ceil(wait));
  else flush();
}
ws.on("connection", (client, id) => {
  client.on("error", () => client.terminate());
  let code = id;
  const host = id === "new";
  const modern = client.protocol === "suirun-v4";
  if (host) {
    do {
      code = String(randomInt(100000, 1000000));
    } while (rooms.has(code));
    rooms.set(code, { host: client, next: 0 });
    send(client, `room:${code}`);
  }
  const room = rooms.get(code);
  if (!room || room.guest || room.host.protocol !== client.protocol) {
    client.close(1008);
    return;
  }
  if (!host) {
    room.guest = client;
    send(room.host, "ready");
    send(client, "ready");
  }
  let count = 0;
  let last = Date.now();
  client.alive = true;
  client.on("pong", () => {
    client.alive = true;
  });
  client.on("message", (buf, binary) => {
    if (Date.now() - last >= 1000) {
      last = Date.now();
      count = 0;
    }
    if (binary || ++count > 110 || (!host && buf.length > 2)) {
      client.close(1008);
      return;
    }
    const s = buf.toString();
    if (!host) {
      if (/^(?:\d|1[0-5])$/.test(s)) send(room.host, s);
      return;
    }
    if (!room.guest) return;
    if (!modern && /^\[[\d,.[\]\-]+\]$/.test(s)) {
      send(room.guest, s);
    } else if (s.startsWith("{") && s.endsWith("}")) {
      try {
        JSON.parse(s);
      } catch {
        return;
      }
      snapshot(room, s);
    }
  });
  client.on("close", () => {
    clearTimeout(room.timer);
    room.timer = undefined;
    room.pending = "";
    if (host) {
      rooms.delete(code);
      room.guest?.close();
    } else if (room.guest === client) {
      delete room.guest;
      send(room.host, "left");
    }
  });
});
setInterval(() => {
  for (const c of ws.clients) {
    if (c.alive === false) c.terminate();
    else {
      c.alive = false;
      c.ping();
    }
  }
}, 15000).unref();
setInterval(() => {
  requests.clear();
  attempts = 0;
}, 60000).unref();
const lan = process.argv.includes("--lan");
const port = Number(process.env.PORT || 4186);
server.listen(port, lan ? "0.0.0.0" : "127.0.0.1", () => {
  console.log(`岁己大冒险    http://127.0.0.1:${server.address().port}/`);
  if (lan) {
    for (const net of Object.values(os.networkInterfaces()).flat()) {
      if (net.family === "IPv4" && !net.internal) {
        console.log(`局域网   http://${net.address}:${server.address().port}/`);
      }
    }
  }
  console.log("Ctrl+C 停止房间服务");
});
