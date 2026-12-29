// Recover the self-contained edition from a checkout or an exported site.
// Requires only Node. No browser, network, compiler or graphics driver.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { checkEntry, writeAtomic } = require("../../../scripts/lib/echo-output.cjs");
const { banks, compare } = require("./bytes-check.cjs");

function rebuild(web) {
  const html = fs.readFileSync(web, "utf8").replace(/\r\n?/g, "\n");
  const header = /<script(?: data-echo-web="(\d+)")?>const quickView=/.exec(html);
  const start = header?.index ?? -1;
  const end = html.lastIndexOf("</script>");
  assert(start > 0 && end > start, "Expected the split Echo web entry");
  const { scans, speech, score } = banks(html);
  // Before the explicit web version only v4 packed material layers.
  // A v3 runtime still expects individual URLs for all the surfaces.
  const version = header[1] ?? (Object.values(scans).some(ref => Array.isArray(ref) && ref.length === 5) ? "4" : "3");
  assert(["3", "4"].includes(version), "Unsupported Echo web version");
  const files = new Map();
  function read(url) {
    const match = /^\.\/esa-assets\/([0-9a-f]{24})\.(js|css|webp|png|jpg|bin|mp3)$/.exec(url);
    assert(match, "Unexpected Echo URL");
    if (!files.has(url)) {
      const bytes = fs.readFileSync(path.join(path.dirname(web), url));
      const id = createHash("sha256").update(bytes).digest("hex").slice(0, 24);
      assert.equal(id, match[1], `Damaged asset ${url}`);
      files.set(url, bytes);
    }
    return files.get(url);
  }
  const segment = ([url, offset, length, size]) => {
    const data = read(url);
    assert.equal(size, data.length, url);
    assert(offset >= 0 && length > 0 && offset + length <= size);
    return data.subarray(offset, offset + length).toString("base64");
  };
  const image = ref => {
    const packed = Array.isArray(ref);
    const suffix = packed ? "jpg" : path.extname(ref).slice(1);
    const mime = suffix === "jpg" ? "jpeg" : suffix;
    const bytes = packed ? segment(ref) : read(ref).toString("base64");
    return `data:image/${mime};base64,${bytes}`;
  };
  const restore = (collection, keys, decode) => JSON.stringify(
    Object.fromEntries(keys.map(key => [key, decode(collection[key])])),
  );
  const css = /<link rel="stylesheet" id="echo-skin" href="([^"]+)"><link rel="preload" as="script" id="echo-code" href="([^"]+)">/.exec(html);
  assert(css, "Missing Echo links");
  const shell = html.slice(0, start)
    .replace(css[0], () => `<style>${read(css[1]).toString("utf8")}</style>`)
    .replace(/(<img\b[^>]*?)(?:src|data-photo)="(\.\/esa-assets\/[^"]+)"/g, (_, tag, src) => `${tag}src="${image(src)}"`);
  const data = [
    `const scans=${restore(scans, Object.keys(scans), image)};`,
    `const speechBank=${restore(speech, Object.keys(speech).sort(), segment)};`,
    `const scoreBank=${restore(score, Object.keys(score), segment)};`,
  ].join("");
  const script = read(css[2]).toString("utf8");
  return `${shell}<script data-echo="${version}">${data}${script}${html.slice(end)}`;
}

if (require.main === module) {
  const [, , web = "public/games/extra-seat-echo/play.html", target = "output/extra-seat/echo/play.html"] = process.argv;
  assert(path.relative(path.resolve(web), path.resolve(target)) !== "", "Keep the web entry intact");
  const result = rebuild(web);
  checkEntry(target, "offline", result.includes('data-preview="rain"'));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  writeAtomic(target, result, temp => compare(temp, web));
  console.log(`离线版已生成 ${path.resolve(target)}`);
}
module.exports = { rebuild };
