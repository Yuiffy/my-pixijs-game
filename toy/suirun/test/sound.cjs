// node toy/suirun/test/sound.cjs
// Render the real score to an offline buffer. No hardware output or files.
const assert = require("node:assert/strict");
const { compile } = require("../build.cjs");
const { launch } = require("../verify-input.cjs");

const cues = [
  "jump", "flutter", "coin", "crown", "stamp", "magic", "bonk", "hit", "fall",
  "letter", "pipe", "posted", "win", "star", "peanut", "box", "cat", "splash",
  "snap", "zip", "sugar", "hot", "roar", "spring", "heart", "shoot", "throw",
  "plane", "chat", "breath", "prawn0", "prawn1", "prawn2", "firework0",
  "firework1", "firework2", "firework3", "firework4",
  "dance-tick", "dance-beat", "dance-hit", "chicken", "pig",
  "chicken-right", "pig-left", "doorbell", "opened",
  ...Array.from({ length: 8 }, (_, i) => `choir${i}`),
];

async function render(names) {
  const rate = 24000;
  const night = 63 + names.length;
  const seconds = night + 24;
  let now = 0;
  let offline;
  class QuietContext extends OfflineAudioContext {
    constructor() {
      super(2, seconds * rate, rate);
      offline = this;
    }

    get currentTime() { return now; }

    get state() { return "running"; }
  }
  window.AudioContext = QuietContext;
  window.webkitAudioContext = QuietContext;
  const { scoreAudio, unlockAudio, duckForVoice, playCue } = window.testMusic;
  unlockAudio(true);
  if (offline) throw Error("Unexpected audio context while muted");
  unlockAudio(false);
  for (let frame = 0; frame < seconds * 60; frame++) {
    now = frame / 60;
    if (now < 24) {
      const dance = now >= 20 && now < 21;
      scoreAudio(dance ? 25 : 4 * Math.floor(now / 3), dance ? "dance" : "play", false, true);
    } else if (now < 32) {
      scoreAudio(21, now < 28 ? "closed-mic" : "play", false, true);
    } else if (now < 36) {
      const mode = now >= 34 && now < 35 ? "pause" : "play";
      scoreAudio(0, mode, now < 33, now >= 34);
      if (now === 32.5 || now === 33.5) playCue("jump");
    } else if (now < 54) {
      const grade = Math.floor((now - 36) / 6) + 1;
      const step = frame % 360;
      const landing = 60 + [0, 23, 36, 49][grade];
      if (step === 60) playCue("posted");
      if (step === landing) playCue("win");
      const burst = (step - landing - 3) / 15;
      if (Number.isInteger(burst) && burst >= 0 && burst < 5) playCue(`firework${burst}`);
      scoreAudio(8, step < 60 ? "play" : "win", false, true, grade);
    } else if (now < 62) {
      // Replay the same four seconds, only changing the voice-over gain.
      scoreAudio(now < 58 ? 0 : 1, "play", false, true);
      if (now === 59) duckForVoice(2);
      if (now === 59.5) duckForVoice(0.1);
    } else if (now < night) {
      scoreAudio(0, "play", false, false);
      if (now >= 63 && Number.isInteger(now)) playCue(names[now - 63]);
    } else {
      const t = now - night;
      if (t === 10) playCue("doorbell");
      if (t === 10.75) playCue("opened");
      scoreAudio(31, t < 4 ? "porch" : t < 10 ? "home" : "goodnight", false, true);
    }
  }
  const buffer = await offline.startRendering();
  const a = buffer.getChannelData(0);
  const b = buffer.getChannelData(1);
  let peak = 0;
  for (let i = 0; i < buffer.length; i++) peak = Math.max(peak, Math.abs(a[i]), Math.abs(b[i]));
  function level(start, end, treble = false) {
    let sum = 0;
    const lo = Math.round(start * rate);
    const hi = Math.round(end * rate);
    for (let i = lo; i < hi; i++) {
      const l = treble ? a[i] - 2 * a[i - 1] + a[i - 2] : a[i];
      const r = treble ? b[i] - 2 * b[i - 1] + b[i - 2] : b[i];
      sum += l * l + r * r;
    }
    return Math.max(-110, 10 * Math.log10(sum / (2 * (hi - lo))));
  }
  function pan(name) {
    const start = rate * (63 + names.indexOf(name));
    let left = 0;
    let right = 0;
    for (let i = start; i < start + rate / 2; i++) {
      left += a[i] * a[i];
      right += b[i] * b[i];
    }
    return 10 * Math.log10(right / left);
  }
  return {
    peak,
    cues: [pan("pig-left"), pan("chicken-right"), pan("pig")],
    open: level(28.2, 32, true) - level(24.2, 28, true),
    duck: level(59.3, 60.9) - level(55.3, 56.9),
    worlds: Array.from({ length: 8 }, (_, i) => level(i * 3 + 0.3, i * 3 + 3)),
    audible: [level(24.2, 28), level(33.5, 33.6), level(35.3, 35.9)],
    muted: [level(32.2, 33), level(33.1, 33.4), level(34.2, 35)],
    endings: [36, 42, 48].map((t) => [level(t + 2, t + 4.5), level(t + 5.3, t + 6)]),
    effects: names.map((_, i) => [level(63 + i, 63.13 + i), level(63.8 + i, 64 + i)]),
    night: [[0.3, 3.9], [4.2, 9.9], [11.5, 18.5], [22.7, 24]].map(([lo, hi]) => level(night + lo, night + hi)),
  };
}

async function main() {
  const outputText = compile("music");
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => {
      Element.prototype.requestPointerLock = () => {};
      document.exitPointerLock = () => {};
      if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
    });
    await page.goto("about:blank");
    await page.addScriptTag({ content: `window.testMusic = (() => { const exports = {};\n${outputText}\nreturn exports; })();` });
    const m = await page.evaluate(render, cues);
    assert(m.peak > 0.05 && m.peak < 0.9, `Peak ${m.peak}`);
    assert(m.cues[0] < -9 && m.cues[1] > 9 && Math.abs(m.cues[2]) < 1);
    assert(m.open > 12, `Mic brightness change ${m.open} dB`);
    assert(Math.abs(m.duck + 12) < 0.5, `Voice attenuation ${m.duck} dB`);
    assert([...m.worlds, ...m.audible].every((v) => v > -46));
    assert(m.muted.every((v) => v < -80));
    m.endings.forEach(([v, tail]) => assert(v > -46 && tail < -80));
    assert(m.night.slice(0, 3).every((v) => v > -48) && m.night[3] < -80, `Epilogue ${m.night}`);
    m.effects.forEach(([v, tail], i) => assert(v > -50 && tail < -80, cues[i]));
    console.log(`PASS 8 worlds, 3 endings, epilogue, ${cues.length} effects, microphone, voice, mute and pause`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
