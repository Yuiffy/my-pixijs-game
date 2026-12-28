import { clamp, dist, gates, ground, visible, type Point } from "./plan";
import { angleDelta, facing } from "./walker";
import { Resident } from "./resident";
import type { Play } from "./play";

// Project the crosshair onto the person's vertical plane. Looking at
// the floor, a sign above her, or at Lin in front of her doesn't count.
function watching(g: Play, woman: Point, blocker: Point) {
  const dx = woman.x - g.x;
  const dz = woman.z - g.z;
  const f = Math.sin(g.yaw);
  const c = Math.cos(g.yaw);
  const along = dx * f + dz * c;
  if (along < 0.48 || along > 5.85 || Math.abs(dx * c - dz * f) > 0.305 + 0.041 * along) return false;
  const height = g.y - ground(woman.z) + along * Math.tan(g.pitch);
  if (height < 0.77 - 0.028 * along || height > 1.79 + 0.028 * along) return false;
  const between = (blocker.x - g.x) * f + (blocker.z - g.z) * c;
  if (between > 0.34 && between < along && Math.abs((blocker.x - g.x) * c - (blocker.z - g.z) * f) < 0.32) return false;
  return visible(g, woman, 0.015, Math.min(height, g.eye, 1.35));
}

type Exchange = "passing" | "asked" | "waiting" | "sorry" | "friends" | "silence" | "done";
const byLockers = (g: Play) => g.z >= 21.94 && g.z <= 29.22 && !g.walk.sitDown && !g.walk.filming;
export class AtTheLockers {
  resident = new Resident();
  phase: Exchange = "passing";
  private age = 0;
  private looking = 0;
  private away = 0;
  private wantsReply = false;
  private upset = false;
  looks = 0;
  attention = 0;
  frown = 0;
  watchHer = 0;
  soften = 0;
  private set(phase: Exchange) {
    this.phase = phase;
    this.age = 0;
  }
  get engaged() {
    return this.phase !== "passing" && this.phase !== "done";
  }
  pause(g: Play) {
    return byLockers(g) && this.engaged && this.phase !== "silence" && (this.phase !== "friends" || this.age < 1.44);
  }
  get waiting() {
    return this.phase === "waiting" && this.age > 0.63 && !this.wantsReply;
  }
  canAnswer(g: Play) {
    return (
      this.waiting &&
      !g.story.phone &&
      !g.walk.alarm &&
      dist(g, g.walk.lin) < 3.8 &&
      Math.abs(angleDelta(facing(g, g.walk.lin) - g.yaw)) < 0.49 &&
      Math.abs(g.pitch) < 0.61 &&
      visible(g, g.walk.lin, 0.015)
    );
  }
  answer(g: Play) {
    if (!this.canAnswer(g)) return;
    this.wantsReply = true;
    g.walk.story.reply = "passSorry";
    g.save();
  }
  private observe(g: Play, dt: number) {
    const a = this.resident.person;
    const look =
      !g.low &&
      !g.listening &&
      !g.walk.shield &&
      watching(g, a, g.walk.lin) &&
      dist(g, g.walk.lin) < 5 &&
      visible(g, g.walk.lin);
    if (look) {
      const last = this.looking;
      this.looking += dt;
      this.attention += dt;
      this.away = 0;
      if (last < 0.265 && this.looking >= 0.265) this.looks++;
    } else {
      this.away += dt;
      if (this.away > 0.24) this.looking = 0;
      if (this.away > 2.5 && !this.upset) {
        this.looks = 0;
        this.attention = 0;
      }
    }
    // Brief sweeps and walking straight through the arcade are harmless.
    // A long stare or several deliberate returns have the same outcome.
    if (
      this.looking > 2.04 ||
      (this.looks >= 2 && this.attention > 1.56) ||
      (this.looks >= 3 && this.attention > 0.87)
    ) this.upset = true;
  }
  private talk(g: Play, dt: number) {
    const w = g.walk;
    const s = g.story;
    if (this.phase === "done") return;
    // Walking away without answering is still silence. An apology already
    // offered can finish as they walk together, past the locker doors.
    if (!byLockers(g) && !this.wantsReply) {
      this.set("done");
      return;
    }
    if (s.phone || w.photo || w.alarm || w.filming || w.finale) {
      this.looking = 0;
      this.attention = 0;
      this.looks = 0;
      this.away = 0;
      return;
    }
    this.age += dt;
    if (this.phase === "passing" || this.phase === "asked") {
      this.observe(g, dt);
      if (this.phase === "passing" && (this.attention > 0.62 || this.upset)) {
        if (s.line && s.line.id !== "teaAway") return;
        if (s.once("teaAway")) s.say(g, "teaAway", w.lin);
        this.set("asked");
      }
      if (this.phase === "asked" && this.upset && !s.line) {
        this.set("waiting");
        s.say(g, "passLook", w.lin);
        w.story.looked = true;
        g.save();
      } else if (this.phase === "asked" && !this.upset && this.away > 2.5) {
        this.set("passing");
      }
      return;
    }
    if (s.line) return;
    // A sprint down the middle can put the next line right over Lin's
    // call to cover the gate. Keep the opening clear through that dash.
    if (this.wantsReply && !gates[1].open && g.z > 34.45 && Math.abs(g.x) < 4 &&
      (w.sheltered > 0 || (g.sprint && g.walking > 0.12) || dist(g, gates[1]) < 3.6)) return;
    if (this.phase === "waiting") {
      if (this.wantsReply) {
        this.set("sorry");
        s.say(g, "passSorry");
      } else if (this.age > 9.6) {
        this.set("silence");
        s.say(g, "passLeave", w.lin);
      }
    } else if (this.phase === "sorry") {
      this.set("friends");
      s.say(g, "passBack", w.lin);
    } else if (this.age > 2.52) this.set("done");
  }
  tick(g: Play, dt: number) {
    if (g.stage !== 1) return;
    if (g.z < 39) this.resident.tick(g, dt);
    const w = g.walk;
    if (this.phase === "passing" && (w.story.looked || w.story.supper)) {
      const { reply } = w.story;
      this.wantsReply = reply === "passSorry" || reply === "passBack";
      this.set(reply === "passSorry" ? "waiting" : reply === "passBack" ? "sorry" : "done");
    }
    this.talk(g, dt);
    const sulk =
      this.phase === "waiting" || this.phase === "silence" || (this.phase === "asked" && this.upset);
    const sideEye = this.phase === "asked" && this.age < 1.45 && this.attention > 0.83;
    this.frown += ((sulk ? 1 : this.phase === "sorry" ? 0.39 : 0) - this.frown) * clamp(dt * 4);
    this.watchHer += (Number(sideEye) - this.watchHer) * clamp(dt * 5);
    this.soften += (Number(this.phase === "friends") - this.soften) * clamp(dt * 3.4);
  }
  snapshot() {
    const { person, posted, leg } = this.resident;
    return {
      x: person.x,
      z: person.z,
      yaw: person.yaw,
      leg,
      posted,
      phase: this.phase,
      looks: this.looks,
      attention: this.attention,
      frown: this.frown,
      soft: this.soften,
      waiting: this.waiting,
    };
  }
}
