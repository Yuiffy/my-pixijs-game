import type { Play } from "./play";
import type { LineState } from "./dream";
import { lines, type Phrase } from "./lines";
import { dist, clamp, gates, type Point } from "./plan";

import { audioParts, RetiredPartError, type Clip } from "./audioParts";

declare const speechBank:Record<Phrase, Clip>;
declare const scoreBank:Record<string, Clip>;

// Her first calls have no name in the subtitles. A voice left over from
// the pier can still be playing when Lin comes into view.
const beforeHerName = new Set<Phrase>(["chase", "running", "stop", "meet"]);
export const linSpeaking = (id: Phrase) => !lines[id].message && (lines[id].speaker === "林雨" || beforeHerName.has(id));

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
export function radio(ctx:AudioContext, master:GainNode, room:GainNode, p:Play, away = () => document.hidden) {
  const parts = audioParts();
  let silent = false;
  let opening = false;
  let awaiting = "";
  let until = 0;
  const decoded = new Map<string, AudioBuffer>();
  const requested = new Set<string>();
  const recent = new Set<string>();
  const scores = new Set<string>();
  const looping = new Set<string>();
  function remember(keys: Set<string>, key: string, limit: number) {
    keys.add(key);
    if (keys.size <= limit) return;
    // Protect the score and the room ambience even if the player spends
    // several chapters in a single weather loop.
    for (const previous of keys) {
      if (looping.has(previous)) continue;
      keys.delete(previous);
      decoded.delete(previous);
      requested.delete(previous);
      break;
    }
  }
  let failures = 0;
  const pending = new Set<string>();
  let generation = 0;
  const load = (key:string) => {
    if (recent.delete(key)) recent.add(key);
    if (scores.delete(key)) scores.add(key);
    if (!requested.has(key)) {
      const data = speechBank[key as Phrase] || scoreBank[key];
      if (Array.isArray(data) && (silent || parts.blocked(data))) return undefined;
      requested.add(key);
      if (!data) { failures++; return undefined }
      pending.add(key);
      const batch = generation;
      parts.decode(ctx, data).then(buffer => {
        if (batch !== generation) return;
        decoded.set(key, buffer);
        // Two live loops plus the next transition. Old music stays
        // compressed until that chapter is visited again.
        if (speechBank[key as Phrase]) remember(recent, key, 36);
        else remember(scores, key, 4);
      }).catch(error => {
        if (batch !== generation) return;
        failures++;
        // Retry a transient transport failure after the shared cooldown.
        // A genuinely corrupt MP3 is never decoded again every frame.
        if (parts.blocked(data) || error instanceof RetiredPartError) requested.delete(key);
        if (awaiting === key) awaiting = "";
      }).finally(() => {
        if (batch === generation) pending.delete(key);
      });
    }
    return decoded.get(key);
  };
  // Start with the next few cues only. Give actual lines and the score
  // priority over prefetching. In particular, don't queue 171 simultaneous
  // MP3 decodes when someone opens the game alongside a live broadcast.
  const near: Record<string, Phrase[]> = {
    room: ["landlord", "washFace", "dinner"],
    feast: ["dinner", "uncle", "toast", "dad", "aunt", "cousin", "seat", "seatHome", "hurry", "second"],
    second: ["home", "one", "firstOmen", "wholeYear"],
    date0: ["wholeYear", "one", "benchPhone", "benchDeal", "benchFace", "benchDone", "benchDown", "benchFine", "benchShiver", "firstRumor", "firstOther", "hiss"],
    date1: ["two", "reelHello", "reelHere", "reelLaugh", "reelAsk", "reelNo", "reelQuiet", "secondRumor"],
    date2: ["three", "flowerHi", "flowerAsk", "flowerPrivate", "flowerNo", "flowerFine", "flowerLeft", "thirdRumor"],
    shift0: ["deskBoss", "deskAfter", "deskPaper", "freeFilm", "deskTake", "deskKeep", "keepFilm"],
    shift1: ["saleMom", "saleDad", "loanWarning", "saleTake", "saleKeep"],
    shift2: ["hallAunt", "hallPaper", "hallPlea", "hallTake", "hallKeep", "forkMom", "lastFerry", "missFilm"],
    pier: ["shoreLine", "shoreOpen", "shoreWatch", "shoreAnswer", "shoreBench", "shoreLight"],
    last: ["lastFree", "chase", "stop", "running", "meet", "take", "both", "share", "shoreSoup", "seeYou", "gateBoundary", "gateReply", "myReply"],
    city: ["lobby", "bulb", "yourSide", "holdDoor", "twin", "floor", "safeNow", "waitLift"],
    street: ["already", "passBack", "passLook", "noOnion", "teaTwice", "teaTwo", "teaLaugh", "teaAway", "teaSend", "ourPicture"],
    platform: ["station", "signalRide", "platformQuiet", "platformGoodbye", "msg", "laterText", "quiet", "nextMorning"],
    late: ["stationDad", "overtime", "savings", "lanterns", "nursery", "height"],
    wedding: ["seatAgain", "yrDoorFrame", "yrBoots", "yrHotSoup", "yrRaiseCup", "yrPickFish", "yrOfferHelp", "yrPinned", "yrSavedBoots"],
    house: ["dinner", "height", "stitch", "tickets"],
    studio: ["studioStart", "studioMum", "studioSit", "studioCrowd", "studioFear", "studioUndo", "studioReady", "studioBye", "studioLast"],
    coffee: ["coffeeGlass", "coffeeSign", "coffeeThird", "coffeeFound", "coffeeCareful", "coffeeBun", "coffeeHalf", "coffeeOutside", "coffeeHush", "coffeeNext", "coffeeDate"],
  };
  let location = "";
  let cursor = 0;
  // Keep a short trip to the title as cheap as a retry. If the player
  // stays there, give the decoded audio back even with no animation frames.
  // A decode from that run can still finish after the next run has begun.
  let titleTimer: number | undefined;
  function leaveTitle() {
    if (titleTimer === undefined) return;
    window.clearTimeout(titleTimer);
    titleTimer = undefined;
  }
  function atTitle() {
    if (titleTimer !== undefined || !requested.size) return;
    titleTimer = window.setTimeout(() => {
      titleTimer = undefined;
      if (p.mode !== "menu") return;
      generation++;
      parts.release();
      pending.clear();
      awaiting = "";
      decoded.clear();
      requested.clear();
      recent.clear();
      scores.clear();
      looping.clear();
      location = "";
      cursor = 0;
    }, 25000);
  }
  function scene() {
    const s = p.story;
    if (p.coffee !== null) return "coffee";
    if (p.studio !== null) return "studio";
    if (p.lab && !p.lab.leaving && p.lab.near(p) !== "door") return "";
    if (s.city) return ["city", "street", "platform", "late", "late", "late", "wedding", "house"][p.stage];
    if (s.last) return "last";
    if (s.wharf.active) return "pier";
    if (s.hours.inside) return `shift${s.round}`;
    if (s.indoors) return s.second ? "second" : p.z < 17 ? "room" : "feast";
    return `date${s.round}`;
  }
  function prepare() {
    const place = scene();
    if (place !== location) {
      location = place;
      cursor = place === "date0" && p.story.before.pending ? 2 : 0;
    }
    const keys = near[place];
    const together = p.together && !p.extra;
    const stationPair = together && (place === "platform" || place === "late");
    const reply = together ? p.walk.story.reply : undefined;
    const directions = stationPair && place === "platform" && !gates[2].open ? "yourSide" : undefined;
    // The player can cross with the phone open and save before Lin asks
    // for a photo. That invitation still precedes the platform broadcast.
    const invitation = stationPair && !p.story.eventFlags.has("invite") && p.walk.atTurnstiles(p)
      ? "ourPicture" : undefined;
    // At dawn all three dinners are behind us. A restored save can be
    // halfway through a particular conversation, far from the house intro.
    const dialogue = p.years ?? (!p.extra && p.echoes.meal.reconciled ? p.echoes.meal : null);
    // Only a cold web start has to wait for the first line. Work on
    // graphics in parallel. Mid-scene delays can never freeze movement.
    if (opening) {
      opening = false;
      // Lin takes a plate before the platform broadcast. Interrupted
      // replies at the checkpoint take priority even over her directions.
      const first = p.story.line?.id ?? (dialogue
        ? dialogue.nextVoice
        : (stationPair ? reply ?? directions : undefined) ?? p.story.openingVoice ?? reply ?? invitation ?? keys?.[0]);
      if (first && Array.isArray(speechBank[first]) && !decoded.has(first)) {
        load(first);
        if (pending.has(first)) {
          awaiting = first;
          until = performance.now() + 1600;
        }
      }
    }
    if (pending.size >= 2) return;
    if (dialogue) {
      const next = dialogue.nextVoice;
      if (next && !requested.has(next)) load(next);
      return;
    }
    if (stationPair) {
      const next = reply === "passSorry" ? "passBack" : p.story.openingVoice ?? invitation;
      if (directions && !requested.has(directions)) load(directions);
      if (pending.size < 2 && next && !requested.has(next)) load(next);
      if (pending.size >= 2) return;
    }
    if (!keys) return;
    if (cursor < keys.length) {
      load(keys[cursor++]);
      return;
    }
    // Only the next musical transition. Later chapters remain untouched.
    if (place === "feast") {
      if (!requested.has("feastScore")) load("feastScore");
      else if (!requested.has("voicesBed")) load("voicesBed");
    } else if (place === "last" || place.startsWith("date")) {
      if (!requested.has("pursuitScore")) load("pursuitScore");
    }
  }
  function waiting() {
    if (!awaiting || silent || decoded.has(awaiting) || performance.now() >= until) {
      awaiting = "";
      return false;
    }
    return true;
  }
  // Muting or pausing creates a new source at the current word. Keep the
  // whisper's delay line on the scene, not on each short-lived source.
  let whisper: DelayNode | undefined;
  let whisperUntil = 0;
  function releaseWhisper() {
    whisper?.disconnect();
    whisper = undefined;
  }
  function whisperBus(end: number) {
    // Twelve echoes take the tail below -60 dB. Use the audio clock so
    // pausing the context also pauses the tail.
    whisperUntil = end + 2.2;
    if (whisper) return whisper;
    whisper = ctx.createDelay(0.5);
    whisper.delayTime.value = 0.179;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1220;
    const ghost = ctx.createGain();
    ghost.gain.value = 0.54;
    const side = ctx.createStereoPanner();
    side.pan.value = -0.72;
    whisper.connect(filter).connect(ghost).connect(side).connect(master);
    ghost.connect(whisper);
    return whisper;
  }
  const speak = () => {
    let active:LineState | null = null;
    let voice:AudioBufferSourceNode | null = null;
    let fading: GainNode | undefined;
    let gain:GainNode; let pan:StereoPannerNode;
    return (line:LineState | null) => {
      const now = ctx.currentTime;
      if (whisper && now >= whisperUntil) releaseWhisper();
      if (line !== active) {
        if (voice) {
          fade(ctx, voice, gain, 0.073);
          if (!line) fading = gain;
        }
        active = null; voice = null;
        if (!line) return;
        const data = load(line.id);
        if (!data) return;
        const warmup = lines[line.id].message ? 0.17 : 0;
        const offset = p.clock - line.start - warmup;
        if (offset >= data.duration - 0.005) return;
        // A quick unmute can beat the old source's scheduled stop.
        fading?.disconnect();
        fading = undefined;
        voice = ctx.createBufferSource();
        active = line;
        voice.buffer = data;
        gain = ctx.createGain();
        gain.gain.value = 0;
        pan = ctx.createStereoPanner();
        voice.connect(gain).connect(pan).connect(master);
        if (!lines[line.id].message)pan.connect(room);
        if (line.id === "hiss") gain.connect(whisperBus(now + data.duration - offset));
        voice.start(now + Math.max(0, -offset), Math.max(0, offset));
      }
      if (active && voice) {
        const source = p.extra || p.years ? active.source : active.person >= 0 ? p.story.people[active.person] :
          active.id === "hiss" ? p.story.shades[0] :
          p.together && linSpeaking(active.id) ? p.walk.lin :
          p.story.last && linSpeaking(active.id) ? p.story.woman : active.source;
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
    return (key:string, level:number, cutoff:number, pitch:number, reset = false) => {
      const t = ctx.currentTime;
      if (key !== current) {
        if (player) {
          // The old scene bus is disconnected in 90 ms. Its looping sources
          // must also stop before the audio clock is suspended at the title.
          const chase = key === "pursuitScore" || current === "pursuitScore";
          fade(ctx, player, volume, reset ? 0.08 : chase ? 0.29 : 1.7);
        }
        looping.delete(current);
        player = null;
        current = "";
        if (!key) return;
        const data = load(key);
        if (!data) return;
        player = ctx.createBufferSource();
        player.buffer = data;
        player.loop = true;
        current = key;
        looping.add(key);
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
  let suspendTimer: number | undefined;
  function setPaused(next: boolean) {
    if (pause === next) return;
    pause = next;
    if (pause) {
      line(null);
      suspendTimer = window.setTimeout(() => {
        suspendTimer = undefined;
        if (pause) ctx.suspend().catch(() => {});
      }, 1000);
    } else {
      // A second pause needs its own full fade, even after a brief resume.
      if (suspendTimer !== undefined) window.clearTimeout(suspendTimer);
      suspendTimer = undefined;
      ctx.resume().catch(() => {});
    }
  }
  const update = (muted:boolean) => {
    silent = muted;
    if (silent) { opening = false; awaiting = ""; }
    const s = p.story;
    if (p.mode === "menu") atTitle();
    else leaveTitle();
    // Keep the score clock through a mute during play or a film. Once
    // the picture stops, a muted ending or album can rest indefinitely.
    const silentStill = muted && p.mode === "end" && !p.inFilm;
    setPaused(p.mode === "menu" || p.mode === "pause" || away() || silentStill);
    if (pause) return;
    line(!muted && (p.mode === "play" || p.mode === "end") ? s.line : null);
    if (!muted) prepare();
    if (p.lab) {
      const { light, alarm } = p.lab;
      const echo = alarm / 3.9;
      track = light > 0.12 ? "umbrellaScore" : "roomScore";
      heat = (0.109 + echo * 0.16 + light * 0.084) * (1 - p.focus * 0.57);
      song(track, heat, 2250 - 1450 * echo + 4890 * light, 0.86 + 0.14 * light);
      ambient("wetBed", 0.17 + 0.12 * light, 1250 + 2100 * light, 0.85);
      return;
    }
    if (p.coffee !== null) {
      const outside = p.z < 0;
      const duck = s.line ? 0.51 : 1;
      const bright = p.coffee >= 1;
      track = bright ? "umbrellaScore" : "roomScore";
      heat = duck * (bright ? p.coffee >= 4 ? 0.49 : 0.22 : 0.178 + p.warning * 0.32);
      song(track, heat, bright ? 11200 : 4100, bright ? 1 : 0.88);
      ambient("wetBed", outside ? 0.285 : 0.061, outside ? 9460 : 1590, 0.906);
      return;
    }
    if (p.studio !== null) {
      const crowded = p.studio === 3 || p.studio === 5;
      const dawn = p.studio >= 8;
      const outside = p.z < 0 || p.z > 22.4;
      const ducking = s.line ? 0.54 : 1;
      track = crowded ? "walkScore" : dawn ? "umbrellaScore" : "roomScore";
      heat = (crowded ? 0.32 + p.warning * 0.32 : dawn ? 0.41 : p.studio === 4 ? 0.08 : 0.19) * ducking;
      song(track, heat, crowded ? 2200 + p.warning * 6100 : dawn ? 10500 : 2900, crowded ? 0.79 + p.warning * 0.24 : dawn ? 1 : 0.91);
      if (crowded) ambient("voicesBed", (0.11 + p.warning * 0.49) * ducking, 1150 + p.warning * 2300, 0.79);
      else ambient("wetBed", outside ? 0.35 : 0.089, outside ? 9800 : 1280, 0.96);
      return;
    }
    if (p.years) {
      const a = p.years;
      const soften = (a.cue ? 0.47 : 1) * (1 - p.focus * 0.5);
      const pressure = clamp(a.heat);
      track = a.ending ? "" : a.year === 0 ? "feastScore" : "roomScore";
      heat = a.ending ? 0 : (a.resolved ? 0.075 : 0.16 + pressure * 0.14) * soften;
      song(track, heat, 3100 - 2100 * pressure, 0.94 - pressure * 0.18);
      if (a.scene === "home" && a.year < 2 && !a.resolved) ambient("voicesBed", soften * (0.079 + pressure * 0.19), 1020, 0.82);
      else ambient("wetBed", (a.scene === "clinic" ? 0.027 : 0.145) * soften, 1020, 0.79);
      return;
    }
    if (s.wharf.active) {
      const duck = s.line ? 0.55 : 1;
      track = "walkScore";
      heat = s.wharf.running ? 0.007 : 0.087 * duck;
      song(track, heat, 3470, 0.86);
      ambient("wetBed", 0.154 * duck, 2110, 0.82);
      return;
    }
    if (s.hours.inside) {
      const h = s.hours;
      const soften = (s.line ? 0.52 : 1) * (1 - p.focus * 0.47);
      if (h.schedule.walking && !h.end) {
        const q = h.schedule.progress;
        track = "roomScore";
        heat = soften * (0.165 + 0.238 * q);
        song(track, heat, 2870 - 1810 * q, 0.83 - 0.21 * q);
        ambient(h.schedule.loan ? "wetBed" : "voicesBed", (0.154 + q * 0.38) * soften, 980 + q * 1340, 0.85 - 0.176 * q);
        return;
      }
      track = h.end === "rest" ? "umbrellaScore" : h.end === "loan" ? "" : h.round === 2 ? "feastScore" : "roomScore";
      const press = h.spill * 0.74 + h.pressure * 0.082;
      const morning = h.end === "rest" ? clamp((h.bedside + 1.55) / 1.83) : 0;
      heat = soften * (h.end === "rest" ? 0.178 * (1 - morning) : h.end ? 0.11 : h.choice ? 0.137 : 0.216 + press * 0.166);
      song(track, heat, h.end === "rest" ? 7800 : 3300 - 1660 * press, h.end === "rest" ? 1 : 0.92 - press * 0.168);
      if (h.round === 2 && !h.end)ambient("voicesBed", soften * (h.choice ? 0.06 : 0.18 + press * 0.21), 1130 + 1710 * press, 0.93 - press * 0.2);
      else ambient("wetBed", (h.end === "rest" ? 0.224 - 0.132 * morning : 0.105) * soften, 1160, 1);
      return;
    }
    const dinner = s.indoors && !s.second && p.z > 28;
    const through = clamp((p.z - 46) / 5);
    const threatening = s.city && p.hunter.state === "pursue" && p.hunter.present(p.region);
    const train = p.region === 3;
    const ending = p.echoes.meal.reconciled;
    const walking = p.together && p.stage < 2 && p.walk.story.seen && !p.walk.tint;
    const peaceful = s.kind || ending || (p.together && !walking);
    const chasing = s.chase || threatening;
    const focused = 1 - p.focus * 0.42;
    const duck = s.line ? 0.65 : 1;
    const level = duck * focused;
    let cutoff = 12800;
    let speed = 1;
    let gain = 0.24;
    if (walking) {
      track = "walkScore";
      gain = 0.36 + p.warning * 0.35;
      speed = p.walk.alarm ? 0.59 : 0.84 + p.warning * 0.23;
      cutoff = 7400 - 6100 * p.walk.raised;
    } else if (peaceful) {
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
    if (p.together && p.walk.press > 0) ambient("voicesBed", 0.52 * p.walk.press * duck, 1800 + 2500 * p.warning, 0.87);
    else if (dinner)ambient("voicesBed", (0.2 + 0.42 * through) * duck, 450 + through * 3800, 1);
    else ambient(
"wetBed",
(s.city && p.z > 29 && p.z < 45 ? 0.43 - 0.21 * s.showWeather : s.city ? 0.14 : s.indoors ? 0.18 : 0.32) * focused,
s.indoors ? 1600 : 9700,
1
);
    // Queue future music only once the tracks already audible have had
    // priority. Returning to Lin after the chase never needs the chase mix.
    if (muted || pending.size >= 2) return;
    if (!s.city && !s.indoors && !s.chase && !s.kind) load("pursuitScore");
    if (s.indoors && p.z > 20 && !s.second) load("feastScore");
    if (s.last && pending.size < 2) load("umbrellaScore");
  };
  return {
    update,
    waiting,
    // Keep the decoded recordings, but stop the old players and release
    // the old room. Even a repeat of the same chapter starts a fresh score.
    resetScene(output: GainNode, echo: GainNode, coldStart = false) {
      leaveTitle();
      opening = coldStart || p.mode === "menu";
      awaiting = "";
      line(null);
      releaseWhisper();
      song("", 0, 0, 1, true);
      ambient("", 0, 0, 1, true);
      master = output;
      room = echo;
      track = "";
      heat = 0;
      if (!away()) setPaused(false);
    },
    snapshot: () => ({
      network: parts.stats(),
      key: track,
      level: heat,
      decoded: decoded.size,
      requested: requested.size,
      failures,
      voiceCount: recent.size,
      scoreCount: scores.size,
      bufferBytes: Array.from(decoded.values()).reduce((n, b) => n + (b.length * b.numberOfChannels * 4 || 0), 0),
      pending: pending.size,
      paused: pause,
      state: ctx.state,
    }),
  };
}
