import * as T from "three";
import { studioMaterial } from "./studioSurface";

export const pi = Math.PI;
export const half = pi / 2;
export const tau = pi * 2;
export enum F {
  matte,
  plaster,
  wood,
  metal,
  cloth,
  bulb,
  red,
  tile,
  wet,
  glass,
  brick,
  oak,
  safe,
  dawn,
  lantern,
}
export type XYZ = [number, number, number];
type Fitting = { matrix: T.Matrix4; tint: number; surface: F };
type Paint = (c: CanvasRenderingContext2D, w: number, h: number) => void;
export function print(w: number, h: number, draw: Paint) {
  const sheet = document.createElement("canvas");
  sheet.width = w;
  sheet.height = h;
  draw(sheet.getContext("2d")!, w, h);
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

const up = new T.Vector3(0, 1, 0);
const axis = (yaw: number, pitch: number, roll: number) => new T.Quaternion().setFromEuler(new T.Euler(pitch, yaw, roll, "YXZ"));

// A batch per primitive and area. Do not call art.ts here: the coda is
// loaded separately, and none of its fittings belong in the main city.
export class StudioBuild {
  private fittings = new Map<T.BufferGeometry, Fitting[]>();
  private cube = new T.BoxGeometry();
  private cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  private thin = new T.CylinderGeometry(0.5, 0.5, 1, 6);
  private bud = new T.SphereGeometry(0.5, 8, 6);
  private bowl = new T.SphereGeometry(0.5, 18, 10);
  private cone = new T.CylinderGeometry(0.28, 0.5, 1, 20);
  private ring = new T.TorusGeometry(0.48, 0.021, 6, 28);
  private haze = print(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [step, alpha] of [
      [0, 1],
      [0.074, 0.74],
      [0.21, 0.393],
      [0.47, 0.134],
      [1, 0],
    ]) {
      g.addColorStop(step, `rgba(255,255,255,${alpha})`);
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  readonly mood = new T.Vector4();
  readonly surfaces: T.ShaderMaterial;
  private next: Array<(time: number, stage: number, storm: number, flash: number) => void> = [];
  readonly scene: T.Scene;
  constructor(scene: T.Scene) {
    this.scene = scene;
    this.surfaces = studioMaterial(scene, this.mood);
  }
  animate(callback: StudioBuild["next"][number]) {
    this.next.push(callback);
  }
  show(time: number, stage: number, tension: number, flash: number) {
    const storm = stage >= 3 && stage <= 5 ? 0.82 + 0.18 * tension : 0;
    const day = Number(stage >= 8);
    this.mood.set(time, storm, flash, day);
    for (const action of this.next) action(time, stage, storm, flash);
  }
  private place(
    g: T.BufferGeometry,
    point: XYZ,
    size: XYZ,
    tint: number,
    surface: F,
    orientation: T.Quaternion,
  ) {
    let batch = this.fittings.get(g);
    if (!batch) {
      batch = [];
      this.fittings.set(g, batch);
    }
    const matrix = new T.Matrix4().compose(new T.Vector3(...point), orientation, new T.Vector3(...size));
    batch.push({ matrix, tint, surface });
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: number,
    f = F.matte,
    yaw = 0,
    pitch = 0,
    roll = 0,
  ) {
    this.place(this.cube, [x, y, z], [w, h, d], tint, f, axis(yaw, pitch, roll));
  }
  ball(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: number,
    f = F.matte,
    yaw = 0,
    pitch = 0,
    roll = 0,
  ) {
    this.place(
      w + h + d < 0.399 || (f === F.cloth && h < 0.047) ? this.bud : this.bowl,
      [x, y, z],
      [w, h, d],
      tint,
      f,
      axis(yaw, pitch, roll),
    );
  }
  cyl(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    tint: number,
    f = F.matte,
    yaw = 0,
    pitch = 0,
    roll = 0,
    taper = false,
  ) {
    this.place(
      taper ? this.cone : r < 0.038 ? this.thin : this.cylinder,
      [x, y, z],
      [2 * r, h, 2 * r],
      tint,
      f,
      axis(yaw, pitch, roll),
    );
  }
  rod(a: XYZ, b: XYZ, r: number, tint: number, f = F.metal) {
    const start = new T.Vector3(...a);
    const delta = new T.Vector3(...b).sub(start);
    const length = delta.length();
    if (length < 0.0001) return;
    start.addScaledVector(delta, 0.5);
    this.place(
      r < 0.038 ? this.thin : this.cylinder,
      [start.x, start.y, start.z],
      [r * 2, length, r * 2],
      tint,
      f,
      new T.Quaternion().setFromUnitVectors(up, delta.normalize()),
    );
  }
  rim(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    tint: number,
    f = F.metal,
    yaw = 0,
    pitch = 0,
  ) {
    this.place(this.ring, [x, y, z], [w, h, Math.min(w, h)], tint, f, axis(yaw, pitch, 0));
  }
  glow(x: number, y: number, z: number, w: number, h: number, color: number, opacity: number, dim = false) {
    const material = new T.SpriteMaterial({
      map: this.haze,
      color,
      blending: T.AdditiveBlending,
      opacity,
      transparent: true,
      depthWrite: false,
    });
    const glow = new T.Sprite(material);
    glow.position.set(x, y, z);
    glow.scale.set(w, h, 1);
    this.scene.add(glow);
    if (dim) this.animate((_, stage, storm) => {
        material.opacity = opacity * (1 - storm);
      });
    return glow;
  }
  panel(
    map: T.Texture,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    yaw: number,
    tint = 0xffffff,
    pitch = 0,
    roll = 0,
  ) {
    const mat = new T.MeshBasicMaterial({ map, color: tint });
    const board = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    board.rotation.set(pitch, yaw, roll, "YXZ");
    board.position.set(x, y, z);
    this.scene.add(board);
    if (z > 0.11 && z < 15.39) {
      const initial = new T.Color(tint);
      this.animate((_, stage, storm, flash) => {
        mat.color.copy(initial).multiplyScalar(1 - storm * 0.75 + flash * 0.61);
      });
    }
    return board;
  }
  finish(area: string) {
    this.fittings.forEach((pieces, g) => {
      const geo = g.clone();
      const data = new Float32Array(pieces.length);
      const instance = new T.InstancedMesh(geo, this.surfaces, pieces.length);
      const tint = new T.Color();
      pieces.forEach(({ matrix, surface, tint: value }, i) => {
        instance.setMatrixAt(i, matrix);
        instance.setColorAt(i, tint.setHex(value));
        data[i] = surface;
      });
      geo.setAttribute("finish", new T.InstancedBufferAttribute(data, 1));
      instance.name = area;
      instance.computeBoundingSphere();
      this.scene.add(instance);
    });
    this.fittings.clear();
  }
}
