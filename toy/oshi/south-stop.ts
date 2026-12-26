import * as T from 'three';
import { basic, std, paint } from './materials';
import type { mall } from './mall';

// Game bus shelter at the foot of Jiefang Road. Its panels face the
// pedestrian street and the kerb separately. No real route numbers.
function panels() {
  const paintwork = paint(1536, 768, (c) => {
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const word = (s: string, x: number, y: number, n: number, ink: string) => {
      c.fillStyle = ink;
      c.font = `bold ${n}px "Microsoft YaHei",sans-serif`;
      c.fillText(s, x, y);
    };
    for (const side of [0, 1]) {
      c.save();
      c.translate(0, side * 384);
      const sky = c.createLinearGradient(0, 0, 0, 384);
      sky.addColorStop(0, '#113947');
      sky.addColorStop(1, '#28848a');
      c.fillStyle = sky;
      c.fillRect(0, 0, 1536, 384);
      c.fillStyle = '#f9d9a2';
      c.beginPath();
      c.arc(1269, 195, 118, 0, Math.PI * 2);
      c.fill();
      for (const layer of [0, 1]) {
        c.fillStyle = layer ? '#153455' : '#215771';
        c.beginPath();
        c.moveTo(0, 370);
        for (let i = 0; i < 17; i++) {
          const x = i * 94 + layer * 36;
          const v = 284 - 87 * Math.cos(i * 1.5 + layer * 3) - 38 * Math.cos(i * 2) + layer * 90;
          c.bezierCurveTo(x - 52, 355, x - 37, v, x, v);
          c.bezierCurveTo(x + 45, v, x + 25, 347, x + 57, 356);
        }
        c.lineTo(1632, 384);
        c.lineTo(0, 384);
        c.fill();
      }
      c.fillStyle = '#3da4a8';
      c.fillRect(0, 335, 1536, 49);
      c.fillStyle = '#f7ce77';
      for (let j = 0; j < 10; j++) c.fillRect(1205 + Math.sin(5 * j) * 18, 337 + 4.5 * j, 139 - 12 * j, 2.6);
      c.fillStyle = '#e5cca0';
      c.fillRect(527, 282, 1009, 11);
      c.strokeStyle = '#f98c5e';
      c.lineWidth = 11;
      for (let i = 0; i < 3; i++) {
        const x = 600 + i * 309;
        c.beginPath();
        c.moveTo(x, 282);
        c.quadraticCurveTo(x + 142, 55, x + 284, 282);
        c.stroke();
        for (let k = 1; k < 10; k++) {
          const t = k * 0.1;
          c.fillRect(x + 284 * t, 282 - 454 * t * (1 - t), 3.5, 454 * t * (1 - t));
        }
        c.fillRect(x - 12, 292, 40, 43);
      }
      c.fillStyle = '#0f313c';
      c.fillRect(0, 0, 502, 384);
      c.fillStyle = '#f6cf83';
      c.fillRect(0, 0, 14, 384);
      word('南 口 车 站', 254, 112, 74, '#ffebc4');
      word('N A N K O U     /     L I U Z H O U', 252, 178, 26, '#c4ddda');
      word(side ? '↑  五星广场' : '↑  滨江步道', 251, 272, 48, '#91e4dc');
      word('柳 江', 712, 100, 80, '#ffebc4');
      word('W A T E R F R O N T', 968, 119, 24, '#c4ddda');
      c.restore();
    }
  });
  return basic('#fff', paintwork);
}
export function southStop(...[cube, quad, pool, put]: Parameters<typeof mall>) {
  const steel = std('#244855');
  const copper = std('#b28044');
  const pale = std('#c5e1d4');
  const wood = std('#9c623e');
  const gold = basic('#ffc769');
  const light = basic('#e2ffec');
  const print = panels();
  const x = -6.5;
  cube(steel, x, 1.47, 76.89, 6.6, 2.26, 0.22);
  for (const side of [-1, 1]) {
    const a = x + 3.23 * side;
    cube(steel, a, 1.37, 76.89, 0.18, 2.76, 0.25);
    cube(pale, a, 0.23, 76.89, 0.23, 0.46, 0.29);
    cube(copper, a, 2.67, 77.44, 0.19, 0.12, 1.86);
    cube(gold, x, 0.43, 76.89 + side * 0.121, 6.43, 0.041, 0.035);
    quad(
      print,
      x,
      1.57,
      76.89 + side * 0.118,
      6.23,
      1.61,
      side < 0 ? Math.PI : 0,
      0.997,
      0.496,
      0.001,
      side < 0 ? 0.502 : 0.002,
    );
  }
  cube(steel, x, 2.856, 77.51, 7.16, 0.21, 2.22);
  cube(copper, x, 2.983, 77.51, 7.18, 0.061, 2.24);
  cube(light, x, 2.85, 78.632, 6.9, 0.055, 0.029);
  cube(gold, x, 2.866, 76.386, 7.07, 0.08, 0.032);
  cube(light, x, 2.73, 77.96, 5.94, 0.045, 0.17);
  for (const a of [-8.14, -6.5, -4.86]) {
    cube(steel, a, 0.244, 77.33, 0.12, 0.49, 0.39);
    cube(steel, a, 0.58, 77.28, 0.055, 0.051, 0.43);
    cube(steel, a, 0.508, 77.48, 0.055, 0.181, 0.054);
  }
  for (const i of [0, 1, 2, 3]) cube(wood, x, 0.426, 77.084 + i * 0.145, 3.7, 0.086, 0.122);
  for (const i of [0, 1]) cube(wood, x, 0.615 + i * 0.128, 77.046, 3.7, 0.096, 0.061);
  const pole = -10.74;
  const z = 78.38;
  cube(steel, pole, 1.55, z, 0.128, 3.1, 0.128);
  cube(copper, pole, 0.22, z, 0.26, 0.44, 0.26);
  put(new T.CylinderGeometry(0.46, 0.46, 0.147, 24).rotateX(Math.PI / 2).translate(pole, 3, z), steel);
  for (const side of [-1, 1]) {
    const face = z + side * 0.082;
    put(new T.TorusGeometry(0.396, 0.028, 5, 24).translate(pole, 3, face), gold);
    cube(light, pole, 3, face, 0.415, 0.415, 0.027);
    cube(steel, pole, 3.05, face + side * 0.021, 0.36, 0.175, 0.029);
    for (const k of [-1, 1]) {
      cube(light, pole + k * 0.153, 2.773, face, 0.063, 0.096, 0.032);
      cube(steel, pole + k * 0.126, 2.885, face + side * 0.02, 0.064, 0.063, 0.015);
    }
  }
  pool(x, 0.022, 77.22, 10, 4, '#ffe2b3');
}
