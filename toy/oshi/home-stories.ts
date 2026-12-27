import type { Role, Save } from './game';
import type { Offer } from './home-offers';
import { names } from './entity';
import { headshot } from './models';
import { point, Point } from './world';
import { extraSeats, type Spot } from './loft';
import { interestLabel } from './pastimes';

// Stable order. Each activity has a separate memory in the home album.
export const stories = {
  hug: ['拥抱', '轻拍后背', '再抱一会儿吧。', '今天辛苦啦。', '靠近一点，我在呢。'],
  drinks: ['窗边小酌', '碰杯', '我泡了两杯桂花茶。', '为了今天平安回家。', '下回换你泡给我。'],
  supper: ['双人厨房', '加点料', '你掌勺，我来配菜。', '这个香味，隔壁都要馋了。', '开饭啦！小心烫。'],
  pillow: ['膝枕', '换个方向', '借我靠一会儿……', '这回换我照顾你。', '嗯，这样就好。'],
  sway: ['牵手慢舞', '转个圈', '一、二、三……跟着我的步子。', '慢一点，再来一圈。', '这次很有默契呀。'],
  lean: ['靠肩小憩', '换个肩膀', '我可以靠一会儿吗？', '别动，让我再眯一会儿。', '好啦，你也歇一歇。'],
  film: ['窝在沙发看电视', '换台', '挨着坐吧，遥控器给你。', '这个我记得！', '就看这个，好不好？'],
  lights: ['阳台看烟花', '点亮夜空', '看，那边有艘小船。', '快许个愿！别说出来。', '上一朵像颗橘子糖。'],
  duet: ['对镜双人舞', '换支舞', '你站这边，我们一起。', '再来一支，我学会了。', '哈，这个动作有点难！'],
  tea: ['围炉品茗', '一起喝茶', '这壶茶刚好，尝尝看。', '慢一点，还烫呢。', '要再来一杯吗？'],
  portrait: ['江景合影', '换个姿势', '看镜头，三、二、一！', '这次离近一点。', '把江上的灯也拍进去吧。'],
  reading: ['睡前故事', '翻一页', '念给我听，好不好？', '接下来呢？', '再看一页就睡。'],
  cakes: ['分一块蛋糕', '喂一口', '灰柳饼家的桂花蛋糕，刚好剩两块。', '你也尝尝这边的。', '嗯，真香！'],
  breeze: ['帮你推秋千', '再高一点', '你扶好，我来推。', '风吹到脸上了！', '悠着点，别撞到天花板。'],
  muse: ['给你画像', '收入相簿', '这个姿势好不好？我尽量不动。', '把画装进相框吧。', '这一次换个颜色？'],
} as const;
export const tale = [
  '江上有一盏小灯，住在一条船的船头。',
  '每天傍晚，它都会往岸上数。十一层、十二层……',
  '十二层有扇窗，天黑了，总会亮起两盏灯。',
  '有一晚，那扇窗还是黑的。小船就在江心绕了个圈。',
  '回到家的两个人看见了，也拿着手电，画了一个圈。',
  '后来，船上有了新规矩。经过那扇窗，要记得打招呼。',
];
export type Story = keyof typeof stories;
export const chapters = Object.keys(stories) as Story[];
export const memory = (key: Story) => 2 ** chapters.indexOf(key);
export function known(s: Save, r: Role, key: Story) {
  return Math.floor((s.homeDates[r] || 0) / memory(key)) % 2 === 1;
}
export function countMemories(s: Save, r: Role) {
  return chapters.filter((k) => known(s, r, k)).length;
}
const pi = Math.PI;
export type ScenePlan = {
  key: Story;
  center: Point;
  yaw: number;
  seats: [Point, Point];
  hold: string[];
  place: string;
  tea?: [Spot, Spot];
  prop?: Spot;
  side?: number;
};
export function plans(s: Save) {
  const list: ScenePlan[] = [];
  const add = (
    key: Story,
    place: string,
    x: number,
    z: number,
    yaw: number,
    a: Point,
    b: Point,
    hold: string[] = [],
    height = 0,
  ) => list.push({ key, center: point(x, z, height), yaw, seats: [a, b], hold, place });
  add('hug', '地毯', -0.08, 0.58, pi, point(-0.61, 0.58), point(0.45, 0.58));
  add('drinks', '临江窗边', -0.1, -4.01, 0, point(0.44, -3.98), point(-0.64, -3.98));
  add('supper', '开放厨房', -2.65, 4.097, pi, point(-2.13, 4.08), point(-3.19, 4.08), ['homeCook', 'homeWash']);
  add('pillow', '一楼床边', 3.62, 1.781, 0, point(3.97, 0.97), point(2.87, 0.97), ['homeBed0', 'homeBed1'], 0.74);
  add('sway', '地毯', -0.22, 0.22, pi, point(-0.78, 0.22), point(0.34, 0.22));
  if (s.room >= 2) add(
      'lean',
      '一楼沙发',
      12.343,
      -0.06,
      -pi / 2,
      point(11.53, -0.58),
      point(11.53, 0.46),
      ['lounge0', 'lounge1', 'lounge2'],
      0.625,
    );
  const tech = s.homeTech;
  if (tech.loft) {
    if (tech.sofa && tech.tv) add(
        'film',
        '二楼沙发',
        35.55,
        3.304,
        pi,
        point(35.02, 4.09),
        point(36.08, 4.09),
        ['sofa0', 'sofa1', 'sofa2', 'sofa3'],
        0.5,
      );
    if (tech.balcony) add('lights', '二楼露台', 33.78, -6.09, 0, point(34.22, -6.358), point(33.34, -6.358), ['look']);
    if (tech.dance) add('duet', '二楼镜前', 55.39, 4.31, pi, point(54.51, 4.31), point(56.27, 4.31), [
        'dance',
        'danceLeft',
        'danceRight',
        'danceBackRight',
        'danceBackLeft',
      ]);
  }
  s.layout.forEach((f, i) => {
    if (f.kind !== 14 || (f.x > 20 && !tech.loft)) return;
    const [a, b] = extraSeats(f, `extra${i}`);
    list.push({
      key: 'tea',
      center: point(f.x, f.z),
      yaw: a.yaw,
      seats: [point(a.x, a.z), point(b.x, b.z)],
      tea: [a, b],
      hold: [a.id, b.id],
      place: '双人茶席',
    });
  });
  if (tech.loft && tech.balcony) add('portrait', '二楼露台', 33.92, -5.92, pi, point(33.51, -5.92), point(34.33, -5.92), ['look']);
  else add('portrait', '临江窗边', -0.15, -3.712, pi, point(-0.56, -3.712), point(0.26, -3.712));
  add('reading', '一楼床边', 3.628, 1.729, 0, point(3.97, 0.97), point(2.87, 0.97), ['homeBed0', 'homeBed1'], 0.74);
  if (s.room >= 2) add(
      'cakes',
      '一楼沙发',
      12.343,
      -0.06,
      -pi / 2,
      point(11.53, -0.58),
      point(11.53, 0.46),
      ['lounge0', 'lounge1', 'lounge2'],
      0.625,
    );
  s.layout.forEach((f, i) => {
    if ((f.kind !== 12 && f.kind !== 13) || (f.x > 20 && !tech.loft)) return;
    const [q] = extraSeats(f, `extra${i}`);
    const yaw = (f.turn * pi) / 2;
    const local = (x: number, z: number) => point(f.x + Math.cos(yaw) * x + Math.sin(yaw) * z, f.z - Math.sin(yaw) * x + Math.cos(yaw) * z);
    if (f.kind === 13) {
      // A free approach behind the chair is required for the full arc.
      list.push({
        key: 'breeze',
        place: '藤编秋千',
        center: local(0, -0.19),
        yaw: q.yaw,
        seats: [local(0, -1.258), point(q.x, q.z)],
        hold: [q.id],
        prop: q,
      });
    } else {
      for (const side of [1, -1]) list.push({
          key: 'muse',
          place: '山水画架',
          center: local(0.453 * side, 0.342),
          yaw: q.yaw,
          side,
          seats: [point(q.x, q.z), local(1.25 * side, 0.076)],
          hold: [q.id],
          prop: q,
        });
    }
  });
  return list;
}
const icons: Record<Story, string> = {
  breeze: 'M2 3h20 M6 3v11 M18 3v11 M4 15h16v3H4z M9 20h6 M9 7l2-2a2 2 0 0 1 2 0l2 2-3 4z',
  muse: 'M4 5h16v12H4z M6 21l3-4 M18 21l-3-4 M12 5V2 M12 17v4 M4 13l5-4 4 3 3-2 4 3',
  cakes: 'M3 12h18v8H3z M3 15q2 3 4 0t5 0 5 0 4 0 M4 12V9h16v3 M10 6a2 2 0 1 1 4 0 2 2 0 1 1-4 0 M12 4l2-2',
  portrait: 'M3 7h5l2-3h4l2 3h5v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M18 9h1',
  reading: 'M2 5q6-2 10 2 4-4 10-2v14q-6-2-10 2-4-4-10-2z M12 7v14 M5 9l4 1 M15 10l4-1',
  tea: 'M4 10q-2 10 8 10t8-10Z M4 11 1 8h3l3 2 M18 11c5-5 7 4 1 4 M8 7h8 M12 7V5 M7 20h10',
  hug: 'M6 7c-2 1-3 3-2 6 1 3 6 6 8 8 2-2 7-5 8-8 2-6-5-9-8-5C10 6 8 6 6 7Z',
  drinks: 'M3 8h14v5a7 7 0 0 1-14 0Z M17 9h1a3 3 0 1 1-1 6 M7 5l-1-2 M12 5l-1-2 M2 20h17',
  supper: 'M3 12h18c-1 10-17 10-18 0Z M9 20h6 M8 10q-3-2 0-5 M12 10q-3-2 0-5 M15 10l6-7',
  pillow: 'M3 19v-6q1-2 2 0h14v-3q0-2 2 0v9 M3 16h18 M4 11V6h3v5 M8 11V8h9v3',
  sway: 'M7 17V6l12-3v12 M7 17a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0 M19 15a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0',
  lean: 'M18 17a9 9 0 0 1-10-13 9 9 0 1 0 10 13 M17 3v6 M14 6h6',
  film: 'M2 6h20v12H2Z M8 21h8 M10 9v6l5-3Z',
  lights: 'M12 2v5 M12 17v5 M2 12h5 M17 12h5 M5 5l4 4 M15 15l4 4 M5 19l4-4 M15 9l4-4',
  duet: 'M3 10l5-2 4 2 4-2 5 2 M8 8v6l-3 6 M8 14l3 4 M16 8v6l-3 6 M16 14l3 4 M7.8 4h.4 M15.8 4h.4',
};
export function invitation(s: Save, r: Role, nearby = false, offer?: Offer, current?: Story) {
  const list = plans(s).filter((p, i, all) => all.findIndex((q) => q.key === p.key) === i);
  const done = countMemories(s, r);
  const next = chapters
    .filter((k) => !list.some((a) => a.key === k))
    .map(
      (k) => (
          ({
            lean: '扩租客厅',
            film: '二楼沙发和电视',
            lights: '阳台',
            duet: '舞蹈镜',
            tea: '双人茶席',
            breeze: '藤编秋千',
            muse: '山水画架',
          }) as Partial<Record<Story, string>>
        )[k],
    )
    .filter(Boolean);
  return `<div class="inviteHome"><div class="inviteFace"><img alt="" src="${headshot(r)}"><div><small>1207\u3000 /\u3000宅家时光</small><h2>${names[r]}</h2><span>${interestLabel(s, r)}\u3000·\u3000共同回忆 ${done} / ${chapters.length}</span></div><button id="endInvite">返回\u3000Esc</button></div>
 <div class="homeChapters">${list.map(({ key, place }, i) => `<button data-evening="${key}" ${key === offer?.key ? 'class="wasInvited"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[key]}"/></svg><b>${stories[key][0]}</b><span>${key === current ? '正在一起 · 返回' : key === offer?.key ? (current ? '她的提议 · 回车' : '刚刚的邀请') : nearby && (key === 'hug' || key === 'sway') ? '就近找空地' : place}</span><i>${known(s, r, key) ? '♥' : i < 10 ? (i + 1) % 10 : '♡'}</i></button>`).join('')}</div>
 <footer><span>${offer ? `「${offer.line}」` : next.length ? `解锁更多日常\u3000${next.join('、')}` : '今天想一起做点什么？'}</span>${current ? '<button id="takeWalk">牵手散步</button>' : '<button id="homeJobs">岗位</button>'}<button data-date="${r}">去人民广场\u3000↗</button></footer></div>`;
}
