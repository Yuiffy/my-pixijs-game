// Run node toy/oshi/pack.cjs --models first for the original cast, then
// node toy/oshi/headshots.cjs. Uses installed Chrome and the local game tools.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const { quiet } = require('./verify.cjs');

const dep = createRequire(path.resolve('tmp/oshi/package.json'));
const { chromium } = dep('playwright-core');
const sharp = dep('sharp');
const esbuild = dep('esbuild');
const outfits = ['rose', 'pony', 'jirai', 'blue', 'cat'];
const inputs = {
  ...Object.fromEntries(outfits.map((id) => ['sui-' + id, 'toy/oshi/models/sui-' + id + '.glb'])),

  mofu: 'toy/oshi/models/mofu.glb',
  nagisa: 'toy/oshi/models/nagisa.glb',
  ...Object.fromEntries(['shiori', 'nana', 'mizuki', 'otter'].map((id) => [id, `tmp/oshi/${id}.glb`])),
  ...Object.fromEntries(
    fs
      .readdirSync('toy/oshi/models/crew')
      .filter((f) => f.endsWith('.glb'))
      .sort()
      .map((f) => [f.slice(0, -4), `toy/oshi/models/crew/${f}`]),
  ),
};
const output = 'toy/oshi/heads';
// Per-model square width, horizontal centering, clear space above the highest ornament, neck pitch.
const frames = {
  'sui-rose': [0.267, 0, 0.026, -0.02],
  'sui-pony': [0.29, 0, 0.035, -0.035],
  'sui-jirai': [0.304, 0, 0.035, -0.035],
  'sui-cat': [0.29, 0, 0.03, -0.025],
  'sui-blue': [0.298, 0, 0.04, -0.025],
  shiori: [0.288, 0, 0.044, -0.015],
  nana: [0.26, -0.002, 0.047, -0.015],
  mofu: [0.303, 0.002, 0.045, -0.034],
  nagisa: [0.264, 0, 0.046, -0.035],
  mizuki: [0.356, 0, 0.031, -0.06],
  otter: [0.458, 0, 0.052, 0],
  azi: [0.297, 0, 0.046, -0.06],
  chu2u: [0.313, 0, 0.043, -0.056],
  harei: [0.291, -0.004, 0.046, -0.055],
  hazel: [0.264, 0, 0.046, -0.062],
  izayoi: [0.306, -0.032, 0.044, -0.036],
  joi: [0.285, 0, 0.045, -0.02],
  kloa: [0.327, 0, 0.029, -0.1],
  liko: [0.295, 0, 0.042, -0.03],
  manqu: [0.946, 0, 0.047, 0],
  michiya: [0.259, 0, 0.048, -0.069],
  mitsuri: [0.31, 0, 0.045, -0.02],
  nailv: [0.276, 0.002, 0.039, -0.09],
  nightin: [0.269, -0.002, 0.044, -0.025],
  rhea: [0.332, -0.002, 0.035, -0.097],
  seki: [0.299, 0, 0.045, -0.027],
  sumi: [0.296, 0, 0.044, -0.035],
  sumire: [0.253, 0, 0.046, -0.038],
  viridis: [0.316, 0, 0.045, -0.046],
  xingsha: [0.328, 0, 0.046, -0.048],
  yua: [0.275, 0, 0.044, -0.022],
};
// Bundled for an isolated, muted Chrome page. The canvas stays transparent.
function studio(T, GLTFLoader, MeshoptDecoder) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const scene = new T.Scene();
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0, 0);
  document.body.append(renderer.domElement);
  scene.add(new T.HemisphereLight('#f1eeff', '#bbc5ed', 1.17));
  function light(color, power, x, y, z) {
    const lamp = new T.DirectionalLight(color, power);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }
  light('#fff0de', 1.93, -1.4, 1.4, 2.0);
  light('#d9ebff', 0.345, 1, 0.2, 1.7);
  light('#97d8ff', 2.75, 2, 1.2, -1.6);
  light('#ffc3b1', 1.45, -1.9, 1.2, -1.8);
  let current;
  window.drawHead = async (source, [span, center, padding, pitch]) => {
    if (current) {
      scene.remove(current);
      current.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.dispose();
        o.skeleton?.dispose();
        for (const tex of new Set(Object.values(o.material).filter((v) => v?.isTexture))) tex.dispose();
        o.material.dispose();
      });
    }
    const raw = Uint8Array.from(atob(source), (c) => c.charCodeAt(0));
    const model = (await loader.parseAsync(raw.buffer, '')).scene;
    current = model;
    const bone = (key) => model.getObjectByName(`mixamorig${key}`);

    // Turn the shoulders a little and bring the gaze back toward the camera.
    const yaw = bone('Head') ? -0.155 : 0;
    model.rotation.y = -Math.PI / 2 + yaw;
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.frustumCulled = false;
      const m = o.material;
      m.metalness = 0.022;
      m.roughness = 0.82;
      m.normalScale?.setScalar(0.55);
      m.emissiveMap = m.map;
      m.emissive.setRGB(0.073, 0.066, 0.073);
    });
    scene.add(model);
    model.updateMatrixWorld(true);

    const neck = bone('Neck');
    if (neck) {
      const basis = neck.parent.getWorldQuaternion(new T.Quaternion());
      const offset = new T.Quaternion().setFromEuler(new T.Euler(pitch, 0.133, 0, 'YXZ'));
      const local = basis.clone().invert().multiply(offset).multiply(basis);
      neck.quaternion.premultiply(local);
      model.updateMatrixWorld(true);
    }
    const box = new T.Box3().setFromObject(model, true);
    const top = box.max.y;
    const head = bone('Head')?.getWorldPosition(new T.Vector3());
    const x = (head?.x || 0) + center;
    const y = top - span * (0.5 - padding);
    const camera = new T.OrthographicCamera(-span / 2, span / 2, span / 2, -span / 2, 0.01, 10);
    camera.position.set(x, y, 2);
    renderer.render(scene, camera);
  };
}
async function main() {
  assert.deepEqual(Object.keys(inputs).sort(), Object.keys(frames).sort());
  const script = esbuild.buildSync({
    stdin: {
      contents: `
        import * as T from 'three';
        import { GLTFLoader } from 'three/addons';
        import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
        (${studio.toString()})(T, GLTFLoader, MeshoptDecoder);
      `,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    minify: true,
    format: 'iife',
  }).outputFiles[0].text;
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--mute-audio', '--disable-speech-api'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 768, height: 768 },
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 220));
    });
    await quiet(page);
    await page.route('**/*', (route) => route.abort());
    await page.goto('about:blank');
    await page.setContent('<body style="margin:0;background:transparent"></body>');
    await page.addScriptTag({ content: script });
    // Each screenshot must be taken before the same WebGL canvas is reused.
    const entries = Object.entries(inputs).filter(
      ([id]) => !process.argv.includes('--outfits') || id.startsWith('sui-'),
    );
    const completed = await entries.reduce(async (pending, [id, file]) => {
      const previous = await pending;
      const source = fs.readFileSync(file).toString('base64');
      await page.evaluate((args) => window.drawHead(...args), [source, frames[id]]);
      const png = await page.screenshot({ omitBackground: true });
      const reduced = sharp(png).resize(256, 256);
      const bytes = await reduced
        .webp({
          quality: 94,
          alphaQuality: 100,
          smartSubsample: true,
          effort: 5,
        })
        .toBuffer();
      const { data, info } = await sharp(bytes).raw().toBuffer({ resolveWithObject: true });
      assert.equal(info.width, 256, id);
      assert.equal(info.height, 256, id);
      assert.equal(info.channels, 4, id);
      let opaque = 0;
      let brightness = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (i < 4 * 256 * 4) assert.equal(data[i + 3], 0, id);
        if (data[i + 3] < 120) continue;
        opaque++;
        brightness += data[i] + data[i + 1] + data[i + 2];
      }
      assert(opaque > 12000 && opaque < 59000 && brightness / (3 * opaque) > 30, id);
      assert.deepEqual(errors, []);
      fs.writeFileSync(path.join(output, `${id}.webp`), bytes);
      return previous + bytes.byteLength;
    }, Promise.resolve(0));
    console.log(entries.length, 'portraits,', completed, 'bytes');
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
