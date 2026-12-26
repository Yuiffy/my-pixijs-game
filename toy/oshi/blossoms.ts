import * as T from 'three';
import { flowering } from './bauhinia';
import { datum } from './relief';
import { random, solids } from './world';

// One draw for the nearby flowering trees. A few petals twist down at a
// time and come to rest on the actual grade. No frames advance on pause.
export function fallingPetals(scene: T.Scene) {
  const trees = solids.filter((s) => s.type === 'tree' && flowering(s.x, s.z));
  const rng = random(99451);
  const count = 39;
  const g = new T.BufferGeometry();
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [0, 0, -0.057, -0.031, 0, -0.01, -0.03, 0.009, 0.021, 0, 0.015, 0.041, 0.03, 0.009, 0.021, 0.031, 0, -0.01],
      3,
    ),
  );
  g.setIndex([0, 1, 5, 1, 2, 5, 2, 4, 5, 2, 3, 4]);
  const m = new T.MeshBasicMaterial({ side: T.DoubleSide, color: '#ffaecb' });
  const mesh = new T.InstancedMesh(g, m, trees.length * count);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  const p = new T.Object3D();
  const list = trees.map((tree) => ({
    tree,
    petals: Array.from({ length: count }, () => {
      const a = rng() * 2 * Math.PI;
      const length = 1.63 + rng() * 1.92;
      const x = tree.x + Math.sin(a) * length;
      const z = tree.z + Math.cos(a) * length;
      return {
        x,
        z,
        offset: rng(),
        turn: rng() * 4.2 + 2.8,
        size: rng() * 0.53 + 0.63,
        base: datum(x, z) + 0.024,
        period: rng() * 8 + 13,
      };
    }),
  }));
  return (x: number, z: number, t: number, quality: number) => {
    mesh.visible = false;
    if (quality < 1 || x < 86) return;
    let i = 0;
    for (const { tree, petals } of list) {
      if ((tree.x - x) ** 2 + (tree.z - z) ** 2 > 640) continue;
      const n = quality > 1 ? count : 20;
      for (let j = 0; j < n; j++) {
        const b = petals[j];
        const cycle = (b.offset + t / b.period) % 1;
        const drop = Math.max(0, 1 - cycle * 3.3);
        const w = b.turn * drop;
        p.position.set(
          b.x + drop * (Math.cos(w * 1.7) - 0.7),
          b.base + drop * 4.8,
          b.z + drop * Math.sin(w * 1.75) * 0.69,
        );
        p.rotation.set(w * 1.9 + drop * 0.38, b.turn + w, w * 2.93);
        p.scale.setScalar(b.size * Math.min(1, (1 - cycle) * 14, cycle * 50));
        p.updateMatrix();
        mesh.setMatrixAt(i, p.matrix);
        i++;
      }
    }
    mesh.count = i;
    mesh.visible = i > 0;
    if (i) mesh.instanceMatrix.needsUpdate = true;
  };
}
