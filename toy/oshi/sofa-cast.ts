import type { Role } from './entity';
import type { ScreenCue } from './screen-programs';
import { mascot } from './crew';

export type Posture = '正坐' | '抱膝' | '斜躺' | '叠腿' | '靠枕';
type Temper = '害羞' | '直球' | '胆大' | '怕黑' | '爱笑' | '泪点低';
type Taste = [favourite: number, second: number, pose: Posture, temper: Temper];
// Programme numbers are stable. These are gameside preferences, not save data.
export const tastes: Record<Role, Taste> = {
  cookie: [8, 0, '正坐', '爱笑'],
  sui: [4, 3, '抱膝', '怕黑'],
  shiori: [5, 0, '靠枕', '泪点低'],
  nana: [8, 6, '叠腿', '胆大'],
  mofu: [7, 5, '斜躺', '直球'],
  nagisa: [2, 9, '正坐', '害羞'],
  mizuki: [0, 7, '叠腿', '直球'],
  otter: [0, 5, '斜躺', '泪点低'],
  imp: [6, 8, '正坐', '胆大'],
  rhea: [3, 4, '斜躺', '爱笑'],
  harei: [7, 2, '靠枕', '害羞'],
  sumi: [5, 1, '正坐', '泪点低'],
  seki: [0, 9, '抱膝', '怕黑'],
  hazel: [9, 5, '靠枕', '害羞'],
  manqu: [2, 9, '靠枕', '爱笑'],
  azi: [4, 8, '叠腿', '直球'],
  kloa: [6, 4, '斜躺', '胆大'],
  viridis: [1, 7, '靠枕', '害羞'],
  xingsha: [6, 0, '叠腿', '胆大'],
  chu2u: [2, 7, '抱膝', '害羞'],
  yua: [7, 4, '正坐', '直球'],
  mitsuri: [5, 1, '靠枕', '泪点低'],
  liko: [9, 6, '斜躺', '爱笑'],
  izayoi: [8, 2, '叠腿', '胆大'],
  sumire: [0, 5, '抱膝', '泪点低'],
  joi: [9, 4, '正坐', '爱笑'],
  nightin: [1, 7, '斜躺', '直球'],
  michiya: [6, 0, '叠腿', '胆大'],
  nailv: [3, 9, '正坐', '害羞'],
  'sui-pony': [8, 3, '叠腿', '爱笑'],
  'sui-jirai': [7, 4, '靠枕', '直球'],
  'sui-blue': [5, 3, '斜躺', '泪点低'],
  'sui-cat': [9, 4, '抱膝', '怕黑'],
};
export const familiar = (r: Role, n: number) => tastes[r][0] === n || tastes[r][1] === n;
export const responses = {
  笑出声: ['等一下，煎饼怎么飞了！', '它还真敢翻面啊。', '再来一次，再来一次。'],
  捧腹: ['笑得我肚子痛……', '哈哈哈！它还在看他！', '不行了，让我缓一下……'],
  抹眼泪: ['它每天都来等吗……', '有点想家了。', '还好，终于等到了。'],
  鼻酸: ['你看，它尾巴在摇。', '……把纸巾给我一张。', '等到最后一班了啊。'],
  躲起来: ['过去了吗？', '你帮我看看门关了没。', '我只听声音好了。'],
  抱住: ['借我躲一下！', '先别松手……', '你……你也听到了吧？'],
  安慰: ['没事，我在。', '我挡着，你看吧。', '要不，换个台？'],
  捂脸: ['啊！现在就亲吗？', '我才没有偷看……', '伞都歪啦……'],
  心动: ['我也想亲你一下，可以吗？', '要不要也靠近一点？', '可以亲一下你的脸吗？'],
  靠近: ['好甜……', '下次下雨也一起走吧。', '手心怎么有点热。'],
  脸颊吻: ['好啦，继续看吧。', '那把伞，真漂亮。', '就一下哦。'],
  欢呼: ['漂亮！', '耶，过啦！', '配合得好！'],
  懊恼: ['差一点！', '糟了糟了。', '下一把我来。'],
  看穿: ['我就知道在门后。', '再来！我敢看！', '别怕，是道具。'],
  歪头: ['呜？', '唔……', '！'],
};
export type Reaction = keyof typeof responses;
// Keep the first half of a short from giving its resolution away.
const scenes: Partial<Record<Reaction, [string[], string[]]>> = {
  笑出声: [responses.笑出声, ['你点了七份？', '它要开店了吧！', '一份给我，别再翻了！']],
  捧腹: [['哈哈哈，锅呢？', '不行了，让我缓一下……', '它先把自己翻了！'], ['七份，够我们一桌了。', '笑得我肚子痛……', '今天谁也别进厨房了！']],
  抹眼泪: [['它每天都来等吗……', '有点想家了。', '那盏灯还亮着呢。'], ['还好，终于等到了。', '我要再看一遍最后这段。', '小白，快跑过去呀！']],
  鼻酸: [['末班船都走了……', '……把纸巾给我一张。', '今晚有人回来吗？'], ['你看，它尾巴在摇。', '我还以为等不到了。', '……把纸巾给我一张。']],
};
const personal: Partial<Record<Reaction, string[]>> = {
  笑出声: ['我就知道你会笑。', '还有这种事？', '不行，快倒回去！'],
  捧腹: ['哈哈哈，我得缓一下。', '别逗我了，肚子疼。', '刚刚那一下也太好笑了！'],
  抹眼泪: ['……等一下，借我张纸。', '糟了，眼泪停不下来。', '我就是有点感动嘛。'],
  鼻酸: ['嗯，我也有点想哭。', '你眼睛怎么也红了？', '还好今天有人陪我。'],
  躲起来: ['过去了吗？', '你先看，我等会儿。', '我只听声音好了。'],
  看穿: ['不用怕，有我在。', '还好啦。', '胆小鬼。'],
  捂脸: ['啊……别看我呀。', '我才没有偷看……', '有点不好意思呢。'],
  靠近: ['好甜……', '你看到了吗？', '手心怎么有点热。'],
  脸颊吻: ['好啦，继续看吧。', '比电影还甜。', '就一下哦。'],
};
export function quip(m: Reaction, seed: number, part: number, local = false) {
  const lines = (local ? personal[m] : scenes[m]?.[part]) || responses[m];
  return lines[(seed + part) % lines.length];
}
export function response(r: Role, cue: ScreenCue, near: Role | undefined, seed: number): Reaction | undefined {
  if (!cue) return;
  const style = tastes[r][3];
  if (mascot(r)) return '歪头';
  if (cue === 'laugh') return style === '爱笑' || r === 'sui' || seed % 3 === 1 ? '捧腹' : '笑出声';
  if (cue === 'cry') return style === '泪点低' || seed % 3 === 0 ? '抹眼泪' : '鼻酸';
  if (cue === 'scare') {
    if (style === '胆大' || r === 'cookie') return '看穿';
    return near && (style === '怕黑' || style === '直球' || seed % 3 === 0) ? '抱住' : '躲起来';
  }
  if (cue === 'kiss') {
    if (style === '直球' && near === 'cookie') return '心动';
    return r !== 'cookie' && (style === '害羞' || style === '怕黑' || seed % 3 === 1) ? '捂脸' : '靠近';
  }
  return cue === 'cheer' ? '欢呼' : '懊恼';
}
