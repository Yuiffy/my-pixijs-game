import { LiverInfo } from './types';

/**
 * 岁己SUI 主播配置
 * 从 src/components/Home/SuiData.ts 迁移
 */
export const sui = {
  id: 'sui',
  name: '岁己SUI应援站',
  shortName: '岁己',
  englishName: 'SUI',
  group: 'VirtuaReal 第十七期生',
  race: '银喉长尾山雀 (Tit)',
  birthday: '2月5日',
  tags: ['白发红瞳', '虎牙', '吃辣大户', '地雷系(外表)', 'Needy'],
  description: '原本是一只想要早起叫醒人类的小鸟，结果因为自己也起不来，索性变成了人类。性格坚定可爱，非常喜欢吃辣，三餐无辣不欢。',
  colorMain: '#87EAFF',
  colorSub: '#DA5D77',
  dataPath: '/data/streams/sui/',
  bilibiliUid: '25788785',
  bilibiliSpace: 'https://space.bilibili.com/1954091502',
  bilibiliReplayUrl: 'https://space.bilibili.com/1954091502/lists/2609053?type=series',
  artworkMaterials: {
    cat: [
      { src: '/images/materials/岁己SUI小猫帽带饼干岁紫色外套双马尾.png', title: '小猫帽 · 紫色外套', tag: '小猫帽' },
      { src: '/images/materials/岁己SUI小猫帽口罩双马尾.png', title: '小猫帽 · 口罩版', tag: '小猫帽' },
      { src: '/images/materials/岁己SUI小猫帽戴兜帽wink红瞳.PNG', title: '小猫帽 · 兜帽Wink', tag: '小猫帽' },
      { src: '/images/materials/岁己SUI小猫帽无外套长发金瞳.PNG', title: '小猫帽 · 长发金瞳', tag: '小猫帽' },
      { src: '/images/materials/岁己SUI小猫帽短发小揪揪半身金瞳.png', title: '小猫帽 · 短发揪揪', tag: '小猫帽' },
      { src: '/images/materials/QQ20260107-003512.png', title: '小猫帽 · 长刘海脸红', tag: '小猫帽' },
      { src: '/images/materials/E539D5277479AFECA6B3BFC4B4DF8A04.png', title: '小猫帽 · 嘟嘴', tag: '小花帽' },
      { src: '/images/materials/2559FDC8F1D104AC45A84135CCECB271.png', title: '小猫帽 · 侧头', tag: '嘉嘉猫' },
    ],
    red: [
      { src: '/images/materials/red/1d5ad005aff0b4b648a0f1ef6b8d0cd71954091502.png', title: '形态 · 小红帽', tag: '小红帽' },
    ],
    blue: [
      { src: '/images/materials/blue/岁己_20231216形象_双马尾有外套.webp', title: '形态 · 小蓝帽 (双马尾)', tag: '小蓝帽' },
      { src: '/images/materials/blue/5a2bcc519c33a2213134bdc196799d041954091502.png', title: '形态 · 小蓝帽 (半身坏笑)', tag: '小蓝帽' },
      { src: '/images/materials/blue/岁己_20231216形象_短发无外套.webp', title: '形态 · 小蓝帽 (短发)', tag: '小蓝帽' },
      { src: '/images/materials/blue/3D99C2AFBB1297E4CD4288B3AFBB9480.png', title: '小蓝帽 · 长发外套', tag: '小蓝帽' },
      { src: '/images/materials/blue/A969DEDEE004774B75EF9FE63DAF8124.png', title: '小蓝帽 · 中发外套', tag: '小蓝帽' },
      { src: '/images/materials/blue/E51204E471C62756EACBD35F19E19402.png', title: '小蓝帽 · 短发外套', tag: '小蓝帽' },
    ],
    flower: [
      { src: '/images/materials/flower/cee3461dc483b51ac9befd4663c1235e1954091502.png', title: '形态 · 小花帽 (病娇)', tag: '小花帽' },
      { src: '/images/materials/flower/622764c8178eb3f6411da20a917cc0321954091502.png', title: '形态 · 小花帽 (短发无外套全身)', tag: '小花帽' },
      { src: '/images/materials/flower/21d72930b566f878ff8cdbff9b468ca11954091502.png', title: '形态 · 小花帽 (双马尾闭眼)', tag: '小花帽' },
      { src: '/images/materials/flower/6c6e83dad538cf0ba8434a417f6f343b1954091502.png', title: '形态 · 小花帽 (长发闭眼)', tag: '小花帽' },
      { src: '/images/materials/flower/73913dc4ed291e630f765bd14bcd15cc1954091502.png', title: '形态 · 小花帽 (长发全身)', tag: '小花帽' },
      { src: '/images/materials/flower/E65C4A902F81C85985120E2AA45B0E16.png', title: '小花帽 · 画师素材', tag: '小花帽' },
      { src: '/images/materials/flower/553C9D66B3FDAE3D98841AE5A007D81D.png', title: '小花帽 · 大图裁剪', tag: '小花帽' },
    ],
    jk: [
      { src: '/images/materials/jk/38d804a32ec2ebc23c2efe03f1e7940b1954091502.png', title: 'JK岁 · 小粉帽外套玩手机', tag: 'JK岁' },
      { src: '/images/materials/jk/a215c9ad09ee4a8d05bdb732058d3c311954091502.png', title: 'JK岁 · 单马尾无外套', tag: 'JK岁' },
      { src: '/images/materials/jk/af00f5f3dfbe9924b94726b9b66fc8671954091502.png', title: 'JK岁 · 小揪揪外套', tag: 'JK岁' },
      { src: '/images/materials/jk/c5c7505de1695483ab846f9ae484b4c51954091502.png', title: 'JK岁 · 单马尾外套半身', tag: 'JK岁' },
      { src: '/images/materials/jk/83cc580f28feabc6c5ebc6faacd0200f1954091502.png', title: 'JK岁 · 全框眼镜半身', tag: 'JK岁' },
      { src: '/images/materials/jk/4e937b5d00f6ca942b594bb697f1eaf21954091502.png', title: 'JK岁 · 小粉帽无外套半身', tag: 'JK岁' },
    ],
    jirai: [
      { src: '/images/materials/jirai/23159e4f8895787a3a61f26c650a4c901954091502.png', title: '地雷岁 · 双马尾黑外套', tag: '地雷岁' },
      { src: '/images/materials/jirai/c9f6c1f77a4ba2091f3853d1a275edc31954091502.png', title: '地雷岁 · 长发双啾啾', tag: '地雷岁' },
      { src: '/images/materials/jirai/b9844284f0c598b7f9dba3232eca2b441954091502.png', title: '地雷岁 · 双马尾捂嘴半身', tag: '地雷岁' },
      { src: '/images/materials/jirai/54903739f46ec6f03c1761584456f4991954091502.png', title: '地雷岁 · 长发猫嘴半身', tag: '地雷岁' },
    ],
    extra: [
      { src: '/images/materials/biscuit/饼干岁2.png', title: '饼干岁 · 跳起', tag: '饼干岁' },
      { src: '/images/materials/biscuit/饼干岁3.jpeg', title: '饼干岁 · 肩上', tag: '饼干岁' },
      { src: '/images/materials/biscuit/饼干岁4.jpeg', title: '饼干岁 · 躺着大拇指', tag: '饼干岁' },
      { src: '/images/materials/biscuit/饼干岁5.jpeg', title: '饼干岁 · 购物车哭哭', tag: '饼干岁' },
      { src: '/images/materials/jiajia/嘉嘉立绘张嘴伸手闭眼.png', title: '嘉嘉 · 张嘴伸手闭眼', tag: '嘉嘉猫' },
      { src: '/images/materials/jiajia/jiajia-paws-up.jpg', title: '嘉嘉 · 双爪举起', tag: '嘉嘉猫' },
    ],
    bird: [
      { src: '/images/materials/bird/岁己_小鸟跳静态图.png', title: '本体 · 小鸟跳', tag: '小鸟' },
      { src: '/images/materials/bird/指人笑.png', title: '表情 · 指人笑', tag: '表情包' },
    ]
  },
} satisfies LiverInfo;
