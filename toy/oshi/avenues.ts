// Liuzhou's short blocks have been compressed for walking. Keep one set of
// centre lines for the street shader, the paper map and location detection.
export type Corner = [number, number];
export interface Avenue {
  name: string;
  width: number;
  points: Corner[];
  median?: boolean;
  edge?: boolean;
}
export function smooth(nodes: Corner[]): Corner[] {
  const out: Corner[] = [nodes[0]];
  const side = ([x, z]: Corner, [a, b]: Corner): Corner => {
    const t = Math.min(0.42, 5 / Math.hypot(a - x, b - z));
    return [x + (a - x) * t, z + (b - z) * t];
  };
  for (let j = 1; j < nodes.length - 1; j++) {
    const p = nodes[j];
    const a = side(p, nodes[j - 1]);
    const b = side(p, nodes[j + 1]);
    for (let i = 0; i <= 5; i++) {
      const t = i / 5;
      const k = 1 - t;
      out.push([a[0] * k * k + 2 * k * t * p[0] + b[0] * t * t, a[1] * k * k + 2 * k * t * p[1] + b[1] * t * t]);
    }
  }
  out.push(nodes[nodes.length - 1]);
  return out;
}
// The sections of Zhongshan East Rd and Luochi Rd meet beneath the
// back of the old cinema (196166774, 205650897, 205650894).
export const zhongshan: Avenue = {
  name: '中山东路',
  width: 7,
  edge: true,
  median: true,
  points: smooth([
    [84, -19.6],
    [112, -20.9],
    [143, -21],
    [162, -23],
    [186, -27.4],
    [229, -28.5],
  ]),
};
export const luochi: Avenue = {
  name: '罗池路',
  width: 5.38,
  edge: true,
  points: smooth([
    [112, -55.15],
    [112.45, -9],
    [117.9, 4],
    [119.25, 28],
    [119.5, 53],
    [120.45, 83.4],
  ]),
};
// The road north of the gate turns round its western flank. The river
// road on the other side instead follows the bend in the embankment.
export const shuguang: Avenue = {
  name: '曙光东路',
  width: 5.25,
  edge: true,
  points: smooth([
    [48.5, 87.65],
    [59, 87.35],
    [74, 86.25],
    [94, 83.9],
    [121, 84],
    [143, 83.1],
    [152, 79.6],
    [158, 71],
    [160.75, 61],
    [161, 48.9],
    [165.5, 41.7],
    [170.5, 39.2],
    [177.5, 39.5],
    [191, 46.6],
    [204, 46.3],
    [215, 41.9],
    [230.5, 32.1],
  ]),
};
export const binjiang: Avenue = {
  name: '滨江东路',
  width: 5.36,
  edge: true,
  median: true,
  points: smooth([
    [48.5, 116.8],
    [144.5, 116.8],
    [151.5, 116.3],
    [159.5, 111.6],
    // Follow the foot of the steps instead of crossing their last tread.
    [191, 87.85],
    [201.6, 82.94],
    [206.84, 79.97],
    [211, 75.51],
    [217, 70.1],
    [222.3, 64.7],
    [222.68, 50.61],
    [225.5, 43.82],
    [231.8, 42.21],
  ]),
};
export const wenhuiRd: Avenue = {
  name: '文惠路',
  width: 11.44,
  edge: true,
  median: true,
  points: smooth([
    [228, -79.5],
    [228.5, -28.5],
    [228.7, -6],
    [230.3, 29.2],
    [232, 41.5],
    [232, 46],
  ]),
};
export const lixin: Avenue = {
  name: '立新路',
  width: 4.6,
  points: [
    [48.5, 87.65],
    [48.5, 116.8],
  ],
};
// OSM 205661091. The lane east of Luochi has a distinctive dog-leg:
// first slightly north of east, then a much sharper northwest turn.
export const eastLane: Avenue = {
  name: '罗池路东一巷',
  width: 3.52,
  points: smooth([
    [119.36, 31.2],
    [124, 30.5],
    [149, 25.8],
    [170, 22.8],
    [182, 20.8],
    [191.1, 17.63],
    [188.42, 6.35],
    [178.25, -2.67],
    [173.45, -13.86],
    [171.5, -24.9],
  ]),
};
export const avenues = [zhongshan, luochi, shuguang, binjiang, wenhuiRd, lixin];
// The diagonal from the sculpture to the gate is continuous with the
// arcaded walk to the cinema. Avoid assigning a street name to this fork.
export const starWalk: Avenue = {
  name: '步行街口',
  width: 4.28,
  points: smooth([
    [6.72, -3.54],
    [14.3, -6.24],
    [24.7, -9.67],
    [34.6, -13.86],
    [42.39, -17.04],
    [43.5, -20.25],
    [43.6, -26.9],
  ]),
};
export const archWalk: Corner[] = smooth([
  [44, -26.9],
  [48, -24.2],
  [61.25, -24.25],
  [64.3, -19.55],
  [69, -19.56],
  [84, -19.6],
]);
// Narrower streets of the original district. Leave centre stage and the
// approaches to the underground stairs free of centre paint.
export const sidestreets: Avenue[] = [
  {
    name: '公园路',
    width: 4.45,
    points: smooth([
      [-85.5, -87.6],
      [-62, -87.3],
      [-18, -86.66],
      [23, -87],
      [63, -87.8],
      [96, -90],
    ]),
  },
  {
    name: '曙光中路',
    width: 4.76,
    points: smooth([
      [-83, 87.5],
      [-54, 87.5],
      [-46, 82],
      [-31, 81],
      [-14, 81],
      [13, 82.2],
      [25, 87.65],
      [48.5, 87.65],
    ]),
  },
  {
    name: '龙城路',
    width: 5.52,
    points: smooth([
      [-83, -123.55],
      [-83, -112],
      [-85.6, -92],
      [-87.2, -79.4],
      [-87.25, -60],
      [-86.57, 2],
      [-86.35, 28],
      [-87.78, 43],
      [-88.05, 64],
    ]),
  },
];
// The Qingyun spur joins the sloping market lane at a fork. West
// Shuguang wraps around the district instead of crossing the bazaar.
export const marketWay: Avenue = {
  name: '青云路',
width: 3.87,
  points: smooth([[-106, 0], [-112.9, 7.3], [-113, 21], [-112.2, 26.5], [-110, 31.2], [-109.9, 38], [-112, 43.7], [-114, 49], [-114, 72], [-113.6, 84.3]]),
};
export const marketFork: Avenue = {
  name: '青云路',
width: 3.13,
  points: smooth([[-112.2, 26.5], [-122, 26.9], [-131, 24.1], [-138, 24.1], [-145.6, 24.1]]),
};
export const marketWest: Avenue = {
  name: '曙光西路',
width: 4.13,
  points: smooth([[-140, 0], [-145.5, 7.4], [-145.5, 32], [-144.8, 40], [-138, 43.6], [-130, 47.2], [-129.93, 55], [-129.9, 69], [-128.4, 79.9], [-121.3, 84.1], [-104, 84.4], [-94, 84.7]]),
};
sidestreets.push(marketWay, marketFork, marketWest);
// The pedestrian section drifts to the east on the descent. It ends
// at Shuguang Middle Road. Leave the riverside cut-through unnamed.
export const jiefang: Avenue = {
  name: '解放南路',
  width: 10.32,
  points: smooth([
    [0, 10.9],
    [0, 24],
    [0.67, 41],
    [1.8, 56],
    [2.73, 65.2],
    [5.6, 76],
    [6.37, 81.92],
  ]),
};
export const riversidePass: Corner[] = smooth([
  [6.37, 81.92],
  [10.04, 90.32],
  [12.12, 94.62],
  [12.94, 101.16],
  [13.2, 112.9],
]);
export const centralPaths: Corner[][] = [
  riversidePass,
  [
    [-145, 0],
    [-119, 0],
    [-98.4, 0],
    [-45, 0],
    [-36, -4.35],
    [-15, -3.08],
    [-11, -3.05],
    [-7, 0],
  ],
  [
    [7, 0],
    [13, -4.85],
    [32, -5],
    [35, -7.62],
    [43.5, -7.5],
    [43.5, -26.9],
  ],
  [
    [43.5, -7.5],
    [77.5, -5.3],
    [88, 0],
    [112, 0],
  ],
  [
    [117, 0],
    [146, 0],
    [153.2, 0],
    [161, -4.81],
    [166, -4.81],
    [182, 0],
    [211, 2.9],
    [230, 3.4],
  ],
  [
    [-87, 47],
    [-102, 47],
    [-113.5, 46],
    [-124, 46.7],
    [-130, 47.2],
  ],
  [
    [-57, 0],
    [-57, 44],
    [-40, 44],
    [-38.5, 46.6],
    [-26, 46.6],
  ],
  [
    [85, 0],
    [85, 30],
    [86, 38],
    [79.96, 45],
    [79.96, 76.8],
    [88, 81.8],
  ],
  [
    [154.8, -61],
    [154.8, -32],
    [153.1, -14],
    [153.1, 23],
    [150.99, 31],
    [150.99, 49],
    [161, 49],
  ],
  [
    [190, 46],
    [190, 90],
  ],
  [
    [-46, 0],
    [-46, 27],
    [-40, 27],
    [-40, 44],
  ],
  [
    [-145, 116.5],
    [-113, 116.5],
    [-96, 118],
    [-95, 121.5],
    [-82, 121.5],
    [-82, 117],
    [-39, 117],
    [-36, 116.2],
    [-31, 112.9],
    [38, 112.9],
    [48.5, 116.8],
  ],
  [[-128, 0], [-128, 25.1]],
  [
    [-88, 88],
    [-88, 108],
  ],
  [
    [0, -109],
    [5, -110.4],
    [34, -110.65],
    [55, -110],
    [55, -87],
  ],
  [
    [35, -111],
    [35, -87],
    [41.3, -87],
    [41.3, -58],
  ],
];
// Navy north/south blades and jade east/west blades. Only name a lane
// here when its end is actually on this corner. The same columns are solid.
export const bladeNames = [
  ['中山东路', 'ZHONGSHAN DONGLU'],
  ['罗池路', 'LUOCHI LU'],
  ['曙光东路', 'SHUGUANG DONGLU'],
  ['文惠路', 'WENHUI LU'],
  ['罗池路东一巷', 'LUOCHI LU DONG YI XIANG'],
  ['滨江东路', 'BINJIANG DONGLU'],
  ['立新路', 'LIXIN LU'],
  ['中山中路', 'ZHONGSHAN ZHONGLU'],
  ['龙城路', 'LONGCHENG LU'],
  ['公园路', 'GONGYUAN LU'],
  ['解放南路', 'JIEFANG NANLU'],
  ['曙光中路', 'SHUGUANG ZHONGLU'],
  ['广场路', 'GUANGCHANG LU'],
  ['八一路', 'BAYI LU'],
  ['解放北路', 'JIEFANG BEILU'],
  ['广场东通道', 'GUANGCHANG DONG TONGDAO'],
  ['广场西通道', 'GUANGCHANG XI TONGDAO'],
  ['中山西路', 'ZHONGSHAN XILU'],
  ['青云路', 'QINGYUN LU'],
  ['曙光西路', 'SHUGUANG XILU'],
] as const;
export const signCorners = [
  [116.18, -25.81, 0, 1],
  [91.16, -24.44, 0, -1],
  [122.62, 27.15, 4, 1],
  [124, 78.8, 2, 1],
  [221.3, -23.18, 0, 3],
  [221, 33, 2, 3],
  [220.61, 42.4, 5, 3],
  [202.3, 51.25, 2, -1],
  [176.37, -20.92, 0, -1],
  [52.5, 91.6, 2, 6],
  [53.65, 112.95, 5, 6],
  [166.4, 94.31, 5, -1],
  [-82.2, 5.5, 7, 8],
  [-115.81, 5.2, 17, 18],
  [-110.39, 81.76, 19, 18],
  [-82.1, 84.35, 11, 8],
  [6, -80.04, 9, 10],
  [10.7, 77.4, 11, 10],
  [-102.2, -237.2, 12, 13],
  [103.4, -219.45, 12, 14],
  [61.16, -219.2, 12, 15],
  [-101.52, -163.4, 16, 13],
  [100.79, -163.48, -1, 14],
] as const;
export function way(points: Corner[]) {
  return `M${points.map(([x, z]) => `${Number(x.toFixed(2))} ${Number(z.toFixed(2))}`).join('L')}`;
}
export function onRoad(road: Avenue, x: number, z: number, extra = 0) {
  const radius = road.width / 2 + extra;
  for (let j = 1; j < road.points.length; j++) {
    const [a, b] = road.points[j - 1];
    const [c, d] = road.points[j];
    if (
      x < Math.min(a, c) - radius ||
      x > Math.max(a, c) + radius ||
      z < Math.min(b, d) - radius ||
      z > Math.max(b, d) + radius
    ) continue;
    const u = c - a;
    const v = d - b;
    const t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v)));
    if ((x - a - u * t) ** 2 + (z - b - v * t) ** 2 < radius * radius) return true;
  }
  return false;
}

// Street lighting and its halo share the same physical position.
export const lampPosts = [
  [-7, 8],
  [7, 39],
  [7, -28],
  [-7, -49],
  [-31, 7],
  [30, 7],
  [63, -6],
  [-57, -6],
  [-57, 43],
  [56, 27],
  [9.6, 71.5],
  [-8, -69],
] as const;
