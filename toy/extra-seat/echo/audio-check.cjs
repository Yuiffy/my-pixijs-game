// No real audio or assets. Advance wall time and the audio clock separately:
// a suspended context also freezes the scheduled stop of a fading voice.
const assert = require("node:assert/strict");
const { createRequire } = require("node:module");
const path = require("node:path");
const { runInNewContext } = require("node:vm");

module.exports = function checkAudio(script) {
  const nodes = [];
  const started = [];
  const decodes = [];
  const completions = [];
  const timers = new Map();
  let contexts = 0;
  let now = 0;
  let timer = 0;
  let ctx;
  function node(kind) {
    const n = {
      kind,
      edges: new Set(),
      connect(to) { this.edges.add(to); return to; },
      disconnect() { this.edges.clear(); },
      start(at = 0, offset = 0) {
        this.at = at;
        this.offset = offset;
        this.until = Infinity;
        started.push(this);
      },
      stop(at) { this.until = at; },
    };
    for (const key of ["gain", "delayTime", "pan", "threshold", "ratio", "frequency", "Q", "playbackRate"]) {
      n[key] = {
        value: 0,
        setTargetAtTime(value) { this.target = value; },
        setValueAtTime() {},
        cancelScheduledValues() {},
        linearRampToValueAtTime() {},
        exponentialRampToValueAtTime() {},
      };
    }
    nodes.push(n);
    return n;
  }
  class SilentContext {
    constructor() {
      contexts++;
      ctx = this;
      this.state = "running";
      this.currentTime = 0;
      this.sampleRate = 48000;
      this.destination = node("output");
    }
    createBuffer() { return { getChannelData: () => [] }; }
    createGain() { return node("gain"); }
    createDelay() { return node("delay"); }
    createBufferSource() { return node("buffer"); }
    createOscillator() { return node("oscillator"); }
    createBiquadFilter() { return node("filter"); }
    createDynamicsCompressor() { return node("compressor"); }
    createStereoPanner() { return node("pan"); }
    suspend() { this.state = "suspended"; return Promise.resolve(); }
    resume() { this.state = "running"; return Promise.resolve(); }
    decodeAudioData(bytes) {
      const id = Buffer.from(bytes).toString();
      decodes.push(id);
      // Complete on the next tick so a superseded request can finish late.
      return {
        then(fn) { completions.push(() => fn({ id, duration: 6 })); return this; },
        catch() { return this; },
        finally(fn) { completions.push(fn); },
      };
    }
  }
  const document = { hidden: false, body: { dataset: {} } };
  const window = {
    location: { protocol: "test:" },
    setTimeout(fn, ms) { timers.set(++timer, { fn, due: now + ms }); return timer; },
    clearTimeout(id) { timers.delete(id); },
  };
  const box = { exports: {} };
  const scoreBank = { walkScore: "walkScore", wetBed: "wetBed", pursuitScore: "pursuitScore", umbrellaScore: "umbrellaScore" };
  runInNewContext(script, {
    module: box,
    exports: box.exports,
    console,
    performance,
    window,
    document,
    AudioContext: SilentContext,
    scoreBank,
    atob: key => key,
    speechBank: new Proxy({}, { get: (_, key) => (scoreBank[key] ? undefined : key) }),
  });
  const { Play, audio } = box.exports;
  const p = new Play();
  let background = false;
  const sound = audio(p, () => background || document.hidden);
  p.story.restore({ chapter: "date", round: 0, messages: ["home", "one"] });
  p.reset();
  function advance(ms) {
    const end = now + ms;
    if (p.mode === "play" && !document.hidden && !background) p.clock += ms / 1000;
    const move = time => {
      if (ctx?.state === "running") ctx.currentTime += (time - now) / 1000;
      now = time;
    };
    for (const [id, event] of [...timers].sort((a, b) => a[1].due - b[1].due)) {
      if (event.due > end || !timers.delete(id)) continue;
      move(event.due);
      event.fn();
    }
    move(end);
    for (const finish of completions.splice(0)) finish();
    sound.update();
  }
  function connected(source, seen = new Set()) {
    if (source === ctx.destination) return true;
    if (seen.has(source)) return false;
    seen.add(source);
    return [...source.edges].some(n => connected(n, seen));
  }
  const sources = id => started.filter(n => n.buffer?.id === id);
  function checkVoice(id, offset) {
    const live = sources(id).filter(n => n.at <= ctx.currentTime && n.until > ctx.currentTime && connected(n));
    assert.equal(live.length, 1, id);
    assert(Math.abs(live[0].offset - offset) < 1e-6, id);
  }
  const say = id => { p.story.line = { id, person: -1, start: p.clock }; };
  const pause = () => { p.mode = "pause"; advance(0); };
  const resume = () => { sound.start(); p.mode = "play"; advance(0); };
  p.mode = "menu";
  sound.toggle();
  sound.toggle();
  assert.equal(contexts, 0);
  sound.toggle();
  sound.start();
  sound.resetScene();
  p.mode = "play";
  say("firstRumor");
  advance(600);
  assert.equal(contexts, 0);
  assert.equal(decodes.length, 0);
  sound.toggle();
  advance(0);
  advance(10);
  checkVoice("firstRumor", 0.61 - 0.17);

  // The first pause timer would fire 12 ms into the next fade.
  pause();
  advance(850);
  resume();
  advance(138);
  pause();
  advance(12);
  assert.equal(ctx.state, "running");
  advance(990);
  assert.equal(ctx.state, "suspended");
  resume();
  checkVoice("firstRumor", 0.748 - 0.17);
  assert.equal(timers.size, 0);

  say("hiss");
  advance(0);
  advance(20);
  document.hidden = true;
  advance(60);
  document.hidden = false;
  advance(0);
  for (let i = 0; i < 8; i++) {
    sound.toggle();
    advance(0);
    advance(30);
    sound.toggle();
    advance(0);
    checkVoice("hiss", 0.02 + (i + 1) * 0.03);
  }
  const delay = nodes.filter(n => n.kind === "delay" && n.delayTime.value === 0.179);
  assert.equal(delay.length, 1);
  assert.equal(sources("walkScore").length, 1);
  assert.equal(sources("wetBed").length, 1);
  assert.equal(decodes.filter(id => id === "hiss").length, 1);
  assert.equal(timers.size, 0);

  // A fresh scene can use the decoded score, never the old voice or delay.
  pause();
  advance(850);
  sound.resetScene();
  say("flowerPrivate");
  resume();
  say("benchPhone");
  advance(200);
  advance(20);
  assert.equal(ctx.state, "running");
  assert(!connected(delay[0]));
  assert.equal(sources("flowerPrivate").length, 0);
  checkVoice("benchPhone", 0.2);
  assert.equal(decodes.filter(id => id === "walkScore").length, 1);
  assert.equal(timers.size, 0);
  document.hidden = true;
  advance(0);
  advance(1050);
  sound.start();
  advance(0);
  assert.equal(ctx.state, "suspended");
  document.hidden = false;
  say("hiss");
  advance(0);
  const lastDelay = nodes.find(n => n.kind === "delay" && n.delayTime.value === 0.179 && connected(n));
  assert(lastDelay);
  advance(6000);
  p.story.line = null;
  advance(1000);
  assert(connected(lastDelay));
  advance(1300);
  assert(!connected(lastDelay));

  // The pier can still be audible at the last table. Only Lin's live
  // voice follows her across the stereo field, including before her name.
  p.story.restore({ chapter: "last", round: 2, messages: ["three"] });
  p.reset();
  Object.assign(p, { x: 220, z: 50, yaw: 0 });
  Object.assign(p.story.woman, { x: 225, z: 57 });
  function pan(id, source) {
    say(id);
    p.story.line.source = source;
    advance(0);
    advance(20);
    const [gain] = sources(id).at(-1).edges;
    return [...gain.edges].find(n => n.kind === "pan").pan.target;
  }
  for (const id of ["chase", "running", "stop", "meet", "both", "share", "shoreSoup", "seeYou", "gateBoundary"]) {
    assert(pan(id) < -0.4, id);
  }
  for (const id of ["lastFree", "lastFerry", "shoreLine", "take", "gateReply", "myReply", "msg"]) {
    assert.equal(pan(id), 0, id);
  }
  assert(pan("shoreWatch", { x: 215, z: 57 }) > 0.4);
  // Cancel the old title timer if we enter any scene, even when we go
  // straight into another pause. A long pause is not a trip to the menu.
  const title = () => {
    p.mode = "menu";
    p.story.line = null;
    sound.resetScene();
    advance(0);
  };
  const loaded = sound.snapshot().decoded;
  assert(loaded > 14);
  title();
  advance(23950);
  assert.equal(ctx.state, "suspended");
  assert.equal(sound.snapshot().decoded, loaded);
  sound.resetScene();
  resume();
  pause();
  advance(31000);
  assert.equal(sound.snapshot().decoded, loaded);
  assert.equal(timers.size, 0);

  // Withhold one decode until after the second title visit expires.
  // Completing the old request should not put it back in the fresh cache.
  resume();
  say("yrPickFish");
  sound.update();
  assert(sound.snapshot().pending > 0);
  const late = completions.splice(0);
  title();
  const at = ctx.currentTime;
  advance(25500);
  const released = sound.snapshot();
  assert.equal(ctx.state, "suspended");
  assert.equal(released.pending + released.requested + released.decoded + released.voiceCount, 0);
  assert(!started.some(n => n.loop && n.buffer?.id && n.until > at + 1 && connected(n)));
  assert.equal(timers.size, 0);
  sound.resetScene();
  say("stop");
  resume();
  const firstBatch = sound.snapshot();
  assert(firstBatch.pending > 0 && firstBatch.pending <= 4);
  for (const finish of late) finish();
  assert.deepEqual(sound.snapshot(), firstBatch);
  advance(70);
  checkVoice("stop", 0.07);
  advance(70);
  assert(decodes.filter(id => id === "wetBed").length > 1);
  assert(decodes.filter(id => id === "lastFree").length > 1);
  // Switching to a live stream in another window leaves the game visible.
  // The film freezes even if no visibilitychange arrives.
  p.mode = "end";
  const leftAt = p.clock - p.story.line.start;
  background = true;
  advance(0);
  advance(280);
  background = false;
  advance(0);
  checkVoice("stop", leftAt);
  assert.equal(timers.size, 0);
  background = true;
  advance(0);
  advance(1300);
  assert.equal(ctx.state, "suspended");
  const frozen = ctx.currentTime;
  document.hidden = true;
  advance(100);
  document.hidden = false;
  advance(0);
  advance(3500);
  assert.equal(ctx.state, "suspended");
  assert.equal(ctx.currentTime, frozen);
  background = false;
  advance(0);
  checkVoice("stop", leftAt);
  p.mode = "fail";
  background = true;
  advance(0);
  advance(5200);
  assert.equal(ctx.state, "suspended");
  background = false;
  advance(0);
  assert.equal(ctx.state, "running");
  assert.equal(timers.size, 0);
  // Muting a moving film keeps time. Only its silent last frame can
  // sleep indefinitely, and a quick unmute must cancel that fade.
  const toggle = () => { sound.toggle(); advance(0); };
  p.mode = "end";
  assert.equal(p.inFilm, true);
  toggle();
  advance(1400);
  assert.equal(ctx.state, "running");
  p.echoes.meal.skip(p);
  assert.equal(p.inFilm, false);
  advance(0);
  advance(425);
  toggle();
  advance(1200);
  assert.equal(ctx.state, "running");
  assert.equal(timers.size, 0);
  toggle();
  advance(999);
  assert.equal(ctx.state, "running");
  advance(1);
  assert.equal(ctx.state, "suspended");
  const still = ctx.currentTime;
  advance(30000);
  assert.equal(ctx.currentTime, still);
  toggle();
  assert.equal(ctx.state, "running");

  // Replay must cancel the fade. A bonus album must ignore whatever
  // film time the underlying story still has.
  toggle();
  advance(780);
  p.echoes.meal.replay(p);
  advance(0);
  advance(1300);
  assert.equal(ctx.state, "running");
  p.studio = 9;
  assert.equal(p.inFilm, false);
  advance(0);
  advance(1100);
  assert.equal(ctx.state, "suspended");
  p.mode = "play";
  p.studio = 0;
  advance(0);
  advance(1400);
  assert.equal(ctx.state, "running");
  p.studio = null;
  say("stop");
  advance(1200);
  assert.equal(ctx.state, "running");
  toggle();
  checkVoice("stop", 1.2);
  assert.equal(timers.size, 0);
  assert.equal(sound.snapshot().failures, 0);
  assert.equal(contexts, 1);
  console.log("Silent audio lifecycle checks passed");
};

if (require.main === module) {
  const load = createRequire(path.resolve("tmp/seat/package.json"));
  const script = load("esbuild").buildSync({
    stdin: { resolveDir: __dirname, contents: 'export { Play } from "./play"; export { audio } from "./audio";' },
    platform: "node",
    format: "cjs",
    bundle: true,
    write: false,
  }).outputFiles[0].text;
  module.exports(script);
}
