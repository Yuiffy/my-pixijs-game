import { type Ink, word, box, grad, ease, white } from './screen-ink';
import { programs } from './screen-programs';
import { chefFilm } from './screen-chef';
import { drama, romance } from './screen-water';
import { scary } from './screen-hall';

// Timing lives on the same simulation clock as the sofa poses; no setTimeout
// or wall-clock seek is needed when the game pauses or a player joins late.
const sequences = [chefFilm, drama, scary, romance];
const subtitles: [number, number, string][][] = [
  [
    [2.27, 5.08, '今天教大家，怎么翻一个完美的饼。'],
    [7.05, 10.42, '……我说的是饼！'],
    [12, 14.86, '这次绝对没问题，锅借我一下。'],
    [17.13, 21.12, '谁又点了七份？'],
    [21.41, 23.8, '一份打包，六份堂食。'],
  ],
  [
    [2.1, 5.61, '最后一班船也开走了。'],
    [8.12, 12.76, '你说过，这盏灯一亮你就回来。'],
    [14.05, 17.27, '等等，还有一艘船！'],
    [19.1, 21.51, '小白！'],
    [22, 26.46, '对不起，让你等了这么久。'],
    [27.4, 31.6, '走，我们回家。'],
  ],
  [
    [2.16, 4.67, '隔壁明明没人住。'],
    [5.45, 6.96, '谁在那边？'],
    [8.02, 10.54, '别开灯。'],
    [14.36, 17.84, '你怎么知道我的号码？'],
    [20.14, 22.91, '我就在你后面。'],
    [24.05, 27.51, '喂？'],
  ],
  [
    [2.05, 4.87, '你也没带伞呀？'],
    [5.3, 7.31, '有你这把就够了。'],
    [9.72, 12.3, '……'],
    [13.44, 16.5, '雨停了，你还愿意多走一段吗？'],
    [17.11, 19.03, '那就再走一次这条路。'],
    [25.13, 27.77, '明天，还是这里。'],
  ],
];

export function film(c: Ink, channel: number, t: number, cover = false) {
  const p = programs[channel];
  const index = channel - 4;
  sequences[index](c, t);
  if (cover) return;
  const fade = ease(t, p.duration - 0.58, p.duration);
  if (fade > 0) {
    c.globalAlpha = fade;
    box(c, '#090d20', 0, 0, 800, 450);
    c.globalAlpha = 1;
  }
  box(c, '#090d20', 0, 0, 800, 15);
  box(c, '#090d20', 0, 435, 800, 15);
  if (t < 2.12) {
    c.globalAlpha = 1 - ease(t, 1.67, 2.12);
    box(c, grad(c, 170, 435, '#10193200', '#101932fc'), 0, 145, 800, 290);
    box(c, p.accent, 51, 278, 9, 98);
    word(c, '柳 江 放 映 室', 86, 294, 23, p.accent, 'left');
    word(c, p.title, 83, 351, 54, white, 'left');
    c.globalAlpha = 1;
  } else {
    const line = subtitles[index].find(([start, end]) => t >= start && t < end);
    if (line) {
      box(c, grad(c, 340, 432, '#05091800', '#050918cb'), 0, 340, 800, 95);
      c.shadowBlur = 5;
      c.shadowColor = '#120f13';
      word(c, line[2], 400, 401, 30);
      c.shadowBlur = 0;
    }
  }
}
