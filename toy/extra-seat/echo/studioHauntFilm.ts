import * as T from "three";
import { print } from "./studioBuild";
import { lightboxZ, type PhotoRelatives } from "./studioHauntPlay";
import { printGuest } from "./studioHauntPrint";
import { hei } from "./studioSigns";

// One luminous contact sheet, in the same metric coordinate system as the
// raised portraits. Perforations are backlit, frame edges carry film numbers.
function contactSheet() {
  return print(1830, 820, (c, w, h) => {
    const metal = c.createLinearGradient(0, 0, 0.03 * w, h);
    for (const [k, color] of [
      [0, "#614736"],
      [0.015, "#a98660"],
      [0.024, "#372924"],
      [0.3, "#46332d"],
      [0.94, "#302523"],
      [0.972, "#71513c"],
      [1, "#1c1919"],
    ] as const) metal.addColorStop(k, color);
    c.fillStyle = metal;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#1d100b";
    c.fillRect(28, 21, w - 56, h - 49);
    c.strokeStyle = "#855430";
    c.lineWidth = 4;
    c.strokeRect(30, 23, w - 60, h - 53);
    for (const x of [15, 46, w - 15, w - 46]) {
      for (const y of [42, h - 51]) {
        c.fillStyle = "#937553";
        c.beginPath();
        c.arc(x, y, 7, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#160e0b";
        c.fillRect(x - 6, y - 1.6, 12, 3.2);
      }
    }
    c.translate(w / 2, 0);
    c.fillStyle = "#edc796";
    c.shadowBlur = 13;
    c.shadowColor = "#dd6027";
    c.textAlign = "center";
    c.font = `bold 86px ${hei}`;
    c.fillText("影  棚", 0, 145);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      c.fillRect(175, 102, 422, 10);
      c.beginPath();
      c.moveTo(563, 65);
      c.lineTo(635, 107);
      c.lineTo(563, 149);
      c.closePath();
      c.fill();
      c.restore();
    }
    c.shadowBlur = 0;
    c.fillStyle = "#100604";
    c.fillRect(-662, 184, 1324, 566);
    c.strokeStyle = "#8d5432";
    c.lineWidth = 3;
    c.strokeRect(-665, 181, 1330, 572);
    for (const sign of [-1, 1]) {
      for (let i = -14; i <= 14; i++) {
        c.fillStyle = "#fbc487";
        c.beginPath();
        c.roundRect(i * 44 - 11, 456 + sign * 247, 22, 25, 4);
        c.fill();
      }
    }
    c.textAlign = "left";
    for (const j of [-1, 0, 1]) {
      c.save();
      c.translate(j * 421 - 189, 292);
      const glass = c.createRadialGradient(189, 141, 6, 197, 217, 296);
      glass.addColorStop(0, j ? "#e3af75" : "#efe0bd");
      glass.addColorStop(0.58, j ? "#b37647" : "#d6b893");
      glass.addColorStop(1, j ? "#732c1c" : "#905b41");
      c.fillStyle = glass;
      c.fillRect(0, 0, 378, 382);
      c.strokeStyle = "#723c23";
      c.strokeRect(-5, -5, 388, 392);
      c.fillStyle = "#d49756";
      c.font = "24px monospace";
      c.fillText(`020   ${18 + j}A   ▸                  35`, 0, -19);
      c.restore();
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const a = 714 + i * 52;
        c.beginPath();
        c.moveTo(a * s, 364);
        c.lineTo((a + 34) * s, 462);
        c.lineTo(a * s, 560);
        c.strokeStyle = "#e28743";
        c.lineWidth = 10;
        c.stroke();
      }
    }
    c.globalAlpha = 0.11;
    c.fillStyle = "#321611";
    for (let j = 0; j < 233; j++) {
      const x = ((j * 449) % w) - w / 2;
      c.fillRect(x, 26, 0.8, 226 + 514 * Math.abs(Math.sin(j * 2.71)));
    }
  });
}

// The same negative can be exposed from either side. The glass is in the
// world, so the player can still see and move past it throughout the effect.
export function lightbox(scene: T.Scene) {
  const box = new T.Group();
  box.visible = false;
  const face = new T.Mesh(
    new T.PlaneGeometry(3.66, 1.64),
    new T.MeshBasicMaterial({ map: contactSheet() }),
  );
  face.position.set(0, 1.61, lightboxZ);
  const casework = new T.Mesh(
    new T.BoxGeometry(3.67, 1.65, 0.088),
    new T.MeshBasicMaterial({ color: 0x40291d }),
  );
  casework.position.set(0, 1.61, lightboxZ - 0.046);
  const film = new T.Group();
  film.position.z = lightboxZ + 0.028;
  film.scale.z = 0.027;
  box.add(face, casework, film);
  scene.add(box);
  const sitters = [7, -2, 0].map((id) => printGuest(id, false, true));
  sitters.forEach(({ root }) => film.add(root));
  return (time: number, stage: number, play: PhotoRelatives) => {
    box.visible = stage >= 4 && play.eyeZ > lightboxZ && play.eyeZ < 22.87;
    if (!box.visible) return;
    const retake = stage >= 6;
    const turn = stage === 5 && play.negative;
    const [first, second] = play.figures;
    const fade = (f: typeof first) => Math.min(1, f.sinceFlash * 1.91, f.passed ? 1 : f.freeze * 1.73);
    const reveal = retake ? 1 : Math.max(fade(first), fade(second));
    const light = (turn ? 0.85 : 0.58) + 0.12 * reveal + 0.031 * Math.cos(time * 2.61);
    face.material.color.setRGB(light, light * (0.66 + 0.28 * reveal), light * (0.52 + 0.41 * reveal));
    sitters.forEach(({ root, printState, update, height }, k) => {
      const sign = k - 1;
      const relative = k === 0 ? first : second;
      const fall = retake ? 1 : fade(relative);
      root.visible = sign === 0 || fall < 1;
      if (!root.visible) return;
      root.position.set(sign * 0.842, 0.57 - (sign ? 0.839 * fall * fall : 0), 0);
      root.scale.setScalar(1.217 / height);
      root.rotation.y = sign * (-0.416 - 0.57 * fall);
      printState.set(sign ? 0.68 : 2 * reveal, sign ? 0.03 + fall * 0.96 : 0.82 - 0.82 * reveal, 1, 0);
      update({
        time,
        distance: 5.86,
        targetPitch: sign ? -0.072 + 0.332 * fall : 0.316 - 0.375 * reveal,
        targetYaw: sign ? 0.49 * sign : -0.08,
        smile: reveal * 0.82,
      });
    });
  };
}
