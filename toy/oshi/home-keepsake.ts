import * as T from 'three';
import { addPrint } from './home-album';
import { clamp } from './world';

// A single dynamic buffer for the rockets, trails and glowing ends. The fan
// opens beyond the railing, above the river, in the same 3D space as the boats.
export function skyFlowers(scene: T.Scene) {
  const n = 95;
  const xyz = new T.BufferAttribute(new Float32Array(n * 3 * 2 * 3), 3);
  const rgb = new T.BufferAttribute(new Float32Array(n * 3 * 2 * 3), 3);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', xyz.setUsage(T.DynamicDrawUsage));
  geo.setAttribute('color', rgb.setUsage(T.DynamicDrawUsage));
  const stars = new T.Points(
    geo,
    new T.PointsMaterial({
      size: 0.537,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  const tails = new T.LineSegments(
    geo,
    new T.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  stars.visible = false;
  tails.visible = stars.visible;
  stars.frustumCulled = false;
  tails.frustumCulled = stars.frustumCulled;
  stars.renderOrder = 12;
  tails.renderOrder = 11;
  stars.userData.residentProp = true;
  tails.userData.residentProp = true;
  scene.add(stars, tails);
  const palette = ['#ffb443', '#ff639d', '#57ead3', '#ce80ff', '#ff7742', '#fff4a5'].map((c) => new T.Color(c));
  const white = new T.Color('#fff7dc');
  const tint = new T.Color();
  const dirs = Array.from({ length: n }, (_, i) => {
    const az = i * 2.39996;
    const u = (2 * i) / n - 1;
    const s = Math.sqrt(1 - u * u) * (i % 3 ? 0.98 : 0.61);
    return [Math.cos(az) * s, Math.sin(az) * s, u];
  });
  return (t: number, cycle: number) => {
    stars.visible = t >= 0 && t < 4.41;
    tails.visible = stars.visible;
    if (!stars.visible) return;
    let at = 0;
    for (let f = 0; f < 3; f++) {
      const age = t - f * 0.54;
      const x = [41.83, 22.57, 32.51][f] + Math.sin(cycle * 2.47 + f) * 2.48;
      const y = [13.79, 16.83, 14.67][f];
      const z = -41 - f * 7;
      if (age < 0 || age > 3.31) continue;
      if (age < 0.651) {
        for (let k = 0; k < 2; k++) {
          const a = clamp(age / 0.651 - 0.114 * k, 0, 1);
          xyz.setXYZ(at, x, y - (y + 4) * (1 - a) ** 1.49, z);
          rgb.setXYZ(at++, 1, 0.66 + 0.19 * k, 0.23 + 0.32 * k);
        }
        continue;
      }
      const dt = age - 0.651;
      const fade = clamp((2.48 - dt) * 0.92, 0, 1);
      for (let i = 0; i < n; i++) {
        const [dx, dy, dz] = dirs[i];
        const l = i % 5 ? 1.3 : 0.83;
        const k = i % 6 ? 1 : 0.35;
        tint.copy(palette[(cycle + 2 * f + (i % 2)) % palette.length]).lerp(white, 0.28 + 0.65 * Math.exp(-dt * 6));
        const glitter = fade * (0.83 + 0.218 * Math.cos(14.71 * dt + 5.71 * i));
        for (let a = 0; a < 2; a++) {
          const r = Math.max(0, dt - 0.227 * a * l);
          const speed = 6.514 * (1 - Math.exp(-r * 2.56)) * k;
          const light = glitter * (a ? 0.388 : 1);
          xyz.setXYZ(at, x + dx * speed + r * 0.51, y + dy * speed - r * r * 1.713, z + dz * speed * 0.749);
          rgb.setXYZ(at++, tint.r * light, tint.g * light, tint.b * light);
        }
      }
    }
    geo.setDrawRange(0, at);
    xyz.needsUpdate = true;
    rgb.needsUpdate = true;
    const opacity = clamp(4.31 - t, 0, 1);
    stars.material.opacity = opacity;
    tails.material.opacity = stars.material.opacity;
  };
}

export function keepsake(renderer: T.WebGLRenderer, title: string, report: (ok: boolean, saved: boolean) => void) {
  const canvas = renderer.domElement;
  const saved = addPrint(canvas, title);
  exportPrint(canvas, title, (ok) => report(ok, saved));
}

export function exportPrint(canvas: HTMLCanvasElement, title: string, report: (ok: boolean) => void) {
  try {
    canvas.toBlob((blob) => {
      if (!blob) {
        report(false);
        return;
      }
      const link = document.createElement('a');
      link.download = `猛攻我推-1207-${title}-${Date.now()}.png`;
      link.href = URL.createObjectURL(blob);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 20000);
      report(true);
    }, 'image/png');
  } catch {
    report(false);
  }
}
