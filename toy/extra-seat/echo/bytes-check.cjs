// Check a paired release without a browser. Hash and slice the actual
// artifacts so an omitted cue, stale cache key or swapped MP3 fails here.
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const { createHash } = require("node:crypto");
const assert = require("node:assert/strict");

const bytes = x => Buffer.byteLength(x);
const digest = data => createHash("sha256").update(data).digest("hex");
function banks(html) {
  const start = html.indexOf("const scans=");
  const begin = html.indexOf("=", start) + 1;
  const middle = html.indexOf(";const speechBank=", begin);
  const music = html.indexOf(";const scoreBank=", middle + 1);
  const end = html.indexOf(";", music + 1);
  const scans = JSON.parse(html.slice(begin, middle));
  const speech = JSON.parse(html.slice(html.indexOf("=", middle) + 1, music));
  const score = JSON.parse(html.slice(html.indexOf("=", music) + 1, end));
  return { scans, speech, score, entry: end + 1 };
}

function compare(standalone, web) {
  const local = fs.readFileSync(standalone, "utf8");
  const html = fs.readFileSync(web, "utf8");
  assert(!local.includes("<script src="));
  assert(bytes(html) < 80 * 1024);
  const output = path.dirname(web);
  const orig = banks(local);
  const online = banks(html);
  const assets = new Map();
  const stats = { voices: 0, soundtrack: 0, scans: 0, photos: 0 };
  const read = url => {
    assert.match(url, /^\.\/esa-assets\/[0-9a-f]{24}\.[a-z0-9]+$/);
    if (!assets.has(url)) {
      const buffer = fs.readFileSync(path.join(output, url));
      assert(buffer.length > 0 && buffer.length < 4 * 1024 ** 2, url);
      assert.equal(digest(buffer).slice(0, 24), path.basename(url, path.extname(url)));
      assets.set(url, buffer);
    }
    return assets.get(url);
  };
  const segments = new Map();
  for (const type of ["scans", "speech", "score"]) {
    assert.deepEqual(Object.keys(orig[type]).sort(), Object.keys(online[type]).sort());
    for (const [key, data] of Object.entries(orig[type])) {
      const clip = online[type][key];
      if (type === "scans") {
        const binary = Array.isArray(clip) ? read(clip[0]).subarray(clip[1], clip[1] + clip[2]) : read(clip);
        if (Array.isArray(clip)) {
          assert.equal(read(clip[0]).length, clip[3]);
          if (clip[4]) assert.equal(digest(binary).slice(0, 24), clip[4]);
        }
        assert.equal(binary.toString("base64") === data.split(",")[1], true, key);
        stats.scans++;
      } else {
        const [url, start, length, total] = clip;
        const binary = read(url);
        assert.equal(total, binary.length);
        assert(length > 0 && start >= 0 && length + start <= total);
        assert.equal(binary.subarray(start, start + length).toString("base64") === data, true, key);
        if (!segments.has(url)) segments.set(url, []);
        segments.get(url).push({ start, length });
        if (type === "speech") {
          assert.equal(path.extname(url), ".bin");
          assert(total <= 768 * 1024);
          stats.voices++;
        } else {
          assert.equal(path.extname(url), ".mp3");
          stats.soundtrack++;
        }
      }
    }
  }
  for (const [url, clips] of segments) {
    let start = 0;
    for (const clip of clips.sort((a, b) => a.start - b.start)) {
      assert.equal(clip.start, start);
      start += clip.length;
    }
    assert.equal(start, read(url).length);
  }
  for (const id of ["first-view", "wedding", "shoe"]) {
    const expr = new RegExp(`<img id="${id}"[^>]+(?:src|data-photo)="([^"]+)"`);
    const raw = expr.exec(local)[1].split(",")[1];
    assert.equal(read(expr.exec(html)[1]).toString("base64") === raw, true, id);
    stats.photos++;
  }
  const styles = read(html.match(/id="echo-skin" href="([^"]+)"/)[1]);
  const css = /<style>([\s\S]+?)<\/style>/.exec(local)[1];
  assert.equal(styles.toString("utf8") === css.replace(/\r\n?/g, "\n"), true);
  const app = read(html.match(/id="echo-code" href="([^"]+)"/)[1]);
  assert.equal(
    app.toString("utf8") === local.slice(orig.entry, local.lastIndexOf("</script>")).replace(/\r\n?/g, "\n"),
    true,
  );
  const list = [...assets.keys()];
  assert.deepEqual(list.map(url => path.basename(url)).sort(), fs.readdirSync(path.join(output, "esa-assets")).sort());
  const shipped = [...assets.values()].reduce((sum, b) => sum + b.length, bytes(html));
  const result = {
    ...stats,
    packs: new Set(Object.values(online.speech).map(clip => clip[0])).size,
    files: assets.size + 1,
    offline: bytes(local),
    html: bytes(html),
    css: styles.length,
    code: app.length,
    gzipCode: zlib.gzipSync(app, { level: 6 }).length,
    shipped,
    biggestPart: Math.max(...[...assets.values()].map(b => b.length)),
    entryHash: digest(html),
  };
  assert(shipped < bytes(local));
  return result;
}

if (require.main === module) {
  const [local, web] = process.argv.slice(2);
  console.log(JSON.stringify(compare(local, web), null, 2));
}
module.exports = { banks, compare };
