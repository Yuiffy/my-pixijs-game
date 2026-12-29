const fs = require("node:fs");
const { deflateSync, crc32 } = require("node:zlib");
const { createRequire } = require("node:module");
const { execFileSync } = require("node:child_process");

const path = require("node:path");
const { sameFolder, checkEntry, writeAtomic } = require("../../../scripts/lib/echo-output.cjs");

const base = "toy/extra-seat/echo/";
const site = "public/games/extra-seat-echo";
const siteOnly = process.env.ECHO_OUT && sameFolder(process.env.ECHO_OUT, site);
const out = `${process.env.ECHO_OUT || "output/extra-seat/echo"}/`;
const web = siteOnly || process.argv.includes("--site") ? site : process.env.ECHO_WEB_OUT;
const entry = `${base}main.ts`;

// Small UI ramps are stretched by the compositor. Baking these also
// avoids recompiling large gradient and blur effects over live WebGL.
const clamp = (v) => Math.max(0, Math.min(v, 1));
function shadePixel(name, x, y) {
  const distance = Math.hypot(x - 0.5, y - 0.47);
  if (name === "scan") return [1, 7, 9, y >= 0.75 ? 16 : 0];
  if (name === "lid") return [4, 7, 9, 255];
  if (name === "eye") {
    const r = Math.hypot((x - 0.5) / 1.2, (y - 0.5) * 2.2);
    return [4, 7, 9, Math.round(255 * clamp((r - 0.7) / 0.39))];
  }
  if (name === "return") {
    const wash = clamp((0.63 - y) / 0.31);
    return [5, 19, 20, Math.round(wash * (201 - 46 * y))];
  }
  if (name === "wash") {
    const t = clamp(Math.hypot(x - 0.52, y - 0.39) / 0.996);
    return [244 - t * 135, 216 - t * 153, 170 - t * 134, 255];
  }
  if (name === "voice") {
    // Text on the stair gate and bright windows can run behind either
    // end of a subtitle. Extend the soft shadow under the speaker too.
    const edge = clamp(Math.min(x, 1 - x) / 0.125);
    const height = clamp(Math.min(y, 1 - y) / 0.34);
    const shade = edge * (2 - edge) * height * (2 - height);
    return [11, 14, 14, Math.round(137 * shade)];
  }
  if (name === "pause") {
    const wall = 0.71 + 0.21 * clamp(1 - x / 0.3) - 0.71 * clamp((x - 0.3) / 0.48);
    const foot = 0.525 * clamp((y - 0.74) / 0.26);
    return [5, 20, 23, Math.round(255 * (1 - (1 - wall) * (1 - foot)))];
  }
  if (name === "veil") {
    const t = clamp((distance - 0.23) / 0.48);
    const alpha = t < 0.55 ? t * 87 : 48 + (t - 0.55) * 240;
    return [2, 9, 13, Math.round(alpha)];
  }
  if (name === "pulse") {
    const edge = Math.min(x * 1.68, (1 - x) * 1.68, y, 1 - y);
    return [123, 12, 4, Math.round(180 * clamp(1 - edge / 0.165) ** 2)];
  }
  if (name === "platform") {
    const t = clamp(1 - distance / 0.65);
    return [3 + 20 * t * t, 7 + t * 29, 7 + 31 * t, 255];
  }
  const rim = clamp((distance - 0.24) * 2.3);
  const edge = 0.32 * rim + 0.44 * clamp((y - 0.72) / 0.28);
  const shade = 0.71 + 0.21 * clamp(1 - x / 0.3) - 0.71 * clamp((x - 0.3) / 0.48);
  return [4, 17, 20, Math.round(255 * (1 - (1 - edge) * (1 - shade)))];
}
function bakeShade(name) {
  const width = name === "scan" ? 4 : 144;
  const height = name === "scan" ? 4 : name === "eye" ? 240 : 88;
  const stride = width * 4 + 1;
  const rgba = Buffer.alloc(stride * height);
  for (let j = 0; j < height; j++) {
    const y = (j + 0.5) / height;
    for (let i = 0; i < width; i++) {
      const x = (i + 0.5) / width;
      rgba.set(shadePixel(name, x, y), j * stride + i * 4 + 1);
    }
  }
  const uint = (n) => {
    const bytes = Buffer.alloc(4);
    bytes.writeUInt32BE(n);
    return bytes;
  };
  const chunk = (label, data) => {
    const payload = Buffer.concat([Buffer.from(label), data]);
    return Buffer.concat([uint(data.length), payload, uint(crc32(payload))]);
  };
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", Buffer.concat([uint(width), uint(height), Buffer.from([8, 6, 0, 0, 0])])),
    chunk("IDAT", deflateSync(rgba, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString("base64")}`;
}

function bundle() {
  if (process.argv[2] && process.argv[2] !== "--site") return execFileSync(process.argv[2], [entry, "--bundle", "--legal-comments=inline", "--minify"], {
      maxBuffer: 5000000,
    });
  const load = createRequire(path.resolve("tmp/seat/package.json"));
  const esbuild = load("esbuild");
  return esbuild.buildSync({
    entryPoints: [entry],
    bundle: true,
    legalComments: "inline",
    minify: true,
    write: false,
  }).outputFiles[0].text;
}
const preview = process.env.ECHO_PREVIEW === "1";
if (!siteOnly && web && sameFolder(web, out)) throw new Error("ECHO_WEB_OUT needs its own directory");
if (preview && web && sameFolder(web, site)) throw new Error("Preview shortcuts cannot be published");
if (!siteOnly) checkEntry(path.join(out, "play.html"), "offline", preview);
if (web) checkEntry(path.join(web, "play.html"), "web", preview);
const code = bundle();
const scans = Object.fromEntries(
  fs
    .readdirSync(`${base}../maps`)
    .map((file) => [
      file,
      `data:image/jpeg;base64,${fs.readFileSync(`${base}../maps/${file}`).toString("base64")}`,
    ]),
);
for (const file of fs.readdirSync(`${base}panoramas`).filter((name) => name.endsWith(".webp"))) {
  scans[file] = `data:image/webp;base64,${fs.readFileSync(`${base}panoramas/${file}`).toString("base64")}`;
}
for (const file of fs.readdirSync(`${base}panoramas/chapters`).filter((name) => name.endsWith(".jpg"))) {
  const picture = `chapters/${file}`;
  scans[picture] =
    `data:image/jpeg;base64,${fs.readFileSync(`${base}panoramas/${picture}`).toString("base64")}`;
}
const speechBank = Object.fromEntries(
  fs
    .readdirSync(`${base}dialogue`)
    .filter((f) => f.endsWith(".mp3"))
    .map((file) => [
      path.basename(file, ".mp3"),
      fs.readFileSync(`${base}dialogue/${file}`).toString("base64"),
    ]),
);
const scoreBank = Object.fromEntries(
  fs
    .readdirSync(`${base}music`)
    .filter((f) => f.endsWith(".mp3"))
    .map((file) => [
      path.basename(file, ".mp3"),
      fs.readFileSync(`${base}music/${file}`).toString("base64"),
    ]),
);
fs.mkdirSync(out, { recursive: true });
const portable = `${fs
    .readFileSync(`${base}index.html`, "utf8")
    // Keep the standalone file identical after a Windows checkout.
    .replace(/\r\n?/g, "\n")
    .split("</body>")[0]
    .replace(/(title|pause|veil|pulse|platform|scan|voice|eye|lid|return|wash)-shade\.png/g, (_, name) => bakeShade(name))
    .replace("<body>", preview ? '<body data-preview="rain">' : "<body>")
    .replace(
      "panoramas/family-future.jpg",
      `data:image/jpeg;base64,${fs.readFileSync(`${base}panoramas/family-future.jpg`).toString("base64")}`,
    )
    .replace(
      "panoramas/our-photo.jpg",
      `data:image/jpeg;base64,${fs.readFileSync(`${base}panoramas/our-photo.jpg`).toString("base64")}`,
    )
    .replace(
      "panoramas/rental.jpg",
      `data:image/jpeg;base64,${fs.readFileSync(`${base}panoramas/rental.jpg`).toString("base64")}`,
    )}<script data-echo="4">const scans=${JSON.stringify(scans)};const speechBank=${JSON.stringify(
    speechBank,
  )};const scoreBank=${JSON.stringify(scoreBank)};${code}</script></body></html>`;
if (!siteOnly) writeAtomic(path.join(out, "play.html"), portable);
if (web) {
  // Use the site exporter rather than a second development-only format.
  // eslint-disable-next-line import/extensions
  import("../../../scripts/lib/esa-assets.mjs").then(({ echoPreview }) => echoPreview(web, portable));
}
