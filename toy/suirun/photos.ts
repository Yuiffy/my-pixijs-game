import type { Run } from "./engine"
import { CREAM, GOLD, type Paper, ratio } from "./paper"
import { suits } from "./story"

// Shared by the finish card and the album. The caller supplies a clipped
// background. Only use the saved outcome here, never a timer or a live entity.
export function souvenirPhoto(d: Paper, g: Run, x: number, y: number, w: number, h: number): boolean {
  if (g.level < 0 || g.level > 22 || w <= 0 || h <= 0) return false
  const { c } = d
  const skin = suits[g.journal.skin] || suits[0]
  const pose = (red: string, frame = 7) => (skin === suits[0] ? red : skin + frame)
  const crouch = skin === suits[0] ? "岁己蹲下" : `${skin}蹲下`

  // Stage in hundredths of the shorter edge. Widen the stage for landscape
  // photos without stretching art, and keep the actors together on wide cards.
  const size = Math.min(w, h) / 100
  const reaching = [3, 9, 11, 14, 15, 19].includes(g.level)
  const span = Math.min(reaching ? 1.24 : 1.62, w / (size * 100))
  const at = (u: number) => (u - 50) * span
  const put = (key: string, cx: number, cy: number, width: number, height: number, flip = false, tilt = 0) => {
    const fit = Math.min(height, (width * span) / ratio(key))
    d.pin(key, at(cx), cy, fit, flip, tilt)
  }
  const sit = (key: string, cx: number, foot: number, width: number, height: number, flip = false) => {
    const fit = Math.min(height, (width * span) / ratio(key))
    d.ellipse(at(cx), foot - 0.4, fit * ratio(key) * 0.41, 1.85, "#53143845")
    d.feet(key, at(cx), foot, fit, flip)
  }
  const glint = (cx: number, cy: number, r = 2.8) => {
    d.star(at(cx), cy, r, CREAM, 0.16, "#d37b32")
  }

  c.save()
  c.translate(x + w / 2, y + h / 2 - 50 * size)
  c.scale(size, size)
  const haze = d.grad(0, 100, "#ffefc415", "#ffebcf7a")
  d.fill(-w / size / 2, 0, w / size, 100, haze)
  switch (g.level) {
    case 0: // The missing centre still belongs to the prince.
      if (skin === suits[0]) {
        sit("岁己抱饼干", 44, 95, 66, 89)
      } else {
        sit(skin + 7, 37, 94, 58, 85)
        sit("饼干岁赞", 70, 95, 41, 42)
      }
      put("heart", 77, 41, 21, 14, false, 0.18)
      glint(87, 54)
      break
    case 1:
      sit(skin + 7, 31, 94, 56, 81)
      sit("饼干岁捧糖", 73, 92, 46, 61, true)
      put("cat-cup", 80, 18, 25, 25, false, 0.57)
      glint(64, 13)
      break
    case 2: {
      sit("wardrobe-shut", 33, 82, 58, 76)
      const full = g.bonus === 3
      sit(full ? "嘉嘉吐舌" : "嘉嘉眯眼", 71, 87, 55, 63, true)
      let cx = 14
      for (let i = 0; i < 3; i++) {
        if (Math.floor(g.fruit / (2 ** i)) % 2) {
          sit(i === 2 ? "cat-cup" : "glass", cx, 95, 19, 24)
          cx += 20
        }
      }
      if (full) glint(92, 21)
      break
    }
    case 3:
      sit(pose("小岁凑近看", 0), 30, 94, 53, 81)
      sit("feast", 72, 94, 53, 50)
      put("空筷子", 76, 24, 40, 37)
      put("beef-strip", 63, 40, 26, 20, false, -0.28)
      glint(86, 40)
      break
    case 4:
      put("双铃钟", 24, 28, 34, 40, false, -0.2)
      put("双铃钟", 76, 28, 34, 40, false, 0.2)
      sit("草莓枕头", 50, 96, 62, 48)
      put("饼干岁打盹", 50, 55, 40, 55)
      for (const side of [-1, 1]) {
        d.line([at(50 + side * 4), 22, at(50 + side * 7), 16], "#AD4936", 2)
      }
      break
    case 5:
      d.line([at(-20), 9, at(25), 17, at(60), 16, at(125), 4], "#52253a", 1.7)
      put("白衣服", 34, 40, 57, 52, false, -0.05)
      put("晾衣夹", 22, 16, 14, 16)
      put("晾衣夹", 48, 16, 14, 16, true)
      sit("对折的被子", 26, 96, 44, 29)
      sit("嘉嘉抬头", 70, 94, 53, 55, true)
      break
    case 6:
      put("空调机", 32, 22, 56, 30)
      c.setLineDash([2.4, 3.1])
      c.beginPath()
      c.moveTo(at(27), 37)
      c.bezierCurveTo(at(-23), 93, at(45), 102, at(51), 67)
      c.bezierCurveTo(at(54), 41, at(24), 73, at(50), 55)
      c.quadraticCurveTo(at(67), 40, at(73), 24)
      c.strokeStyle = "#7134569b"
      c.lineWidth = 2.4
      c.stroke()
      c.strokeStyle = CREAM
      c.lineWidth = 1.15
      c.stroke()
      c.setLineDash([])
      put("纸飞机", 79, 21, 27, 27, false, -0.19)
      sit("嘉嘉背对", 72, 95, 46, 55, true)
      break
    case 7:
      sit(pose("小岁求夸"), 27, 90, 51, 79)
      sit("嘉嘉探爪", 71, 68, 53, 58, true)
      sit("海豹水果碗", 57, 96, 56, 47)
      glint(85, 73)
      break
    case 8:
      put("公交车", 75, 30, 43, 33, false, 0.07)
      if (g.story[2]) {
        sit(skin + 4, 31, 94, 52, 82)
        put("车票两元", 71, 68, 43, 48, false, 0.15)
      } else {
        sit(pose("小岁掏零钱"), 33, 95, 60, 84)
        sit(skin === suits[0] ? "饼干岁惊" : "两枚一元钱", 75, 91, 40, 40)
      }
      glint(58, 45)
      break
    case 9:
      sit(pose("小岁倒空袋", 0), 39, 95, 69, 86)
      if (skin !== suits[0]) put("空面包袋", 77, 43, 29, 32, false, 2.84)
      put("贝果脆碎片", 69, 65, 12, 12, false, 0.28)
      sit("饼干岁惊", 83, 94, 29, 27, true)
      break
    case 10: {
      const chair = Math.min(59, (70 * span) / ratio("地铁空座"))
      sit("地铁空座", 40, 93, 70, chair)
      const seat = 93 - chair * 0.25
      d.feet(crouch, at(40), seat, 65)
      d.pin("翻盖手机", at(40) + 18, seat - 18, 19, true, 0.21)
      sit("地铁纸袋", 40 + 40 / span, 95, 31, 34)
      break
    }
    case 11:
      sit(pose("岁己伸手", 4), 27, 90, 48, 77)
      sit("栞栞伸手", 72, 90, 49, 80, true)
      put("电脑包", 55, 66, 39, 35)
      glint(48, 42)
      break
    case 12:
      put("锅盖", 79, 28, 35, 27, false, 0.39)
      put("饼干岁", 44, 38, 46, 58, false, -0.09)
      sit("干锅", 26, 92, 47, 47)
      sit("辣子鸡", 73, 94, 47, 49)
      glint(14, 41)
      break
    case 13:
      if (g.bonus) {
        put("伸缩吸管", 71, 31, 13, 48, false, -0.29)
        for (let i = 0; i < Math.min(g.bonus, 3); i++) {
          put("方块Q果", 55 - i * 16, [20, 14, 22][i], 13, 14, false, 0.38 * (i + 1))
        }
      } else {
        put("短吸管", 48, 91, 13, 22, false, 1.41)
      }
      sit("奶茶", 75, 95, 42, 54)
      sit(g.bonus ? skin + 4 : crouch, 28, 92, 48, g.bonus ? 61 : 55)
      break
    case 14:
      sit(pose("岁己伸手", 4), 25, 81, 45, 69)
      sit("栞栞伸手", 75, 81, 45, 69, true)
      put("空虾盘", 50, 82, 47, 27)
      put("空筷子", 43, 55, 19, 19, true, -0.19)
      put("筷子夹小龙虾", 57, 56, 24, 23, false, 0.21)
      put("heart", 50, 22, 17, 12)
      break
    case 15:
      sit(pose("岁己伸手", 4), 30, 93, 54, 82)
      sit("饼干岁赞", 76, 89, 42, 41, true)
      put("一勺雪糕", 59, 61, 26, 21, true, -0.02)
      put("奶白痕", 49, 88, 20, 12)
      put("奶白痕", 83, 93, 16, 8, true)
      if (g.bonus) put("heart", 85, 42, 16, 13, false, 0.23)
      break
    case 16:
      sit("瑞娅卖光", 50, 68, 63, 63)
      for (let i = 0; i < 4; i++) {
        const cx = 14 + i * 24
        const n = (g.journal.skin + i) % 4
        const foot = i === 0 || i === 3 ? 86 : 95
        sit(suits[n] + 7, cx, foot, 23, 39)
        put("蛋挞", cx - 6, foot - 10, 11, 10)
        put("蛋挞", cx + 5, foot - 9, 11, 10)
      }
      break
    case 17: {
      const red = g.story[0] === 2
      sit("灰泽满庆贺", 76, 92, 42, 78, true)
      const board = red ? "辣椒水煮鱼画板" : "水煮鱼画板"
      const bh = Math.min(63, (58 * span) / ratio(board))
      d.pin(board, at(32), 57, bh)
      if (!red) d.icon("蓝鱼", at(32) + bh * 0.15, 57 + bh * 0.23, bh * 0.34, false, -0.16)
      put("满分奖章", 15, 20, 20, 24, false, -0.13)
      break
    }
    case 18:
      for (let i = Math.min(g.bonus, 3); i > 0; i--) {
        d.fade(0.89 - i * 0.14, () => put("犬绒回声", 45 + i * 13, 62 - i * 12, 35 - i * 3, 44 - i * 5))
      }
      sit("犬绒呼喊", 31, 84, 56, 74)
      for (let i = 0; i < Math.min(8, g.bonus); i++) {
        put("回声爪印", 12 + i * 11, i % 2 ? 87 : 91, 9, 11, false, i % 2 ? 0.13 : -0.13)
      }
      break
    case 19: {
      const sweet = g.story[1] === 1
      put("小博兔探头", 50, 18, 29, 28)
      sit(pose(sweet ? "小岁大笑" : "小岁嫌弃", sweet ? 7 : 0), 26, 91, 48, 62)
      sit("弥月伸手", 75, 91, 47, 61, true)
      put(sweet ? "怪味糖果" : "烤棉花糖味", 54, 53, 16, 18, false, 0.1)
      break
    }
    case 20:
      put(pose("小岁捂嘴憋笑"), 35, 48, 59, 81, false, -0.13)
      put("大叶子", 45, 66, 83, 65, false, 0.16)
      if (g.story[1]) {
        put("饼干贴纸", 73, 24, 29, 31, false, 0.16)
        put("小鸟贴纸", 82, 68, 29, 27, false, -0.12)
      }
      break
    case 21: {
      const nose = g.bonus > 0
      sit(pose(nose ? "小岁揉鼻子" : "小岁揉额头", 0), 33, 94, 60, 83)
      const cy = nose ? 49 : 27
      put("开麦话筒", 76, cy, 34, 40, false, nose ? -0.26 : 0.19)
      d.star(at(33) + (skin === suits[0] ? 24 : 19), cy - 1, 3.1, GOLD, 0.26, "#c64431")
      sit("饼干岁惊", 80, 95, 26, 26)
      break
    }
    case 22: {
      // Keep the five points in the same order as the jump path in studio.ts.
      const page = Math.min((83 * span) / ratio("空白色纸"), 82)
      c.save()
      c.translate(at(45), 48)
      c.rotate(-0.07)
      c.scale(page / 100, page / 100)
      d.pin("空白色纸", 0, 0, 100)
      const crown = [-30, 12, -36, -12, -19, 0, 0, -20, 18, 0, 36, -12, 30, 12, -30, 12]
      d.line(crown, "#942e50", 4.1)
      d.line(crown, GOLD, 2.1)
      for (let i = 2; i < 12; i += 2) d.star(crown[i], crown[i + 1], 2.9, GOLD, 0.15, "#942e50")
      d.icon("霓虹王冠章", 0, 28, 21)
      c.restore()
      d.pin("签绘羽毛笔", at(45) + page * 0.48, 48 - page * 0.285, page * 0.37)
      sit("饼干岁举信", 78, 95, 39, 42)
      break
    }
    default:
      break
  }
  c.restore()
  return true
}
