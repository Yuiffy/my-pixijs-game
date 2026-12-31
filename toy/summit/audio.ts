import { OPEN, zone } from './atlas';
import { currentAt, riverNear, running } from './brook';
import { clamp, smooth } from './island';
import { wild, springs } from './routebook';
import { onIce } from './range';
import type { Trip, Hiker, Notice } from './walk';

// The room protocol carries text and actions only. All sounds are local.
type Layer = { gain: GainNode; source: AudioBufferSourceNode; value: number };
export class Soundscape {
  private ctx?: AudioContext;
  private output?: GainNode;
  private layers: Layer[] = [];
  private buffer?: AudioBuffer;
  private squeaker?: AudioBuffer;
  private previous = 0;
  private steps = 0;
  private hops = 0;
  private resonance = -1;
  private inAir = false;
  private music = false;
  private muted = false;
  private count = 0;
  private latest = -100;
  volume = 0.74;
  songs = true;
  get off() {
    return this.muted || this.volume === 0;
  }
  get ready() {
    return this.layers.filter(Boolean).length;
  }
  unlock() {
    if (this.off || !window.AudioContext) {
      return;
    }
    if (!this.ctx) {
      try {
        const ctx = new AudioContext();
        const master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        this.output = master;
        this.ctx = ctx;
        this.setMute(false);
        this.buffer = ctx.createBuffer(1, ctx.sampleRate * 0.305, ctx.sampleRate);
        const noise = this.buffer.getChannelData(0);
        for (let i = 0; i < noise.length; i++) {
          noise[i] = Math.random() * 2 - 1;
        }
        if (SUMMIT_ONLINE && !SUMMIT_BOX) {
          this.load(0);
          this.load(4);
        } else {
          SUMMIT_TRACKS.forEach((_, i) => this.load(i));
        }
      } catch {
        return;
      }
    }
    if (this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {});
    }
  }
  private retry: number[] = [];
  private opus =
    SUMMIT_ONLINE && !SUMMIT_BOX && !!document.createElement('audio').canPlayType('audio/ogg; codecs="opus"');
  private load(i: number) {
    const { ctx } = this;
    const master = this.output;
    if (!ctx || !master || (this.retry[i] || 0) > performance.now()) {
      return;
    }
    this.retry[i] = Infinity;
    const track = SUMMIT_TRACKS[i];
    const download = async (url: string) => {
      const r = await fetch(url, { credentials: 'omit' });
      if (!r.ok) throw Error('Audio fetch');
      return ctx.decodeAudioData(await r.arrayBuffer());
    };
    const decoded =
      SUMMIT_ONLINE && !SUMMIT_BOX
        ? this.opus
          ? download(SUMMIT_OPUS[i]).catch(() => {
              // A few browsers advertise the container without an Opus decoder.
              this.opus = false;
              return download(track);
            })
          : download(track)
        : ctx.decodeAudioData(Uint8Array.from(atob(track), (c) => c.charCodeAt(0)).buffer);
    decoded
      .then((audio) => {
        if (i === 4) {
          this.squeaker = audio;
          return;
        }
        const src = ctx.createBufferSource();
        src.buffer = audio;
        src.loop = i < 3;
        const bus = ctx.createGain();
        bus.gain.value = 0;
        src.connect(bus);
        bus.connect(master);
        if (src.loop) {
          src.start();
        }
        this.layers[i] = { source: src, gain: bus, value: 0 };
      })
      .catch(() => {
        // Retry transient network failures on demand. No spinning if MP3
        // decoding is unavailable on an older phone.
        this.retry[i] = performance.now() + 60000;
      });
  }
  setMute(muted: boolean) {
    this.muted = muted;
    if (this.output && this.ctx) {
      this.output.gain.setTargetAtTime(this.off ? 0 : this.volume, this.ctx.currentTime, 0.04);
    }
  }
  asleep(hidden: boolean) {
    if (!this.ctx) {
      return;
    }
    if (hidden) {
      this.ctx.suspend().catch(() => {});
    } else if (!this.off) {
      this.ctx.resume().catch(() => {});
    }
  }

  private chirp(a: number, b: number, len: number, vol: number, delay = 0, type: OscillatorType = 'sine') {
    const c = this.ctx;
    if (!c || !this.output || this.off) {
      return;
    }
    const osc = c.createOscillator();
    osc.type = type;
    const g = c.createGain();
    const t = c.currentTime + delay;
    osc.frequency.setValueAtTime(a, t);
    osc.frequency.exponentialRampToValueAtTime(b, t + len);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.015, len * 0.14));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(g);
    g.connect(this.output);
    osc.start(t);
    osc.stop(t + len + 0.01);
  }
  private rustle(frequency: number, vol: number, len: number, wait = 0) {
    const c = this.ctx;
    if (!c || !this.output || this.off || !this.buffer) {
      return;
    }
    const src = c.createBufferSource();
    src.buffer = this.buffer;
    const filter = c.createBiquadFilter();
    const g = c.createGain();
    const at = c.currentTime + wait;
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = 0.75;
    g.gain.setValueAtTime(0.001, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.011);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.output);
    src.start(at);
    src.stop(at + len);
  }
  button() {
    this.chirp(525, 346, 0.09, 0.075, 0, 'triangle');
  }
  private snort(pitch: number, volume: number, delay = 0) {
    const c = this.ctx;
    if (!c || this.off || !this.output) {
      return;
    }
    if (!this.squeaker) {
      for (const dt of [delay, delay + 0.19]) {
        this.rustle(697, volume * 0.51, 0.141, dt);
        this.chirp(491 * pitch, 235 * pitch, 0.156, volume * 0.194, dt, 'triangle');
      }
      return;
    }
    const click = c.createBufferSource();
    const level = c.createGain();
    level.gain.value = volume;
    click.buffer = this.squeaker;
    click.playbackRate.value = pitch;
    click.connect(level);
    level.connect(this.output);
    click.start(c.currentTime + delay);
  }
  react(n: Notice) {
    if (!this.ctx || this.off) {
      return;
    }
    const time = this.ctx.currentTime;
    if (time - this.latest < 0.073 && n.kind !== 'light' && n.kind !== 'oink') {
      return;
    }
    this.latest = time;
    switch (n.kind) {
      case 'light':
        this.rustle(715, 0.16, 0.3);
        this.snort(0.79, 0.37);
        this.snort(1.23, 0.32, 0.34);
        this.snort(0.95, 0.36, 0.65);
        break;
      case 'oink':
        this.snort(0.82 + (n.i ?? 0) * 0.065, 0.53);
        break;
      case 'flare':
        this.rustle(850, 0.42, 0.26);
        this.chirp(357, 1893, 1.4, 0.069, 0.069);
        this.chirp(118, 48, 0.57, 0.21, 1.36);
        this.rustle(1503, 0.18, 0.3, 1.41);
        break;
      case 'horn':
        this.chirp(367, 458, 0.43, 0.112, 0, 'triangle');
        this.chirp(378, 431, 0.58, 0.112, 0.239, 'triangle');
        break;
      case 'brew':
        this.chirp(367, 836, 0.155, 0.115);
        this.chirp(471, 1010, 0.123, 0.094, 0.124);
        break;
      case 'hoist':
        this.rustle(788, 0.32, 0.14);
        this.chirp(304, 793, 0.49, 0.059);
        break;
      case 'chime':
      case 'festival': {
        const pitch = [467, 612, 818][n.i || 0];
        for (let i = 0; i < 4; i++) {
          const f = pitch * [1, 2.016, 2.84, 4.13][i];
          this.chirp(f * 1.016, f, 2.67 - i * 0.5, 0.132 / (i + 1));
        }
        break;
      }
      case 'say':
        this.chirp(623, 739, 0.082, 0.053);
        this.chirp(781, 660, 0.094, 0.05, 0.11);
        break;
      case 'kick':
        this.chirp(136, 51, 0.22, 0.205);
        this.rustle(573, 0.096, 0.094);
        break;
      case 'score':
      case 'prize':
      case 'send':
      case 'find':
        this.chirp(557, 1376, 0.48, 0.114);
        this.chirp(1721, 1761, 0.94, 0.042, 0.184);
        this.rustle(1174, 0.122, 0.187);
        break;
      case 'rocket':
        this.rustle(478, 0.34, 0.3, 0.4);
        this.chirp(139, 57, 0.63, 0.234, 0.4);
        this.chirp(421, 1212, 1.3, 0.052, 0.41);
        break;
      case 'puff':
      case 'take':
      case 'pass':
        this.chirp(291, 688, 0.153, 0.15);
        break;
      case 'put':
        this.rustle(686, 0.117, 0.16, 0.17);
        break;
      case 'eat':
        if ((n.i || 0) < 2 || n.i === 5) {
          for (let j = 0; j < 5; j++) {
            this.chirp(340 + Math.random() * 196, 861, 0.147, 0.1, j * 0.083);
          }
        } else {
          this.rustle(1440, 0.118, 0.187);
          this.rustle(3190, 0.101, 0.134, 0.177);
        }
        break;
      case 'mood':
        if ((n.i ?? 0) >= 0) {
          this.chirp(501, 753, 0.122, 0.091);
        }
        break;
      case 'fail':
        this.chirp(218, 148, 0.11, 0.108);
        break;
      default:
        this.button();
        break;
    }
  }
  private mix(index: number, value: number) {
    if (!this.ctx) {
      return;
    }
    const v = this.layers[index];
    if (!v || Math.abs(value - v.value) < 0.004) {
      return;
    }
    v.value = value;
    v.gain.gain.setTargetAtTime(value, this.ctx.currentTime, 0.512);
  }
  play(t: Trip | undefined, p: Hiker | undefined) {
    const c = this.ctx;
    if (!c || this.off) {
      return;
    }
    const b = p?.body;
    const day = wild(t?.trek) ? (t.trek.day === 7 && b ? zone(b.x, b.z) : t.trek.day) : -1;
    if (t && b) {
      const landing = !b.air && this.inAir;
      if (!this.inAir && b.air && !b.ride && b.vy > 1) {
        this.chirp(162, 405, 0.187, 0.064, 0, 'triangle');
      }
      if (b.hops !== this.hops && b.hops > this.hops) {
        this.chirp(189, 811, 0.416, 0.118);
      }
      if (landing) {
        this.rustle(406, 0.211, 0.202);
      }
      this.inAir = b.air;
      this.hops = b.hops;
      const glass =
        day === 4 && !b.air
          ? springs[4].findIndex(
              (q) => q.type === 'echo' && Math.abs(q.z - b.z) < 3 && Math.hypot(q.x - b.x, q.z - b.z) < 2.9,
            )
          : -1;
      if (glass >= 0 && glass !== this.resonance) {
        const f = 523 + 71 * ((glass * 7) % 5);
        this.rustle(4134, 0.057, 0.121);
        this.chirp(f * 1.08, f, 0.623, 0.097);
        this.chirp(f * 2.76, f * 2.742, 0.761, 0.036, 0.051);
        this.chirp(f * 1.011, f, 1.279, 0.029, 0.199);
      }
      this.resonance = glass;
      const n = Math.floor(b.walk / Math.PI);
      if (!b.air && n !== this.steps && b.run > 0.19 && c.currentTime - this.previous > 0.118) {
        const wet = t.trek?.day === OPEN && currentAt(t.trek, t.elapsed, b.x, b.z);
        const wood = b.z >= 154 && b.z <= 205;
        const snow = b.z >= 535 || day === 5;
        const skating = day === 5 && onIce(b.x, b.z);
        if (wet) this.rustle(768, 0.083, 0.189, 0.037);
        else if (!skating) this.chirp(wood ? 241 : 128, wood ? 128 : 69, 0.112 + Math.random() * 0.056, 0.061);
        this.rustle(
          (wet ? 2929 : skating ? 3196 : snow ? 1782 : 822) + Math.random() * 362,
          snow ? 0.106 : 0.077,
          skating ? 0.296 : 0.135,
        );
        this.previous = c.currentTime;
      }
      this.steps = n;
    }
    if (++this.count % 5) {
      return;
    }
    const z = b?.z || 0;
    const playing = !!t && t.lit && this.songs;
    // The Toy and file releases already include their audio. On the live
    // server, load the next biome just before its crossfade starts.
    if (SUMMIT_ONLINE && !SUMMIT_BOX && !document.hidden) {
      this.load(0);
      this.load(4);
      if (day === 1 || day === 2 || (z > 26 && z < 555)) this.load(1);
      if (day >= 3 || z > 375 || b?.fly || b?.ride) this.load(2);
      if (playing || (this.songs && z > 622)) this.load(3);
    }
    const under = playing ? 0.43 : 1;
    const climbing = b && b.fly ? 0.33 : 0;
    const shore = day < 0 ? (b ? 0.62 * smooth(137, 5, z) : 0.451) : [0.6, 0, 0.388, 0, 0.128, 0][day];
    const woods = day < 0 ? 0.604 * smooth(46, 142, z) * smooth(534, 404, z) : [0, 0.659, 0.372, 0, 0, 0][day];
    const wind = day < 0 ? 0.154 + 0.446 * smooth(412, 610, z) : [0, 0, 0, 0.419, 0.231, 0.591][day];
    let water = 0;
    if (b && t?.trek?.day === OPEN) {
      const r = riverNear(b.x, b.z, 25);
      if (r) {
        const volume = running(t.trek, t.elapsed, r.s) ? 0.57 : 0.15;
        water = volume * smooth(15, 0, r.gap - r.width) * smooth(14, 3, b.y - r.h);
      }
    }
    this.mix(0, under * Math.max(shore, water));
    this.mix(1, under * woods);
    this.mix(2, under * clamp(wind + climbing + (b?.ride ? 0.25 : 0)));
    if (this.layers[3] && playing && !this.music) {
      const f = this.layers[3];
      const src = c.createBufferSource();
      src.buffer = f.source.buffer;
      src.connect(f.gain);
      src.start();
      f.source = src;
      this.music = true;
    }
    if (!t?.lit && this.music) {
      this.layers[3]?.source.stop();
      this.music = false;
    }
    this.mix(3, playing ? 0.71 : 0);
  }
}
