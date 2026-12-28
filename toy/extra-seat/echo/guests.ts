import { throughDoors } from "./insideSight";
import { scene } from "./art";
import { cast } from "./cast";
import { drawingAtDinner, guestsAtDinner } from "./weddingKin";
import { jawLevel } from "./pressureBook";
import { seats } from "./echoes";
import { serveGuest } from "./insideOffer";
import { clamp, dist, ground } from "./plan";
import type { Play } from "./play";

// The two at the front table swivel their heads without moving their bodies.
// Further down the aisle the faces come from the private dining room upstairs.
export function* weddingGuests() {
  const models: ReturnType<typeof cast>[] = [];
  for (const [i, seat] of seats.entries()) {
    const model = cast(seat.pad === 0 ? "guest" : "relative", guestsAtDinner[i].variant);
    const { root } = model;
    root.position.set(seat.x, ground(seat.z), seat.z);
    root.rotation.y = seat.angle;
    root.visible = false;
    scene.add(root);
    models.push(model);
    if (i % 2 === 1) yield 0.55 + 0.16 * ((i + 1) / seats.length);
  }
  const serve = serveGuest(models);
  return (p: Play) => {
    models.forEach(({ root, update }, i) => {
      const guest = p.echoes.guests[i];
      const seat = seats[i];
      const { x, z } = seat;
      root.visible =
        guest.here &&
        throughDoors(p, x - 0.711, x + 0.711, z - 0.711, z + 0.711);
      if (!root.visible) return;
      const { visit } = p.side;
      const serving = visit.helper === i;
      const reply = visit.answer?.seat === i ? clamp(1 - Math.abs(p.clock - visit.answer.time - 1.484) / 1.197) : 0;
      const company = !serving && visit.helper >= 0 ? clamp(1 - Math.abs(visit.toast - 0.56) / 0.391) : 0;
      const salute = Math.max(guest.toast, reply * 0.87, company * 0.64);
      const angle = serving && visit.toast > 0 ? Math.atan2(p.x - x, p.z - z) - seat.angle : guest.turn;
      const turn = Math.atan2(Math.sin(angle), Math.cos(angle));
      const twist = seat.pad ? (clamp(0.5 + turn * 0.212) - 0.5) * 1.67 : 0;
      const light = guest.warmth * (serving ? 0.43 : 0.226) + salute * 0.15;
      const { line } = p.story;
      const speaking = serving && line && line.id === visit.response ? line : null;
      const elapsed = speaking ? p.clock - speaking.start : 0;
      const drawing = drawingAtDinner(visit);
      const read = serving && seat.pad === 2 && drawing
        ? clamp(1 - Math.abs(p.side.visit.toast - 0.53) / 0.38) : 0;
      root.rotation.y = seat.angle + twist;
      // The parent nearest the aisle takes the picture with the hand facing us.
      // The other prop stays put until we actually hand over the picture.
      if (seat.pad === 2) models[i].device.scale.setScalar(drawing && !(serving && x > 0) ? 1 : 0.001);
      update({
        time: p.clock,
        seated: 1,
        toast: salute,
        // Keep breath and gestures smooth even on fast syllables.
        speak: speaking ? clamp(elapsed * 3) * 0.74 : 0.41 * reply,
        jawOpen: speaking ? jawLevel(speaking.id, elapsed) : undefined,
        targetYaw: turn - twist,
        targetPitch: -0.084 + read * 0.661 + 0.029 * Math.cos(0.71 * p.clock + i) -
          salute * 0.09 + (serving ? 0.104 * Math.sin(visit.toast * 11) : 0) +
          0.18 * Math.sin(visit.toast * 13 + i * 0.53) * company + 0.135 * reply,
        distance: dist(seat, p),
        light: 0.61 + 0.084 * Math.cos(1.27 * i) + light,
        warm: 0.47 + 0.17 * guest.warmth,
        alarm: 0.124 * (1 - guest.warmth),
      });
    });
    serve(p);
  };
}
