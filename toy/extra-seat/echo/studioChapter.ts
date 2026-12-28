import * as T from "three";
import { releaseRoom } from "./firstFrame";
import { lines, type Phrase } from "./lines";
import { clamp, dist } from "./plan";
import type { Play } from "./play";
import { studioCameraView } from "./studioCamera";
import { studioHaunt } from "./studioHaunt";
import { studioPlace } from "./studioPlace";
import { studioTicket } from "./studioTicket";
import { studioPrint } from "./studioPrint";
import { StudioBuild } from "./studioBuild";
import {
  studioClear,
  studioCounter,
  studioSeat,
  studioSpawn,
  studioExit,
  studioSink,
  studioDoor,
} from "./studioPlan";
import { studioPhone } from "./studioPhone";
import { SelfPortrait } from "./studioPortrait";
import type { LightEdge } from "./lightEdge";
import { PaperBath, smooth } from "./studioBath";

const access = "chopsticks.echo.lin.photo";
let granted = false;
export function hasStudio() {
  if (granted) return true;
  try {
    return !!localStorage.getItem(access);
  } catch {
    return false;
  }
}
export function unlockStudio() {
  granted = true;
  try {
    localStorage.setItem(access, "open");
  } catch {
    /* Session-only access. */
  }
}
function remember(p: Play) {
  const { x, z, yaw, pitch, warning, sprint, listening, clock, mode } = p;
  return { x, z, yaw, pitch, warning, sprint, listening, clock, mode };
}

const atBath = { x: 0, z: 17.92 };
export const targets = [
  studioCounter,
  studioSeat,
  studioSeat,
  { x: 3.66, z: 15.66 },
  atBath,
  studioSeat,
  studioSeat,
  atBath,
  studioExit,
  studioExit,
];
export const objectives = [
  "去光记，取一张单人号",
  "绕过相机，坐上摄影凳",
  "不要眨眼",
  "绕开幕布，进红灯下的暗房",
  "在显影台冲洗底片",
  "穿过相框，回摄影凳重拍",
  "这次，只看镜头",
  "回暗房，冲出自己的照片",
  "从暗房后门走出去",
  "给自己留一张",
];

export class StudioChapter {
  private readonly scene = new T.Scene();
  private readonly camera = new T.PerspectiveCamera(70, 1, 0.027, 52);
  private readonly room = studioPlace(this.scene);
  private readonly props = new StudioBuild(this.scene);
  private readonly rig;
  private readonly set: T.Object3D[];
  private readonly phone = studioPhone(this.scene);
  private raised = false;
  delivered = false;
  phoneLift = 0;
  wish = -1;
  portrait = new SelfPortrait();
  reshooting = false;
  private original?: HTMLCanvasElement;
  // Keep the story shots intact. One additional print per outfit bounds
  // the CPU-side gallery even for a long series of reshoots.
  readonly reprints = new Map<string, HTMLCanvasElement>();
  private readonly booth = studioTicket(this.props);
  private readonly wash = studioPrint(this.props);
  private readonly people = studioHaunt(this.scene);
  private main;
  private line;
  private step = 0;
  private speed = 0;
  private fire = false;
  private wait = 0;
  private spoken = new Set<Phrase>();
  readonly bath = new PaperBath();
  time = 0;
  elapsed = 0;
  stage = 0;
  retries = 0;
  easing = 0;
  hint = "";
  hintTime = 0;
  constructor(
    readonly p: Play,
    private readonly renderer: T.WebGLRenderer,
  ) {
    this.scene.background = new T.Color(0x172122);
    this.rig = studioCameraView(this.scene, renderer);
    this.props.finish("自助冲印");
    // The shared interaction glint joins the scene later, during play.
    this.set = this.scene.children.slice();
    this.main = remember(p);
    this.line = p.story.line;
  }
  get taking() {
    return this.stage === 2 || this.stage === 6;
  }
  get chasing() {
    return this.stage === 3 || this.stage === 5;
  }
  get threat() {
    return this.people.snapshot();
  }
  get task() {
    if (this.stage === 5 && this.p.z > 15.53) return "转身，从两侧回影棚重拍";
    if (this.stage === 8 && this.p.z > 22.4) {
      if (this.p.z < 29.11) return "去江边吹吹风";
      if (!this.delivered) return "听一听妈妈的回信";
      return this.wish >= 0 ? "新年快乐，林雨" : "衣袋里还有一枚硬币";
    }
    return objectives[this.stage];
  }
  get near() {
    const { p } = this;
    if (this.wait || this.taking) return "";
    if (
      this.stage === 8 &&
      this.delivered &&
      p.z >= 29.11 &&
      this.elapsed >= 10.9 &&
      (this.wish < 0 || this.wish > 3.18)
    ) return this.phoneLift > 0.65 ? "E   收好手机，回家" : "E   回家";
    if (this.bath.busy) return this.bath.hint;
    switch (this.stage) {
      case 0:
        return dist(p, studioCounter) < 1.91 ? "E   取号 · 一人一张" : "";
      case 1:
      case 5:
        return dist(p, studioSeat) < 1.61 ? (this.stage === 1 ? "E   坐下拍照" : "E   重拍一张") : "";
      case 4:
      case 7:
        return p.z < 17.96 && dist(p, atBath) < 1.58 ? "E   把相纸放进显影液" : "";
      default:
        return "";
    }
  }
  get framing() {
    return this.stage === 6 && !this.portrait.released && this.elapsed >= 4.09;
  }
  get canThrow() {
    return (
      this.stage === 8 &&
      this.wish < 0 &&
      this.p.z >= 29.11 &&
      this.p.pitch < 0.43 &&
      Math.cos(this.p.yaw) > 0.743
    );
  }
  key(code: string) {
    if (this.bath.engaged) this.bath.key(code);
    if (this.framing && this.portrait.key(code)) this.p.sound("meter");
    if (this.stage === 8 && this.delivered && code === "Tab") {
      this.raised = !this.raised;
      this.p.sound("phoneTap");
    }
  }
  get retry() {
    return this.wait;
  }
  get flash() {
    if (this.wait) return 0.33 + 0.53 * smooth((1.19 - this.wait) * 8);
    if (this.easing) return smooth(this.easing * 2.04) * 0.86;
    return this.chasing ? this.threat.flash * 0.32 : 0;
  }
  begin() {
    const { p } = this;
    if (p.studio === null) {
      this.main = remember(p);
      this.line = p.story.line;
    }
    p.story.line = null;
    p.keys.clear();
    Object.assign(p, {
      x: studioSpawn.x,
      z: studioSpawn.z,
      yaw: studioSpawn.yaw,
      pitch: -0.028,
      warning: 0,
      sprint: false,
      listening: false,
      mode: "play",
    });
    this.bath.reset();
    this.room.reset();
    this.raised = false;
    this.delivered = false;
    this.phoneLift = 0;
    this.wish = -1;
    this.portrait = new SelfPortrait();
    this.reshooting = false;
    this.clearPrints();
    this.spoken.clear();
    this.time = 0;
    this.step = 0;
    this.speed = 0;
    this.wait = 0;
    this.retries = 0;
    this.easing = 0;
    this.setStage(0);
    this.say("studioStart");
  }
  back() {
    const { p } = this;
    p.keys.clear();
    p.studio = null;
    Object.assign(p, this.main);
    p.story.line = this.line;
    this.renderer.shadowMap.needsUpdate = true;
    this.clearPrints();
    releaseRoom(...this.set);
  }
  private clearPrints() {
    this.original = undefined;
    this.reprints.clear();
    this.rig.clearPrints();
  }
  print(solo: boolean) {
    if (!solo) return this.rig.print(false);
    this.original ??= this.rig.print(true);
    return this.original;
  }
  reshoot() {
    if (this.p.studio !== 9 || this.p.mode !== "end") return;
    const { p } = this;
    p.story.line = null;
    p.keys.clear();
    p.mode = "play";
    p.listening = false;
    this.phoneLift = 0;
    this.reshooting = true;
    this.portrait.released = false;
    this.setStage(6);
    this.elapsed = 4.09;
    this.rig.preview(this.portrait.pose(false), this.portrait.idle, this.portrait.look);
  }
  album(exposed = false) {
    if (!this.reshooting) return;
    if (exposed) {
      const name = this.portrait.outfit;
      this.reprints.delete(name);
      this.reprints.set(name, this.rig.print(true));
    }
    this.reshooting = false;
    this.p.keys.clear();
    this.setStage(9);
    this.p.mode = "end";
  }
  notice(words: string, seconds = 1.4) {
    this.hint = words;
    this.hintTime = seconds;
  }
  private setStage(stage: number) {
    this.stage = stage;
    this.p.studio = stage;
    this.elapsed = 0;
    this.hintTime = 0;
    this.fire = false;
    this.p.warning = 0;
    this.people.reset(stage);
  }
  private say(id: Phrase) {
    this.spoken.add(id);
    this.p.story.line = { id, start: this.p.clock, person: -1 };
    if (id === "studioMum" || id === "studioLast") this.p.sound("ping");
  }
  private pose(z: number, yaw = 0) {
    Object.assign(this.p, { x: 0, z, yaw, pitch: -0.052, sprint: false });
    this.speed = 0;
  }
  use() {
    const { p } = this;
    if (this.framing) {
      this.portrait.released = true;
      this.rig.preview(this.portrait.pose(true), this.portrait.idle, this.portrait.look);
      this.rig.start(true);
      this.p.sound("focus");
      this.elapsed = 4.462;
      return;
    }
    if (!this.near) return;
    if (this.stage === 8) {
      p.keys.clear();
      p.sprint = false;
      this.raised = false;
      this.setStage(9);
      p.sound("phoneTap");
      return;
    }
    if (this.bath.busy) {
      if (!this.bath.done || !this.bath.engaged) return;
      this.bath.take();
      p.sound("envelope");
      if (this.stage === 4) {
        this.setStage(5);
        this.say("studioUndo");
      } else {
        this.setStage(8);
        this.say("studioBye");
        p.sound("curtain", studioDoor);
      }
      return;
    }
    if (this.stage === 0) {
      this.setStage(1);
      p.sound("tape", studioCounter);
      this.say("studioMum");
    } else if (this.stage === 1 || this.stage === 5) {
      const retake = this.stage === 5;
      this.setStage(retake ? 6 : 2);
      p.sound("chair", studioSeat);
      if (retake) this.rig.preview(this.portrait.pose(false), 0, this.portrait.look);
      else this.rig.start(false);
      p.keys.clear();
      p.sprint = false;
    } else {
      this.bath.start(this.stage === 7);
      p.keys.clear();
      p.sound("studioRipple", studioSink);
      p.sprint = false;
    }
  }
  expose() {
    if (this.stage === 8) {
      if (this.canThrow) {
        const { p } = this;
        this.room.toss(this.time, p.x, p.z, p.yaw);
        this.wish = 0;
        this.raised = false;
        p.sound("keysJingle");
      }
      return;
    }
    if (!this.wait && this.chasing && !this.bath.busy) this.fire = true;
    else if ((this.bath.done && this.bath.engaged) || (!this.chasing && !this.bath.busy)) this.use();
  }
  mouse(dx: number, dy: number, sensitivity: number) {
    if (this.framing) {
      this.portrait.rotate(dx * sensitivity, dy * sensitivity);
      return true;
    }
    if (this.bath.busy) {
      this.bath.mouse(dx);
      return true;
    }
    return this.taking || this.stage === 9 || this.wait > 0;
  }
  private safe(x: number, z: number) {
    if (z > 21.96 && this.stage < 8) return false;
    if (z > 15.184 && this.stage < 2) return false;
    return studioClear(x, z);
  }
  private walk(dt: number) {
    const { p } = this;
    const has = (code: string) => Number(p.keys.has(code));
    p.yaw += (has("ArrowLeft") - has("ArrowRight")) * dt * 2.26;
    p.pitch = clamp(p.pitch + (has("ArrowUp") - has("ArrowDown")) * dt * 1.62, -1.38, 1.36);
    const f = has("KeyW") - has("KeyS");
    const s = has("KeyA") - has("KeyD");
    const len = Math.hypot(f, s);
    p.sprint = !!(len && (has("ShiftLeft") || has("ShiftRight")));
    const v = ((p.sprint ? 3.4 : 1.9) * dt) / Math.max(1, len);
    const ax = p.x;
    const az = p.z;
    const nx = p.x + v * (f * Math.sin(p.yaw) + s * Math.cos(p.yaw));
    const nz = p.z + v * (f * Math.cos(p.yaw) - s * Math.sin(p.yaw));
    if (this.safe(nx, p.z)) p.x = nx;
    if (this.safe(p.x, nz)) p.z = nz;
    this.people.tick(dt, p, this.stage, this.fire, p.sound);
    this.fire = false;
    const d = Math.hypot(p.x - ax, p.z - az);
    this.speed += (Math.min(1, d / (dt * 1.77)) - this.speed) * (1 - Math.exp(-9 * dt));
    const before = Math.floor(this.step / 0.824);
    this.step += d;
    if (Math.floor(this.step / 0.824) > before) p.sound(p.sprint ? "run" : p.z > 15.5 ? "softStep" : "step");
  }
  private sit(dt: number) {
    if (this.framing) {
      this.elapsed = 4.09;
      this.portrait.tick(dt, this.p.keys);
      this.rig.preview(this.portrait.pose(false), this.portrait.idle, this.portrait.look);
      return;
    }
    const t = this.elapsed;
    const crossed = (second: number) => t >= second && t - dt < second;
    if (crossed(1.79)) this.say(this.stage === 2 ? "studioSit" : "studioReady");
    if (this.stage === 2 && crossed(3.95)) this.p.sound("focus");
    if (crossed(this.rig.shutter)) this.p.sound(this.stage === 2 ? "shutter" : "kept");
    if (this.stage === 2 && crossed(5.12)) this.say("studioCrowd");
    if (this.reshooting && t > this.rig.shutter + 0.76) {
      this.album(true);
      return;
    }
    if (t < this.rig.duration) return;
    this.pose(11.8);
    this.setStage(this.stage + 1);
    this.p.keys.clear();
  }
  tick(dt: number) {
    const { p } = this;
    if (p.mode !== "play") return;
    p.clock += dt;
    this.elapsed += dt;
    this.time += dt;
    this.hintTime = Math.max(0, this.hintTime - dt);
    this.easing = Math.max(0, this.easing - dt);
    if (this.stage === 9) {
      this.phoneLift = clamp(this.phoneLift - dt * 1.9);
      if (this.elapsed > 0.67) p.mode = "end";
      return;
    }
    const { line } = p.story;
    if (line && p.clock - line.start > lines[line.id].seconds + 0.153) p.story.line = null;
    if (this.taking) {
      this.sit(dt);
      return;
    }
    if (this.wait) {
      this.wait = Math.max(0, this.wait - dt);
      if (!this.wait) {
        this.pose(this.stage === 3 ? 11.8 : 17.23, this.stage === 5 ? Math.PI : 0);
        this.setStage(this.stage);
        this.easing = 0.493;
        this.notice(this.stage === 5 ? "对准灯箱补一闪，左右都能过。" : "对准举框的人，按左键闪光。", 2.1);
      }
      return;
    }
    this.bath.tick(p, dt);
    if (!this.bath.busy) this.walk(dt);
    if (this.chasing) {
      const { threat } = this;
      p.warning = threat.tension;
      if (threat.retry) {
        this.retries++;
        this.wait = 1.17;
        p.keys.clear();
        p.sprint = false;
        return;
      }
      if (this.stage === 3 && p.z > 16.3) this.setStage(4);
    }
    if (this.stage === 4 && !p.story.line && !this.spoken.has("studioFear")) this.say("studioFear");
    if (this.stage === 8) {
      if (!this.spoken.has("studioLast") && this.elapsed >= 5.26) this.say("studioLast");
      if (this.wish >= 0) {
        this.wish += dt;
        if (this.wish >= 1.13 && this.wish - dt < 1.13) p.sound("studioRipple", { x: p.x, z: 32.77 });
        if (this.wish >= 1.56 && this.wish - dt < 1.56) p.sound("bird", { x: 1.6, z: 32.85 });
      }
      if (!this.delivered && this.elapsed >= 9.32 && p.z > 25.85 && (this.wish < 0 || this.wish > 3.94)) {
        this.delivered = true;
        this.raised = true;
        p.sound("phoneTap");
      }
      this.phoneLift = clamp(this.phoneLift + dt * (this.raised ? 1.39 : -1.81));
    }
  }
  private glint(light: LightEdge) {
    const { stage, p } = this;
    if (p.mode !== "play" || this.bath.busy || this.taking || this.wait || this.retry) return;
    if (!light.begin(this.camera, p, this.scene)) return;
    const near = !!this.near;
    if (stage === 0) {
      const { x, y, z } = studioCounter;
      light.face("ticket-button", near, x - 0.174, y + 0.199, z - 0.271, 0.106, 0.106, Math.PI, 0, 1, 5);
    } else if (stage === 1 || stage === 5) {
      light.top("stool", near, studioSeat.x, 0.479, studioSeat.z, 0.478, 0.478, 0, 1, 7.2);
    } else if (stage === 4 || stage === 7) {
      light.top("developer", near, 0, studioSink.y + 0.114, studioSink.z, 0.84, 1.042, 0, 0.023);
    }
    light.finish();
  }
  draw(light: LightEdge) {
    const { p, camera, renderer } = this;
    const { flash, tension } = this.threat;
    this.room(this.time, this.stage, tension, flash, this.p.z);
    this.props.show(this.time, this.stage, tension, flash);
    this.booth(this.stage, this.elapsed);
    const paper = this.bath.engaged ? this.rig.photo(this.stage === 7) : null;
    this.wash(paper, this.time, this.bath.tilt, this.bath.fraction, smooth(this.bath.dry));
    this.people.draw(this.time, this.stage);
    const swaying = this.bath.busy ? 0 : this.speed;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.fov = 70 + Number(p.sprint) * 2.3;
    camera.position.set(p.x, studioSpawn.y + 0.025 * swaying * Math.sin(this.step * 5.7), p.z);
    camera.rotation.set(p.pitch, p.yaw + Math.PI, 0.005 * swaying * Math.cos(this.step * 2.86), "YXZ");
    this.bath.aim(camera);
    this.rig.draw(this.time, this.stage, this.elapsed, camera, tension);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    this.phone.draw(camera, this.rig.photo(true), this.phoneLift, this.time);
    this.glint(light);
    renderer.info.reset();
    renderer.setRenderTarget(null);
    renderer.render(this.scene, camera);
  }
  snapshot() {
    return {
      stage: this.stage,
      elapsed: this.elapsed,
      time: this.time,
      task: this.task,
      near: this.near,
      threat: this.threat,
      flash: this.flash,
      retries: this.retries,
      waiting: this.wait,
      film: this.taking,
      framing: this.framing,
      reshooting: this.reshooting,
      prints: Array.from(this.reprints.keys()),
      outfit: this.portrait.outfit,
      settings: { name: this.portrait.title, hue: this.portrait.hue, ...this.portrait.pose(true) },
      phone: this.phoneLift,
      delivered: this.delivered,
      wish: this.wish,
      canThrow: this.canThrow,
      line: this.p.story.line?.id,
      bath: this.bath.snapshot(),
      help: this.hintTime ? this.hint : this.threat.help,
      photos: this.stage >= 7 ? 2 : this.stage >= 3 ? 1 : 0,
    };
  }
}
