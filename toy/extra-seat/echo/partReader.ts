// Browsers restrict fetch(file:). Only the double-click directory declares
// this reader. The HTTP game keeps its original cache and abort semantics.
declare const readEchoPart: undefined | ((url: string, signal?: AbortSignal | null) => Promise<Response>);

export function readPart(url: string, options: RequestInit) {
  if (typeof readEchoPart === "function") return readEchoPart(url, options.signal);
  return fetch(url, options);
}
