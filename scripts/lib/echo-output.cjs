// Shared by the site exporter and the two offline writers. The web entry,
// chapter preview and self-contained download all use the name play.html.
const fs = require('node:fs');
const path = require('node:path');

function destination(dir) {
  const abs = path.resolve(dir);
  let parent = abs;
  while (!fs.existsSync(parent)) {
    const next = path.dirname(parent);
    if (parent === next) throw new Error('Unavailable Echo output volume');
    parent = next;
  }
  return path.join(fs.realpathSync.native(parent), path.relative(parent, abs));
}

function sameFolder(a, b) {
  return path.relative(destination(a), destination(b)) === '';
}

function checkEntry(file, kind, preview, converting) {
  const info = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!info) return '';
  const unsafe = () => new Error(`Choose a separate directory for Echo ${kind}: ${file}`);
  if (!info.isFile()) throw unsafe();
  const old = fs.readFileSync(file, 'utf8');
  if (old.includes('data-preview="rain"') !== preview) throw unsafe();
  if (!old.includes(';const speechBank=') || !old.includes(';const scoreBank=')) throw unsafe();
  const legacy = /<title>添双筷子\s*·\s*又一年<\/title>/.test(old) && old.includes('<script>const scans=');
  if (kind === 'web') {
    // ESA converts its own exported standalone in place. Allow an upgrade
    // from the pre-versioned site, but leave a separate offline build alone.
    const split = old.includes('id="echo-code"') && old.includes('>const quickView=');
    if (!legacy && !split && old !== converting) throw unsafe();
  } else if (!(legacy && !old.includes('./esa-assets/')) && !/<script data-echo="[1-4]">const scans=/.test(old)) {
    throw unsafe();
  }
  return old;
}

function writeAtomic(file, data, verify) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, data, { flag: 'wx' });
  try {
    if (verify) verify(tmp);
    fs.renameSync(tmp, file);
  } finally {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
  }
}

module.exports = { sameFolder, checkEntry, writeAtomic };
