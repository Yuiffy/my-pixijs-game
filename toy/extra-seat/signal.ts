// Two instruments. The train uses a moving readout, the wall a hand-held scanner.
export function instrument(
  panel: HTMLElement,
  beep: (hz: number, duration: number, gain: number) => void,
) {
  let kind = "";
    let hits = 0;
    let miss = 0;
    let elapsed = 0;
    let phase = 0;
    let x = 50;
    let y = 50;
  let complete: (faults: number) => void = () => {};
  const stations = ["车陂南", "黄村", "朱村"];
  const damp = [
    [21, 34],
    [78, 69],
    [46, 53],
  ];
  const zones = [
    [22, 48],
    [59, 81],
    [40, 60],
  ];
  const distance = () => Math.hypot(x - damp[hits][0], y - damp[hits][1]);
  function refresh(msg = "") {
    const train = kind === "train";
    const [a, b] = zones[hits];
    panel.innerHTML =
      `<aside><header>${ 
      train ? "GZ   /   地铁换乘提醒" : "1804   /   墙面测湿仪" 
      }<span>0${ 
      hits + 1 
      } / 03</span></header><h2>${ 
      train ? `到站按下车键 · ${stations[hits]}` : "跟着信号找渗水点" 
      }</h2>${ 
      train
        ? `<div class="rail"><strong style="left:${ 
          a 
          }%;width:${ 
          b - a 
          }%"></strong><em></em></div>`
        : `<div class="scan">${ 
          damp
            .slice(0, hits)
            .map(
              ([u, v]) => `<ins style="left:${u}%;top:${v}%">×</ins>`,
            )
            .join("") 
          }<em></em></div>` 
      }<output></output><small>${ 
      msg ||
        (train
          ? "指针进入绿色区域时按空格，错过可重试。"
          : "拖动或用方向键移动探头。读数超过 75 时按空格取样。") 
      }</small><br><button>${ 
      train ? "下车" : "取样" 
      }   /   SPACE</button></aside>`;
    panel.querySelector("button")!.onclick = (e) => {
      e.stopPropagation();
      trigger();
    };
    if (!train) {
      const area = panel.querySelector(".scan") as HTMLElement;
      const drag = (e: PointerEvent) => {
        if (e.buttons !== 1) return;
        area.setPointerCapture(e.pointerId);
        const r = area.getBoundingClientRect();
        x = ((e.clientX - r.left) / r.width) * 100;
        y = ((e.clientY - r.top) / r.height) * 100;
      };
      area.onpointerdown = drag;
      area.onpointermove = drag;
    }
  }
  function trigger() {
    const [a, b] = zones[hits];
    const ok = kind === "train" ? x >= a && x <= b : distance() < 10;
    beep(ok ? 820 : 110, 0.27, 0.09);
    if (!ok) {
      miss++;
      refresh(
        kind === "train"
          ? "坐过站了。绕回站台，多花 4 分钟。"
          : "墙面没有渗水。向读数变大的方向移动。",
      );
      return;
    }
    hits++;
    if (hits === 3) {
      kind = "";
      complete(miss);
      return;
    }
    if (kind === "train") {
      x = 0;
      phase = 0;
    }
    refresh();
  }
  function tick(dt: number, dx: number, dy: number) {
    const clamp = (n: number) => Math.max(0, Math.min(n, 100));
    const last = elapsed;
    elapsed += dt;
    const train = kind === "train";
    if (train) {
      phase += dt * (0.8 + hits * 0.09);
      x = (1 - Math.cos(phase)) * 50;
    } else {
      x = clamp(x + dx * dt * 39);
      y = clamp(y + dy * dt * 39);
    }
    const d = distance();
    if (!train && Math.floor(last * 5) !== Math.floor(elapsed * 5)) beep(860 - Math.min(d, 80) * 8, 0.07, 0.02);
    const cursor = panel.querySelector("em")!;
    cursor.style.left = `${x}%`;
    if (!train) cursor.style.top = `${y}%`;
    const [a, b] = zones[hits];
    const u = damp[hits][0] - x;
      const v = damp[hits][1] - y;
    const arrow =
      Math.abs(u) > Math.abs(v) ? (u > 0 ? "→" : "←") : v > 0 ? "↓" : "↑";
    const out = panel.querySelector("output")!;
    out.innerText = train
      ? x >= a && x <= b
        ? `开门 · ${stations[hits]}`
        : "列车行驶中"
      : `信号 ${ 
        Math.max(0, 100 - d * 2.5).toFixed(1) 
        }   ${ 
        d < 10 ? "异常 · 取样" : arrow}`;
  }
  function begin(name: string, done: (n: number) => void) {
    kind = name;
    complete = done;
    hits = 0;
    miss = 0;
    phase = 0;
    elapsed = 0;
    x = kind === "train" ? 0 : 50;
    y = 50;
    refresh();
    tick(0, 0, 0);
  }
  return { begin, tick, trigger, state: () => ({ kind, hits, miss, x, y }) };
}
