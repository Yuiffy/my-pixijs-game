/** State shared by the dinner set, cast and the three closing shots. */
export type PressureFrame = {
  year: 0 | 1 | 2;
  time: number;
  clock: number;
  x: number;
  z: number;
  eye?: number;
  speaker: "mom" | "dad" | "me" | "";
  speaking: number;
  mouth: number;
  mood: "push" | "hurt" | "listen" | "soft" | "fight";
  heat: number;
  scene: "home" | "fight" | "school" | "flat" | "clinic";
  film: number;
  door: number;
  cleared: number;
  /** How far the passbook has moved, and the time Dad has had it. */
  savings?: { slide: number; received: number };
  picture?: "爸" | "妈";
};
