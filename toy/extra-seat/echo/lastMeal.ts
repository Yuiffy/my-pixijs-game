import type { Play } from "./play";
import type { Visit } from "./pressureBook";
import { lines, type Phrase } from "./lines";
import { directMorning, filmCues, filmLength } from "./dawnFilm";
import type { PerspectiveCamera } from "three";
import { dist, exits, visible, type Point } from "./plan";
import { facing } from "./walker";

export const plateRelease = 1.98;
export function setting(t: number) {
  return t > 0 && t < plateRelease;
}

export const morningX = [-12, 0, 12];
export const tablePlace = (i: number) => ({ x: morningX[i] + 1.16, z: 176.81 });
export const phonePlace = (i: number) => ({ x: morningX[i] + 1.62, z: 177.33 });
const reply: Phrase[] = ["moveIn", "arrival", "threeBowls"];

export class LastMeal {
  history: Visit[] = [];
  returned = -1;
  get reconciled() {
    return this.history.length === 3 && this.history.every(v => v === "spoke" || v === "sat");
  }
  // Listen for an answer behind a closed door. A coin opens it at once,
  // but gives away the player's position. Listening costs a little time.
  looking = -1;
  listening = 0;
  openedFromInside = -1;
  listen(g: Play, dt: number) {
    const aimed =
      g.z < 164.93 && !g.story.phone
        ? exits.findIndex((door, i) => {
            if (g.echoes.doors[i] > 0 || dist(door, g) > 11.6) return false;
            const alignment = Math.cos(facing(g, door) - g.yaw) * Math.cos(g.pitch);
            if (alignment < (dist(door, g) < 2.21 ? 0.611 : 0.91)) return false;
            return visible(g, { x: door.x, z: door.z - 0.248 }, 0.008, 1.39);
          })
        : -1;
    if (aimed !== this.looking || !g.listening) {
      this.looking = aimed;
      this.listening = 0;
    }
    if (aimed < 0 || !g.listening) return;
    const door = exits[aimed];
    const t = this.listening;
    this.listening += dt;
    if (t < 0.16 && this.listening >= 0.16) g.sound(["keysJingle", "fabric", "porcelain"][aimed], door);
    if (t < 0.87 && this.listening >= 0.87) g.sound("softStep", door);
    if (this.listening >= 1.424) {
      g.echoes.ring(g, door);
      this.openedFromInside = aimed;
      this.listening = 0;
    }
  }
  doorHint(i: number, name: string) {
    if (i !== this.looking || !this.listening) return name;
    return ["钥匙在响", "有人挪衣架", "碗筷声"][i];
  }
  doorHelp(g: Play) {
    if (g.echoes.doors.some((v) => v > 0)) return "";
    if (this.listening > 0.821) return ["钥匙声近了", "衣架挪开了", "有人端着碗走过来"][this.looking];
    if (this.looking >= 0) return g.guided ? this.doorHint(this.looking, "再听一会儿") : "";
    return g.listening ? "靠近一扇门，听听里面的声音" : "";
  }
  served = 0;
  answered = 0;
  saidThanks = false;
  saidChoice = false;
  spokeToMom = false;
  near(g: Play, i: number) {
    if (!this.reconciled || i < 0 || this.answered) return null;
    const near = (at: Point) => dist(g, at) < 2.13 &&
      (dist(g, at) < 0.78 || Math.cos(facing(g, at) - g.yaw) > 0.46) &&
      visible(g, at, 0.005, 1.28);
    if (!this.served && near(tablePlace(i))) return { kind: "lay", index: i, label: "添双筷子" } as const;
    if (this.served >= plateRelease && near(phonePlace(i))) return { kind: "call", index: i, label: "给妈回语音" } as const;
    return null;
  }
  set(g: Play, i: number) {
    if (!this.reconciled || this.served > 0) return;
    this.served = 0.001;
    g.sound("linen", tablePlace(i));
  }
  call(g: Play, i: number) {
    if (!this.reconciled || !this.served || this.answered > 0) return;
    this.answered = 0.001;
    g.sound("phoneTap", phonePlace(i));
  }
  tick(g: Play, dt: number) {
    if (!this.reconciled || !this.served) return;
    const i = g.echoes.arrived;
    if (i < 0) return;
    const t = this.served;
    this.served += dt;
    if (this.answered) this.answered += dt;
    for (const k of [0.53, 1.27]) {
      if (t < k && this.served >= k) g.sound("porcelain", tablePlace(i));
    }
    if (t < 1.69 && this.served >= 1.69 && g.mode === "play") g.sound("phoneTap", phonePlace(i));
    if (g.story.line) return;
    if (!this.saidThanks && this.served > 1.1) {
      g.story.say(g, reply[i], i === 2 ? { x: 15.79, z: 174.83 } : undefined);
      this.saidThanks = true;
      return;
    }
    if (this.answered && !this.saidChoice) {
      g.story.say(g, "choice");
      this.saidChoice = true;
      return;
    }
    if (this.saidChoice && !this.spokeToMom) {
      g.story.say(g, "understand");
      this.spokeToMom = true;
    }
  }
  // Every ending starts with the player still looking out of the same window.
  // Keep time in the simulation so replay, skip and a slow GPU all land on
  // the same last frame, including the position of the hands and small props.
  filmTime = 0;
  private entered = false;
  get rolling() {
    return this.filmTime < filmLength;
  }
  get heard() {
    return this.reconciled && this.answered > 0;
  }
  direct(g: Play, camera: PerspectiveCamera) {
    this.entered = true;
    directMorning(g, camera, this.filmTime);
  }
  advance(g: Play, dt: number) {
    if (!this.rolling) return;
    this.entered = true;
    const t = this.filmTime;
    const step = Math.min(dt, filmLength - t);
    this.filmTime = t + step;
    g.clock += step;
    // Walking straight to the window with a voice message in progress must
    // never freeze the conversation before her reply.
    const s = g.story;
    if (s.line && g.clock - s.line.start > lines[s.line.id].seconds + 0.26) s.line = null;
    if (this.heard && !this.saidChoice && t < 0.1) {
      this.saidThanks = true;
      s.line = null;
    }
    this.tick(g, step);
    for (const [at, cue] of filmCues[g.echoes.ending]) {
      if (t < at && this.filmTime >= at) g.sound(cue);
    }
    if (!this.rolling) s.line = null;
  }
  caption(g: Play) {
    if (!g.story.line || !this.rolling) return "";
    const words = lines[g.story.line.id];
    return words.speaker ? `${words.speaker}\u3000${words.text}` : words.text;
  }
  skip(g: Play) {
    this.entered = true;
    this.filmTime = filmLength;
    g.story.line = null;
  }
  replay(g: Play) {
    this.filmTime = 0;
    g.story.line = null;
    // Replay the whole exchange, even when the first viewing ended halfway
    // through a sentence. Don't invent a phone call if the table was skipped.
    if (this.heard) {
      this.saidThanks = true;
      this.saidChoice = false;
      this.spokeToMom = false;
      this.tick(g, 0);
    }
    g.sound("keepsake");
  }
  snapshot() {
    return {
      door: this.looking,
      listening: this.listening,
      replyAtDoor: this.openedFromInside,
      visits: this.history,
      reconciled: this.reconciled,
      placed: this.served > 0,
      answered: this.answered > 0,
      heard: this.spokeToMom,
      film: {
        time: this.filmTime,
        duration: filmLength,
        rolling: this.entered && this.rolling,
      },
    };
  }
}
