import { ConsolePlay } from './screen-games';

export const programs = [
  { title: '柳江夜航', subtitle: '坐上晚班水上巴士', kind: 'travel', duration: 24, accent: '#19b6ae', image: 'boat.jpg' },
  { title: '五星商圈', subtitle: '沿中庭步梯逛二楼', kind: 'travel', duration: 24, accent: '#ed9348', image: 'mall.jpg' },
  { title: '玩具世界', subtitle: '在书桌上冒险', kind: 'travel', duration: 24, accent: '#bf76ed', image: 'dream.jpg' },
  { title: '街巷寻味', subtitle: '带宝螺蛳粉的夜宵时刻', kind: 'food', duration: 24, accent: '#f16352', image: 'shops.jpg' },
  { title: '大厨翻车记', subtitle: '厨师长和他那张不听话的煎饼', kind: 'comedy', duration: 24, accent: '#ffae47' },
  { title: '回家的灯', subtitle: '一只小狗在码头等最后一班船', kind: 'drama', duration: 32, accent: '#6fc6ed' },
  { title: '空房来电', subtitle: '停电后，隔壁的电话又响了', kind: 'horror', duration: 28, accent: '#b793ef' },
  { title: '雨停之前', subtitle: '初吻藏在一把红伞下面', kind: 'romance', duration: 28, accent: '#ff92b0' },
  { title: '柳江竞渡', subtitle: '划船绕浮标，抢加速，争第一', kind: 'game', duration: 45, accent: '#47e0ed' },
  { title: '蹦蹦糖屋', subtitle: '跳上蛋糕接糖果，合力装满礼盒', kind: 'game', duration: 50, accent: '#f9b588' },
] as const;

export type ScreenCue = '' | 'laugh' | 'cry' | 'scare' | 'kiss' | 'cheer' | 'oops';
export type ScreenKind = (typeof programs)[number]['kind'] | 'local';

const reactions = ['laugh', 'cry', 'scare', 'kiss'] as const;
export const reactionsGuide = '1 好笑\u30002 感动\u30003 惊吓\u30004 心动';
type Moment = { at: number; cue: typeof reactions[number] };

const beats: Partial<Record<ScreenKind, [number, number, ScreenCue][]>> = {
  comedy: [
    [6.6, 10.3, 'laugh'],
    [16.6, 21.1, 'laugh'],
  ],
  drama: [
    [8.4, 12.4, 'cry'],
    [22, 26.7, 'cry'],
  ],
  horror: [
    [7.2, 11.3, 'scare'],
    [19.3, 24.15, 'scare'],
  ],
  romance: [
    [9.2, 13.5, 'kiss'],
    [20.1, 25, 'kiss'],
  ],
};

export function cue(kind: ScreenKind, t: number): ScreenCue {
  return beats[kind]?.find(([a, b]) => t >= a && t < b)?.[2] || '';
}

export class Screen {
  channel = 0;
  time = 0;
  pause = false;
  episode = 0;
  audience: readonly string[] = [];
  // The TV texture is also the picture-in-picture feed on reaction cuts.
  surface?: HTMLCanvasElement;
  console = new ConsolePlay();
  seekBar = 0;
  private onTune: (i: number) => void;
  private seekKey = 0;
  private countdown = 0;
  private started = false;
  constructor(onTune: (i: number) => void) {
    this.onTune = onTune;
  }
  get kind(): ScreenKind {
    return programs[this.channel]?.kind || 'local';
  }
  get title() {
    return programs[this.channel]?.title || '本地电影';
  }
  get event(): ScreenCue {
    if (this.kind === 'local') {
      const v = this.video;
      if (!v || v.error || v.ended || v.paused || this.pause || this.waiting) return '';
      return this.moments[this.momentIndex]?.cue || '';
    }
    return this.game ? this.console.event : cue(this.kind, this.time);
  }
  get game() {
    return this.kind === 'game';
  }
  get waiting() {
    return this.countdown > 0;
  }
  get secondsLeft() {
    return Math.ceil(this.countdown);
  }
  get hasLocal() {
    return !!this.video;
  }
  get video() {
    return videos.get(this)?.element;
  }
  // Only manual marks are replayed. Never read the file's name or analyse
  // the soundtrack or picture, and discard the marks with the object URL.
  get moments(): readonly Moment[] {
    return videos.get(this)?.marks || [];
  }
  clearMoments() {
    const item = videos.get(this);
    if (item) item.marks = [];
  }
  // Marks stay ordered even when annotating a film out of sequence.
  private indexAt(time: number) {
    const list = this.moments;
    let lo = 0;
    let hi = list.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (list[mid].at <= time) lo = mid + 1;
      else hi = mid;
    }
    return lo && time < list[lo - 1].at + 3.85 ? lo - 1 : -1;
  }
  get momentIndex() { return this.indexAt(this.time); }
  private mark(index: number) {
    const item = videos.get(this);
    if (!item || this.waiting) return;
    const v = item.element;
    if (v.error || v.seeking || v.readyState < 2 || v.ended) return;
    const at = v.currentTime;
    if (!index) {
      const now = this.indexAt(at);
      if (now >= 0) item.marks.splice(now, 1);
      return;
    }
    if (this.pause || v.paused) return;
    item.marks = item.marks.filter(m => Math.abs(m.at - at) >= 3.85);
    item.marks.push({ at, cue: reactions[index - 1] });
    item.marks.sort((a, b) => a.at - b.at);
  }
  get duration() {
    return programs[this.channel]?.duration || this.video?.duration || 0;
  }
  restart() {
    this.time = 0;
    this.countdown = 0;
    this.started = false;
    this.pause = false;
    this.seekKey = 0;
    this.seekBar = 0;
    if (this.game) this.console.start(this.channel - 8);
    if (this.kind === 'local' && this.video && this.video.readyState >= 1) this.video.currentTime = 0;
  }
  tune(index: number) {
    if (!Number.isInteger(index) || index < 0 || index >= programs.length + +this.hasLocal) return;
    const resume = index === programs.length && this.channel !== index && this.video?.currentTime && !this.video.ended;
    this.suspend();
    this.console.release();
    this.channel = index;
    this.onTune(index);
    this.episode = 0;
    if (resume) {
      this.time = this.video!.currentTime;
      this.countdown = 0;
      this.started = true;
      this.pause = false;
      this.seekKey = 0;
      this.seekBar = 1.8;
    } else this.restart();
  }
  suspend() {
    const item = videos.get(this);
    if (item && (item.pending || !item.element.paused)) {
      item.token++;
      item.pending = false;
      item.element.pause();
    }
  }
  clearFile() {
    const old = videos.get(this);
    if (!old) return;
    this.suspend();
    old.element.removeAttribute('src');
    old.element.load();
    URL.revokeObjectURL(old.url);
    videos.delete(this);
    if (this.kind === 'local') this.tune(0);
  }
  local(file: File) {
    this.clearFile();
    const element = document.createElement('video');
    const url = URL.createObjectURL(file);
    videos.set(this, { element, url, token: 0, pending: false, marks: [] });
    element.playsInline = true;
    element.preload = 'auto';
    element.disablePictureInPicture = true;
    element.disableRemotePlayback = true;
    element.src = url;
    this.tune(programs.length);
  }
  keydown(key: string) {
    if (this.game && key === 'KeyI') {
      this.console.join2();
      return true;
    }
    if (this.kind === 'local' && /^(?:Digit|Numpad)[0-4]$/.test(key)) {
      this.mark(Number(key.slice(-1)));
      return true;
    }
    if (this.kind === 'local' && (key === 'ArrowLeft' || key === 'ArrowRight')) {
      if (!this.waiting) this.seek(key === 'ArrowRight' ? 1 : -1);
      return true;
    }
    return false;
  }
  hit() {
    if (this.waiting) {
      this.countdown = 0;
      this.started = true;
      return;
    }
    if (this.game) this.console.hit();
    else if (this.kind === 'local') {
      if (this.video?.ended) {
        this.restart();
        return;
      }
      this.pause = !this.pause;
      if (this.pause) this.suspend();
    } else this.tune((this.channel + 1) % 8);
  }
  hint() {
    if (this.waiting) return `等大家到齐 · 空格直接开${this.game ? '局' : '映'}`;
    if (this.game) return this.console.hint();
    if (this.kind === 'local') {
      if (this.video?.error) return '无法播放，请试试 MP4 或 WebM';
      if (this.event) return '已标记这一幕 · 0 撤销 · 空格暂停';
      const act = this.video?.ended ? '重播' : this.pause ? '继续' : '暂停';
      return `本地电影 · ← → 前后 10 秒 · 空格${act}${!this.pause && !this.video?.ended ? ' · 1–4 标记' : ''}`;
    }
    return `正在收看 · ${this.title} · 空格换台`;
  }
  private seek(seek: number) {
    const v = this.video;
    if (v && v.readyState >= 1 && Number.isFinite(v.duration)) {
      v.currentTime = Math.max(0, Math.min(v.duration, v.currentTime + seek * 10));
      this.seekBar = 1.8;
      this.time = v.currentTime;
    }
    this.seekKey = seek;
  }
  private watch(keys: Set<string>, volume: number) {
    const item = videos.get(this);
    if (!item) return;
    const v = item.element;
    const seek = +keys.has('ArrowRight') - +keys.has('ArrowLeft');
    if (seek && this.seekKey !== seek) this.seek(seek);
    this.seekKey = seek;
    this.time = v.currentTime;
    v.volume = Math.min(1, Math.max(0, volume));
    if (this.pause || v.error || v.ended || document.hidden) {
      this.suspend();
      return;
    }
    if (v.paused && !item.pending) {
      item.pending = true;
      const { token } = item;
      v.play().then(
        () => {
          if (token === item.token) item.pending = false;
        },
        () => {
          if (token === item.token) {
            item.pending = false;
            this.pause = true;
          }
        },
      );
    }
  }
  tick(dt: number, keys: Set<string>, roles: readonly string[], volume = 0, waiting = false) {
    this.audience = roles;
    const local = this.kind === 'local';
    if (local && !roles.includes('cookie')) {
      this.countdown = 0;
      this.suspend();
      return;
    }
    if (!local && (!roles.length || this.pause)) {
      if (this.game && !roles.length) this.console.release();
      if (!roles.length) this.countdown = 0;
      return;
    }
    // Only hold a newly chosen movie/game for an invited guest. Walk-ins
    // never interrupt the show, and the host can skip the wait at any time.
    if (!this.started && waiting && roles[0] === 'cookie' && this.channel >= 4 && !(local && this.video?.error)) {
      this.countdown = Math.max(0, (this.countdown || 28) - dt);
      if (this.game) {
        const { pads } = this.console;
        pads.update(keys.has('ArrowLeft') || keys.has('ArrowRight'), this.console.second);
        if (pads.tap.some(Boolean)) this.countdown = 0;
      }
      if (this.waiting) return;
    }
    this.countdown = 0;
    this.started = true;
    if (local) {
      this.seekBar = Math.max(0, this.seekBar - dt);
      this.watch(keys, volume);
      return;
    }
    this.time += dt;
    if (this.game) {
      this.console.tick(dt, keys, roles);
      this.time = this.console.time;
    } else if (this.time >= this.duration) {
      this.episode++;
      this.time %= this.duration;
    }
  }
  toJSON() {
    const { channel, title, kind, game, time, duration, episode, pause, event, audience, waiting, secondsLeft } = this;
    return {
      channel,
      title,
      kind,
      game,
      time,
      duration,
      episode,
      pause,
      event,
      audience,
      waiting,
      secondsLeft,
      console: this.game ? this.console : undefined,
    };
  }
}

// A file is bound only to this living room. Do not put its path, Blob URL,
// bytes or media element in a save, a replay or the text-mode state.
const videos = new WeakMap<Screen, { element: HTMLVideoElement; url: string; token: number; pending: boolean; marks: Moment[] }>();
