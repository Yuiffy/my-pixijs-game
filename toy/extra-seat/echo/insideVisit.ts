import { seats } from "./echoes";
import { dinnerGuest, dinnerReply, drawingAtDinner } from "./weddingKin";
import { banquetTables, dist, shifts, visible } from "./plan";
import type { Play } from "./play";

// The picture can be rescued twice along the same route, including by someone
// who went through the opposite showroom. There is only one sheet to take.
export const drawings = [
  { x: -14.99, z: 94.71 },
  { x: -3.52, z: 104.73 },
];

// The portfolio stands just off the carpet. It has its own collision
// footprint and never occupies the path used by the six-second echo.
export const easel = { x: -1.89, z: 132.51, yaw: Math.PI - 0.59 };
const portraitReach = 2.57;

// The pressure mat and the physical reader both accept the same badge.
// Share the reader's position with the model so the slot stays reachable.
export const badgeReaders = shifts.map(([pad]) => {
  const x = pad.x + 1.592;
  const z = pad.z + 0.972;
  return { x, z, slot: { x: x - 0.268, z } };
});

function canCheckIn(g: Play, room: number) {
  if (dist(g, shifts[room][0]) < 1.41) return true;
  const { slot } = badgeReaders[room];
  if (g.x >= slot.x || dist(g, slot) > 1.15) return false;
  return (
    g.pitch < 0.55 &&
    Math.cos(Math.atan2(slot.x - g.x, slot.z - g.z) - g.yaw) > 0.52 &&
    visible(g, slot, 0.02, 1.31)
  );
}

export type VisitSave = {
  drawing?: boolean;
  tookSoup?: true;
  office?: boolean;
  overtime?: boolean;
  excused?: boolean;
  helper?: number;
  pending?: boolean;
};

export type VisitAction = {
  kind: "extra";
  activity: "drawing" | "badge" | "cup" | "portrait";
  label: string;
  index: number;
};

// A slower alternative to racing the six-second clock. One work badge can
// keep a shift. A person at the table can take over ONE of the other places.
// Neither costs the player a coin or consumes their optional side quest.
export class FamilyVisit {
  drawing = false;
  tookSoup = false;
  office = false;
  overtime = false;
  excused = false;
  turning = 0;
  // Only a physical trip downstairs carries the clip sound into the hall.
  // Loading a checkpoint keeps the interaction, never the entrance effect.
  paperEcho = 0;
  get glint() {
    const t = (1.58 - this.paperEcho) / 1.32;
    return t > 0 && t < 1 ? Math.sin(Math.PI * t) ** 2 : 0;
  }
  helper = -1;
  toast = 0;
  reply = false;
  private talking = false;
  get response() {
    return dinnerReply(this.helper, drawingAtDinner(this));
  }
  shadow = 0;
  signedAt = -100;
  hand = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 };
  stamp = 0;
  fold = 0;
  taken = -1;
  private steppedIn = false;
  private lastCoin = -1;
  answer: { seat: number; time: number } | null = null;

  get place() {
    return seats[this.helper]?.pad ?? -1;
  }
  save(): VisitSave {
    return {
      drawing: this.drawing,
      tookSoup: this.tookSoup || undefined,
      office: this.office,
      overtime: this.overtime,
      excused: this.excused || undefined,
      helper: this.helper,
      pending: this.reply || undefined,
    };
  }
  restore(data?: VisitSave) {
    this.drawing = !!data?.drawing;
    this.office = !!data?.office;
    this.overtime = !!data?.overtime;
    this.excused = !!data?.excused;
    this.turning = 0;
    this.paperEcho = 0;
    const index = data?.helper ?? -1;
    this.helper = Number.isInteger(index) && seats[index]?.pad > 0 ? index : -1;
    // Older saves tell us it was soup if the player had no drawing yet.
    this.tookSoup = this.place === 2 && (!this.drawing || data?.tookSoup === true);
    this.reply = !!(data?.pending && this.response);
    this.talking = false;
    this.shadow = 0;
    this.signedAt = -100;
    this.stamp = 0;
    this.toast = 0;
    this.fold = 0;
    this.taken = -1;
    this.steppedIn = false;
    this.lastCoin = -1;
    this.answer = null;
  }
  covers(room: number, i: number) {
    if (i === 0) return room === 0 ? this.office : this.overtime;
    return room === 1 && (this.place === i || (i === 1 && this.excused));
  }
  mayTurn(g: Play) {
    return g.keptPrint && !this.covers(1, 1) && !g.echoes.open[1] && !g.side.carried;
  }
  facingPortrait(g: Play, reach: number) {
    return this.mayTurn(g) && this.lookingAtEasel(g, reach);
  }
  // Distant floor markers can project onto either face of the easel.
  // Leave them up for guests who skipped the print or used a cousin's toast.
  readingPortrait(g: Play) {
    return !g.side.carried && (this.excused || this.mayTurn(g)) && this.lookingAtEasel(g, portraitReach);
  }
  lookingAtEasel(g: Play, reach: number) {
    return dist(g, easel) < reach && g.pitch > -0.94 && g.pitch < 0.59 &&
      Math.cos(Math.atan2(easel.x - g.x, easel.z - g.z) - g.yaw) > 0.8 &&
      (g.x - easel.x) * Math.sin(easel.yaw) + (g.z - easel.z) * Math.cos(easel.yaw) > 0.22;
  }
  private canHelp(g: Play, pad: number) {
    return this.helper < 0 && pad > 0 && !this.covers(1, pad) && !(pad === 2 && g.side.rested);
  }
  offered(g: Play, i: number) {
    return this.canHelp(g, seats[i].pad) && g.echoes.guests[i].here;
  }
  nearby(g: Play): VisitAction | null {
    if (g.region === 4 && !this.drawing) {
      const index = drawings.findIndex(
        (v) => v.z > g.z &&
          dist(g, v) < 2.07 &&
          Math.cos(Math.atan2(v.x - g.x, v.z - g.z) - g.yaw) > 0.51 &&
          visible(g, v, 0.01, 1.4),
      );
      if (index >= 0) return { kind: "extra", activity: "drawing", index, label: "收起那张蜡笔画" };
    }
    const k = g.region - 5;
    if (k < 0 || k > 1) return null;
    if (!g.echoes.open[k] && !this.covers(k, 0) && canCheckIn(g, k)) return { kind: "extra", activity: "badge", index: k, label: "刷工牌" };
    if (k === 1 && this.facingPortrait(g, portraitReach)) {
      return { kind: "extra", activity: "portrait", index: 1, label: "把迎宾照翻面" };
    }
    if (k === 1 && this.helper < 0 && !g.side.carried) {
      const index = seats.findIndex(
        (seat, i) => this.offered(g, i) &&
          dist(g, seat) < 2.36 &&
          Math.cos(Math.atan2(seat.x - g.x, seat.z - g.z) - g.yaw) > 0.59 &&
          visible(g, seat, 0.02, 1.37),
      );
      if (index >= 0) {
        const guest = dinnerGuest(index);
        const label = seats[index].pad === 1
          ? `和${guest}碰杯`
          : this.drawing ? `给${guest}看蜡笔画` : `接过${guest}递的汤`;
        return { kind: "extra", activity: "cup", index, label };
      }
    }
    return null;
  }
  use(g: Play, { activity, index }: VisitAction) {
    const { x, y, z, yaw, pitch } = g;
    this.hand = { x, y, z, yaw, pitch };
    if (activity === "drawing") {
      this.drawing = true;
      this.taken = index;
      this.fold = 1;
      g.sound("envelope", drawings[index]);
      g.flash("背面有一行铅笔字。小宁，一年级。", 2.9);
    } else if (activity === "portrait") {
      this.paperEcho = 0;
      this.excused = true;
      this.turning = 1;
      g.sound("envelope", easel);
    } else if (activity === "badge") {
      if (index === 0) this.office = true;
      else this.overtime = true;
      this.stamp = 1;
      this.signedAt = g.clock;
      g.sound("phoneTap", shifts[index][0]);
    } else {
      this.helper = index;
      this.tookSoup = this.place === 2 && !this.drawing;
      this.toast = 1;
      this.reply = true;
      this.talking = false;
      g.sound(this.place === 1 ? "clink" : this.tookSoup ? "porcelain" : "envelope", seats[index]);
    }
    g.save();
  }
  // Throwing a coin into a place setting is a second way to call a
  // relative. Someone answers at the *other* table. The player still has
  // to turn, meet them and ask for help; this does not light a place.
  private tableCall(g: Play, dt: number) {
    const q = g.echoes.distraction;
    if (g.region !== 6) {
      this.answer = null;
      return;
    }
    if (q && q.until > g.clock && q.until !== this.lastCoin) {
      this.lastCoin = q.until;
      const side = Math.sign(q.x);
      // Match the square seat-and-table collision footprint, including the
      // visible near corners that stop a coin just short of the tabletop.
      const dx = Math.abs(q.x - side * banquetTables.x);
      const near = Math.abs(q.z - banquetTables.front);
      const far = Math.abs(q.z - banquetTables.rear);
      if (side && dx < 2.08 && Math.min(near, far) < 2.08) {
        // A turned portrait covers the banquet, the rabbit covers care.
        // Never send someone across the room for help already given.
        const first = far < near && Math.abs(q.x) < banquetTables.x ? 2 : 1;
        const place = this.canHelp(g, first) ? first : 3 - first;
        if (this.canHelp(g, place)) {
          g.echoes.invited[place] = true;
          this.answer = { seat: (side > 0 ? 3 : 0) + place, time: g.clock };
        }
      }
    }
    if (!this.answer) return;
    if (!this.canHelp(g, seats[this.answer.seat].pad)) {
      this.answer = null;
      return;
    }
    const guest = g.echoes.guests[this.answer.seat];
    if (!guest.here) {
      // The coin calls someone at the opposite table. They can sit while
      // off the edge of the picture, even if that table is still ahead.
      // On a wide screen wait for a glance away. Allow for pitch, the
      // widest running lens and a shoulder's clearance on either side.
      const seat = seats[this.answer.seat];
      const x = seat.x - g.x;
      const z = seat.z - g.z;
      const sin = Math.sin(g.yaw);
      const cos = Math.cos(g.yaw);
      const across = Math.abs(x * cos - z * sin);
      const depth = (x * sin + z * cos) * Math.cos(g.pitch) + 1.7 * Math.abs(Math.sin(g.pitch));
      const slope = 0.76 * g.viewAspect;
      if (across > Math.max(0, depth) * slope + 0.74 * Math.hypot(1, slope)) guest.here = true;
    }
    const t = g.clock - this.answer.time;
    if (t >= 0.434 && t - dt < 0.434) g.sound("clink", seats[this.answer.seat]);
    if (t > 3.128) this.answer = null;
  }

  tick(g: Play, dt: number) {
    this.tableCall(g, dt);
    if (this.paperEcho > 0) {
      const before = this.paperEcho;
      this.paperEcho = g.region === 6 && this.mayTurn(g) ? Math.max(0, before - dt) : 0;
      if (before > 1.39 && this.paperEcho > 0 && this.paperEcho <= 1.39) g.sound("reelTooth", easel);
    }
    // The person who agreed to stay is still at their seat on reload.
    // The other guests only return when the player looks away.
    if (this.helper >= 0 && g.region === 6) g.echoes.guests[this.helper].here = true;
    if (g.region === 4 && !this.steppedIn && Math.abs(g.x) > 7 && g.z > 95.42 && g.z < 100.45) {
      this.steppedIn = true;
      g.sound("softStep", { x: Math.sign(g.x) * 14.61, z: 99.63 });
    }
    this.fold = Math.max(0, this.fold - dt * 0.91);
    if (this.turning > 0) {
      this.turning = Math.max(0, this.turning - dt * 1.04);
      if (!this.turning) {
        g.sound("reelStop", easel);
        g.sound("clink", shifts[1][1]);
        g.flash("礼到了。今晚我去放电影。", 3.1);
      }
    }
    const last = this.stamp;
    this.stamp = Math.max(0, this.stamp - dt * 1.3);
    this.toast = Math.max(0, this.toast - dt * 0.38);
    // Let the hand-off and the uncle's toast finish first. In particular
    // Dad should never answer from Mom's chair across the room.
    if (this.reply && this.response && g.mode === "play") {
      // A sprint can reach the sill before the drawing is unfolded.
      // Only a live hand-off can carry that last step into the hall.
      // Beyond it, leave the next call to the table clear.
      const crossing = this.toast > 0 && g.region === 7 && g.z < 147;
      const showing = drawingAtDinner(this) && this.place === 2 && !crossing;
      if (this.talking && g.story.line?.id !== this.response) {
        this.talking = false;
        this.reply = false;
        g.save();
      } else if (!this.talking && this.toast < (showing ? 0.64 : 0.73) &&
          (g.region === 6 || crossing) && !g.story.line && !g.story.phone) {
        this.talking = true;
        g.story.say(g, this.response, seats[this.helper]);
      }
    }
    const room = g.region - 5;
    const active = (room === 0 || room === 1) && this.covers(room, 0);
    const far = active && dist(g, shifts[room][0]) > 0.98;
    if (active && last > 0.22 && this.stamp <= 0.22) {
      g.sound("phoneTap", shifts[room][0]);
      g.flash(room === 0 ? "又响了一声打卡。回家吧。" : "工位上有人了。", 2.13);
    }

    this.shadow = far ? Math.min(1, this.shadow + dt * 3.7) : 0;
  }
}
