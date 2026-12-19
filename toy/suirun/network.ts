// The host simulates both players. A guest only publishes its current keys.
export interface Link {
  readonly available: boolean;
  role: "off" | "host" | "guest";
  code: string;
  ready: boolean;
  notice: string;
  connect(code?: string): void;
  leave(): void;
  sendState(state: string): void;
  sendKeys(bits: number): void;
  latest: string;
  readonly keys: number;
}

const interval = 1000 / 24;
const capacity = 64 * 1024;

export function createLink(): Link {
  let socket: WebSocket | undefined;
  let bits = 0;
  let received = 0;
  let next = 0;
  let pending = "";
  let lastKeys = -1;
  let taps = 0;
  let timer: number | undefined;
  let joining: number | undefined;
  const link: Link = {
    available:
      typeof WebSocket !== "undefined" &&
      typeof window !== "undefined" &&
      /^https?:$/.test(window.location.protocol),
    role: "off",
    code: "",
    ready: false,
    notice: "",
    latest: "",
    connect,
    leave,
    sendState(state) {
      if (
        link.role === "host" &&
        state.startsWith("{") &&
        state.length <= capacity &&
        (state.length <= capacity / 3 ||
          new TextEncoder().encode(state).length <= capacity)
      ) queue(state);
    },
    sendKeys(value) {
      if (
        !link.ready ||
        link.role !== "guest" ||
        !Number.isInteger(value) ||
        value < 0 ||
        value > 15
      ) return;
      // Hold quick jump/action taps until one input packet has carried them.
      if (value % 8 >= 4 && taps % 8 < 4) taps += 4;
      if (value >= 8 && taps < 8) taps += 8;
      queue(String(value));
    },
    get keys() {
      // Discard stuck keys if the other tab was suspended with a key down.
      return performance.now() - received < 800 ? bits : 0;
    },
  };

  // One replaceable packet per side. Retry the newest frame after congestion,
  // never replay a queue of obsolete positions when a connection catches up.
  function queue(data: string) {
    if (!link.ready) return;
    pending = data;
    if (timer === undefined) flush();
  }
  function flush() {
    timer = undefined;
    if (!socket || socket.readyState !== 1 || !link.ready || !pending) return;
    const now = performance.now();
    const guest = link.role === "guest";
    const value = guest ? (Number(pending) % 4) + taps : -1;
    if (guest && value === lastKeys && now < next + 160) {
      taps = 0;
      return;
    }
    const delay = socket.bufferedAmount > capacity ? interval : next - now;
    if (delay > 0) {
      timer = window.setTimeout(flush, Math.ceil(delay));
      return;
    }
    socket.send(guest ? String(value) : pending);
    next = now + interval;
    lastKeys = value;
    taps = 0;
    if (guest && value !== Number(pending)) {
      taps = Math.floor(Number(pending) / 4) * 4;
      timer = window.setTimeout(flush, Math.ceil(interval));
      return;
    }
    pending = "";
  }
  function unpair() {
    clearTimeout(timer);
    timer = undefined;
    next = 0;
    bits = 0;
    taps = 0;
    lastKeys = -1;
    pending = "";
    link.latest = "";
    link.ready = false;
  }
  function leave() {
    const old = socket;
    socket = undefined;
    clearTimeout(joining);
    unpair();
    link.role = "off";
    link.code = "";
    link.notice = "";
    old?.close();
  }
  function connect(code = "") {
    leave();
    if (!link.available) {
      link.notice = "请从联机版服务地址打开游戏";
      return;
    }
    if (code && !/^\d{6}$/.test(code)) {
      link.notice = "请输入六位房间号";
      return;
    }
    const host = !code;
    const scheme = window.location.protocol === "https:" ? "wss://" : "ws://";
    let peer: WebSocket;
    try {
      peer = new WebSocket(
        `${scheme + window.location.host}/rooms/${code || "new"}`,
        "suirun-v4",
      );
    } catch {
      link.notice = "暂时无法连接房间";
      return;
    }
    socket = peer;
    link.role = host ? "host" : "guest";
    link.code = code;
    link.notice = host ? "正在创建房间…" : "正在加入房间…";
    joining = window.setTimeout(() => {
      if (socket !== peer) return;
      leave();
      link.notice = "连接超时，请重试";
    }, 9500);
    peer.onmessage = ({ data }) => {
      if (socket !== peer || typeof data !== "string") return;
      if (host && /^room:\d{6}$/.test(data)) {
        clearTimeout(joining);
        link.code = data.slice(5);
        link.notice = "等待同伴加入";
      } else if (data === "ready") {
        clearTimeout(joining);
        link.ready = true;
        link.notice = host ? "同伴已就位" : "已加入，等待房主";
      } else if (host && data === "left") {
        unpair();
        link.notice = "同伴已离开，可用原房号重新加入";
      } else if (host && link.ready && /^(?:\d|1[0-5])$/.test(data)) {
        bits = Number(data);
        received = performance.now();
      } else if (!host && link.ready && data.startsWith("{")) {
        link.latest = data;
      }
    };
    peer.onclose = () => {
      if (socket !== peer) return;
      const paired = link.ready;
      leave();
      link.notice =
        paired || host ? "连接已断开" : "房间不存在、已满或版本不一致";
    };
  }
  return link;
}
