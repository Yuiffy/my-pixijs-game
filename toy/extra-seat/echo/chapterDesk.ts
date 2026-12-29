import { readPart } from "./partReader";
import { freshRoll } from "./filmLab";
import type { Checkpoint } from "./play";
import type { Chapter } from "./dream";

type ChapterImage = string | [url: string, start: number, length: number, size: number];
declare const scans: Record<string, ChapterImage>;

type Stop = {
  name: string;
  still: string;
  chapter: Chapter;
  stage: number;
  line: string;
  note: string;
};

const route: Stop[] = [
  {
    name: "团年饭",
    still: "seated",
    chapter: "feast",
    stage: 0,
    line: "门口多出一双拖鞋。你记得，这间屋只住了一个人。",
    note: "从 203 的床上醒来，走过长廊。",
  },
  {
    name: "见过了",
    still: "water0",
    chapter: "date",
    stage: 0,
    line: "“这个女孩，你见一下。人家在露台等你呢。”",
    note: "从四月的露台开始。下班出连廊，赶回棉川过年。",
  },
  {
    name: "最后一位",
    still: "lastDate",
    chapter: "last",
    stage: 0,
    line: "那边也有个姑娘。她站起来，好像是想叫住你。",
    note: "散场了，穿过候船厅去电梯那头。",
  },
  {
    name: "先别发群里",
    still: "first",
    chapter: "city",
    stage: 0,
    line: "“先说好啊，就走到地铁站。” 电梯停在了二楼。",
    note: "林雨把你落下的红伞递了回来。按空格挡住镜头。",
  },
  {
    name: "两碗云吞面",
    still: "onion",
    chapter: "city",
    stage: 1,
    line: "“你也不吃葱啊？我每次都得挑半天。”",
    note: "顺着骑楼找还亮着灯的面馆，坐下和林雨喝杯茶。",
  },
  {
    name: "棠下站",
    still: "us",
    chapter: "city",
    stage: 2,
    line: "群里一直在响。她问，能不能留一张只给我们看的照片。",
    note: "带着面馆里约好的两声暗号，一起过闸。",
  },
  {
    name: "末班车",
    still: "train",
    chapter: "city",
    stage: 3,
    line: "车门关上了。通往下一站的玻璃里，还有人在等你。",
    note: "林雨去了对面站台。这趟车转棉川，初三吃完饭再去看房。",
  },
  {
    name: "样板房",
    still: "door1804",
    chapter: "city",
    stage: 4,
    line: "门牌写着 1804。里面的人已经替你挑好了儿童房。",
    note: "手机里有合照。留意房间里熟悉的东西。",
  },
  {
    name: "替班",
    still: "copy",
    chapter: "city",
    stage: 5,
    line: "今天本该轮到你先走。隔壁工位的灯还亮着。",
    note: "口袋里有从样板房带出来的蜡笔画。",
  },
  {
    name: "留底",
    still: "darkroom",
    chapter: "city",
    stage: 6,
    line: "好不容易空出一个周六。晾在那儿的婚照，我什么时候拍过？",
    note: "五月的一个傍晚。晃晃显影盘，或者顺着楼梯声下楼。",
  },
  {
    name: "婚宴",
    still: "banquet",
    chapter: "city",
    stage: 6,
    line: "喜糖和请帖都印好了。没有人问过你，今天想不想来。",
    note: "带着小时候的蜡笔画，去找留了热汤的人。",
  },
  {
    name: "三扇门",
    still: "oldDoor",
    chapter: "city",
    stage: 7,
    line: "门里的人说，回来吃顿饭而已。你已经听了好几年。",
    note: "听听门后的动静。三十二岁，爸妈说这回只吃饭。",
  },
];

export const darkroomStop = route.findIndex(row => row.still === "darkroom");

export function sectionName(chapter: Chapter = "city", stage = 0, met = true) {
  if (chapter === "second") return "又醒了";
  if (chapter === "together") return "同一把伞";
  if (chapter === "city" && !met && stage < 3) return ["旧街", "南边二巷", "棠下站"][stage];
  return route.find((row) => row.still !== "darkroom" && row.chapter === chapter && row.stage === stage)?.name ?? "广州";
}

// Recreate only the choices a later interaction depends on. Don't
// grant missed collectibles or a perfect run.
export function nightAt(index: number): Checkpoint {
  const { chapter, stage } = route[index];
  const city = chapter === "city";
  const late = city || chapter === "last";
  return {
    dream: {
      chapter,
      round: late ? 2 : 0,
      met: city,
      umbrella: city,
      packed: chapter !== "feast",
      // Starting on the terrace skips the voice message in the flat.
      // Let it arrive in play, with the same replay behaviour as the full night.
      messages: late ? ["one", "two", "three"] : [],
      toasts: [],
      retry: 0,
    },
    walk:
      stage > 0
        ? {
            seen: true,
            supper: stage >= 2,
            tea: stage >= 2,
            signal: stage >= 2,
            photo: stage >= 3,
            misses: 0,
          }
        : undefined,
    lab: route[index].still === "darkroom" ? freshRoll() : undefined,
    side: stage >= 5 ? { visit: { drawing: true } } : undefined,
    stage,
    items: [],
    time: 0,
    lost: 0,
  };
}

export function chapterDesk(revisit: (index: number) => void) {
  const $ = (id: string) => document.getElementById(id)!;
  const box = $("chapter-desk") as HTMLDialogElement;
  const list = $("chapters");
  const still = $("chapter-photo") as HTMLImageElement;
  // Fetch the contact sheet only on opening the chapter list. Fast
  // keyboard changes share one read and can never select an older still.
  let loading: Promise<Blob> | undefined;
  let request = 0;
  let active = "";
  let failed = false;
  function release() {
    still.onerror = null;
    if (active) URL.revokeObjectURL(active);
    active = "";
  }
  box.addEventListener("close", () => {
    if (box.open) return;
    request++;
    release();
    still.removeAttribute("src");
  });
  async function contactSheet(file: string, size: number) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 9000);
    try {
      const response = await readPart(file, { signal: controller.signal, cache: failed ? "reload" : "default" });
      if (!response.ok) throw new Error("Missing chapter stills");
      const blob = await response.blob();
      if (blob.size !== size) throw new Error("Incomplete chapter stills");
      failed = false;
      return blob;
    } catch (error) {
      failed = true;
      loading = undefined;
      throw error;
    } finally {
      window.clearTimeout(timer);
    }
  }
  async function display(key: string) {
    const asset = scans[key];
    const current = ++request;
    release();
    still.alt = route[index].name;
    const fallback = () => {
      if (request !== current || !box.open) return;
      release();
      still.src = (document.getElementById("first-view") as HTMLImageElement).src;
    };
    if (typeof asset === "string") {
      still.onerror = fallback;
      still.src = asset;
      return;
    }
    still.removeAttribute("src");
    const [file, start, length, total] = asset;
    try {
      loading ??= contactSheet(file, total);
      const pack = await loading;
      if (current !== request || !box.open) return;
      if (start < 0 || length <= 0 || start + length > pack.size) throw new Error("Invalid chapter still");
      active = URL.createObjectURL(pack.slice(start, start + length, "image/jpeg"));
      still.onerror = () => {
        loading = undefined;
        failed = true;
        fallback();
      };
      still.src = active;
    } catch {
      fallback();
    }
  }
  let index = 4;
  const buttons = route.map((stop, i) => {
    const button = document.createElement("button");
    button.type = "button";
    const number = document.createElement("span");
    number.textContent = String(i + 1).padStart(2, "0");
    button.append(number, stop.name);
    button.onclick = () => select(i);
    list.append(button);
    return button;
  });
  function select(i: number) {
    index = i;
    const stop = route[i];
    buttons.forEach((button, j) => {
      button.setAttribute("aria-pressed", String(i === j));
      button.tabIndex = i === j ? 0 : -1;
    });
    display(`chapters/${stop.still}.jpg`);
    $("chapter-title").textContent = stop.name;
    $("chapter-line").textContent = stop.line;
    $("chapter-note").textContent = stop.note;
    if (box.open) {
      buttons[i].focus({ preventScroll: true });
      buttons[i].scrollIntoView({ block: "nearest" });
    }
  }
  function travel() {
    box.close();
    revisit(index);
  }
  $("chapter-close").onclick = () => box.close();
  $("chapter-go").onclick = travel;
  box.addEventListener("keydown", (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const move = ["ArrowDown", "ArrowRight"].includes(e.key)
      ? 1
      : ["ArrowUp", "ArrowLeft"].includes(e.key)
        ? -1
        : 0;
    if (move || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      select(move ? (index + route.length + move) % route.length : e.key === "Home" ? 0 : route.length - 1);
    } else if (e.key === "Enter" && list.contains(e.target as Node)) {
      e.preventDefault();
      if (!e.repeat) travel();
    }
  });
  return {
    get open() {
      return box.open;
    },
    get index() {
      return box.open ? index : null;
    },
    show() {
      box.showModal();
      select(index);
    },
  };
}
