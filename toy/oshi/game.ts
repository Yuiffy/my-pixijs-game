import { defaultFrameLimit } from './frame-rate';
import { entryRadius, exitRadius, holdPrompt, holdStatus, vaultRadius, vaultSeconds } from './hold';
import { besidePress } from './lianhua-plan';
import { startRing, ringState, ringTip, tickRing } from './night-plan';
import { taste, tastingTip, finishBite } from './tastings';
import { beyondWuyi, gardenCaches, shrineLanding } from './garden-plan';
import { dishes, recovery, treat } from './provisions';
import { anchor, cutters, parasol } from './loadout';
import { hitCharge, benefits, epithet, gilded, gloss, npcLoot, onContact, onDefeat, preview, stock, type Find } from './finds';
import { asFan, distributeFans, fans, fanStrike } from './fans';
import { wildlife, populate, dealWildReward, wildStrike, awaken } from './wildlife';
import { traffic } from './traffic';
import { createOuting, outingTick, outingPrompt } from './outing';
import { canCall, dispatchState, dispatchTick } from './dispatch';
import { lockTurnRate } from './lock-turn';
import { finaleState, finaleTick, finaleKO } from './finale';
import { cast } from './lineup';
import { armament, profile } from './crew';
import { startPlunge, guidePlunge, landPlunge, plungeReach, plungeDrop } from './plunge';
import { gravity, jumpButton, leap } from './jump';
import { Recovery, carry, dropBeside, downed, putDown, selectDown } from './capture';
import { bulletin, draw, encode, Itinerary, logVisit, streetStarts, Visit } from './itinerary';
import { quickExit, route, streetDistances } from './nav';
import { isBasement, shore } from './river-ground';
import { dock, grab, jumpOff, zipState, zipStep } from './zip';
import { fallen, insideRing, lesson, Practice, spar } from './practice';
import { counterState, opening, startCounter, counterStep } from './counter';
import { garage, ride, leaveBike, toggleRide } from './mobility';
import { accept, tracking, collectOrder, sidestep, Hunt } from './hunt';
import { fill, drilling, drillTip, interactDrill, pumping } from './excavation';
import { Dream, dreamPrompt, dreamPickup, dreaming, returnToBed, waking } from './dream';
import { parcelPost, postHint, mail, sending, medical, installed } from './network';
import { support, supportState, supportTick } from './support';
import { minions, patrol, Impact, barrage, groundAttacks } from './patrol';
import { manifest, incoming, courier, ready, claim, dropped } from './courier';
import { album, absorbed, has, multiplier, points, tickAlbum } from './stamps';
import { arts, Art } from './arts';
import { outerDoors, districtDoors, bridgeWalkExit, padDistance, doorSeedPoint } from './district';
import { eastCache } from './east-plan';
import { atPierPreview, canVisit, previewCrossing, sailing, ferryState, dockPrompt, call, onDeck } from './voyage';
import { defaults, place, production } from './industry';
import {
  point,
  angle,
  delta,
  clamp,
  range,
  clear,
  floor,
  move,
  visible,
  random,
  exits,
  caches,
  Point,
  zone,
  dist,
  stores,
  circuits,
  vault,
  premium,
  outerCaches,
  mixSeeds,
} from './world';
import { initiate, moves, timing } from './combat';
import { think, noise, signal, Intel } from './intent';

import { names, roster, original, Role, actor, Actor, Action, live } from './entity';

export * from './entity';
export const weapons = ['折刃', '消防斧', '甩棍', '长刀', '破路锤', '双匕首', '双美工刀', '贝壳伞', '脆鲨锚'];
export const specs = [
  // damage, reach, timing, posture
  [20, 2.65, 0.42, 19],
  [31, 2.7, 0.66, 32],
  [17, 2.5, 0.33, 21],
  [23, 3.25, 0.51, 19],
  [42, 2.95, 0.85, 45],
  [14, 2.2, 0.27, 11],
  [16, 2.18, 0.295, 12],
  [22, 3.02, 0.46, 22],
  [36, 2.87, 0.74, 37],
];
export const fresh = () => ({
  ...defaults(),
  dates: [] as Role[],
  homeDates: {} as Partial<Record<Role, number>>,
  lastEvening: null as { role:Role; chapter:number } | null,
  mopeds: 0,
  van: false,
  foundPassage: false,
  loftVisited: false,
  clears: 0,
  soloClears: 0,
  pastimes: {} as Partial<Record<Role, import('./loft').Activity>>,
  homeTech: { carry: 0 } as Record<string, number>,
  version: 2,
  claims: [] as number[],
  history: [] as Visit[],
  dayWon: 0,
  dayBest: 0,
  painter: 0,
  guise: 0,
  body: 0,
  suit: 0,
  shirt: 0,
  jacket: 0,
  ration: 0,
  supper: 1,
  triple: 0,
  fiveStops: 0,
  mileage: 0,
  routes: [] as number[],
  parries: 0,
  ripostes: 0,
  cameraMotion: true,
  arrows: true,
  showPack: true,
  jumpMode: 1,
  orders: roster.map(() => 0),
  arrivals: roster.map(() => 0),
  bank: 0,
  owned: [] as Role[],
  lastHome: null as Role | null,
  runs: 0,
  wins: 0,
  level: 0,
  gear: 0,
  rig: 0,
  mine: 0,
  worker: 'cookie' as Role,
  boss: 0,
  best: 0,
  sensitivity: 1,
  volume: 0.62,
  quality: 2,
  frameLimit: defaultFrameLimit,
});
export type Save = ReturnType<typeof fresh>;
export type Mode =
  | 'title'
  | 'raid'
  | 'printRoom'
  | 'phone'
  | 'pause'
  | 'map'
  | 'bag'
  | 'result'
  | 'base'
  | 'house'
  | 'album'
  | 'archive'
  | 'book'
  | 'hunt';
export const title = (a: Actor) => (a.fan ? fans[a.fan].name : a.wild ? wildlife[a.wild].name : a.chief || (a.machine
    ? '扫地机器人'
    : a.boss
      ? '夜巡魔王'
      : a.guard === 3 || a.guard === 4
        ? '夜运追兵'
        : a.role === 'imp'
          ? minions[a.breed]
          : names[a.role]));
export const itemNames = ['矿石', '急救包', '武器箱', '稀有矿芯'];
export type Loot = Point & { kind: number; value: number; taken: boolean; gun: number; find?: Find; returned?: boolean };
const oreValue = (l: Loot) => (l.kind === 3 ? 45 : l.value);
export type Event = { p: Point; type: string; text: string; color: string; yaw?: number; weapon?: number; beat?: number; radius?: number; tape?: NonNullable<Impact['field']>['tape'] };
export class Game {
  mode: Mode = 'title';
  seed = 1;
  roaming = false;
  stroll: { line: number; step: number } | null = null;
  photo = false;
  tour = -1;
  stepNo = -1;
  tourGoal: Point | null = null;
  ticket = '';
  daily = 0;
  extraDaily = false;
  first = false;
  expanded = false;
  legacy27 = false;
  rng = random(1);
  time = 0;
  actors: Actor[] = [];
  outing = createOuting();
  called:Role[] = [];
  dispatch = dispatchState();
  finale = finaleState();
  player = actor('cookie', point(0, 30), 0);
  loot: Loot[] = [];
  doors = exits.slice();
  keys = new Set<string>();
  stick: number | null = null;
  yaw = 0;
  pitch = 0.19;
  lock = -1;
  msg = '';
  msgLife = 0;
  events: Event[] = [];
  captive: Role | null = null;
  recovery: Recovery | null = null;
  secondRecovery: Recovery | null = null;
  get passengers(): Role[] {
    return !this.captive ? [] : this.secondRecovery ? [this.captive, this.secondRecovery.role] : [this.captive];
  }
  get canCarry() {
    return !this.captive || (!this.secondRecovery && this.save.homeTech.carry >= 2);
  }
  get carryStyle() {
    const level = this.save.homeTech.carry;
    if (this.secondRecovery) return level >= 3 ? 'twin' : 'mixed';
    return level >= 1 ? 'back' : 'cradle';
  }
  get handsFull() {
    return !!this.captive && (this.carryStyle === 'cradle' || this.carryStyle === 'mixed');
  }
  chosenId = -1;
  // Snapshot the duration: a street stamp picked during a countdown
  // only affects the next call.
  holdSeconds = 6;
  beginHold() {
    this.holdSeconds = has(this, 10) ? 3 : 6;
    return this.holdSeconds;
  }
  extract = 0;
  extractAt = -1;
  // One consignment per raid. The offer stays at the original door even if
  // the player changes direction or another cache is opened.
  express: { origin: Point; door: (typeof exits)[number]; accepted: boolean; ambush: boolean; paid: boolean } | null = null;
  get carryingCore() {
    return this.express && this.player.bag >= 45 && !this.unknownCrossing(this.express.door) ? this.express : null;
  }
  get rushDoor() {
    const offer = this.carryingCore;
    return offer?.accepted ? offer.door : null;
  }
  offerDelivery() {
    if (this.express || this.roaming || this.dream || this.practice || this.tour >= 0 || this.outing.role) return;
    const doors = this.knownDoors;
    const distances = streetDistances(this.player, doors);
    const near = Math.min(...distances);
    const options = doors.map((door, i) => ({ door, meters: distances[i] }))
      .filter(o => Number.isFinite(o.meters) && o.meters >= near + 20 && o.meters <= near + 180)
      .sort((a, b) => a.meters - b.meters);
    if (!options.length) return;
    this.express = { origin: point(this.player.x, this.player.z, this.player.y), door: options[0].door, accepted: false, ambush: false, paid: false };
    this.say('矿芯到手 · N 就近撤离  /  M 加急交货 +25 矿、1 合金', 5);
  }
  selectDelivery() {
    const offer = this.carryingCore;
    if (!offer || this.extractAt >= 0 || this.boat.boarding) return false;
    offer.accepted = true;
    this.focus = offer.door;
    this.say(`加急交货 · ${offer.door.name} · N 改为就近撤离`, 3);
    return true;
  }
  private beginDelivery() {
    const offer = this.express!;
    this.holdSeconds += 3;
    this.extract = this.holdSeconds;
    this.alertStreet(this.player, 65);
    if (offer.ambush) return;
    offer.ambush = true;
    // Spawn on the walkable approach, not at a random offset inside a building.
    const approach = route(offer.door, offer.origin);
    const q = approach.find(v => range(v, offer.door) >= 10 && range(v, offer.door) < 20);
    if (!q) return;
    const a = actor('imp', point(q.x, q.z, q.y), this.actors.length);
    asFan(a, q.x > 0 ? 'jelly' : 'shark', 85);
    a.guard = 2;
    a.alert = 18;
    a.target = 0;
    a.goal = point(this.player.x, this.player.z, this.player.y);
    this.actors.push(a);
  }
  won = false;
  reason = '';
  earned = 0;
  boss = false;
  shake = 0;
  freeze = 0;
  buffer = '';
  expiry = 0;
  spare = 1;
  held: Find | undefined = undefined;
  reserve: Find | undefined = undefined;
  discovered: number[] = [];
  benefits = benefits();
  slot = 1;
  hitCount = 0;
  raidName = '';
  focus: Point | null = null;
  visited: number[] = [];
  tasted: number[] = [];
  tastingUntil = 0;
  hoops = ringState();
  buff = false;
  // Building a route can still fail while resident models are being fetched.
  // Keep the reserved loadout off the save until gameplay really starts.
  private packing: { blades: number; kits: number; scans: number } | null = null;
  get deploying() {
    return this.packing !== null;
  }
  deploy() {
    const load = this.packing;
    if (!load) return;
    this.packing = null;
    this.save.runs++;
    this.save.blades -= load.blades;
    this.save.kits -= load.kits;
    this.save.scans -= load.scans;
    this.persist();
  }
  scan = 0;
  autosave = 0;
  power = 0;
  powered = false;
  open = false;
  unlock = 0;
  alarm = 0;
  bonus = 0;
  rawHits = 0;
  weather = 0;
  hunt: Hunt | null = null;
  practice: Practice | null = null;
  counter = counterState();
  zip = zipState();
  mob = garage();
  dig = drilling();
  dream: Dream | null = null;
  post = parcelPost();
  help = supportState();
  bursts: Impact[] = [];
  parcel = manifest();
  album = album();
  boat = ferryState();
  previewArrival: number | null = null;
  deckVisit: { since: number; yaw: number; pitch: number } | null = null;
  intel: Intel[] = [];
  name = title;
  foot = 0;
  rescued = 0;
  constructor(
    public save: Save,
    public persist: () => void = () => {},
  ) {}
  get remaining() {
    return Math.max(0, 720 + this.finale.overtime - this.time);
  }
  reset() {
    Object.assign(this, new Game(this.save, this.persist));
  }
  revisit(plan: Itinerary) {
    this.start(plan.seed, plan.mark, plan);
  }
  start(seed = Math.floor(Math.random() * 4294967296), mark: Role | null = null, prior?: Itinerary) {
    this.reset();
    const first = prior ? prior.first : this.save.runs === 0;
    const owned = prior ? prior.owned : this.save.owned;
    const remotePlan = prior ? prior.remote : !!mark && this.save.orders.some((n) => n > 0);
    this.first = first;
    this.expanded = prior
      ? !!prior.expanded
      : !first || (mark !== null && !original.includes(mark)) || owned.some((id) => !original.includes(id));
    this.legacy27 = !!prior?.legacy27;
    const east = prior ? !!prior.east : this.expanded;
    this.ticket = encode({ east, legacy27: this.legacy27, seed, mark, first, owned, remote: remotePlan, expanded: this.expanded });
    const day = bulletin();
    this.daily = day.code === this.ticket ? day.day : 0;
    this.weather = first ? 0 : seed % 3;
    this.seed = seed;
    this.rng = random(seed);
    this.pitch = 0.18;
    const shuffle = <T>(a: T[]) => draw(a, this.rng);
    const spawn = streetStarts(first, this.rng, east);
    const p = actor('cookie', spawn[0], 0);
    this.player = p;
    p.max += this.save.level * 9 + (this.save.dreams ? 12 : 0);
    p.hp = p.max;
    p.ration = this.save.ration;
    p.med += this.save.rig > 1 ? 1 : 0;
    const s = this.save;
    const pack = (count: number) => Number(s.autoPack && count > 0);
    this.packing = { blades: pack(s.blades), kits: pack(s.kits), scans: pack(s.scans) };
    this.buff = !!this.packing.blades;
    p.med += this.packing.kits;
    this.scan = this.packing.scans * 65 + (s.radio ? 18 : 0);
    p.weapon = this.save.gear;
    this.spare = p.weapon === 1 ? 0 : 1;
    p.yaw = angle(p, point(0, 0));
    // Give each arrival a useful first landmark, without changing the spawn draw.
    for (const [x, z, degrees, pitch] of [
      [33, -54, -90, 0.12],
      [43, 130, -135, 0.12],
      [115, 119, 59, -0.078],
      [199, 72, -35, -0.144],
      [178, -24, 90, -0.044],
      [27, 42, -67, 0.039],
      [88, 46, 104, -0.12],
      [-60, 28, 90, -0.086],
      [58, 59, 263, 0.114],
      [84, -48, -100.3, 0.032],
      [65, -26, 15.7, 0.032],
    ]) if (p.x === x && p.z === z) {
        p.yaw = (degrees * Math.PI) / 180;
        this.pitch = pitch;
      }
    this.yaw = p.yaw;
    this.actors = [p, actor('imp', point(0, -56), 1)];
    const king = this.actors[1];
    king.max = 490 + Math.min(200, 40 * this.save.boss);
    king.hp = king.max;
    const chosen = cast(seed, owned, mark, first, this.expanded, this.rng, this.legacy27);
    const starts = spawn
      .slice(1)
      .filter((v) => range(v, p) > 16 && range(v, this.actors[1]) > 10)
      .sort((a, b) => range(p, a) - range(p, b));
    // The introductory hunt starts close. Experienced players can follow an echo across a longer route.
    if (mark && remotePlan) {
      const remote = starts.slice(0, -4).filter((v) => range(v, p) > 40 && range(v, p) < 110);
      if (remote.length) {
        const j = starts.indexOf(remote[seed % remote.length]);
        [starts[0], starts[j]] = [starts[j], starts[0]];
      }
    }
    chosen.forEach((role, i) => {
      const a = actor(role, starts[i === 0 ? 0 : starts.length - i], this.actors.length);
      a.yaw = angle(a, p);
      a.brain = i * 0.2;
      a.weapon = armament(role);
      this.actors.push(a);
    });
    for (const q of shuffle(caches)
      .filter((v) => range(p, v) > 9 && v.y === 0)
      .slice(0, 11)) {
      const o = actor('imp', q, this.actors.length);
      this.actors.push(range(p, q) > 25 ? patrol(o, seed) : o);
    }
    this.loot = shuffle(caches)
      .slice(0, 34)
      .map((v, i) => ({
        ...v,
        kind: i % 8 === 0 ? 3 : i % 5 === 0 ? 1 : i % 3 === 0 ? 2 : 0,
        value: 7 + Math.floor(this.rng() * 10),
        taken: false,
        gun: 1 + Math.floor(this.rng() * 5),
      }));
    this.doors = shuffle(exits).slice(0, 3);
    this.power = first ? 0 : Math.floor(this.rng() * circuits.length);
    this.powered = installed(s, 2);
    this.open = false;
    this.unlock = 0;
    this.alarm = 0;
    this.bonus = 0;
    this.rawHits = 0;
    for (const [i, pos] of Array.from(shuffle(premium).slice(0, 9).entries())) {
      this.loot.push({
        ...pos,
        kind: i % 4 === 0 ? 3 : i % 2 === 1 ? 0 : 2,
        value: 18,
        taken: false,
        gun: 1 + Math.floor(this.rng() * 5),
      });
    }
    // Independent shuffle leaves the inner district seed stable.
    const edge = random(mixSeeds(seed, 0x7bd4036));
    // Keep the original 45 stashes in place, including their contents.
    const pool = draw(outerCaches.slice(0, -eastCache.length), edge).slice(0, 45);
    const eastSeed = random(mixSeeds(seed, 0xeca573));
    pool.push(...draw(outerCaches.slice(-eastCache.length), eastSeed).slice(0, 11));
    for (let i = 0; i < pool.length; i++) {
      const v = pool[i];
      this.loot.push({
        ...v,
        kind: i % 6 === 0 ? 3 : i % 4 === 0 ? 1 : i % 3 === 0 ? 2 : 0,
        value: 11 + Math.floor(edge() * 14),
        taken: false,
        gun: 1 + Math.floor(edge() * 5),
      });
      if (i < 45 && i % 3 === 0 && range(v, p) > 10) this.actors.push(patrol(actor('imp', v, this.actors.length), seed));
    }
    populate(this);
    for (const d of outerDoors
      .slice(0, east || first ? outerDoors.length : 4)
      .sort((a, b) => range(p, doorSeedPoint(b)) - range(p, doorSeedPoint(a)))
      .slice(0, 3)) this.doors.push(d);
    this.doors.push(...districtDoors);
    if (!this.doors.includes(bridgeWalkExit)) this.doors.push(bridgeWalkExit);
    const rival = this.actors[2];
    fill(this);
    stock(this.loot, seed);
    // Append a separately seeded draw. An old route still rolls the
    // same weapons, affixes and opponents in the original district.
    const grove = random(mixSeeds(seed, 0x50bee1));
    const baskets = draw(gardenCaches, grove).slice(0, 8).map(([x, z], i) => ({
      ...point(x, z, shrineLanding(x, z) || shore(z, x)),
      kind: i === 0 || i === 5 ? 3 : i % 3 === 0 ? 1 : i % 3 === 1 ? 2 : 0,
      value: 17 + Math.floor(grove() * 12),
      taken: false,
      gun: 1 + Math.floor(grove() * 5),
    }));
    stock(baskets, mixSeeds(seed, 0x501ef));
    this.loot.push(...baskets);
    // Leave the vendor's interaction area open. Each lane offers one box
    // away from the through route; the loft always rewards the climb.
    const stalls = random(mixSeeds(seed, 0x50cafe));
    const goods = [
      [point(-38.1, 95.94), point(-21.448, 88.32)],
      [point(-20.26, 101.6), point(-31.31, 101.46)],
      [point(-127, 50), point(-105, 28), point(-129.21, 39), point(-129.3, 57.8)],
      [point(121.48, -39.83)],
      [point(118.6, -29.3, 4.5), point(121.5, -31.3, 4.5)],
      [point(-76.71, 24.08), point(-65.32, 12.9)],
      [point(-74.33, 20.46, 4.5), point(-65.55, 30.45, 4.5)],
    ].map((options, i) => ({
      ...options[Math.floor(stalls() * options.length)],
      kind: [0, 2, 1, 0, 3, 1, 3][i],
      value: 13 + Math.floor(stalls() * 10),
      taken: false,
      gun: 1 + Math.floor(stalls() * 5),
    }));
    stock(goods, mixSeeds(seed, 0x50cafe02));
    this.loot.push(...goods);
    const local = this.loot.filter((l) => l.y === 0 && npcLoot(rival, l) && range(l, p) < 12).sort((a, b) => range(a, p) - range(b, p));
    if (mark) this.hunt = accept(this, rival);
    else rival.hunt = local[0] || point(p.x + 1, p.z - 2);
    for (const a of this.actors) if (a.role !== 'imp' && a.id) a.med = 1;
    distributeFans(this);
    this.parcel.reserve = incoming(this);
    this.raidName = zone(p);
    this.keys.clear();
    this.events = [];
    this.mode = 'raid';
    this.say(
      mark ? `追猎 ${names[mark]} · 每 10 秒双方互相定位` : '搜取物资，击倒干员后按 E 俘获 · M 查看撤离点',
      5,
    );
  }
  say(t: string, life = 2.5) {
    this.msg = t;
    this.msgLife = life;
  }
  fx(p: Point, type: string, text = '', color = '#ffe8a6') {
    this.events.push({
      p: point(p.x, p.z, p.y),
      type,
      text,
      color,
      yaw: (p as Actor).yaw,
      radius: (p as Impact).radius,
      tape: (p as Impact).field?.tape,
      weapon: (p as Actor).weapon,
      beat: (p as Actor).contact,
    });
  }
  collectWeapons() {
    for (const w of [this.player.weapon, this.spare]) {
      if (this.save.unlock.includes(w)) continue;
      this.save.unlock.push(w);
      this.discovered.push(w);
    }
  }
  finish(won: boolean, reason: string) {
    if (this.mode !== 'raid') return;
    // An explicit retreat before the first tick is still a real departure.
    this.deploy();
    this.won = won;
    this.reason = reason;
    this.mode = 'result';
    this.keys.clear();
    if (this.dream) {
      waking(this, won);
      return;
    }
    this.earned = won ? this.player.bag : has(this, 12) ? Math.floor(this.player.bag * 0.4) : 0;
    collectOrder(this);
    logVisit(this);
    if (!won && this.earned) this.save.bank += this.earned;
    if (won) {
      this.save.wins++;
      if (this.finale.won) {
        this.save.clears++;
        if (!this.finale.joined.length) this.save.soloClears++;
      }
      this.save.bank += this.earned;
      if (this.visited.length >= 3) this.save.triple++;
      if (this.visited.length === stores.length) this.save.fiveStops++;
      this.save.deep += this.dig.completed;
      this.save.shifts += this.dig.shifts;
      this.save.parcels += this.parcel.opened;
      if (this.open) this.save.vaults++;
      this.save.alloy += this.bonus;
      if (this.boss) {
        this.save.boss++;
        this.save.alloy += 3;
      }
      for (const role of this.passengers) {
        this.save.totalCaptures++;
        this.save.lastHome = role;
        const ix = roster.indexOf(role);
        if (ix >= 0) this.save.arrivals[ix]++;
        if (!this.save.owned.includes(role)) {
          this.save.owned.push(role);
          if (!this.save.support) this.save.support = role;
          place(this.save, role);
        }
      }
      this.collectWeapons();
      this.save.best = Math.max(this.save.best, this.earned);
    }
    this.persist();
  }
  act(a: Actor, act: Action, t: number) {
    a.act = act;
    a.tasting = -1;
    a.elapsed = 0;
    a.duration = t;
    a.landed = false;
  }
  cycle(direction: number) {
    if (this.mode !== 'raid') return;
    if (this.lock < 0) {
      selectDown(this, direction);
      return;
    }
    const p = this.player;
    const focus = this.actors[this.lock];
    const list = this.actors
      .filter((a) => a !== p && !a.ally && live(a) && range(p, a) < 25 && visible(p, a))
      .sort((a, b) => angle(p, a) - angle(p, b) || a.id - b.id);
    if (list.length) this.lock = list[(list.indexOf(focus) + direction + list.length) % list.length].id;
  }
  empower(n: number) {
    const p = this.player;
    const old = p.charge;
    p.charge = Math.min(100, old + n);
    if (p.charge === 100 && old < 100) this.fx(p, 'ready', 'C · 战技就绪', arts[p.weapon].color);
  }
  // Until the first crossing, N and the HUD must agree on a reachable
  // exit without disclosing the route through Wuyi Lu.
  get beforeCrossing() {
    return !this.save.foundPassage && !beyondWuyi(this.player) && !isBasement(this.player);
  }
  unknownCrossing(q:Point) {
    // A B1 shop can sit below the road without revealing how to reach
    // the plaza. Sidebar buttons copy the coordinates of the counter.
    return this.beforeCrossing && beyondWuyi(q) && !(isBasement(q) && stores.some(s => range(s, q) < 0.1));
  }
  get knownDoors() {
    return this.beforeCrossing ? this.doors.filter(d => !this.unknownCrossing(d)) : this.doors;
  }
  get markedDoor() {
    const t = this.focus;
    return t && this.doors.find((d) => range(d, t) < 0.1);
  }
  get doorHere() {
    const p = this.player;
    return this.doors.find((d) => Math.abs(p.x - d.x) < entryRadius && Math.abs(p.z - d.z) < entryRadius && padDistance(p, d) < entryRadius);
  }
  navigateExit() {
    if (this.dream || this.practice) return;
    if (this.roaming) {
      this.stroll = null;
      this.focus = null;
      this.say('已清除导航', 1.5);
      return;
    }
    if (this.express?.accepted && this.extractAt < 0) {
      this.express.accepted = false;
      this.focus = null;
    }
    const next = this.markedDoor ? null : quickExit(this.player, this.knownDoors);
    this.focus = next;
    this.say(next ? `步行撤离 · ${next.name}` : '已取消导航', 1.55);
  }
  key(button: string) {
    const code = jumpButton(this, button);
    const p = this.player;
    if (this.mode !== 'raid') return;
    if (this.outing.bond !== 'free') return;
    if (this.deckVisit) {
      if (code === 'KeyE') {
        this.yaw = this.deckVisit.yaw;
        this.pitch = this.deckVisit.pitch;
        this.deckVisit = null;
      }
      return;
    }
    if (this.roaming && code === 'KeyE') {
      if (canVisit(this)) {
        this.deckVisit = { since: this.time, yaw: this.yaw, pitch: this.pitch };
        this.pitch = 0;
        this.focus = null;
        this.stroll = null;
        p.pace = 0;
      } else if (previewCrossing(this)) {
        this.say('客船正在驶来，去栈桥尽头看靠岸吧', 3);
      } else if (!startRing(this)) taste(this);
      return;
    }
    if (this.roaming && code === 'KeyN') return this.navigateExit();
    if (this.roaming && !['KeyH', 'Space', 'Jump', 'heavy'].includes(code)) return;
    if (this.practice && lesson(this, code)) return;
    if (p.act === 'riposte' && p.elapsed < 0.65) return;
    if (p.zipping) {
      if (code === 'KeyH' || code === 'Space' || code === 'Jump') jumpOff(this);
      return;
    }
    if (code === 'KeyN' && !this.dream && !this.practice) return this.navigateExit();
    if (this.handsFull && ['light', 'heavy', 'KeyC', 'KeyF', 'KeyH'].includes(code)) {
      if (code === 'light' || code === 'heavy') this.keys.delete(code);
      this.say('双手正抱着人 · Y 放下后可作战、骑车或挂索', 1.8);
      return;
    }
    if (code === 'KeyY' && this.captive) {
      if (p.jumping || p.vy || this.dig.ride > 0 || this.boat.boarding) {
        this.say('落地后再放下', 1.2);
        return;
      }
      if (p.riding) leaveBike(this);
      const seated = putDown(this);
      if (seated) this.say(`放下 ${title(seated)} · 24 秒内可按 E 再次带走`, 2.3);
      return;
    }
    if (code === 'KeyH' && p.jumping) return;
    if (code === 'KeyH') {
      const i = dock(this);
      if (i >= 0) {
        grab(this, i);
        return;
      }
      toggleRide(this);
      return;
    }
    if (p.riding) {
      if (
        ['light', 'heavy', 'KeyC', 'Space', 'Jump', 'KeyE', 'KeyQ', 'KeyF', 'KeyR', 'KeyX', 'KeyB'].includes(code)
      ) leaveBike(this);
      else if (!['KeyG', 'Digit1', 'Digit2'].includes(code)) return;
    }
    if (code === 'KeyQ') {
      if (this.lock >= 0) this.lock = -1;
      else {
        const list = this.actors.filter((a) => a !== p && !a.ally && live(a) && range(p, a) < 25 && visible(p, a));
        const score = (a: Actor) => range(p, a) + Math.abs(delta(this.yaw, angle(p, a))) * 6;
        this.lock = list.sort((a, b) => score(a) - score(b))[0]?.id ?? -1;
        if (this.lock < 0) this.say('附近没有可锁定目标', 1);
      }
      return;
    }
    if (this.dream && code === 'KeyT') {
      returnToBed(this);
      return;
    }
    if (code === 'KeyG') {
      if (!this.dream) support(this);
      return;
    }
    if (code === 'KeyT') {
      selectDown(this, 1);
      return;
    }
    if (code === 'KeyB') {
      if (this.captive) {
        const { down } = downed(this);
        if (down) this.pickUpAgent(down, true);
      }
      return;
    }
    if (code === 'KeyX') {
      const { down } = this.nearby();
      if (down) {
        if (!down.spent) {
          p.bag += 13;
          this.fx(p, 'pick', '矿石 +13');
          down.spent = true;
        }
        down.act = 'out';
        this.chosenId = -1;
        this.say(`已经放走 ${title(down)}`);
      }
      return;
    }
    if (code === 'KeyE') {
      this.interact();
      return;
    }
    if (code === 'Digit1' || code === 'Digit2') {
      const slot = code === 'Digit1' ? 1 : 2;
      if (p.act === 'idle' && slot !== this.slot) {
        this.slot = slot;
        [p.weapon, this.spare] = [this.spare, p.weapon];
        [this.held, this.reserve] = [this.reserve, this.held];
        this.say(`${weapons[p.weapon]} · ${epithet(this.held) || arts[p.weapon].name}`, 1);
      }
      return;
    }
    // Movement is read from keys. Changing direction must not replace a queued action.
    if (!['Jump', 'Space', 'KeyF', 'KeyC', 'KeyR', 'light', 'heavy'].includes(code)) return;
    this.buffer = code;
    this.expiry = 0.22;
    this.consume();
  }
  // Drop queued input without cancelling an action already in progress.
  clearCombatInput() {
    this.keys.delete('light');
    this.keys.delete('heavy');
    this.buffer = '';
    this.expiry = 0;
  }
  get shiftHeld() {
    return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
  }
  input() {
    if (this.outing.bond === 'ride') return null;
    if (this.stick !== null) return this.yaw + this.stick;
    const z = +this.keys.has('KeyW') - +this.keys.has('KeyS');
    const x = +this.keys.has('KeyD') - +this.keys.has('KeyA');
    return x || z ? this.yaw + Math.atan2(x, z) : null;
  }
  consume() {
    const p = this.player;
    const k = this.buffer;
    if (!k || this.expiry <= 0) return;
    if (k === 'Jump') {
      if (leap(this)) this.buffer = '';
      return;
    }
    if (p.jumping && k === 'Space') return;
    if (
      p.act !== 'idle' &&
      p.act !== 'block' &&
      !(p.act === 'heavy' && p.hold > 0 && !p.landed && (k === 'Space' || k === 'KeyF')) &&
      !((k === 'Space' || k === 'KeyF' || k === 'KeyC') && p.landed && p.elapsed > p.duration * 0.6)
    ) return;
    this.buffer = '';
    const aim = this.actors[this.lock];
    if (k === 'Space' && p.stamina >= 22) {
      p.stamina -= 22;
      p.dodged = false;
      p.yaw = this.input() ?? this.yaw;
      this.act(p, 'roll', 0.46);
      p.immune = 0.33;
      this.fx(p, 'roll');
    } else if (k === 'KeyF' && p.stamina >= 7) {
      p.stamina -= 7;
      p.yaw = aim ? angle(p, aim) : this.yaw;
      this.act(p, 'parry', 0.46);
      this.fx(p, 'guard');
    } else if (k === 'KeyC') {
      const art = arts[p.weapon];
      if (p.charge < 100) {
        this.say('命中、弹反或极限闪避可充能', 1.1);
        return;
      }
      const target =
        aim ||
        this.actors
          .filter(
            (a) => a !== p &&
              !a.ally &&
              live(a) &&
              range(a, p) < art.reach + art.rush &&
              visible(a, p) &&
              Math.abs(delta(this.yaw, angle(p, a))) < 1.05,
          )
          .sort((a, b) => range(a, p) - range(b, p))[0];
      p.yaw = target ? angle(p, target) : this.yaw;
      p.charge = 0;
      p.contact = 0;
      p.rainGuard = false;
      if (p.weapon === cutters) for (const foe of this.actors) foe.marked = 0;
      p.immune = art.immune;
      if (p.weapon === 2) p.stamina = 100;
      this.act(p, 'art', art.duration);
      this.fx(p, 'power', art.name, art.color);
    } else if (k === 'KeyR') {
      const meal = recovery(this);
      if (!p.med) this.say(`${meal.name}用完了`, 0.95);
      else if (p.hp >= p.max && !(meal.cleanse && p.slow > 0)) this.say('生命已满', 0.7);
      else this.act(p, 'heal', meal.seconds);
    } else if (k === 'light' || k === 'heavy') {
      const heavy = k === 'heavy';
      if (heavy && p.jumping) {
        startPlunge(this);
        return;
      }
      const cost = heavy ? 26 : 11;
      if (p.stamina < cost) {
        this.say('体力不足', 0.5);
        return;
      }
      p.stamina -= cost;
      p.hold = 0;
      p.combo = p.chain > 0 ? (p.combo + 1) % 3 : 0;
      p.chain = 0.98;
      const closest = this.actors
        .filter(
          (a) => a !== p &&
            !a.ally &&
            live(a) &&
            range(a, p) < 4.2 &&
            visible(a, p) &&
            Math.abs(delta(this.yaw, angle(p, a))) < 1.15,
        )
        .sort((a, b) => range(a, p) - range(b, p))[0];
      p.yaw = aim ? angle(p, aim) : closest ? angle(p, closest) : this.yaw;
      this.act(p, k, specs[p.weapon][2] * (heavy ? 1.6 : 1));
    }
  }
  get objective() {
    return this.practice || this.dream || this.open || this.finale.active ? null : this.powered ? vault : circuits[this.power];
  }
  alertStreet(p: Point, distance: number) {
    this.alarm = 9;
    for (const a of this.actors) {
      if (a.id === 0 || a.ally || !live(a) || range(a, p) > distance) continue;
      a.alert = 9;
      a.target = 0;
      a.goal = point(p.x, p.z, p.y);
      a.lastSeen = a.goal;
      a.repath = 0;
    }
  }
  openVault() {
    this.unlock = vaultSeconds;
    this.alertStreet(vault, 57);
    if (this.actors.some((a) => a.guard === 1 && live(a))) return;
    for (const pos of [point(-49, -38, 9), point(-42, -48, 9)]) {
      const a = actor('imp', pos, this.actors.length);
      a.guard = 1;
      asFan(a, pos.x === -49 ? 'bonbon' : 'bunny', 85);
      a.goal = vault;
      a.target = 0;
      a.alert = 12;
      a.tech = 'rush';
      this.actors.push(a);
    }
    this.fx(vault, 'alarm');
    this.say('警报响起 · 守住金库，退到 6 米外会中断', 3);
  }
  nearby() {
    const p = this.player;
    const { down } = downed(this);
    // Reject far cases before terrain/line-of-sight queries. Prefer a
    // fresh case to a returned weapon even if the latter is closer.
    let loot: Loot | undefined;
    let nearest = 2.75;
    for (const l of this.loot) {
      if (l.taken || Math.abs(l.x - p.x) >= 2.75 || Math.abs(l.z - p.z) >= 2.75) continue;
      if (loot && !loot.returned && l.returned) continue;
      const d = range(l, p);
      if (d >= 2.75 || (!!l.returned === !!loot?.returned && d >= nearest) || !visible(p, l)) continue;
      loot = l;
      nearest = d;
    }
    const door = this.doorHere;
    const shop = stores.find((s, i) => Math.abs(p.y - s.y) < 1.68 && range(p, s) < 2.36 && !this.visited.includes(i) && visible(p, s));
    const power = !this.powered && range(p, circuits[this.power]) < 2.45 && visible(p, circuits[this.power]);
    const safe = !this.open && range(p, vault) < 2.7 && visible(p, vault);
    return { down, loot, door, shop, power, safe };
  }
  prompt(card = false) {
    if (canCall(this)) return '拨打电话';
    const outing = outingPrompt(this);
    if (outing) return outing;
    if (this.deckVisit) return '回到码头';
    if (canVisit(this)) return '登船夜游';
    if (atPierPreview(this)) return '呼叫水上巴士靠岸';
    if (this.roaming) return besidePress(this) ? '印一张柳州版画' : ringTip(this) || tastingTip(this);
    const hold = holdStatus(this);
    if (hold) {
      const capture = this.canCarry && downed(this).down;
      const counter = !capture && !this.handsFull && !this.player.zipping && opening(this);
      return holdPrompt(hold, card, counter ? `破势追击 · ${title(counter)}` : '');
    }
    if (this.player.zipping) return '';
    if (this.player.act === 'riposte' && this.player.elapsed < 0.65) return '';
    if (this.practice) return opening(this) ? '破势追击' : '';
    const { down, loot, door, shop, power, safe } = this.nearby();
    if (this.dream) {
      const t = dreamPrompt(this);
      if (t) return t;
    }
    if (down && this.canCarry) return `俘获 ${title(down)}`;
    const riposte = !this.handsFull && opening(this);
    if (riposte) return `破势追击 · ${title(riposte)}`;
    const water = dockPrompt(this);
    if (water) return water;
    const deep = drillTip(this);
    if (deep) return deep;
    const post = postHint(this);
    if (post) return post;
    if (ready(this)) return '领取夜运补给 · 65 矿石 / 2 合金';
    if (power) return '接通百货电源 · 开启天台金库';
    if (safe) return this.powered ? '开启金库 · 警报 8 秒' : `未通电 · 导航到${circuits[this.power].name}`;
    if (door && this.extractAt < 0) return door === this.rushDoor ? '加急交货 · 追兵来袭 · 多守 3 秒' : `呼叫撤离 · ${door.name}`;
    if (shop) return `${shop.name} · ${shop.bonus}`;
    if (loot) {
      const bonus = this.lootBonus(loot);
      if (loot.kind === 2) return this.player.act === 'idle' ? preview(this, loot, weapons, card, bonus) : '';
      const gain = loot.kind === 1 ? `${dishes[this.player.ration].name} +1`
        : loot.kind === 3 ? `稀有矿芯 · 矿石 +${oreValue(loot)}` : `${itemNames[loot.kind]} +${oreValue(loot)}`;
      return `拾取 ${gain}${bonus ? ` · 夜市批发 +${bonus} 矿石` : ''}`;
    }
    return ringTip(this) || tastingTip(this);
  }
  private lootBonus(l: Loot) {
    return !l.returned && has(this, 13) ? 10 : 0;
  }
  take(a: Actor, l: Loot) {
    const player = a === this.player;
    if (l.taken || (!player && !npcLoot(a, l))) return;
    // Do not change the art timeline or contact weapon in the middle of a swing.
    if (l.kind === 2 && a.act !== 'idle') return;
    const first = !l.returned;
    const bonus = player ? this.lootBonus(l) : 0;
    l.taken = true;
    let text = '';
    if (l.kind === 1) {
      a.med++;
      text = `${dishes[a.ration].name} +1`;
    } else if (l.kind === 2) {
      // Replace exactly the active slot, even for two copies of the same
      // model. The case is now a reversible swap, never a second payout.
      if (player) {
        [a.weapon, l.gun] = [l.gun, a.weapon];
        [this.held, l.find] = [l.find, this.held];
        l.returned = true;
        l.taken = false;
      } else a.weapon = l.gun;
      text = [epithet(this.held), weapons[a.weapon]].filter(Boolean).join(' · ');
    } else {
      const n = oreValue(l);
      a.bag += n;
      text = `矿石 +${n}`;
    }
    if (a === this.player) {
      if (first) points(this, l.kind === 3 ? 28 : 13);
      if (bonus) {
        a.bag += bonus;
        text += ` · 额外 +${bonus}`;
      }
      noise(this, a, 8, a.id);
      this.say(text, 1.2);
      if (first && l.kind === 3) this.offerDelivery();
      const reward = first && l.kind === 2 && gilded(this.held);
      this.fx(a, reward ? 'jackpot' : 'pick', reward ? `双效 · ${text}` : text, l.kind === 2 ? gloss(this.held) : '#97ffee');
    }
  }
  pickUpAgent(down: Actor, swap = false) {
    const p = this.player;
    if ((!swap && !this.canCarry) || down.act !== 'down') return;
    if (!down.spent) points(this, 24);
    const previous = carry(this, down, swap);
    if (this.handsFull) {
      this.clearCombatInput();
      if (['light', 'heavy', 'parry', 'block', 'art', 'plunge'].includes(p.act)) this.act(p, 'idle', 0);
    }
    this.chosenId = -1;
    // Rescuing someone during a hold must not point away from the circle.
    if (!this.focus || 'pursuit' in this.focus || range(this.focus, p) < 3) {
      const staying = this.extractAt >= 0 || this.unlock > 0 || this.boat.boarding || (this.boat.called && onDeck(this));
      this.focus = staying ? null : quickExit(p, this.knownDoors);
    }
    noise(this, p, installed(this.save, 4) ? 9 : 26, 0);
    this.say(
      `${previous ? '换俘' : '已俘获'} ${title(down)} · ${this.handsFull ? '公主抱 · Y 放下再战' : '背负中 · 可自由战斗'}`,
      4,
    );
    this.fx(p, 'pick', `俘获 ${title(down)}`);
    this.lock = -1;
  }
  interact() {
    if (this.practice) {
      const opponent = opening(this);
      if (opponent) startCounter(this, opponent);
      return;
    }
    const p = this.player;
    const { down, loot, door, shop, power, safe } = this.nearby();
    if (this.dream && dreamPickup(this)) return;
    const riposte = !this.handsFull && opening(this);
    if ((!down || !this.canCarry) && riposte) {
      startCounter(this, riposte);
      return;
    }
    if (down && this.canCarry) {
      this.pickUpAgent(down);
      return;
    }
    // Keep clutch captures and ripostes; E shouldn't take unseen loot
    // while the prompt is showing a hold timer.
    if (this.extractAt >= 0 || this.boat.boarding || this.unlock > 0) return;
    if (call(this) || interactDrill(this) || mail(this) || claim(this)) {
      /* The active landmark consumed this interaction. */
    } else if (power) {
      points(this, 20);
      this.powered = true;
      this.fx(p, 'alarm');
      this.say('金库已通电 · 上三楼天台', 4);
      this.focus = vault;
    } else if (safe && !this.powered) this.focus = circuits[this.power];
    else if (safe) this.openVault();
    else if (door && this.extractAt < 0) {
      this.alertStreet(p, installed(this.save, 4) ? 15 : 38);
      this.extractAt = this.doors.indexOf(door);
      this.extract = this.beginHold();
      if (door === this.rushDoor) this.beginDelivery();
      this.fx(p, 'alarm');
      this.say('撤离信号已发送 · 留在绿圈内');
    } else if (shop) {
      const i = stores.indexOf(shop);
      this.visited.push(i);
      points(this, 16);
      if (i === 0) {
        p.max += 35;
        p.hp = Math.min(p.max, p.hp + 65);
      }
      if (i === 1) this.empower(100);
      if (i === 2) p.stamina = 100;
      if (i === 3) p.med += 2;
      if (i === 4) this.scan = Math.max(this.time, this.scan) + 120;
      if (this.focus && range(this.focus, shop) < 0.2) this.focus = null;
      this.fx(p, 'pick', shop.name, shop.color);
      this.say(shop.bonus);
    } else if (loot) this.take(p, loot);
    else if (!startRing(this)) taste(this);
  }
  hit(a: Actor, b: Actor, heavy: boolean, art?: Art, burst:boolean | number = false, ally = false) {
    if (!live(b) || b.zipping) return;
    const p = this.player;
    if ((a === p || a.ally) && (b === p || b.ally)) return;
    if (b === p && this.help.protect > 0) {
      this.fx(b, 'guard', '坚守', '#89e9ff');
      return;
    }
    if (b.immune > 0) {
      if (b === p && b.act === 'roll' && b.elapsed < 0.2 && !b.dodged) {
        b.dodged = true;
        b.stamina = Math.min(100, b.stamina + 18);
        this.empower(has(this, 9) ? 100 : 30);
        this.fx(b, 'parry', '极限闪避', '#a8fff8');
        this.freeze = 0.055;
      }
      return;
    }
    if (
      b === p && p.weapon === parasol && p.act === 'art' && !p.landed &&
      !burst && !moves[a.tech].red && Math.abs(delta(p.yaw, angle(p, a))) < 1.49
    ) {
      if (!p.rainGuard) {
        this.fx(p, 'parry', '听雨 · 反击', arts[parasol].color);
        this.freeze = 0.045;
      }
      p.rainGuard = true;
      return;
    }
    if (b.act === 'block' && !burst && !moves[a.tech].red && Math.abs(delta(b.yaw, angle(b, a))) < 1.58) {
      const cost = moves[a.tech].damage + 4;
      if (b.stamina >= cost) {
        b.stamina -= cost;
        this.fx(b, 'guard', '抵挡', '#95dbff');
        this.shake = 0.04;
        b.immune = 0.11;
        return;
      }
      b.stamina = 0;
      b.posture = 100;
    }
    if (
      b.act === 'parry' &&
      !burst &&
      !moves[a.tech].red &&
      b.elapsed <= 0.25 &&
      Math.abs(delta(b.yaw, angle(b, a))) < 1.8
    ) {
      a.posture += a.boss ? 42 : 64;
      a.stun = 1.65;
      this.act(a, 'hurt', a.posture >= 100 ? 2.3 : 1.05);
      a.cooldown = 1.45;
      b.stamina = 100;
      b.immune = 0.28;
      if (this.practice) this.practice.parries++;
      else if (!this.dream) this.save.parries++;
      this.empower(has(this, 9) ? 100 : 45);
      this.fx(b, 'parry', '完美弹反', '#85fcff');
      this.freeze = 0.09;
      this.shake = 0.14;
      return;
    }
    if (
      a === p &&
      (b.role === 'mofu' || b.breed === 4 || profile(b.role)?.tendency === '盾卫') &&
      b.act === 'idle' &&
      !heavy &&
      Math.abs(delta(b.yaw, angle(b, a))) < 1.45
    ) {
      this.fx(b, 'guard', '格挡 · 用重击', '#bdeeff');
      b.posture = Math.min(92, b.posture + 10);
      b.cooldown = 0;
      return;
    }
    if (
      a === p &&
      (b.role === 'shiori' || profile(b.role)?.tendency === '防反') &&
      b.act === 'idle' &&
      b.cover <= 0 &&
      !heavy &&
      Math.abs(delta(b.yaw, angle(b, a))) < 1.52
    ) {
      b.cover = 6;
      b.sequence = 1;
      b.target = 0;
      b.yaw = angle(b, p);
      initiate(b);
      this.fx(b, 'warning', '反击', '#ffda68');
      return;
    }
    const punish = b.act === 'hurt' && b.stun > 0;
    // Only the player's own art can spend a mark. A helper, a falling
    // strike or a riposte may share the same owner or the same art color.
    const special = a === p && art === arts[p.weapon];
    const contact = a === p && !ally && !burst && (!art || special || p.act === 'riposte');
    const effect = contact && this.held ? onContact(this, b, heavy, !!art) : null;
    const cut = special && p.weapon === cutters && ++b.marked === 3;
    const reflect = special && p.weapon === parasol && p.rainGuard;
    const crest = special && p.weapon === anchor && p.contact === 1;
    if (cut) this.fx(b, 'break', '断线', arts[cutters].color);
    const raw =
      a === p
        ? Math.round(
            (art
              ? art.damage + (cut ? 29 : reflect ? 37 : crest ? 12 : 0)
              : specs[p.weapon][0] *
                (a.act === 'plunge'
                  ? 1.46 + plungeDrop(a) * 0.175
                  : heavy
                    ? 1.85 + p.hold * 1.76
                    : p.combo === 2
                      ? 1.34
                      : 1)) *
              (1 + this.save.level * 0.04) *
              (punish ? 1.55 : 1) *
              (this.buff ? 1.2 : 1) *
              multiplier(this, b, !!art),
          )
        : burst
          ? typeof burst === 'number' ? burst : 22
          : Math.round(moves[a.tech].damage * (1 + a.elite * 0.105));
    let dmg = b === p ? absorbed(this, raw) : effect ? Math.round(raw * effect.damage) + effect.additional : raw;
    if (a.wave) dmg = Math.round(dmg * (a.boss ? 1.16 : 1.1));
    if (a.ally) dmg = Math.round(dmg * (1 + a.potential / 100));
    if (ally) {
      const extra = this.help.fraction + (raw * this.help.rank) / 100;
      dmg += Math.floor(extra);
      this.help.fraction = extra - Math.floor(extra);
    }
    if (a !== p && a.tech === 'taffy' && dmg > 0) {
      b.slow = 2.2;
      this.fx(b, 'guard', '减速', '#9dff93');
    }
    if (a.tech === 'snatch' && a !== p) {
      const n = Math.min(18, b.bag);
      b.bag -= n;
      a.bag += n;
      a.escaping = 5;
      if (b === p) this.say(`${names[a.role]}抢走了 ${n} 矿石，快追！`);
    }
    if (b === p) {
      this.rawHits++;
      if (b.riding && dmg > 0) leaveBike(this, '受击落车');
    }
    if (this.practice && a === p) this.practice.damage += Math.min(b.hp, dmg);
    // Only effective damage and posture gain count. Overkill and overflow
    // cannot inflate the equipment report or give a second set of rewards.
    if (effect && b.hp > raw) this.benefits.damage += Math.max(0, Math.min(b.hp, dmg) - raw);
    b.hp = Math.max(0, b.hp - dmg);
    const basePosture = a === p
        ? (art
          ? art.posture + (cut ? 44 : reflect ? 55 : crest ? 22 : 0)
          : specs[p.weapon][3] *
            (a.act === 'plunge' ? 2.1 + plungeDrop(a) * 0.18 : heavy ? 2 + p.hold * 1.9 : 1) *
            (has(this, 3) ? 2 : 1))
        : 18;
    const gain = (effect?.posture ?? 1) * basePosture;
    if (effect && b.hp > 0) this.benefits.posture += Math.max(0, Math.min(100 - b.posture, gain) - basePosture);
    b.posture += gain;
    if (
      special && p.weapon === anchor && p.contact === 0 && !b.boss && !b.chief &&
      !b.wild && !b.machine && !b.riding && !b.jumping && !b.wave && b.hp > 0
    ) {
      const dir = angle(b, p);
      const pull = Math.min(3.9, Math.max(0, range(b, p) - 1.61));
      for (let step = 0; step < pull; step += 0.17) {
        const stride = Math.min(0.17, pull - step);
        const next = point(b.x + Math.sin(dir) * stride, b.z - Math.cos(dir) * stride, b.y);
        if (!clear(next, 0.38) || Math.abs(floor(next.x, next.z, b.y) - b.y) > 0.36) break;
        move(b, next.x - b.x, next.z - b.z);
      }
    }
    if (art === arts[p.weapon] && p.weapon === 5) p.hp = Math.min(p.max, p.hp + 8);
    if (art === arts[p.weapon] && p.weapon === 4 && !b.boss && b.wild !== 'xingsha') {
      const dir = angle(p, b);
      for (let i = 0; i < 8; i++) move(b, Math.sin(dir) * 0.22, -Math.cos(dir) * 0.22);
    }
    b.blink = 0.16;
    b.alert = 4;
    b.target = a.id;
    b.lastSeen = { x: a.x, z: a.z, y: a.y };
    if (a === p || b === p) {
      this.fx(b, 'hit', dmg ? `−${dmg}` : '', b === p ? '#ff7562' : '#ffe9a8');
      this.shake = heavy ? 0.15 : 0.065;
      this.freeze = heavy ? 0.062 : 0.033;
      if (a === p) {
        this.album.streak = Math.min(5, this.album.streak + 1);
        this.album.chain = 3;
        this.hitCount++;
        if (!art) this.empower(hitCharge(this, heavy));
      }
    }
    if (!b.hp) {
      if (this.practice) {
        fallen(this, b);
        return;
      }
      if (b === p) {
        if (has(this, 5) && !this.album.revived) {
          this.album.revived = true;
          p.hp = Math.ceil(p.max * 0.5);
          p.stamina = 100;
          p.immune = 2;
          p.posture = 0;
          this.act(p, 'idle', 0);
          this.fx(p, 'parry', '多烤一炉', '#9bffda');
          return;
        }
        if (this.dream) {
          returnToBed(this, true);
          return;
        }
        if (medical(this)) return;
        this.finish(false, `被${title(a)}击倒`);
        return;
      }
      if (contact && this.held) onDefeat(this, b);
      if (finaleKO(this, b)) return;
      if (a === p && !b.spent) {
        points(this, b.wild ? (b.wild === 'xingsha' ? 105 : 32) : b.boss ? 84 : b.role === 'imp' ? 16 : 33);
        if (b.wild) dealWildReward(this, b);
        if (has(this, 4)) {
          p.hp = Math.min(p.max, p.hp + 18);
          p.stamina = Math.min(100, p.stamina + 16);
          this.fx(p, 'pick', '+18', '#96ffbe');
        }
      }
      const amount = b.bag + (b.spent ? 0 : b.wild ? wildlife[b.wild].ore : b.boss ? 100 : b.role === 'imp' ? 6 : 20);
      a.bag += amount;
      b.bag = 0;
      if (a === p) {
        this.fx(b, 'pick', `+${amount}`);
        if (b.boss) {
          this.boss = true;
          this.say(this.dream ? '电池到手 · 顺着书脊登上床铺' : '夜巡魔王已倒下 · 带回矿芯', 4);
        }
      }
      dropped(this, b);
      if (b.cargo >= 0) {
        const freed = this.actors[b.cargo];
        b.cargo = -1;
        dropBeside(this, b, freed);
        this.act(freed, 'down', 22);
        freed.down = 22;
        freed.carrier = b.id;
        freed.liberator = a.id;
        if (a === p) this.rescued++;
        signal(this, `${title(freed)} 掉出了背包 · ${zone(b)}`);
      }
      if (b.role === 'imp') b.act = 'out';
      else {
        this.act(b, 'down', 24);
        b.down = 24;
        b.downBy = a.id;
        b.carrier = -1;
        b.liberator = -1;
        if (a === p) this.say(this.canCarry ? `靠近按 E 俘获 ${title(b)}` : '已满员 · 靠近按 B 换俘', 3);
      }
      if (b.id === this.lock) this.lock = -1;
    } else if (b.posture >= 100) {
      b.posture = 0;
      b.stun = 1.55;
      this.act(b, 'hurt', 1.55);
      this.fx(b, 'break', '破势');
    } else if (
      !punish &&
      !b.boss && b.wild !== 'xingsha' &&
      (b === p || b.role === 'imp' || heavy) &&
      b.act !== 'heavy' &&
      b.act !== 'art'
    ) {
      this.act(b, 'hurt', b === p ? 0.22 : 0.29);
      b.immune = b === p ? 0.44 : 0.1;
    }
  }
  strike(a: Actor, art?: Art) {
    const p = this.player;
    const dive = a === p && a.act === 'plunge';
    const heavy = dive || a.act === 'heavy' || !!art;
    const returnWave = art === arts[anchor] && a.contact === 1;
    const reach = returnWave ? 3.38 : dive
      ? plungeReach(a)
      : art
        ? art.reach
        : a === p
          ? specs[p.weapon][1] + (heavy ? 0.45 : 0)
          : moves[a.tech].reach;
    const arc = dive || returnWave ? Math.PI : art ? art.arc : a === p ? (heavy ? 1.85 : 1.26) : moves[a.tech].arc;
    noise(this, a, art ? 29 : heavy ? 19 : 11, a.id);
    if (a.fan && fanStrike(this, a)) return;
    if (dive) this.fx(p, 'plunge', '', '#67ffe3');
    else this.fx(a, art ? 'art' : heavy ? 'heavy' : 'slash', '', a.fan ? fans[a.fan].color : art?.color);
    if (a.wild && wildStrike(this, a)) return;
    for (const b of this.actors) {
      if (
        !live(b) ||
        b === a ||
        (a.role === 'imp' && b.role === 'imp') ||
        range(a, b) > reach + (b.machine ? 1.27 : b.wild === 'xingsha' ? 0.58 : 0) ||
        Math.abs(b.y - a.y) > (dive ? 1.05 : 1.95)
      ) continue;
      if (Math.abs(delta(a.yaw, angle(a, b))) > arc || !visible(a, b)) continue;
      this.hit(a, b, heavy, art);
    }
    if (a.fan === 'pup' && a.act !== 'hurt') {
      a.retreat = null;
      a.escaping = 2.35;
      a.brain = 0;
    }
    if (a.tech === 'soda' && a !== p) {
      a.act = 'out';
      this.fx(a, 'burst');
      if (a.id === this.lock) this.lock = -1;
    }
    if (a.boss && a.tech === 'fury') barrage(this, a);
  }
  technique(dt: number) {
    const a = this.player;
    const art = arts[a.weapon];
    const target = this.actors[this.lock];
    if (target && live(target) && a.elapsed < art.times[0]) a.yaw += delta(a.yaw, angle(a, target)) * Math.min(1, dt * 13);
    if (a.elapsed < art.times[0] && art.rush) {
      const near = this.actors.some(
        (b) => b !== a && !b.ally && live(b) && range(a, b) < 1.55 && Math.abs(delta(a.yaw, angle(a, b))) < 1.15,
      );
      if (!near) this.travel(a, a.yaw, art.rush / art.times[0], dt);
    }
    if (a.contact < art.times.length && a.elapsed >= art.times[a.contact]) {
      this.strike(a, art);
      a.landed = ++a.contact === art.times.length;
    }
  }

  travel(a: Actor, yaw: number, speed: number, dt: number) {
    if (a.slow > 0) speed *= 0.63;
    if (a.wild === 'xingsha' && a.z < 66.5 && Math.cos(yaw) > 0) return;
    move(a, Math.sin(yaw) * speed * dt, -Math.cos(yaw) * speed * dt, a.wild === 'xingsha' ? 0.88 : 0.37);
    a.walk += speed * dt * 2.22;
    a.pace = speed;
  }
  tick(dt: number) {
    if (this.mode !== 'raid') return;
    if (this.packing) this.deploy();
    const p = this.player;
    this.freeze -= dt;
    if (this.freeze > 0) return;
    this.time += dt;
    tickRing(this);
    if (this.chosenId >= 0) {
      const pick = this.actors[this.chosenId];
      if (!pick || pick.act !== 'down' || range(p, pick) >= 2.9 || !visible(p, pick)) this.chosenId = -1;
    }
    if (this.hunt) tracking(this);
    for (const e of this.intel) e.life -= dt;
    this.foot -= dt;
    this.msgLife -= dt;
    this.shake = Math.max(0, this.shake - 1.1 * dt);
    this.expiry -= dt;
    // Keep the visitor's return point on dry ground. Only the sightseeing
    // camera travels over the river, never the extraction/nav actor.
    if (this.deckVisit) return;
    if (this.practice && spar(this, dt)) return;
    if (!this.roaming && !this.practice && this.remaining <= 0) {
      this.finish(false, this.dream ? '闹钟响了' : '错过末班车');
      return;
    }
    if (finaleTick(this, dt)) return;
    supportTick(this, dt);
    tickAlbum(this, dt);
    if (!this.roaming && !this.practice && !this.dream?.trial) production(this.save, dt);
    this.autosave += dt;
    if (this.autosave > 8 && !this.roaming && !this.practice && !this.dream?.trial) {
      this.autosave = 0;
      this.persist();
    }
    if (this.lock >= 0) {
      const f = this.actors[this.lock];
      if (!live(f) || range(p, f) > 29 || !visible(p, f)) this.lock = -1;
      else {
        // Keep the lock and camera in sync so releasing Q never consumes old motion.
        const turn = delta(this.yaw, angle(p, f)) * Math.min(1, dt * 14);
        this.yaw += clamp(turn, -lockTurnRate * dt, lockTurnRate * dt);
      }
    }
    this.consume();
    if (this.keys.has('light') && p.act === 'idle') this.key('light');
    for (const a of this.actors) {
      a.pace = 0;
      if (a.act === 'out') continue;
      if (a.wild) awaken(this, a);
      if (a.boss && a.phase === 1 && a.hp <= a.max * 0.5) {
        a.phase = 2;
        a.sequence = 0;
        a.cooldown = 0;
        a.stun = 0;
        a.posture = 0;
        a.immune = 0.34;
        this.act(a, 'idle', 0);
        barrage(this, a);
        this.fx(a, 'boom', '第二阶段');
        if (range(p, a) < 28) this.say(a.machine ? '吸尘全开 · 长按 F 抵抗吸力，红色重击需翻滚' : `${title(a)}狂暴 · 红色重击需翻滚`, 2.9);
      }
      if (a.act === 'down') {
        // A finishing knockback can carry a downed agent past the edge of a roof.
        gravity(a, dt);
        a.down -= dt;
        if (a.down <= 0) {
          a.hp = Math.round(a.max * 0.55);
          a.spent = true;
          a.act = 'idle';
          a.immune = 0.8;
          a.posture = 0;
          // The night patrol king is a boss without a wildlife profile.
          // Give its victims the same chance to disengage after a knockdown
          // as at a den, without changing the fight or capture window.
          const predator = this.actors[a.downBy];
          if ((predator?.wild || predator?.boss) && live(predator) && this.doors.length && range(a, predator) < 24) {
            a.escaping = 5.6;
            a.alert = 0;
            a.heard = 0;
            a.target = -1;
            a.goal = null;
            a.repath = 0;
            a.brain = 0;
          }
        }
        continue;
      }
      a.slow -= dt;
      a.chain -= dt;
      a.cooldown -= dt;
      a.blink -= dt;
      a.immune -= dt;
      a.alert -= dt;
      a.elapsed += dt;
      a.stun -= dt;
      a.cover -= dt;
      a.escaping -= dt;
      a.posture = Math.max(0, a.posture - dt * 3);
      if (a === p && a.act === 'plunge') guidePlunge(this, dt);
      else if (a === p && a.act === 'riposte') counterStep(this, dt);
      else if (a === p && a.act === 'art') this.technique(dt);
      else if (a === p && a.act === 'parry' && a.elapsed > 0.25 && this.keys.has('KeyF')) this.act(a, 'block', 3600);
      else if (a.act === 'block') {
        if (!this.keys.has('KeyF')) a.act = 'idle';
        else {
          a.yaw = this.yaw;
          const dir = this.input();
          if (dir !== null) this.travel(p, dir, 2.45, dt);
        }
      } else if (a.act === 'light' || a.act === 'heavy') {
        if (
          a === p &&
          a.act === 'heavy' &&
          a.elapsed > a.duration * 0.275 &&
          a.elapsed - dt <= a.duration * 0.275 + 0.00001 &&
          this.keys.has('heavy') &&
          !a.landed &&
          a.hold < 0.85
        ) {
          a.elapsed = a.duration * 0.275;
          const aim = this.actors[this.lock];
          a.yaw = aim ? angle(p, aim) : this.yaw;
          a.hold = Math.min(0.85, a.hold + dt);
          if (a.hold >= 0.85) this.fx(p, 'ready', '蓄力完成');
        }
        const t = a.elapsed / a.duration;
        const hit = timing(a);
        const victim = this.actors[a === p ? this.lock : a.target];
        if (a !== p && victim && t < hit * 0.55) a.yaw += delta(a.yaw, angle(a, victim)) * Math.min(1, dt * 8);
        const duration = a === p ? a.duration * 0.22 : Math.min(0.34, moves[a.tech].wind * 0.42);
        if (a.elapsed > hit * a.duration - duration && t < hit && (!victim || range(a, victim) > 1.32)) {
          const approach =
            victim ||
            this.actors.find(
              (b) => b !== p && !b.ally && live(b) && range(p, b) < 3.95 && Math.abs(delta(p.yaw, angle(p, b))) < 1,
            );
          const speed = approach && range(a, approach) < 4.2 ? 4.6 : this.input() !== null ? 3.75 : 0.72;
          this.travel(a, a.yaw, a === p ? speed : moves[a.tech].step / duration, dt);
        }
        if (t >= hit && !a.landed) {
          a.landed = true;
          this.strike(a);
          if (this.mode !== 'raid') return;
        }
      } else if (a.act === 'roll') this.travel(a, a.yaw, 11 * (1 - (a.elapsed / a.duration) * 0.7), dt);
      else if (a.act === 'heal' && a.elapsed > (a === p ? a.duration * 0.735 : 1.32) && !a.landed) {
        if (a === p && p.tasting >= 0) finishBite(this);
        else treat(this, a);
      }
      if (a.act !== 'idle' && a.elapsed >= a.duration) {
        a.act = 'idle';
        a.tasting = -1;
      }
      if (a === p && p.zipping) {
        zipStep(this, dt);
        continue;
      }
      if (a === p && p.riding) ride(this, dt);
      else if (a === p && p.act === 'idle') {
        const dir = this.input();
        const quick = has(this, 11);
        const sprint = this.shiftHeld && (p.stamina > 1 || quick) && dir !== null;
        a.stamina = clamp(a.stamina + dt * (sprint && !quick ? -11 : this.visited.includes(2) ? 53 : 31), 0, 100);
        if (dir !== null) {
          a.yaw = this.lock < 0 ? dir : this.yaw;
          if (sprint && this.foot <= 0) {
            noise(this, p, 12, 0);
            this.foot = 0.68;
          }
          this.travel(p, dir, (sprint ? 8.6 : this.outing.role && this.outing.slow ? 1.64 : 5.15) * (this.captive && !quick ? 0.85 : 1), dt);
        } else if (this.lock >= 0) a.yaw = this.yaw;
      } else if (a !== p && this.practice?.style !== 1 && (!a.elite || !sidestep(this, a))) think(this, a, dt);
      gravity(a, dt);
      if (a === p) landPlunge(this);
    }
    for (let i = 0; i < this.actors.length; i++) {
      const a = this.actors[i];
      if (!live(a) || a.zipping || a.act === 'roll') continue;
      for (let j = i + 1; j < this.actors.length; j++) {
        const b = this.actors[j];
        if (!live(b) || b.act === 'roll' || Math.abs(a.y - b.y) > 1.5) continue;
        const r = dist(a, b);
        const push = ((b.machine || a.machine ? 2.96 : b.wild === 'xingsha' || a.wild === 'xingsha' ? 1.59 : b.boss || a.boss ? 1.45 : 1.03) - r) * 0.5;
        if (push <= 0) continue;
        const dx = ((a.x - b.x) / (r || 1)) * push;
        const dz = ((a.z - b.z) / (r || 1)) * push;
        move(a, dx, dz);
        move(b, -dx, -dz);
      }
    }
    if (this.unlock > 0) {
      this.unlock -= dt;
      if (range(p, vault) > vaultRadius) {
        this.unlock = 0;
        this.say('离开警戒区 · 金库重锁');
      } else if (this.unlock <= 0) {
        points(this, 75);
        this.open = true;
        this.unlock = 0;
        p.bag += 150;
        this.bonus += 5;
        this.focus = null;
        this.fx(p, 'pick', '金库 +150', '#ffdb58');
        this.say('金库开启 · 另有 5 合金待撤离', 4);
      }
    }
    if (this.practice) {
      if (!this.practice.site) this.actors.forEach(insideRing);
      groundAttacks(this, dt);
      return;
    }
    groundAttacks(this, dt);
    if (this.mode !== 'raid') return;
    if (this.dream) {
      dreaming(this, dt);
      return;
    }
    if (!this.practice && !this.dream) {
      traffic(this);
      outingTick(this, dt);
      dispatchTick(this);
    }
    if (this.roaming) return;
    pumping(this, dt);
    sending(this, dt);
    courier(this);
    sailing(this, dt);
    this.alarm -= dt;
    if (this.extractAt >= 0) {
      this.extract -= dt;
      if (padDistance(p, this.doors[this.extractAt]) > exitRadius) {
        this.extractAt = -1;
        this.extract = 0;
        this.say('离开绿圈 · 撤离中断');
      } else if (this.extract <= 0) {
        if (this.express && this.doors[this.extractAt] === this.rushDoor && !this.express.paid) {
          this.express.paid = true;
          p.bag += 25;
          this.bonus++;
        }
        this.finish(true, '成功撤离');
      }
    }
  }
}
