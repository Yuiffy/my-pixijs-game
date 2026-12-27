import type { Game } from './game';
import { sights } from './atlas';
import { point, range, stores } from './world';
import { entries, landings } from './tunnel';

// Deliberately pick viewpoints on clear ground facing the landmark.
// Map pins are walking destinations and can be directly under an arch.
export const views: Record<string, [number, number, number, number, number]> = {
  人民广场: [0, -159, 0, 0, -0.06],
  柳州文化艺术中心: [-51, -195, 0, -Math.PI / 2, -0.212],
  广场路天桥: [-12, -222, 4.5, 0, -0.117],
  '地王 · 步步高': [11, -222, 0, -0.385, -0.254],
  柳州博物馆: [55, -195, 0, Math.PI / 2, -0.22],
  五星广场: [0.6, 19.6, 0, 0.143, -0.187],
  新华书店: [0.3, 7.5, 0, 2.06, -0.237],
  五星街: [40, -44, 0, -0.83, -0.17],
  柳江大桥: [-88, 103, 0, Math.PI, -0.167],
  客运码头: [-14.7, 144.7, -4.7625, Math.PI, 0.026],
  星环百货: [-3, -39, 0, -Math.PI / 2, -0.094],
  青云菜市: [-114, 43, 0, Math.PI, -0.186],
  东门城楼: [190, 79.12, 0, 0, -0.085],
  罗池路东一巷: [120.3, 31.25, 0, 1.32, -0.079],
  滨江东路: [165, 107.68, 0, 1.12, -0.082],
  曙光东路: [172, 39.35, 0, 2.065, -0.157],
  文惠桥北端: [190.33, 123.25, -6, 2.062, -0.056],
  中山东路: [154, -24, 0, 1.47, -0.04],
  观景酒店: [88, 46, 0, 1.815, -0.12],
  公园路: [35, -87, 0, Math.PI / 2, -0.095],
  金鱼巷: [34, -98, 0, 0, -0.154],
  夜市: [-57, 27.7, 0, 1.56, -0.151],
  五星环廊: [31, -62, 4.5, 2.22, 0.036],
  五星美食街: [47.4, -17.4, 0, -0.378, -0.237],
  骑楼里: [58, 59, 0, (263 * Math.PI) / 180, 0.114],
  星光影城: [65, -26, 0, 0.274, 0.032],
  龙城路桥头: [-88, 96, 0, 0, -0.05],
  酒店天台: [99, 60, 9, 2.82, -0.078],
};

export function roam(g: Game, index = 0) {
  const landmark = sights[index];
  if (!landmark || !views[landmark.name]) return;
  const [x, z, y, yaw, pitch] = views[landmark.name];
  // Avoid start(), which consumes the automatic loadout and records a run.
  g.reset();
  g.roaming = true;
  g.doors = [];
  g.mode = 'raid';
  g.open = true;
  g.powered = true;
  g.actors = [g.player];
  Object.assign(g.player, point(x, z, y), { yaw, weapon: g.save.gear });
  g.yaw = yaw;
  g.pitch = pitch;
  g.raidName = landmark.name;
  g.say(index === 0 ? '自由逛街 · M 选地标，随时换起点' : landmark.name, 2.8);
}

// Use the same endpoints as manual navigation. The next mark is set only
// while the player still owns the previous one. Picking any other goal wins.
const place = (name: string) => sights.find((s) => s.name === name)!;
export const walks = [
  {
    name: '北线',
    stops: [
      { at: place('五星广场'), note: '从雕塑旁向东北走石板路，找五颗星的红色招牌' },
      { at: place('五星美食街'), note: '穿过牌楼，沿右侧二层连廊向钟楼走' },
      { at: { ...place('五星街'), name: '五星街弯道', x: 34, z: -52 }, note: '往北穿过楼间小巷，找蓝色路牌' },
      { at: place('公园路'), note: '再往北走一个街口，找金鱼灯' },
      { at: place('金鱼巷'), note: '回头往南，依次是公园路和五星街' },
    ],
  },
  {
    name: '江线',
    stops: [
      { at: place('新华书店'), note: '从书店往东南走，找绿色拱廊' },
      { at: place('骑楼里'), note: '往江边走，登上双层飞檐下的城墙' },
      { at: place('东门城楼'), note: '登城向东看文惠桥，沿江往西到水上巴士' },
      { at: place('客运码头'), note: '柳江大桥在西边，要从北边的桥头上桥' },
      { at: place('柳江大桥'), note: '从桥面往北回，找 E 口的楼梯' },
      { at: entries[4], note: '下到 B1，从桥头抄近路去 D 口' },
      { at: { ...landings[4], name: 'E 口地下街' }, note: '沿地下通路向东，找粉色 D 口' },
      { at: { ...entries[3], z: entries[3].z + 2, name: 'D 口街面' }, note: '从这里朝南能回江边，朝北能回城区' },
    ],
  },
  {
    name: '广场',
    stops: [
      { at: place('人民广场'), note: '向西找白色弧面和红拱门' },
      { at: place('柳州文化艺术中心'), note: '出门左转，沿喷泉西侧走到天桥' },
      { at: place('广场路天桥'), note: '沿天桥过街，能直接进商场二楼' },
      { at: place('地王 · 步步高'), note: '穿过东侧通廊，再朝南走到博物馆' },
      { at: place('柳州博物馆'), note: '看看铜鼓，出门向西是广场喷泉' },
    ],
  },
  {
    name: '东门',
    stops: [
      { at: place('五星美食街'), note: '往东沿石板路，穿过影城楼下的小通道' },
      { at: { ...point(77, -19.5), name: '影城穿廊' }, note: '沿中山东路往东，留意第一个十字路口' },
      { at: { ...point(112, -20.8), name: '罗池路口' }, note: '往南找青砖山墙，再拐进东侧石板小巷' },
      { at: place('罗池路东一巷'), note: '沿巷往东，经过晒台，到树旁转向南' },
      { at: { ...point(184.7, 20.5), name: '巷口转角' }, note: '向南穿过曙光东路，走城门下的拱洞' },
      { at: { ...point(190, 59.5), name: '东门门洞' }, note: '出门向左转，从石阶上城墙' },
      { at: place('东门城楼'), note: '下城墙沿江向东，上坡到文惠桥' },
      { at: place('文惠桥北端'), note: '从桥面折返，沿江堤往下走，看红拱倒影' },
      { at: { ...point(214, 104.98, -6), name: '亲水步道' }, note: '东边是文惠桥，沿江往西是客运码头' },
    ]
  },
  {
    name: '南坡',
    stops: [
      { at: place('五星广场'), note: '背对雕塑，沿石板路朝南下坡' },
      { at: { ...point(1.5, 52), name: '解放南路' }, note: '沿路向左前方走，到车站旁的斑马线' },
      { at: { ...point(6.55, 81.9), name: '曙光中路' }, note: '从公交车左边的巷口穿过去' },
      { at: { ...point(13, 104), name: '沿江小巷' }, note: '前面就是江堤，从观景台下方穿过' },
      { at: { ...point(15.8, 121.7), name: '江堤' }, note: '沿三段石阶下到亲水步道' },
      { at: { ...point(16.05, 151.3, -6), name: '客运码头' }, note: '从五星雕塑到这里，下降了约 11.6 米' },
    ],
  },
  {
    name: '地下街',
    stops: [
      { at: entries[2], note: '下半层向左转，沿楼梯到人防地下街' },
      { at: { ...point(-86, -13, -6), name: '人防地下街' }, note: '在大厅右转，沿龙城路下的商铺向北走' },
      { at: { ...point(-86, -62, -6), name: '龙城地下街南区' }, note: '沿商街直走，下一段是公园路口' },
      { at: { ...point(-86, -86, -6), name: '公园路口' }, note: '两侧各有两处上街口，继续向北到五一路' },
      { at: { ...point(-83, -130, -6), name: '五一路口' }, note: '商街在这里分成东西两区，先向左拐' },
      { at: { ...point(-108, -130, -6), name: '龙城地下街西区' }, note: '往前通映山街，回头沿着五一路去东区' },
      { at: { ...point(-61, -130, -6), name: '龙城地下街东区' }, note: '继续向东，到解放南路指示牌右转上街' },
      { at: { ...entries[0], x: 1, name: '解放南路北口' }, note: '沿解放南路往南，可以回到五星雕塑' },
    ],
  },
  {
    name: '探店',
    stops: [
      { at: stores[2], note: '原路下楼，向北过五星雕塑，找广惠大厦的蓝色灯牌' },
      { at: stores[1], note: '回到街面，穿过百货往西北，找聚宝大厦旁的红灯笼' },
      { at: stores[0], note: '沿公园路往东，转向北走到金鱼巷，找粉色蝴蝶结' },
      { at: stores[3], note: '出巷往西，从解放南路北口下楼，右转找绿色书店招牌' },
      { at: stores[4], note: '出击时在柜台按 E，五家店各有一份加成' },
    ],
  },
];
export function beginStroll(g: Game, line: number) {
  if (!g.roaming || !walks[line]) return;
  // The sightseeing loop starts on the square. Do not reveal its raid
  // entrance or depend on a previously discovered crossing.
  if (walks[line].name === '探店') {
    roam(g);
    g.raidName = '解放南路';
    Object.assign(g.player, point(1.9, 53), { yaw: 1.9 });
    g.yaw = 1.9;
    g.pitch = -0.045;
  } else if (walks[line].name === '地下街') {
    roam(g);
    g.raidName = '中山中路';
    Object.assign(g.player, point(-70, 5), { yaw: 0 });
    g.yaw = 0;
    g.pitch = 0.07;
  } else if (walks[line].name === '广场' && (g.player.z > -138 || g.player.y < -0.3)) {
    roam(g, sights.indexOf(place('人民广场')));
  } else if (walks[line].name !== '广场' && g.player.z < -138 && g.player.y >= -0.3) {
    roam(g, sights.indexOf(place('五星广场')));
  }
  g.stroll = { line, step: 0 };
  g.focus = walks[line].stops[0].at;
  g.say(`${walks[line].name} · 跟着箭头走，到站自动换点`);
}
export function advanceStroll(g: Game) {
  const state = g.stroll;
  if (!state) return;
  const { name, stops } = walks[state.line];
  const { at, note } = stops[state.step];
  if (g.focus !== at) {
    g.stroll = null;
    g.say(g.focus ? '已改用单点导航' : '已结束跟走', 1.5);
    return;
  }
  if (range(g.player, at) >= 2.45) return;
  state.step++;
  const next = stops[state.step];
  g.focus = next ? next.at : null;
  if (!next) g.stroll = null;
  g.say(`${next ? at.name : `${name}走完了`} · ${note}`, 4);
}
export function strollLabel(g: Game) {
  if (!g.stroll) return '';
  const { line, step } = g.stroll;
  return `${walks[line].name} ${step + 1} / ${walks[line].stops.length}  ·  M 清除可结束`;
}
