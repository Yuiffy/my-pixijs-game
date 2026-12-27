import type { Camera } from "three";
import { InsideSectors } from "./insideSight";
import { livedIn, heirloomStand } from "./insideHearth";
import { oldApartment } from "./insideHome";
import { guestPortrait } from "./guestPortrait";
import { weddingRoom } from "./insideFeast";
import { lanterns } from "./insideLantern";
import { tableService } from "./insideTable";
import { contact, mountShadows } from "./insideShade";
import { stagedRooms } from "./insideSale";
import { doorways } from "./insideFoyer";
import { redBoots } from "./insideBoots";
import { clockPlaces } from "./insideMats";
import { attendance } from "./insideCount";
import { tableByWindow, timeClock } from "./insideBadge";
import { plant } from "./insideCraft";
import { Steam } from "./insideSteam";
import { nightOffice } from "./insideNight";
import { cityWindows } from "./insideView";
import type { Play } from "./play";
import { box, floor, label, light, pi } from "./art";
import { block, memories, walls } from "./plan";

const y = -7.2;
const gold = 0xb98441;
const wood = 0x6a3525;
const dark = 0x202a2e;
function vase(x: number, z: number, h = 1.3) {
  contact(x, y + 0.015, z, 1.08, 1.04, 0.81);
  block(x - 0.22, x + 0.22, z - 0.22, z + 0.22, h);
  plant(x, z, h);
}
function showroom() {
  floor(0, 100.5, 36, 23, 0xbbb09b, 3);
  for (const x of [-15, -9, -3, 3, 9, 15]) {
    for (const z of [92.1, 107.9]) light(x, y + 2.84, z, 0xffbd74, 3.5);
    for (const z of [95.35, 104.66]) box(x, y + 2.88, z, 5.97, 0.16, 0.052, gold);
  }
  for (const x of [-12, 0, 12]) {
    for (const z of [97, 103]) light(x, y + 2.86, z, 0xffe0a9, 3.75, true);
  }
  for (const s of [-1, 1]) {
    const x = s * 13.54;
    // Standard bed, unfinished moving boxes and the staged bedside pair.
    block(x - 1.33, x + 1.33, 101.56, 104.71, 0.9);
    vase(x + 2.8 * s, 103.95, 1.88);
    vase(7.1 * s, 96.28);
    block(s * 8.77 - 1.61, s * 8.77 + 1.61, 103.43, 104.25, 0.78);
    label(
      s * 6,
      y + 1.56,
      94.874,
      4.2,
      2.26,
      pi,
      s < 0 ? "给 家 一 个 交 代" : "成 家 在 广 州",
      s < 0 ? "云岸里  ·  交付倒计时  000 天" : "首付 30 万  /  360 期",
      "#493728",
      "#e6c487",
    );
    label(
      s * 9,
      y + 1.79,
      105.13,
      3.4,
      1.7,
      0,
      "已 售 罄",
      "178 万　　162 万　　148 万",
      "#852e24",
      "#e7cb93",
    );
  }
  label(
    -14,
    y + 2.57,
    88.86,
    2.4,
    0.437,
    pi,
    "１８０４",
    "周宁  业主",
    "#62291f",
    "#fbdbab",
  );
  box(-14, y + 2.63, 89, 1.91, 0.74, 0.19, wood, 2);
  // The showroom scale model. Its 18 storeys echo the unlit high-rises outside.
  for (const s of [-1, 1]) {
    const x = 3.62 * s;
    block(x - 1.58, x + 1.58, 96.32, 98.22, 1.79);
  }
  for (const s of [-1, 1]) for (const t of [1, 2, 3]) {
      const x = s * (2.34 + t * 0.25);
      box(x, y + 1.5, 103.98, 0.14, 3, 0.14, gold);
    }
  label(
    0,
    y + 2.55,
    111.85,
    3.39,
    0.5,
    pi,
    "业主通道　↓",
    "欢迎回家",
    "#533322",
    "#ffe0b0",
  );
  box(0, y + 2.67, 112, 3.35, 0.69, 0.22, wood, 2);
  const rooms = stagedRooms();
  const drawings = doorways();
  const footsteps = redBoots();
  return (p: Play) => {
    rooms(p);
    drawings(p);
    footsteps(p);
  };
}
function work(steam: Steam) {
  const tick = nightOffice(steam);
  const signs = clockPlaces(0);
  const reader = timeClock(0);
  const notice = attendance(0);
  tableByWindow(steam);
  floor(0, 120, 30, 16, 0x657883, 0);
  for (const x of [-9, -3, 3, 9]) {
    for (const z of [114.6, 119.4, 124.74]) light(x, y + 2.85, z, 0x87e5ff, 4);
  }
  for (const s of [-1, 1]) {
    box(s * 1.65, y + 1.4, 117, 0.61, 2.8, 0.62, 0xa0aaa4, 3);
    block(s * 1.65 - 0.31, s * 1.65 + 0.31, 116.69, 117.31);
  }
  for (let i = 0; i < 17; i++) box(-8 + i, y + 0.019, 121, 0.43, 0.02, 0.047, 0xadd5d6);
  return (p: Play) => {
    tick(p);
    signs(p);
    reader(p);
    notice(p);
  };
}
function family(steam: Steam, sectors: InsideSectors) {
  const { table, finish } = tableService(steam);
  const notice = sectors.collect("list", [-1.69, 1.69, 145.63, 146.1], () => attendance(1));
  const signs = sectors.collect("roles", [-11.61, 12.33, 133.35, 143.56], () => {
    const mats = clockPlaces(1);
    const reader = timeClock(1);
    return (p: Play) => {
      mats(p);
      reader(p);
    };
  });
  const poster = sectors.collect("portrait", [-2.63, -1.2, 131.9, 133.16], guestPortrait);
  const silk = sectors.collect("lanterns", [-14, 14, 129.29, 157.42], lanterns);
  floor(0, 137, 30, 18, 0x92392d, 0);
  floor(0, 155.5, 30, 19, 0x987c60, 2);
  // A full table contains hundreds of small ceramic and food surfaces.
  // Bake each table separately so looking down at one place setting does
  // not also draw every table in the same 12 metre cell.
  function serve(
    x: number,
    z: number,
    r: number,
    seats: number,
    color: number,
  ) {
    const reach = r + 0.64;
    sectors.collect(
      `table.${x}.${z}`,
      [x - reach, x + reach, z - reach, z + reach],
      () => table(x, z, r, seats, color),
    );
  }
  sectors.collect("dinner", [-15.2, 15.2, 128.121, 145.933], () => {
    weddingRoom();
    for (const s of [-1, 1]) {
      serve(s * 5.34, 132.02, 1.32, 6, 0xa82a21);
      serve(s * 5.34, 139.89, 1.29, 6, 0x9e2c25);
      // The east table leaves a full path from the nursery to the work pad.
      serve(s > 0 ? 11.46 : -12.35, 131.07, 1.22, 5, 0x9e2c25);
      vase(s * 13.9, 144.78, 1.91);
    }
  });
  const home = sectors.collect("home", [-15.2, 15.2, 146.027, 165.061], () => {
    livedIn();
    serve(0, 155.4, 1.55, 3, 0x8a5839);
    return oldApartment(steam);
  });
  for (const x of [-12, 0, 12]) {
    floor(x, 167.5, 2.62, 5, 0x8f7754, 2);
    light(x, y + 2.8, 167.5, x === 0 ? 0xabfff0 : 0xffb259, 4);
  }
  const service = sectors.collect(
    "tableware",
    [-14.45, 14.45, 129.33, 157.431],
    finish,
  );
  return (p: Play) => {
    signs(p);
    notice(p);
    service(p);
    poster(p);
    silk(p);
    home(p);
  };
}
// The end of the platform looks straight into the sales office. Its floor,
// walls and windows have to be present before the train doors open.
export function* salesFloor(camera?: Camera) {
  const sectors = new InsideSectors(camera);
  for (const w of walls) {
    if (w.s < 89.02 || w.kind === "hall" || w.kind === "dawn") continue;
    const x = (w.l + w.r) / 2;
    const z = (w.n + w.s) / 2;
    const width = w.r - w.l;
    const d = w.s - w.n;
    const modern = w.kind === "work";
    const old = w.kind === "old";
    const dinner = w.kind === "dinner";
    box(
      x,
      y + 1.5,
      z,
      width,
      3,
      d,
      modern ? 0xb0c3c4 : old ? 0xbcac86 : dinner ? 0xab735c : 0xe0ca9b,
      modern ? 3 : 0,
    );
    box(
      x,
      y + 0.47,
      z,
      width + 0.03,
      0.94,
      d + 0.03,
      modern ? 0x375662 : dinner ? 0x821f13 : old ? 0x446252 : wood,
      modern ? 3 : 2,
    );
    box(
      x,
      y + 0.95,
      z,
      width + 0.05,
      0.05,
      d + 0.05,
      modern ? 0x5d8a93 : old ? 0x6b482c : gold,
    );
    box(x, y + 0.096, z, width + 0.066, 0.192, d + 0.066, dark);
  }
  yield 0.817;
  const windows = sectors.collect(
    "windows",
    [-18.16, 18.16, 95.109, 127.861],
    cityWindows,
  );
  yield 0.859;
  const sales = sectors.collect("sales", [-18.4, 18.4, 88.4, 112.47], showroom);
  sectors.collect("sales.shadows", [-18.4, 18.4, 88.4, 112.47], mountShadows);
  return (p: Play) => {
    if (!sectors.update(p)) return;
    windows(p);
    sales(p);
  };
}
export function* interiors(camera?: Camera) {
  const sectors = new InsideSectors(camera);
  const steam = new Steam();
  const office = sectors.collect(
    "office",
    [-15.21, 15.21, 111.87, 128.12],
    () => work(steam),
  );
  yield 0.105;
  const dinners = family(steam, sectors);
  yield 0.264;
  for (const item of memories.slice(5)) {
    heirloomStand(item.x, item.z);
    block(item.x - 0.66, item.x + 0.66, item.z - 0.41, item.z + 0.41, 0.93);
  }
  sectors.collect("contacts", [-18, 18, 88.77, 165.23], () => {
    steam.mount();
    mountShadows();
  });
  return (p: Play) => {
    // Neither the closed shutter nor the illuminated film lets us see
    // the tables, invitation or place settings in the next room.
    const stop = p.stage < 6 && (!p.echoes.open[0] || p.goingToLab) ? 128.12 : Infinity;
    if (!sectors.update(p, stop)) return;
    office(p);
    dinners(p);
    steam.time(p.clock);
  };
}
