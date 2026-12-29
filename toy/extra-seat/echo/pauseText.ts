import type { Play } from "./play";
import { familyText } from "./homecoming";
import { insideCarriage } from "./trainStory";

// When the same button has a different meaning, give that action the
// space normally taken up by the walking controls. Never resolve a choice.
export function inHandHelp(p: Play): string {
  const { story, walk, years, lab } = p;
  if (p.extra || story.hours.end) return "";
  if (years) return years.ledger
    ? "用 A、D 或滚轮移动工资条，左键或 E 对账。\nTab 放下，桌上的账不会动。" : "";
  if (lab) {
    if (!lab.seated) return "";
    return lab.ready
      ? "等影像浮上来，用左键或 E 捞起相纸。\n窗边的绳子上还空着一个夹子。"
      : "左右晃动鼠标，或轮流按住 A、D。等药水漫过相纸再换边。\nTab 放下显影盘。";
  }
  if (p.echoes.meal.saturday.open) {
    return "左右移动鼠标，或按 A、D 收放第二张票。\n按住左键或 E 回语音。Tab 放回票，稍后再说。";
  }
  if (story.phone) {
    const both = p.pair && walk.pictures && familyText(p) ? "T 切换照片和家里消息。" : "";
    const action = p.pair && walk.album === 2 && walk.story.photo
      ? "按 G 保存这张合照。" : story.messages.length ? "选中语音后按 R 重听。" : "";
    return `滚轮或 PgUp / PgDn 翻页。${both}\n${action}Tab 收起手机。`;
  }
  if (story.hours.inside && story.hours.credit) {
    const { short, long } = story.hours;
    const next = short ? "再看看三十年。" : long ? "再看看二十年。" : "两种年限都试算一次。";
    return `用 A、D 或滚轮调整贷款年限。\n等月供数字停稳。${next}`;
  }
  if (story.chapter === "date" && !story.chase) {
    const b = story.before;
    if (b.phase === "lens") return "左键或空格拍照。Tab 暂时收起手机，还能再举起来。\n决定不拍了，按 E 告诉何晴。";
    if (b.phase === "reel") return "用滚轮或 A、D 来回摇动胶片，看到码头时停一停。\nE 或 Tab 暂时收起看片器。";
    if (b.phase === "receive") return b.near(p)
      ? "票还在你手里。\n按住左键或 E，慢慢把票推回去。松手就停。"
      : "听听她想问什么。\n再看向她手里的票。";
    if (b.phase === "hello" && b.near(p)) return `看向她，按 E ${b.near(p)}。\n不着急，听她说完也行。`;
  }
  if (walk.sitDown) {
    const { tea } = walk;
    const up = "\n按 E 起身。";
    if (tea.together) return tea.together < 1.23
      ? `林雨听见了。等一等，她会回你。${up}`
      : `林雨也在桌上轻轻叩了两下。${up}`;
    if (tea.responding) return `刚才是林雨叩的。轻点左键，照着她的节奏回叩。${up}`;
    if (tea.turned) return `那只杯子已经倒扣了。留意林雨的手指。${up}`;
    if (tea.waiting) return `看看空位前的茶杯。对准它，按左键倒扣。${up}`;
    if (tea.poured) return `茶倒好了。听听桌边的声音，看看是谁在叩桌。${up}`;
    return `等林雨坐稳，按左键给她添茶。${up}`;
  }
  if (walk.framing) {
    return "在闸机边找块空地，低头让两双鞋都入镜。\n等林雨站好，左键拍照。E 或 Tab 收起手机。";
  }
  return "";
}

export function labHelp(lab: NonNullable<Play["lab"]>) {
  if (lab.leaving) return "门开了。下楼的脚步声越来越近。";
  if (lab.sheet === "held") return "窗边还有一个空夹子。走近，按左键或 E 夹上照片。\n也可以直接从亮灯的门下楼。";
  if (lab.sheet === "hung") return "照片已经夹好了。按住 Q，听听楼梯上的脚步声。\n找到亮灯的门，按左键或 E 下楼。";
  if (lab.ready) return "影像浮上来了。回到红灯下，按左键或 E 俯身看。\n再按一次，捞起相纸。";
  return "走到红灯下，用左键或 E 看显影盘。左右晃动鼠标或轮流按住 A、D，Tab 放下。\n随时可以从亮灯的门下楼。";
}

export function pierHelp(p: Play) {
  const w = p.story.wharf;
  if (w.mode === "wait") return "按住 Q，听听哪儿在空转。\n走近放映机，按 E 装上旧片。";
  if (w.fixing) {
    const align = w.joined ? "还剩第二处断口。" : "把准星对准银幕上的大白圈。";
    return `站在放映机旁。${align}\n两个圆重合变绿时，按左键或 E 压下接片杆。`;
  }
  if (!w.shown) return "电影开场了。\n银幕上，有一班船正要靠岸。";
  if (p.z > 18.28) return "顺着汽笛声，穿过候船厅。\n按住 Q 看方向。";
  const again = w.mode === "after" ? "想再看一次，回放映机旁按 E。" : "可以留下看完这场电影。";
  return `${again}\n离场时绕到银幕后，按住 Q 找候船厅。`;
}

export function stationHelp(p: Play) {
  const near = p.nearby;
  if (near?.kind === "keep") return "闸机开了，林雨还在等你。\n想留张合照，就按 E 举起手机。";
  if (near?.kind === "wave") return "林雨还没走远，按 E 可以朝她挥手。\n沿站台找亮绿灯的车门。";
  if (!insideCarriage(p)) return p.z < 75
    ? "沿站台找亮绿灯的车门，按住 Q 看方向。\n隔着车窗，能看见车厢里的灯一明一灭。"
    : "已经下车了。沿站台找出口，按住 Q 看方向。";
  if (p.lineRide.closed) return "喜帖已经合上了。往列车另一头走，找亮绿灯的门。";
  return "趁车厢熄灯跑过座位，或用左键投币引开视线。\n留意座位上的喜帖。";
}
