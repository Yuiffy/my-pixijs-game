import { anchor, cutters, parasol } from './loadout';
import { pitches, barAt } from './octave';
import { Game, Event, Actor } from './game';
import { range, angle, delta, clamp, random, visible } from './world';

// Street effects are synthesized locally. Phone speech uses separate bundled clips. No background timers, remote samples or speech APIs.
export class StreetAudio {
  ctx?: AudioContext;
  bus?: GainNode;
  rain?: GainNode;
  noise?: AudioBuffer;
  beat = 0;
  next = 0;
  nextRide = 0;
  walking = new Map<Actor, number>();
  clock = -1;
  lastGame?: Actor;
  enabled = true;
  start() {
    if (!window.AudioContext) return;
    if (!this.ctx) {
      let c: AudioContext;
      try {
        c = new AudioContext();
      } catch {
        // iOS can deny a new audio session. Allow the sortie to continue
        // silently and retry on a later user gesture.
        return;
      }
      this.ctx = c;
      const mix = c.createGain();
      this.bus = mix;
      const limiter = c.createDynamicsCompressor();
      limiter.threshold.value = -14;
      limiter.knee.value = 10;
      limiter.ratio.value = 6;
      limiter.attack.value = 0.005;
      limiter.release.value = 0.18;
      mix.gain.value = 0.00001;
      mix.connect(limiter);
      limiter.connect(c.destination);
      const buffer = c.createBuffer(1, 3 * c.sampleRate, c.sampleRate);
      this.noise = buffer;
      const samples = buffer.getChannelData(0);
      const rng = random(612);
      for (let i = 0; i < samples.length; i++) samples[i] = rng() * 2 - 1;
      const drizzle = c.createBufferSource();
      drizzle.buffer = buffer;
      drizzle.loop = true;
      const rain = c.createGain();
      this.rain = rain;
      rain.gain.value = 0.063;
      const wind = c.createBiquadFilter();
      wind.type = 'lowpass';
      wind.frequency.value = 2250;
      wind.Q.value = -2;
      drizzle.connect(wind);
      wind.connect(rain);
      rain.connect(mix);
      drizzle.start();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  volume(value: number) {
    const c = this.ctx;
    const b = this.bus;
    if (!c || !b) return;
    b.gain.cancelScheduledValues(c.currentTime);
    b.gain.setTargetAtTime(Math.max(0.00001, value) * 0.64, c.currentTime, 0.025);
  }
  // Tonal transient or band-limited noise with distance and stereo pan.
  voice(
    type: OscillatorType | 'noise',
    hz: number,
    end: number,
    length: number,
    volume: number,
    pan = 0,
    delay = 0,
    attack = 0.005,
  ) {
    const c = this.ctx;
    if (!c || !this.bus || !this.noise || volume < 0.001) return;
    const t = c.currentTime + delay;
    const env = c.createGain();
    const lr = c.createStereoPanner();
    lr.pan.value = clamp(pan, -1, 1);
    lr.connect(this.bus);
    env.connect(lr);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(volume, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    if (type === 'noise') {
      const src = c.createBufferSource();
      const bp = c.createBiquadFilter();
      src.buffer = this.noise;
      src.loop = true;
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(hz, t);
      bp.frequency.exponentialRampToValueAtTime(end, t + length);
      bp.Q.value = 0.76;
      src.connect(bp);
      bp.connect(env);
      src.start(t, Math.random());
      src.stop(t + length + 0.01);
    } else {
      const src = c.createOscillator();
      src.type = type;
      src.frequency.setValueAtTime(hz, t);
      src.frequency.exponentialRampToValueAtTime(end, t + length);
      src.connect(env);
      src.start(t);
      src.stop(t + length + 0.01);
    }
  }
  chime(notes: number[], v = 0.12) {
    notes.forEach((hz, i) => {
      this.voice('sine', hz, hz, 0.65, v, 0, i * 0.1, 0.015);
      this.voice('triangle', hz * 2, hz * 2, 0.4, v * 0.28, 0, i * 0.1);
    });
  }
  event(e: Event, g: Game) {
    if (!this.ctx) return;
    const r = range(e.p, g.player);
    if (r > 32) return;
    const v = clamp(1.5 / (1 + r * 0.24), 0, 1) * (r > 2 && !visible(g.player, e.p) ? 0.37 : 1);
    const p = r < 1 ? 0 : Math.sin(delta(g.yaw, angle(g.player, e.p)));
    const voice = (k: OscillatorType | 'noise', a: number, b: number, l: number, w: number, t = 0, atk = 0.005) => this.voice(k, a, b, l, w * v, p, t, atk);
    switch (e.type) {
      case 'windup':
        voice('noise', 280, 2900, 0.24, 0.28, 0, 0.12);
        voice('triangle', 156, 686, 0.25, 0.13);
        break;
      case 'counter':
        voice('sine', 116, 32, 0.44, 0.46);
        voice('noise', 5800, 280, 0.37, 0.45);
        voice('triangle', 1385, 870, 0.32, 0.112, 0.059);
        break;
      case 'ignition':
        voice('sine', 650, 780, 0.135, 0.1);
        voice('sine', 980, 1180, 0.08, 0.082, 0.142);
        break;
      case 'brake':
        voice('noise', 2100, 280, 0.27, 0.18);
        break;
      case 'ready':
        voice('sine', 840, 1260, 0.16, 0.15);
        voice('sine', 1260, 1680, 0.17, 0.08, 0.07);
        break;
      case 'power':
        if (e.weapon === cutters) {
          // Ratchet of the two sliders, just ahead of the first cut.
          for (let i = 0; i < 4; i++)voice('noise', 4850 + i * 560, 2200, 0.026, 0.16, i * 0.028);
          break;
        }
        if (e.weapon === parasol) {
          voice('noise', 220, 3100, 0.18, 0.29, 0, 0.095);
          voice('triangle', 348, 104, 0.12, 0.12, 0.083);
          voice('noise', 3300, 1800, 0.46, 0.105, 0.082);
          break;
        }
        if (e.weapon === anchor) {
          for (let i = 0; i < 3; i++)voice('triangle', 930 - i * 112, 320 - i * 45, 0.077, 0.107, i * 0.082);
          voice('noise', 840, 158, 0.26, 0.27, 0.025);
          break;
        }
        voice('noise', 250, 2750, 0.27, 0.31, 0, 0.145);
        voice('sine', 100, 490, 0.3, 0.26);
        break;
      case 'art':
        if (e.weapon === cutters) {
          voice('noise', 6200, 1450, 0.121, 0.35);
          voice('triangle', 1275, 482, 0.11, 0.094, 0.019);
          if (e.beat === 2)voice('noise', 7900, 680, 0.24, 0.32, 0.054);
          break;
        }
        if (e.weapon === parasol) {
          voice('noise', 5200, 248, 0.28, 0.39);
          voice('sine', 630, 145, 0.134, 0.176);
          voice('noise', 1420, 240, 0.24, 0.196, 0.092);
          break;
        }
        if (e.weapon === anchor) {
          voice('noise', e.beat ? 4300 : 950, 178, 0.34, 0.47);
          voice('sine', e.beat ? 158 : 102, 42, 0.37, 0.36);
          if (!e.beat)voice('triangle', 1260, 987, 0.31, 0.098, 0.018);
          break;
        }
        voice('noise', 3600, 250, 0.22, 0.59);
        voice('triangle', 320, 35, 0.26, 0.42);
        voice('sine', 88, 52, 0.36, 0.53);
        break;
      case 'airrush':
        voice('noise', 3200, 330, 0.27, 0.125, 0, 0.048);
        break;
      case 'plunge':
        voice('sine', 130, 48, 0.215, 0.53);
        voice('triangle', 246, 56, 0.14, 0.26, 0.015);
        voice('noise', 2100, 140, 0.28, 0.41);
        voice('noise', 4500, 1800, 0.18, 0.099, 0.085);
        break;
      case 'jump':
        voice('noise', 750, 2150, 0.186, 0.17);
        voice('sine', 100, 225, 0.14, 0.11);
        break;
      case 'roll':
        voice('noise', 1300, 110, 0.37, 0.35, 0, 0.055);
        voice('sine', 85, 48, 0.2, 0.12, 0.2);
        break;
      case 'guard':
        voice('triangle', 510, 630, 0.11, 0.08);
        voice('noise', 4300, 2200, 0.1, 0.21);
        break;
      case 'slash':
      case 'heavy': {
        const big = e.type === 'heavy';
        voice('noise', big ? 490 : 970, 4500, big ? 0.33 : 0.21, 0.45, 0, 0.035);
        voice('triangle', big ? 178 : 280, 52, big ? 0.21 : 0.12, 0.12);
        break;
      }
      case 'hit':
        voice('sine', 196, 38, 0.23, 0.42);
        voice('noise', 2200, 140, 0.19, 0.53);
        voice('triangle', 685, 212, 0.14, 0.11, 0.01);
        break;
      case 'break':
        voice('noise', 6100, 320, 0.29, 0.34);
        voice('triangle', 540, 90, 0.24, 0.23);
        break;
      case 'parry':
        for (const hz of [930, 1395, 1740, 2580, 3100]) voice('sine', hz, hz * 0.99, 0.75, 0.095);
        voice('noise', 5600, 1900, 0.13, 0.56);
        voice('sine', 145, 54, 0.32, 0.37);
        break;
      case 'tone': {
        const note = pitches[barAt(e.p)] ?? pitches[0];
        voice('triangle', note, note, 0.43, 0.18);
        voice('sine', note * 2.01, note * 2, 0.16, 0.079);
        voice('noise', 900, 130, 0.049, 0.14);
        break;
      }
      case 'concerto':
        this.chime([1046.5, 1318.51, 1567.98, 2093], 0.085);
        break;
      case 'keycap': {
        const notes = [523.25, 659.25, 783.99];
        const hz = notes[g.dream?.pressed ?? 0] ?? notes[0];
        voice('noise', 1050, 350, 0.07, 0.32);
        voice('triangle', hz, hz, 0.23, 0.18);
        voice('sine', hz * 2, hz * 2, 0.39, 0.082);
        if (g.dream?.lit === 3) this.chime([783.99, 987.77, 1046.5, 1567.98], 0.068);
        break;
      }
      case 'thunder':
        voice('noise', 7300, 230, 0.142, 0.32);
        voice('noise', 1120, 65, 0.4, 0.27, 0.043);
        voice('triangle', 167, 38, 0.37, 0.27, 0.026);
        break;
      case 'jackpot':
        voice('noise', 750, 5800, 0.18, 0.18, 0, 0.12);
        voice('sine', 1290, 1680, 0.25, 0.137, 0.1);
        voice('sine', 2300, 2520, 0.55, 0.084, 0.186);
        break;
      case 'spoon':
        voice('sine', 2490, 2380, 0.148, 0.061);
        voice('sine', 1360, 1220, 0.053, 0.08, 0.058);
        voice('noise', 1210, 520, 0.136, 0.1, 0.093);
        break;
      case 'bite':
        voice('noise', 5250, 2470, 0.079, 0.18);
        voice('noise', 2380, 700, 0.125, 0.168, 0.066);
        voice('noise', 3810, 1630, 0.063, 0.092, 0.145);
        break;
      case 'sip':
        voice('noise', 1420, 2240, 0.155, 0.097);
        voice('sine', 396, 723, 0.083, 0.092, 0.08);
        voice('sine', 219, 369, 0.108, 0.116, 0.148);
        break;
      case 'pick':
        this.chime([660, 988], 0.078);
        break;
      case 'alarm':
        this.chime([440, 554.37, 659, 880]);
        break;
      case 'warning':
        voice('triangle', 237, 390, 0.31, 0.12);
        voice('noise', 880, 2100, 0.22, 0.22);
        break;
      case 'lime':
        voice('sine', 360, 74, 0.18, 0.23);
        voice('sine', 412, 1007, 0.091, 0.082, 0.076);
        voice('noise', 1760, 480, 0.16, 0.13);
        break;
      case 'carrot':
        voice('noise', 3670, 238, 0.15, 0.24);
        voice('triangle', 212, 70, 0.13, 0.18);
        break;
      case 'tape':
        voice('triangle', 165, 580, 0.076, 0.11);
        voice('sine', 812, 127, 0.27, 0.15, 0.029);
        break;
      case 'clock':
        voice('noise', 1600, 185, 0.17, 0.21);
        for (const hz of [216, 413, 588, 951]) voice('sine', hz, hz * 0.982, 1.23, 0.118);
        voice('sine', 84, 32, 0.77, 0.36);
        break;
      case 'tide':
        voice('noise', 3250, 590, 0.35, 0.23, 0, 0.048);
        voice('sine', 177, 72, 0.22, 0.17);
        break;
      case 'petal':
        voice('noise', 712, 5310, 0.18, 0.32);
        voice('sine', 1841, 1003, 0.28, 0.09);
        break;
      case 'burst':
      case 'boom':
        voice('noise', 2200, 110, 0.9, 0.61);
        voice('sine', 125, 25, 1, 0.55);
        break;
      default:
        break;
    }
  }
  tick(g: Game) {
    const c = this.ctx;
    if (!c || g.mode !== 'raid') return;
    const t = c.currentTime;
    if (g.player !== this.lastGame) {
      this.lastGame = g.player;
      this.walking.clear();
      this.next = t;
      this.clock = -1;
      this.beat = 0;
      this.chime([246.94, 329.63, 493.88], 0.058);
    }
    for (const e of g.events) this.event(e, g);
    let threat = 0;
    for (const a of g.actors) {
      if (a.act === 'out' || a.act === 'down') continue;
      const r = range(a, g.player);
      if (r > 22) continue;
      if (a.target === 0 && a.alert > 0) threat = Math.max(threat, a.boss ? 2 : 1);
      const k = Math.floor(a.walk / Math.PI);
      if (!a.jumping && a.pace > 0 && this.walking.get(a) !== k && a.act !== 'roll') {
        const pan = r < 1 ? 0 : Math.sin(delta(g.yaw, angle(g.player, a)));
        const v = (a.boss ? 1.9 : 1) / (1 + r * 0.32);
        this.voice('noise', a.y > 0 ? 900 : 540, 130, 0.14, 0.26 * v, pan);
        this.voice('sine', a.boss ? 86 : 148, 52, 0.11, 0.112 * v, pan);
        this.voice('noise', 3800, 880, 0.086, 0.1 * v, pan, 0.036);
      }
      this.walking.set(a, k);
    }
    if (g.extractAt >= 0 && Math.ceil(g.extract) !== this.clock) {
      this.clock = Math.ceil(g.extract);
      this.voice('sine', 880, 880, 0.18, 0.135);
    }
    if (g.player.zipping && t >= this.nextRide) {
      this.voice('noise', 1690, 1890, 0.271, 0.089, 0, 0, 0.081);
      this.voice('sine', 412, 550, 0.13, 0.028);
      this.nextRide = t + 0.1;
    }
    if (g.player.riding && t >= this.nextRide && Math.abs(g.mob.speed) > 1) {
      const hz = 80 + Math.abs(g.mob.speed) * 16;
      this.voice('sine', hz, hz * 1.014, 0.163, 0.026, 0, 0, 0.073);
      this.voice('noise', hz * 2, hz * 2.1, 0.241, 0.051, 0, 0, 0.065);
      this.nextRide = t + 0.089;
    }
    if (t >= this.next) {
      const n = this.beat++ % 32;
      const hz = [55, 49, 41.203, 46.25][Math.floor(n / 8)];
      this.next = t + (threat ? 0.2143 : 0.375);
      if (n % 4 === 0) {
        this.voice('sine', hz, hz, 1.6, threat ? 0.115 : 0.067, 0, 0, 0.06);
        this.voice('triangle', hz * 2, hz * 2, 0.82, 0.033, -0.27, 0, 0.09);
      }
      if (threat || g.extractAt >= 0) {
        if (n % 4 === 0 || n % 8 === 5) this.voice('sine', 145, 40, 0.25, 0.207);
        if (n % 4 === 2) this.voice('noise', 2300, 700, 0.13, 0.123, 0.23);
        if (threat > 1 || n % 2 === 1) this.voice('noise', 6200, 4500, 0.08, 0.045, -0.31);
      }
      if (n % 8 === 3 || n % 8 === 7) this.voice('sine', hz * 6, hz * 6, 1.56, 0.032, 0.39, 0, 0.12);
    }
  }
}
