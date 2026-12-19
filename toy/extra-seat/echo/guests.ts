import { throughDoors } from "./insideSight";
import { scene } from "./art";
import { cast } from "./cast";
import { seats } from "./echoes";
import { dist, ground } from "./plan";
import type { Play } from "./play";

// Keep their knees pointed at the bowls. Only the heads follow a coin thrown
// behind the table, all the way around if its sound is coming from the aisle.
export function weddingGuests() {
  const variants = [0, 5, 2, 7, 4, 9];
  const models = seats.map((seat, i) => {
    const model = cast("guest", variants[i]);
    const { root } = model;
    root.position.set(seat.x, ground(seat.z), seat.z);
    root.rotation.y = seat.angle;
    root.visible = false;
    scene.add(root);
    return model;
  });
  return (p: Play) => {
    models.forEach(({ root, update }, i) => {
      const guest = p.echoes.guests[i];
      const { x, z } = seats[i];
      root.visible =
        guest.here &&
        throughDoors(p, x - 0.711, x + 0.711, z - 0.711, z + 0.711);
      if (!root.visible) return;
      update({
        time: p.clock,
        seated: 1,
        targetYaw: guest.turn,
        targetPitch: -0.052 + 0.029 * Math.cos(0.71 * p.clock + i),
        distance: dist(seats[i], p),
        light: 0.61 + 0.084 * Math.cos(1.27 * i),
        warm: 0.47,
        alarm: 0.124,
      });
    });
  };
}
