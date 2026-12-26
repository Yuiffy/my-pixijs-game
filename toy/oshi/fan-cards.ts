import * as T from 'three';
import { actor } from './entity';
import { asFan, type Fan, species } from './fans';
import { fanModel } from './fan-pose';
import { point } from './world';

const illustrations = new Map<string, ImageData>();
export const angle = { shark: 0.7, jelly: -0.23, bunny: 0.27, bonbon: -0.21, pup: 0.54, sleuth: 0.24 };

// Render the actual game mesh into the card. Reuse the game context and
// cache the thumbnail so returning from a drill is immediate.
function portrait(renderer: T.WebGLRenderer, kind: Fan, size: number) {
  const id = `${kind}/${size}`;
  const existing = illustrations.get(id);
  if (existing) return existing;
  const figure = fanModel(kind);
  const a = asFan(actor('imp', point(0, 0), 2), kind);
  const scene = new T.Scene();
  const key = new T.DirectionalLight(0xfff0dd, 2.55);
  key.position.set(-3, 5, 4);
  const back = new T.DirectionalLight(0xbaedff, 3.21);
  back.position.set(2.5, 4, -4);
  scene.add(key, back, new T.HemisphereLight(0xfffaff, 0xe8c7c2, 2.05), figure.mesh);
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  figure.pulse(a, 1.12);
  figure.mesh.rotation.y = angle[kind];
  const focus = kind === 'jelly' ? 0.71 : kind === 'bunny' ? 0.89 : 0.81;
  camera.position.set(0, focus + 0.78, 4.65);
  camera.lookAt(0, focus, 0);
  camera.zoom = { pup: 1.02, jelly: 1.12, bunny: 0.975, bonbon: 0.93, shark: 1.03, sleuth: 1.03 }[kind];
  camera.updateProjectionMatrix();
  const target = new T.WebGLRenderTarget(size, size, { samples: 2, colorSpace: T.SRGBColorSpace });
  const before = renderer.getRenderTarget();
  const alpha = renderer.getClearAlpha();
  const color = renderer.getClearColor(new T.Color());
  const raw = new Uint8Array(size * size * 4);
  try {
    renderer.setRenderTarget(target);
    renderer.setClearColor(0, 0);
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(target, 0, 0, size, size, raw);
  } finally {
    renderer.setRenderTarget(before);
    renderer.setClearColor(color, alpha);
    figure.mesh.skeleton.dispose();
    figure.material.dispose();
    target.dispose();
  }
  const image = new ImageData(size, size);
  for (let y = 0; y < size; y++) image.data.set(raw.subarray(y * size * 4, (y + 1) * size * 4), (size - 1 - y) * size * 4);
  illustrations.set(id, image);
  return image;
}

export function displayFans(renderer: T.WebGLRenderer) {
  document.querySelectorAll<HTMLCanvasElement>('.fanGuide .specimen canvas').forEach((canvas, i) => {
    canvas.getContext('2d')!.putImageData(portrait(renderer, species[i], canvas.width), 0, 0);
  });
}
