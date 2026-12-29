// Optional resource preparation when game artwork is replaced. This never
// edits source textures. Keep very small mip levels for cold HTTP loads.
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const directory = path.join(__dirname, "panoramas");
const maps = path.resolve(__dirname, "../maps");
const thumbs = {};
function small(file, width) {
  const id = createHash("sha256").update(fs.readFileSync(file)).digest("hex").slice(0, 24);
  const thumb = execFileSync("ffmpeg", [
    "-nostdin",
    "-loglevel",
    "error",
    "-threads",
    "1",
    "-i",
    file,
    "-vf",
    `scale=${width}:-2:flags=area`,
    "-frames:v",
    "1",
    "-an",
    "-threads",
    "1",
    "-q:v",
    "6",
    "-f",
    "image2pipe",
    "-vcodec",
    "mjpeg",
    "pipe:1",
  ]);
  thumbs[id] = thumb.toString("base64");
}
for (const key of ["family-future.jpg", "our-photo.jpg", "studio-river.webp"]) small(path.join(directory, key), 210);
// Keep the three horizontal strips aligned in the carriage atlas.
small(path.join(directory, "first-light.webp"), 180);
small(path.join(directory, "rain-glass.webp"), 132);
small(path.join(directory, "coffee-arcade.webp"), 132);
for (const key of fs.readdirSync(maps).sort()) small(path.join(maps, key), 48);
fs.writeFileSync(path.join(directory, "quick-view.json"), JSON.stringify(thumbs, null, 2));
