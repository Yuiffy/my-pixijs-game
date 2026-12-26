// The dress choice is independent of the night's checkpoint and ending.
export const attire = [
  {
    title: "初见",
    detail: "象牙白呢大衣　·　石榴红围巾",
    ink: "#bf4b45",
    coat: 0xe2c9a7,
    accent: 0xa11f36,
    skirt: 0x42323c,
  },
  {
    title: "玉兰",
    detail: "松绿斜襟衫　·　月白百褶裙",
    ink: "#7da6a0",
    coat: 0x27605d,
    accent: 0xe4cc95,
    skirt: 0xe3d6be,
  },
  {
    title: "晚樱",
    detail: "烟粉粗花呢　·　酒红丝绒结",
    ink: "#df9d9d",
    coat: 0xd38e92,
    accent: 0x742338,
    skirt: 0x512b39,
  },
  {
    title: "夜航",
    detail: "深蓝短斗篷　·　雾蓝长裙",
    ink: "#92a0ca",
    coat: 0x293956,
    accent: 0xbcbede,
    skirt: 0x677e9d,
  },
];
const slot = "chopsticks.echo.lin.coat";
function readLook() {
  try {
    const index = Number(localStorage.getItem(slot));
    if (attire[index]) return index;
  } catch {
    /* Offline files may have storage disabled. */
  }
  return 0;
}
let selected = readLook();
// A second date gets its own clothes unless the player has picked a look.
let explicit = false;
try {
  explicit = localStorage.getItem(slot) !== null;
} catch {
  /* Use the default wardrobe for offline sessions. */
}
export const coffeeLook = () => (explicit ? selected : 1);
export const currentLook = () => selected;
export function chooseLook(index: number) {
  if (!attire[index]) return;
  selected = index;
  explicit = true;
  try {
    localStorage.setItem(slot, String(index));
  } catch {
    /* Keep it for this session. */
  }
}
