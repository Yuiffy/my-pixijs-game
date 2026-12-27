import { lines, type Phrase } from "./lines";
import { pictureAtHome } from "./weddingKin";
import mouths from "./score/year-mouths.json";
import type { Play } from "./play";
import type { PressureFrame } from "./pressureFrame";

export type Year = PressureFrame["year"];
export type Break = "fight" | "school" | "low";
export type Visit = "work" | "left" | "spoke" | "sat" | "away";
export type MorningAction = "table" | "call" | "solo" | "guest";
export type YearSave = {
  address: number;
  past: Visit[];
  train?: Phrase[];
  morning?: { actions: MorningAction[]; delivered: number };
};
export const age = [28, 30, 32];
export const holiday = ["除夕", "正月初三", "除夕"];
export const familyDoor = 168.82;
export const endLength = 14;
export const results = {
  fight: {
    name: "又说到那一句",
    time: "三十三岁　/　除夕",
    text: "从那以后，打电话得先看表。\n最长的一次，一分四十秒。\n妈问完「吃了没」，爸在旁边问「那个人呢」。",
  },
  school: {
    name: "家长签收",
    time: "封闭训练　/　第十七天",
    text: "我说过不来。他们还是把我按上了车。\n第一次挨打，是因为我问什么时候能出去。\n寄给家里的信，最后一行只许写「我自愿留下」。",
  },
  low: {
    name: "请假条",
    time: "周一　/　上午八点四十",
    text: "几个月没睡好，后来连下床都很难。\n确诊抑郁症那天，我请了两小时假。\n同事把电脑合上，说，下午那版我替你交。",
  },
} as const;

export type Voice = "mom" | "dad" | "me" | "aunt" | "caller" | "coach" | "friend" | "office" | "nurse";
export const names: Record<Voice, string> = {
  mom: "妈",
  dad: "爸",
  me: "周宁",
  aunt: "二姨",
  caller: "听筒里",
  coach: "门外",
  friend: "电话里",
  office: "工作群",
  nurse: "候诊室",
};
export type Cue = { by: Voice; text: string; length: number; id: Phrase };
export function say(by: Voice, id: Phrase, minimum = 1.72): Cue {
  const item = lines[id];
  const duration = item.seconds + (item.message ? 0.17 : 0);
  return { by, id, text: item.text, length: Math.max(minimum, duration + 0.21) };
}

// The 25 Hz jaw envelope follows the final MP3, including natural pauses.
// It shares the dialogue clock with the subtitles and survives muting.
const atTable: Partial<Record<Phrase, string>> = mouths;
export function mouth(cue: Cue | null, elapsed: number) {
  return cue ? jawLevel(cue.id, elapsed) ?? 0 : 0;
}
export function jawLevel(id: Phrase, elapsed: number) {
  const curve = atTable[id];
  if (!curve) return undefined;
  const time = (elapsed - (lines[id].message ? 0.17 : 0)) * 25;
  if (time < 0 || time >= curve.length) return 0;
  const i = Math.floor(time);
  const a = parseInt(curve[i], 16);
  const b = parseInt(curve[i + 1] || "0", 16);
  return (a + (b - a) * (time - i)) / 15;
}

// These calls are heard again at the table. They never appear as newly
// received messages or as evidence the player has already made peace.
export function openVisit(g: Play, year: Year, past: Visit[]): Cue[] {
  const first = g.story.before.record[0];
  const shownTo = pictureAtHome(g.side.visit);
  if (year === 0) return [
    say("mom", first === "proof" ? "yrMom01" : "forkMom"),
    say("mom", "yrMom02"),
    say("me", "yrMe01"),
    say("dad", "yrDad01"),
  ];
  if (year === 1) return [
    say("dad", past[0] === "work" ? "yrDad02" :
      past[0] === "left" ? "yrDad03" : past[0] === "away" ? "yrDad11" : "yrDad04"),
    say("dad", "savings"),
    say("mom", "yrMom03"),
    say("dad", g.story.hours.clinic.held ? "yrDad05" : "yrDad06"),
  ];
  const nights = past.filter(v => v === "work").length;
  return [
    ...(shownTo === "爸" ? [say("dad", "yrPinned")] : shownTo === "妈" ? [say("mom", "yrSavedBoots")] : []),
    say("mom", "yrMom04"),
    say("dad", nights ? "yrDad07" : "yrDad08"),
    say("mom", "yrMom05"),
    say("coach", "yrCoach01"),
  ];
}

export function atDoor(year: Year, addressed: boolean, working: boolean): Cue {
  if (working) return say("me", "clockIn");
  if (year === 0) return addressed
    ? say("mom", "yrMom06")
    : say("dad", "yrDad09");
  if (year === 1) return addressed
    ? say("dad", "yrDad10")
    : say("mom", "yrMom07");
  return say("me", "yrMe02", 3.59);
}

export type FilmLine = [number, Cue];
const endings: Record<Break, FilmLine[]> = {
  fight: [
    [0.12, say("dad", "yrDad11", 3.38)],
    [3.7, say("mom", "yrMom08", 3.26)],
    [7.07, say("me", "yrMe03", 3.74)],
  ],
  school: [
    [0.2, say("mom", "yrMom09", 3.28)],
    [3.94, say("coach", "yrCoach02", 2.91)],
    [7.23, say("me", "yrMe04", 2.15)],
    [10.43, say("coach", "yrCoach03", 3.47)],
  ],
  low: [
    [0.18, say("office", "overtime")],
    [6.38, say("me", "yrMe05", 3.12)],
    [10.68, say("nurse", "yrNurse01", 2.83)],
  ],
};
export function endLines(outcome: Break) { return endings[outcome]; }
export const filmSounds: Record<Break, [number, string][]> = {
  fight: [[0.14, "chair"], [3.65, "table"], [5.36, "cafeClatter"], [6.07, "porcelain"], [8.8, "chair"], [11.04, "latch"], [12.74, "ping"]],
  school: [[0.5, "keys"], [3.95, "chain"], [5.37, "gate"], [7.18, "step"], [8.91, "ram"], [9.74, "breath"], [10.38, "porcelain"], [12.21, "flick"]],
  low: [[0.1, "phone"], [3.88, "phone"], [5.51, "breath"], [7.99, "relay"], [10.53, "softStep"], [12.21, "envelope"]],
};
