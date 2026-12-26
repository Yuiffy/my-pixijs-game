import { throughDoors } from "./insideSight";
import { scene } from "./art";
import { cast } from "./cast";
import { seats } from "./echoes";
import { serveGuest } from "./insideOffer";
import { clamp, dist, ground } from "./plan";
import type { Play } from "./play";

// The two at the front table swivel their heads without moving their bodies.
// Further down the aisle the faces come from the private dining room upstairs.
export function weddingGuests() {
  const variants = [0, 5, 2, 7, 4, 9];
  const models = seats.map((seat, i) => {
    const model = cast(seat.pad === 0 ? "guest" : "relative", variants[i]);
    const { root } = model;
    root.position.set(seat.x, ground(seat.z), seat.z);
    root.rotation.y = seat.angle;
    root.visible = false;
    scene.add(root);
    return model;
  });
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
      const talking = p.story.line?.id === "seatHome" && i === 5;
      const read = serving && seat.pad === 2 && p.side.visit.drawing
        ? clamp(1 - Math.abs(p.side.visit.toast - 0.53) / 0.38) : 0;
      root.rotation.y = seat.angle + twist;
      // In this branch the parents carry soup instead of a toast cup.
      // Shrink only the prop bone. The hand pose still supports the bowl.
      if (seat.pad === 2) models[i].device.scale.setScalar(visit.drawing ? 1 : 0.001);
      update({
        time: p.clock,
        seated: 1,
        toast: salute,
        speak: talking ? 1 : 0.41 * reply,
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
