// Keep the keys for one action together. Different actions wrap as units
// instead of relying on runs of spaces (which collapse in HTML).
type Key = "Q" | "E" | "右键" | "左键" | "空格" | "A" | "D" | "滚轮" | "Tab" | "C";
type Action = { text: string; keys: Key[]; hold: boolean; lead?: string };
export type Hint = string | Action;

// Resolve the walk, props and listening prompts together. Replacing a key
// strip only to hide it again in the same frame needlessly rebuilds the DOM.
export type StreetHints = {
  help: string;
  info: string;
  watching: boolean;
  trace: string;
  hideCommand: boolean;
  hideMoney: boolean;
  hideAimer: boolean;
};

export function setText(node: HTMLElement, text: string) {
  if (node.textContent !== text) node.textContent = text;
}

// Writing hidden = true again still mutates the attribute. Keep idle
// frames quiet, especially on screens with many conditional key hints.
export function setHidden(node: HTMLElement, hidden: boolean) {
  if (node.hidden !== hidden) node.hidden = hidden;
}

export function keyAction(text: string, ...keys: Key[]): Action {
  return { text, keys, hold: false };
}
export function holdAction(text: string): Action {
  return { text, keys: ["左键", "E"], hold: true };
}
function word(text: string, role: string) {
  const label = document.createElement("span");
  label.textContent = text;
  label.className = role;
  return label;
}
function group(item: Hint) {
  if (typeof item === "string") return word(item, "key-aside");
  const row = word("", "key-action");
  if (item.lead) row.append(word(item.lead, "key-lead"));
  if (item.hold) row.append(word("按住", "key-hold"));
  const keys = word("", "key-options");
  item.keys.forEach((key, index) => {
    if (index) keys.append(word(key === "D" ? "/" : "或", "key-or"));
    const cap = document.createElement("kbd");
    cap.dataset.key = key;
    cap.textContent = key === "左键" ? "鼠标左键" : key;
    keys.append(cap);
  });
  row.append(keys, word(item.text, "key-verb"));
  return row;
}

const shown = new WeakMap<HTMLElement, string>();
export function controls(node: HTMLElement, ...items: Hint[]) {
  const visible = items.filter(Boolean);
  if (!visible.some((item) => typeof item !== "string")) {
    const text = visible.join("　");
    if (node.firstElementChild || node.textContent !== text) node.textContent = text;
    return;
  }
  const signature = visible
    .map((v) => (typeof v === "string" ? v : [v.lead, v.hold, ...v.keys, v.text].join("|")))
    .join("/");
  if (node.firstElementChild && shown.get(node) === signature) return;
  const bar = word("", "key-strip");
  bar.append(...visible.map(group));
  node.replaceChildren(bar);
  shown.set(node, signature);
}
