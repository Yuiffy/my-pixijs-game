import { radio } from "./radio";
import { clamp, dist, type Point } from "./plan";
import type { Play } from "./play";

// A second visible window can take focus without hiding this document.
// Use the same stop condition for the master bus and the score clock.
export function audio(p: Play, away = () => document.hidden) {
  let ctx: AudioContext;
  let master: GainNode;
  let noise: AudioBuffer;
  let rain: GainNode;
  let drone: GainNode;
  let muted = false;
  let next = 0;
  let details = 0;
  let mix: GainNode;
  let echoBus: GainNode;
  let score: ReturnType<typeof radio>;
  let pulse = 0;
  let rasp = 0;
  function openScene() {
    mix = ctx.createGain();
    mix.connect(master);
    echoBus = ctx.createGain();
    echoBus.gain.value = 0.13;
    const delay = ctx.createDelay(0.25);
    delay.delayTime.value = 0.174;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1680;
    echoBus.connect(delay).connect(filter).connect(mix);
    filter.connect(echoBus);
  }
  // A suspended context preserves even the delayed hits in a sound. Fade
  // their entire route (including echoes) before the next chapter can play.
  function resetScene(coldStart = false) {
    if (!ctx) return;
    const previous = mix;
    const feedback = echoBus;
    const now = ctx.currentTime;
    previous.gain.setValueAtTime(1, now);
    previous.gain.linearRampToValueAtTime(0, now + 0.035);
    window.setTimeout(() => {
      previous.disconnect();
      feedback.disconnect();
    }, 90);
    openScene();
    score.resetScene(mix, echoBus, coldStart);
    next = 0;
    details = 0;
    pulse = 0;
    rasp = 0;
  }
  function start() {
    if (ctx) {
      if (!away()) ctx.resume().catch(() => {});
      return;
    }
    // A muted title-screen start needs no device, noise bed or decodes.
    // Once running, keep the score clock through a temporary mute.
    if (muted) return;
    // The visual game and directional indicators work without an audio device.
    try {
      ctx = new AudioContext();
    } catch {
      return;
    }
    master = ctx.createGain();
    master.gain.value = p.mode === "pause" || away() ? 0 : 0.6;
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -14;
    limit.ratio.value = 6;
    master.connect(limit).connect(ctx.destination);
    openScene();
    score = radio(ctx, mix, echoBus, p, away);
    noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const arr = noise.getChannelData(0);
    for (let i = 0; i < arr.length; i++) arr[i] = Math.random() * 2 - 1;
    const rainSource = ctx.createBufferSource();
    rainSource.buffer = noise;
    rainSource.loop = true;
    rain = ctx.createGain();
    rain.gain.value = 0.02;
    const wall = ctx.createBiquadFilter();
    wall.type = "lowpass";
    wall.frequency.value = 1900;
    rainSource.connect(wall).connect(rain).connect(master);
    rainSource.start();
    drone = ctx.createGain();
    drone.gain.value = 0.03;
    drone.connect(master);
    for (const f of [46, 46.38, 69.16, 92.3]) {
      const o = ctx.createOscillator();
      o.frequency.value = f;
      o.connect(drone);
      o.start();
    }
  }
  function fx(kind: string, q?: Point) {
    if (!ctx || muted) return;
    const d = q ? dist(p, q) : 0;
    const pan = ctx.createStereoPanner();
    pan.pan.value = q
      ? clamp(
          ((q.z - p.z) * Math.sin(p.yaw) - (q.x - p.x) * Math.cos(p.yaw)) /
            (d + 0.1),
          -0.92,
          0.92,
        )
      : 0;
    pan.connect(mix);
    pan.connect(echoBus);
    const vol = 0.23 + 0.77 / (1 + 0.17 * d);
    const tone = (
      f: number,
      to: number,
      len: number,
      loud: number,
      delay = 0,
      metal = false,
    ) => {
      const g = ctx.createGain();
      const t = ctx.currentTime + delay;
      const o = ctx.createOscillator();
      o.type = metal ? "triangle" : "sine";
      o.frequency.value = f;
      o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(loud * vol, t + 0.009);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(pan);
      o.start(t);
      o.stop(t + len + 0.01);
    };
    const hit = (f: number, duration: number, level: number, delay = 0) => {
      const o = ctx.createBufferSource();
      o.buffer = noise;
      const fil = ctx.createBiquadFilter();
      fil.type = "bandpass";
      fil.frequency.value = f;
      const t = ctx.currentTime + delay;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(level * vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      o.connect(fil).connect(g).connect(pan);
      o.start(t, Math.random() * 2, duration);
    };
    const sweep = (from:number, to:number, len:number, gain:number, delay = 0, resonance = 1.1) => {
      const at = ctx.currentTime + delay;
      const sound = ctx.createBufferSource();
      sound.buffer = noise;
      sound.loop = true;
      const fil = ctx.createBiquadFilter();
      fil.type = "bandpass";
      fil.Q.value = resonance;
      fil.frequency.setValueAtTime(from, at);
      fil.frequency.exponentialRampToValueAtTime(to, at + len);
      const gate = ctx.createGain();
      gate.gain.setValueAtTime(0.0001, at);
      gate.gain.linearRampToValueAtTime(gain * vol, at + 0.33 * len);
      gate.gain.exponentialRampToValueAtTime(0.0001, at + len);
      sound.connect(fil).connect(gate).connect(pan);
      sound.start(at, Math.random());
      sound.stop(at + len + 0.02);
    };
    if (kind.startsWith("lullaby")) {
      const note = [392, 493.88, 440, 329.63, 293.66][Number(kind.slice(7)) - 1];
      if (!note) return;
      hit(1602, 0.07, 0.044);
      tone(note * 2.01, note * 2, 1.04, 0.036);
      tone(note, note, 1.43, 0.14);
      tone(note * 3.024, note * 3.01, 0.5, 0.013);
      if (kind === "lullaby5") {
        tone(392, 392, 1.85, 0.064, 0.39);
        tone(196, 196, 2.3, 0.082, 0.41);
      }
      return;
    }
    switch (kind) {
      case "crowd":
        for (const t of [0, 0.133, 0.279, 0.495, 0.674]) {
          hit(1270 + t * 3111, 0.085, 0.11, t);
          hit(217, 0.29, 0.21, t);
        }
        sweep(192, 512, 1.38, 0.31, 0.11, 2.6);
        break;
      case "spool":
        sweep(2730, 1180, 0.24, 0.158, 0, 2.4);
        for (let k = 0; k < 6; k++)hit(707 + k * 23, 0.021, 0.08, k * 0.039);
        break;
      case "stamp":
        hit(223, 0.17, 0.39);
        hit(606, 0.087, 0.42, 0.02);
        sweep(1930, 660, 0.24, 0.29, 0.023, 1.8);
        break;
      case "throwFilm":
        for (let j = 0; j < 6; j++) {
          const at = 0.075 * j;
          hit(1510 - 87 * (j % 3), 0.031, j === 0 ? 0.092 : 0.062, at);
          hit(305, 0.045, 0.047, at + 0.024);
        }
        break;
      case "dockHorn":
        sweep(154, 139, 2.13, 0.34, 0, 23);
        sweep(316, 284, 2.15, 0.25, 0.042, 17);
        sweep(1467, 254, 2.53, 0.135, 0.053);
        break;
      case "teaFall":
        sweep(613, 1597, 1.24, 0.226, 0.05, 1.38);
        for (let j = 0; j < 21; j++)hit(877 + Math.random() * 940, 0.069, 0.122, j * 0.058);
        break;
      case "dockAir":
        sweep(874, 185, 3.13, 0.143, 0, 0.8);
        sweep(111, 167, 2.14, 0.165, 0.37);
        break;
      case "reelTooth":
        hit(3900, 0.024, 0.126);
        hit(871, 0.039, 0.134, 0.012);
        break;
      case "reelStop":
        hit(610, 0.076, 0.256);
        hit(2940, 0.042, 0.34, 0.056);
        break;
      case "meter":
        tone(1762, 1575, 0.11, 0.26);
        tone(1575, 1762, 0.09, 0.21, 0.095);
        break;
      case "focus":
        tone(2171, 2184, 0.136, 0.33);
        tone(2171, 2184, 0.114, 0.22, 0.113);
        break;
      case "canopy":
        sweep(1716, 211, 0.48, 0.58, 0, 1.69);
        hit(283, 0.3, 0.31, 0.104);
        hit(2300, 0.12, 0.17, 0.129);
        break;
      case "shutter":
      case "deflect":
      case "kept": {
        const blocked = kind === "deflect";
        const loud = kind === "shutter";
        const f = blocked ? 0.37 : 1;
        for (const t of [0, 0.103]) {
          hit(5430 * f, 0.081, 0.66, t);
          hit(741 * f, 0.117, 0.57, t + 0.011);
          tone(261 * f, 85, 0.17, loud ? 0.46 : 0.23, t, true);
        }
        if (loud) {
          sweep(113, 3904, 0.96, 0.43, 0.037, 2);
          tone(159, 32, 1.69, 0.59);
          tone(2770, 2692, 1.32, 0.049, 0.13);
        } else if (blocked) sweep(504, 2532, 0.73, 0.23, 0.14, 1.67);
        break;
      }
      case "curtain":
        sweep(711, 172, 0.56, 0.57, 0, 2.23);
        for (let i = 0; i < 8; i++)hit(1290 + i * 28, 0.092, 0.159, i * 0.047);
        hit(187, 0.36, 0.58, 0.428);
        tone(108, 38, 0.68, 0.27, 0.428);
        break;
      case "ram":
        hit(136, 0.42, 0.63);
        tone(105, 41, 0.61, 0.273);
        tone(389, 352, 0.54, 0.132, 0, true);
        hit(811, 0.31, 0.23, 0.026);
        sweep(172, 3612, 0.58, 0.31, 0.83);
        break;
      case "dropped":
        for (const time of [0, 0.217, 0.332]) {
          hit(820, 0.104, 0.18 - 0.47 * time, time);
          hit(330, 0.082, 0.41 - time, time + 0.028);
          tone(2230, 2213, 0.1, 0.074 - 0.2 * time, time + 0.053);
        }
        sweep(1003, 527, 0.61, 0.15, 0.156);
        break;
      case "cable":
        tone(72, 58, 0.94, 0.17);
        tone(126, 81, 0.81, 0.083);
        sweep(158, 103, 0.73, 0.19, 0, 3.64);
        hit(129, 0.23, 0.29, 0.77);
        sweep(514, 298, 1.08, 0.079, 0.866);
        break;
      case "envelope":
        hit(351, 0.186, 0.18);
        hit(2491, 0.189, 0.171, 0.079);
        sweep(1141, 4826, 0.58, 0.279, 0.28);
        sweep(3166, 1211, 0.497, 0.24, 0.66);
        break;
      case "answerSteps":
        for (let i = 0; i < 4; i++) {
          const at = 0.23 + i * 0.357;
          hit(162, 0.281, 0.23, at);
          hit(786, 0.164, 0.17, at + 0.054);
          hit(2989, 0.119, 0.086, at + 0.083);
          tone(149, 63, 0.23, 0.081, at);
        }
        break;
      case "chair":
        sweep(317, 211, 0.43, 0.18, 0, 3.8);
        tone(289, 192, 0.21, 0.045, 0.065, true);
        hit(159, 0.15, 0.19, 0.36);
        break;
      case "studioRipple":
        sweep(920, 184, 0.57, 0.16, 0, 0.74);
        sweep(108, 571, 0.32, 0.17, 0.104, 1.34);
        for (let i = 0; i < 5; i++) {
          const hz = 403 + ((i * 247) % 361);
          tone(hz, hz * 1.9, 0.069, 0.029, 0.041 + i * 0.058);
        }
        hit(269, 0.176, 0.123, 0.248);
        break;
      case "cafeKnock":
      case "cafeReply": {
        const outside = kind === "cafeKnock";
        hit(outside ? 659 : 1345, 0.053, 0.284);
        tone(outside ? 473 : 592, outside ? 351 : 458, 0.134, 0.109, 0.002, true);
        tone(outside ? 1750 : 2260, outside ? 1692 : 2208, 0.092, 0.041, 0.01);
        break;
      }
      case "cafeStrike":
        hit(146, 0.24, 0.461);
        hit(1313, 0.112, 0.173, 0.018);
        sweep(1950, 206, 0.463, 0.291, 0.034, 0.731);
        tone(185, 42, 0.714, 0.24, 0.009, true);
        break;
      case "cafeCrust":
        sweep(2031, 780, 0.147, 0.057, 0, 0.86);
        for (let i = 0; i < 7; i++)hit(689 + i * 457, 0.028, 0.059, 0.022 * i + Math.random() * 0.011);
        break;
      case "cafeRoll":
        sweep(624, 251, 0.917, 0.125, 0.014, 1.6);
        for (let i = 0; i < 11; i++) {
          const t = 0.06 + i * 0.081;
          hit(231 + 61 * (i % 3), 0.146, 0.117, t);
          hit(1351 + 113 * (i % 4), 0.028, 0.093, t + 0.053);
        }
        hit(142, 0.242, 0.23, 1.037);
        break;
      case "cafeBell":
        hit(2742, 0.11, 0.156);
        tone(1661, 1657, 0.51, 0.024, 0.012, true);
        tone(2475, 2464, 0.56, 0.023, 0.103, true);
        break;
      case "cafeClatter":
        for (let i = 0; i < 4; i++) {
          hit(2675, 0.042, 0.093, 0.057 * i);
          tone(1204 + i * 136, 1198 + i * 136, 0.129, 0.031, 0.058 * i, true);
        }
        break;
      case "cafeCheers":
        hit(1349, 0.094, 0.166);
        tone(1694, 1692, 0.284, 0.074, 0.008);
        tone(2282, 2270, 0.518, 0.032, 0.056, true);
        break;
      case "teaTable":
        hit(893, 0.061, 0.213);
        tone(307, 225, 0.105, 0.098, 0.002);
        break;
      case "answerTea":
        hit(492, 0.093, 0.28);
        tone(224, 74, 0.29, 0.14, 0, true);
        tone(1113, 868, 0.19, 0.021, 0.018);
        break;
      case "pourTea":
        sweep(1340, 2131, 1.13, 0.16);
        sweep(807, 1683, 1.26, 0.14, 0.024);
        for (let j = 0; j < 25; j++)hit(620 + Math.random() * 1290, 0.062, 0.068, j * 0.046);
        break;
      case "tap":
        hit(1640, 0.132, 0.131);
        sweep(3167, 4407, 2.89, 0.215);
        sweep(810, 1340, 2.75, 0.229, 0.073);
        for (let i = 0; i < 16; i++)hit(691 + Math.random() * 1941, 0.18, 0.089, 0.116 + i * 0.149);
        hit(3385, 0.4, 0.14, 1.24);
        hit(316, 0.156, 0.21, 2.76);
        tone(732, 1301, 0.148, 0.057, 3.11);
        break;
      case "drain":
        sweep(240, 831, 3.22, 0.166, 0, 1.79);
        for (let k = 0; k < 12; k++)tone(181 + Math.random() * 230, 560 + Math.random() * 190, 0.23, 0.061, k * 0.13);
        break;
      case "cycle":
      case "done":
        hit(491, 0.17, 0.184);
        tone(1175, 1175, 0.25, 0.067, 0.025);
        tone(kind === "done" ? 880 : 1568, kind === "done" ? 880 : 1568, 0.38, 0.069, 0.2);
        break;
      case "fabric":
        sweep(1485, 2960, 0.6, 0.26, 0.01, 0.79);
        hit(275, 0.17, 0.17, 0.33);
        hit(2826, 0.17, 0.08, 0.37);
        break;
      case "porcelain":
        tone(473, 468, 0.301, 0.086);
        tone(937, 935, 0.23, 0.031, 0.018);
        hit(595, 0.092, 0.14, 0.067);
        hit(1024, 0.092, 0.11, 0.112);
        break;
      case "ringback": {
        // Single narrow-band pulse heard through the old receiver.
        const ring = ctx.createOscillator();
        const volume = ctx.createGain();
        const at = ctx.currentTime;
        ring.frequency.value = 450;
        volume.gain.setValueAtTime(0, at);
        volume.gain.linearRampToValueAtTime(0.046 * vol, at + 0.038);
        volume.gain.setValueAtTime(0.046 * vol, at + 0.76);
        volume.gain.linearRampToValueAtTime(0, at + 0.84);
        ring.connect(volume).connect(pan);
        ring.start(at);
        ring.stop(at + 0.85);
        break;
      }
      case "phoneTap":
        tone(573, 675, 0.11, 0.056);
        tone(769, 911, 0.151, 0.045, 0.09);
        break;
      case "microwave":
        tone(1261, 1261, 0.11, 0.066, 0);
        hit(190, 0.26, 0.17, 0.03);
        tone(104, 101, 6.17, 0.077, 0.08, true);
        sweep(148, 229, 5.96, 0.12, 0.08, 2.4);
        break;
      case "tape":
        sweep(1201, 4127, 0.34, 0.214, 0, 3.3);
        for (let i = 0; i < 7; i++)hit(2570, 0.11, 0.071, 0.022 * i);
        hit(672, 0.16, 0.28, 0.16);
        tone(992, 693, 0.15, 0.05, 0.14, true);
        break;
      case "dragStep":
        // The second double drags a heel a beat behind the first.
        hit(156, 0.33, 0.174);
        tone(73, 48, 0.19, 0.046);
        sweep(1540, 560, 0.167, 0.055, 0.082, 2.8);
        break;
      case "softStep":
        hit(202, 0.26, 0.19);
        hit(1637, 0.18, 0.043, 0.06);
        tone(78, 63, 0.14, 0.041, 0.031);
        break;
      case "pursuit":
        hit(132, 0.44, 0.74);
        hit(1440 + Math.random() * 740, 0.2, 0.17, 0.073);
        hit(414, 0.34, 0.39, 0.026);
        tone(97 + Math.random() * 16, 39, 0.37, 0.23);
        sweep(1712, 3522, 0.35, 0.066, 0.057);
        break;
      case "heartbeat":
        tone(79, 36, 0.32, 0.14);
        tone(73, 42, 0.28, 0.09, 0.17);
        hit(127, 0.19, 0.13, 0.014);
        break;
      case "kettle":
        sweep(1320, 2920, 1.241, 0.031);
        hit(1612, 0.41, 0.04, 0.31);
        break;
      case "breath":
        sweep(658, 1744, 0.76, 0.11);
        sweep(1847, 580, 0.83, 0.073, 0.53);
        break;
      case "jolt":
        sweep(326, 1974, 0.91, 0.26);
        sweep(2111, 480, 0.97, 0.14, 0.68);
        hit(258, 0.31, 0.52, 0.063);
        tone(68, 34, 0.69, 0.25);
        break;
      case "linen":
        sweep(448, 1260, 1.71, 0.11, 0.24);
        sweep(1010, 403, 0.78, 0.16, 1.14);
        tone(211, 98, 0.31, 0.038, 0.88, true);
        hit(137, 0.53, 0.29, 1.33);
        break;
      case "ping":
        tone(1396, 1396, 0.233, 0.087);
        tone(1759, 1759, 0.41, 0.082, 0.127);
        tone(144, 144, 0.28, 0.05, 0.12, true);
        hit(297, 0.143, 0.21);
        break;
      case "lift":
        tone(834, 834, 1.079, 0.159);
        tone(1668, 1668, 0.64, 0.059);
        tone(661, 661, 1.403, 0.174, 0.24);
        sweep(211, 444, 1.31, 0.22, 0.51);
        break;
      case "chain":
        for (let j = 0; j < 8; j++) {
          const at = 0.077 * j + Math.random() * 0.05;
          hit(2450, 0.16, 0.139, at);
          tone(1272 + j * 124, 1179 + j * 130, 0.33, 0.051, at);
        }
        hit(183, 0.52, 0.33, 0.61);
        break;
      case "feast":
      case "glass":
      case "clink":
        for (let j = 0; j < (kind === "feast" ? 8 : 2); j++) {
          const at = (kind === "clink" ? 0.41 : 0.01) + j * (kind === "feast" ? 0.21 : 0.083);
          const base = 1328 + Math.random() * 112;
          hit(2350, 0.161, 0.154, at);
          tone(base, base, 0.92, 0.074, at);
          tone(base * 2.48, base * 2.48, 0.61, 0.049, at);
          tone(base * 3.51, base * 3.51, 0.231, 0.023, at);
        }
        break;
      case "fall":
        sweep(230, 1984, 1.29, 0.49, 0.07);
        tone(237, 29, 1.37, 0.194, 0, true);
        hit(111, 0.23, 0.32);
        break;
      case "passage":
        sweep(1277, 77, 0.69, 0.23);
        tone(102, 38, 0.76, 0.102);
        break;
      case "crack":
      case "shatter":
        hit(340, 1.32, 0.62);
        hit(73, 1.36, 0.76);
        sweep(4963, 366, 1.77, 0.136);
        tone(88, 28, 2.47, 0.27);
        for (let j = 0; j < 12; j++) {
          const delay = 0.057 * j;
          const f = 750 + Math.random() * 3000;
          tone(f, f * 0.84, 0.39, 0.074 / (1 + 0.44 * j), delay);
          hit(2800, 0.118, 0.16 / (1 + 0.35 * j), delay);
        }
        break;
      case "thunder":
        sweep(61, 127, 3.44, 0.71);
        sweep(249, 95, 2.14, 0.54, 0.63);
        hit(474, 0.66, 0.19, 0.217);
        break;
      case "howl":
        [142, 173, 283, 344, 915, 1340].forEach((f, i) => {
          tone(f, f * (i > 2 ? 0.42 : 2.43), 1.63 + i * 0.119, 0.157 - i * 0.017, 0.043 * i, true);
          sweep(f * 0.76, f * 2.46, 1.64, 0.27, 0.049 * i, 9);
        });
        sweep(801, 132, 2.57, 0.49);
        break;
      case "still":
        sweep(681, 94, 1.24, 0.237);
        tone(172, 171, 2.32, 0.093);
        tone(260, 258, 2.52, 0.053);
        break;
      case "step":
      case "run":
      case "keys":
        hit(kind === "keys" ? 310 : 148, 0.31, kind === "step" ? 0.2 : 0.46);
        hit(1800, 0.13, 0.057, 0.071);
        tone(
          kind === "keys" ? 78 : 97,
          43,
          0.21,
          kind === "step" ? 0.056 : 0.17,
        );
        if (kind === "keys") for (let k = 0; k < 3; k++) tone(2124 + 191 * k, 2080 + 191 * k, 0.31, 0.046, 0.06 * k);
        break;
      case "paneCoin":
        hit(3910, 0.044, 0.31);
        tone(2205, 2070, 0.33, 0.13);
        tone(694, 660, 0.17, 0.14);
        hit(2400, 0.06, 0.12, 0.18);
        break;
      case "paneTap":
        // A short nail and a dull resonance through the pane. Each tap
        // is scheduled by gameplay so pausing cannot play the next one.
        hit(560, 0.074, 0.235);
        tone(236, 151, 0.14, 0.156);
        tone(762, 674, 0.098, 0.053);
        break;
      case "coin":
        for (let i = 0; i < 3; i++) {
          hit(4100, 0.12, 0.36, 0.103 * i);
          tone(1699, 1581, 0.52, 0.16 / (1 + i), 0.129 * i);
          tone(3120, 3118, 0.27, 0.085, 0.128 * i);
        }
        break;
      case "alarm":
        tone(204, 58, 1.7, 0.22, 0, true);
        hit(460, 1.27, 0.29);
        break;
      case "gate":
        hit(438, 1.47, 0.47);
        tone(96, 151, 1.3, 0.16, 0, true);
        for (let i = 0; i < 5; i++) hit(1871, 0.25, 0.19, 0.126 * i);
        tone(881, 881, 0.6, 0.08, 0.7);
        break;
      case "padOff":
        hit(853, 0.076, 0.18);
        tone(436, 193, 0.34, 0.062, 0.025);
        hit(181, 0.12, 0.19, 0.056);
        break;
      case "relay":
        hit(520, 0.24, 0.37);
        tone(447, 466, 0.51, 0.11);
        tone(696, 698, 0.53, 0.09, 0.14);
        break;
      case "off":
        tone(351, 185, 0.46, 0.116);
        break;
      case "latch":
        hit(691, 0.4, 0.42);
        hit(180, 0.5, 0.47, 0.28);
        tone(352, 172, 0.38, 0.09, 0.05, true);
        break;
      case "flick":
        hit(2900, 0.18, 0.19);
        break;
      case "safe":
      case "keepsake":
        [392, 494, 659, 523].forEach((f, i) => tone(f, f, 1.44, 0.067, i * 0.18),);
        break;
      case "caught":
        hit(348, 0.81, 0.59);
        tone(221, 28, 1.38, 0.29, 0, true);
        tone(508, 92, 0.69, 0.2);
        break;
      case "pipe":
        tone(617, 591, 1.27, 0.063);
        hit(1820, 0.11, 0.18);
        break;
      case "sew":
        for (let n = 0; n < 21; n++) {
          const offset = 0.088 * n + 0.21 * (n > 7 ? 1 : 0);
          hit(320, 0.124, 0.41, offset);
          hit(2240, 0.095, 0.113, offset + 0.047);
          tone(172, 131, 0.1, 0.097, offset, true);
        }
        sweep(114, 264, 2.17, 0.29);
        hit(237, 0.31, 0.34, 2.36);
        break;
      case "kitten":
        for (let i = 1; i < 5; i++) {
          tone(488 * i, 741 * i, 0.175, 0.092 / i, 1.27);
          tone(741 * i, 418 * i, 0.48, 0.114 / i, 1.394);
        }
        sweep(1780, 1230, 0.62, 0.116, 1.3, 5);
        break;
      case "washer":
        hit(192, 0.8, 0.38);
        hit(417, 0.42, 0.24, 0.39);
        tone(55, 93, 0.64, 0.157);
        break;
      case "scooter":
        tone(761, 1332, 0.38, 0.089, 0, true);
        tone(920, 713, 0.52, 0.083, 0.24, true);
        break;
      case "office":
        for (let j = 0; j < 5; j++) {
          hit(1283, 0.12, 0.13, 0.104 * j);
          tone(220, 130, 0.084, 0.061, j * 0.104);
        }
        break;
      case "table":
        for (let j = 0; j < 3; j++) {
          hit(2068, 0.099, 0.177, 0.131 * j);
          tone(1372, 1214, 0.335, 0.04, j * 0.131);
        }
        break;
      case "bird":
        tone(1974, 2872, 0.137, 0.026);
        tone(2960, 2457, 0.23, 0.026, 0.182);
        break;
      case "wakeBuzz":
        // A short double vibration against the wood, without a ringtone.
        for (const pulseAt of [0, 0.19]) {
          hit(94, 0.155, 0.19, pulseAt);
          hit(247, 0.113, 0.088, pulseAt + 0.008);
          hit(895, 0.058, 0.032, pulseAt + 0.087);
        }
        break;
      case "phone":
        tone(1321, 1232, 0.218, 0.036);
        tone(1020, 928, 0.35, 0.056, 0.142);
        break;
      case "keysJingle":
        [1770, 1241, 921, 642].forEach((hz, i) => tone(hz, hz * 0.98, 0.96, 0.054, i * 0.12),);
        break;
      case "walls":
        hit(140, 2, 0.62);
        hit(329, 0.67, 0.42, 0.42);
        tone(55, 31, 1.2, 0.28, 0, true);
        for (let j = 0; j < 4; j++) tone(652 - j * 82, 360 - j * 50, 0.67, 0.047, j * 0.092);
        break;
      case "train":
        hit(350, 4, 0.45);
        hit(1940, 3, 0.12);
        tone(91, 50, 3.35, 0.18, 0, true);
        break;
      default:
    }
  }
  function update() {
    if (!ctx) return;
    score.update(muted);
    master.gain.setTargetAtTime(
      muted || p.mode === "pause" || p.mode === "menu" || away() ? 0 : 0.65,
      ctx.currentTime,
      0.08,
    );
    drone.gain.setTargetAtTime(
      p.extra ? 0.009 + p.warning * 0.04 : p.echoes.arrived >= 0 || p.story.kind ? 0.003 : 0.013 + p.warning * 0.031,
      ctx.currentTime,
      0.35,
    );
    rain.gain.setTargetAtTime(
      (p.extra ? p.z < 0 ? 0.061 : 0.017 : !p.story.city ? (p.story.indoors ? 0.021 : 0.031) : p.z > 165
        ? 0.009
        : p.z > 28 && p.z < 45
          ? 0.11
          : p.z < 4
            ? 0.06
            : 0.028) *
        (1 - 0.7 * p.focus),
      ctx.currentTime,
      0.32,
    );
    const morning = p.echoes.arrived >= 0;
    echoBus.gain.setTargetAtTime(
      p.extra ? 0.122 : p.region === 2 ? 0.32 : morning ? 0.049 : 0.147,
      ctx.currentTime,
      0.35,
    );
    if (p.mode !== "play" || away() || muted) return;
    const terror = (!p.extra && p.story.chase) || p.warning > 0.19;
    if (terror && p.clock > pulse) {
      pulse = p.clock + 0.85 - p.warning * 0.39;
      fx("heartbeat");
    }
    if (terror && p.clock > rasp) {
      rasp = p.clock + 2.31 + Math.random() * 1.36 - p.warning;
      fx("breath");
    }
    // Let the knock pattern and the voices carry the visits. The dawn
    // birds belong to the rented room on the other side of this chapter.
    if (p.years || p.lab) return;
    if (p.coffee !== null) {
      if (p.clock > details) {
        details = p.clock + 4.54 + Math.random() * 2.6;
        if (p.z < 0)fx("scooter", { x: p.x - 2.7, z: -5.8 });
        else if (p.coffee > 2)fx("bird", { x: p.x + 0.56, z: -3.11 });
        else fx("porcelain", { x: 2.8, z: 6.42 });
      }
      return;
    }
    if (p.studio !== null) {
      if (p.clock > details) {
        details = p.clock + 4.39 + Math.random() * 3.65;
        if (p.z > 22.6) fx("bird", { x: -1, z: 31 });
        else if (p.z > 15.51) fx("pipe", { x: 4.4, z: 20.1 });
        else if (p.z < 0) fx("scooter", { x: -3.7, z: -2.6 });
        else fx("relay", { x: 2.7, z: 10.6 });
      }
      return;
    }
    if (!p.story.city) {
      if (p.clock > details) {
        details = p.clock + 2.41 + Math.random() * 4.41;
        if (p.story.indoors && p.z > 48)fx(Math.random() < 0.5 ? "glass" : "table", { x: 98 + Math.random() * 5, z: 57 });
        else if (p.story.indoors && p.z > 6)fx(Math.random() < 0.5 ? "chain" : "pipe", { x: 100 + Math.random() * 5 - 2.5, z: p.z + 5 });
        else if (p.story.indoors)fx("kettle", { x: 101.9, z: 4.52 });
        else if (!p.story.last && Math.random() < 0.45)fx("thunder", { x: p.x + 4, z: p.z - 4 });
      }
      return;
    }
    if (p.clock > details && p.mode === "play") {
      details = p.clock + 3.35 + Math.random() * 4.84;
      if (morning) fx("bird", { x: p.x + 2, z: 180 });
      else if (p.z < 4) fx("phone", { x: 1.35, z: 0 });
      else if (p.region === 5) fx("office", { x: p.x - 2.4, z: 116.4 });
      else if (p.region >= 6) fx("table", { x: 0, z: p.region === 6 ? 140 : 155.4 });
      else if (p.region === 4) fx("keysJingle", { x: p.x - 3, z: 95 });
    }
    if (p.clock > next && !morning) {
      next = p.clock + 3 + Math.random() * 6;
      fx("pipe", { x: p.x + 5 * (Math.random() - 0.5), z: p.z + 3 });
    }
  }
  return {
    start,
    resetScene,
    update,
    fx,
    waiting: () => !muted && !!score?.waiting(),
    snapshot: () => score?.snapshot() ?? null,
    toggle() {
      muted = !muted;
      if (!muted && !ctx && p.mode !== "menu") start();
      return muted;
    },
  };
}
