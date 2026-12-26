import * as T from 'three';
import { at, round, oval, loop, tile, porcelain, coal, rim, cherry, yolk } from './joinery';
import { box, basic, std, paint } from './materials';
import type { Activity } from './loft';

const celery = std('#87b68d');
const ceramic = std('#36847e');
const water = basic('#96eff9');
const page = std('#fff1ce');
const tea = std('#c26c31');
const template = new Map<string, T.Group>();

function book(g: T.Group) {
  const paper = paint(128, 184, (c, w, h) => {
    c.fillStyle = '#fff3d6';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#a6422d';
    c.font = 'bold 14px serif';
    c.fillText('柳江 · 小记', 13, 20);
    c.fillStyle = '#32251c';
    for (let i = 0; i < 19; i++) c.fillRect(12, 32 + i * 7, i % 6 === 5 ? 51 : 102, 1.65);
  });
  const words = basic('#fff5d9', paper);
  for (const side of [-1, 1]) {
    const half = at(g, 0, 0, 0);
    half.rotation.z = side * 0.223;
    tile(half, ceramic, 0.081 * side, -0.013, 0, 0.176, 0.012, 0.236, 0.004);
    tile(half, page, 0.081 * side, 0.004, 0, 0.162, 0.027, 0.223, 0.005);
    box(half, words, 0.081 * side, 0.019, 0, 0.159, 0.003, 0.217);
  }
  const leaf = at(g, 0, 0.024, 0);
  leaf.name = 'leaf';
  box(leaf, page, 0.079, 0, 0, 0.158, 0.002, 0.217);
  box(g, cherry, -0.026, 0.007, 0.103, 0.014, 0.004, 0.091).rotation.x = 0.131;
}
function can(g: T.Group) {
  round(g, celery, 0, 0, 0, 0.114, 0.153, true);
  round(g, ceramic, 0, 0.081, 0, 0.104, 0.012);
  loop(g, celery, 0, 0.094, 0, 0.117, 0.125);
  round(g, ceramic, 0.161, 0.071, 0, 0.028, 0.243, true).rotation.z = -1.13;
  round(g, celery, 0.271, 0.122, 0, 0.053, 0.042, true).rotation.z = -1.13;
}
function brush(g: T.Group) {
  round(g, rim, 0, 0, 0, 0.009, 0.252);
  round(g, coal, 0, 0.136, 0, 0.011, 0.047);
  oval(g, cherry, 0, 0.172, 0, 0.013, 0.028, 0.012);
}
function teaCup(g: T.Group) {
  round(g, porcelain, 0, 0, 0, 0.069, 0.091, true);
  round(g, ceramic, 0, -0.041, 0, 0.046, 0.021);
  round(g, tea, 0, 0.047, 0, 0.062, 0.004);
  round(g, ceramic, 0, 0.017, 0, 0.066, 0.008);
  oval(g, celery, 0.009, 0.051, 0.006, 0.021, 0.002, 0.008);
}
function sprinkle(g: T.Group) {
  round(g, yolk, 0, 0, 0, 0.044, 0.111);
  round(g, cherry, 0, 0.061, 0, 0.042, 0.014);
  round(g, porcelain, 0, 0.017, 0, 0.045, 0.039);
}
const makers: Partial<Record<Activity, (g: T.Group) => void>> = {
  read: book,
  tea: teaCup,
  garden: can,
  paint: brush,
  feed: sprinkle,
};
export function prop(act: Activity) {
  const make = makers[act];
  if (!make) return;
  let item = template.get(act);
  if (!item) {
    item = new T.Group();
    make(item);
    template.set(act, item);
  }
  return item.clone();
}
export function pour(g: T.Group) {
  const drops = Array.from({ length: 16 }, () => oval(g, water, 0, 0, 0, 0.008, 0.022, 0.008));
  const point = new T.Vector3(0.298, 0.131, 0);
  const origin = new T.Vector3();
  return (o: T.Group, t: number, tilt: number) => {
    origin.copy(point).applyQuaternion(o.quaternion).add(o.position);
    drops.forEach((d, i) => {
      const age = (t * 1.69 + 0.3176 * i) % 1;
      d.visible = tilt > 0.37 && age < tilt;
      if (d.visible) d.position.set(
          origin.x + 0.012 * Math.cos(1.63 * i),
          origin.y - 0.287 * age * age,
          origin.z + 0.125 * age + 0.014 * Math.sin(i * 4.12),
        );
    });
  };
}
