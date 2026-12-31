import * as T from 'three';
import {
  type Corner,
  marketWay,
  marketFork,
  marketWest,
  eastLane,
  jiefang,
  riversidePass,
  type Avenue,
  avenues,
  sidestreets,
  way,
  archWalk,
  starWalk,
  wenhuiRd,
  luochi,
  zhongshan,
  shuguang,
  binjiang,
} from './avenues';
import { paint } from './materials';

// All surface colour is sampled on the same clipped triangles as rain.
// No floating strips at a stairwell, or z-fighting on the sloped quay.
const pale = '#d3d3bd';
const gold = '#e8ac54';
const tar = '#394453';
const scale = 9;
const path = (road: Avenue) => new Path2D(way(road.points));
export function parallel(r: Avenue, d: number) {
  const line = new Path2D();
  r.points.forEach(([x, z], j) => {
    const [a, b] = r.points[Math.max(0, j - 1)];
    const [h, k] = r.points[Math.min(r.points.length - 1, j + 1)];
    const dist = Math.hypot(h - a, k - b);
    const xx = x + ((k - b) * d) / dist;
    const zz = z - ((h - a) * d) / dist;
    if (!j) line.moveTo(xx, zz);
    else line.lineTo(xx, zz);
  });
  return line;
}

export function streetSurface() {
  const t = paint(408 * scale, 240 * scale, (c) => {
    c.scale(scale, scale);
    c.translate(152, 103);
    c.lineJoin = 'round';
    const run = (p: Path2D, w: number, ink: string, dash: number[] = []) => {
      c.lineWidth = w;
      c.setLineDash(dash);
      c.strokeStyle = ink;
      c.stroke(p);
    };
    // The ground shader cuts the joints and runoff channels in metres.
    // Large painted joints on this mask blur to the width of a curb.
    c.save();
    const court = new Path2D('M165 55H209.4V71.22L168 101.03H165Z');
    c.clip(court);
    c.fillStyle = '#747371';
    c.fillRect(164, 54, 48, 48);
    c.restore();
    const lane = path(eastLane);
    run(lane, 4.06, '#303035');
    run(lane, 3.91, '#46464b', [1.3, 0.08]);
    run(lane, 3.29, '#2b3136');
    // Blue minus red is a material mask for the small woven bricks on
    // Luochi's bending lane. It follows the same spline as navigation.
    run(lane, 3.05, '#53608e');
    // Rain-dark asphalt, a segmented stone walk and slot drains. Paint on
    // the terrain mask so the kerb follows the change in grade at the hall.
    const bazaar = [marketWest, marketFork, marketWay];
    for (const road of bazaar) {
      const l = path(road);
      run(l, road.width + 4.86, '#4e4c46');
      run(l, road.width + 4.65, '#877e70', [1.04, 0.064]);
      run(l, road.width + 3.61, '#66645c');
      run(l, road.width + 3.48, '#999080', [0.88, 0.067]);
    }
    const roads = [...sidestreets, ...avenues];
    const paths = roads.map(path);
    // Slab gutters and concrete kerbs. Stroke the outlines before the
    // carriageways to leave one contiguous junction at every crossing.
    roads.forEach((r, i) => run(paths[i], r.width + 1.09, '#505761'));
    roads.forEach((r, i) => run(paths[i], r.width + 0.79, '#b6ae97', [1.22, 0.06]));
    roads.forEach((r, i) => run(paths[i], r.width + 0.33, '#202a35'));
    roads.forEach((r, i) => run(paths[i], r.width, r.edge ? tar : '#49505a'));
    const medians = new Path2D();
    for (const road of roads) {
      const p = path(road);
      if (road.edge) {
        run(p, road.width - 0.38, '#abb1b1');
        run(p, road.width - 0.59, tar);
      }
      if (road.median && road !== wenhuiRd) medians.addPath(p);
    }
    run(medians, 0.146, gold, [2.12, 2.06]);
    const along = (r: Avenue, d: number, w: number, ink: string, marks: number[] = []) => run(parallel(r, d), w, ink, marks);
    for (const side of [1, -1]) {
      along(wenhuiRd, side * 0.11, 0.12, gold);
      along(wenhuiRd, side * 2.84, 0.105, pale, [2.41, 3.2]);
      along(luochi, side * 2.92, 0.11, '#644532', [1.1, 0.2]);
    }
    c.save();
    c.beginPath();
    for (const [l, z, width, d] of [
      [-149, 9, 9, 12.6], [-149, 27.1, 9, 12.4], [-133, 49.7, 7, 28.3],
      [-115.61, 9, 5.8, 12.5], [-114.74, 30.04, 8.52, 10.63],
      [-121.98, 50.97, 14, 28.02], [-142.11, 21.19, 10.98, 5.75],
    ]) c.rect(l, z, width, d);
    c.clip();
    for (const road of bazaar) {
      for (const e of [-1, 1]) {
        const d = e * (road.width * 0.5 - 0.181);
        along(road, d, 0.297, '#262b30');
        along(road, d, 0.22, '#777974', [0.68, 5.1]);
        along(road, d, 0.103, '#262b30', [0.064, 0.089]);
        along(road, e * (road.width * 0.5 + 0.27), 0.189, '#948c79', [1.131, 0.104]);
      }
    }
    c.restore();
    // Both lifts of the cart path stop well short of the fair and the
    // subway entrances. The arch frames paving, not a second named road.
    const alley = new Path2D('M-128 4.19V23.95');
    run(alley, 5.94, '#5f5b52');
    run(alley, 5.6, '#a28d72', [0.84, 0.096]);
    run(alley, 4.81, '#49474c');
    run(alley, 4.62, '#777269', [0.63, 0.062]);
    run(alley, 1.27, '#484b49');
    run(alley, 1.115, '#998b70', [0.74, 0.088]);
    c.save();
    c.fillStyle = '#3a424a';
    c.fillRect(-123.81, 52, 17.62, 26);
    for (let i = 0; i < 26; i++) {
      c.fillStyle = i % 3 ? '#847668' : '#897e6e';
      c.fillRect(-123.81, 52 + i, 17.62, 0.919);
    }
    for (const s of [-1, 1]) {
      const x = -115 + s * 2.42;
      c.fillStyle = '#343739';
      c.fillRect(x - 0.182, 52, 0.36, 26);
      c.fillStyle = '#b29a68';
      c.fillRect(x + s * 0.203 - 0.06, 52, 0.12, 26);
      c.fillStyle = '#75726c';
      for (let j = 0; j < 125; j++) c.fillRect(x - 0.159, 52 + j * 0.208, 0.295, 0.095);
    }
    c.restore();
    function at(x: number, z: number, yaw: number, body: () => void) {
      c.save();
      c.translate(x, z);
      c.rotate(yaw);
      body();
      c.restore();
    }
    const patch = (x: number, z: number, w: number, h: number, a = 0) => at(x, z, a, () => {
        c.fillStyle = tar;
        c.fillRect(-w / 2, -h / 2, w, h);
      });
    const cross = (x: number, z: number, span: number, angle = 0, len = 2.44) => at(x, z, angle, () => {
        c.fillStyle = tar;
        c.fillRect(-len / 2 - 0.31, -span / 2, len + 0.62, span);
        c.fillStyle = pale;
        const count = Math.floor(span / 0.72);
        for (let j = 0; j < count; j++) c.fillRect(-len / 2, (j - (count - 1) / 2) * 0.72 - 0.193, len, 0.386);
      });
    const arrow = (x: number, z: number, yaw: number, left = 0) => at(x, z, yaw, () => {
        c.fillStyle = '#c8cabc';
        c.fill(new Path2D('M-.109 1.71V-.18H-.43L0 -1.82L.43 -.18H.109V1.71Z'));
        if (left) {
          c.scale(left, 1);
          c.fill(new Path2D('M0 .42L.6 -.04V-.31L1.36 -.17L.6 .32V.2L0 .71Z'));
        }
      });
    // Inlaid granite rather than lane paint on the pedestrian descent.
    // Offset strips follow the same curve as the shoulder, keeping the
    // tiny slabs flush with the ground all the way to the river crossing.
    const walk = path(jiefang);
    const pass = new Path2D(way(riversidePass));
    c.save();
    c.beginPath();
    c.rect(-10, 12, 28, 66.9);
    c.clip();
    run(walk, 10.52, '#333c44');
    run(walk, 10.28, '#9d9281', [1.24, 0.08]);
    run(walk, 9.79, '#424650');
    run(walk, 9.48, '#66676a');
    for (const d of [-1, 1]) {
      along(jiefang, d * 3.63, 0.28, '#b8a16d', [0.83, 0.084]);
      along(jiefang, d * 3.63, 0.09, '#8d754d', [0.83, 0.084]);
      along(jiefang, d * 2.71, 0.143, '#564c48');
      along(jiefang, d * 4.03, 0.084, '#424650');
    }
    run(walk, 5.57, '#948771', [0.19, 10.61]);
    c.restore();
    c.save();
    c.beginPath();
    c.rect(5, 85.24, 13, 26.68);
    c.clip();
    run(pass, 5.14, '#786d5e');
    run(pass, 4.8, '#433f3d');
    run(pass, 4.5, '#75726e');
    run(pass, 0.139, '#49525a');
    c.restore();
    cross(6.48, 81.88, 4.83, 0.043, 5.13);
    // A bay for the fictional bus stop and the edge of the kerb.
    at(-6.26, 79.38, 0.043, () => {
      c.fillStyle = '#e8b763';
      c.fillRect(-5.38, 0, 10.76, 0.144);
      for (const side of [-1, 1]) c.fillRect(5.29 * side - 0.09, 0, 0.18, 0.77);
    });
    // Luochi, the east end of Zhongshan Road and the two bridge forks.
    patch(112.3, -20.86, 9.2, 10);
    patch(226.1, -28.56, 14.9, 11);
    patch(119.9, 83.16, 7.9, 5.75, -0.013);
    patch(228.5, 32.4, 12.1, 8.25, -0.056);
    patch(230.49, 42.35, 9, 5.6, -0.097);
    patch(48.5, 87.62, 6.72, 5.29);
    patch(48.5, 116.77, 5.58, 5.42);
    cross(107.2, -20.67, 6.3, -0.041);
    cross(117.5, -20.92, 6.3, -0.004);
    cross(112.31, -26.64, 4.7, Math.PI / 2);
    cross(112.38, -15.1, 4.7, Math.PI / 2);
    cross(119.52, 77.81, 4.85, Math.PI / 2);
    cross(80.2, 85.62, 4.64, -0.112);
    cross(190.5, 45.93, 4.63, 0.27);
    cross(198.73, 84.17, 4.73, -0.44);
    cross(91.8, 116.8, 4.84);
    cross(219.92, -28.22, 6.31, -0.02);
    cross(228.47, -35.5, 10.69, Math.PI / 2);
    cross(228.52, -21.87, 10.69, Math.PI / 2);
    cross(229, 4.1, 10.68, 1.52);
    cross(231, 37.7, 10.68, 1.5, 2.74);
    for (const [x, z, yaw, turn] of [
      [98.6, -18.84, 1.52, 1],
      [126.7, -22.4, -1.57, -1],
      [211, -26.63, 1.55, 1],
      [227.1, -42, 3.13, 0],
      [229.87, -15, -0.01, -1],
      [229.06, 19.6, 3.09, -1],
      [232.33, 26, -0.06, 0],
    ]) arrow(x, z, yaw, turn);
    // A stone, rather than traffic-painted, connection under the cinema.
    const diagonal = path(starWalk);
    run(diagonal, starWalk.width + 0.52, '#423f42');
    run(diagonal, starWalk.width + 0.26, '#c1a675');
    run(diagonal, starWalk.width, '#615951');
    run(diagonal, starWalk.width - 0.26, '#928675', [1.24, 0.065]);
    run(diagonal, 1.34, '#47484a');
    run(diagonal, 1.01, '#867057', [1.14, 0.11]);
    const arcade = new Path2D(way(archWalk));
    run(arcade, 1.76, '#5f5343');
    run(arcade, 1.51, '#a98b58');
    run(arcade, 1.28, '#534b43');
    run(arcade, 0.92, '#927d63', [1.19, 0.09]);
    // Tactile paving on the long retail frontage. Leave the mouth of every
    // junction clear and end the strip at the archway.
    for (const [a, b] of [
      [85, 107],
      [117, 149],
      [157, 178],
      [187, 219],
    ]) {
      const atX = (x: number): Corner => {
        const i = zhongshan.points.findIndex(([h]) => h >= x);
        const [u, v] = zhongshan.points[i - 1];
        const [h, k] = zhongshan.points[i];
        return [x, v + ((x - u) * (k - v)) / (h - u)];
      };
      const start = atX(a);
      const end = atX(b);
      const route = zhongshan.points.filter(([x]) => x > start[0] && x < end[0]);
      if (end[0] > start[0]) along({ ...zhongshan, points: [start, ...route, end] }, -4.02, 0.36, '#c6a05e', [0.34, 0.055]);
    }
    // Raised transverse seams and granite water cuts in the older street.
    for (const street of [binjiang, shuguang]) {
      along(street, street.width / 2 + 0.34, 0.095, '#625947', [0.9, 0.28]);
    }
    for (const [x, z, yaw] of [
      [-112.65, 11.8, -0.4],
      [-111.44, 27.3, 0.16],
      [-110.71, 36.8, -0.1],
      [-118.54, 26.41, -1.13],
      [-144.94, 24.3, -1.18],
      [-130.55, 57.16, -0.734],
      [93.5, -22.4, -0.05],
      [135.2, -23.8, -0.01],
      [129.8, 82.05, -0.055],
      [119.06, 29, 1.55],
      [183.6, -24.5, -0.16],
      [157.64, 74, -0.99],
      [214.8, 69.58, -0.62],
      [160.03, 113.58, -0.62],
      [201.17, 44.5, 0],
      [232.8, -53, 1.55],
    ]) {
      at(x, z, yaw, () => {
        c.fillStyle = '#252a31';
        c.beginPath();
        c.arc(0, 0, 0.373, 0, Math.PI * 2);
        c.fill();
        c.setLineDash([]);
        c.lineWidth = 0.086;
        c.strokeStyle = '#726b5c';
        c.stroke();
        c.fillStyle = '#50545a';
        for (let i = -1; i <= 1; i++) c.fillRect(-0.24, i * 0.15 - 0.035, 0.48, 0.07);
      });
    }
  });
  t.colorSpace = T.NoColorSpace;
  return t;
}
