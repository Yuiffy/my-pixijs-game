import { InsideSectors } from "./insideSight";
import * as T from "three";
import { ownResources } from "./firstFrame";
import {
  box,
  fixed,
  paint,
  light,
  pi,
  plane,
  scene,
  tube,
} from "./art";
import { trainWatch, carriageLights } from "./trainSight";
import { trainNight } from "./trainNight";
import { trainScreens } from "./trainScreens";
import { trainKeepsake, type Pages } from "./trainKeepsake";
import { block, walls } from "./plan";
import type { Play } from "./play";

const base = -7.2;
const steel = 0x99abaa;
export function blackOut(pages: Pages) {
  const sectors = new InsideSectors();
  const ride = sectors.collect("car", [-18.35, 18.35, 73.05, 76.95], () => coach(pages));
  return (p: Play) => ride(p, sectors.update(p));
}
function coach(pages: Pages) {
  const folio = trainKeepsake(pages);
  const grips: T.Vector3[] = [];
  const passage = trainGlass();
  const maps = [0, 1, 2, 3].map(stripMap);
  const cards: T.Mesh[] = [];
  let showing = 0;
  const seats = [-16, -12, -9, -6, -3, 0, 3, 6, 9, 12, 16];
  for (const s of [-1, 1]) {
    trimCar(s);
    endDoor(s);
    const z = 75 + s * 1.47;
    tube(
      -17.95,
      base + 2.34,
      75 + s * 0.82,
      17.95,
      base + 2.34,
      75 + s * 0.82,
      0.038,
      steel,
    );
    for (let j = -17; j < 18; j++) {
      const x = j + 0.35;
      if (Math.abs(x + s * 14) < 1.78) continue;
      box(x, base + 0.45, z, 0.965, 0.15, 0.73, 0x527889);
      box(
        x,
        base + 0.82,
        z + 0.27 * s,
        0.971,
        0.67,
        0.1,
        0x678991,
        5,
        0,
        0,
        s * 0.14,
      );
      seatShell(x, s);
      block(x - 0.5, x + 0.5, z - 0.36, z + 0.36, 1.12);
      tube(
        x,
        base + 2.34,
        75 + s * 0.82,
        x,
        base + 2.04,
        75 + s * 0.82,
        0.026,
        0x25484e,
      );
      grips.push(new T.Vector3(x, base + 1.99, 75 + s * 0.82));
    }
    for (const x of [-16, -11, -6, -3, 3, 6, 11, 16]) {
      tube(x, base, 75 + s * 0.99, x, base + 2.87, 75 + s * 0.99, 0.034, steel);
      if (Math.abs(x + s * 14) > 2.6) {
        box(x, base + 2.44, 75 + s * 1.86, 2.74, 0.469, 0.051, 0x375352);
        cards.push(plane(maps[0], x, base + 2.44, 75 + s * 1.83, 2.69, 0.42, s > 0 ? pi : 0));
      }
    }
  }
  // All of the route cards share the same set of four strips.
  ownResources(cards[0], ...maps.map(material => material.map!));
  const sway = straps(grips);
  for (const x of seats) light(x, base + 2.81, 75, 0xd7e7f2, 2.45);
  const screens = trainScreens(pages);
  const lights = carriageLights();
  const monitors = [9, 0, -9].map((x, i) => {
    block(x - 0.38, x + 0.38, 75.58, 76.24, 1.57);
    return trainWatch(i);
  });
  return (p: Play, active: boolean) => {
    if (!active) return;
    passage(p);
    folio(p);
    const stage = screens(p);
    if (stage !== showing) {
      showing = stage;
      for (const sign of cards) sign.material = maps[stage];
    }
    lights(p);
    sway(p);
    for (const monitor of monitors) monitor(p);
  };
}

// The metalwork and the seat shell go into the existing static batches.
// The original box underneath each shell still defines its collision shape.
function seatShell(x: number, s: number) {
  const rows = [
    [1.142, 0.421],
    [1.099, 0.442],
    [1.091, 0.491],
    [1.109, 0.536],
    [1.167, 0.544],
    [1.293, 0.541],
    [1.526, 0.539],
    [1.591, 0.545],
    [1.616, 0.582],
    [1.627, 0.699],
    [1.66, 0.907],
    [1.688, 1.091],
    [1.704, 1.142],
    [1.737, 1.161],
    [1.794, 1.161],
  ];
  const g = new T.PlaneGeometry(0.957, 1, 9, rows.length - 1);
  const v = g.getAttribute("position");
  for (let k = 0; k < v.count; k++) {
    const dx = v.getX(k);
    const i = Math.round((0.5 - s * v.getY(k)) * (rows.length - 1));
    const edge = Math.min(1, Math.abs(dx / 0.477)) ** 4;
    const lip =
      0.023 * edge * Math.min(1, i * 0.5, (rows.length - 1 - i) * 0.5);
    const [d, y] = rows[i];
    v.setXYZ(
      k,
      x + dx,
      base + y + (i < 8 ? lip : 0),
      75 + s * (d - (i > 6 ? lip : 0)),
    );
  }
  g.computeVertexNormals();
  fixed(g, 0x72969e, 5);
  box(x, base + 0.205, 75 + s * 1.548, 0.937, 0.335, 0.486, 0x304c57);
  box(x, base + 0.367, 75 + s * 1.298, 0.938, 0.034, 0.082, steel);
  box(x, base + 0.116, 75 + s * 1.299, 0.927, 0.064, 0.032, 0x23333e);
  box(x, base + 2.318, 75 + s * 0.823, 0.092, 0.084, 0.084, 0x44585a);
  box(x, base + 2.106, 75 + s * 0.821, 0.094, 0.049, 0.062, 0x8c9289);
}

function stripMap(stage: number) {
  const map = paint(1024, 160, (c, w, h) => {
    c.fillStyle = "#b0bfaf";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#273b3e";
    c.fillRect(0, 0, 173, h);
    c.fillStyle = "#e1cb88";
    c.font = "bold 34px Microsoft YaHei";
    c.fillText(stage ? "成家方向" : "朱村方向", 16, 63);
    c.font = "bold 24px sans-serif";
    c.fillText(stage ? "→  1804" : "→  Zhucun", 17, 108);
    c.fillStyle = "#476a66";
    c.fillRect(174, 76, 850, 9);
    c.fillStyle = "#0e6264";
    c.fillRect(551, 76, 427, 9);
    c.fillStyle = "#0c4d56";
    c.fillRect(189, 10, 5, 140);
    const names = [
      stage > 0 ? ["订婚", "正月初六"] : ["棠下", "Tangxia"],
      stage > 1 ? ["婚房", "云岸里"] : ["黄村", "Huangcun"],
      stage > 2 ? ["添丁", "来年春天"] : ["朱村", "Zhucun"],
    ];
    c.textAlign = "center";
    names.forEach(([cn, en], k) => {
      const x = 315 + 268 * k;
      c.fillStyle = stage > k ? "#951e13" : "#243f3f";
      c.font = "bold 37px Microsoft YaHei";
      c.fillText(cn, x, 54);
      c.font = "23px sans-serif";
      c.fillText(en, x, 134);
      c.beginPath();
      c.arc(x, 80, 14, 0, 2 * pi);
      c.fill();
      c.beginPath();
      c.arc(x, 80, 8, 0, 2 * pi);
      c.fillStyle = k === (stage ? stage - 1 : 1) ? "#ffd671" : "#d4eadc";
      c.fill();
    });
    c.fillStyle = "#123e41";
    c.fillRect(0, h - 9, w, 9);
    c.strokeStyle = "#194d50";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(963, 65);
    c.lineTo(976, 80);
    c.lineTo(963, 95);
    c.stroke();
  });
  return new T.MeshBasicMaterial({ map, color: 0xc6d3d7 });
}

function endDoor(side: number) {
  const slab = (x: number, y: number, z: number, width: number, h: number, d: number, color: number) => {
    box(x * side, base + y, 75 + z, d, h, width, color);
  };
  slab(17.957, 1.43, 0, 3.71, 2.854, 0.067, 0x9daead);
  slab(17.902, 1.16, 0, 1.286, 2.306, 0.052, 0x21323a);
  slab(17.865, 1.141, 0, 1.156, 2.247, 0.036, 0x84979a);
  slab(17.842, 1.609, 0, 0.834, 0.876, 0.032, 0x303e42);
  slab(17.819, 1.611, 0, 0.776, 0.82, 0.023, 0x111e24);
  slab(17.78, 1.007, 0.431, 0.061, 0.177, 0.079, 0x455252);
  slab(17.751, 1.023, 0.363, 0.161, 0.028, 0.027, steel);
  for (const z of [-1.19, 1.19]) {
    slab(17.9, 1.32, z, 0.952, 0.152, 0.051, 0x26656c);
    slab(17.849, 1.225, z, 0.233, 0.354, 0.052, 0x273c43);
    slab(17.817, 1.245, z, 0.128, 0.121, 0.017, 0xb53c24);
    for (let i = 0; i < 9; i++) slab(17.894, 0.175 + i * 0.043, z, 0.613, 0.024, 0.043, 0x334246);
  }
  box(-14 * side, base + 0.022, 75 + 1.705 * side, 2.566, 0.026, 0.179, steel);
  for (const dx of [-1.253, 1.253]) {
    const x = -14 * side + dx;
    box(x, base + 1.222, 75 + side * 1.797, 0.091, 2.441, 0.098, 0x354855);
    box(x, base + 1.289, 75 + side * 1.737, 0.031, 1.847, 0.018, 0xc9ab58);
  }
}

function trimCar(s: number) {
  const edge = 75 + 1.83 * s;
  for (const x of [-15, -9, -3, 3, 9, 15]) {
    for (const [height, depth, width, color] of [
      [2.699, 1.712, 0.213, 0x87958c],
      [2.759, 1.608, 0.091, 0x617979],
      [2.816, 1.416, 0.123, 0x24404a],
      [2.854, 1.264, 0.236, 0xb4c2bd],
      [2.922, 0.714, 0.868, 0xa1afac],
    ]) {
      box(x, base + height, 75 + s * depth, 5.99, 0.091, width, color);
    }
    for (let k = 0; k < 5; k++) {
      box(
        x,
        base + 2.817,
        75 + s * (1.156 + 0.041 * k),
        5.91,
        0.016,
        0.018,
        0x334e53,
      );
    }
    const pillar = x === -3 ? 0 : x;
    if (Math.abs(pillar) === 9 || pillar === 0) {
      box(pillar, base + 2.397, edge, 0.535, 0.294, 0.028, 0x74918e);
      for (let k = 0; k < 5; k++) box(
          pillar,
          base + 2.323 + 0.035 * k,
          edge - s * 0.019,
          0.388,
          0.013,
          0.012,
          0x22393c,
        );
    }
  }
  for (const x of [-16, -11, -6, -3, 3, 6, 11, 16]) {
    const z = 75 + s * 0.99;
    for (const y of [0.013, 0.524, 2.329, 2.833]) {
      tube(x, base + y, z, x, base + y + 0.056, z, 0.053, 0x748e89);
    }
    tube(x, base + 2.282, z, x, base + 2.337, 75 + s * 0.82, 0.027, steel);
  }
}

// Both strips of glass share one draw. The tunnel reflections shift with
// the player's viewing angle. A passing train is visible for the exact
// blackout interval used by the game logic.
function trainGlass() {
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (const wall of walls) {
    if (wall.kind !== "car") continue;
    const s = wall.n > 75 ? 1 : -1;
    const a = pos.length / 3;
    for (const v of [0, 1]) {
      for (const x of [wall.l, wall.r]) {
        pos.push(x, base + 1.172 + 0.896 * v, 75 + s * (s > 0 ? 1.874 : 1.861));
        uv.push((x - wall.l - 0.36) / 2.25, v);
      }
    }
    index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    const mid = (wall.l + wall.r) * 0.5;
    const d = wall.r - wall.l;
    for (const y of [1.154, 2.088]) {
      box(mid, base + y, 75 + s * 1.855, d, 0.049, 0.039, 0x546967);
      box(mid, base + y + 0.012, 75 + s * 1.83, d, 0.012, 0.017, steel);
    }
    for (let x = wall.l + 0.36; x < wall.r; x += 2.25) {
      for (const dx of [-0.078, 0.078]) {
        box(x + dx, base + 1.622, 75 + s * 1.85, 0.018, 0.929, 0.033, 0x314349);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  const { material, update } = trainNight();
  scene.add(new T.Mesh(geometry, material));
  return update;
}

function straps(positions: T.Vector3[]) {
  const geometry = new T.TorusGeometry(0.098, 0.021, 8, 18);
  const norm = geometry.getAttribute("normal");
  const vertexColor = [];
  const amber = new T.Color(0xd3a653);
  for (let i = 0; i < norm.count; i++) {
    const k = 0.652 + 0.326 * norm.getY(i) + 0.156 * norm.getZ(i);
    vertexColor.push(amber.r * k, amber.g * k, amber.b * k);
  }
  geometry.setAttribute("color", new T.Float32BufferAttribute(vertexColor, 3));
  const material = new T.MeshBasicMaterial({ vertexColors: true });
  const handles = new T.InstancedMesh(geometry, material, positions.length);
  handles.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const grip = new T.Object3D();
  scene.add(handles);
  return (p: Play) => {
    const flutter = p.lightsOut ? 0.146 : 0.023;
    positions.forEach((at, i) => {
      const roll = flutter * Math.sin(4.36 * p.clock + 0.58 * at.x + i * 0.309);
      grip.rotation.set(roll * 0.47, 0.22 * Math.sin(at.x * 13), roll);
      grip.position.copy(at);
      grip.position.x += 0.094 * Math.sin(roll);
      grip.position.z -= 0.047 * Math.sin(roll);
      grip.updateMatrix();
      handles.setMatrixAt(i, grip.matrix);
    });
    handles.instanceMatrix.needsUpdate = true;
  };
}
