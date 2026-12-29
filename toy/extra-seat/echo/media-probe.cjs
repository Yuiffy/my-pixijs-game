// Probes for disposable browsers only. Neither is included in the player.
function instrument({ freeze }) {
  if (freeze) window.requestAnimationFrame = () => 0;
  if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
  let held = null;
  Object.defineProperty(document, "pointerLockElement", { get: () => held });
  Element.prototype.requestPointerLock = function lock() {
    held = this;
    document.dispatchEvent(new Event("pointerlockchange"));
    return Promise.resolve();
  };
  document.exitPointerLock = () => {
    held = null;
    document.dispatchEvent(new Event("pointerlockchange"));
  };
  window.events = [];
  window.tiles = { open: 0, closed: 0 };
  const current = new Set();
  const create = URL.createObjectURL.bind(URL);
  const close = URL.revokeObjectURL.bind(URL);
  URL.createObjectURL = blob => {
    const url = create(blob);
    if (blob.type === "image/jpeg") {
      window.tiles.open++;
      current.add(url);
    }
    return url;
  };
  URL.revokeObjectURL = url => {
    if (current.delete(url)) window.tiles.closed++;
    return close(url);
  };
  const clips = new WeakMap();
  const decode = AudioContext.prototype.decodeAudioData;
  AudioContext.prototype.decodeAudioData = function observe(data) {
    const length = data.byteLength;
    return decode.call(this, data).then(buf => {
      clips.set(buf, length);
      return buf;
    });
  };
  const begin = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function play(...args) {
    if (clips.has(this.buffer)) window.events.push({
        length: clips.get(this.buffer),
        loop: this.loop,
        offset: args[1] ?? 0,
      });
    return begin.apply(this, args);
  };
  window.snapshot = () => JSON.parse(window.render_game_to_text());
}

function watchUploads() {
  const gpu = WebGL2RenderingContext.prototype;
  const sizes = new WeakMap();
  const allocate = gpu.texStorage2D;
  const upload = gpu.texSubImage2D;
  window.uploads = { small: 0, full: 0, overflows: [], pictures: [] };
  gpu.texStorage2D = function remember(...args) {
    if (args[0] === this.TEXTURE_2D) {
      const key = this.getParameter(this.TEXTURE_BINDING_2D);
      if (key) sizes.set(key, [args[3], args[4]]);
    }
    return allocate.apply(this, args);
  };
  gpu.texSubImage2D = function observe(...args) {
    const source = args[args.length - 1];
    if (args[0] === this.TEXTURE_2D && args[1] === 0 && source instanceof HTMLImageElement) {
      const pair = sizes.get(this.getParameter(this.TEXTURE_BINDING_2D));
      const width = source.naturalWidth;
      const height = source.naturalHeight;
      if (width > 48 && width !== 1024) window.uploads.pictures.push(width);
      if (pair && (width > pair[0] || height > pair[1])) window.uploads.overflows.push([pair[0], pair[1], width, height]);
      else if (width <= 48 && height <= 48) window.uploads.small++;
      else if (width === 1024 && height === 1024) window.uploads.full++;
    }
    return upload.apply(this, args);
  };
}

module.exports = { instrument, watchUploads };
