import { touch } from './mobile-profile';
import { resource } from './resources';
import type { Game } from './game';
import { names } from './entity';

export function streetScene(g: Game) {
  if (g.dream) return 'dream';
  if (g.outing.role) return 'date';
  if (g.practice) return 'practice';
  return g.roaming ? 'roam' : 'raid';
}
export type Journey = 'title' | 'house' | ReturnType<typeof streetScene>;
type Sky = 'night' | 'dusk' | 'sun' | 'dream';

// One live task after a paint. Hidden tabs and replay drivers can pause rAF.
export function afterPaint() {
  return new Promise<void>((resolve) => {
    const fallback = window.setTimeout(resolve, 50);
    requestAnimationFrame(() => {
      clearTimeout(fallback);
      window.setTimeout(resolve);
    });
  });
}

// A little cut-paper water bus on the same river you see out the apartment
// window. The illustration uses the game's skyline, without an extra asset.
const crossing = `<div class="scape" aria-hidden="true">
  <img class="view" alt="">
  <div class="water"><img class="mirror" alt=""><div class="sheen"></div></div>
  <svg class="ferry" viewBox="0 0 330 86">
    <g class="wake" fill="none" stroke="#fff4ba" stroke-linecap="round">
      <path d="M4 63l216-3 88-5M44 66l268-3M159 70l132-2" opacity=".69" stroke-width="2"/>
      <path d="M34 58h34M21 69l52 1M71 73l108 2m25 4l52-3m-173 4l22 1" opacity=".28" stroke-width="3"/>
    </g>
    <g fill="#152339">
      <path d="M48 54l26-31 125 2 11 18 25 2-6 13-151 3-30-4Z"/>
      <path d="M75 26h-9l5-5 131 1 3 5zm40-6v-6l32-2 12 9z"/>
      <path d="M101 24V4m5 12H92m41 25v-34" stroke="#172d3e" stroke-width="2"/>
      <path d="M72 48h147l-1-16-13-7" stroke="#14283b" fill="none"/>
    </g>
    <path d="M32 44l139 3 65-2-7 12-176 5-12-4Z" fill="#152339"/>
    <path d="M35 47l72 2h108l-32 3-123-1z" fill="#7ac3be"/>
    <path d="M63 42l10-13h16v13zm31-12h11v12H94zm15 0h11v12h-11zm15 0h11v12h-11zm15 0h11v12h-11zm15 0h11v12h-11zm15 0h11v12h-11zm15 0h11l7 11h-18Z" fill="#ffe39f"/>
    <path d="M66 24l38-1 81 1" stroke="#ffad5c"/>
    <circle cx="101" cy="5" r="2.5" fill="#ff8656"/>
    <circle cx="53" cy="43" r="2" fill="#fff2b9"/>
  </svg>
</div>
<div class="where"><div></div><strong></strong></div>
<div class="cross"><span class="hint"></span>
  <span class="status" role="status" aria-live="polite">
    <span></span><span class="pulse" aria-hidden="true"><b></b><b></b><b></b></span>
  </span>
</div>`;
const files = { dusk: 'home-dusk.png', night: 'bank.png', sun: 'home-sun.png', dream: 'dream.jpg' };

export class Passage {
  private pane = document.createElement('div');
  private banner: HTMLElement;
  private cleanup?: number;
  private sky?: Sky;
  constructor() {
    const { pane } = this;
    pane.id = 'passage';
    pane.innerHTML = crossing;
    pane.hidden = true;
    this.banner = pane.querySelector<HTMLElement>('.status span')!;
    document.body.appendChild(pane);
  }

  stage(value: string) {
    this.banner.textContent = value;
  }

  open(mode: Journey, g: Game) {
    const { pane } = this;
    const show = (sky: Sky, title: string, place: string, hint: string, state: string) => {
      if (this.sky !== sky) {
        this.sky = sky;
        pane.dataset.sky = sky;
        const src = resource(files[sky]);
        for (const image of Array.from(pane.querySelectorAll('img'))) {
          image.src = src;
        }
      }
      pane.querySelector('.where strong')!.textContent = title;
      pane.querySelector('.where div')!.textContent = place;
      pane.querySelector('.hint')!.textContent = hint;
      this.stage(state);
      clearTimeout(this.cleanup);
      pane.classList.toggle('still', !g.save.cameraMotion);
      pane.classList.remove('leaving');
      pane.hidden = false;
    };
    if (mode === 'title') {
      show('night', '猛攻我推', '柳州 · 五星街', '从柳江边，走进这座城。', '铺开街景');
    } else if (mode === 'house') {
      const sky = g.save.homeSky;
      const residents = g.save.owned.some((r) => !g.save.hiddenResidents.includes(r));
      show(
        sky === 1 ? 'sun' : sky === 2 || sky === 3 ? 'night' : 'dusk',
        '回到出租屋',
        '柳江畔 · 1207',
        touch ? '点「管理」布置小屋，靠近住客或家具点「互动」。' : residents ? '走近住客，轻按 F 牵手，长按 F 抱起。' : '按 B 打开管理菜单，布置你的小屋。',
        '收拾房间',
      );
    } else if (mode === 'dream') {
      const race = g.dream?.music.race;
      show(
        'dream',
        '岁己的房间',
        race ? '梦境 · 八音盒竞速' : '梦境 · 五厘米历险',
        race ? '移动开始计时，按 T 重跑。' : '按 T 回到上一个存梦点。',
        '进入梦境',
      );
    } else if (mode === 'date' && g.outing.role) {
      show('dusk', '人民广场', `约会 · ${names[g.outing.role]}`, touch ? '点「慢走」散步，靠近她点「牵抱」牵手。' : '按 Caps Lock 慢走，靠近她按 F 牵手。', '赴约途中');
    } else if (mode === 'practice') {
      show('night', '街区陪练', '柳州 · 五星街', '按 T 重新开始练习。', '对手就位');
    } else {
      show(
        'night',
        '五星街',
        g.roaming ? '柳州 · 自由逛街' : '柳州 · 出击',
        touch ? (g.roaming ? '点右上角小地图，选择地标切换起点。' : '点「导航」寻找撤离点。进入光圈后点「互动」撤离。') : g.roaming ? '按 M 查看地图，选一处地标作新起点。' : '按 M 查看地图，按 N 导航到最近的撤离点。',
        g.roaming ? '走入街区' : '整装出发',
      );
    }
  }

  settle() {
    if (this.pane.classList.contains('leaving')) this.close();
  }

  close(fade = false) {
    const { pane } = this;
    clearTimeout(this.cleanup);
    if (!fade || pane.classList.contains('still') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pane.hidden = true;
      return;
    }
    pane.classList.add('leaving');
    this.cleanup = window.setTimeout(() => {
      pane.hidden = true;
    }, 190);
  }
}
