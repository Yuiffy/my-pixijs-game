import type { Play } from "./play";
import { Saturday } from "./saturday";
import type { MorningAction, Visit, YearSave } from "./pressureBook";
import { lines, type Phrase } from "./lines";
import { directMorning, filmCues, filmLength } from "./dawnFilm";
import type { PerspectiveCamera } from "three";
import { clamp, dist, exits, panels, visible, type Point } from "./plan";
import { facing } from "./walker";

export const plateRelease = 1.98;
export function setting(t: number) {
  return t > 0 && t < plateRelease;
}

export const morningX = [-12, 0, 12];
export const tablePlace = (i: number) => ({ x: morningX[i] + 1.16, z: 176.81 });
export const phonePlace = (i: number) => ({ x: morningX[i] + 1.62, z: 177.33 });
const addressLine: Phrase[] = ["buy", "renew", "trainHome"];
const reply: Phrase[] = ["moveIn", "arrival", "threeBowls"];
const closeRange = 2.21;

export class LastMeal {
  history: Visit[] = [];
  saturday = new Saturday();
  returned = -1;
  get reconciled() {
    return this.history.length === 3 && this.history.every(v => v === "spoke" || v === "sat");
  }
  // Listen for an answer behind a closed door. A coin opens it at once,
  // but gives away the player's position. Listening costs a little time.
  looking = -1;
  listening = 0;
  openedFromInside = -1;
  closedDoor(g: Play, i: number) {
    return g.z < 164.93 && !g.story.phone && g.echoes.arrived < 0 &&
      !g.echoes.doors[i] && panels[7 + i].slide === 0;
  }
  // Give a direct hit priority over both aim assists. At arm's length the
  // handle can be well below the horizon, or a second door almost in line.
  panelAt(g: Play) {
    const forward = Math.cos(g.yaw);
    if (forward <= 0 || g.z <= exits[0].z - closeRange) return -1;
    return exits.findIndex((door, i) => {
      if (dist(door, g) >= closeRange || !this.closedDoor(g, i)) return false;
      const side = Math.sin(g.yaw);
      const slope = Math.tan(g.pitch);
      // The two leaves in dawnDoor sit behind the highlighted brass pulls.
      const leaf = (door.z - 0.09 - g.z) / forward;
      const y = g.eye + slope * leaf;
      const panel = leaf > 0 && Math.abs(g.x + side * leaf - door.x) <= 1.29 && y >= 0.026 && y <= 2.45;
      const pull = (door.z - 0.221 - g.z) / forward;
      const x = Math.abs(g.x + side * pull - door.x);
      const handle = pull > 0 && Math.abs(x - 0.088) <= 0.046 && Math.abs(g.eye + slope * pull - 1.047) <= 0.22;
      return (panel || handle) && visible(g, { x: door.x, z: door.z - 0.248 }, 0.008, 1.39);
    });
  }
  listen(g: Play, dt: number) {
    let aimed = this.panelAt(g);
    if (aimed < 0) aimed = exits.findIndex((door, i) => {
      const range = dist(door, g);
      if (!this.closedDoor(g, i) || range > 11.6) return false;
      const alignment = Math.cos(facing(g, door) - g.yaw) * Math.cos(g.pitch);
      if (alignment < (range < closeRange ? 0.611 : 0.91)) return false;
      return visible(g, { x: door.x, z: door.z - 0.248 }, 0.008, 1.39);
    });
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
  private actions: MorningAction[] = [];
  private script: Phrase[] = [];
  private delivered = 0;
  private speaking = false;
  private spokeToMom = false;
  // Share the same cursor with the cold-start audio loader. If a phrase
  // is already playing, the next request is for the following line.
  get nextVoice() {
    return this.script[this.delivered + Number(this.speaking)];
  }
  get talking() {
    return this.delivered < this.script.length;
  }
  // Keep events in the order the player performed them. Save only completed
  // lines, so a message interrupted by closing the tab starts at its beginning.
  private record(action: MorningAction, i: number) {
    if (action === "table" && !this.actions.includes("table")) this.script.push(reply[i]);
    else if (action === "call" && this.actions.includes("table") && !this.actions.includes("call")) this.script.push("choice", "understand");
    else if ((action === "solo" || action === "guest") && !this.actions.includes("solo") && !this.actions.includes("guest")) {
      if (action === "solo") this.script.push("yrSolo", "yrDadSolo");
      else this.script.push("yrGuest", "yrDadGuest");
    } else return;
    this.actions.push(action);
  }
  save(address: number): YearSave {
    return {
      address,
      past: [...this.history],
      morning: { actions: [...this.actions], delivered: this.delivered },
    };
  }
  restore(g: Play, data: YearSave) {
    this.history = [...data.past];
    this.returned = g.clock;
    this.script = [addressLine[data.address]];
    this.actions = [];
    this.speaking = false;
    const previous = data.morning;
    if (Array.isArray(previous?.actions)) {
      for (const act of previous.actions.slice(0, 3)) this.record(act, data.address);
    }
    this.saturday.sent = this.actions.includes("solo") ? 1 : this.actions.includes("guest") ? 2 : null;
    this.served = this.actions.includes("table") ? plateRelease + 1 : 0;
    this.answered = this.actions.includes("call") ? 1 : 0;
    const count = previous?.delivered ?? 0;
    this.delivered = Number.isInteger(count) ? clamp(count, 0, this.script.length) : 0;
    const played = this.script.slice(0, this.delivered);
    this.spokeToMom = played.includes("understand");
    for (const id of played) {
      if (lines[id].message && !g.story.messages.includes(id)) g.story.messages.push(id);
    }
  }
  available(g: Play) {
    return g.echoes.arrived >= 0 && this.reconciled && !g.story.phone &&
      !this.saturday.open && this.saturday.lift === 0 && !setting(this.served);
  }
  near(g: Play, i: number) {
    if (i < 0 || !this.available(g)) return null;
    if (this.saturday.near(g, i)) return { kind: "tickets", index: i, label: "拿起放映票" } as const;
    if (this.answered) return null;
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
    this.record("table", i);
    g.save();
    g.sound("linen", tablePlace(i));
  }
  call(g: Play, i: number) {
    if (!this.reconciled || !this.served || this.answered > 0) return;
    this.answered = 0.001;
    this.record("call", i);
    g.save();
    g.sound("phoneTap", phonePlace(i));
  }
  tick(g: Play, dt: number) {
    if (!this.reconciled) return;
    const i = g.echoes.arrived;
    if (i < 0) return;
    const count = this.saturday.tick(g, dt);
    if (count) {
      this.record(count === 1 ? "solo" : "guest", i);
      g.save();
    }
    if (this.served) {
      const t = this.served;
      this.served += dt;
      if (this.answered) this.answered += dt;
      for (const k of [0.53, 1.27]) {
        if (t < k && this.served >= k) g.sound("porcelain", tablePlace(i));
      }
      if (t < 1.69 && this.served >= 1.69 && g.mode === "play") g.sound("phoneTap", phonePlace(i));
    }
    if (g.story.line) return;
    if (this.speaking) {
      this.speaking = false;
      this.delivered++;
      if (g.mode === "play") g.save();
    }
    const next = this.script[this.delivered];
    if (!next || (next === reply[i] && this.served < 1.1)) return;
    this.speaking = true;
    if (next === "understand") this.spokeToMom = true;
    g.story.say(g, next, next === "threeBowls" ? { x: 15.79, z: 174.83 } : undefined);
  }
  // A visit, a date and where to live are independent decisions. In
  // particular, having breakfast cannot decide the invitation for Zhou.
  words(address: number) {
    if (this.saturday.sent === 1) return (this.heard ? [
      "爸又提了一次儿童房。你说，放片子的机器还没地方搁呢。\n你拉开卷尺。尺子那头，爸替你按住了。",
      "你说周六得放电影。隔了一会儿，妈发来两张周日的票。\n你把衬衫往旁边挪了挪，腾出两副衣架。",
      "快到巷口，二姨打来电话。爸说，小宁不想见。\n妈把电话接过去。你以为又要吵了。她只问鱼蒸了没。",
    ] : [
      "还款日刚好是周六。你提前两天把钱转好了。\n那天晚上，你还得去放电影。",
      "窗外有人收衣服。你坐在床沿，把那卷片子又顺了一遍。\n周六晚上，放映员的位子留给自己。",
      "二姨在群里问，周六加班吗？\n你回了张照片。江边，银幕刚刚支起来。",
    ])[address];
    if (this.saturday.sent === 2) return (this.heard ? [
      "妈问要不要多配把钥匙。你说，妈，我就多留了张票。\n爸低着头笑了。卷尺在他手里缩回去一截。",
      "妈把车票改到周日。没等你开口，她说，周六你忙你的。\n你把衬衫往旁边挪了挪。周六的票还在口袋里。",
      "妈说周六给你俩留饭。你说，还没问人家想不想来呢。\n她想了想，把多拿的那双筷子放了回去。",
    ] : [
      "新房的钥匙和两张票放在一块儿。\n有人问起第二张，你说，得等她自己回话。",
      "楼下又来了一车搬家的。窗外有人收衣服。\n你把放映的地址发过去，没再追问。",
      "车站外，爸把后座的纸箱搬到了脚边。\n另一张票没写名字。她还没回话。",
    ])[address];
    return (this.heard ? [
      "爸又提了一次儿童房。妈打断他，问缝纫机搁哪。\n你拉开卷尺。尺子那头，爸替你按住了。",
      "妈发来两张车票。这回，先问了你哪天方便。\n你把衬衫往旁边挪了挪，给爸妈各留了个衣架。",
      "快到巷口，妈又想问周六的事。爸把车窗摇下来。\n「等他想好了再说。先吃饭。」",
    ] : [
      "钥匙上有三个人的指纹。\n新家唯一亮着的灯，是手机里下个月的还款日。",
      "楼下又来了一车搬家的。窗外有人收衣服。\n筷笼挂在窗边。你把洗好的筷子一双双放进去。",
      "车站外，爸把后座的纸箱搬到了脚边。\n你第一次看见他也得把字放大才看得清。",
    ])[address];
  }
  // Every ending starts with the player still looking out of the same window.
  // Keep time in the simulation so replay, skip and a slow GPU all land on
  // the same last frame, including the position of the hands and small props.
  filmTime = 0;
  private pace = 1;
  beginFilm(g: Play) {
    const { line } = g.story;
    let remaining = line ? Math.max(0, lines[line.id].seconds + 0.28 - (g.clock - line.start)) : 0;
    for (const id of this.script.slice(this.delivered + Number(this.speaking))) remaining += lines[id].seconds + 0.28;
    // For a fast walk to the window, stretch the camera movement. Speech
    // stays at normal speed, even if Dad is mid-word as the shot starts.
    this.pace = filmLength / Math.max(filmLength, remaining + 0.4);
  }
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
    const step = Math.min(dt, (filmLength - t) / this.pace);
    this.filmTime = Math.min(filmLength, t + step * this.pace);
    g.clock += step;
    // Walking straight to the window with a voice message in progress must
    // never freeze the conversation before her reply.
    const s = g.story;
    if (s.line && g.clock - s.line.start > lines[s.line.id].seconds + 0.26) s.line = null;
    this.tick(g, step);
    for (const [at, cue] of filmCues[g.echoes.ending]) {
      if (t < at && this.filmTime >= at) {
        const windowSound = this.heard ? "latch" : "table";
        g.sound(cue === "windowProp" ? windowSound : cue);
      }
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
    this.speaking = false;
    this.delivered = this.script.length;
    g.story.line = null;
  }
  replay(g: Play) {
    this.filmTime = 0;
    g.story.line = null;
    // Replay the conversations initiated by the player, in the order
    // they were sent. Leave unmade calls silent.
    this.script = this.script.filter(id => !addressLine.includes(id) && !reply.includes(id));
    this.speaking = false;
    this.delivered = 0;
    this.spokeToMom = false;
    this.beginFilm(g);
    this.tick(g, 0);
    g.sound("keepsake");
  }
  snapshot() {
    return {
      door: this.looking,
      listening: this.listening,
      replyAtDoor: this.openedFromInside,
      visits: this.history,
      saturday: this.saturday.snapshot(),
      pending: this.script.slice(this.delivered + Number(this.speaking)),
      reconciled: this.reconciled,
      placed: this.served > 0,
      answered: this.answered > 0,
      heard: this.spokeToMom,
      film: {
        time: this.filmTime,
        duration: filmLength,
        remaining: (filmLength - this.filmTime) / this.pace,
        rolling: this.entered && this.rolling,
      },
    };
  }
}
