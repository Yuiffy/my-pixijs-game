import type { Camera } from "three";
import { fuseCards } from "./laneCards";
import { LaneSectors } from "./laneSectors";
import { scooter } from "./laneScooter";
import { streetSigns } from "./laneBillboard";
import { LaneBatch } from "./laneBatch";
import { curb } from "./lanePlan";
import { exterior } from "./laneExterior";
import { laundry } from "./laneLaundry";
import type { Play } from "./play";
import { streetWeather } from "./laneWeather";
import { neighborhood } from "./laneNotices";
import { cornerShops } from "./laneShops";
import { floor, light, line, pool, rnd } from "./art";

const black = 0x1a2526;
export function* street(camera?: Camera) {
  const sectors = new LaneSectors(camera);
  neighborhood(sectors);
  yield 0.221;
  const details = new LaneBatch(curb, "南边二巷 · 灯图与电瓶车");
  const signs = sectors.collect("灯路牌", [-1.46, 1.46, -3.6, 0.35, 34.28, 39.72], () => streetSigns(details),);
  const wash = sectors.collect("洗衣角与后巷", [15.33, 26.4, -3.76, 2.4, 28.58, 45.4], laundry);
  yield 0.254;
  const shops = sectors.collect(
    "棉川与云岸",
    [-13.25, 13.25, -3.76, 0.57, 32.114, 41.886],
    cornerShops,
  );
  yield 0.31;
  const frontage = sectors.collect("老街住户", [-16.5, 26.49, -3.71, 10.6, 28.61, 45.45], exterior);
  yield 0.371;
  floor(0, 37, 32, 16, 0x939a97, 1, false);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const x = s * (4 + j * 1.73);
      line(
        [
          [x, 2.19, 29],
          [x + 0.4, 1.22 - rnd() * 0.67, 31.3],
          [x + 0.58, 2.66, 34],
        ],
        0.028,
        black,
      );
      line(
        [
          [x, 3.47, 40.78],
          [x - 0.32, 1.6 + rnd(), 43],
          [x - 0.7, 2.93, 45],
        ],
        0.019,
        black,
      );
    }
    for (const z of [31.3, 42.7]) scooter(details, s * 5, z + (z > 37 ? 1 : -1) * 1.12);
    details.rod(s * 12.03, 6.265, 34, s * 15.997, 6.265, 34, 0.05, black);
    details.rod(s * 12.032, 7.07, 40.774, s * 15.996, 7.07, 40.774, 0.049, black);
    details.rod(s * 13.89, 6.255, 34, s * 13.89, 7.061, 40.777, 0.027, black);
    for (const k of [-1, 1]) {
      const z = 37 + k * 0.56;
      details.rod(s * 13.88, 3.26, z, s * 15.966, 3.257, z, 0.034, black);
      details.rod(s * 14.155, 3.265, z, s * 15.951, 4.117, z, 0.021, black);
    }
    light(s * 13.88, -0.38, 37, 0xf09755, 2.56, true);
    pool(s * 1.78, -0.9, 37, 0xff4529, 4.55);
    pool(s * 2, -1.36, 32, 0x6ac0cb, 4.76);
  }
  fuseCards(details.root);
  details.bake();
  sectors.include(details.root, -16.57, 16.57, -3.73, 4.215, 29.3, 44.7);
  yield 0.404;
  const weather = sectors.collect("二巷雨夜", [-16.7, 26.8, -3.81, 25.1, 28.91, 45.23], streetWeather);
  sectors.seal();
  return (t: number, p?: Play) => {
    wash(t, p);
    frontage(t, p);
    shops(t, p);
    weather(t, p);
    // From the hall most of the shop fittings sit behind the stairwell
    // and depot walls. Restore the full view before crossing the jamb.
    sectors.refresh(!!camera && camera.position.z < 28.5);
    if (!camera) details.root.visible = !p || (p.z > 6 && p.z < 66);
    signs(t, details.root.visible, p?.pair);
  };
}
