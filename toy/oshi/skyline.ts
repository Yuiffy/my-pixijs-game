import * as T from 'three';
import { basic, paint } from './materials';
import { random } from './world';
import type { mall } from './mall';

// One atlas for both the curtain walls and roof trims. Distant buildings are
// outside the playable district; keep the world far plane short for depth precision.
export function skyline(put: Parameters<typeof mall>[3]) {
  const rng = random(9713);
  const map = paint(1024, 1024, (c) => {
    for (let set = 0; set < 4; set++) {
      const x = set * 256;
      const grad = c.createLinearGradient(0, 0, 0, 1000);
      grad.addColorStop(0, ['#2b435c', '#42617d', '#2b4456', '#45576d'][set]);
      grad.addColorStop(0.57, '#1b314a');
      grad.addColorStop(1, '#112338');
      c.fillStyle = grad;
      c.fillRect(x, 0, 256, 1024);
      const columns = [8, 10, 6, 9][set];
      const width = 256 / columns;
      for (let level = 0; level < 32; level++) {
        const y = level * 31;
        const on = rng() < 0.15 && set === 1;
        c.fillStyle = '#0a152580';
        c.fillRect(x, y, 256, 6);
        c.fillStyle = '#bfd7f724';
        c.fillRect(x, y + 6, 256, 1);
        for (let i = 0; i < columns; i++) {
          const a = x + i * width;
          const lit = on || rng() < [0.23, 0.19, 0.13, 0.08][set];
          c.fillStyle = lit
            ? rng() < 0.48
              ? '#ffe5b2'
              : rng() < 0.66
                ? '#a6cddd'
                : '#fff7eb'
            : rng() < 0.5
              ? '#101e326b'
              : '#51799629';
          const w = width * (set === 1 ? 0.9 : 0.76);
          c.fillRect(a + 2, y + 8, w, 17);
          if (lit) {
            c.fillStyle = '#27375262';
            c.fillRect(a + 2, y + 12 + Math.floor(rng() * 7), w, 8);
            c.fillRect(a + 5 + w * 0.3, y + 8, 2, 17);
          }
          if (set === 2) {
            c.fillStyle = '#0a1525ae';
            c.fillRect(a, y + 22, width, 4);
            c.fillStyle = '#9fabc243';
            c.fillRect(a, y + 18, width, 1.5);
          }
        }
      }
    }
    ['#233850', '#789ebf', '#ff9264', '#ffe2b2', '#fff8df', '#e94545', '#76b5e8', '#596879'].forEach((v, i) => {
      c.fillStyle = v;
      c.fillRect(i * 128, 992, 128, 32);
    });
  });
  const material = basic('#ffffff', map);
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `
      #include <project_vertex>
      gl_Position.z=min(gl_Position.z,gl_Position.w*.999995);
    `,
    );
    // Preserve silhouettes even in rain. Use a slower fog curve for distant light.
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <fog_fragment>',
      `
      #ifdef FOG_EXP2
        float mist=1.-exp(-fogDensity*vFogDepth*.31);
        float light=max(gl_FragColor.r,gl_FragColor.b);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,mist*(.93-.29*light));
      #endif
    `,
    );
  };
  material.customProgramCacheKey = () => 'oshiSkyline';
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, tile: number) => {
    const geometry = new T.BoxGeometry(w, h, d).translate(x, y, z);
    const { uv } = geometry.attributes;
    const count = Math.min(32, Math.max(2, Math.round(h / 2.8)));
    for (let i = 0; i < uv.count; i++) {
      if (tile < 0 || (i >= 8 && i < 16)) {
        uv.setXY(i, (tile < 0 ? -tile - 0.5 : 0.5) / 8, 0.0156);
      } else {
        const col = (tile + (i < 8 ? 1 : 0)) % 4;
        uv.setXY(
          i,
          (col * 256 + 4 + uv.getX(i) * 248) / 1024,
          1 - (2 + (1 - uv.getY(i)) * (count * 31 - 5)) / 1024,
        );
      }
    }
    put(geometry, material);
  };
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24;
    const r = 189 + rng() * 16;
    const x = Math.sin(a) * r;
    // Keep skyline-only towers beyond the new museum and Bayi Rd.
    // In particular the diagonals formerly ran through both pavements.
    const z = Math.cos(a) * r - (Math.cos(a) < 0 && Math.abs(x) < 158 ? 191 : 0);
    if (z > 132 || (z < 0 && x > -67 && x < 10) || (x > 130 && z > -103)) continue;
    const h = 25 + rng() * 39;
    const w = 15 + rng() * 10;
    const d = 16 + rng() * 9;
    box(x, h / 2, z, w, h, d, i % 4);
    box(x, h + 1.2, z, w * 0.71, 2.4, d * 0.63, -1);
    if (i % 3 === 1) box(x, h - 0.56, z, w + 0.2, 0.48, d + 0.2, i % 2 ? -4 : -7);
    if (i % 4 === 2) box(x + 2, h + 3, z, 3, 3, 4, -1);
  }
  // The west edge is seen end-on behind Liujiang Bridge. Carry the
  // windows around its river-facing return, above the existing shops.
  for (const [z, height, width, tile] of [[118, 37, 13, 1], [131, 41, 16, 0], [144, 36.5, 15, 2]]) {
    const x = -150 - width / 2 + 0.08;
    const end = z === 144 ? 154.15 : z + 12.97;
    const mid = (end + z) / 2;
    box(x, (4.58 + height) / 2, mid, width, height - 4.58, end - z, tile);
    box(x, height, mid, width + 0.14, 0.23, end - z + 0.11, -2);
    box(x, height + 0.97, mid, width * 0.62, 1.94, (end - z) * 0.63, -1);
  }
  // The tallest group is just west of due north from the sculpture.
  // Its real footprint is near (-527,-1020) in the local Liuzhou project.
  for (const [x, z, h, w] of [
    [16, -282, 94, 19],
    [-37, -284, 60, 16],
    [40, -280, 53, 15],
  ]) {
    const r = w / 2;
    box(x, h / 2, z, w, h, w, 1);
    for (const f of [-1, 1]) for (const g of [-1, 1]) {
        box(x + f * r, h / 2, z + g * r, 0.58, h, 0.58, -5);
        box(x + f * r, h - 5, z + g * r, 0.75, 11, 0.75, -6);
        box(x + f * (r - 1), h + 1.35, z + g * (r - 1), 0.58, 0.6, 0.58, -6);
      }
    box(x, h + 0.46, z, w - 1, 0.92, w - 1, -1);
    for (const y of [h - 1, h - 4, h - 13, h - 30]) {
      box(x, y, z, w + 0.3, 0.45, w + 0.3, y > h - 5 ? -6 : -5);
    }
  }
}
