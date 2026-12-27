import * as T from 'three';
import { basic, std } from './materials';
import type { mall } from './mall';
import { shops, retailLanes } from './tunnel';
import { concourse } from './underground-concourse';
import { concourseHeight as roof } from './concourse-plan';
import { retailAtlas, porcelain, ceiling, tenants } from './underground-retail-art';

type Shop = (typeof shops)[number];
type Street = Parameters<typeof mall>;
const district = { south: 0, east: 1, west: 2 };
const pi = Math.PI;
const floor = -5.99;

// Select a frontage in a stable order without repeating a shop name within
// the opposite row. Keep clothing prevalent in the south arm of the T.
function tenantList() {
  const used: number[] = [];
  for (const s of shops) {
    let best = -Infinity;
    let chosen = 0;
    for (let i = 0; i < tenants.length; i++) {
      const kind = tenants[i][4];
      let score = Math.cos((i * 23 + s.x * 5 + s.z * 0.5) * 19.73);
      if (
        (s.district === 'south' && kind < 4) ||
        (s.district === 'east' && kind >= 4 && kind <= 8) ||
        (s.district === 'west' && kind > 8)
      ) score += 0.81;
      used.forEach((old, j) => {
        const d2 = (s.x - shops[j].x) ** 2 + (s.z - shops[j].z) ** 2;
        if (old === i) score -= 1 + Math.max(0, 1 - d2 / 1600) * 6;
        else if (tenants[old][4] === kind) score -= Math.max(0, 1 - d2 / 370) * 6;
      });
      if (score > best) {
        best = score;
        chosen = i;
      }
    }
    used.push(chosen);
  }
  return used;
}

export function retail(...[cube, quad, pool, put]: Street) {
  const atlas = retailAtlas();
  const tiles = porcelain();
  const plaster = ceiling();
  const shell = std('#e3d6be');
  const dark = std('#3b302f');
  const gold = std('#ac8a59');
  const trim = basic('#ccc2ae');
  const inlay = basic('#665954');
  const strip = basic('#fff4d7');
  const lamp = basic('#fffef8');
  const clothes = ['#b95d67', '#ceb27d', '#4c6a6f', '#446394', '#e6d1a8', '#958694'].map((s) => std(s));

  function plane(x: number, y: number, z: number, w: number, d: number, yaw: number, down = false) {
    const panel = new T.PlaneGeometry(w, d)
      .rotateX(down ? pi / 2 : -pi / 2)
      .rotateY(yaw)
      .translate(x, y, z);
    const uv = panel.getAttribute('uv');
    const p = panel.getAttribute('position');
    for (let i = 0; i < 4; i++) {
      if (down) uv.setY(i, (uv.getY(i) * d) / 4);
      else uv.setXY(i, p.getX(i) / 3.6, -p.getZ(i) / 3.6);
    }
    put(panel, down ? plaster : tiles);
  }

  // Garments hang on a bust in the display niche. Turn its shoulders into
  // the entrance so a skirt never projects into the walking line.
  function gown(s: Shop, side: number, index: number, kind: number, display: boolean) {
    const angle = s.yaw - side * (display ? 1.14 : 0.25);
    const offset = display ? s.w / 2 - 0.348 : s.w * 0.253;
    const setback = display ? 1.405 : 0.33;
    const x = s.x + Math.sin(s.yaw) * setback + Math.cos(s.yaw) * side * offset;
    const z = s.z + Math.cos(s.yaw) * setback - Math.sin(s.yaw) * side * offset;
    const height = kind === 9 ? 0.74 : 1;
    const skirt = kind === 0 || kind === 1 || kind === 11;
    const at = (g: T.BufferGeometry, m: T.Material) => put(
        g
          .scale(height * 0.89, height, height * 0.92)
          .rotateY(angle)
          .translate(x, floor, z),
        m,
      );
    const column = (m: T.Material, t: number, b: number, y: number, h: number) => at(new T.CylinderGeometry(t, b, h, 10).scale(1, 1, 0.69).translate(0, y, 0), m);
    column(dark, 0.18, 0.21, 0.05, 0.09);
    column(gold, 0.018, 0.019, 0.455, 0.82);
    column(trim, 0.067, 0.084, 1.526, 0.162);
    column(gold, 0.05, 0.073, 1.617, 0.036);
    const shape = [
      [skirt ? 0.305 : 0.186, skirt ? 0.354 : 0.591],
      [skirt ? 0.3 : 0.183, 0.653],
      [0.178, 0.861],
      [0.134, 1.018],
      [0.184, 1.259],
      [0.197, 1.388],
      [0.083, 1.473],
      [0.07, 1.518],
    ];
    const garment = new T.LatheGeometry(
      shape.map(([r, y]) => new T.Vector2(r, y)),
      14,
    );
    const p = garment.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const r = skirt && p.getY(i) < 0.83 && Math.floor(i / shape.length) % 2 === 0 ? 1.11 : 1;
      p.setXYZ(i, p.getX(i) * r, p.getY(i), p.getZ(i) * r * 0.55);
    }
    garment.computeVertexNormals();
    at(garment, clothes[index % clothes.length]);
    column(kind === 1 ? dark : gold, 0.142, 0.146, 1.022, 0.055);
    for (const k of [-1, 1]) {
      const sleeve = new T.CylinderGeometry(0.075, 0.077, skirt ? 0.26 : 0.49, 7);
      at(sleeve.rotateZ(k * 0.32).translate(k * 0.178, skirt ? 1.28 : 1.16, 0), clothes[index % clothes.length]);
    }
  }

  function shop(s: Shop, n: number, i: number) {
    const { yaw, w } = s;
    const dx = Math.sin(yaw);
    const dz = Math.cos(yaw);
    const at = (side: number, y: number, front: number): [number, number, number] => [
      s.x + dx * front + dz * side,
      floor + y,
      s.z + dz * front - dx * side,
    ];
    const box = (m: T.Material, side: number, y: number, front: number, width: number, h: number, d: number) => cube(m, ...at(side, y, front), width, h, d, yaw);
    const kind = tenants[n][4];
    const clothesShop = kind < 4 || kind === 9 || kind === 11;
    const metal = n % 4 === 1 ? dark : n % 4 === 0 ? trim : gold;
    const lining = n % 4 === 2 ? gold : shell;
    const margin = w * 0.5 - 0.16;
    const [x, , z] = at(0, 0, 1);
    plane(x, floor, z, w - 0.19, 2, yaw);
    if (s.specialty) return;
    box(trim, 0, 4.04, 1, w - 0.12, 1.5, 2);
    box(strip, 0, 3.285, 0.66, w - 0.59, 0.033, 0.088);
    quad(atlas.signs, ...at(0, 1.605, 0.169), w - 0.24, 3.205, yaw, ...atlas.stock(kind));
    for (const k of [-1, 1]) {
      // Side returns, wall glazing beads and illuminated jambs.
      const u = k * margin;
      const normal = yaw - (k * pi) / 2;
      box(lining, u, 1.65, 1.05, 0.085, 3.3, 1.91);
      const [rx, ry, rz, rw] = atlas.stock(kind);
      quad(
        atlas.signs,
        ...at(u - k * 0.061, 1.66, 0.96),
        1.44,
        2.65,
        normal,
        rx * 0.32,
        ry * 0.87,
        rz + rx * (k < 0 ? 0 : 0.662),
        rw + ry * 0.065,
      );
      box(metal, u, 1.664, 1.897, 0.228, 3.34, 0.247);
      box(strip, u - k * 0.095, 1.98, 2.022, 0.028, 2.63, 0.021);
      box(dark, u, 0.172, 1.887, 0.241, 0.336, 0.27);
    }
    const side = i % 3 === 1 ? 1 : -1;
    const display = w >= 5;
    const trimX = side * (margin - 0.068);
    quad(atlas.signs, ...at(trimX, 1.945, 2.043), 0.168, 1.383, yaw, ...atlas.sticker(kind));
    if (clothesShop) {
      gown(s, side, n, kind, display);
      // The bottom drawer projects to the edge of the physical back shelf.
      box(metal, 0, 0.185, 0.3, w - 0.347, 0.37, 0.318);
      box(inlay, 0, 0.336, 0.455, w - 0.342, 0.031, 0.041);
      box(trim, 0, 2.813, 0.277, w - 0.361, 0.065, 0.255);
      box(strip, 0, 2.772, 0.31, w - 0.413, 0.028, 0.047);
    } else {
      box(metal, 0, 0.487, 0.298, w - 0.48, 0.91, 0.298);
      quad(atlas.signs, ...at(0, 0.502, 0.455), w - 0.507, 0.758, yaw, ...atlas.fluted);
      box(trim, 0, 0.986, 0.302, w - 0.42, 0.098, 0.349);
      box(strip, 0, 0.927, 0.466, w - 0.48, 0.04, 0.021);
      const pos = -side * 0.247 * w;
      box(dark, pos, 1.069, 0.334, 0.283, 0.062, 0.128);
      box(dark, pos, 1.18, 0.325, 0.047, 0.237, 0.044);
      box(dark, pos, 1.287, 0.373, 0.485, 0.124, 0.049);
      quad(atlas.signs, ...at(pos, 1.291, 0.405), 0.452, 0.082, yaw, ...atlas.till);
      if (display) {
        // Small illuminated poster, aligned to the same floor space as the bust.
        const u = side * (w / 2 - 0.32);
        const angle = yaw - (side * pi) / 2;
        box(dark, u, 0.056, 1.42, 0.35, 0.111, 0.54);
        box(metal, u, 0.874, 1.42, 0.142, 1.514, 0.506);
        for (const k of [-1, 1]) {
          quad(
            atlas.signs,
            ...at(u - k * side * 0.083, 1.067, 1.42),
            0.446,
            0.305,
            angle + (k < 0 ? pi : 0),
            ...atlas.poster((i + n) % 3),
          );
          quad(
            atlas.signs,
            ...at(u - k * side * 0.083, 0.824, 1.42),
            0.446,
            0.148,
            angle + (k < 0 ? pi : 0),
            ...atlas.sale(district[s.district]),
          );
          box(strip, u, 0.926, 1.42 + k * 0.245, 0.158, 1.38, 0.04);
        }
        box(strip, u, 1.626, 1.42, 0.184, 0.048, 0.511);
      }
    }
    box(metal, 0, 3.74, 1.944, w - 0.141, 1.077, 0.246);
    quad(atlas.signs, ...at(0, 3.74, 2.075), w - 0.212, 0.963, yaw, ...atlas.label(n));
    box(lamp, 0, 3.188, 1.977, w - 0.25, 0.038, 0.196);
    box(inlay, 0, 4.364, 1.945, w - 0.13, 0.137, 0.185);
    const [lx, , lz] = at(0, 0, 2.23);
    pool(lx, floor + 0.011, lz, w, 3.88, n % 3 === 0 ? '#91befa' : '#ffdb99');
  }

  concourse([cube, quad, pool, put], tiles, plaster, inlay, gold, strip);
  // A darker sill marks the transition to freight passages without
  // changing the player's floor height or crossing any stair treads.
  for (const [x, z, w, r] of [
    [-86.5, -9.17, 9, 0],
    [-67.17, -40, 8, pi / 2],
    // The western edge here is the back of the turning staircase.
    [-42.41, -116.17, 8.82, 0],
    [-21, -116.17, 8, 0],
  ]) {
    cube(inlay, x, floor + 0.003, z, w, 0.005, 0.335, r);
    cube(gold, x, floor + 0.009, z, w, 0.005, 0.041, r);
    // Close the soffit where the exposed concrete resumes. The reveal
    // stays entirely on the porcelain side, clear of the overhead ducts.
    cube(trim, x, roof + 0.513, z, w, 1.151, 0.33, r);
    cube(inlay, x, roof - 0.078, z, w, 0.033, 0.336, r);
    cube(strip, x, roof - 0.089, z, w - 0.3, 0.033, 0.067, r);
  }

  const list = tenantList();
  shops.forEach((s, i) => shop(s, list[i], i));

  for (const lane of retailLanes) {
    const { x, z, w, d } = lane;
    const n = district[lane.district];
    // Even a one-shop row may be shorter than the width of the hall.
    const vertical = lane.district === 'south';
    const length = vertical ? d : w;
    const width = vertical ? w : d;
    const yaw = vertical ? 0 : pi / 2;
    const dx = Math.sin(yaw);
    const dz = Math.cos(yaw);
    const at = (offset: number, y: number, ahead: number): [number, number, number] => [
      x + dz * offset + dx * ahead,
      y,
      z - dx * offset + dz * ahead,
    ];
    plane(x, floor, z, width, length, yaw);
    plane(x, roof, z, width, length, yaw, true);
    for (const k of [-1, 1]) {
      const sill = k * (length / 2 - 0.101);
      cube(inlay, ...at(0, floor + 0.003, sill), width, 0.004, 0.202, yaw);
      cube(gold, ...at(0, floor + 0.009, sill), width, 0.004, 0.029, yaw);
      const side = k * (width / 2 - 0.443);
      cube(inlay, ...at(side, floor + 0.002, 0), 0.145, 0.003, length - 0.404, yaw);
      cube(gold, ...at(side - k * 0.135, floor + 0.002, 0), 0.03, 0.003, length - 0.404, yaw);
      cube(trim, ...at(side, roof - 0.125, 0), 0.888, 0.247, length, yaw);
      cube(strip, ...at(side - 0.396 * k, roof - 0.259, 0), 0.079, 0.027, length, yaw);
      cube(trim, ...at(0, roof - 0.049, k * (length / 2 - 0.086)), width, 0.106, 0.17, yaw);
    }
    // Rows of double-sided sale pennants and the larger central screens
    // leave the last four metres at each end for the actual junction signs.
    const joints = Math.max(1, Math.ceil(length / 7.5));
    for (let j = 1; j < joints; j++) {
      const offset = (j / joints - 0.5) * length;
      cube(inlay, ...at(0, floor + 0.003, offset), width - 0.92, 0.003, 0.05, yaw);
    }
    const count = Math.floor(length / 3.6);
    for (let j = 0; j < count; j++) {
      const t = ((j + 0.5) / count - 0.5) * length;
      if (Math.abs(t) > length / 2 - 4) continue;
      for (const side of [-1, 1]) {
        const offset = (width * 0.5 - 1.436) * side;
        cube(dark, ...at(offset, roof - 0.056, t), 1.194, 0.1, 0.047, yaw);
        for (const k of [-1, 1]) quad(atlas.signs, ...at(offset, roof - 0.282, t + 0.015 * k), 1.18, 0.4, yaw + (k > 0 ? 0 : pi), ...atlas.sale(n));
      }
    }
    if (length > 13) {
      const screens = Math.max(1, Math.floor((length + 2) / 13));
      for (let i = 0; i < screens; i++) {
        const t = ((i + 0.5) / screens - 0.5) * length;
        cube(dark, ...at(0, roof - 0.647, t), 1.464, 0.904, 0.118, yaw);
        cube(inlay, ...at(0, roof - 0.118, t), 0.073, 0.229, 0.066, yaw);
        for (const k of [-1, 1]) quad(
            atlas.signs,
            ...at(0, roof - 0.647, t + k * 0.067),
            1.36,
            0.802,
            yaw + (k < 0 ? pi : 0),
            ...atlas.poster((i + n) % 3),
          );
      }
    }
  }
}
