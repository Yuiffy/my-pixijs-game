import * as T from "three";
import { readPrint } from "./photograph";

// Keep the station framing in CSS pixels. The world is re-exposed just once,
// without phone glass, button prompts, or a dependency on the GPU buffer
// surviving the previous display frame.
export function stationPrint(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.PerspectiveCamera) {
  const frame = document.getElementById("finder")!;
  const image = document.getElementById("shoe") as HTMLImageElement;
  const original = image.src;
  let shown: string | undefined;
  const album = document.getElementById("picture-print") as HTMLImageElement;
  function display(src: string) {
    image.src = src;
    if (album.dataset.source !== "shoe") return;
    delete album.dataset.source;
    album.removeAttribute("src");
  }
  image.addEventListener("error", () => {
    if (image.src !== original) display(original);
  });
  function capture() {
    const rect = frame.getBoundingClientRect();
    const view = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height || !view.width || !view.height || renderer.getContext().isContextLost()) return;
    const lens = new T.PerspectiveCamera().copy(camera, false);
    lens.setViewOffset(
      view.width,
      view.height,
      rect.left - view.left,
      rect.top - view.top,
      rect.width,
      rect.height,
    );
    const target = new T.WebGLRenderTarget(1200, 800, {
      colorSpace: T.SRGBColorSpace,
      samples: 2,
      depthBuffer: true,
    });
    const previous = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(scene, lens);
      renderer.setRenderTarget(previous);
      const sheet = readPrint(renderer, target);
      const photo = sheet.toDataURL("image/jpeg", 0.92);
      if (photo.startsWith("data:image/jpeg;base64,/9j/") && photo.length <= 700000) return photo;
    } catch {
      // A failed export should never cost a checkpoint or block the exit.
      return;
    } finally {
      renderer.setRenderTarget(previous);
      target.dispose();
    }
  }
  function sync(print?: string) {
    if (shown === print) return;
    shown = print;
    display(print ?? original);
  }
  function download() {
    if (!image.complete || !image.naturalWidth) return;
    const copy = document.createElement("a");
    copy.href = image.src;
    copy.download = "棠下站-除夕.jpg";
    copy.click();
  }
  return { capture, sync, download };
}
