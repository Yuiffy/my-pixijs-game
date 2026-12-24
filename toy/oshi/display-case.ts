import * as T from 'three';
import { box, paint, std } from './materials';
import { decode } from './models';

const collection = [
  ['sui_cat_hat_reference', '夜翼猫帽'],
  ['cat_hat_game', '奶油猫帽'],
  ['shiori', '栞栞'],
  ['izayoi', '十六萤'],
  ['sumi', '礼墨'],
  ['harei', '花礼'],
  ['rhea', '瑞娅'],
];
const models = new Map<string, Promise<T.Group>>();
export function displayCase(parent: T.Object3D) {
  const rack = new T.Group();
  rack.position.set(26, 0, -6.27);
  parent.add(rack);
  const walnut = std('#62372b');
  const edge = std('#d9a252');
  const panel = std('#254357');
  const strip = new T.MeshBasicMaterial({ color: '#ffde93' });
  box(rack, panel, 0, 1.29, -0.38, 2.39, 2.57, 0.09);
  box(rack, walnut, 0, 0.33, 0, 2.39, 0.66, 0.82);
  for (const x of [-1.16, 1.16]) box(rack, walnut, x, 1.28, 0, 0.09, 2.56, 0.82);
  for (const y of [0.7, 1.54, 2.52]) {
    box(rack, walnut, 0, y, 0, 2.4, 0.08, 0.86);
    box(rack, strip, 0, y - 0.045, 0.37, 2.23, 0.018, 0.045);
  }
  function plaque(text: string, x: number, y: number, width: number) {
    const map = paint(512, 96, (ctx, w, h) => {
      ctx.fillStyle = '#103344';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffe3a4';
      ctx.textAlign = 'center';
      ctx.font = 'bold 68px Microsoft YaHei';
      ctx.fillText(text, w / 2, 73, 488);
    });
    const mesh = new T.Mesh(new T.PlaneGeometry(width, (width * 96) / 512), new T.MeshBasicMaterial({ map }));
    mesh.position.set(x, y, 0.44);
    rack.add(mesh);
  }
  plaque('初 版 典 藏', 0, 0.34, 1.14);
  const stands = collection.map(([key, label], i) => {
    const cap = i < 2;
    const x = cap ? (i - 0.5) * 1.07 : (i - 4) * 0.44;
    const y = cap ? 1.64 : 0.8;
    const stand = new T.Group();
    stand.position.set(x, y, 0.04);
    rack.add(stand);
    const base = new T.Mesh(new T.CylinderGeometry(cap ? 0.34 : 0.17, cap ? 0.35 : 0.18, 0.06, 32), edge);
    base.position.y = -0.03;
    stand.add(base);
    plaque(label, x, y - 0.1, cap ? 0.62 : 0.4);
    if (!models.has(key)) models.set(key, decode(`exhibits/${key}.glb`));
    models.get(key)!.then((source) => {
      const model = source.clone();
      const bounds = new T.Box3().setFromObject(model, true);
      const size = bounds.getSize(new T.Vector3());
      const center = bounds.getCenter(new T.Vector3());
      const scale = Math.min((cap ? 0.77 : 0.62) / size.y, (cap ? 0.76 : 0.405) / Math.max(size.x, size.z));
      model.scale.multiplyScalar(scale);
      model.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
      stand.add(model);
    });
    return stand;
  });
  return (t: number) => stands.forEach((s, i) => {
      s.rotation.y = 0.52 * Math.sin(t * 0.75 + i * 0.55);
    });
}
