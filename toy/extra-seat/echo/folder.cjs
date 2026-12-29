// A file: player with a small entry. No server, fetch(file:) or browser
// flags. This is an optional export; the web and single-file copies remain
// independent. Run with a fresh output directory.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { banks } = require("./bytes-check.cjs");
const { rebuild } = require("./standalone.cjs");

// Serialized into the directory's script. Each request owns its callback.
// A canceled payload arriving late cannot feed a later request for the
// same chapter, and requests never change the browser's global fetch.
function localReader(url, signal) {
  return new Promise((resolve, reject) => {
    if (!/^\.\/esa-assets\/[a-f0-9]{24}\.(?:mp3|bin)$/.test(url)) throw new Error("Unknown local media");
    const tag = document.createElement("script");
    const clean = () => {
      tag.onload = null;
      tag.onerror = null;
      delete tag.onEchoPart;
      signal?.removeEventListener("abort", abort);
      tag.remove();
    };
    function abort() {
      clean();
      reject(new window.DOMException("Canceled", "AbortError"));
    }
    if (signal?.aborted) { abort(); return; }
    signal?.addEventListener("abort", abort, { once: true });
    tag.onEchoPart = data => {
      clean();
      try {
        let bytes;
        if (Uint8Array.fromBase64) bytes = Uint8Array.fromBase64(data);
        else {
          const raw = window.atob(data);
          bytes = new Uint8Array(raw.length);
          for (let i = 0; i < bytes.length; i++) bytes[i] = raw.charCodeAt(i);
        }
        resolve(new window.Response(bytes));
      } catch (reason) { reject(reason); }
    };
    // An empty script is a successful load with no payload.
    const fail = () => {
      clean();
      reject(new Error(`Unreadable local media: ${url}`));
    };
    tag.onerror = fail;
    tag.onload = fail;
    tag.src = `${url}.js`;
    document.head.append(tag);
  });
}

function openFolder() {
  function missing() {
    if (typeof window.render_game_to_text === "function") return;
    // The stylesheet itself can be missing when only play.html was copied.
    document.body.style.cssText = "margin:0;padding:6vw;box-sizing:border-box;min-height:100vh;background:#08161b;display:grid;place-items:center;overflow:auto";
    const note = document.createElement("p");
    note.setAttribute("role", "alert");
    note.style.cssText = "margin:0;max-width:30em;color:#d1dfda;font:16px/1.9 'Microsoft YaHei',sans-serif;letter-spacing:.04em;overflow-wrap:anywhere;user-select:text";
    const title = document.createElement("strong");
    title.style.cssText = "display:block;margin-bottom:.6em;color:#ffe1b6;font:22px/1.4 'Songti SC',SimSun,serif;letter-spacing:.08em";
    title.textContent = "游戏文件不完整";
    note.append(title, "请把压缩包全部解压，保留 play.html 旁的 esa-assets 文件夹，再重新打开。");
    document.body.replaceChildren(note);
  }
  if (!window.echoDirectoryReady || !document.getElementById("first-view").src ||
      window.getComputedStyle(document.getElementById("initial-line")).display !== "grid") {
    missing();
    return;
  }
  const app = document.createElement("script");
  app.onerror = missing;
  app.onload = () => window.setTimeout(missing, 1800);
  app.src = document.getElementById("echo-code").href;
  document.body.append(app);
}

function makeFolder(source, target) {
  const web = fs.realpathSync(source);
  const base = path.dirname(web);
  const dest = path.resolve(target);
  assert(!fs.existsSync(dest), "Choose a new directory. Existing copies are left intact.");
  const outside = dir => {
    const rel = path.relative(base, dir);
    assert(path.isAbsolute(rel) || rel === ".." || rel.startsWith(`..${path.sep}`), "Keep the website directory intact");
  };
  let parent = path.dirname(dest);
  while (!fs.existsSync(parent)) {
    const next = path.dirname(parent);
    assert(next !== parent, "Output volume unavailable");
    parent = next;
  }
  outside(path.resolve(fs.realpathSync(parent), path.relative(parent, dest)));

  // Reuse the verified web manifest and the byte-exact photo conversion.
  const html = fs.readFileSync(web, "utf8").replace(/\r\n?/g, "\n");
  const local = rebuild(web);
  const { scans: stills } = banks(local);
  const { scans, speech, score } = banks(html);
  const start = html.indexOf('<script data-echo-web="4">');
  const quick = html.match(/const quickView=(\{[^\n]*?\});const scans=/);
  assert(start > 0 && quick, "Expected an Echo v4 website");
  const roles = ["first-view", "wedding", "shoe"];
  const photos = roles.map(id => {
    const pattern = new RegExp(`<img id="${id}"[^>]+src="(data:image/jpeg;base64,[^"]+)"`);
    const data = local.match(pattern)?.[1];
    assert(data, id);
    const prop = id === "first-view" ? "src" : "dataset.photo";
    return `document.getElementById("${id}").${prop}="${data}";`;
  });
  const textures = {};
  const parts = new Set();
  for (const [key, ref] of Object.entries(scans)) {
    if (Array.isArray(ref)) parts.add(ref[0]);
    else {
      textures[key] = stills[key];
      delete scans[key];
    }
  }
  for (const [src] of [...Object.values(speech), ...Object.values(score)]) parts.add(src);
  const catalog = [
    `const quickView=${quick[1]};const scans=${JSON.stringify(scans)};`,
    `const speechBank=${JSON.stringify(speech)};const scoreBank=${JSON.stringify(score)};`,
    `const readEchoPart=${localReader.toString()};`,
    ...photos,
  ].join("\n");
  const views = `if(typeof scans!=="undefined"){Object.assign(scans,${JSON.stringify(textures)});window.echoDirectoryReady=true;}`;
  const shell = html.slice(0, start).replace(/(<img\b[^>]*?)\s+(?:src|data-photo)="\.\/esa-assets\/[^"]+"/g, "$1");
  const entry = `${shell}<script src="./esa-assets/catalog.js"></script><script src="./esa-assets/views.js"></script><script data-echo-folder="4">(${openFolder.toString()})();</script></body></html>`;
  const links = [...shell.matchAll(/href="(\.\/esa-assets\/[a-f0-9]{24}\.(?:js|css))"/g)].map(m => m[1]);
  assert(links.length === 2 && Buffer.byteLength(entry) < 81920);
  const runtime = fs.readFileSync(path.join(base, links.find(key => key.endsWith(".js"))), "utf8");
  assert(runtime.includes("readEchoPart"), "Rebuild the website with directory support first");

  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const tmp = fs.mkdtempSync(`${dest}.building-`);
  const folder = path.join(tmp, "esa-assets");
  fs.mkdirSync(folder);
  for (const key of links) fs.copyFileSync(path.join(base, key), path.join(tmp, key));
  const write = (file, content) => fs.writeFileSync(path.join(tmp, file), content.replace(/\r\n?/g, "\n"), { flag: "wx" });
  write("esa-assets/catalog.js", catalog);
  write("esa-assets/views.js", views);
  for (const key of parts) {
    assert.match(key, /^\.\/esa-assets\/[a-f0-9]{24}\.(?:mp3|bin)$/);
    const bytes = fs.readFileSync(path.join(base, key));
    write(`${key}.js`, `document.currentScript?.onEchoPart?.("${bytes.toString("base64")}");`);
  }
  write("play.html", entry);
  const assets = fs.readdirSync(folder);
  const bytes = Buffer.byteLength(entry);
  const size = assets.reduce((sum, key) => sum + fs.statSync(path.join(folder, key)).size, bytes);
  fs.renameSync(tmp, dest);
  return { entry: bytes, size, assets: assets.length, deferred: parts.size };
}

if (require.main === module) {
  const [, , source = "public/games/extra-seat-echo/play.html", target = "output/extra-seat/echo-folder"] = process.argv;
  console.log(JSON.stringify(makeFolder(source, target)));
}
module.exports = { makeFolder, localReader };
