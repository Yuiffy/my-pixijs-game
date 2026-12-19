import type { Link } from "./network";

// The single-player build never loads a transport or queries the page origin.
export function createLink(): Link {
  return {
    available: false,
    role: "off",
    code: "",
    ready: false,
    notice: "",
    latest: "",
    keys: 0,
    connect() {},
    leave() {},
    sendState() {},
    sendKeys() {},
  };
}
