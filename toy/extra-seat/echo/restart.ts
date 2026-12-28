import { errands } from "./afterHours";
import { meetingAge, memories } from "./beforeLin";
import { sectionName } from "./chapterDesk";
import type { Checkpoint } from "./play";
import { age } from "./pressureBook";
import { stationPhoto } from "./underOneUmbrella";

// Use the actual checkpoint, never the open replay or what happens next.
export function bookmark(data: Checkpoint) {
  const { dream, stage, years } = data;
  if (data.lab) return "32 岁 · 西堤暗房";
  const past = years?.past?.length;
  if (past === age.length) return "32 岁 · 天亮";
  if (past !== undefined && age[past]) {
    // Even an empty train queue means the trip is still in progress.
    const aboard = stage !== 7 && Array.isArray(years?.train);
    return `${age[past]} 岁 · ${aboard ? "回乡列车" : "回家过年"}`;
  }
  if (dream?.screening) return dream.screening.joined ? "30 岁 · 码头放映机旁" : "30 岁 · 西堤码头";
  if (dream?.chapter === "date") {
    const i = dream.round;
    if (dream.hours?.inside && errands[i]) {
      // Either decision puts a returning player outside the room.
      const hall = typeof dream.hours.kept?.[i] === "boolean";
      return `${meetingAge[i]} 岁 · ${errands[i].where}${hall ? "连廊" : ""}`;
    }
    const where = memories[i]?.where;
    if (where && meetingAge[i]) {
      const [place, table] = where.split("/").map(part => part.trim());
      return `${meetingAge[i]} 岁 · ${place}${dream.farewell && dream.meetings?.[i] ? table : ""}`;
    }
  }
  const name = sectionName(dream?.chapter, stage, !!dream?.met);
  if (dream?.chapter === "last" || dream?.chapter === "together") return `30 岁 · ${name}`;
  if (dream?.chapter === "city" && dream.met) {
    const year = stage < 4 ? 30 : stage < 6 ? 31 : 32;
    return `${year} 岁 · ${name}`;
  }
  return name;
}

export function restartPrompt(restart: () => void) {
  const dialog = document.querySelector<HTMLDialogElement>("#new-night")!;
  const mark = document.getElementById("previous-stop")!;
  const keep = document.getElementById("keep-save")!;
  const photo = document.querySelector<HTMLAnchorElement>("#keep-print")!;
  const image = photo.querySelector("img")!;
  function cancel() {
    dialog.close();
    photo.removeAttribute("href");
    image.removeAttribute("src");
  }
  dialog.oncancel = cancel;
  keep.onclick = cancel;
  document.getElementById("replace-save")!.onclick = () => {
    cancel();
    restart();
  };
  return {
    cancel,
    get open() { return dialog.open; },
    ask(saved: Checkpoint | null) {
      if (!saved) { restart(); return; }
      mark.textContent = bookmark(saved);
      const print = stationPhoto(saved.walk);
      photo.hidden = !print;
      if (print) { photo.href = print; image.src = print; }
      dialog.showModal();
      keep.focus({ preventScroll: true });
    },
  };
}
