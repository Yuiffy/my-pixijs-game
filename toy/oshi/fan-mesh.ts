import * as T from 'three';

export type V = [number, number, number];
type Paint = number | [number, number];
const zero: V = [0, 0, 0];
const unit: V = [1, 1, 1];
const vector = (p: V) => new T.Vector3(...p);

type Joint = { name: string; parent: number; pivot: V };
type Skin = { joints: Joint[]; geometry: T.BufferGeometry };

// Rigid weights on independently animated parts. Bake their coloured vertices
// into a single indexed mesh once per species, including the tiny face details.
// Coordinates are in metres. Local +Z faces the player, +Y points up.
export class Sculpture {
  private positions: number[] = [];
  private normals: number[] = [];
  private indices: number[] = [];
  private colors: number[] = [];
  private skin: number[] = [];
  private weights: number[] = [];
  private joints: Joint[] = [];

  joint(name: string, pivot: V, parent = -1) {
    const index = this.joints.push({ name, parent, pivot }) - 1;
    const add = (g: T.BufferGeometry, paint: Paint, at: V, rotation: V = zero, scale: V = unit) => {
      const offset = this.positions.length / 3;
      const c = new T.Color(typeof paint === 'number' ? paint : paint[0]);
      const hi = typeof paint === 'number' ? c : new T.Color(paint[1]);
      const m = new T.Matrix4().compose(
        vector(at).add(vector(pivot)),
        new T.Quaternion().setFromEuler(new T.Euler(...rotation)),
        vector(scale),
      );
      g.applyMatrix4(m);
      const pos = g.attributes.position;
      const n = g.attributes.normal;
      g.computeBoundingBox();
      const min = g.boundingBox!.min.y;
      const dy = g.boundingBox!.max.y - min || 1;
      const tint = new T.Color();
      for (let i = 0; i < pos.count; i++) {
        const t = (pos.getY(i) - min) / dy;
        tint
          .copy(c)
          .lerp(hi, t)
          .multiplyScalar(0.7 + 0.33 * t);
        this.positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
        this.normals.push(n.getX(i), n.getY(i), n.getZ(i));
        this.colors.push(tint.r, tint.g, tint.b);
        this.skin.push(index, 0, 0, 0);
        this.weights.push(1, 0, 0, 0);
      }
      const count = g.index?.count ?? pos.count;
      for (let i = 0; i < count; i++) this.indices.push(offset + (g.index?.getX(i) ?? i));
      g.dispose();
    };
    return {
      index,
      add,
      oval(paint: Paint, at: V, radii: V, rotation: V = zero, n = 12) {
        add(new T.SphereGeometry(1, n, Math.max(6, Math.round(n * 0.67))), paint, at, rotation, radii);
      },
      torus(paint: Paint, at: V, radius: number, tube: number, rotation: V = zero, scale: V = unit, arc = Math.PI * 2) {
        add(
          new T.TorusGeometry(radius, tube, 7, Math.max(6, Math.ceil((24 * arc) / (Math.PI * 2))), arc),
          paint,
          at,
          rotation,
          scale,
        );
      },
      spool(paint: Paint, at: V, radii: V, rotation: V = zero, n = 14) {
        add(new T.CylinderGeometry(...radii, n), paint, at, rotation);
      },
      line(paint: Paint, path: V[], radius: number) {
        add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(vector)), path.length * 3, radius, 6), paint, zero);
      },
      badge(paint: Paint, at: V, path: [number, number][], depth: number, bevel: number, rotation: V = zero) {
        const outline = new T.Shape();
        path.forEach(([x, y], i) => {
          const [nx, ny] = path[(i + 1) % path.length];
          const [px, py] = path[(i + path.length - 1) % path.length];
          const s = 0.15;
          if (!i) outline.moveTo(x + (px - x) * s, y + (py - y) * s);
          else outline.lineTo(x + (px - x) * s, y + (py - y) * s);
          outline.quadraticCurveTo(x, y, x + (nx - x) * s, y + (ny - y) * s);
        });
        outline.closePath();
        const g = new T.ExtrudeGeometry(outline, {
          depth,
          bevelEnabled: true,
          bevelSize: bevel,
          bevelThickness: bevel,
          bevelSegments: 2,
          curveSegments: 2,
        });
        add(g.translate(0, 0, -depth * 0.5), paint, at, rotation);
      },
    };
  }
  bake(): Skin {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.skin, 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(this.weights, 4));
    g.setIndex(this.indices);
    return { geometry: g, joints: this.joints };
  }
}

export type Part = ReturnType<Sculpture['joint']>;
export function cast(skin: Skin, material: T.MeshStandardMaterial) {
  const mesh = new T.SkinnedMesh(skin.geometry, material);
  mesh.frustumCulled = false;
  const bones: T.Bone[] = [];
  const parts: Record<string, T.Bone> = {};
  for (const { name, parent, pivot } of skin.joints) {
    const bone = new T.Bone();
    bone.name = name;
    bone.position.set(...pivot);
    if (parent >= 0) bone.position.sub(vector(skin.joints[parent].pivot));
    (bones[parent] ?? mesh).add(bone);
    bones.push(bone);
    parts[name] = bone;
  }
  mesh.bind(new T.Skeleton(bones));
  return { mesh, parts };
}
