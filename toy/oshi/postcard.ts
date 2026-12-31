import * as T from 'three';
import type { View } from './view';
import { actor, clock, names, Role } from './entity';
import { point } from './world';
import { Puppet } from './actors';
import { mascot } from './crew';

// Render a keepsake on demand. Do not advance the world or modify any live actor.
export function postcard(v: View) {
  const { scene, renderer, game: g } = v;
  const group: Role[] = ['cookie', ...g.finale.joined];
  const width = 1920;
  const height = 1080;
  const target = new T.WebGLRenderTarget(width, height, { samples: 2, colorSpace: T.SRGBColorSpace });
  const camera = new T.PerspectiveCamera(42, width / height, 0.05, 180);
  const old = renderer.getRenderTarget();
  const { fog } = scene;
  const light = new T.DirectionalLight('#ffd3a1', 2.12);
  light.position.set(-4, 6, 5);
  const cast: Puppet[] = [];
  const hidden: T.Object3D[] = [];
  const hide = (o: T.Object3D) => {
    if (o.visible) {
      o.visible = false;
      hidden.push(o);
    }
  };
  const pixels = new Uint8Array(width * height * 4);
  try {
    for (const b of [...v.bodies, ...v.outing.guests.values(), v.echo]) {
      if (!b) continue;
      hide(b.root);
      hide(b.shadow);
    }
    hide(v.sparks.mesh);
    hide(v.night.rain);
    for (const b of v.blasts) if (b) hide(b.mesh);
    for (const b of v.effects) hide(b.m);
    for (const b of v.danger) if (b) hide(b.root);
    scene.add(light);
    scene.fog = new T.FogExp2('#ffd5a4', 0.021);
    const count = group.length;
    const rows = count > 21 ? 3 : count > 8 ? 2 : 1;
    const across = Math.ceil(count / rows);
    const distance = Math.max(3.65, 1.09 * across);
    const z = -175;
    camera.position.set(0, 1.18 + (rows - 1) * 1.49, z + distance);
    camera.lookAt(0, 1.19 + 0.28 * (rows - 1), z);
    group.sort((a, b) => Number(mascot(b)) - Number(mascot(a)));
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / across);
      const n = Math.min(across, count - row * across);
      const slot = i % across;
      const side = slot % 2 ? 1 : -1;
      const x = side * (Math.floor((slot + (n % 2)) / 2) + (n % 2 ? 0 : 0.5)) * 1.13;
      const role = group[i];
      const person = actor(role, point(x, z - 1.78 * row), 0);
      const body = new Puppet(scene, role, false, g.save.painter);
      cast.push(body);
      body.dress?.(g.save.guise, g.save.jacket, g.save.body, g.save.suit, g.save.shirt);
      body.indoor = true;
      person.yaw = Math.PI + Math.atan2(x, distance + 1.78 * row);
      body.yaw = person.yaw;
      body.update(person, 1.7 + i * 0.6, 0.016);
      if (body.bag) body.bag.visible = false;
      body.arm.visible = false;
      body.offhand.visible = false;
      if (!mascot(role) && slot % 3 !== 2) {
        const hand = x > 0 ? 'Left' : 'Right';
        const dir = x > 0 ? 1 : -1;
        body.turn(`${hand}Arm`, -0.26, 0, dir * 1.1);
        body.turn(`${hand}ForeArm`, -0.42, 0, dir * 0.56);
      }
    }
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
  } finally {
    renderer.setRenderTarget(old);
    target.dispose();
    for (const b of cast) b.dispose();
    for (const o of hidden) o.visible = true;
    scene.remove(light);
    scene.fog = fog;
  }
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;
  const data = ctx.createImageData(width, height);
  for (let y = 0; y < height; y++) data.data.set(pixels.subarray((height - y - 1) * width * 4, (height - y) * width * 4), y * width * 4);
  ctx.putImageData(data, 0, 0);
  const shade = ctx.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, '#0c1e30cd');
  shade.addColorStop(0.28, '#0c1e3000');
  shade.addColorStop(0.71, '#0c1e3000');
  shade.addColorStop(1, '#071728f5');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#ffdf97';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText('猛攻我推   /   柳州 · 人民广场', 66, 83);
  ctx.textAlign = 'right';
  ctx.fillText(`NO. ${String(g.save.clears).padStart(3, '0')}   ·   ${clock(g.finale.elapsed)}`, width - 66, 83);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 62px sans-serif';
  ctx.fillText(group.length === 1 ? '独自守到天亮' : '我们一起等到了天亮', 62, 941);
  ctx.font = 'bold 28px sans-serif';
  ctx.fillStyle = '#ffedc5';
  const labels = group.map((r) => names[r]);
  for (let i = 0; i < labels.length; i += 16) ctx.fillText(labels.slice(i, i + 16).join('  /  '), 65, 996 + (i / 16) * 40, width - 130);
  c.toBlob((b) => {
    if (!b) return;
    const a = document.createElement('a');
    a.download = `猛攻我推-人民广场-${g.seed}.png`;
    a.href = URL.createObjectURL(b);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
}
