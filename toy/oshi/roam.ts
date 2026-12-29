import { atBoat, ferry, piers, slips, previewCrossing } from './voyage';
import { fqGate, ringsAt } from './night-plan';
import { pressLoft, pressPin } from './lianhua-plan';
import { tastings } from './tastings';
import { beyondWuyi } from './garden-plan';
import type { Game } from './game';
import { sights } from './atlas';
import { point, range, stores } from './world';
import { entries, landings } from './tunnel';

// Deliberately pick viewpoints on clear ground facing the landmark.
// Map pins are walking destinations and can be directly under an arch.
export const views: Record<string, [number, number, number, number, number]> = {
  柳侯公园: [115, -218, 0, Math.PI / 2, -0.083],
  柳湖廊桥: [176, -235, 0, Math.PI / 2, -0.118],
  清风桥: [185, -199, 0, Math.PI / 2, -0.054],
  柳侯祠: [185, -110, 0, 0, -0.153],
  罗池: [192.97, -130, 0, Math.PI / 2, -0.098],
  人民广场: [0, -159, 0, 0, -0.06],
  柳州文化艺术中心: [-51, -195, 0, -Math.PI / 2, -0.212],
  广场路天桥: [-12, -222, 4.5, 0, -0.117],
  '地王 · 步步高': [11, -222, 0, -0.385, -0.254],
  柳州博物馆: [55, -195, 0, Math.PI / 2, -0.22],
  工贸大厦: [-50.082, 6.651, 0, 0.491, -0.527],
  东都百货: [5.293, -4.37, 0, 0.73, -0.221],
  五星广场: [0.6, 19.6, 0, 0.143, -0.187],
  新华书店: [0.3, 7.5, 0, 2.06, -0.237],
  五星街: [40, -44, 0, -0.83, -0.17],
  柳江大桥: [-88, 103, 0, Math.PI, -0.167],
  风情港夜市: [-30.62, 78.75, 0, 3.096, -0.053],
  水上喷泉: [79, 150, -6, 2.739, -0.168],
  客运码头: [-15.64, 144.7, -4.7625, Math.PI, -0.048],
  星环百货: [-3, -39, 0, -Math.PI / 2, -0.094],
  曙光西街牌坊: [-125.81, -2.2, 0, Math.PI + 0.193, -0.23],
  青云菜市: [-114, 43, 0, Math.PI, -0.186],
  联华印刷厂旧址: [120.4, -19.74, 0, -0.03, -0.224],
  青云路: [-112.9, 6, 0, Math.PI, -0.078],
  螺之神韵: [-119.5, 48.6, 0, -0.043, -0.371],
  东门城楼: [190, 79.12, 0, 0, -0.209],
  罗池路东一巷: [120.3, 31.25, 0, 1.32, -0.079],
  滨江东路: [165, 107.68, 0, 1.12, -0.082],
  曙光东路: [172, 39.35, 0, 2.065, -0.157],
  文惠桥北端: [190.33, 123.25, -6, 2.062, -0.056],
  中山东路: [154, -24, 0, 1.47, -0.04],
  观景酒店: [88, 46, 0, 1.815, -0.12],
  公园路: [35, -87, 0, Math.PI / 2, -0.095],
  金鱼巷: [34, -98, 0, 0, -0.154],
  风情港商场: [-78.88, -2.216, 0, 2.725, -0.329],
  风情港内街: [-57, 27.7, 0, 1.56, -0.151],
  五星环廊: [31, -62, 4.5, 2.22, 0.036],
  五星美食街: [47.4, -17.4, 0, -0.378, -0.237],
  骑楼里: [58, 59, 0, (263 * Math.PI) / 180, 0.114],
  星光影城: [65, -26, 0, 0.274, 0.032],
  龙城路桥头: [-88, 96, 0, 0, -0.05],
  酒店天台: [99.03, 60.84, 9, 2.606, -0.103],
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
  {
    name: '柳湖',
    stops: [
      { at: place('柳侯公园'), note: '入园后向左走，上林间石坡，看朱红廊桥' },
      { at: { ...point(165, -231), name: '林间高地' }, note: '从坡顶下到湖畔，沿廊桥往东过湖' },
      { at: place('柳湖廊桥'), note: '出廊右转沿湖走，向南到白石桥头' },
      { at: { ...point(231, -199), name: '柳湖东岸' }, note: '沿清风桥回到西岸' },
      { at: place('清风桥'), note: '下桥左转，贴着湖湾走到池畔的六角亭' },
      { at: place('罗池'), note: '绕到罗池南边，找灰墙红柱的柳侯祠' },
      { at: place('柳侯祠'), note: '上石阶到祠前，往南可见公园南门' },
    ],
  },
  {
    name: '赶早',
    stops: [
      { at: { ...point(-113, 13.25), name: '豆花与芝麻糊' }, note: '往前走，左手冰豆花，右手芝麻糊。靠近摊子按 E 尝鲜' },
      { at: { ...point(-113, 19.75), name: '豆粉馍与汤圆' }, note: '路口看彩色指路牌，拐向青云黑子米粉' },
      { at: tastings[2], note: '绕到米粉店背面，抬头找一双巨大的筷子' },
      { at: place('螺之神韵'), note: '转身进菜市，两边是早市摊，楼梯通晒台' },
      { at: place('青云菜市'), note: '穿过菜市，从南口出街' },
      { at: { ...point(-114, 84), name: '曙光西路' }, note: '向东回龙城路，也可沿西边小巷绕回早市' },
    ],
  },
  {
    name: '老街',
    stops: [
      { at: tastings[5], note: '往北走到巷口，绕到面包屋的橱窗前' },
      { at: tastings[6], note: '往东找影城的穿廊，从拱廊里走过去' },
      { at: { ...point(77, -19.5), name: '影城穿廊' }, note: '沿着中山东路去北侧茶饮店' },
      { at: tastings[7], note: '往东过罗池路，找老楼门前的竖木牌' },
      { at: pressPin, note: '一楼按 E 印版画，左侧木梯通往二楼展柜' },
      { at: pressLoft, note: '顺着木廊走到尽头' },
      { at: { ...point(118.46, -29.288, 4.5), name: '前厅窗边' }, note: '回到一楼，从印刷机旁的拱门可以穿到后巷' },
    ],
  },
  {
    name: '夜游',
    stops: [
      { at: fqGate, note: '穿过彩棚，往右找挂着彩圈的摊子' },
      { at: ringsAt, note: '面对奖品按住 E 试试手气，往南出夜市上观江平台' },
      { at: { ...point(-23, 120, 4.5), name: '观江平台西坡' }, note: '往东沿高架走，右转到江边看文惠桥' },
      { at: { ...point(5.6, 141, 4.5), name: '观江平台' }, note: '往东走，从两段台阶下到亲水步道' },
      { at: { ...point(44, 142, -4.5), name: '江堤东阶' }, note: '下到栏杆边，向东找喷泉' },
      { at: place('水上喷泉'), note: '回头看柳江，水柱会依次变换四种队形' },
    ],
  },
  {
    name: '连桥',
    stops: [
      { at: place('工贸大厦'), note: '沿橱窗往西，绕到裙楼外侧的灯带楼梯' },
      { at: { ...point(-64.19, -14), name: '西侧楼梯' }, note: '沿楼梯上到二层，右转走露天楼梯' },
      { at: { ...point(-48.689, -11.073, 4.5), name: '工贸二层' }, note: '沿着露天楼梯登上天台' },
      { at: { ...point(-32.285, -10.698, 9), name: '工贸楼顶花园' }, note: '转身沿着花圃走到两座楼之间的连桥' },
      { at: { ...point(-40, -23.224, 9), name: '天台连桥' }, note: '过桥向右到金库，向左走是两条滑索' },
      { at: { ...point(-35, -29, 9), name: '天台金库' }, note: '站在屋顶能看见柳州宾馆顶端的圆形餐厅' },
    ],
  },
  {
    name: '迎船',
    stops: [
      { at: { ...point(80.55, 53), name: '酒店西梯' }, note: '走上灯带楼梯，左拐绕到上层楼梯口' },
      { at: { ...point(98.6, 45, 4.5), name: '花园楼梯' }, note: '沿着扶手向上，花架下能望见江边骑楼' },
      { at: place('酒店天台'), note: '回到北侧楼梯，找平台上亮着绿灯的机器' },
      { at: slips[1], note: '出击时可以在这里领船票。下楼后绕到东门' },
      { at: { ...point(190, 50.3), name: '城楼北面' }, note: '穿过城门，在洞口回头看看匾额' },
      { at: { ...point(190, 70.5), name: '城门外' }, note: '沿江向东，走临江的石阶登城' },
      { at: place('东门城楼'), note: '向东看文惠桥，原路下城回到滨江东路' },
      { at: { ...point(189, 88), name: '江边石阶' }, note: '沿着滨江东路向西走，去水边看喷泉' },
      { at: place('水上喷泉'), note: '继续向西，找东栈桥的黄色灯牌' },
      { at: piers[1], note: '黄船正驶来，顺着地灯走到栈桥尽头' },
      { at: ferry, note: '朝江心看，放下跳板后可以登船' },
    ],
  },
];
export function beginStroll(g: Game, line: number) {
  if (!g.roaming || !walks[line]) return;
  // The sightseeing loop starts on the square. Do not reveal its raid
  // entrance or depend on a previously discovered crossing.
  if (walks[line].name === '迎船') {
    roam(g, sights.indexOf(place('观景酒店')));
  } else if (walks[line].name === '连桥') {
    roam(g);
    Object.assign(g.player, point(-13.929, 6.17), { yaw: -1.111 });
    g.yaw = -1.111;
    g.pitch = -0.239;
  } else if (walks[line].name === '夜游') {
    roam(g, sights.indexOf(fqGate));
  } else if (walks[line].name === '老街') {
    roam(g);
    Object.assign(g.player, point(58.299, 8.51), { yaw: 3.428 });
    g.yaw = 3.428;
    g.pitch = -0.164;
  } else if (walks[line].name === '赶早') {
    roam(g, sights.indexOf(place('青云路')));
  } else if (walks[line].name === '柳湖') {
    roam(g, sights.indexOf(place('柳侯公园')));
  } else if (walks[line].name === '探店') {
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
  } else if (walks[line].name !== '广场' && beyondWuyi(g.player) && g.player.y >= -0.3) {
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
  // From the stair landing the route marker is a little closer than the
  // dispenser. Reach the *machine* before advancing. The guided walk calls
  // a sightseeing boat automatically. Off this walk it is still manual.
  if (name === '迎船') {
    if ((at === slips[1] || at === piers[1]) && atBoat(g) !== at) return;
    if (at === piers[1] && g.previewArrival === null && !previewCrossing(g)) return;
  }
  state.step++;
  const next = stops[state.step];
  g.focus = next ? next.at : null;
  if (!next) g.stroll = null;
  const berthed = g.previewArrival !== null && g.time >= g.previewArrival;
  const hint = at === piers[1] && berthed ? '船已靠岸，顺着地灯走到栈桥尽头' : note;
  g.say(`${next ? at.name : `${name}走完了`} · ${hint}`, 4);
}
export function strollLabel(g: Game) {
  if (!g.stroll) return '';
  const { line, step } = g.stroll;
  return `${walks[line].name} ${step + 1} / ${walks[line].stops.length}  ·  M 清除可结束`;
}
