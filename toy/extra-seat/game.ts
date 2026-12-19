import { buildMetro } from "./metro";
import { buildRental } from "./rental";
import { buildFlat } from "./flat";
import { instrument } from "./signal";
import {
  cityName,
  cityEpilogue,
  cityStory,
  cityRoom,
  cityStep,
  prologue,
} from "./city";
import { buildOffice } from "./office";
import { buildPlace } from "./places";
import { buildNursery } from "./nursery";
import { visitor } from "./visitor";
import {
  play,
  stops,
  endings,
  titles,
  newMemory,
  indexOfChapter,
} from "./story";
import * as T from "three";
import {
  broadcast,
  minute,
  camera,
  homeStage,
  scene,
  renderer,
  toys,
  lamp,
  ring,
  omen,
  crt,
  extra,
  glass,
  phone,
  tv,
} from "./room";

declare const voices: Record<string, string>;
const voice = new Audio();
let roomTone: GainNode | undefined;
let rainBed: AudioBuffer | undefined;
let muted = false;
function hush() {
  if (!audio) return;
  if (muted || mode === "pause" || document.hidden) audio.suspend();
  else audio.resume();
  voice.muted = muted || document.hidden;
}
document.addEventListener("visibilitychange", hush);
function scrape(duration: number, pitchHz: number, gain: number, pan: number) {
  if (!audio || !rainBed) return;
  const src = audio.createBufferSource();
  src.buffer = rainBed;
  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(pitchHz, audio.currentTime);
  filter.frequency.exponentialRampToValueAtTime(
    pitchHz * 0.42,
    audio.currentTime + duration,
  );
  const spatial = audio.createStereoPanner();
  spatial.pan.value = pan;
  const vol = audio.createGain();
  vol.gain.setValueAtTime(0.00001, audio.currentTime);
  vol.gain.linearRampToValueAtTime(gain, audio.currentTime + 0.021);
  vol.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration);
  src.connect(filter).connect(vol).connect(spatial).connect(audio.destination);
  src.start(0, 0.4, duration);
}
const panel = document.querySelector("main")!;
const hint = document.getElementById("hint")!;
const task = document.getElementById("task")!;
const flash = document.getElementById("flash")!;
let mode = "loading";
let stage = -14;
let time = 0;
let yaw = 0;
let pitch = -0.19;
let answer = "";
let lastStep = 0;
let audio: AudioContext | undefined;
const keys = new Set<string>();
const targets = [
  ["手机", 0.36, 0.9, 0.51],
  ["电视", -1.48, 1.34, -2.49],
  ["水獭玩偶", -2.41, 1.13, -2.66],
  ["手机", 0.36, 0.9, 0.51],
  ["多出来的碗", 0.71, 1.12, 0],
  ["大门", 1.9, 1.35, -3.25],
  ...stops.map(([, name, x, y, z]) => [name, x, y, z] as const),
] as const;
const tasks = [
  "饭桌上，谁的手机在响？",
  "电视里有人在念我的名字",
  "电视旁的玩偶在说话",
  "回饭桌，替自己回话",
  "数一数碗",
  "去开门",
  ...stops.map((row) => row[0]),
];
const pos = camera.position;
pos.set(1.25, 1.57, 2.91);
yaw = 0.36;
camera.rotation.order = "YXZ";
function sound(
  freq: number,
  length: number,
  gain: number,
  delay = 0,
  end = freq,
) {
  if (!audio) return;
  const osc = audio.createOscillator();
  const vol = audio.createGain();
  const at = audio.currentTime + delay;
  osc.frequency.setValueAtTime(freq, at);
  osc.frequency.exponentialRampToValueAtTime(end, at + length);
  vol.gain.setValueAtTime(0.00001, at);
  vol.gain.exponentialRampToValueAtTime(gain, at + 0.012);
  vol.gain.exponentialRampToValueAtTime(0.00001, at + length);
  osc.connect(vol).connect(audio.destination);
  osc.start(at);
  osc.stop(at + length);
}
let office = 0;
let remaining = 0;
let serial = 0;
const jobTargets = [
  ["办公电脑", 0, 1.22, 0],
  ["下班打卡机", 0, 1.4, -3.8],
] as const;
const files = [
  ["周宁", "工资到账确认", "本人已收到本月工资。", true],
  ["徐青", "岗位调动", "本人自愿取消夜班交通补助。", false],
  ["周宁", "住房申报", "本人在广州租住，名下无房。", true],
  ["周桂兰", "入学申请", "本人自愿放弃夜校录取名额。", false],
  ["林女士", "交往确认", "本人同意继续见面。", false],
  ["周宁", "员工声明", "本人自愿放弃休息，工时记为零。", false],
] as const;
let timeoutWork = () => {};
const ghost = visitor();
let pursuit = false;
let collected = false;
let caught = 0;
let memory = newMemory();
let space: ReturnType<typeof buildNursery> | undefined;
const rooms = new Map<number, ReturnType<typeof buildNursery>>();
const chapter = () => indexOfChapter(stage);
const step = () => (stage - 6) % 4;
const label = () => (stage < 0 ? cityName(stage) : titles[chapter() - 1]);
const slot = "extra-seat-gz";
const tool = instrument(panel, sound);
let tracking = 0;
let cycle = 0;
let exposure = 0;
const beacon = new T.PointLight(0xff180d, 0, 7);
const locate = document.getElementById("locate")!;
function track() {
  tracking = 1;
  pos.set(0, 1.57, -2.62);
  pitch = -0.06;
  yaw = 0;
  cycle = 0;
  exposure = 0;
  space!.scene.add(beacon);
  walk();
}
function updateLocation(dt: number, moving: boolean) {
  const before = cycle;
  cycle = (cycle + dt) % 5.65;
  const red = cycle >= 3.65;
  if (before < 3.65 && red) {
    sound(817, 0.35, 0.053);
    sound(707, 0.3, 0.053, 0.17);
  }
  if (cycle < before) sound(456, 0.35, 0.06);
  beacon.position.set(0, 1.37, -2.95 + cycle * 0.99);
  beacon.intensity = red ? 16 : cycle > 2.92 ? 3 : 0;
  exposure = red && moving ? exposure + dt : Math.max(0, exposure - 2 * dt);
  locate.className = red ? "danger" : "";
  locate.innerText =
    `${(red ? "● 正在拍摄 · 别动  " : "◉ 信号中断 · 可以走  ") +
    (red ? 5.65 - cycle : 3.65 - cycle).toFixed(1) 
    } s`;
  locate.hidden = false;
  if (exposure > 0.32) {
    memory.sightings++;
    beacon.intensity = 0;
    cycle = 0;
    exposure = 0;
    cut();
    lines(
      [
        "位置共享|家人截取了你的实时画面。",
        "爸|你不是说在公司吗？怎么还在租的房子里？",
        "我|我明明说过到家了。等绿灯再走，红灯时只转头。",
      ],
      walk,
    );
  }
}

const number = () => (stage < 0 ? Math.min(3, Math.floor((stage + 14) / 4) + 1) : chapter() + 3);
const cityTargets = prologue.map(
  ([, name, x, y, z]) => [name, x, y, z] as const,
);
const target = () => (tracking
    ? cityTargets[tracking === 1 ? 1 : 0]
    : stage < 0
      ? cityTargets[stage + 14]
      : office
        ? jobTargets[office - 1]
        : pursuit
          ? targets[6]
          : targets[stage]);

let fallback = "";
function save() {
  try {
    fallback = JSON.stringify({ stage, memory, answer, collected, office });
    localStorage.setItem(slot, fallback);
  } catch {
    /* Local files may not support persistent storage. */
  }
}
function checkpoint() {
  try {
    const data = JSON.parse(fallback || localStorage.getItem(slot) || "null");
    if (
      data &&
      Number.isInteger(data.stage) &&
      data.stage >= -14 &&
      data.stage < targets.length &&
      data.memory
    ) return data;
  } catch {
    /* Local files may not support persistent storage. */
  }
  return null;
}
function objective() {
  if (tracking) {
    task.innerText =
      tracking === 1
        ? "拿起床上的手机 · 红灯别动"
        : "去电脑退出共享 · 红灯别动";
    return;
  }
  task.innerText = `${label()}  /  ${
    office === 1
      ? "处理电脑上的六份文件"
      : office === 2
        ? "绕过工位，去门口打卡"
        : pursuit
          ? "回一号伞取回姓名 · 盯着它，倒退走"
          : stage < 0
            ? prologue[stage + 14][0]
            : tasks[stage]
  }`;
}
function chase() {
  pursuit = true;
  ghost.root.visible = true;
  ghost.root.position.set(0, 0, -3.43);
  pos.set(0, 1.57, -1.38);
  yaw = 0;
  pitch = -0.08;
  knock();
}
function changeRoom() {
  tracking = 0;
  beacon.intensity = 0;
  locate.hidden = true;
  document.body.classList.toggle("city", stage < 0);
  const ch = stage < 0 ? cityRoom(stage) : office ? 6 : chapter();
  if (ch === 5 || ch === 1) space = undefined;
  else {
    if (!rooms.has(ch)) rooms.set(
        ch,
        ch === 7
          ? buildRental()
          : ch === 8
            ? buildMetro()
            : ch === 9
              ? buildFlat()
              : ch === 6
                ? buildOffice()
                : ch === 4
                  ? buildNursery()
                  : buildPlace(ch),
      );
    space = rooms.get(ch);
  }
  if (space) {
    pos.set(0, 1.57, 3);
    yaw = 0;
    pitch = -0.07;
    if (ch === 2) space.scene.add(ghost.root);
  } else {
    pos.set(1.25, 1.57, 2.91);
    yaw = 0.36;
    pitch = -0.19;
  }
  ghost.root.visible = false;
  pursuit = false;
  renderer.shadowMap.needsUpdate = true;
}
let tune = 20;
let heard = 0;
let tapeDone: (heard: boolean) => void = () => {};
function tape(done: (heard: boolean) => void) {
  tapeDone = done;
  tune = 20;
  heard = 0;
  show(
    "tape",
    '<article><b>双卡录音机\u3000／\u3000B 面</b><div class="reels"><i></i><i></i></div><p>把指针移进红线之间，停住三秒。<br>等她把话说完。</p><div class="meter"><em></em></div><progress max="3" value="0"></progress><small>按住 ← → 调谐，或拖动刻度</small><br><button>替她回答，覆盖原声</button></article>',
  );
  panel.querySelector("button")!.onclick = (e) => {
    e.stopPropagation();
    tapeDone(false);
  };
  const meter = panel.querySelector(".meter") as HTMLElement;
  const drag = (e: PointerEvent) => {
    if (e.buttons === 1) {
      meter.setPointerCapture(e.pointerId);
      tune = T.MathUtils.clamp(
        ((e.clientX - meter.getBoundingClientRect().left) / meter.clientWidth) *
          100,
        0,
        100,
      );
    }
  };
  meter.onpointerdown = drag;
  meter.onpointermove = drag;
}
function updateTape(dt: number, old: number) {
  tune = T.MathUtils.clamp(
    tune + axis("ArrowRight", "ArrowLeft") * dt * 31,
    0,
    100,
  );
  const lock = Math.abs(tune - 70) <= 6;
  heard = lock ? heard + dt : Math.max(0, heard - 2 * dt);
  panel.querySelector("em")!.style.left = `${tune}%`;
  panel.querySelector("progress")!.value = heard;
  if (Math.floor(old * 7) !== Math.floor(time * 7)) sound(lock ? 248 : 110 + Math.random() * 440, 0.22, lock ? 0.022 : 0.047);
  if (heard >= 3) {
    cut();
    tapeDone(true);
  }
}
function stalk(dt: number) {
  ghost.sway(time);
  const v = ghost.root.position.clone().setY(1.5).sub(pos);
  const watching =
    v.normalize().dot(camera.getWorldDirection(new T.Vector3())) > 0.79;
  if (Math.floor(time * 2) !== Math.floor((time - dt) * 2)) {
    sound(78, 0.27, 0.1, 0, 44);
    sound(69, 0.19, 0.066, 0.15, 42);
  }
  if (!watching) {
    const speed = Math.max(0.52, 1.7 - caught * 0.38);
    ghost.root.position.z += dt * speed;
  }
  const gap = pos.z - ghost.root.position.z;
  hint.innerText = near()
    ? "〔 E 〕 撕下自己的姓名"
    : watching
      ? "它停了\u3000·\u3000按 S 后退"
      : "它在靠近\u3000·\u3000回头看";
  if (pos.z > 1 && !near()) hint.innerText = "现在向左转，看向伞下！";
  if (gap < 0.62) {
    caught++;
    cut();
    lines(
      [
        "代签人|你走太快了。我替你把字签了。",
        "我|盯着它，按 S 退到第一把伞旁，再转身撕下姓名。",
      ],
      () => {
        chase();
        walk();
      },
    );
  }
}
function atmosphere() {
  if (!audio) return;
  for (const f of [43, 44.25, 87.5]) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = f;
    volume.gain.value = 0.026;
    tone.connect(volume).connect(audio.destination);
    tone.start();
  }
}

function startAudio() {
  if (audio) {
    hush();
    return;
  }
  audio = new AudioContext();
  const buffer = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() - 0.5) * 0.062;
  rainBed = buffer;
  roomTone = audio.createGain();
  roomTone.connect(audio.destination);
  const noise = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  filter.frequency.value = 1400;
  noise.buffer = buffer;
  noise.loop = true;
  noise.connect(filter).connect(roomTone);
  noise.start();
  atmosphere();
  hush();
}
function knock() {
  for (let i = 0; i < 3; i++) sound(153, 0.42, 0.26, i * 0.37, 39);
}
function show(state: string, html: string) {
  voice.pause();
  locate.hidden = true;
  mode = state;
  keys.clear();
  panel.hidden = false;
  panel.className = ["talk", "choice", "dial"].includes(state) ? "talk" : state;
  if (state === "menu" && stage >= 0) panel.className = "";
  panel.innerHTML = html;
  task.innerText = "";
  hint.innerText = "";
}
function walk() {
  if (audio) roomTone?.gain.setTargetAtTime(
      stage === 17 || stage === 20 ? 1.95 : stage === 21 ? 0.02 : 1,
      audio.currentTime,
      0.38,
    );
  voice.pause();
  mode = "walk";
  panel.hidden = true;
  objective();
}
let next = () => {};
function lines(script: string[], done: () => void) {
  const [first, ...rest] = script;
  const [who, line] = first.split("|");
  show(
    "talk",
    `<b>${who}</b><p>${line}</p><small>单击 / 空格\u3000继续\u3000 ▾</small>`,
  );
  if (who === "妈" || who.startsWith("妈 ·")) {
    voice.src = voices[line.slice(0, 5)];
    voice.playbackRate = stage === 2 ? 0.83 : 1;
    voice.preservesPitch = stage !== 2;
    voice.play().catch(() => {});
  }
  if (stage === 5) {
    panel.classList.add("eye");
    scrape(1.5, 420, 6, 0);
  }
  next = () => (rest.length ? lines(rest, done) : done());
  sound(331, 0.11, 0.034, 0, 201);
}
function cut() {
  flash.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.46 }, { opacity: 0 }],
    850,
  );
  sound(89, 1.5, 0.29, 0, 23);
  renderer.shadowMap.needsUpdate = true;
}
const controls =
  "WASD 移动\u3000拖动或方向键环顾\u3000E 调查\u3000Esc 暂停\u3000F 全屏 · M 静音";
const memories = [
  [
    7,
    0,
    1.52,
    3.83,
    "房门背面",
    "便签|雨伞拿进来。楼下送水的先敲两下，再敲一下。",
    "我|去年爸来电话，教我写的。每次照着敲，门外都会多一声。",
  ],
  [
    7,
    1.88,
    2.36,
    0,
    "空调出风口",
    "我|回南天，衬衣三天没干。我在公司卫生间拿烘手机吹袖口。",
  ],
  [
    8,
    0,
    1.5,
    3.79,
    "上一节车厢",
    "车窗|玻璃里人人都在回消息。我低头看自己手机，三家公司在催我打卡。",
  ],
  [
    9,
    0,
    1.48,
    3.84,
    "门背的划痕",
    "验房留言|2025 年 6 月，到底了。十月，又到底了。最后一行没写日期，只有我的签名。",
  ],
  [
    1,
    3.05,
    1.29,
    0,
    "柜门里的红纸",
    "爸的字|他说他出六万。那六万得给他留着，先把家里那块地转出去。",
    "妈的字|别告诉他。让他觉得家里还有底。",
  ],
  [
    1,
    -3.7,
    1.65,
    0,
    "雨窗",
    "我|对面楼只有一扇窗还亮着。有人趴在桌上睡觉，穿着和我一样的工服。",
  ],
  [
    2,
    0,
    1.55,
    3.84,
    "回头看",
    "门卫|这栋楼没有单间。要一个人住，请拿另一个人的死亡证明。",
  ],
  [
    3,
    3.54,
    1.65,
    0,
    "窗外的写字楼",
    "我|昨晚我和小林，都说吃完饭要回公司。",
    "我|我在楼下坐到十一点，看着办公室的灯一层一层灭了才敢上去。",
  ],
  [
    4,
    1.38,
    1.15,
    2.2,
    "另一张床",
    "褪色的铅笔字|今天阿姨值夜班。今天阿姨也值夜班。",
    "我|只有我管阿姨叫妈。",
  ],
  [
    5,
    -0.18,
    1.95,
    -3.42,
    "认购意向",
    "中介|云岸里 1804，意向人周宁，待本人确认。",
    "我|我从没填过这张表。紧急联系人一栏是我，申请人是我爸。",
  ],
  [
    6,
    0,
    2.39,
    -0.32,
    "考勤钟",
    "我|我的指纹磨平了。每次打卡都要试三次。",
    "考勤记录|三次迟到，共扣六百。",
  ],
] as const;
function discover() {
  if (pursuit || tracking) return undefined;
  const forward = camera.getWorldDirection(new T.Vector3());
  return memories.find(([id, x, y, z]) => {
    if (id !== (stage < 0 ? cityRoom(stage) : office ? 6 : chapter())) return false;
    const ray = new T.Vector3(x, y, z).sub(pos);
    return ray.length() < 3.85 && ray.normalize().dot(forward) > 0.91;
  });
}
function init(actors: T.Group[]) {
  const sticks = extra
    .slice(2)
    .map((stick) => ({ stick, rest: stick.position.clone() }));
  function tidy() {
    broadcast(false);
    sticks.forEach(({ stick, rest }) => {
      stick.position.copy(rest);
      stick.rotation.set(0, Math.PI / 2, 0);
    });
  }
  function reset() {
    tidy();
    minute.rotation.z = 0.314;
    stage = -14;
    memory = newMemory();
    office = 0;
    collected = false;
    caught = 0;
    changeRoom();
    sync();
    answer = "";
    pos.set(0, 1.57, 3);
    yaw = 0;
    pitch = -0.09;
    actors[0].visible = true;
    actors[1].visible = false;
    extra.forEach((o) => {
      o.visible = false;
    });
    omen.intensity = 1.9;
    lamp.color.setHex(0xffc17a);
    (tv.material as T.MeshStandardMaterial).emissive.setHex(0xbaffff);
    renderer.shadowMap.needsUpdate = true;
    show(
      "title",
      `<b>GZ  /  23:47     广州 · 天河</b><h1>添双筷子</h1><small>家庭群未读  42    /    你的位置正在共享</small><div><button>下班回家</button>${checkpoint() ? `<button id=resume>继续 · ${checkpoint().stage < 0 ? cityName(checkpoint().stage) : titles[indexOfChapter(checkpoint().stage) - 1]}</button>` : ""}</div><small>${
        controls
      }</small>`,
    );
    const resume = document.getElementById("resume");
    if (resume) resume.onclick = (e) => {
        e.stopPropagation();
        restore();
      };
    next = () => {
      startAudio();
      save();
      lines(
        [
          "妈|小宁，到了告诉我一声。你的位置怎么还在公司？",
          "我|广州，天河。晚上十一点四十七。我已经到出租屋了。",
          "系统|爸爸开启了位置共享。距离你二百一十七公里。",
        ],
        walk,
      );
    };
  }
  function oldHome() {
    lines(
      [
        "妈 · 厨房里|回来得正好，帮妈看眼手机。我手上全是油。",
        "妈 · 厨房里|别人家都结婚了，就你们还是一群单身汉。",
      ],
      walk,
    );
  }
  reset();
  function advance() {
    stage++;
    save();
    if (stage <= 0) {
      if ([-10, -6, -2, 0].includes(stage)) {
        changeRoom();
        sync();
        cut();
        const where: Record<number, string> = {
          [-10]: "次日 12:36 / 珠江新城 · 从公司试走一次通勤",
          [-6]: "广州东部 / 云岸里 · 2 栋 1804",
          [-2]: "当晚 / 广州 · 棠下出租屋",
          0: "正月初一 19:12 / 粤北 · 棉川家属院四〇二",
        };
        show(
          "chapter",
          `<b>${ 
            stage === -2
              ? "第三节 · 当晚"
              : `第${"一二三四五六七八"[number() - 1]}节` 
            }</b><h1>${ 
            label() 
            }</h1><p>${ 
            where[stage] 
            }</p><button>继续</button>`,
        );
        next = stage === 0 ? oldHome : walk;
      } else {
        if (stage === -8 || stage === -3 || stage === -11) {
          scrape(1.65, 520, 4, -0.6);
          knock();
        }
        renderer.shadowMap.needsUpdate = true;
        walk();
      }
      return;
    }
    if (stage === 11 || stage === 12) scrape(1.28, 1900, 3, stage === 11 ? 0.79 : -0.8);
    if (stage >= 6) {
      if (step() === 0) changeRoom();
      sync();
      if (step() === 0) {
        chapterCard();
        return;
      }
      if (stage === 9) {
        cut();
        lines(
          [
            "广播|遗失物招领。周宁的姓名，落在一号伞下。",
            "门外的我|看着它，它就动不了。盯住它，按 S 往回退。",
          ],
          () => {
            chase();
            walk();
          },
        );
        return;
      }
      if (stage === 13 || stage === 17 || stage === 20) knock();
      if (stage === 11 || stage === 15 || stage === 19) cut();
      walk();
      return;
    }

    if (stage === 1) sound(1280, 0.53, 0.037, 0, 460);
    if (stage === 2) knock();
    if (stage === 3) {
      actors[0].visible = false;
      cut();
    }
    if (stage === 4) {
      extra.forEach((o) => {
        o.visible = true;
      });
      actors[1].visible = true;
      lamp.color.setHex(answer === "代答" ? 0xff5434 : 0x86c2cd);
      omen.intensity = 7;
      cut();
    }
    if (stage === 5) knock();
    walk();
  }
  function choose(agree: boolean) {
    answer = agree ? "代答" : "原话";
    lines(
      agree
        ? [
            "我|……行，我再努力一下。",
            "家长帮 · 系统通知|已替双方确认意向。正在补录家庭成员。",
            "我|我只跟妈说了句话。手机还在桌上。",
          ]
        : [
            "我|她说不要再联系。我也不想。妈，你听清了吗？",
            "妈|听清了。你说你要……联系。",
            "家长帮 · 系统通知|检测到两个“不”。已为您抵消。",
          ],
      advance,
    );
  }
  function restore() {
    const data = checkpoint();
    if (!data) return;
    stage = data.stage;
    memory = { ...newMemory(), ...data.memory };
    answer = data.answer;
    tidy();
    minute.rotation.z = 0.314;
    office = data.office || 0;
    collected = data.collected;
    startAudio();
    changeRoom();
    sync();
    cut();
    if (stage === 9 && !collected) chase();
    walk();
  }
  function sync() {
    homeStage(stage >= 18 ? step() : -1);
    actors[0].visible = stage < 3 || stage >= 18;
    actors[1].visible = stage >= 4 && stage < 18;
    extra.forEach((o) => {
      o.visible = stage >= 4;
    });
    lamp.color.setHex(
      stage >= 18
        ? 0xffac77
        : stage >= 4
          ? answer === "代答"
            ? 0xff5434
            : 0x86c2cd
          : 0xffc17a,
    );
    omen.intensity = stage >= 18 ? 1.15 : stage >= 4 ? 7 : 1.9;
    renderer.shadowMap.needsUpdate = true;
  }
  function chapterCard() {
    cut();
    const ch = chapter();
    const intro = [
      "",
      answer === "代答"
        ? "满月酒 · 门外有人喊我爸。我低头，手里是一张三十一年前的出生证。"
        : "门外的人 · 是我自己的声音。“妈，他说不。你让他说完。”",
      "昨日 18:02\u3000／\u3000两杯拿铁，结一次账。",
      "夜班\u3000／\u3000墙上挂着三十一年前的值班表。",
      "19:12\u3000／\u3000我走了这么久，家里一分钟都没过去。",
    ];
    show(
      "chapter",
      `<b>第${"四五六七八"[ch - 1]}节</b><h1>${label()}</h1><p>${
        intro[ch - 1]
      }</p><button>继续</button>`,
    );
    next = walk;
  }
  function menu(
    head: string,
    rows: string[],
    options: string[],
    pick: (i: number) => void,
  ) {
    show(
      "menu",
      `<article><b>${head}</b><p>${rows.join("\n")}</p><div>${options
        .map((o, i) => `<button>${i + 1} · ${o}</button>`)
        .join("")}</div><small>单击选项或按数字键</small></article>`,
    );
    if (stage === -6) {
      const box = panel.querySelector("article")!;
      box.classList.add("price");
      box
        .querySelector("p")!
        .insertAdjacentHTML(
          "afterend",
          `<figure><figcaption>广州二手住宅价格 · 环比<span>2025 年</span></figcaption><div>${ 
            [0.8, 0.9, 1.2, 1]
              .map(
                (n, i) => `<div><i style="height:${ 
                  n * 36 
                  }px"></i>−${ 
                  n.toFixed(1) 
                  }%<br>${ 
                  9 + i 
                  }月</div>`,
              )
              .join("") 
            }</div><small>国家统计局 · 全市指数，非本套房成交价</small></figure>`,
        );
    }
    if (stage === -13 || stage === -3 || stage === -2 || stage === -14) {
      const box = panel.querySelector("article");
      if (box) {
        box.classList.add("mobile");
        const msgs = box.querySelector("p")!;
        msgs.innerHTML = rows
          .map((row) => {
            const [name, ...tail] = row.split("   ");
            return tail.length
              ? `<span><i>${name}</i>${tail.join(" ")}</span>`
              : `<small>${row}</small>`;
          })
          .join("");
      }
    }
    panel.querySelectorAll("button").forEach((b, i) => {
      b.onclick = (e) => {
        e.stopPropagation();
        sound(395, 0.15, 0.046);
        pick(i);
      };
    });
  }
  function finish(i: number) {
    cut();
    const [title, text] = endings[i];
    minute.rotation.z = i === 2 ? 0.209 : 0.314;
    actors[1].visible = i === 0;
    if (i === 0) {
      broadcast(true);
      sticks.forEach(({ stick }, j) => {
        stick.position.set(0.754 + j * 0.012, 1.06, 0.225 + j * 0.014);
        stick.rotation.set(1.4, 0.12 + j * 0.06, 0.16);
      });
    }
    if (i === 2) extra.slice(2).forEach((stick) => {
        stick.visible = false;
      });
    lamp.color.setHex([0xe33c24, 0x79adbb, 0xffdfa8][i]);
    if (i === 1) {
      pos.set(-1.3, 1.56, 2.81);
      yaw = -0.5;
      pitch = -0.13;
    }
    if (i === 2) {
      sound(866, 0.19, 0.06, 0.54, 624);
      sound(594, 0.3, 0.04, 0.61, 470);
    }

    let unlocked: number[] = [];
    try {
      unlocked = JSON.parse(localStorage.getItem("seen-seat") || "[]");
      if (!unlocked.includes(i)) unlocked.push(i);
      localStorage.setItem("seen-seat", JSON.stringify(unlocked));
    } catch {
      /* Local files may not support persistent storage. */
    }
    const after =
      memory.waiver && memory.overtime
        ? "次日 08:00 · 记录工时为零，补贴未到账。"
        : memory.overtime
          ? "次日 08:00 · 通宵补贴到账 1,000 元。"
          : "次日 08:00 · 工作群已将你移出。";
    show(
      "end",
      `<b>终局\u3000／\u3000${i + 1}\u3000·\u3000已见 ${
        unlocked.length || 1
      } / 3</b><h1>${title}</h1><p>${text}</p><small>${
        `${cityEpilogue(memory)}<br>${after}`
      }</small><div><button>回到饭桌</button><button>回到标题</button></div>`,
    );
    next = reset;
    panel.querySelector("button")!.onclick = (e) => {
      e.stopPropagation();
      restore();
    };
  }
  function work() {
    const [name, kind, text] = files[serial];
    remaining = serial === 5 ? 0 : Math.max(5, 10 - serial);
    show(
      "work",
      `<section><header>红星 · 人事外包系统\u3000 /\u3000 审核 ${
        serial + 1
      } / 6</header><h2>${kind}</h2><p>签字人\u3000${name}</p><p>${
        text
      }</p><small>${
        remaining
          ? "只确认周宁本人的真实记录。超时由系统代签。"
          : "主管在线\u3000／\u3000这个签了就能走。"
      }</small><progress value="1" max="1"></progress><div><button>←\u3000退回</button><button>签字\u3000→</button></div></section>`,
    );
    const buttons = panel.querySelectorAll("button");
    buttons.forEach((b, i) => {
      b.onclick = (e) => {
        e.stopPropagation();
        stamp(i === 1);
      };
    });
  }
  function stamp(sign: boolean, late = false) {
    const missed = sign !== files[serial][3] || late;
    if (missed) {
      memory.errors++;
      sound(170, 0.7, 0.18, 0, 43);
    } else sound(540, 0.17, 0.06);
    serial++;
    if (serial < files.length) {
      if (missed) lines(
          [
            late
              ? "系统|审批超时。您的电子印章已由主管调用。"
              : "系统|核验异常。申请人申诉将由签字人承担。",
          ],
          work,
        );
      else work();
      return;
    }
    memory.waiver = sign;
    office = 2;
    save();
    cut();
    lines(
      [
        sign
          ? "主管|我就知道你能扛。对了，别让新人看见这张表。"
          : "主管|你学会退回了。那你自己去门口刷卡，看看能不能下班。",
        "我|刚才空着的工位，全在等我下班。",
      ],
      walk,
    );
  }
  function enterOffice() {
    office = 1;
    changeRoom();
    cut();
    save();
    lines(
      [
        "我|明明是咖啡店的后门。工牌却又在我脖子上了。",
        memory.overtime
          ? "主管|十点之前清完这六件。你不做，系统就替你签。"
          : "主管|离职手续也在这台电脑上。把六份交接签完，你就自由了。",
      ],
      walk,
    );
  }
  function clockOut() {
    const count = memory.errors;
    lines(
      [
        `打卡机|本次核验异常 ${count} 件。累计在岗 ${
          memory.waiver ? "零" : "十六"
        } 小时。`,
        "我|打卡机咬住我的工牌，吐出一张纸。卡号没变，照片换成了我妈。",
        "夜班交接|红星纺织厂。家属托儿所。请周桂兰接班。",
      ],
      () => {
        office = 0;
        advance();
      },
    );
  }

  timeoutWork = () => stamp(true, true);
  function investigate() {
    if (tracking) {
      beacon.intensity = 0;
      exposure = 0;
      cycle = 0;
      if (tracking === 1) {
        tracking = 2;
        lines(
          [
            "手机 · 家庭守护|你已退出位置共享。\n另有一台设备正在直播：周宁的工作电脑。",
          ],
          walk,
        );
      } else {
        tracking = 0;
        lines(
          [
            memory.sightings
              ? `电脑|共享已关闭。家人保存了 ${memory.sightings} 张照片。`
              : "电脑|共享已关闭。未检测到截图。",
            "家庭日历|明天 14:00，收房。出席人：周宁。",
          ],
          advance,
        );
      }
      return;
    }
    if (stage < 0) {
      cityStory({
        s: stage,
        m: memory,
        lines,
        advance: stage === -11 ? track : advance,
        menu,
        shock: cut,
        signal: (kind, done) => {
          show("instrument", "");
          tool.begin(kind, done);
        },
      });
      return;
    }
    if (office === 1) {
      serial = 0;
      work();
      return;
    }
    if (office === 2) {
      clockOut();
      return;
    }
    if (pursuit) {
      pursuit = false;
      collected = true;
      ghost.root.visible = false;
      cut();
      save();
      lines(
        [
          "一号伞 · 夹层|周宁。紧急联系人，周桂兰。",
          "我|我把自己的名字撕下来。那件衣服落在地上，里面没人。",
        ],
        walk,
      );
      return;
    }
    if (stage >= 6) {
      play({
        stage,
        answer,
        m: memory,
        lines,
        menu,
        advance: stage === 13 ? enterOffice : advance,
        finish,
        shock: cut,
        tape,
      });
      return;
    }
    if (stage === 1) dial();
    else events[stage]();
  }

  const events = [
    () => lines(
        [
          "妈的手机 · 昨日 18 ∶ 46|小林\u3000\u3000转账 ¥ 32.00\u3000\u3000已收款\n“咖啡钱还你。我也觉得不合适，请不要再联系我了。”",
          "我 · 昨日 18 ∶ 47|“好的。祝顺利。”\n我明明只在自己手机上回过这句。",
          "妈|上次那个说不要烦我了，转你钱请你喝咖啡的那个，你还有联系吗？",
          "我|那是还钱。妈，你怎么能看见我的聊天记录？",
        ],
        advance,
      ),
    () => lines(
        [
          "电视 · 家长相亲角|四〇二，男，三十一岁。本人在线。\n代言人\u3000母亲\u3000\u3000剩余代言时间\u3000365 天",
          "妈|我注册了一个家长帮儿女相亲的 APP，充值了年度会员。",
          "妈|刚才送水那姑娘多好啊。你说她能不能接受我儿子？",
          "我|妈，你连她叫什么都不知道。",
          "电视左边 · 很轻|我知道。她也叫……儿媳妇。",
        ],
        advance,
      ),
    () => lines(
        [
          "水獭背后的布签|姓名那栏是我的小名。\n出生年月那栏，绣着“待定”。",
          "妈 · 从棉花里传出来|等我退休了没事干，什么时候给我个玩具啊？",
          "我|你以前说，我就是你的开心果。",
          "妈|你那会儿多好玩啊。按一下，就会叫妈妈。",
        ],
        advance,
      ),
    () => {
      lines(
        [
          "妈的手机 · 草稿|“小林，昨天的事你再考虑一下……”",
          "我|我不喜欢她，她也明确说了不愿意。",
          "妈|那你努力一下，主动一点啊。",
        ],
        () => {
          show(
            "choice",
            "<b>她在等我开口</b><p>这句话，你想让谁听见？</p><div><button>1\u3000先顺着妈说</button><button>2\u3000把两个人的拒绝说完</button></div><small>草稿不会发给小林</small>",
          );
          panel.querySelectorAll("button").forEach((b, i) => {
            b.onclick = (e) => {
              e.stopPropagation();
              choose(i === 0);
            };
          });
        },
      );
    },
    () => lines(
        [
          "我|进门时三只碗。现在四只。\n那东西嘴里含着我的一颗乳牙。",
          answer === "代答"
            ? "小孩 · 学我的声音|行，我再努力一下。"
            : "小孩 · 学我的声音|我不。我不。我不。我不。",
          "妈|你生不生啊，不生我去领养一个。",
          "门外 · 三声敲门|四〇二，您家退回来的那个，麻烦签收一下。",
        ],
        advance,
      ),
    () => lines(
        [
          "门上的猫眼|外面也有一只眼睛，贴着猫眼往里看。",
          answer === "代答"
            ? "门外|爸。你怎么比我还小？"
            : "门外|别怕，我来接你。今天咱俩都不回家。",
        ],
        advance,
      ),
  ];
  let channel = "";
  function dial(key = "") {
    if (key === "退回") {
      walk();
      return;
    }
    if (channel.length === 2 || !key) channel = "";
    channel += key;
    if (channel === "32") {
      cut();
      events[1]();
      return;
    }
    sound(203 + Number(key) * 47, 0.14, 0.045);
    const message =
      channel.length === 2
        ? "无人应答。收款记录：咖啡钱 ¥ 32.00"
        : "输入她退回的咖啡钱数（元）";
    show(
      "dial",
      `<b>家属频道\u3000CH ${channel.padEnd(2, "_")}</b><p>${
        message
      }</p><div>${[..."1234567890".split(""), "退回"]
        .map((n) => `<button>${n}</button>`)
        .join("")}</div>`,
    );
    panel.querySelectorAll("button").forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        dial(b.innerText);
      };
    });
  }
  function act() {
    if (mode === "walk") {
      if (near()) {
        investigate();
      } else {
        const detail = discover();
        if (detail) lines(detail.slice(5) as string[], walk);
      }
    } else if (mode !== "choice" && mode !== "dial") next();
  }
  panel.addEventListener("click", (e) => {
    if (
      mode === "talk" ||
      (e.target instanceof HTMLButtonElement && mode !== "choice")
    ) act();
  });
  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    const k = e.code;
    if (k === "KeyM") {
      muted = !muted;
      hush();
      document.getElementById("silence")!.hidden = !muted;
      return;
    }
    if (k === "Space" || k === "Enter") e.preventDefault();
    if (mode === "instrument") {
      if (["KeyE", "Space", "Enter"].includes(k)) tool.trigger();
      else if (k.startsWith("Arrow")) {
        e.preventDefault();
        keys.add(k);
      }
      return;
    }
    if (mode === "work") {
      if (k === "ArrowLeft" || k === "ArrowRight") {
        e.preventDefault();
        stamp(k === "ArrowRight");
      }
      return;
    }
    if (mode === "menu") {
      if (/^Digit[1-9]$/.test(k)) panel.querySelectorAll("button")[Number(k.slice(-1)) - 1]?.click();
      return;
    }
    if (mode === "tape") {
      if (k === "ArrowLeft" || k === "ArrowRight") {
        e.preventDefault();
        keys.add(k);
      }
      return;
    }
    if (mode === "end" && k === "Enter") {
      e.preventDefault();
      reset();
      return;
    }
    if (mode === "dial") {
      if (k === "Escape") dial("退回");
      if (/^Digit\d$/.test(k)) dial(k.slice(-1));
      return;
    }
    if (k === "KeyF") {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen();
    }
    if (mode === "choice" && ["Digit1", "Digit2"].includes(k)) choose(k === "Digit1");
    else if (k === "Escape" && mode === "walk") {
      show(
        "pause",
        `<b>四〇二</b><h1>留步</h1><small>${
          controls
        }</small><div><button>继续</button><button id="return">回到标题</button></div>`,
      );
      next = walk;
      const back = document.getElementById("return");
      if (back) back.onclick = (ev) => {
          ev.stopPropagation();
          reset();
        };
      audio?.suspend();
    } else if (mode === "pause" && ["Escape", "Space", "Enter"].includes(k)) act();
    else if (["KeyE", "Space", "Enter"].includes(k) && mode !== "pause") act();
    else if (mode === "walk") keys.add(k);
    if (mode !== "pause" && audio?.state === "suspended") hush();
  });
  panel.addEventListener("click", () => {
    if (mode !== "pause") hush();
  });
}
function vector() {
  const [, x, y, z] = target();
  return new T.Vector3(x, y, z).sub(pos);
}
function near() {
  const v = vector();
  return (
    v.length() < (space ? 2.13 : 1.92) &&
    v.normalize().dot(camera.getWorldDirection(new T.Vector3())) > 0.76
  );
}
function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
}
resize();
window.addEventListener("resize", resize);
window.addEventListener("keyup", (e) => keys.delete(e.code));
window.addEventListener("blur", () => keys.clear());
window.addEventListener("pointermove", (e) => {
  if (mode === "walk" && e.buttons === 1) {
    yaw -= e.movementX * 0.004;
    pitch -= e.movementY * 0.004;
  }
});
const axis = (a: string, b: string) => Number(keys.has(a)) - Number(keys.has(b));
function valid(x: number, z: number) {
  if (space) return space.valid(x, z);
  return (
    x > -3.35 &&
    x < 2.81 &&
    Math.abs(z) < 3.07 &&
    !(z < -2.15 && x > -3.09 && x < 0.4) &&
    Math.hypot(x, z) > 1.19 &&
    !(Math.abs(x) < 0.55 && Math.abs(z) < 1.61)
  );
}
function tick(dt: number) {
  const old = time;
  time += dt;
  if (mode === "instrument") tool.tick(
      dt,
      axis("ArrowRight", "ArrowLeft"),
      axis("ArrowDown", "ArrowUp"),
    );
  if (mode === "tape") updateTape(dt, old);
  if (mode === "work" && remaining > 0) {
    const oldCount = Math.ceil(remaining);
    remaining = Math.max(0, remaining - dt);
    panel.querySelector("progress")!.value =
      remaining / Math.max(5, 10 - serial);
    if (Math.ceil(remaining) !== oldCount) sound(remaining < 3 ? 997 : 386, 0.106, 0.045);
    if (remaining === 0) timeoutWork();
  }
  space?.tick(
    time,
    stage < 0
      ? cityStep(stage)
      : office
        ? office === 2
          ? 2
          : mode === "work"
            ? 1
            : 0
        : pursuit
          ? 0
          : step(),
  );
  if (mode === "walk") {
    yaw += axis("ArrowLeft", "ArrowRight") * dt * 1.9;
    pitch += axis("ArrowUp", "ArrowDown") * dt * 1.38;
    const d = new T.Vector3(axis("KeyD", "KeyA"), 0, axis("KeyS", "KeyW"))
      .normalize()
      .multiplyScalar(dt * 1.74)
      .applyAxisAngle(new T.Vector3(0, 1, 0), yaw);
    const priorX = pos.x;
      const priorZ = pos.z;
    if (valid(pos.x + d.x, pos.z)) pos.x += d.x;
    if (valid(pos.x, pos.z + d.z)) pos.z += d.z;
    if (tracking) updateLocation(dt, pos.x !== priorX || pos.z !== priorZ);
    pos.y = 1.57 + (d.length() ? 0.022 * Math.sin(time * 12) : 0);
    if (d.length() && time - lastStep > 0.51) {
      scrape(0.35, 540, 2.6, Math.sin(time * 6) * 0.39);
      sound(98, 0.19, 0.073, 0, 38);
      lastStep = time;
    }
    if (Math.floor(old / 3) !== Math.floor(time / 3)) {
      if (stage < 0) {
        if (cityRoom(stage) === 8) {
          scrape(1.85, 950, 2, 0.5);
          sound(90, 1.5, 0.049, 0, 69);
        } else if (stage === -13 || stage === -3) {
          sound(780, 0.22, 0.054);
          sound(1030, 0.33, 0.048, 0.14);
        } else if (stage >= -6 && stage <= -3) sound(640, 0.24, 0.039, 0, 260);
        else scrape(0.68, 1150, 0.7, -0.5);
      } else if (pursuit) knock();
      else if (chapter() === 3) {
        sound(1046, 0.12, 0.047);
        sound(880, 0.22, 0.044, 0.13);
      } else if (chapter() === 4) {
        sound(524, 0.7, 0.024);
        sound(493, 0.9, 0.028, 0.49);
        sound(392, 1.4, 0.019, 0.97);
      } else if (stage === 0 || stage === 3 || stage === 18) sound(155, 0.39, 0.09);
      else if (stage === 5) knock();
      else sound(711, 0.082, 0.021);
    }
  }
  pitch = T.MathUtils.clamp(pitch, -1.36, 1.19);
  camera.rotation.set(pitch, yaw, 0, "YXZ");
  if (mode === "walk") {
    const dir = vector()
      .normalize()
      .applyQuaternion(camera.quaternion.clone().invert());
    const cue =
      dir.z > -0.74
        ? dir.x > 0
          ? "右转\u3000›"
          : "‹\u3000左转"
        : dir.y < -0.43
          ? "向下看"
          : dir.y > 0.43
            ? "向上看"
            : "靠近";
    hint.innerText = near()
      ? `〔 E 〕\u3000查看${target()[0]}`
      : `${cue}\u3000·\u3000${target()[0]}`;
  }
  if (mode === "walk" && !near()) {
    const note = discover();
    if (note) hint.innerText = `〔 E 〕 ${note[4]}`;
  }
  if (tracking === 1 && pos.z < -1 && mode === "walk") hint.innerText = "绿灯按 S 后退到床边，红灯时可以转头";
  if (pursuit && mode === "walk") stalk(dt);
  if (office === 2 && mode === "walk" && pos.z > -0.45 && pos.x < 1.03) hint.innerText = "从右手边的过道绕行\u3000›";
  if (space) return;
  const pulse = 0.5 + 0.5 * Math.cos(time * 7);
  ring.intensity =
    stage === 0 || stage === 3 || stage === 18 ? 0.12 + pulse * 0.24 : 0.009;
  phone.visible = stage === 0 || stage === 3 || stage === 18;
  lamp.intensity =
    (stage >= 4 ? 5 : 11) * (Math.sin(time * 2.8) > 0.996 ? 0.4 : 1);
  crt.intensity = stage === 1 ? 3 + pulse : 1.2 + pulse * 0.3;
  if (mode === "end") lamp.intensity = 8;
  glass.map!.offset.y = time * 0.056;
}
function draw() {
  renderer.render(space?.scene || scene, camera);
}
Object.assign(window, {
  render_game_to_text: () => JSON.stringify({
      mode,
      muted,
      tracking,
      cycle,
      stage,
      answer,
      target: target(),
      office,
      serial,
      remaining,
      chapter: number(),
      room: stage < 0 ? cityName(stage) : label(),
      instrument: tool.state(),
      memory,
      pursuit,
      caught,
      tune,
      heard,
      position: pos,
      yaw,
      pitch,
      near: near(),
      axes: "metres, +x right, -z forward at yaw 0",
      bowls: extra[0].visible ? 4 : 3,
      text: panel.hidden ? hint.innerText : panel.innerText,
    }),
  advanceTime: (ms: number) => {
    let left = ms;
    while (left > 0) {
      tick(Math.min(left, 16) / 1000);
      left -= 16;
    }
    draw();
  },
});
toys
  .then((actors) => {
    init(actors);
    let prev = performance.now();
    function frame(now: number) {
      if (mode !== "pause") {
        tick(Math.min(0.06, (now - prev) / 1000));
        draw();
      }
      prev = now;
      requestAnimationFrame(frame);
    }
    frame(prev);
  })
  .catch((err) => {
    panel.innerText = `模型载入失败 ${err}`;
  });
