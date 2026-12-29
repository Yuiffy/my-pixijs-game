import { block, dist, visible, type Point } from "./plan";

// The central bridge runs toward +z. Positive offsets are on the left.
// Paired thresholds on the two covered bridges.
export const loopGate = 48.96;
export const loopOffset = loopGate - 0.5;
export const riverX = 220;
const at = (x: number, z: number) => ({ x: riverX + x, z });
const face = (x: number, z: number, yaw = Math.PI) => ({ ...at(x, z), yaw });

export type DateSceneState = {
  pane?: import("./windowReply").WindowReply;
  hours?: import("./afterHours").AfterHours;
  wharf?:import("./wharf").Wharf;
  round: number;
  chase: boolean;
  echoDoor?: boolean;
  echoEntrance?: Point & { yaw: number };
  posterEntrance?: boolean;
  backEntrance?: boolean;
  kind: boolean;
  open: boolean;
  canLeave?: boolean;
};

// The first table faces the "双人套餐" sign across the terrace. Its back
// hides the figure until she steps out into the open, beside the café.
export const posterEntrance = {
  behind: face(19.5, 10.68, 0),
  clear: at(19.5, 12.62),
  tableSide: at(1.05, 12.68),
};
const entrances = [face(0, 30), face(11.5, 43.45), face(-11.5, 35.86)];
const backEntrance = face(0, 5, 0);
export function chargeOrigin(state: DateSceneState) {
  if (state.backEntrance) return backEntrance;
  if (state.echoEntrance) return state.echoEntrance;
  return state.posterEntrance ? posterEntrance.behind : entrances[state.round] ?? entrances[0];
}

function promenade(side: number, outer = false) {
  const lane = side * (outer ? 19.5 : 11.5);
  return [at(0, 14), at(lane, 14), at(lane, 33.5), at(lane, 43.5), at(0, 43.5), at(0, 50.7)];
}
function cutThrough(side: number) {
  // Walk through the shop, then cross to the outer balcony through the side door.
  return [
    at(0, 14),
    at(side * 11.5, 14),
    at(side * 11.5, 23.5),
    at(side * 19.5, 23.5),
    at(side * 19.5, 43.5),
    at(0, 43.5),
    at(0, 50.7),
  ];
}
export const datePlan = {
  spawn: face(0, 1, 0),
  table: at(2.15, 11),
  seat: face(2.15, 11.9),
  girl: face(0, 30),
  ghosts: [
    entrances[0],
    face(-11.5, 32.8),
    face(11.5, 32.8),
    backEntrance,
    face(-19.5, 18, 0),
    face(19.5, 18, 0),
  ],
  exit: at(0, 49),
  finalSeat: face(2.15, 56.9),
  finalTable: at(2.15, 56),
  leave: at(0, 78),
  paths: {
    approach: [at(0, 6.5), at(0, 10.95)],
    left: promenade(1),
    right: promenade(-1),
    leftOuter: promenade(1, true),
    rightOuter: promenade(-1, true),
    leftCross: cutThrough(1),
    rightCross: cutThrough(-1),
    mist: [at(0, 33.5), at(0, 43.5), at(0, 50.7)],
    approachFinal: [at(0, 55.85)],
    last: [
      at(0, 58.25),
      at(4.8, 58.25),
      at(4.8, 61.5),
      at(-4.8, 61.5),
      at(-4.8, 67.4),
      at(4.8, 67.4),
      at(4.8, 73),
      at(0, 73),
      at(0, 79.6),
    ],
  },
};

// The five long aisles meet at three open crosswalks. When listening,
// give a turn the player can see, not a bearing through a shop window.
const crosswalks = [13.6, 23.5, 33.55].flatMap(z => [-19.5, -11.5, 0, 11.5, 19.5].map(x => at(x, z)));
const terraceTurns = [at(0, 8.85), at(3.12, 8.85), at(-3.12, 8.85), at(3.11, 12.83)];
const laneNames = ["外廊", "花房", "水幕", "咖啡馆", "外廊"];
export function openPassages(p: Point, s: DateSceneState) {
  const turns = crosswalks.filter(q => visible(p, q, 0.249, 0.01));
  const routes: { turn: Point; name: string; length: number }[] = [];
  for (let i = 0; i < laneNames.length; i++) {
    if (!gateIsOpen(i, s)) continue;
    const portal = dateGates[i];
    const goal = { x: portal.x, z: portal.z + 1.47 };
    let turn: Point | undefined;
    let length = Infinity;
    if (visible(p, goal, 0.249, 0.01)) {
      turn = goal;
      length = dist(p, goal);
    } else {
      for (const q of turns) {
        const approach = dist(p, q);
        if (approach < 0.36) continue;
        const cost = approach + Math.abs(q.x - portal.x) + goal.z - q.z;
        if (cost > length + 0.001) continue;
        turn = q;
        length = cost;
      }
    }
    if (turn) routes.push({ turn, name: laneNames[i], length });
  }
  routes.sort((a, b) => a.length - b.length);
  const primary = routes[0];
  if (!primary) {
    // Close to the back of a chair none of the aisles are visible yet.
    const turn = terraceTurns.find(q => dist(p, q) > 0.36 && visible(p, q, 0.249, 0.01));
    return turn ? [{ turn, name: "过道", length: dist(p, turn) }] : [];
  }
  // Paths sharing the first corridor should make a single sound. Once
  // the ways split, keep an escape choice on the other side of a pursuer.
  const a = primary.turn;
  const alternate = routes.find(({ turn: b, length }) => length < primary.length + 10 &&
    (a.x - p.x) * (b.x - p.x) + (a.z - p.z) * (b.z - p.z) < 0.87 * dist(a, p) * dist(b, p));
  return alternate ? [primary, alternate] : [primary];
}

// Beyond the gates the low benches hide below eye level. Follow the same
// transverse aisle as the painted arrows, leaving clearance to turn at speed.
export function southPassage(p: { x: number; z: number }) {
  const dx = p.x - riverX;
  const across = Math.abs(dx);
  if (across < 2.76 || (p.z >= 45.74 && across < 3)) return datePlan.exit;
  if (p.z >= 42.18) return at(0, 43.48);
  const lane = across < 3.22 ? 0 : (across < 15.5 ? 11.5 : 19.5) * Math.sign(dx);
  // A player doubling back may be in the gap *between* the gate and a bench.
  const behind = p.z < 40.39 && ((across > 3.19 && across < 8.02) ||
      (across > 13.26 && across < 17.74));
  return at(lane, behind ? 39.85 : 43.48);
}

// Three laps of the same terrace, each meeting farther from the
// entrance. Keep the two cross-aisles clear for fast escapes.
export const rendezvous = [datePlan.seat, face(10.55, 20.28, 2.56), face(-13.34, 25.14, 2.52)];
export const meetingPaths = [
  datePlan.paths.approach,
  [at(0, 14), at(11.5, 14), at(11.5, 18.8)],
  [at(0, 14), at(-11.5, 14), at(-11.5, 23.5), at(-12.54, 23.5)],
];
export const mistReturn = [at(-11.5, 23.5), at(0, 23.5), at(0, 33.5), at(0, 38), at(0, 43.5)];

function gate(x: number, z: number, width: number, rounds: number[]) {
  return {
    ...at(x, z),
    width,
    rounds,
    box: block(riverX + x - width / 2, riverX + x + width / 2, z - 0.13, z + 0.13, 3.4, "dateGate"),
  };
}

// Keep the order in world x. The center is a curtain of fine water jets,
// only the two side aisles have steel roller shutters.
export const dateGates = [
  gate(-19.5, 38, 3.6, [0, 2]),
  gate(-11.5, 38, 3.6, [0]),
  gate(0, 38, 3.6, [2]),
  gate(11.5, 38, 3.6, [0, 1]),
  gate(19.5, 38, 3.6, [0, 1, 2]),
  gate(0, 49, 3.6, []),
  gate(0, 78, 3.6, []),
];

export function gateIsOpen(i: number, state: DateSceneState) {
  if (i === 6) return state.kind && state.canLeave !== false;
  if (i === 5) return state.open;
  return dateGates[i].rounds.includes(Math.min(2, state.round));
}
export function setDateGates(state: DateSceneState) {
  dateGates.forEach((portal, i) => {
    portal.box.h = gateIsOpen(i, state) ? 0 : 3.4;
  });
}
setDateGates({ round: 0, chase: false, kind: false, open: false });

type EdgeKind = "bridge" | "rail" | "cafe" | "shop" | "fountain" | "column" | "brick" | "lobby" | "end";
type Edge = {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  style: EdgeKind;
};
export const dateWalls: Edge[] = [];
function edge(x: number, z: number, w: number, d: number, h: number, style: EdgeKind) {
  dateWalls.push({ x: x + riverX, z, w, d, h, style });
}
edge(0, -1.07, 6.54, 0.16, 3.86, "brick");
edge(0, 80.95, 4.48, 0.16, 3.86, "end");
for (const side of [-1, 1]) {
  edge(3.2 * side, 2.5, 0.14, 7.1, 3.75, "bridge");
  edge(12.6 * side, 6, 18.8, 0.14, 1.25, "rail");
  edge(22 * side, 26, 0.16, 40.1, 1.25, "rail");
  edge(12.6 * side, 46, 18.8, 0.14, 1.25, "rail");
  for (const wall of [16, 31]) for (const dx of [8.25, 14.75]) edge(side * dx, wall, 3.5, 0.17, 3.87, side > 0 ? "cafe" : "shop");
  for (const zz of [19, 28]) for (const dx of [6.5, 16.5]) edge(side * dx, zz, 0.17, 6, 3.87, side > 0 ? "cafe" : "shop");
  edge(5.75 * side, 38, 7.9, 2.3, 3.7, "fountain");
  edge(15.5 * side, 38, 4.4, 2.3, 3.7, "column");
  edge(21.65 * side, 38, 0.7, 2.3, 3.7, "column");
  edge(3.2 * side, 47.5, 0.16, 3.12, 3.87, "bridge");
  for (const z of [49, 78]) edge(side * 4.7, z, 5.8, 0.16, 3.87, "brick");
  edge(7.5 * side, 63.5, 0.16, 29, 3.87, side > 0 ? "brick" : "lobby");
  edge(2.18 * side, 79.5, 0.18, 3.12, 3.75, "end");
}
for (const [i, z] of [
  [0, 59.15],
  [1, 64.45],
  [2, 70.28],
]) {
  edge(i === 1 ? 2.8 : -2.8, z, 9.4, 0.19, 3.72, "brick");
}

type FurnitureType =
  | "table"
  | "party"
  | "pot"
  | "bench"
  | "cafeBar"
  | "bar"
  | "florist"
  | "awning"
  | "tree"
  | "case"
  | "poster"
  | "shelf"
  | "sofa"
  | "divider"
  | "vending"
  | "planter";
type Prop = { x: number; z: number; w: number; d: number; h: number; type: FurnitureType; yaw: number };
export const dateProps: Prop[] = [];
function prop(x: number, z: number, w: number, d: number, h: number, type: FurnitureType, yaw = 0) {
  dateProps.push({ x: x + riverX, z, w, d, h, type, yaw });
}

for (const z of [11, 56]) {
  prop(2.15, z, 1.12, 1.12, 0.91, "table");
}
for (const side of [-1, 1]) {
  prop(side * 2.46, 5.25, 0.8, 0.8, 1.62, "pot");
  prop(side * 4.48, 9.16, 1.35, 3.31, 1.07, "planter");
  prop(side * 4.28, 18.78, 1.85, 4.2, 1.1, "bench", side > 0 ? -Math.PI / 2 : Math.PI / 2);
  prop(side * 4.5, 28.4, 1.42, 3.6, 1.96, "tree");
  prop(side * 7.5, 9.94, 2.6, 2.6, 0.98, "party");
  prop(side * 12.9, 9.94, 2.6, 2.6, 0.98, "party");
  prop(side * 17.35, 10.52, 0.78, 3.22, 1.69, "poster", side > 0 ? -Math.PI / 2 : Math.PI / 2);
  prop(side * 20.94, 18.6, 1.1, 3.9, 1.06, "planter");
  prop(side * 20.94, 28.42, 1.1, 3.9, 1.06, "planter");
  prop(side * 15.5, 41.05, 3.88, 0.95, 1.1, "bench");
  prop(side * 5.6, 41.05, 4.26, 1.04, 1.33, "planter");
  prop(side * 2.49, 47.99, 0.74, 0.74, 1.35, "pot");
}
prop(8.6, 19.11, 2.64, 4.55, 1.4, "cafeBar", -Math.PI / 2);
prop(8.55, 28.1, 2.7, 4.52, 1.25, "case", -Math.PI / 2);
prop(14.75, 19.05, 2.45, 2.5, 1.08, "party");
prop(14.75, 27.73, 2.45, 2.5, 1.08, "party");
prop(-8.49, 19.36, 2.6, 4.42, 1.68, "florist", Math.PI / 2);
prop(-8.49, 27.75, 2.54, 4.38, 1.35, "bar", Math.PI / 2);
prop(-14.56, 19.11, 2.9, 4.34, 1.55, "case", Math.PI / 2);
prop(-14.56, 27.98, 2.9, 4.32, 1.74, "florist", -Math.PI / 2);
prop(-4.8, 52.65, 3.17, 4.6, 1.44, "cafeBar", -Math.PI / 2);
prop(-4.8, 57.3, 2.45, 2.47, 1.03, "party");
prop(5.96, 52.38, 1.42, 4.49, 1.23, "sofa", -Math.PI / 2);
prop(5.35, 56.73, 0.94, 0.94, 1.53, "pot");
prop(-5.41, 60.13, 2.83, 0.94, 1.05, "bench");
prop(6.71, 62.75, 1.04, 2.41, 2.29, "vending", -Math.PI / 2);
prop(3.63, 65.04, 5.9, 0.88, 1.98, "shelf");
prop(-6.94, 68.12, 0.89, 3.5, 0.99, "planter");
prop(-4.57, 71, 3.56, 0.9, 1, "bench");
prop(-5.64, 75.7, 2.59, 2.5, 1.1, "party");
prop(5.64, 75.7, 2.59, 2.5, 1.1, "party");

export function dateCollisions() {
  // The pursuer can pass behind the seated women, never through them.
  for (const seat of rendezvous) block(seat.x - 0.31, seat.x + 0.31, seat.z - 0.32, seat.z + 0.32, 0.887, "dateProp");
  block(riverX - 14.431, riverX - 13.831, 24.841, 25.441, 0.741, "dateProp");
  // Leave Lin Yu's chair at the final table clear so she can stand up.
  for (const z of [10.1, 55.1]) block(riverX + 1.892, riverX + 2.408, z - 0.291, z + 0.249, 0.875, "dateProp");
  for (const s of [-1, 1]) for (const z of [6.02, 14.56]) block(
        riverX + s * 3.17 - 0.085,
        riverX + s * 3.17 + 0.085,
        z - 0.085,
        z + 0.085,
        3.59,
        "datePost",
      );
  for (const b of dateWalls) block(b.x - b.w * 0.5, b.x + b.w * 0.5, b.z - b.d * 0.5, b.z + b.d * 0.5, b.h, "dateWall");
  for (const b of dateProps) block(b.x - b.w * 0.5, b.x + b.w * 0.5, b.z - b.d * 0.5, b.z + b.d * 0.5, b.h, "dateProp");
}
