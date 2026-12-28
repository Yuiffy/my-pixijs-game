import * as T from "three";
import { clamp } from "./plan";
import { bright, paint, pi, scene } from "./art";
import { seats } from "./echoes";
import { drawingAtDinner } from "./weddingKin";
import { Steam } from "./insideSteam";
import { familyPage } from "./insideCrayon";
import { handOver } from "./insideBadge";
import type { Play } from "./play";
import type { cast } from "./cast";

type Person = ReturnType<typeof cast>;

function broth() {
  const map = paint(192, 192, (c, w, h) => {
    const base = c.createRadialGradient(117, 73, 9, 96, 96, 98);
    base.addColorStop(0, "#f6c56e");
    base.addColorStop(0.76, "#ce8441");
    base.addColorStop(0.99, "#965020");
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 71; i++) {
      const a = i * 2.41;
      const r = 5 + Math.sqrt((i * 0.74) % 1) * 77;
      const oil = i > 14;
      const size = oil ? 0.71 + (2.32 * ((5 * i) % 8)) / 8 : 5.48;
      c.fillStyle = oil ? "#ffdc79a1" : i % 4 ? "#5c802e" : "#ad4022";
      c.strokeStyle = oil ? "#ffe49792" : "#e6c573";
      c.lineWidth = oil ? 0.5 : 1.16;
      c.beginPath();
      c.ellipse(96 + r * Math.cos(a), 96 + r * Math.sin(a), size, size * 0.65, a * 0.76, 0, 2 * pi);
      c.fill();
      c.stroke();
    }
  });
  return new T.MeshBasicMaterial({ map });
}

function vessel(bowl: boolean) {
  const group = new T.Group();
  const profile = bowl
    ? [
        [0.002, -0.049],
        [0.046, -0.047],
        [0.05, -0.028],
        [0.071, -0.01],
        [0.089, 0.035],
        [0.086, 0.038],
        [0.076, 0.013],
      ]
    : [
        [0.002, -0.045],
        [0.025, -0.044],
        [0.029, -0.034],
        [0.041, 0.043],
        [0.036, 0.046],
        [0.032, 0.019],
      ];
  const geometry = new T.LatheGeometry(
    profile.map(([x, h]) => new T.Vector2(x, h)),
    24,
  );
  const tint = new T.Color();
  const colors: number[] = [];
  const point = geometry.getAttribute("position");
  for (let i = 0; i < point.count; i++) {
    const a = Math.atan2(point.getX(i), point.getZ(i));
    tint.setHex(bowl ? 0xecdbb9 : 0x89331c).multiplyScalar(0.68 + 0.27 * Math.cos(a - 0.8));
    colors.push(tint.r, tint.g, tint.b);
  }
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  group.add(new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
  const rim = new T.Mesh(
    new T.TorusGeometry(bowl ? 0.088 : 0.04, 0.0023, 6, 25),
    bright(bowl ? 0x265c62 : 0xebad5e),
  );
  rim.rotation.x = pi / 2;
  rim.position.y = bowl ? 0.035 : 0.044;
  const tea = new T.Mesh(new T.CircleGeometry(bowl ? 0.078 : 0.037, 25), bowl ? broth() : bright(0x5d2212));
  tea.position.y = 0.022;
  tea.rotation.x = -pi / 2;
  group.add(tea, rim);
  return group;
}

// A cup, two bowls and a drawing, never attached to the camera. Their far end
// follows the guest's animated hand in world space, even during a nod.
export function serveGuest(family: Person[]) {
  const page = new T.Mesh(
    new T.PlaneGeometry(0.336, 0.224, 12, 4),
    new T.MeshBasicMaterial({ map: familyPage(), color: 0xffe2bc, side: T.DoubleSide }),
  );
  const points = page.geometry.getAttribute("position");
  for (let k = 0; k < points.count; k++) {
    const x = points.getX(k);
    points.setZ(k, -0.159 * Math.abs(x) + 0.412 * x * x);
  }
  scene.add(page);
  const cup = vessel(false);
  scene.add(cup);
  const sample = vessel(true);
  const steam = new Steam();
  steam.add(0, 0.028, 0, 0.216);
  steam.mount(sample);
  const bowls = seats.flatMap((seat, i) => {
    if (seat.pad !== 2) return [];
    const bowl = sample.parent ? sample.clone() : sample;
    scene.add(bowl);
    return [{ bowl, i }];
  });
  const direction = new T.Vector3();
  return (p: Play) => {
    const { visit } = p.side;
    const helper = family[visit.helper];
    const shown = p.region === 6 && !!helper?.root.visible;
    const t = (1 - visit.toast) / 0.38;
    const drawing = drawingAtDinner(visit);
    page.visible = shown && visit.place === 2 && drawing;
    cup.visible = shown && visit.place === 1 && t < 1.08;
    steam.time(p.clock);
    if (page.visible) {
      if (seats[visit.helper].x > 0) {
        helper.device.getWorldPosition(page.position);
        page.position.add(direction.set(0.072, 0.091, 0.018).applyQuaternion(helper.root.quaternion));
      } else {
        page.position.set(-0.018, -0.087, 0.012);
        helper.leftHand.localToWorld(page.position);
        page.position.add(direction.set(-0.077, 0.093, 0.016).applyQuaternion(helper.root.quaternion));
      }
      const face = Math.atan2(p.x - page.position.x, p.z - page.position.z);
      const lean = helper.root.rotation.y - face;
      page.rotation.set(-0.25, face + Math.sin(lean) * 0.37, -0.11 + 0.051 * visit.toast, "YXZ");
      handOver(p, page, clamp(t / 1.07), 0.39);
    }
    for (const { bowl, i } of bowls) {
      const taken = visit.helper === i;
      const parent = family[i];
      bowl.visible = !drawing && parent.root.visible && (!taken || t < 1.55);
      if (!bowl.visible) continue;
      parent.device.getWorldPosition(bowl.position);
      bowl.position.y += 0.072;
      bowl.rotation.set(0, 0, 0);
      if (taken) {
        handOver(p, bowl, 1 - clamp(t / 1.55), 0.357);
        // The hot bowl stays level as it leaves the parent's hand.
        bowl.rotation.set(0, 0, 0);
        bowl.position.y -= 0.064 * clamp((t - 0.39) / 0.46) + 0.164 * clamp((t - 1.19) / 0.35);
      }
    }
    if (cup.visible) {
      cup.position.set(0.058, -0.084, 0.021);
      helper.rightHand.localToWorld(cup.position);
      direction.set(visit.hand.x, visit.hand.y, visit.hand.z);
      cup.position.add(direction.sub(cup.position).normalize().multiplyScalar(0.081));
      cup.rotation.set(0, 0, 0);
      handOver(p, cup, clamp(t / 0.407) * clamp((1.08 - t) / 0.685));
      cup.position.y -= 0.161 * clamp((t - 0.842) / 0.238);
    }
  };
}
