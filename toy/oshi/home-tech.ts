import type { Save } from './game';

type Node = {
  id: string;
  title: string;
  tip: string;
  cost: number;
  parent: string;
  tier: number;
};
function project(id: string, title: string, cost: number, tip: string, parent = 'loft', tier = 1): Node {
  return { id, title, cost, tip, parent, tier };
}
const groups = [
  {
    title: '救援装备',
    tip: '出击时按 E 带走，Y 放下。双手抱人时无法攻击。',
    nodes: [
      project('carry', '单人绑带', 180, '用交叉绑带固定一人，腾手战斗', '', 1),
      project('carry', '前抱后背', 1800, '再抱一人，放下后恢复攻击', 'carry', 2),
      project('carry', '左右双背', 6800, '两人各攀一肩，仍可战斗', 'carry', 3),
    ],
  },
  {
    title: '扩建楼层',
    tip: '沿右侧 2F 指示走楼梯。购买后自动安装，也可在「布置」里添床。',
    nodes: [project('loft', '扩建二楼', 1500, '上楼布置家具、查看收藏', '')],
  },
  {
    title: '休闲家具',
    tip: '轻按 F 牵手，长按抱起，在家具旁按 F 安置。',
    nodes: [
      project('sofa', '四人沙发', 240, '邀请室友斜躺、盘腿、靠肩休息'),
      project('tv', '家庭影院', 480, '原创短片、放本地电影、同屏游戏', 'sofa'),
      project('bed', '舒适大床', 360, '安置住客，躺下睡觉'),
      project('closet', '衣柜', 320, '蜷起双腿藏进柜子'),
      project('pc', '电脑角', 800, '可以两人一起办公和玩游戏'),
      project('pet', '满区小窝', 280, '满区累了可回窝休息'),
    ],
  },
  {
    title: '日用设施',
    tip: '按 F 体验家具，住客休息时也会自己使用。',
    nodes: [
      project('kitchen', '开放厨房', 650, '洗菜、下厨，按 E 点餐或叫外卖'),
      project('fridge', '双门冰箱', 420, '拿雪糕和冷饮'),
      project('wash', '盥洗池与足浴椅', 260, '站着刷牙洗脸，另设座位泡脚'),
      project('bath', '淋浴间', 580, '独立沐浴隔间'),
      project('wc', '双卫', 350, '坐便与蹲便隔间'),
      project('balcony', '江景阳台', 900, '看风景、晾衣服'),
    ],
  },
  {
    title: '运动器材',
    tip: '训练、对练，也能玩球。',
    nodes: [
      project('cat', '猫爬架', 550, '爬到高台模仿猫咪'),
      project('wheel', '巨型跑轮', 850, '在轮中跑步'),
      project('pole', '练习杆', 380, '交替攀爬'),
      project('bars', '单双杠', 650, '引体向上、双杠支撑'),
      project('dance', '舞蹈镜', 760, '最多五人同步练舞'),
      project('spar', '对练垫', 780, '练习交手'),
      project('pool', '台球桌', 1250, '俯身瞄准击球'),
      project('ping', '乒乓球桌', 980, '单打或双打，轮流接球'),
    ],
  },
  {
    title: '厨房扩建',
    tip: '餐桌可以邀请住客拼桌。厨房、餐桌、冰箱使用中按 E 选餐。',
    nodes: [
      project('dining', '四人餐桌', 2400, '围坐吃饭，住客会点自己喜欢的菜', 'kitchen'),
      project('microwave', '微波炉', 1150, '转盘加热，叮一声就能开饭', 'kitchen'),
    ],
  },
];
export const techNodes = groups.flatMap((g) => g.nodes);
const has = (t: Save['homeTech'], n: Node) => (t[n.id] || 0) >= n.tier;
function prerequisite(t: Save['homeTech'], n: Node) {
  if (!n.parent || (t[n.parent] || 0) >= Math.max(1, n.tier - 1)) return '';
  return techNodes.find((p) => p.id === n.parent && p.tier === Math.max(1, n.tier - 1))!.title;
}
export function readTech(raw: unknown) {
  const tech: Save['homeTech'] = { carry: 0 };
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const n of techNodes) {
      const value = (raw as Record<string, unknown>)[n.id];
      if (typeof value === 'number' && Number.isInteger(value) && value >= n.tier && !prerequisite(tech, n)) tech[n.id] = n.tier;
    }
  }
  return tech;
}
export function unlockTech(s: Save, index: number) {
  const n = techNodes[index];
  if (!n || has(s.homeTech, n) || prerequisite(s.homeTech, n) || s.bank < n.cost) return false;
  s.bank -= n.cost;
  s.homeTech[n.id] = n.tier;
  return true;
}
export function tree(s: Save) {
  const t = s.homeTech;
  const cards = groups
    .map((group, i) => {
      const nodes = group.nodes
        .map((n) => {
          const done = has(t, n);
          const need = prerequisite(t, n);
          const price = `${n.cost} 矿`;
          return `<button data-tech="${techNodes.indexOf(n)}" class="${done ? 'built' : need ? 'locked' : 'open'}" ${done || need || s.bank < n.cost ? 'disabled' : ''}>
        <strong>${n.title}</strong><span>${done ? '✓ 已启用' : price}</span><small>${need ? `需${need} · ` : ''}${n.tip}</small></button>`;
        })
        .join('');
      return `<section><header><b>0${i + 1}\u3000${group.title}</b>${group.tip}</header><div>${nodes}</div></section>`;
    })
    .join('');
  return `<div class="research"><div class="techStatus"><b>科技树\u3000${techNodes.filter((n) => has(t, n)).length} / ${techNodes.length}</b>
    <span>当前携带\u3000${['公主抱', '单人绑带', '前抱后背', '左右双背'][t.carry]}</span>点击消耗矿石，永久解锁</div>${cards}</div>`;
}
