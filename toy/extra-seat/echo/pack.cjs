const fs = require("node:fs");
const { createRequire } = require("node:module");
const { execFileSync } = require("node:child_process");

const base = "toy/extra-seat/echo/";
const out = `${process.env.ECHO_OUT || "output/extra-seat/echo"}/`;
const entry = `${base}main.ts`;
const path = require("node:path");

function bundle() {
  if (process.argv[2]) return execFileSync(process.argv[2], [entry, "--bundle", "--legal-comments=inline", "--minify"], {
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
const code = bundle();
const preview = process.env.ECHO_PREVIEW === "1";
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
fs.writeFileSync(
  `${out}play.html`,
  `${fs
    .readFileSync(`${base}index.html`, "utf8")
    .split("</body>")[0]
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
    )}<script>const scans=${JSON.stringify(scans)};const speechBank=${JSON.stringify(
    speechBank,
  )};const scoreBank=${JSON.stringify(scoreBank)};${code}</script></body></html>`,
);
