import type { Phrase } from "./lines";

// Same order as the chairs in Echoes. Only the two cousins can answer
// the phone from outside the family home several years later.
export const guestsAtDinner = [
  { variant: 0, who: "宾客" },
  { variant: 5, who: "表妹" },
  { variant: 2, who: "爸" },
  { variant: 7, who: "宾客" },
  { variant: 4, who: "表弟" },
  { variant: 9, who: "妈" },
] as const;

export const dinnerGuest = (chair: number) => guestsAtDinner[chair]?.who;

export function dinnerReply(chair: number, drawing: boolean): Phrase | null {
  switch (dinnerGuest(chair)) {
    case "爸": return drawing ? "yrDoorFrame" : "yrPickFish";
    case "妈": return drawing ? "yrBoots" : "yrHotSoup";
    case "表妹": return "yrRaiseCup";
    case "表弟": return "yrOfferHelp";
    default: return null;
  }
}

export function pictureAtHome(visit: { helper: number; drawing?: boolean }) {
  if (!visit.drawing) return;
  const parent = dinnerGuest(visit.helper);
  return parent === "爸" || parent === "妈" ? parent : undefined;
}

export function witness(chair: number) {
  const guest = dinnerGuest(chair);
  return guest === "表妹" || guest === "表弟" ? guest : "同事";
}
