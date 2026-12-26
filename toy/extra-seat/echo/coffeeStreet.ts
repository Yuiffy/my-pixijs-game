import * as T from "three";
import { StudioBuild } from "./studioBuild";
import { coffeeArcade } from "./coffeeArcade";
import { streetLight } from "./coffeeStreetLight";
import { foliageAndWind } from "./coffeeStreetLeaves";
import { lane, trolley } from "./coffeeStreetLane";

export function coffeeStreet(scene: T.Scene) {
  const build = new StudioBuild(scene);
  const { pane, wheels } = streetLight(build);
  const cold = new T.Color(0xbbcfd4);
  const sun = new T.Color(0xffdfaf);
  const sky = new T.Color();
  scene.background = sky;
  lane(build);
  const drift = foliageAndWind(build);
  const door = coffeeArcade(build, pane);
  const bus = trolley(build);
  return (time: number, warmth: number, openness: number, seat: number, scare: number) => {
    const shock = scare > 0 ? Math.exp(-2.4 * scare) : 0;
    sky.lerpColors(cold, sun, warmth);
    drift(time, warmth);
    build.mood.set(time, warmth, shock, seat);
    door.position.x = -1.687 * openness;
    // The coach leaves the street behind the distant corner. Its shadow and
    // reflected position follow the same clock even when the game is paused.
    wheels.x = 42 - (time % 30) * 5.53;
    bus.visible = Math.abs(wheels.x) < 38;
    bus.position.set(wheels.x, 0, wheels.y);
  };
}
