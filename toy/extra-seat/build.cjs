const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const base = "toy/extra-seat/";
const out = "output/extra-seat/";
fs.mkdirSync(out, { recursive: true });
const code = execFileSync(
  process.argv[2] || "esbuild",
  [base + "game.ts", "--bundle", "--minify", "--legal-comments=inline"],
  { maxBuffer: 4000000 },
);
const assets = [
  "02-tatakan/tatakan-otter",
  "04-devil-biscuit/devil-biscuit",
].map(
  (name) =>
    "data:model/gltf-binary;base64," +
    fs
      .readFileSync("output/tripo-characters/" + name + "-textured.glb")
      .toString("base64"),
);
const voices = Object.fromEntries(
  fs
    .readdirSync(base + "voice")
    .map((file) => [
      file.slice(0, -4),
      "data:audio/mpeg;base64," +
        fs.readFileSync(base + "voice/" + file).toString("base64"),
    ]),
);
const scans = Object.fromEntries(
  fs
    .readdirSync(base + "maps")
    .map((file) => [
      file,
      "data:image/jpeg;base64," +
        fs.readFileSync(base + "maps/" + file).toString("base64"),
    ]),
);
fs.writeFileSync(
  out + "play.html",
  fs.readFileSync(base + "index.html", "utf8").split("</body>")[0] +
    "<script>const models=" +
    JSON.stringify(assets) +
    ",voices=" +
    JSON.stringify(voices) +
    ",scans=" +
    JSON.stringify(scans) +
    ";" +
    code +
    "</script></body></html>",
);
