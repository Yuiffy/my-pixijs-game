import type { Game } from './game';
import { sights } from './atlas';
import { point, range } from './world';
import { entries, landings } from './tunnel';

// Deliberately pick viewpoints on clear ground facing the landmark.
// Map pins are walking destinations and can be directly under an arch.
export const views: Record<string, [number, number, number, number, number]> = {
  人民广场: [0, -159, 0, 0, -0.06],
  五星广场: [1, 20, 0, -0.036, -0.136],
  新华书店: [0.3, 7.5, 0, 2.06, -0.237],
  五星街: [40, -44, 0, -0.83, -0.17],
  柳江大桥: [-88, 103, 0, Math.PI, -0.167],
  客运码头: [-14.7, 144.7, -4.7625, Math.PI, 0.026],
  星环百货: [-3, -39, 0, -Math.PI / 2, -0.094],
  青云菜市: [-114, 43, 0, Math.PI, -0.186],
  东门城楼: [113, 130, -2.25, 0, -0.235],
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
  Object.assign(g.player, point(x, z, y), { yaw });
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
      { at: place('五星广场'), note: '向东走过书店，再向北找五颗星的红色招牌' },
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
      { at: place('东门城楼'), note: '下城墙往西，沿台地到水上巴士' },
      { at: place('客运码头'), note: '柳江大桥在西边，要从北边的桥头上桥' },
      { at: place('柳江大桥'), note: '从桥面往北回，找 E 口的楼梯' },
      { at: entries[4], note: '下到 B1，从桥头抄近路去 D 口' },
      { at: { ...landings[4], name: 'E 口地下街' }, note: '沿地下通路向东，找粉色 D 口' },
      { at: { ...entries[3], z: entries[3].z + 2, name: 'D 口街面' }, note: '从这里朝南能回江边，朝北能回城区' },
    ],
  },
];
export function beginStroll(g: Game, line: number) {
  if (!g.roaming || !walks[line]) return;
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
