import * as T from "three";
import { smallPicture } from "./streamedPicture";
import { readPrint } from "./photograph";

let albumPrepared = false;
// City sets read both images while they build. A night in the rental,
// a failed date and the studio can all finish without either photograph.
export function prepareAlbum() {
  if (albumPrepared) return;
  albumPrepared = true;
  for (const id of ["wedding", "shoe"]) {
    const photo = document.getElementById(id) as HTMLImageElement;
    if (photo.dataset.photo) {
      const previewPhoto = smallPicture(photo.dataset.photo);
      if (id === "wedding" && previewPhoto) {
        photo.addEventListener("error", () => {
          photo.src = previewPhoto;
          const album = document.getElementById("picture-print") as HTMLImageElement;
          if (album.dataset.source === id) album.src = previewPhoto;
        }, { once: true });
      }
      photo.src = photo.dataset.photo;
    }
  }
}

// Keep the station framing in CSS pixels. The world is re-exposed just once,
// without phone glass, button prompts, or a dependency on the GPU buffer
// surviving the previous display frame.
export function stationPrint(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.PerspectiveCamera) {
  const frame = document.getElementById("finder")!;
  const image = document.getElementById("shoe") as HTMLImageElement;
  const original = image.dataset.photo ? new URL(image.dataset.photo, document.baseURI).href : image.src;
  if (!image.dataset.photo) image.dataset.original = original;
  let shown: string | undefined;
  const album = document.getElementById("picture-print") as HTMLImageElement;
  function display(src: string) {
    image.src = src;
    // Two saves can have identical voice histories but different pictures.
    delete document.getElementById("messages")!.dataset.key;
    if (album.dataset.source !== "shoe") return;
    delete album.dataset.source;
    album.removeAttribute("src");
  }
  image.addEventListener("error", () => {
    const fallback = smallPicture(original) ?? original;
    if (image.src === original || image.src === fallback) {
      if (image.src !== fallback) display(fallback);
    } else display(original);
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
