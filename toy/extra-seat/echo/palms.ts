import * as T from "three";
import { pi, vec } from "./art";
import { palmKit, type PalmKit, type Knot, skin as skinTone } from "./palmKit";
import { toastGrip } from "./toastGrip";
import { gripPose } from "./gestureGrip";
import { openPose } from "./gestureOpen";
import { foldedRedUmbrella } from "./reunionUmbrella";
import { reunionActions } from "./reunionPlan";
import { dist } from "./plan";
import type { Play } from "./play";
import { ramp } from "./walker";
import { replyDuration } from "./stationWave";

// The exposed wrist and cuff overlap in all three poses. Keep the same
// charcoal knit, folded ribbing and warm edging as the wrist at the tea table.
function sleeve(k: PalmKit, closed: boolean) {
  const end = closed ? vec(83, -74, 101) : vec(21, -32, 104);
  const dir = (closed ? vec(229, -308, 256) : vec(114, -170, 293)).sub(end).normalize();
  const section = (t: number, a: number, b: number): Knot => [
    end.x + dir.x * t,
    end.y + dir.y * t,
    end.z + dir.z * t,
    a,
    b,
  ];
  const join: Knot[] = closed
    ? [
        [54, -26, 37, 22, 28],
        [60, -35, 49, 25, 31],
        [69, -52, 72, 25.9, 30.7],
      ]
    : [
        [12, -14, 55, 28, 20],
        [16, -20, 72, 31, 23],
        [19, -26, 89, 31.5, 22.4],
      ];
  k.tube([...join, section(4, 31.3, 27), section(37, 34, 33), section(69, 34, 35)], skinTone, 32);
  const wool = 0x273738;
  const rib = 0x384747;
  k.tube(
    [
      section(-1, 32, 26),
      section(-1.4, 37, 33),
      section(1, 40, 36),
      section(5, 40.1, 36.5),
      section(16, 40, 37),
      section(31, 42, 39),
      section(47, 43, 40),
      section(49, 42, 39),
    ],
    rib,
    48,
  );
  for (const t of [3, 8, 33, 41]) {
    const a = t < 20 ? 40 : 42.5;
    k.tube(
      [section(t - 1.1, a - 0.4, a - 3.8), section(t, a + 1.1, a - 2.5), section(t + 1, a - 0.3, a - 3.5)],
      t === 8 || t === 41 ? 0x65736b : wool,
      36,
    );
  }
  const cloth = k.tube(
    [
      section(37, 38, 36),
      section(40, 45, 42),
      section(47, 49, 46),
      section(53, 48, 45),
      section(76, 48.4, 45.1),
      section(103, 52, 49),
      section(129, 50, 47),
      section(180, 56, 54),
      section(253, 63, 58),
      section(318, 64, 62),
    ],
    wool,
    36,
  );
  const pos = cloth.attributes.position;
  const normals = cloth.attributes.normal;
  for (let n = 0; n < pos.count; n++) {
    const a = ((n % 36) * Math.PI) / 18;
    const t = cloth.attributes.uv.getY(n);
    const crumple =
      0.0018 * Math.sin(5 * a + 8 * t) +
      0.0014 * Math.cos(7 * a - 5 * t) +
      0.0029 * Math.sin(37 * t + Math.cos(a * 3) + 0.62 * Math.sin(4 * a)) * Math.exp(-9 * (t - 0.3) ** 2);
    pos.setXYZ(
      n,
      pos.getX(n) + normals.getX(n) * crumple,
      pos.getY(n) + normals.getY(n) * crumple,
      pos.getZ(n) + normals.getZ(n) * crumple,
    );
  }
  cloth.computeVertexNormals();
}

const palms = new Map<string, T.Mesh>();
function hands(closed: boolean, waving = false) {
  const key = closed ? "grip" : waving ? "wave" : "basin";
  let palm = palms.get(key);
  if (!palm) {
    const k = palmKit();
    if (closed) gripPose(k);
    else openPose(k, waving);
    sleeve(k, closed);
    palm = k.bake();
    palms.set(key, palm);
  }
  return palm.clone();
}

export const grasp = () => hands(true);
export function raisingCup() {
  const k = palmKit();
  toastGrip(k);
  sleeve(k, true);
  return k.bake();
}

export function dailyGestures(camera: T.Camera) {
  const right = hands(false);
  const left = right.clone();
  const wave = hands(false, true);
  wave.scale.setScalar(0.31);
  camera.add(wave);
  left.scale.x = -1;
  const closed = grasp();
  const red = foldedRedUmbrella();
  const hold = new T.Group();
  hold.add(red, closed);
  const splash = new T.Group();
  const bead = new T.SphereGeometry(1, 7, 5);
  const pearl = new T.MeshBasicMaterial({
    color: 0xcde4f5,
    transparent: true,
    opacity: 0.41,
    depthWrite: false,
  });
  for (let i = 0; i < 31; i++) splash.add(new T.Mesh(bead, pearl));
  camera.add(right, left, hold, splash);
  return (p: Play) => {
    const s = p.story;
    const home = s.homeLife;
    // Only raise the arm if the player chooses to return the wave.
    const reply = p.walk.farewell;
    wave.visible = p.together && reply > 0.52;
    if (wave.visible) {
      const time = replyDuration - reply;
      const raised = ramp(time / 0.38) * ramp((reply - 0.52) / 0.49);
      const tilt = Math.sin(8.17 * time) * raised;
      wave.position.set(0.278 - 0.039 * raised + 0.018 * tilt, -0.46 + 0.404 * raised, -0.461);
      wave.position.multiplyScalar(wave.scale.x);
      wave.rotation.set(0.61 + 0.69 * raised, -0.075, 0.12 - 0.26 * tilt, "ZXY");
    }
    const wet = home.sink;
    const age = 3 - wet;
    const h =
      ramp((age - 0.19) / 0.86) *
      ramp((wet - 0.67) / 0.81) *
      ramp((1.9 - dist(p, reunionActions.sink)) / 0.61);
    right.visible = h > 0.02;
    left.visible = right.visible;
    splash.visible = right.visible;
    if (right.visible) {
      for (const sign of [-1, 1]) {
        const palm = sign > 0 ? right : left;
        palm.position.set(
          sign * (0.061 + 0.035 * (1 - h)),
          -0.347 + 0.243 * h + 0.004 * Math.cos(age * 8 + sign),
          -0.42 + 0.094 * h,
        );
        palm.rotation.set(0.16 + 0.43 * h, -sign * 0.073, sign * 0.322);
      }
      splash.children.forEach((o, i) => {
        const a = (age * 1.67 + i * 0.391) % 1;
        o.position.set(
          0.094 * Math.sin(i * 3.785) * a,
          -0.308 + 0.295 * h + 0.114 * a - 0.22 * a * a,
          -0.342 + 0.121 * a + 0.029 * Math.sin(i),
        );
        o.scale.set(0.0021, 0.0032 + 0.003 * a, 0.0021);
      });
    }
    // A glimpse at the door and again when she comes into view on the last bridge.
    const hook = home.pickup;
    const sway = p.walking * Math.sin(p.stride * 4.4);
    const carrying = s.last && !s.kind && home.umbrella && !s.chase;
    const lift = s.second
      ? ramp((1.79 - hook) / 0.38) * ramp(hook / 0.64)
      : carrying
        ? ramp((s.time - 0.13) / 0.53)
        : 0;
    hold.visible = lift > 0.003;
    if (hold.visible) {
      hold.position.set(
        0.287 + 0.073 * (1 - lift) + 0.007 * sway,
        -0.55 + lift * (carrying ? 0.337 : 0.411) + 0.012 * sway,
        -0.48 + 0.018 * Math.sin(p.clock),
      );
      hold.rotation.set(0.071 + 0.045 * sway, -0.13, -0.1 - 0.106 * Math.sin(p.clock * 0.6));
      red.rotation.set(-pi * 0.618 - 0.14 * (1 - lift), 0.21, 0.689, "YXZ");
      red.rotateY(0.55);
      // Carry with the thumb towards the crook. The fingers stay wrapped
      // around the handle as the folded canopy swings away from the body.
      const up = vec(0, -1, 0).applyQuaternion(red.quaternion);
      const side = vec(0, 0, 0)
        .crossVectors(up, vec(0, 0, 1))
        .normalize();
      const back = vec(0, 0, 0).crossVectors(side, up);
      closed.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side, up, back));
    }
  };
}
