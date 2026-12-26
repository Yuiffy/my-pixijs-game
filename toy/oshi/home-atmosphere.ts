import type { Save } from './game';
import * as T from 'three';

export const skies = ['晚霞', '晴昼', '灯火', '听雨', '昼夜流转'];
export const drapes = ['敞开', '半掩', '合上'];
export const dimmers = ['明亮', '夜灯', '自然光'];
export const moods = ['桂花乌龙', '白瓷青竹', '豆沙奶油', '深海胡桃'];
// Main plaster, trim, upholstery, textile contrast, floors and woodwork.
export const palette = [
  ['#fff1db', '#1f5753', '#39736a', '#bd623e', '#dbab80', '#905735'],
  ['#fcfff5', '#497666', '#a6b697', '#da985b', '#f4d6b1', '#b3845e'],
  ['#fff2ed', '#914e50', '#d6928c', '#6d687b', '#ecc6a9', '#9d5e52'],
  ['#e5e7e9', '#283951', '#41607b', '#b79866', '#976952', '#674130'],
];
export const lampTints = [0xffe6cc, 0xc6e9ff, 0xffbd89, 0xebcfff];
export class Atmosphere {
  // Linear, normalized weights for the three registered views of the opposite bank.
  readonly tones = new T.Vector3(0, 1, 0);
  readonly light = new T.Color();
  private target = new T.Vector3();
  private prev = -1;
  rain = 0;
  lamp = 1;
  curtain = 0;
  update(s: Save, t: number) {
    const dt = t - this.prev;
    const ease = this.prev < 0 || dt < 0 ? 1 : 1 - Math.exp(-4 * dt);
    this.prev = t;
    const sky = s.homeSky;
    const phase = this.target.set(0, 0, 0);
    if (sky === 4) {
      // Six minutes for a full cycle, starting just before sunset.
      const k = (t / 90 + 0.79) % 4;
      const a = Math.floor(k);
      const b = T.MathUtils.smootherstep(k - a, 0.18, 1);
      phase.setComponent(a === 3 ? 1 : a, 1 - b);
      phase.setComponent(a === 3 ? 0 : a === 2 ? 1 : a + 1, b);
    } else phase.setComponent(sky === 1 ? 0 : sky === 0 ? 1 : 2, 1);
    this.tones.lerp(phase, ease);
    this.rain += ((sky === 3 ? 1 : 0) - this.rain) * ease;
    this.curtain += ([0, 0.46, 1][s.homeShades] - this.curtain) * (1 - Math.exp(-3.2 * Math.max(0, dt)));
    if (ease === 1) this.curtain = [0, 0.46, 1][s.homeShades];
    this.lamp += ([1, 0.34, 0.05][s.homeLight] - this.lamp) * ease;
    this.light.setHex(lampTints[s.style]);
  }
  get daylight() {
    return (this.tones.x + 0.51 * this.tones.y + 0.09 * this.tones.z) * (1 - this.curtain * 0.87);
  }
  get warmth() {
    return this.tones.y * (1 - this.curtain * 0.87);
  }
  get dark() {
    return 1 - this.daylight;
  }
}
