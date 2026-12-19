import type { Play } from "./play";
import type { LineState } from "./dream";
import { lines, type Phrase } from "./lines";
import { dist, clamp, type Point } from "./plan";

declare const speechBank:Record<Phrase, string>;
declare const scoreBank:Record<string, string>;

function decode(ctx:AudioContext, data:string) {
  const string = atob(data);
  const bytes = new Uint8Array(string.length);
  for (let i = 0; i < bytes.length; i++)bytes[i] = string.charCodeAt(i);
  return ctx.decodeAudioData(bytes.buffer);
}
function position(p:Play, q:Point) {
  return clamp(((q.z - p.z) * Math.sin(p.yaw) - (q.x - p.x) * Math.cos(p.yaw)) / (dist(p, q) + 0.3), -0.86, 0.86);
}
function fade(ctx:AudioContext, node:AudioBufferSourceNode, volume:GainNode, seconds:number) {
  const now = ctx.currentTime;
  volume.gain.cancelScheduledValues(now);
  volume.gain.setTargetAtTime(0, now, seconds * 0.25);
  node.stop(now + seconds + 0.05);
}
/** An off-line voice library. The clock determines what portion of a line
 * to resume if the user has paused, switched windows or changed outputs. */
export function radio(ctx:AudioContext, master:GainNode, room:GainNode, p:Play) {
  const decoded = new Map<string, AudioBuffer>();
  const requested = new Set<string>();
  let failures = 0;
  const load = (key:string) => {
    if (!requested.has(key)) {
      requested.add(key);
      const data = speechBank[key as Phrase] || scoreBank[key];
      if (!data) { failures++; return undefined }
      decode(ctx, data).then(buffer => decoded.set(key, buffer)).catch(() => { failures++ });
    }
    return decoded.get(key);
  };
  Object.keys(speechBank).forEach(load);
  const speak = () => {
    let active:LineState | null = null;
    let voice:AudioBufferSourceNode | null = null;
    let gain:GainNode; let pan:StereoPannerNode;
    return (line:LineState | null) => {
      const now = ctx.currentTime;
      if (line !== active) {
        if (voice)fade(ctx, voice, gain, 0.073);
        active = null; voice = null;
        if (!line) return;
        const data = load(line.id);
        if (!data) return;
        const warmup = lines[line.id].message ? 0.17 : 0;
        const offset = p.clock - line.start - warmup;
        if (offset >= data.duration - 0.005) return;
        voice = ctx.createBufferSource();
        active = line;
        voice.buffer = data;
        gain = ctx.createGain();
        gain.gain.value = 0;
        pan = ctx.createStereoPanner();
        voice.connect(gain).connect(pan).connect(master);
        if (!lines[line.id].message)pan.connect(room);
        if (line.id === "hiss") {
          const shadow = ctx.createDelay(0.5);
          shadow.delayTime.value = 0.179;
          const filter = ctx.createBiquadFilter();
          filter.type = "bandpass";
          filter.frequency.value = 1220;
          const ghost = ctx.createGain();
          ghost.gain.value = 0.54;
          const side = ctx.createStereoPanner();
          side.pan.value = -0.72;
          gain.connect(shadow).connect(filter).connect(ghost).connect(side)
.connect(master);
          ghost.connect(shadow);
        }
        voice.start(now + Math.max(0, -offset), Math.max(0, offset));
      }
      if (active && voice) {
        const source = active.person >= 0 ? p.story.people[active.person] :
          active.id === "hiss" ? p.story.shades[0] :
          p.story.last && !lines[active.id].message && active.id !== "take" && active.id !== "myReply" ? p.story.woman : active.source;
        const distance = source ? dist(p, source) : 0;
        const scale = lines[active.id].message ? 1.06 : active.id === "hiss" ? 1.17 : 0.72 + 0.53 / (1 + 0.143 * distance);
        gain.gain.setTargetAtTime(scale, now, 0.026);
        pan.pan.setTargetAtTime(source ? position(p, source) * 0.81 : 0, now, 0.058);
      }
    }
  };
  const line = speak();
  const music = () => {
    let current = "";
    let player:AudioBufferSourceNode | null = null;
    let volume:GainNode;
    let filter:BiquadFilterNode;
    return (key:string, level:number, cutoff:number, pitch:number) => {
      const t = ctx.currentTime;
      if (key !== current) {
        if (player)fade(ctx, player, volume, key === "pursuitScore" || current === "pursuitScore" ? 0.29 : 1.7);
        player = null;
        current = "";
        if (!key) return;
        const data = load(key);
        if (!data) return;
        player = ctx.createBufferSource();
        player.buffer = data;
        player.loop = true;
        current = key;
        volume = ctx.createGain();
        volume.gain.value = 0;
        filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = cutoff;
        filter.Q.value = 0.27;
        player.connect(filter).connect(volume).connect(master);
        player.playbackRate.value = pitch;
        player.start(t);
        volume.gain.setTargetAtTime(level, t, key === "pursuitScore" ? 0.1 : 0.48);
        return;
      }
      if (!player) return;
      volume.gain.setTargetAtTime(level, t, 0.196);
      filter.frequency.setTargetAtTime(cutoff, t, 0.241);
      player.playbackRate.setTargetAtTime(pitch, t, 0.45);
    };
  };
  const song = music();
  const ambient = music();
  let track = "";
  let heat = 0;
  let pause = false;
  const update = (muted:boolean) => {
    const s = p.story;
    const suspended = p.mode === "pause" || document.hidden;
    if (pause !== suspended) {
      pause = suspended;
      if (pause) {
        line(null);
        window.setTimeout(() => { if (pause)ctx.suspend().catch(() => {}); }, 1000);
      } else {
        ctx.resume().catch(() => {});
      }
    }
    if (pause) return;
    line(!muted && (p.mode === "play" || p.mode === "end") ? s.line : null);
    const dinner = s.indoors && !s.second && p.z > 28;
    const through = clamp((p.z - 46) / 5);
    const threatening = s.city && p.hunter.state === "pursue" && p.region === p.hunter.zone;
    const train = p.region === 3;
    const ending = p.echoes.arrived >= 0;
    const peaceful = s.kind || ending;
    const chasing = s.chase || threatening;
    const focused = 1 - p.focus * 0.42;
    const duck = s.line ? 0.65 : 1;
    const level = duck * focused;
    if (!s.city && !s.indoors && !s.chase)load("pursuitScore");
    if (s.indoors && p.z > 20 && !s.second)load("feastScore");
    if (s.last)load("umbrellaScore");
    let cutoff = 12800;
    let speed = 1;
    let gain = 0.24;
    if (peaceful) {
      track = "umbrellaScore";
      gain = s.kind ? 0.47 * clamp((s.introduction - 0.72) / 2.2) : 0.52;
    } else if (chasing) {
      track = "pursuitScore";
      speed = (s.last ? 1.097 : s.city ? 0.926 : 1 + s.round * 0.043) + p.warning * 0.078;
      gain = 0.64 + p.warning * 0.27;
      cutoff = 7400 + p.warning * 6300;
    } else if (dinner) {
      track = "feastScore";
      speed = 1 - clamp((p.z - 61) / 6) * 0.075;
      gain = (0.107 + 0.28 * through) * (1 - clamp(s.falling * 3));
      cutoff = 650 + 5300 * through;
    } else if (s.indoors) {
      track = "roomScore";
      gain = (0.29 + clamp(p.z / 38) * 0.18) * (s.second ? 0.87 : 1);
      speed = s.second ? 0.9 : 1;
    } else if (!s.city) {
      track = "walkScore";
      gain = 0.39;
      speed = 1 - s.round * 0.047;
    } else {
      track = train ? "" : "roomScore";
      gain = 0.194 + 0.16 * p.warning;
      speed = 1 - p.warning * 0.16;
      cutoff = 4400;
    }
    heat = gain * level;
    song(track, heat, cutoff, speed);
    if (dinner)ambient("voicesBed", (0.2 + 0.42 * through) * duck, 450 + through * 3800, 1);
    else ambient(
"wetBed",
(s.city && p.z > 29 && p.z < 45 ? 0.43 - 0.21 * s.showWeather : s.city ? 0.14 : s.indoors ? 0.18 : 0.32) * focused,
s.indoors ? 1600 : 9700,
1
);
  };
  return {
    update,
    snapshot: () => ({ key: track,
level: heat,
decoded: decoded.size,
requested: requested.size,
failures,
      voiceCount: Object.keys(speechBank).filter(id => decoded.has(id)).length,
paused: pause,
state: ctx.state }),
  };
}
