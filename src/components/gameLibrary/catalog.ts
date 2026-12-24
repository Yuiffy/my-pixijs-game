import {
  AUTOCHESS_VERSION,
  AUTOCHESS_RELEASE_DATE,
} from '../autoChessGame/version';
import { CONTENT_VERSION as SPARRING_VERSION } from '../oneMoreGame/content';
import { QUESTIONS as BUTTON_QUESTIONS } from '../buttonGame/content';

export interface ProjectItem {
  title: string;
  href: string;
  description: string;
  image?: string;
  meta: string;
  externalStats?: boolean;
}

export interface GameItem extends ProjectItem {
  releaseDate: string;
  updateDate?: string;
}

// Date sources and update rules are documented in docs/demos-dates.md.
export const gameGroups: { id: string; title: string; games: GameItem[] }[] = [
  {
    id: 'action',
    title: '动作与探索',
    games: [
      {
        title: '猛攻我推 · 柳州五星街',
        href: '/game/oshi',
        description: '从楼顶滑到街巷，搜集物资、弹反追兵，赶在撤离点关闭前带着战利品回家。',
        image: '/games/oshi/cover.png',
        meta: '第三人称搜打撤 · 键鼠 · 试玩版',
        releaseDate: '2026-12-20',
      },
      {
        title: '岁己 · 旅居之魂',
        href: '/game/night-rain',
        description:
          '在雨灯旁休整，穿过旧城打开近路，用闪避与格挡挑战首领，和饼干岁一起找一顿热饭。',
        image: '/games/night-rain/preview.png',
        meta: '魂游 · 3D 动作探索 · 箱庭冒险',
        releaseDate: '2026-09-26',
        updateDate: '2026-09-26',
      },
      {
        title: '岁己大冒险 · 少了一块！',
        href: '/game/suirun',
        description: '在八章 32 关里钻饼干罐、找藏起来的饼干。自己闯关，也可以和朋友共用键盘。',
        image: '/games/suirun/cover.png',
        meta: '横版跳跃 · 触屏 / 键盘 · 同机双人',
        releaseDate: '2026-12-20',
      },
      {
        title: '肥岁健身 · 48减8',
        href: '/game/sui-fitness',
        description: '朝美食冲刺破围，在冲锋预警时截击打断。捡星星、练三站、混搭四种武器，从 48 kg 练到 40 kg。',
        image: '/games/sui-fitness/preview.svg',
        meta: '类土豆兄弟 · 美食肉鸽 · 三种天赋 · 四种攻击 / 触屏',
        releaseDate: '2026-10-03',
        updateDate: '2026-10-25',
      },
      {
        title: '晴海双打 · 岁己 × 栞栞 × 米汀',
        href: '/game/beach-volley',
        description: '迎着海风起跳扣杀，和岁己、栞栞、米汀在晴海沙滩打出漂亮的一球。',
        image: '/games/beach-volley/intro-v2.webp',
        meta: '沙滩排球 · 三位角色 · 方向击球 · 视频特写',
        releaseDate: '2026-10-02',
        updateDate: '2026-10-03',
      },
      {
        title: '风邮小镇',
        href: '/game/wayfinder',
        description: '八封信，从海港奔向两层商场与曲折洞窟。大鲤鱼咬断归途木桥，岔路与回环等你自己认路。',
        image: '/games/wayfinder/preview.png',
        meta: '3D 找路冒险 · 纸地图 · 地标与回信',
        releaseDate: '2026-10-13',
        updateDate: '2026-10-13',
      },
      {
        title: '岁岁过招',
        href: '/game/one-more',
        description: '接飞铃、截突进，在三庭收钟的道场中挑战三位对手。',
        image: '/games/one-more/dojo.webp',
        meta: `动作对战 · 扮演挑战者 · 三位首章 Boss · v${SPARRING_VERSION}`,
        releaseDate: '2026-09-06',
        updateDate: '2026-10-03',
      },
      {
        title: 'Knight：空洞搜打撤',
        href: '/knight',
        image: '/games/knight/cover.svg',
        description: '深入空洞搜集资源、应对遭遇，在局势失控前带着战利品撤离。',
        meta: '搜打撤 · 扮演探索者 · 搜索、交战、撤离',
        externalStats: true,
        releaseDate: '2026-07-18',
      },
      {
        title: '潮夜格斗 · 三人像素对战',
        href: '/game/tidal-duel',
        description: '小猫帽岁己、旅装栞栞、黑丝原皮弥月。地面与空中招式、辅助连招，原皮超杀命中触发专属动画。',
        image: '/games/tidal-duel/poster.webp',
        meta: '像素格斗 · 现代简易操作 · 单人 / 同机双人',
        releaseDate: '2026-10-03',
        updateDate: '2026-10-04',
      },
      {
        title: '岁己：零点之后',
        href: '/game/after-hours',
        description: '赴岁己的晚安之约，一起泡茶、拍照、约定明天。零点之后，留住真实的今晚，走出不肯结束的回放。',
        image: '/games/after-hours/preview.png',
        meta: '3D 互动短篇 · 晚安陪伴 / 解谜 / 心理恐怖',
        releaseDate: '2026-10-03',
        updateDate: '2026-10-04',
      },
      {
        title: '岁己 · 春日第一单',
        href: '/game/sui-spring',
        description: '跳起挑中面团，再借力跃上屋顶。搭餐车、穿雨棚、登上剧场吊台，走过四区十二单，最后坐到街坊留下的红椅子。',
        image: '/games/sui-spring/delivery-preview.png',
        meta: '2D 配送冒险 · 开发中 · 挑击借力 / 触屏',
        releaseDate: '2026-10-22',
        updateDate: '2026-10-25',
      },
      {
        title: '柳州GTA',
        href: '/game/liuzhou',
        description: '沿真实道路与地形探索柳州，步行逛老街、骑车取粉、驾车过桥，也能飞向五星街、柳州站和鹅山。',
        image: '/games/liuzhou/preview.png',
        meta: '3D 城市探索 · 步行 / 骑行 / 驾车 / 飞行 · 开发中',
        releaseDate: '2026-10-23',
        updateDate: '2026-10-24',
      },
      {
        title: '岁己 · 零日余烬 ECHO ZERO（demo）',
        href: '/game/echo-zero',
        description:
          '雨夜封锁区的 3D 动作冒险序章。用弹反、架势与忍杀穿过第七区，点亮信号塔，迎战「零号 · 回声」；栞栞在无线电另一头指路。',
        image: '/games/echo-zero/preview.webp',
        meta: '魂系动作 · 3D 末日都市 · 弹反 / 架势 / 忍杀 · 序章 Demo',
        releaseDate: '2026-11-13',
        updateDate: '2026-11-13',
      },
    ],
  },
  {
    id: 'virtual-streamer',
    title: '虚拟主播模拟',
    games: [
      {
        title: '岁己：马上就播',
        href: '/game/pre-stream',
        description:
          '跟着脚印跑遍公寓，用快步越过挡路的猫。趁接水去喂猫、试音，处理突发状况后赶到 OBS 开播。',
        image: '/games/pre-stream/preview-3d.webp',
        meta: '3D 开播竞速 · 扮演主播岁己 · 三晚计时摘星',
        releaseDate: '2026-09-12',
        updateDate: '2026-10-25',
      },
      {
        title: '嘘，TA还在播',
        href: '/game/hush-live',
        description: '递外卖、隔墙报点、偷一个吻，守住两个人的小秘密。',
        image: '/games/hush-live/preview.png',
        meta: '第一人称潜行 · 扮演主播的秘密恋人 · 五晚同居',
        releaseDate: '2026-09-22',
        updateDate: '2026-09-26',
      },
      {
        title: '饼干岁，听我说',
        href: '/game/streamer',
        description: '打出话题、挑选弹幕、救场转场，亲手控住三幕直播。',
        image: '/images/materials/岁己SUI小猫帽短发小揪揪半身金瞳.png',
        meta: '直播策略肉鸽 · 扮演主播岁己 · 七种结局',
        releaseDate: '2026-09-12',
        updateDate: '2026-09-12',
      },
      {
        title: '主播，别嚼了！',
        href: '/game/snack',
        description: '一边聊天一边偷偷吃零食，别让麦克风和观众发现。',
        image: '/games/mini/snack.png',
        meta: '实时操作 · 扮演偷吃的主播 · 五关挑战',
        releaseDate: '2026-09-11',
        updateDate: '2026-10-03',
      },
      {
        title: '不许手抖 · 黄金微针模拟室',
        href: '/game/golden-needle',
        description:
          '拿稳小方块探头，照顾岁己的变美愿望。清洁、敷麻、稳稳下针，别忘了冷敷，也可选栓剂止痛。',
        image: '/games/golden-needle/preview.png',
        meta: '手术操作模拟 · 三档难度 · 键鼠 / 触屏',
        releaseDate: '2026-10-02',
        updateDate: '2026-10-03',
      },
    ],
  },
  {
    id: 'strategy',
    title: '经营与策略',
    games: [
      {
        title: '维阿自走棋 · 裂隙阵线',
        href: '/game/autochess',
        description: '招募维阿棋手、搭配羁绊与站位，挑战敌阵或和朋友在线对局。',
        image: '/images/demos/rift-line-hero.png',
        meta: `策略自走棋 · 单人 / 在线多人 · v${AUTOCHESS_VERSION}`,
        releaseDate: '2026-01-10',
        updateDate: AUTOCHESS_RELEASE_DATE,
      },
      {
        title: '上船！应援事务所',
        href: '/game/hype-harbor',
        description:
          '四位主播三条船。应援出圈、押未达标人数，或抢名场面切片，和朋友比比眼光。',
        image: '/games/hype-harbor/preview.png',
        meta: '投资桌游 · 2–4 人 · AI / 本地多人',
        releaseDate: '2026-09-26',
        updateDate: '2026-10-03',
      },
      {
        title: 'RESET / 开蹬！',
        href: '/game/reset-rush',
        description:
          'tibo 又说要 reset 了。经营多账号、押注银行券，把额度变成下一款碉游。',
        image: '/games/reset-rush/preview.svg',
        meta: '开发者桌游 · 1 人 + 3 AI · 时间、精力与并行开发',
        releaseDate: '2026-09-26',
        updateDate: '2026-10-03',
      },
      {
        title: '平陆运河：造山移海',
        href: '/game/pinglu-canal',
        description:
          '逐格炸山、拓河、疏浚，再把土运去填沟造田。在真实高程与河网构成的 3456 格地图上跨分水岭、建三级船闸，只有最终采用的航线才得分。',
        image: '/games/pinglu-canal/preview.svg',
        meta: '地形工程 · 1–4 人 / AI · 自由施工',
        releaseDate: '2026-09-27',
        updateDate: '2026-10-03',
      },
      {
        title: '智能纪元',
        href: '/game/agi',
        description: '训练、蒸馏、发布大模型，与三家实验室竞速 AGI。',
        image: '/games/mini/agi.png',
        meta: '策略经营 · 扮演 AI 公司 · 发展大模型',
        releaseDate: '2026-09-11',
        updateDate: '2026-10-03',
      },
      {
        title: '晶圆周期',
        href: '/game/fab',
        description: '决定报价、库存和扩产时机，在六年产业周期中积累财富。',
        image: '/games/mini/fab.png',
        meta: '模拟经营 · 扮演内存颗粒厂商 · 把握行情',
        releaseDate: '2026-09-11',
        updateDate: '2026-10-03',
      },
    ],
  },
  {
    id: 'story',
    title: '故事与抉择',
    games: [
      {
        title: '添双筷子 · 又一年',
        href: '/game/extra-seat-echo',
        description: '刚逃出催婚的年夜饭，妈妈又发来一条相亲语音。红衣女鬼追进雨廊，跑到尽头却又回到了原点。',
        image: '/games/extra-seat-echo/cover.png',
        meta: '相亲噩梦 · 第一人称恐怖追逐 · 键鼠',
        releaseDate: '2026-12-20',
        updateDate: '2026-12-24',
      },
      {
        title: '添双筷子 · 广州来电',
        href: '/game/extra-seat',
        description: '深夜十一点四十七分，周宁刚下班，爸妈已经约好了看房。穿过棠下的出租屋和地铁站，你会在合同上签字吗？',
        image: '/games/extra-seat/cover.png',
        meta: '买房压力 · 广州故事 · 八章三结局',
        releaseDate: '2026-12-20',
      },
      {
        title: '虚境归途',
        href: '/game/rpg',
        description: '醒来成了一块饼干，结识伙伴，在山河间寻找通往现实的路。',
        image: '/images/autochess/portraits/biscuit_sui.png',
        meta: '角色扮演 · 扮演饼干 · 组队探索',
        releaseDate: '2026-09-12',
        updateDate: '2026-09-21',
      },
      {
        title: '年关牌局：这婚，你催吗？',
        href: '/game/family-pressure',
        description: '从一张微信名片开始，聊聊天、约顿饭。用 24 个季度经营工作和感情，决定要不要和对方一起生活。',
        image: '/images/marriage-pressure/reunion-dinner.jpg',
        meta: '相亲模拟 · 回合策略 · 单人或本地双人',
        releaseDate: '2026-09-20',
        updateDate: '2026-09-29',
      },
      {
        title: '武侠小说生成器',
        href: '/game/wuxia',
        description: '从一次选择开始，让随机事件和你的决定写成自己的江湖。',
        image: '/images/wiki/skill1.jpg',
        meta: '文字冒险 · 扮演江湖人物 · 自由抉择',
        releaseDate: '2025-11-29',
        updateDate: '2026-09-06',
      },
      {
        title: '余席',
        href: '/game/remaining-seat',
        description: '每次回到旧宅，饭桌上都多摆了一副碗筷。穿过三场家宴，在旧信和空碗里寻找线索。',
        image: '/games/remaining-seat/preview.png',
        meta: '旧宅解谜 · 心理恐怖原型 · 三幕双结局',
        releaseDate: '2026-10-26',
        updateDate: '2026-10-26',
      },
    ],
  },

  {
    id: 'questionnaire',
    title: '问卷与心理测试',
    games: [
      {
        title: '恋爱判断问卷集',
        href: '/game/uwaki-hantei',
        image: '/games/uwaki-hantei/cover.svg',
        description: '出轨边界、爱的分量、依存与爱情，还有理想恋人创建表。选择一份，和朋友聊聊彼此的答案。',
        meta: '中文互动问卷 · 进度保存 · 结果图分享',
        releaseDate: '2026-10-19',
        updateDate: '2026-11-15',
      },
      {
        title: '这个按钮，你按吗？',
        href: '/game/button',
        description: '面对心动的奖励与纠结的代价，为虚拟主播的平行人生做选择。',
        image: '/games/button/press.svg',
        meta: `偏好测试 · 互动问卷 · ${BUTTON_QUESTIONS.length} 道难题`,
        releaseDate: '2026-09-08',
        updateDate: '2026-09-16',
      },
    ],
  },
  {
    id: 'quick',
    title: '轻松挑战',
    games: [
      {
        title: '挖到你的推！异形挖宝',
        href: '/game/fanmine',
        description: '预判邻砖的下一种颜色，敲掉相连的同色砖，拼出藏在三种棋盘下的异形藏品。',
        image: '/games/fanmine/cover.png',
        meta: '变色解谜 · 三档棋盘 · 触屏 / 键盘',
        releaseDate: '2026-12-20',
      },
      {
        title: '挖到你的推！',
        href: '/game/bili-dig',
        description: '每天一张新地图。找出能连消的色块，挖出藏在砖墙里的角色，刷新自己的纪录。',
        image: '/games/bili-dig/cover.png',
        meta: '每日挑战 · 连色挖宝 · 本地收藏',
        releaseDate: '2026-12-20',
      },
      {
        title: '维阿发掘局',
        href: '/game/brick-excavation',
        description: '敲落连成一片的彩色砖块，找齐一盘中埋藏的维阿主播。',
        image: '/games/brick-excavation/sui-excavation.png',
        meta: '连色解谜 · 触屏预览 / 键盘 · 多件出土',
        releaseDate: '2026-09-26',
        updateDate: '2026-10-03',
      },
      {
        title: '维阿弹棋',
        href: '/game/flick-chess',
        description: '挑选棋子，拉开角度与力度，用连锁碰撞把对手弹出棋盘。',
        image: '/games/flick-chess/preview.png',
        meta: '3D 物理对战 · 扮演维阿角色 · 本地双人 / AI',
        releaseDate: '2026-09-26',
        updateDate: '2026-10-03',
      },
      {
        title: '小鸟一百层',
        href: '/game/jumpone',
        description: '踩着云间平台一路向上，用跳跃和冲刺刷新纪录，也能分享同一路线。',
        image: '/images/sui-bird-jump.png',
        meta: '垂直跳跃 · 键盘 / 触屏 · 同路线挑战',
        releaseDate: '2025-11-27',
        updateDate: '2026-10-03',
      },
    ],
  },
];
