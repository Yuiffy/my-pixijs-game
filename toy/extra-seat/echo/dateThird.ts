import * as T from "three";
import { scene, piece, bright, pi, paint } from "./art";
import type { Play } from "./play";
import { datePlan } from "./datePlan";
import { ramp } from "./walker";

export function thirdCup() {
  const group = new T.Group();
  group.name = "谁的杯子";
  group.visible = false;
  group.position.set(datePlan.table.x - 0.236, 0.81, datePlan.table.z - 0.012);
  scene.add(group);
  const curve = (path: number[][], color: number) => {
    const geo = new T.LatheGeometry(
      path.map(([x, y]) => new T.Vector2(x, y)),
      48,
    );
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color, side: T.DoubleSide }));
    group.add(m);
  };
  curve(
    [
      [0.014, 0.001],
      [0.07, 0.002],
      [0.138, 0.007],
      [0.166, 0.019],
      [0.164, 0.025],
      [0.115, 0.012],
      [0, 0.009],
    ],
    0x572b1b,
  );
  curve(
    [
      [0, 0.014],
      [0.106, 0.013],
      [0.166, 0.024],
      [0.14, 0.028],
      [0.118, 0.026],
      [0.074, 0.018],
      [0, 0.021],
    ],
    0xb48c4e,
  );
  curve(
    [
      [0.042, 0.017],
      [0.061, 0.023],
      [0.061, 0.035],
      [0.088, 0.064],
      [0.099, 0.155],
      [0.101, 0.164],
      [0.095, 0.167],
      [0.091, 0.16],
      [0.087, 0.137],
      [0.08, 0.079],
    ],
    0xa32019,
  );
  curve(
    [
      [0.101, 0.159],
      [0.103, 0.165],
      [0.101, 0.169],
      [0.092, 0.168],
      [0.091, 0.16],
    ],
    0xe0b376,
  );
  curve(
    [
      [0.049, 0.021],
      [0.065, 0.021],
      [0.065, 0.031],
      [0.061, 0.034],
    ],
    0xd0954a,
  );
  const ear = new T.Mesh(new T.TorusGeometry(0.041, 0.0082, 11, 38), bright(0xa73625));
  ear.position.set(0, 0.102, -0.105);
  ear.rotation.y = pi / 2;
  group.add(ear);
  piece(group, bright(0x280f0a), 0, 0.155, 0, 0.183, 0.005, 0.183, 2);
  piece(group, bright(0xcaa678), -0.018, 0.158, 0.052, 0.083, 0.0005, 0.012, 1);
  const paper = paint(256, 256, (c, w, h) => {
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 186px SimSun";
    c.fillStyle = "#ffdb96";
    c.fillText("囍", w / 2, h * 0.544);
    c.lineWidth = 4;
    c.strokeStyle = "#ffd685";
    c.strokeRect(19, 19, 218, 218);
  });
  const mark = new T.Mesh(
    new T.CylinderGeometry(0.1, 0.09, 0.101, 28, 1, true, -0.572, 1.144),
    new T.MeshBasicMaterial({ map: paper, transparent: true }),
  );
  mark.position.y = 0.104;
  mark.rotation.y = -pi / 2;
  group.add(mark);
  const mist = paint(110, 170, (c, w, h) => {
    c.save();
    c.scale(1, h / w);
    const g = c.createRadialGradient(w * 0.5, w * 0.5, 0, w * 0.5, w * 0.5, w * 0.5);
    g.addColorStop(0, "#ffe9bfd9");
    g.addColorStop(0.62, "#ffd59a30");
    g.addColorStop(1, "#ffe8c000");
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
    c.restore();
  });
  const steam = Array.from({ length: 5 }, () => {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: mist,
        opacity: 0.3,
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
      }),
    );
    group.add(s);
    return s;
  });
  return (p: Play) => {
    const s = p.story;
    const b = s.before;
    group.visible = s.chapter === "date" && !s.hours.inside && !s.round && b.showThird;
    if (!group.visible) return;
    // Still in the phone, then a small ceramic wobble as the saucer
    // touches the wood. The cup stays the same size between views.
    const impact = b.photoCup ? 0 : Math.sin(29 * b.cupAge) * Math.exp(-8.9 * b.cupAge);
    group.scale.setScalar(0.896);
    group.rotation.z = impact * 0.071;
    group.position.y = 0.81 + 0.01 * Math.abs(impact);
    steam.forEach((q, i) => {
      const t = (p.clock * 0.68 + 0.199 * i) % 1;
      q.position.set(
        0.016 * Math.cos(4 * t + i),
        0.174 + t * 0.29,
        0.024 * Math.sin(p.clock * 2.68 + 4 * t + i),
      );
      q.scale.set(0.07 + 0.058 * t, 0.18 + 0.073 * t, 1);
      q.material.opacity = (1 - t) * (b.photoCup ? 0.127 : ramp(b.cupAge / 0.28) * 0.381);
    });
  };
}
