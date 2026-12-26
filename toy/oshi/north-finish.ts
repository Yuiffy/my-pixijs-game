import * as T from 'three';
import { basic, paint, std, texture } from './materials';
import { random } from './world';

export function lettering(message: string, ink: string, shadow = '#141928', face = 'Microsoft YaHei') {
  const mat = basic(
    '#ffffff',
    paint(1024, 160, (c, w, h) => {
      c.font = `900 133px ${face}, Microsoft YaHei, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.strokeStyle = shadow;
      c.lineWidth = 5;
      c.strokeText(message, w / 2, h * 0.56, w - 12);
      c.fillStyle = ink;
      c.shadowColor = shadow;
      c.shadowBlur = 9;
      c.fillText(message, w / 2, h * 0.51, w - 12);
    }),
  );
  mat.alphaTest = 0.34;
  return mat;
}

// A small kit of locally drawn surfaces shared by the three façades.
export function streetKit() {
  const r = random(1997);
  const tile = paint(512, 512, (c, w, h) => {
    c.fillStyle = '#9fa4aa';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
        const v = 221 + Math.floor(r() * 13);
        c.fillStyle = `rgb(${v},${v + 4},${v + 7})`;
        c.fillRect(i * 32, j * 32, 30.8, 30.8);
      }
  });
  tile.wrapS = T.RepeatWrapping;
  tile.wrapT = T.RepeatWrapping;
  const porcelain = new T.MeshStandardMaterial({
    color: '#f2f5f1',
    map: tile,
    roughness: 0.32,
    metalness: 0.14,
    emissive: '#394049',
  });
  const glazing = paint(1024, 512, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 60, h);
    grad.addColorStop(0, '#203644');
    grad.addColorStop(0.23, '#536a78');
    grad.addColorStop(0.5, '#81a2ad');
    grad.addColorStop(0.91, '#304d60');
    grad.addColorStop(1, '#13292d');
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 44; i++) {
      const x = i * 24;
      const y = h * 0.64 + r() * h * 0.27;
      c.fillStyle = 'rgba(2,22,42,.34)';
      c.fillRect(x, y, 24, h - y);
      c.fillStyle = 'rgba(255,224,155,.43)';
      for (let j = y + 6; j < h; j += 12) if (r() > 0.41) c.fillRect(x + 6, j, 12, 4);
    }
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? '#8eafc524' : '#00173224';
      c.fillRect(i * 128, 0, 128, h);
      c.fillStyle = '#202f39';
      c.fillRect(i * 128, 0, 5, h);
      c.fillStyle = '#d2eff2';
      c.fillRect(i * 128 + 5, 0, 2, h);
    }
    for (let i = 0; i < 4; i++) {
      c.fillStyle = '#132430';
      c.fillRect(0, 128 * i, w, 5);
    }
  });
  glazing.wrapS = T.RepeatWrapping;
  glazing.wrapT = T.RepeatWrapping;
  return {
    porcelain,
    glass: basic('#d1e2f6', glazing),
    stone: std('#7b8184'),
    ivory: new T.MeshStandardMaterial({ color: '#ebece7', roughness: 0.44, emissive: '#393638' }),
    sand: new T.MeshStandardMaterial({ color: '#d8c2a2', roughness: 0.78, emissive: '#342823' }),
    red: new T.MeshStandardMaterial({ color: '#b82824', metalness: 0.24, roughness: 0.4, emissive: '#3d0c0a' }),
    jade: std('#386456'),
    slate: std('#24303d'),
    steel: std('#496172'),
    black: std('#131b24'),
    gold: basic('#ffc477'),
    blue: basic('#94deee'),
    white: basic('#ffefc5'),
    flats: basic('#c7d6e3', texture('flats.png')),
    shops: basic('#f6e7dd', texture('retail.png')),
    boutique: basic('#fff8f1', texture('boutique.png')),
    lane: basic('#fff4de', texture('lane.png')),
  };
}
export type Kit = ReturnType<typeof streetKit>;
