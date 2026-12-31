import type { Game } from './game';
import { spaceJumps } from './jump';
import type { Look } from './look';

type Finger = { button: HTMLElement; code: string; x: number; y: number };
const makeButton = (action: string, text: string) => `<button type="button" data-touch="${action}">${text}</button>`;
const driveKeys = ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ShiftLeft'];

// The gesture surface lives outside the menus. Dispatch the same input as
// the keyboard so that contextual actions, hold duration and remaps agree.
export class TouchControls {
  private root = document.createElement('div');
  private thumb = document.createElement('i');
  private fingers = new Map<number, Finger>();
  private page = '';
  private extra = false;
  private mirrorButton?: HTMLElement;

  constructor(
    private g: Game,
    private look: Look,
    private canvas: HTMLCanvasElement,
    private cancelGesture: (code: string) => void,
  ) {
    document.body.classList.add('touchOshi');
    canvas.style.touchAction = 'none';
    const { root } = this;
    root.id = 'touchPad';
    root.hidden = true;
    document.body.appendChild(root);
    const surfaces: HTMLElement[] = [canvas, root];
    for (const surface of surfaces) {
      surface.addEventListener('pointerdown', this.start);
      surface.addEventListener('pointermove', this.move);
      surface.addEventListener('pointerup', this.end);
      surface.addEventListener('pointercancel', this.end);
      surface.addEventListener('lostpointercapture', this.end);
    }
    window.addEventListener('resize', () => this.clear());
  }

  private layout(page: string) {
    if (page === 'deck') {
      this.root.innerHTML = `<div class="padTop padFerry">${makeButton('Escape', '暂停')}${makeButton('KeyE', '上岸')}</div>`;
      this.page = page;
      return;
    }
    const house = page === 'house';
    const date = page === 'date';
    const roam = page === 'roam';
    const fight = !house && !date && !roam;
    const raid = page === 'raid';
    const map = raid || roam || page === 'dream';
    const top =
      makeButton('Escape', house ? '管理' : '暂停') +
      (raid || roam ? makeButton('KeyN', roam ? '清除' : '导航') : '') +
      (raid ? makeButton('Tab', '背包') : '') +
      (house || date ? makeButton('CapsLock', '慢走') : '');
    const items = fight
      ? [
          ['KeyF', '格挡'],
          ['KeyC', '战技'],
          ['KeyQ', '锁定'],
          ['Digit1', '武器一'],
          ['Digit2', '武器二'],
          ...(raid
            ? [
                ['KeyH', '搭乘'],
                ['KeyV', '集章'],
                ['KeyG', '支援'],
                ['KeyY', '放下'],
                ['KeyT', '换人'],
                ['KeyB', '换俘'],
                ['KeyX', '放走'],
              ]
            : [['KeyT', '重试']]),
        ]
      : house
        ? [
            ['KeyR', '切磋'],
            ['KeyU', '布置'],
            ['KeyT', '换位'],
          ]
        : [];
    const main = fight
      ? makeButton('light', '攻击') + makeButton('heavy', '重击') + makeButton('KeyR', '治疗')
      : roam
        ? makeButton('KeyH', '搭乘')
        : makeButton('KeyF', '牵抱') + (date ? makeButton('KeyR', '相伴') : makeButton('throw', '抛出'));
    this.root.innerHTML =
      `<div data-touch="move" aria-label="移动，推到底奔跑"><i></i></div>` +
      `<div class="padTop">${top}</div>${
        map ? makeButton('KeyM', '地图') : ''
      }<div class="padHands">${main}${makeButton('KeyE', '互动')}${makeButton('KeyJ', '跳')}${makeButton('dodge', '闪避')}</div>${
        items.length
          ? `${makeButton('more', '•••')}<div class="padExtra">${items.map(([code, text]) => makeButton(code, text)).join('')}</div>`
          : ''
      }`;
    this.mirrorButton = undefined;
    if (house) {
      const topBar = this.root.querySelector('.padTop')!;
      topBar.insertAdjacentHTML('beforeend', makeButton('KeyV', '换装'));
      this.mirrorButton = topBar.lastElementChild as HTMLElement;
      this.mirrorButton.hidden = true;
    }
    this.thumb = this.root.querySelector('i')!;
    this.page = page;
  }

  mirror(near: boolean) {
    if (this.mirrorButton && this.mirrorButton.hidden === near) this.mirrorButton.hidden = !near;
  }
  sync(active: boolean) {
    const { g, root } = this;
    const page =
      !active || document.hidden || g.photo
        ? ''
        : g.mode === 'house'
          ? 'house'
          : g.outing.role
            ? 'date'
            : g.roaming
              ? (g.deckVisit ? 'deck' : 'roam')
              : g.practice
                ? 'practice'
                : g.dream
                  ? 'dream'
                  : 'raid';
    if (!page) {
      if (!root.hidden) this.clear();
      return;
    }
    if (this.page !== page) {
      this.clear();
      this.layout(page);
    }
    if (root.hidden) root.hidden = false;
  }

  private send(code: string, pressed: boolean) {
    if (code === 'throw') {
      window.dispatchEvent(new MouseEvent(pressed ? 'mousedown' : 'mouseup', { button: 0 }));
      return;
    }
    window.dispatchEvent(new KeyboardEvent(pressed ? 'keydown' : 'keyup', { code, cancelable: true }));
  }

  private start = (event: PointerEvent) => {
    if (this.root.hidden || event.pointerType === 'mouse') return;
    const el = event.target as HTMLElement;
    const button = el.closest<HTMLElement>('[data-touch]') || this.canvas;
    const action = button.dataset.touch || 'look';
    // In the apartment J can also send a passenger to a seat. Use the
    // actual jump binding so a tap on 跳 never puts someone down.
    let code = action;
    if (action === 'KeyJ') code = spaceJumps(this.g) ? 'Space' : 'KeyZ';
    if (action === 'dodge') code = spaceJumps(this.g) ? 'KeyZ' : 'Space';
    event.preventDefault();
    if (code === 'more') {
      this.extra = !this.extra;
      this.root.classList.toggle('expanded', this.extra);
      return;
    }
    for (const finger of this.fingers.values()) if (finger.code === code) return;
    const x = event.clientX;
    const y = event.clientY;
    const finger = { button, code, x, y };
    this.fingers.set(event.pointerId, finger);
    button.setPointerCapture(event.pointerId);
    if (code === 'look') return;
    button.classList.add('down');
    if (code === 'move') {
      const box = button.getBoundingClientRect();
      finger.x = box.left + box.width * 0.5;
      finger.y = box.top + box.height * 0.5;
      this.steer(x - finger.x, y - finger.y, box.width * 0.36);
    } else {
      this.send(code, true);
    }
  };

  private move = (event: PointerEvent) => {
    const finger = this.fingers.get(event.pointerId);
    if (!finger) return;
    const dx = event.clientX - finger.x;
    const dy = event.clientY - finger.y;
    // Captured pointers keep targeting their original control even outside it.
    // A stick or camera drag, unlike a button hold, has no outer boundary.
    if (this.outside(finger, event)) this.finish(event.pointerId, true);
    else if (finger.code === 'move') this.steer(dx, dy, finger.button.clientWidth * 0.36);
    else if (finger.code === 'look') {
      const gain = Math.min(4.4, 2100 / window.innerWidth);
      this.look.turn(dx * gain, dy * gain);
      finger.x = event.clientX;
      finger.y = event.clientY;
    }
  };

  private steer(dx: number, dy: number, radius: number) {
    const len = Math.hypot(dx, dy);
    const factor = len > radius ? radius / len : 1;
    this.thumb.style.transform = `translate(${dx * factor}px,${dy * factor}px)`;
    const moving = len > radius * 0.18;
    this.g.stick = moving ? Math.atan2(dx, -dy) : null;
    // Vehicles, zip lines and a few interactions also read the directional keys.
    const axes = [-dy, dy, -dx, dx, len > radius * 0.88 ? len : 0];
    for (let i = 0; i < driveKeys.length; i++) {
      if (moving && axes[i] > len * 0.36) this.g.keys.add(driveKeys[i]);
      else this.g.keys.delete(driveKeys[i]);
    }
  }

  private outside({ button, code }: Finger, e: PointerEvent) {
    if (code === 'move' || code === 'look') return false;
    const r = button.getBoundingClientRect();
    const pad = 8; // Allow slight finger drift at the edge of a small button.
    return e.clientX < r.left - pad || e.clientX > r.right + pad || e.clientY < r.top - pad || e.clientY > r.bottom + pad;
  }

  private end = (event: PointerEvent) => {
    const finger = this.fingers.get(event.pointerId);
    if (finger) this.finish(event.pointerId, event.type !== 'pointerup' || this.outside(finger, event));
  };

  private finish(id: number, cancelled: boolean) {
    const { code, button } = this.fingers.get(id)!;
    this.fingers.delete(id);
    button.classList.remove('down');
    if (code === 'move') this.steer(0, 0, 1);
    else if (code !== 'look') {
      if (cancelled) {
        // A normal key-up can commit an interaction or throw a passenger.
        this.g.keys.delete(code);
        this.cancelGesture(code);
      } else this.send(code, false);
    }
  }

  clear() {
    for (const id of this.fingers.keys()) this.finish(id, true);
    this.extra = false;
    this.root.classList.remove('expanded');
    this.root.hidden = true;
  }
}

// Called only for changed HUD strings, after the display cache check.
export function touchLabel(id: string, text: string) {
  switch (id) {
    case 'result':
      return text.replace(/按 B /g, '点「管理」').replace('点击全选 · Ctrl+C 复制', '长按路线码复制');
    case 'prompt':
      return text.replace('<kbd>F</kbd>', '「牵抱」')
        .replace('<kbd>E</kbd>\u3000登船夜游', '点「互动」登船夜游')
        .replace('<kbd>E</kbd>\u3000呼叫水上巴士靠岸', '点「互动」呼叫水上巴士靠岸');
    case 'riding':
      return text
        .replace(/F (松手|抱起|放下|下来|牵手)/g, '「牵抱」$1')
        .replace('R 让她抱你', '「相伴」让她抱你')
        .replace('右键 · 下落重击', '重击 · 下砸')
        .replace('Shift 冲刺', '推满冲刺')
        .replace('空格离索', '点跳离索')
        .replace(/H\s+(骑|下车|搭滑索)/, '搭乘 · $1');
    case 'homeTip':
      return text
        .replace('<kbd>V</kbd> 换装', '「换装」')
        .replace('轻按 F 牵手，长按抱起', '点「牵抱」牵手，长按抱起')
        .replace(/<kbd>E<\/kbd>/g, '「互动」')
        .replace(/<kbd>F<\/kbd>/g, '「牵抱」')
        .replace('<kbd>T</kbd>', '「换位」')
        .replace('<kbd>左键</kbd> ', '')
        .replace(/松开左键(抛出)?/, '松开「抛出」')
        .replace('按住 Shift 仍可快跑', '摇杆推满可快跑')
        .replace('或直接按 B 管理', '或点「管理」');
    case 'downChoice':
      return text.replace('<kbd>E</kbd>', '互动').replace(/<kbd>[TBX]<\/kbd>/g, '•••');
    case 'gear':
      return text.replace(/\[[12]\] /, '备 ').replace(' · Y 放下', '');
    case 'center':
    case 'notice':
    case 'mission':
      return text
        .replace('W 加速 · A / D 或鼠标转向 · S 刹车，按住倒车 · Shift 冲刺 · H 下车', '摇杆向前加速，向后刹车或倒车 · 点「搭乘」下车')
        .replace('N 就近撤离  /  M 加急交货', '点导航就近撤离，点地图加急交货')
        .replace('Esc 结束约会回家', '点「暂停」结束约会')
        .replace('M 选地标', '点地图选地标')
        .replace('M 清除可结束', '地图里点「清除」')
        .replace(/(?:按 )?M (?=查看|重新|找附近)/, '点地图')
        .replace('搜取物资，击倒干员后按 E 俘获 · M 查看撤离点', '靠近物资或倒地干员，点「互动」拾取')
        .replace('到绿圈按 E 撤离\u3000[N] 取消导航', '到绿圈点「互动」撤离')
        .replace('M 选择地标\u3000·\u3000P 隐藏界面', '点地图选地标')
        .replace('N 导航撤离', '点「导航」找出口')
        .replace('N 改为就近撤离', '点「导航」就近撤离')
        .replace(/\s*\[M\]/g, '')
        .replace(/按 E ?/g, '点「互动」')
        .replace('E 呼叫', '点「互动」')
        .replace('按 B 换俘', '点「•••」换俘')
        .replace('Y 放下', '点「•••」放下');
    default:
      return text;
  }
}
