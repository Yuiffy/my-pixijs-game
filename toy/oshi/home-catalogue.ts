// Stable ids are stored in save.layout. Keep the original nine in order.
export type Furniture = { kind: number; x: number; z: number; turn: number; tint?: number };
export const swatches = [
  ['本色', '#e6d3ad', '#b68961', '#fbedd8'],
  ['晚樱', '#c66371', '#854357', '#fbe3d7'],
  ['桂糖', '#dea045', '#a96031', '#fff0c6'],
  ['松针', '#50816c', '#245447', '#dcebd6'],
  ['靛蓝', '#475d8a', '#253354', '#dfebf0'],
];
export const canTint = (kind: number) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 14, 15].includes(kind);
export const artId = (id: number, tint = 0) => id + tint * 100;

export const decor = [
  { name: '小方凳', cost: 4, w: 0.65, d: 0.65, h: 0.55 },
  { name: '原木茶几', cost: 11, w: 1.39, d: 0.74, h: 0.63 },
  { name: '奶油落地灯', cost: 13, w: 0.63, d: 0.63, h: 1.91 },
  { name: '琴叶榕', cost: 14, w: 0.72, d: 0.72, h: 1.73 },
  { name: '补给冰柜', cost: 23, w: 0.88, d: 0.75, h: 1.64 },
  { name: '直播灯牌', cost: 22, w: 1.38, d: 0.57, h: 1.86 },
  { name: '绒布沙发', cost: 28, w: 1.76, d: 0.87, h: 1.08 },
  { name: '五星街纪念柜', cost: 33, w: 1.29, d: 0.62, h: 1.93 },
  { name: '云朵单人床', cost: 38, w: 1.33, d: 2.38, h: 1.02 },
  { name: '月白阅读椅', cost: 180, w: 1.31, d: 1.12, h: 1.62 },
  { name: '柳江水草缸', cost: 460, w: 1.79, d: 0.71, h: 1.53 },
  { name: '茉莉花圃', cost: 165, w: 1.43, d: 0.85, h: 1.36 },
  { name: '山水画架', cost: 345, w: 1.12, d: 0.87, h: 1.86 },
  { name: '藤编秋千', cost: 565, w: 1.71, d: 1.71, h: 2.31 },
  { name: '双人茶席', cost: 780, w: 2.06, d: 1.92, h: 1.14 },
  { name: '回忆相框', cost: 240, w: 1.32, d: 0.59, h: 1.73 },
];
export const decorLimit = 36;
export const details = [
  '可坐',
  '置物',
  '照明',
  '绿植',
  '取冷饮',
  '霓虹灯',
  '可坐',
  '手办',
  '可躺',
  '翻书',
  '喂鱼',
  '浇花',
  '作画',
  '荡秋千',
  '双人品茗',
  '陈列合影',
];
