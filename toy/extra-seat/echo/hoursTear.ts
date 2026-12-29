import * as T from "three";
import type { AfterHours } from "./afterHours";
import { ramp } from "./walker";

// Two faces sample the same original paper. They share a slightly ragged
// edge and the same UVs there, so an interrupted pull leaves no scar.
function part(map: T.Texture, right: boolean) {
  const g = new T.PlaneGeometry(1, 1, 12, 23);
  const v = g.getAttribute("position");
  const uv = g.getAttribute("uv");
  for (let i = 0; i < v.count; i++) {
    const y = uv.getY(i);
    const cut = 0.464 + 0.044 * y + 0.012 * Math.sin(y * 197) + 0.009 * Math.sin(y * 54);
    const x = (right ? cut : 0) + (right ? 1 - cut : cut) * uv.getX(i);
    const a = (x - 0.5) * 0.168;
    v.setXYZ(i, a, (y - 0.5) * 0.081, 0.0024 * Math.sin(a * 35) - 0.3213 * a * a);
    uv.setX(i, x);
  }
  return new T.Mesh(g, new T.MeshBasicMaterial({ map, side: T.DoubleSide }));
}

export function splitOffer(page: T.Mesh, map: T.Texture, received: T.Texture) {
  const left = part(map, false);
  const right = part(map, true);
  const stamp = new T.Mesh(new T.PlaneGeometry(0.068, 0.027), new T.MeshBasicMaterial({
    map: received, transparent: true, depthWrite: false,
  }));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  page.parent!.add(left, right, stamp);
  return (h: AfterHours, settled: boolean, age: number) => {
    const crease = h.round === 1 && !h.done && h.charging === "release" ? ramp(h.held) : 0;
    left.visible = (settled && !!h.choice) || crease > 0;
    right.visible = left.visible;
    stamp.visible = settled && !h.choice;
    page.visible = !left.visible;
    if (stamp.visible) {
      const hit = reduced.matches ? 1 : ramp(age / 0.115);
      stamp.position.set(0.026, -0.016, 0.004);
      stamp.rotation.z = -0.134;
      stamp.scale.setScalar(1.61 - 0.61 * hit);
      stamp.material.opacity = hit;
    }
    if (!left.visible) return;
    const apart = settled ? ramp(age / 0.32) : 0;
    const fall = reduced.matches || !settled ? 0 : ramp((age - 0.11) / 0.39);
    const bend = (settled ? 1 - apart : crease) * (reduced.matches ? 0.04 : 0.31);
    left.rotation.set(-0.74 * fall, bend, 0.25 * apart + 0.31 * fall);
    right.rotation.set(0, -0.56 * bend, -0.055 * apart);
    left.position.set(-0.027 * apart, -0.087 * fall, -0.046 * fall);
  };
}
