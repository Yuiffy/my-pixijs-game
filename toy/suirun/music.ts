// The first bar is the biscuit theme. The reunion turns its last gesture
// around and lets the two friends play it together.
// Each group is a beat of four sixteenths. '-' sustains and '.' breathes.
// c..b are the white keys above C4, C..B one octave higher, m/n = A3/B3.
// A slash in a chord symbol changes harmony halfway through the bar.
type Night = "porch" | "home" | "goodnight";
type Mood =
  | Night
  | "menu"
  | "play"
  | "pause"
  | "cave"
  | "closed-mic"
  | "dance"
  | "chase"
  | "boss"
  | "story"
  | "win";
type Lead = "wood" | "string" | "whistle" | "bell" | "reed";
type Song = {
  bpm: number;
  transpose: number;
  swing: number;
  lead: Lead;
  reply: Lead;
  bass: string;
  comp: string;
  drums: string;
  tune: string[];
};

const songs: Song[] = [
  {
    // 饼干王国 · 烤箱响了
    bpm: 108,
    transpose: 2,
    swing: 0.17,
    lead: "wood",
    reply: "string",
    bass: "r.....v.r.....t.",
    comp: "..2..s..1..3..u.",
    drums: "k..h..t.s..h..t.",
    tune: [
      "C e--g .a-g -e-d c---",
      "a ..c- e--g a--C -b-a",
      "d f--a .g-f -d-e f-a-",
      "G b--- d--g ..a- --..",
      "e .g-b D--b -g-e ....",
      "a .e-a C--a -e-c ....",
      "F c-f- a-C- -a-- g--f",
      "G d--- .b-- g--- ....",
      "F a--- --g- f--a .C--",
      "f g--- f--- c--- ....",
      "C e-g- .C-- ..g- e-d-",
      "A e--- ..e- -a-- --..",
      "d f--a .C-a -f-e d--f",
      "G g--b .D-b -g-d e-f-",
      "C/F e--g .a-g -f-e d-a-",
      "G/C b--g -d-- c--- ....",
    ],
  },
  {
    // 嘉嘉夜巡 · A plucked reply disappears just before the paws land.
    bpm: 106,
    transpose: -2,
    swing: 0.24,
    lead: "string",
    reply: "wood",
    bass: "r......o..v.....",
    comp: "..1..2.....s..2.",
    drums: "...t..h...t..h..",
    tune: [
      "a a... .C-b ..e- ....",
      "e g... .b-a ..e- ....",
      "F f-a- ..C- -a-. ..f-",
      "E e--- .... b... ....",
      "a ..a- .C-E -D-C ..a-",
      "d ..f- .a-C -a-f ..d-",
      "B d--. .b-- ..a- f-d-",
      "E e--- -b-- e... ....",
      "d a--f -d-- ..D- C-a-",
      "a e--c -m-- ..C- b-a-",
      "F f-a- .f.. f-a- .C..",
      "E b--- --.. .... ....",
      "a ..a- .C-b ..e- ..a-",
      "G ..g- .b-a ..d- ..g-",
      "d/E f-d- ..a- b--- .e..",
      "a a--- ..C- a... ....",
    ],
  },
  {
    // 夜摊单车 · An offbeat nylon chord beneath a sliding reed.
    bpm: 111,
    transpose: -2,
    swing: 0.04,
    lead: "reed",
    reply: "wood",
    bass: "r.....v...r..v..",
    comp: "s..3..u..1.s..3.",
    drums: "k.h..h.s..h.k.h.",
    tune: [
      "F ..a- -C-- .D-C -a-g",
      "G g--- ..d- -b-- ..g-",
      "e e--g ..b- -D-- --b-",
      "a a--- .e-- -g-- ....",
      "d ..f- -a-- .C-a -f-e",
      "G d--- .g-- .b-g -d-e",
      "C g--- -e-d c--e .g--",
      "C ---- .... ..e- f-g-",
      "F a-g- ..f- a--- C--a",
      "f g-f- ..c- f--- ..g-",
      "C e--g -b-- ..D- -b-g",
      "A e--- ..a- -e-- ....",
      "d f--a -C-- .D-C -a-f",
      "G g--b -D-- .E-D -b-g",
      "C e--g .a-g -e-d c-e-",
      "C/G g--- .b-- g--- ....",
    ],
  },
  {
    // 锅里还有吗 · Steam, chopsticks and the rim of the pan.
    bpm: 114,
    transpose: 5,
    swing: 0.09,
    lead: "wood",
    reply: "reed",
    bass: "r..r..v.r..o..v.",
    comp: "..s...2..u..3.u.",
    drums: "k.t.s..t..t.s.h.",
    tune: [
      "a a-C- .D-C a--- e-g-",
      "G g--d -g-a -g-- ..d-",
      "F f-a- ..C- D-C- -a--",
      "E b--e -e-- .... ..e-",
      "a a-a- C--D -E-D -C-a",
      "d f-f- a--C -D-C -a-f",
      "F/G a-g- f--a g--d -e-g",
      "a a--- e--a .... ....",
      "C g--- .e-g -C-- e-g-",
      "d a--- .f-a -D-- ....",
      "e g-b- .D-- e-g- .b--",
      "E b--- .e-- --.. .e-g",
      "a a-C- .D-C a--e .g-a",
      "d D-C- a--f -a-- .d-e",
      "F/E a-a- C--a b-b- e--b",
      "a a--- .e-g a--- ....",
    ],
  },
  {
    // 连麦三拍子 · Alternating the two hands is part of the melody.
    bpm: 82,
    transpose: -5,
    swing: 0.05,
    lead: "string",
    reply: "bell",
    bass: "r.......v...",
    comp: "..1.u...s...",
    drums: "k...h..t..h.",
    tune: [
      "C g--a b-C- -g--",
      "a C--D E-C- -a--",
      "d a--C D-F- -D--",
      "G b--- g--- .d-e",
      "C g--e .g-a b-C-",
      "F C--a .C-D E-F-",
      "d/G D-F- -a-- b-D-",
      "C C--- --g- ....",
      "a e-a- C--- .a-g",
      "e e-g- b--- .g-e",
      "F f-a- C--D -E-C",
      "G b--- g--- ..g-",
      "C E--D C-g- -C--",
      "F F--E C-a- -C--",
      "d/G a--C D-a- b-g-",
      "C C--- --.. ....",
    ],
  },
  {
    // 涂鸦接龙 · The missing beat is where the doodle peeks out.
    bpm: 109,
    transpose: -3,
    swing: 0.21,
    lead: "wood",
    reply: "whistle",
    bass: "r....o..v.....t.",
    comp: "..u..3.2..s..1..",
    drums: "t..h..s..t....h.",
    tune: [
      "C e--g ..C. ..e- -d-e",
      "d f--- ..a. ..d- ----",
      "F f--a ..C. C-a- g-f-",
      "G d--- ..b. .... .d-e",
      "e g.b. D--g -e-- g---",
      "a .a.C E--a -e-- a---",
      "d a--. ..D- .a-f -d-f",
      "G g--- .... .... ..b.",
      "C C--- .b-g -e.. .e..",
      "g d--- .C-g -d.. .d..",
      "F f--a .C-D C--a .g-f",
      "E e--- b--- .e.. ....",
      "a C--E ..D. ..C- -b-a",
      "D a--d ..a. ..d- --a-",
      "d/G f--a .D-C b--- .g-d",
      "C e--g ..C. .... ....",
    ],
  },
  {
    // 追光 · The whistle takes a breath before the last chorus.
    bpm: 110,
    transpose: 4,
    swing: 0.025,
    lead: "whistle",
    reply: "string",
    bass: "r.....v.r..o..v.",
    comp: "1..2..3..u.2..3.",
    drums: "k.h.s.h.k.hts.h.",
    tune: [
      "C e--- g--a -g-e d---",
      "G d--- .g-- b--- .a-g",
      "a a--- C--- .b-a g--e",
      "F f--- --a- g--- ....",
      "d d--f -a-- ..D- C-a-",
      "e e--g -b-- ..E- D-b-",
      "F a--- .C-- g-a- -g-f",
      "G g--- ---- .... ..d-",
      "e e-g- b--- -g-d e---",
      "a a-C- E--- -C-a g---",
      "F f--- a-C- -D-- .C-a",
      "G b--- ---- .g-- ....",
      "C C--- b--g -e-g a---",
      "G b--- .D-- g--- ..b-",
      "F/G C--- a--f -g-a b-D-",
      "C C--- ---- -g-- ....",
    ],
  },
  {
    // 回家吃饭 · Biscuit theme, a brief reply from the kitchen, shared cadence.
    bpm: 104,
    transpose: 2,
    swing: 0.11,
    lead: "string",
    reply: "wood",
    bass: "r.....v.r.......",
    comp: "1..2..3..s...2..",
    drums: "k..h..t.s.....h.",
    tune: [
      "C e--g .a-g -e-d c---",
      "e ..g- b--D -b-g e---",
      "F f--a .C-a -g-f e--f",
      "C g--- -e-d c--- ....",
      "a a-C- .D-C a--- e-g-",
      "G g--d -g-a -g-- ..d-",
      "F a--- .C-- f-a- -g-f",
      "E e--- b--- .... .e-g",
      "a C--E -D-C .b-a g-e-",
      "d f--- -a-- ..D- C-a-",
      "G b-D- -g-- a-g- f-d-",
      "C e--- --g- C--- ....",
      "F a--C .D-C -a-g f---",
      "f g--f -c-- .g-f c---",
      "C/G e--g .a-g -d-g b-D-",
      "C C--- -g-e c--- ....",
    ],
  },
];

// One-shot samples are built lazily from damped resonances. Their different
// decay rates give the mallet, pluck and kettle their own changing timbre.
// Nothing here downloads samples or plays before a user gesture.
type Voice = Lead | "bass" | "rim" | "drum" | "brush" | "paper";
type Lane = -1 | 0 | 1;
type SampleSpec = [
  root: number,
  seconds: number,
  noise: number,
  ...partials: [ratio: number, strength: number, decay: number][],
];
const instruments: Record<Voice, SampleSpec> = {
  string: [
    294,
    2.04,
    0.09,
    [1, 1, 2.03],
    [1.005, 0.13, 1.84],
    [2, 0.45, 1.29],
    [3.004, 0.34, 0.76],
    [4.01, 0.09, 0.39],
    [5.015, 0.16, 0.45],
    [7.04, 0.064, 0.27],
  ],
  wood: [
    440,
    1.02,
    0.04,
    [1, 1, 0.94],
    [1.003, 0.18, 0.75],
    [3.979, 0.27, 0.19],
    [9.65, 0.11, 0.095],
  ],
  bell: [
    659,
    2.32,
    0.012,
    [1, 1, 2.26],
    [2.008, 0.32, 1.09],
    [2.69, 0.17, 0.53],
    [5.27, 0.096, 0.24],
  ],
  reed: [
    392,
    1.8,
    0.094,
    [1, 1, 6],
    [2, 0.12, 2.8],
    [3, 0.25, 1.44],
    [5, 0.062, 0.67],
  ],
  whistle: [523, 1.78, 0.13, [1, 1, 9], [2, 0.064, 2.04], [3, 0.013, 0.65]],
  bass: [
    98,
    1.97,
    0.04,
    [1, 1, 1.84],
    [2, 0.55, 0.95],
    [3.01, 0.29, 0.62],
    [4, 0.071, 0.47],
  ],
  rim: [
    520,
    0.13,
    0.26,
    [1, 1, 0.084],
    [1.58, 0.56, 0.076],
    [2.54, 0.22, 0.052],
  ],
  drum: [67, 0.34, 0.048, [1, 1, 0.33], [2.16, 0.35, 0.145]],
  brush: [440, 0.15, 1],
  paper: [440, 0.26, 1, [0.53, 0.19, 0.14], [1.2, 0.092, 0.11]],
};
function sample(ctx: AudioContext, name: Voice) {
  const [root, length, dust, ...partials] = instruments[name];
  const rate = 24000;
  const buffer = ctx.createBuffer(1, Math.ceil(length * rate), rate);
  const wave = buffer.getChannelData(0);
  for (const [ratio, strength, decay] of partials) {
    const freq = (2 * Math.PI * ratio * root) / rate;
    const r = 0.001 ** (1 / (rate * decay));
    const a = 2 * r * Math.cos(freq);
    const b = r * r;
    let x = 0;
    let y = strength * Math.sin(freq);
    for (let j = 0; j < wave.length; j++) {
      const next = a * y - b * x;
      wave[j] += x;
      x = y;
      y = next;
    }
  }
  const rolloff =
    0.001 **
    (1 / (rate * (name === "brush" || name === "paper" ? length : 0.124)));
  let seed = 101;
  let fast = 0;
  let slow = 0;
  let gain = dust;
  let peak = 0;
  for (let j = 0; j < wave.length; j++) {
    seed = (seed * 16807) % 2147483647;
    fast += (seed / 1073741824 - 1 - fast) * (name === "brush" ? 0.84 : 0.42);
    slow += (fast - slow) * 0.18;
    gain *= rolloff;
    wave[j] =
      (wave[j] + gain * (fast - slow)) * Math.min(1, (wave.length - j) / 301);
    peak = Math.max(peak, Math.abs(wave[j]));
  }
  for (let j = 0; j < wave.length; j++) wave[j] *= 0.91 / peak;
  return buffer;
}

const levelGain = 1.08;
function mixer(ctx: AudioContext) {
  const master = ctx.createGain();
  master.gain.value = levelGain;
  const limit = ctx.createWaveShaper();
  limit.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i - 128) / 128),);
  master.connect(limit).connect(ctx.destination);
  const duck = ctx.createGain();
  const backing = ctx.createGain();
  const music = ctx.createGain();
  // The studio's muted microphone only colours the backing track. Keep the
  // switch, movement and recorded voices clear so the first hit reads.
  const glass = ctx.createBiquadFilter();
  glass.type = "lowpass";
  glass.Q.value = -3;
  glass.frequency.value = ctx.sampleRate / 2;
  music.gain.value = 0;
  music.connect(glass).connect(backing).connect(duck).connect(master);
  // Short, filtered early reflections. No feedback or sustained reverb tail.
  const warmth = ctx.createBiquadFilter();
  warmth.frequency.value = 2750;
  warmth.Q.value = -4;
  warmth.connect(music);
  const room = ctx.createDelay(0.25);
  room.delayTime.value = 0.113;
  const wet = ctx.createGain();
  wet.gain.value = 0.11;
  room.connect(wet).connect(warmth);
  const lanes = [-0.27, 0, 0.27].map((pos) => {
    const pan = ctx.createStereoPanner();
    pan.pan.value = pos;
    pan.connect(music);
    pan.connect(room);
    return pan;
  });
  const sides = [-0.75, 0.75].map((pos) => {
    const pan = ctx.createStereoPanner();
    pan.pan.value = pos;
    pan.connect(master);
    return pan;
  });
  return {
    ctx,
    master,
    music,
    duck,
    backing,
    glass,
    closed: false,
    lanes,
    sides,
    bank: new Map<Voice, AudioBuffer>(),
    lastCue: new Map<string, number>(),
    muted: false,
    enabled: false,
    level: -1,
    mood: "pause" as Mood,
    section: "main",
    grade: 2,
    tick: 0,
    next: 0,
    rate: 1,
    voiceUntil: 0,
    soloUntil: 0,
    chain: 0,
  };
}
type Deck = ReturnType<typeof mixer>;
let deck: Deck | undefined;
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);
function target(p: AudioParam, value: number, at: number, fade = 0.022) {
  p.cancelScheduledValues(at);
  p.setTargetAtTime(value, at, fade);
}
function mute(d: Deck, on: boolean) {
  if (d.muted === on) return;
  d.muted = on;
  target(d.master.gain, on ? 0 : levelGain, d.ctx.currentTime, 0.005);
}
export function unlockAudio(muted: boolean) {
  if (typeof window === "undefined") return;
  if (!deck || deck.ctx.state === "closed") {
    if (muted) return;
    const Driver =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Driver) return;
    try {
      deck = mixer(new Driver());
    } catch {
      return;
    }
  }
  mute(deck, muted);
  if (!muted && deck.ctx.state !== "running") deck.ctx.resume().catch(() => {});
}
export function duckForVoice(seconds: number) {
  if (!deck || !(seconds > 0) || !Number.isFinite(seconds)) return;
  const now = deck.ctx.currentTime;
  if (deck.voiceUntil >= now + seconds) return;
  deck.voiceUntil = now + seconds;
  target(deck.duck.gain, 0.25, now, 0.019);
  deck.duck.gain.setTargetAtTime(1, deck.voiceUntil, 0.105);
}

function voice(
  d: Deck,
  name: Voice,
  pitch: number,
  at: number,
  len: number,
  vol: number,
  lane?: Lane,
  slide?: number | [number, number],
  side?: StereoPannerNode,
) {
  if (!(pitch > 0) || !Number.isFinite(pitch) || !(len > 0) || !(vol > 0)) return;
  const { ctx, bank } = d;
  let data = bank.get(name);
  if (!data) {
    data = sample(ctx, name);
    bank.set(name, data);
  }
  const src = ctx.createBufferSource();
  src.buffer = data;
  const vel = ctx.createGain();
  // A source start and its automation can round to adjacent samples. The
  // default gain of one would leak a single full-volume noise transient.
  vel.gain.value = 0;
  const start = Math.max(at, ctx.currentTime);
  const root = instruments[name][0];
  const wind = name === "whistle" || name === "reed";
  const freq = src.playbackRate;
  const k = pitch / root;
  if (slide !== undefined) {
    freq.setValueAtTime(k, start);
    if (typeof slide === "number") freq.exponentialRampToValueAtTime(
        slide / root,
        start + len * (name === "drum" ? 0.18 : 0.78),
      );
    else {
      freq.exponentialRampToValueAtTime(slide[0] / root, start + len * 0.28);
      freq.exponentialRampToValueAtTime(slide[1] / root, start + len * 0.84);
    }
  } else if (wind) {
    freq.setValueAtTime(k * 0.983, start);
    freq.linearRampToValueAtTime(k, start + Math.min(0.052, len * 0.2));
    let v = 0.003;
    for (let j = 0.18; j < len; j += 0.081) {
      freq.linearRampToValueAtTime(k * (1 + v), start + j);
      v = -v;
    }
  } else freq.value = k;
  const attack = Math.min(
    len * 0.22,
    wind ? 0.024 : name === "bell" ? 0.005 : 0.0017,
  );
  vel.gain.setValueAtTime(0, start);
  vel.gain.linearRampToValueAtTime(vol, start + attack);
  vel.gain.setValueAtTime(vol, start + len * (wind ? 0.66 : 0.72));
  vel.gain.exponentialRampToValueAtTime(0.0001, start + len);
  src.connect(vel).connect(side ?? (lane === undefined ? d.master : d.lanes[1 + lane]));
  src.start(start);
  src.stop(start + len + 0.008);
}

const pitchClass: Record<string, number> = {
  m: -3,
  n: -1,
  c: 0,
  d: 2,
  e: 4,
  f: 5,
  g: 7,
  a: 9,
  b: 11,
  C: 12,
  D: 14,
  E: 16,
  F: 17,
  G: 19,
  A: 21,
  B: 23,
};
const chords: Record<string, number[]> = {
  C: [0, 4, 7, 14],
  d: [2, 5, 9, 12],
  D: [2, 6, 9, 12],
  e: [4, 7, 11, 14],
  E: [4, 8, 11, 14],
  F: [5, 9, 12, 16],
  f: [5, 8, 12, 14],
  G: [7, 11, 14, 17],
  g: [7, 10, 14, 17],
  A: [9, 13, 16, 19],
  a: [9, 12, 16, 19],
  B: [11, 14, 17, 21],
};
const bossTune = [
  "a a... e-a- C--b a--e",
  "E b... e-b- .e-b e---",
  "a a-C- e-a- C-E- D-C-",
  "d D--- -a-f d-a- --..",
  "F f--a C-a- -g-f .a-C",
  "d D-a- -f-d ..f- a---",
  "E b-b- ..e- b-b- .e--",
  "a/E C-b- a-e- e--- ....",
];
// Three answers to the same opening. Landing low gets a warm little
// guitar cadence. At the tip the bell reaches a fifth higher and rings out.
const endings = [
  ["C e-g- a-g- .e-- g---", "F/C a-g- f-e- c--- ...."],
  ["C e-g- a-g- .C-- E--D", "F/C C--- --g- C--- ...."],
  ["C e-g- a-g- C-E- G---", "F/C A-G- E-D- C--- ...."],
];
const fight = {
  bass: "r..v..r.r..v..o.",
  comp: "..1.u..1..3.u...",
  drums: "k.t.s..tk.hts.h.",
};
const finish = {
  bass: "r.....v.r.......",
  comp: "s..2..3.s.......",
  drums: "k...t...s.......",
};

// Leave the drums in the street. The plucked notes spell out the same
// D-major chord as the kitchen bell, one string at a time.
const night = {
  porch: {
    bpm: 68,
    tune: [
      "F a--- g-e- d--- c---",
      "C ..e- g--- ---- ..e-",
      "d f--- ..a- c--- d---",
      "G g--- d--- .... ..g-",
      "a a--- ..e- c--- e-g-",
      "e b--- g--- e--- ....",
      "F f--e d--- ..c- a---",
      "G g--- ---- .... d-e-",
    ],
  },
  home: {
    bpm: 76,
    tune: [
      songs[0].tune[0],
      songs[0].tune[1],
      "F a--- g--- e--d c---",
      "C e--- ---- .... c-e-",
      "d f--- a--- ..g- f---",
      "e e--- g--- ---- ....",
      "F d-e- f--- a--- g---",
      "C c--- ---- .... ..e-",
    ],
  },
  goodnight: {
    bpm: 64,
    tune: [
      "C .... g--- ..e- d---",
      "F ..a- g--- e--- c---",
      "C c--- ---- ---- ....",
    ],
  },
};
function isNight(mood: Mood): mood is Night {
  return mood === "porch" || mood === "home" || mood === "goodnight";
}
function nightNote(d: Deck, mood: Night, unit: number) {
  const { tick, next: at } = d;
  const { tune } = night[mood];
  const index = Math.floor(tick / 16);
  // Only the first turn back to the house quotes the biscuit theme. If the
  // player lingers here, the guitar keeps playing its four-bar answer.
  const bar = mood === "home" && index >= 4 ? 4 + (index % 4) : index % tune.length;
  const step = tick % 16;
  const [symbol, ...parts] = tune[bar].split(" ");
  const line = parts.join("");
  const chord = chords[symbol];
  const key = 60 + songs[0].transpose;
  const last = mood === "goodnight" && bar === tune.length - 1;
  if (mood === "goodnight" && tick < 4) return;
  const quote = mood === "home" && bar < 2;
  const note = pitchClass[line[step]];
  if (note !== undefined) {
    let count = 1;
    while (line[step + count] === "-") count++;
    const len = Math.min(2, unit * count + 0.18);
    voice(d, quote ? "wood" : "string", hz(key + note), at, len, quote ? 0.119 : 0.142, 0);
    if (last || (mood === "porch" && step === 0 && bar % 2 === 0)) {
      voice(d, "bell", hz(key + note + 12), at + 0.03, len, last ? 0.055 : 0.038, 1);
    }
  }
  if (last) {
    if (step === 0) {
      [0, 2, 1].forEach((i, j) => {
        voice(d, "string", hz(key - 12 + chord[i]), at + 0.061 * j, 2.25, 0.09, -1);
      });
    }
    return;
  }
  if (step === 0) voice(d, "bass", hz(key - 24 + chord[0]), at, 1.46, 0.104, 0);
  if (step === 4 || step === 10 || (step === 14 && bar % 2 === 0)) {
    const tone = chord[step === 4 ? 2 : step === 10 ? 1 : 3];
    voice(d, "string", hz(key - 12 + tone), at + 0.014, unit * 6, 0.104, -1);
  }
}

function musicNote(d: Deck, song: Song, at: number, unit: number) {
  const { mood, tick, level } = d;
  // The dancer sets the tempo. Leave the pulse to the on-stage metronome.
  if (mood === "dance") {
    if (tick % 8 === 0) {
      voice(d, "string", hz(48), at, 1.25, 0.095, -1);
      voice(d, "string", hz(55), at + 0.032, 1.09, 0.072, 1);
    }
    return;
  }
  const win = mood === "win";
  const boss = mood === "boss";
  const rush = boss || mood === "chase";
  const dim = mood === "story" || mood === "cave";
  const soft = mood === "menu" || dim;
  const beat = boss ? fight : win ? finish : song;
  const tune = boss ? bossTune : win ? endings[d.grade - 1] : song.tune;
  const len = beat.bass.length;
  const bar = Math.floor(tick / len) % tune.length;
  const step = tick % len;
  const [harmony, ...notes] = tune[bar].split(" ");
  const line = notes.join("");
  const symbol = harmony.split("/");
  const root = 60 + song.transpose;
  const h = chords[(step < len / 2 ? symbol[0] : symbol[1]) || symbol[0]];
  const bridge = bar >= 8 && bar < 12;
  const last = bar % 4 === 3;
  const duet = song === songs[4];
  const answer = duet ? bar % 2 === 1 : bar >= 4 && bar < 8;
  const pos = at + (step % 2 ? unit * song.swing : 0);

  // Give the response to the other player. A bell only doubles cadences.
  const note = pitchClass[line[step]];
  if (note !== undefined && (win || pos >= d.soloUntil) && (!dim || step % 4 === 0)) {
    let count = 1;
    while (line[step + count] === "-") count++;
    if (step + count === len) {
      const following = tune[(bar + 1) % tune.length]
        .split(" ")
        .slice(1)
        .join("");
      while (following[step + count - len] === "-") count++;
    }
    const instrument = win
      ? d.grade === 1 ? "string" : "bell"
      : dim
        ? mood === "cave"
          ? "bell"
          : "string"
        : boss
          ? "reed"
          : answer
            ? song.reply
            : bridge && level % 4 === 2
              ? "wood"
              : song.lead;
    const wind = instrument === "reed" || instrument === "whistle";
    const loud = wind
      ? 0.085
      : instrument === "string"
        ? 0.168
        : instrument === "bell"
          ? 0.094
          : 0.145;
    const weight = step % 4 === 0 ? 1 : step % 2 ? 0.79 : 0.93;
    const duration = unit * count * (rush ? 0.81 : wind ? 1.04 : 1.13);
    voice(
      d,
      instrument,
      hz(root + note),
      pos,
      Math.max(duration, dim ? 0.56 : 0.12),
      loud * weight,
      duet ? (answer ? 1 : -1) : 0,
    );
    if (!soft && !boss && (win || bar === 12 || bar === 15) && step === 0) {
      voice(
        d,
        win ? "wood" : "bell",
        hz(root + note + (win ? 0 : 12)),
        pos + 0.011,
        unit * 4,
        win ? 0.107 : 0.046,
        1,
      );
    }
    if (win && d.grade === 3 && bar === 1 && step === 8) {
      voice(d, "bell", hz(root + 24), pos + 0.036, unit * 6, 0.055, -1);
    }
  }

  // Plucked chord voicings stay below the lead, with a tiny up/down rake.
  const strum = dim
    ? step === 0 || step === len / 2
      ? "s"
      : "."
    : beat.comp[step];
  const pick = (i: number, delay: number, vol: number, duration: number) => {
    const n = h[i];
    const midi = root + n - (n >= 15 ? 24 : 12);
    voice(d, "string", hz(midi), pos + delay, duration, vol, -1);
  };
  if (strum === "s" || strum === "u") {
    for (let i = 0; i < 3; i++) pick(
        strum === "s" ? i : 2 - i,
        0.008 + i * 0.014,
        dim ? 0.057 : 0.064,
        unit * (dim ? 6 : rush ? 1.55 : 2.7),
      );
  } else if (strum !== ".") {
    pick(Number(strum) - 1, 0.013, 0.099, unit * (bridge ? 5 : 3));
  }
  const bass = beat.bass[step];
  if (bass !== "." && (!dim || step === 0) && !(last && step >= len - 3)) {
    const part =
      bass === "r"
        ? 0
        : bass === "o"
          ? 12
          : bass === "t"
            ? h[1] - h[0]
            : h[2] - h[0];
    const midi = root - 24 + h[0] + part;
    voice(
      d,
      "bass",
      hz(midi),
      pos,
      unit * (rush ? 2 : soft ? 4 : 3.3),
      bass === "r" ? 0.183 : 0.126,
      0,
    );
  }
  if (dim || (mood === "menu" && step % 4 !== 0)) return;

  // Ghost notes leave the ends of phrases open. The chase uses a rolling
  // rim sound while the bridge drops the beat to half-time.
  const beatSound = beat.drums[step];
  const amount = soft ? 0.41 : bridge ? 0.63 : 1;
  if ((!bridge || step % 4 === 0) && (!last || step < len - 3)) {
    if (beatSound === "k") voice(d, "drum", 121, pos, 0.28, 0.147 * amount, 0, 59);
    if (beatSound === "s") voice(d, "paper", 553, pos + 0.008, 0.139, 0.124 * amount, 1);
    if (beatSound === "t") voice(
        d,
        "rim",
        step % 4 === 0 ? 446 : 563,
        pos + 0.013,
        0.09,
        0.065 * amount,
        1,
      );
    if (beatSound === "h") voice(d, "brush", 539, pos + 0.002, 0.082, 0.069 * amount, 1);
  }
  if (rush && step % 4 === 2) voice(d, "rim", 359, pos, 0.098, 0.055, 1);
  if (last && !win && step === len - 2) voice(d, "brush", 293, pos, 0.17, 0.105, -1);
}
function accompaniment(mood: Mood) {
  switch (mood) {
    case "pause":
      return 0;
    case "story":
      return 0.54;
    case "closed-mic":
      return 0.76;
    case "cave":
      return 0.76;
    case "menu":
      return 0.72;
    case "win":
      return 0.93;
    default:
      return 1;
  }
}
function theme(level: number) {
  return (
    songs[Math.min(songs.length - 1, Math.max(0, Math.floor(level / 4)))] ||
    songs[0]
  );
}
export function scoreAudio(
  level: number,
  mood: Mood,
  muted: boolean,
  music: boolean,
  flagGrade = 0,
) {
  const d = deck;
  if (!d) return;
  mute(d, muted);
  const now = d.ctx.currentTime;
  const enabled = !muted && music && mood !== "pause";
  const song = theme(level);
  // Pausing a boss or coda should not restart it from its first note.
  const section = mood === "pause" ? d.section
    : isNight(mood) || mood === "menu" || mood === "boss" || mood === "win" ? mood : "main";
  const reset = level !== d.level || section !== d.section;
  if (reset) {
    d.grade = flagGrade === 1 || flagGrade === 3 ? flagGrade : 2;
    d.tick = mood === "menu" ? song.bass.length * 8 : 0;
    d.rate = 1;
  }
  if (reset || d.enabled !== enabled) d.next = now + 0.016;
  if (reset || d.enabled !== enabled || d.mood !== mood) {
    const closed = mood === "closed-mic";
    if (mood !== "pause" && d.closed !== closed) {
      // An exponential sweep makes low registers reappear first. Finish at
      // Nyquist (bypass), without restarting the phrase under the player.
      const cutoff = d.glass.frequency;
      const open = d.ctx.sampleRate / 2;
      if (cutoff.cancelAndHoldAtTime) cutoff.cancelAndHoldAtTime(now);
      else cutoff.cancelScheduledValues(now);
      cutoff.setValueAtTime(d.closed ? 510 : open, now);
      cutoff.exponentialRampToValueAtTime(
        closed ? 510 : open,
        now + (reset ? 0.015 : 0.092),
      );
      d.closed = closed;
    }
    target(
      d.music.gain,
      enabled ? accompaniment(mood) : 0,
      now,
      enabled ? 0.046 : 0.014,
    );
  }
  d.mood = mood;
  d.section = section;
  d.level = level;
  d.enabled = enabled;
  if (!enabled) return;
  // Wait out missed beats after a tab suspension. Never flush a backlog.
  if (d.next < now - 0.12) {
    d.next = now + 0.012;
    d.tick = Math.ceil(d.tick / 4) * 4;
  }
  if (isNight(mood)) {
    while (d.next <= now + 0.104) {
      if (mood === "goodnight" && d.tick >= night.goodnight.tune.length * 16) return;
      // At a full run it takes about two seconds to reach the bell.
      // Recall 1-1 at its original speed, then ease back to walking tempo.
      const extra = mood === "home" ? Math.min(32, Math.max(0, 24 - d.tick) * 4) : 0;
      const unit = 15 / (night[mood].bpm + extra);
      nightNote(d, mood, unit);
      d.tick++;
      d.next += unit;
    }
    return;
  }
  const pace =
    mood === "boss"
      ? 1.17
      : mood === "chase"
        ? 1.11
        : mood === "cave"
          ? 0.91
          : mood === "story"
            ? 0.88
            : 1;
  const bpm = mood === "win" ? 120 : mood === "boss" ? 106 : song.bpm;
  while (d.next <= now + 0.104) {
    if (mood === "win" && d.tick >= 32) return;
    d.rate += (pace - d.rate) * 0.28;
    const unit = 15 / (bpm * d.rate);
    musicNote(d, song, d.next, unit);
    d.tick++;
    d.next += unit;
  }
}

export function playNotes(pitches: number[], length = 0.075) {
  const d = deck;
  if (!d || d.muted || !Number.isFinite(length) || length <= 0) return;
  const now = d.ctx.currentTime;
  const key = `notes-${pitches[0]}`;
  if (now - (d.lastCue.get(key) ?? -1) < 0.024) return;
  d.lastCue.set(key, now);
  pitches.forEach((pitch, i) => {
    voice(
      d,
      pitch > 925 ? "bell" : "wood",
      pitch,
      now + i * length,
      length * 2.19 + 0.028,
      0.143,
    );
  });
}
const accents: Record<string, number[]> = {
  crown: [7, 12, 16, 19],
  magic: [0, 4, 7, 14, 16],
  letter: [7, 16, 14, 12],
  posted: [4, 7, 9, 7, 12],
  star: [12, 19, 24],
  heart: [4, 12],
  spring: [0, 7, 12],
};
export function playCue(cue: string) {
  const d = deck;
  if (!d || d.muted) return;
  const now = d.ctx.currentTime;
  const gap = now - (d.lastCue.get(cue) ?? -2);
  if (gap < (cue === "coin" ? 0.052 : cue === "sugar" ? 0.08 : 0.033)) return;
  d.lastCue.set(cue, now);
  const side = cue.endsWith("-left")
    ? d.sides[0]
    : cue.endsWith("-right")
      ? d.sides[1]
      : undefined;
  if (side) cue = cue.slice(0, cue.lastIndexOf("-"));
  const sound = (
    name: Voice,
    pitch: number,
    delay: number,
    length: number,
    level: number,
    slide?: number | [number, number],
  ) => voice(d, name, pitch, now + 0.003 + delay, length, level, undefined, slide, side);
  const key = 60 + theme(d.level).transpose;
  if (cue === "doorbell") {
    sound("wood", hz(key + 4), 0, 0.11, 0.08);
    sound("bell", hz(key + 16), 0.008, 0.58, 0.118);
    sound("bell", hz(key + 12), 0.22, 0.55, 0.117);
    return;
  }
  if (cue === "opened") {
    sound("rim", 409, 0, 0.077, 0.068, 228);
    sound("paper", 321, 0.013, 0.26, 0.155, [451, 259]);
    sound("brush", 498, 0.099, 0.128, 0.135, 325);
    sound("paper", 239, 0.211, 0.32, 0.138, [320, 216]);
    return;
  }
  // Drop the melody under the player's own notes. Keep the bass audible so
  // the harmony continues across missed notes and the audience's answer.
  const singing = /^choir[0-7]$/.test(cue);
  if (singing || cue === "pig" || cue === "chicken") {
    d.soloUntil = now + (singing ? 0.52 : 0.28);
    target(d.backing.gain, singing ? 0.78 : 0.56, now, 0.012);
    d.backing.gain.setTargetAtTime(1, d.soloUntil - 0.06, 0.083);
  }
  const scale = (notes: number[], amp: number, step: number) => {
    notes.forEach((n, i) => sound(
        i === notes.length - 1 ? "bell" : "wood",
        hz(key + n),
        step * i,
        Math.max(step * 2.5, 0.194),
        amp,
      ),);
  };
  if (singing) {
    const i = Number(cue.slice(-1));
    const lead = [7, 9, 12, 16, 14, 9, 7, 12][i];
    const reply = [4, 4, 7, 12, 9, 4, 2, 7][i];
    const length = i === 7 ? 0.56 : 0.29;
    sound("wood", hz(key + lead), 0, 0.145, 0.093);
    sound("whistle", hz(key + lead), 0.012, length, 0.075);
    sound("reed", hz(key + reply), 0.039, length * 0.86, 0.047);
    if (i === 7) sound("bell", hz(key + 24), 0.058, 0.38, 0.066);
    return;
  }
  if (Array.isArray(accents[cue])) {
    if (cue === "letter") sound("paper", 300, 0, 0.26, 0.18);
    if (cue === "posted") {
      sound("drum", 170, 0, 0.18, 0.18, 102);
      sound("paper", 490, 0.028, 0.16, 0.137, 264);
      // Let the coda carry the melody when music is enabled.
      if (d.enabled) return;
    }
    scale(
      accents[cue],
      0.144,
      cue === "star" ? 0.032 : cue === "posted" ? 0.083 : 0.064,
    );
    return;
  }
  switch (cue) {
    case "dance-tick":
      sound("rim", 751, 0, 0.073, 0.174);
      sound("brush", 494, 0.007, 0.075, 0.137);
      break;
    case "dance-beat":
      sound("wood", 392, 0, 0.129, 0.167);
      sound("drum", 141, 0.008, 0.181, 0.159, 74);
      break;
    case "dance-hit":
      sound("paper", 583, 0, 0.124, 0.181);
      sound("paper", 695, 0.021, 0.082, 0.125);
      sound("bell", 1046, 0.024, 0.169, 0.062);
      break;
    case "chicken":
      sound("brush", 354, 0, 0.071, 0.116);
      sound("reed", 366, 0.011, 0.232, 0.092, [621, 328]);
      sound("whistle", 726, 0.023, 0.206, 0.049, [1244, 651]);
      break;
    case "pig":
      sound("paper", 245, 0.004, 0.176, 0.139);
      sound("reed", 211, 0, 0.149, 0.108, [312, 173]);
      sound("reed", 190, 0.146, 0.162, 0.083, [248, 133]);
      sound("wood", 438, 0.15, 0.106, 0.056, 305);
      break;
    case "plane":
      sound("paper", 165, 0, 0.355, 0.117, 502);
      sound("whistle", hz(key + 4), 0.025, 0.36, 0.076, [
        hz(key + 12),
        hz(key + 19),
      ]);
      sound("brush", 261, 0.248, 0.154, 0.087, 622);
      break;
    case "chat":
      sound("wood", 311, 0, 0.121, 0.172, hz(key + 12));
      sound("rim", 690, 0.026, 0.059, 0.071);
      sound("wood", hz(key + 16), 0.079, 0.16, 0.145, hz(key + 19));
      break;
    case "breath":
      sound("brush", 218, 0, 0.212, 0.092, 278);
      sound("brush", 183, 0.066, 0.251, 0.126, 162);
      sound("brush", 144, 0.17, 0.373, 0.109, 124);
      sound("brush", 167, 0.29, 0.355, 0.081, 109);
      break;
    case "prawn0":
    case "prawn1":
    case "prawn2": {
      // A springy tap, a pitched rebound and an answer from the other side.
      const pitch = hz(key + [7, 12, 16][Number(cue.slice(-1))]);
      sound("rim", pitch * 1.58, 0, 0.08, 0.164);
      sound("wood", pitch * 0.72, 0.008, 0.112, 0.195, pitch);
      sound("string", pitch * 1.5, 0.102, 0.24, 0.137);
      break;
    }
    case "firework0":
    case "firework1":
    case "firework2":
    case "firework3":
    case "firework4": {
      const i = Number(cue.slice(-1));
      const pitch = hz(key + [12, 16, 19, 21, 24][i]);
      sound("paper", 386 + i * 78, 0, 0.114, 0.105, 242);
      sound("brush", 624 - i * 63, 0.046, 0.135, 0.087);
      if (!d.enabled) sound("bell", pitch, 0.017, 0.235, 0.108);
      break;
    }
    case "jump":
      sound("wood", 318, 0, 0.112, 0.145, 543);
      sound("brush", 349, 0.01, 0.076, 0.09);
      break;
    case "flutter":
      sound("paper", 393, 0, 0.109, 0.131, 759);
      sound("paper", 497, 0.054, 0.11, 0.11, 310);
      sound("bell", hz(key + 12), 0.035, 0.16, 0.086, hz(key + 19));
      break;
    case "coin": {
      const notes = [7, 9, 12, 16, 19, 16, 12, 9];
      d.chain = gap > 0.56 ? 0 : (d.chain + 1) % notes.length;
      const p = hz(key + notes[d.chain]);
      sound("bell", p, 0, 0.166, 0.126);
      sound("rim", p * 0.77, 0, 0.046, 0.067);
      break;
    }
    case "stamp":
      sound("paper", 490, 0, 0.115, 0.22);
      sound("drum", 165, 0.018, 0.24, 0.24, 83);
      sound("rim", 713, 0.049, 0.11, 0.117);
      break;
    case "box":
      sound("rim", 346, 0, 0.11, 0.185);
      sound("drum", 215, 0.042, 0.16, 0.189, 128);
      sound("paper", 277, 0.069, 0.194, 0.153);
      break;
    case "bonk":
      sound("wood", 300, 0, 0.144, 0.217, 157);
      sound("rim", 472, 0, 0.076, 0.123);
      break;
    case "hit":
      sound("paper", 295, 0, 0.186, 0.19);
      sound("bass", 190, 0, 0.211, 0.234, 84);
      sound("string", 298, 0.025, 0.128, 0.138, 172);
      break;
    case "fall":
      sound("reed", 476, 0, 0.42, 0.127, [546, 138]);
      sound("drum", 144, 0.379, 0.181, 0.142, 71);
      break;
    case "pipe":
      sound("wood", 536, 0, 0.273, 0.127, [340, 144]);
      sound("wood", 311, 0.079, 0.246, 0.116, 163);
      sound("brush", 263, 0.114, 0.166, 0.093);
      break;
    case "win":
      sound("drum", 148, 0, 0.244, 0.17, 75);
      sound("bell", hz(key + 7), 0.004, 0.45, 0.105);
      if (!d.enabled) scale([4, 7, 9, 12], 0.143, 0.076);
      break;
    case "peanut":
      sound("rim", 825, 0, 0.046, 0.195);
      sound("paper", 620, 0.013, 0.093, 0.138);
      sound("rim", 546, 0.056, 0.073, 0.172);
      sound("wood", 406, 0.051, 0.091, 0.089, 569);
      break;
    case "cat":
      sound("reed", 435, 0, 0.305, 0.107, [685, 368]);
      sound("whistle", 864, 0.012, 0.276, 0.037, [1300, 736]);
      break;
    case "splash":
      sound("paper", 274, 0, 0.28, 0.202, 476);
      [0, 0.057, 0.149].forEach((t, i) => sound("wood", 190 + 97 * i, t, 0.116, 0.119, 440 + 184 * i),);
      break;
    case "snap":
      sound("paper", 780, 0, 0.067, 0.184);
      sound("rim", 1467, 0.009, 0.059, 0.149);
      sound("bell", 1380, 0.015, 0.155, 0.088);
      break;
    case "zip":
      sound("brush", 172, 0, 0.242, 0.106, 706);
      for (let i = 0; i < 7; i++) sound("rim", 321 + i * 103, i * 0.026, 0.05, 0.092);
      break;
    case "sugar":
      sound("paper", 690, 0, 0.143, 0.121);
      scale([7, 12, 16, 19, 24], 0.104, 0.045);
      break;
    case "hot":
      sound("brush", 222, 0, 0.287, 0.128, 550);
      sound("paper", 302, 0.094, 0.17, 0.135, 430);
      sound("wood", 460, 0.213, 0.09, 0.103, 820);
      break;
    case "roar":
      sound("bass", 103, 0, 0.45, 0.237, [130, 71]);
      sound("reed", 156, 0.023, 0.41, 0.107, [199, 104]);
      sound("paper", 160, 0.04, 0.337, 0.131);
      break;
    case "shoot":
    case "throw":
      sound("wood", 705, 0, 0.089, 0.115, 377);
      sound("brush", 370, 0, 0.078, 0.07);
      break;
    default:
      sound("rim", 623, 0, 0.053, 0.08);
      break;
  }
}
