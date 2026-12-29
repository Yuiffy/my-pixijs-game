import * as T from "three";
import { releaseRoom } from "./firstFrame";
import { cast } from "./cast";
import { attire, chooseLook, currentLook } from "./linWardrobe";
import { clamp } from "./castBody";

import { skylineTexture } from "./streamedPicture";

const el = (id: string) => document.getElementById(id)!;
const shots = ["全身", "半身", "近景"];
// Reuse the live rig, materials and controller, but never move the character
// in the paused world. The mirror owns no clock or save data in Play.
function mirrorRoom() {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(31, 1, 0.03, 18);
  const lin = cast("date");
  scene.add(lin.root);
  const glass = skylineTexture("rain-glass.webp");
  const scale = new T.Vector2();
  const bg = new T.ShaderMaterial({
    uniforms: { glass: { value: glass }, crop: { value: scale } },
    vertexShader: `
      varying vec2 coord;
      void main(){
        coord = uv;
        gl_Position=vec4(position.xy,1.,1.);
      }
    `,
    fragmentShader: `
      uniform sampler2D glass;
      varying vec2 coord;
      uniform vec2 crop;
      void main(){
        vec2 p=(coord-.5)*crop+.5;
        vec3 c=texture2D(glass,p).rgb;
        float veil=smoothstep(.21,.68,coord.x);
        c=c*(.08+.61*veil)+vec3(.002,.006,.008);
        c+=vec3(.013,.017,.018)*(1.-smoothstep(.03,.49,length((coord-vec2(.71,.55))/crop)));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `,
    depthWrite: false,
    depthTest: false,
  });
  const wall = new T.Mesh(new T.PlaneGeometry(2, 2), bg);
  wall.frustumCulled = false;
  wall.renderOrder = -20;
  scene.add(wall);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-aspect-ratio: 9/10)");
  return { scene, camera, scale, lin, reduced, narrow };
}

export function mirror(display: () => T.WebGLRenderer, leave: (chosen?:number) => void) {
  const sheet = el("mirror");
  const view = el("turn-lin");
  let room: ReturnType<typeof mirrorRoom> | undefined;
  let open = false;
  let active = false;
  let look = 0;
  let zoom = 1;
  let framing = 1;
  let t = 0;
  let angle = -0.184;
  let turning = false;
  let prev = 0;
  let pointer = -1;
  let lastWheel = -Infinity;
  let shoulder = 0;
  const choices = attire.map((a, i) => {
    const b = document.createElement("button");
    b.id = `look-${i}`;
    b.innerHTML = `<i></i><strong>${a.title}</strong><small>${a.detail}</small>`;
    b.style.setProperty("--swatch", a.ink);
    b.onclick = () => select(i);
    el("mirror-list").append(b);
    return b;
  });
  function paint(dt = 0) {
    if (!open || !room) return;
    active = true;
    const { scene, camera, lin, scale } = room;
    t += dt;
    shoulder *= Math.exp(-dt * 2.95);
    const speed = room.reduced.matches ? 1 : 1 - Math.exp(-dt * 10.46);
    framing += (zoom - framing) * speed;
    const mobile = room.narrow.matches;
    const midX = mobile ? 0.5 : 0.691;
    const key = (wide: number, half: number, detail: number) => (framing <= 1 ? T.MathUtils.lerp(wide, half, framing) : T.MathUtils.lerp(half, detail, framing - 1));
    const height = key(0.839, 1.275, 1.488);
    const z = key(3.61, 1.742, 0.913);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ratio = w / h;
    scale.set(Math.min(1, (ratio * 941) / 1672), Math.min(1, 1672 / 941 / ratio));
    camera.aspect = ratio;
    camera.setViewOffset(w, h, w * (0.5 - midX), mobile ? h * 0.145 : 0, w, h);
    camera.position.set(0, T.MathUtils.lerp(height, 1.54, key(0.26, 0.79, 0.94)), z * (mobile ? 1.56 : 1));
    camera.lookAt(0, height, 0);
    camera.updateProjectionMatrix();
    lin.root.rotation.y = angle;
    lin.update({
      time: 2.1 + t,
      smile: 0.43 + 0.13 * Math.sin(t * 1.23) + 0.37 * shoulder,
      look,
      distance: z,
      light: 1.203,
      warm: 0.145,
      targetYaw: -Math.sin(angle) * 0.24,
      targetPitch: key(0.047, 0.029, -0.036),
      reach: shoulder * 0.29,
    });
    const renderer = display();
    renderer.info.reset();
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  }
  function select(index: number) {
    if (look !== index) shoulder = 1;
    look = (index + choices.length) % choices.length;
    choices.forEach((b, i) => b.setAttribute("aria-pressed", String(i === look)));
    if (open && choices.some((b) => b === document.activeElement)) choices[look].focus({ preventScroll: true });
    el("outfit-id").textContent = `0${look + 1}  /  04`;
    paint();
  }
  function range(index: number) {
    zoom = (index + shots.length) % shots.length;
    [...el("mirror-shots").children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === zoom)));
  }
  shots.forEach((name, i) => {
    const b = document.createElement("button");
    b.textContent = name;
    b.id = `mirror-${i}`;
    b.onclick = () => range(i);
    el("mirror-shots").append(b);
  });
  function resetDrag() {
    if (turning && view.hasPointerCapture(pointer)) view.releasePointerCapture(pointer);
    turning = false;
    pointer = -1;
  }
  function close(apply = false) {
    if (!open) return;
    if (apply) chooseLook(look);
    resetDrag();
    sheet.hidden = true;
    open = false;
    el("veil").hidden = false;
    leave(apply ? look : undefined);
    const back = document.getElementById("open-mirror") ?? document.querySelector<HTMLButtonElement>("#overlay nav button");
    back?.focus({ preventScroll: true });
  }
  el("keep-look").onclick = () => close(true);
  el("drop-look").onclick = () => close();
  view.onpointerdown = (e) => {
    if (e.button !== 0 || turning) return;
    turning = true;
    pointer = e.pointerId;
    prev = e.clientX;
    view.setPointerCapture(pointer);
  };
  view.onpointermove = (e) => {
    if (!turning || pointer !== e.pointerId) return;
    angle += clamp((e.clientX - prev) * 0.011, -0.54, 0.54);
    prev = e.clientX;
    // The scheduled frame paints the latest angle even on high-polling mice.
  };
  view.onlostpointercapture = resetDrag;
  view.onpointerup = resetDrag;
  view.onpointercancel = resetDrag;
  view.ondblclick = () => {
    angle = -0.184;
    paint();
  };
  view.onwheel = (e) => {
    e.preventDefault();
    if (e.timeStamp - lastWheel < 180 || !e.deltaY) return;
    lastWheel = e.timeStamp;
    range(clamp(zoom - Math.sign(e.deltaY), 0, shots.length - 1));
  };
  return {
    get open() {
      return open;
    },
    start(current = currentLook()) {
      room ??= mirrorRoom();
      open = true;
      sheet.hidden = false;
      el("overlay").hidden = true;
      el("veil").hidden = true;
      t = 0;
      angle = -0.184;
      framing = 1;
      shoulder = 0;
      look = current;
      range(1);
      select(look);
      choices[look].focus({ preventScroll: true });
    },
    key(e: KeyboardEvent) {
      if (e.code === "Tab") return;
      if (e.code === "Enter" || e.code === "Space") return;
      e.preventDefault();
      if (e.code === "Escape") close();
      if (e.code === "ArrowLeft" || e.code === "ArrowRight") angle += e.code === "ArrowLeft" ? -0.19 : 0.19;
      if (e.code === "ArrowDown" || e.code === "ArrowUp") return select(look + (e.code === "ArrowUp" ? -1 : 1));
      if (/^Digit[1-4]$/.test(e.code)) return select(Number(e.code.slice(-1)) - 1);
      if (e.code === "KeyZ" && !e.repeat) range(zoom + 1);
      if (open) paint();
    },
    paint,
    rest() {
      // During a wardrobe visit, the paused set can still share Lin's
      // outfit. Keep it warm until the player returns to the title.
      if (!room || open || !active) return;
      active = false;
      releaseRoom(room.scene);
    },
    snapshot: () => ({ open, current: currentLook(), preview: open ? look : null, angle, zoom }),
  };
}
