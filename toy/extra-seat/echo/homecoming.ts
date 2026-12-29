import type { DreamSave } from "./dream";
import type { Checkpoint, Play } from "./play";
import type { Visit, YearSave } from "./pressureBook";

// Save just the departures. A stacked Checkpoint would duplicate the photo,
// retain future rooms and grow again every time a dinner was replayed.
type Departure = {
  dream: DreamSave;
  items: number[];
  time: number;
  lost: number;
};
export type Homecoming = { past: Visit[]; office?: Departure; train?: Departure };

export const settled = (v: Visit) => v === "sat" || v === "spoke";
export const isVisit = (v: Visit) => v === "work" || v === "left" || v === "away" || settled(v);

// Text messages have no voice or chase behaviour. They live alongside
// the voice history without changing what R, the wheel or the album do.
export function familyText(p: Play) {
  const [first, next] = p.homecoming.past;
  if (p.echoes.meal.reconciled) return null;
  if (p.story.city && p.stage >= 5) {
    if (p.stage === 5) return next === "work"
      ? ["妈", "除夕　23:47", "去年初三你也在改稿。老师说，老是熬夜盯着电脑，得有人管。"]
      : ["妈", "除夕　23:47", "二姨介绍的老师问，你晚上用电脑，是不是都在打游戏？"];
    if (p.stage === 6) return ["二姨", "昨天　19:18", "上回那位老师，过年也在棉川。我把你家地址给他了。"];
    return ["妈", "今天　17:16", "锅一直温着。你回来，我们就吃顿饭。"];
  }
  if (next && next !== "away") {
    if (next === "work") return ["妈", "初四　07:51", "看你四点还在线，就没叫你。你爸没去医院。"];
    if (next === "left") return ["爸", "初四　09:02", "号过了，不用赶过来。房子的地址你妈发你了。"];
    return ["爸", "初四　13:09", "车上睡会儿。牙不疼了。请的那天假，单位扣钱吗？"];
  }
  if (!first || first === "away") return null;
  if (first === "work") return ["妈", "初一　03:17", "看见你的灯还亮着。锅里有粥，二姨那边我先替你应了。"];
  if (first === "left") return ["二姨", "初一　10:08", "人家姑娘等到九点半。你妈一早就赶来赔不是了。"];
  return ["新的朋友", "初一　08:13", "我也跟我妈说清楚了。今天终于能睡个懒觉。谢谢你。"];
}

export function validVisit(data: YearSave) {
  const { address, past } = data;
  return Number.isInteger(address) && address >= 0 && address <= 2 &&
    Array.isArray(past) && past.length <= 3 && past.every(isVisit) &&
    (past.length < 3 || past.every(settled));
}
export function atHome(p: Play | Checkpoint, visit: YearSave) {
  if (!validVisit(visit)) return false;
  const story = "story" in p ? p.story : p.dream;
  // The earliest city checkpoints predate the dream chapter field.
  if (!story || story.chapter === "city") return p.stage === 7 || (p.stage === 4 && visit.past.length === 1);
  return visit.past.length === 0 && story.chapter === "date" && story.round === 1 && !story.hours?.inside;
}
// A chapter can be selected before Continue has restored an old dinner.
// Read the history at its original stop. The destination may be earlier,
// and the last visit always belongs to the door chosen on this run.
export function replayHomecoming(data?: Checkpoint | null): Homecoming | undefined {
  if (!data?.years || !atHome(data, data.years)) return data?.homecoming;
  return { ...data.homecoming, past: data.years.past.slice(0, 2) };
}
function departure(v: Departure | undefined, train: boolean) {
  const d = v?.dream;
  if (!d || !v || !Array.isArray(d.messages) || !Array.isArray(d.toasts) || !Array.isArray(v.items) ||
      !Number.isFinite(v.time) || !Number.isFinite(v.lost) ||
      (train ? d.chapter !== "city" : d.chapter !== "date" || d.round !== 1 || d.hours?.inside)) return undefined;
  return v;
}
export function restoreHomecoming(p: Play, data?: Checkpoint | null): Homecoming {
  const s = p.story;
  // A save at the office exit already contains the next appointment.
  // During the meal itself the decision being made is not history yet.
  let n = s.city ? (p.stage >= 4 ? 2 : 1) : s.last || (s.chapter === "date" && s.round > 0) ? 1 : 0;
  const saved = data?.years && atHome(p, data.years) ? data.years.past : undefined;
  if (saved) n = Math.min(n, saved.length);
  const record = replayHomecoming(data);
  const past = Array.from({ length: n }, (_, i) => {
    const v = saved?.[i] ?? record?.past?.[i];
    if (v && isVisit(v)) return v;
    // No invented conversation or automatic reconciliation for older saves
    // that had already passed a new stop. They can replay the missing year.
    return "away" as const;
  });
  return {
    past,
    office: departure(record?.office, false),
    train: p.stage >= 4 && n > 0 ? departure(record?.train, true) : undefined,
  };
}

export function bankDeparture(p: Play, year: 0 | 1) {
  p.homecoming[year ? "train" : "office"] = {
    dream: p.story.snapshot(true),
    items: Array.from(p.items),
    time: p.elapsed,
    lost: p.lost,
  };
}

// This is also the short trial's opening. Its first desk was cleared,
// but both remaining evenings and the whole story beyond them are playable.
export function firstHoliday(): Checkpoint {
  return {
    dream: {
      chapter: "date",
      round: 1,
      messages: ["one"],
      toasts: [],
      met: false,
      packed: true,
      retry: 0,
      meetings: ["declined", null, null],
      hours: { inside: false, kept: [true, null, null] },
    },
    stage: 0,
    years: { address: 1, past: [], train: [] },
    items: [],
    time: 0,
    lost: 0,
  };
}

// Never rewind an inventory or a phone by subtracting arbitrary objects.
// Start from the original snapshot. The one station print stays in WalkSave.
export function rewindHome(p: Play, year: number): Checkpoint {
  const { office, train, past } = p.homecoming;
  if (!year) {
    const entry = firstHoliday();
    return office ? { ...entry, ...office, homecoming: { past: [], office } } : entry;
  }
  return {
    ...train,
    dream: train?.dream ?? {
      chapter: "city",
      round: 2,
      met: p.story.met,
      umbrella: p.story.umbrella,
      messages: ["one", "two", "three"],
      toasts: [],
      hours: {
        inside: false,
        kept: [...p.story.hours.kept],
        reserved: p.story.hours.clinic.held || undefined,
      },
      retry: 0,
    },
    walk: p.pair ? { ...p.walk.story } : undefined,
    // Both old-street stops, like the station photo, are before this
    // train. Carry only what this playthrough actually picked up.
    dryer: p.dryer,
    mended: p.stitch > 0,
    homecoming: { past: past.slice(0, 1), office, train },
    stage: 4,
    items: train?.items ?? Array.from(p.items).filter(item => item >= 0 && item < 5),
    time: train?.time ?? 0,
    lost: train?.lost ?? 0,
    years: { address: 1, past: past.slice(0, 1) },
  };
}
