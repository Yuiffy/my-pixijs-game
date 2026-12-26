import type * as T from "three";
import { PhotoRelatives, type HauntEye, type HauntSound } from "./studioHauntPlay";
import { hauntView } from "./studioHauntView";

export function studioHaunt(scene: T.Scene) {
  const play = new PhotoRelatives();
  const draw = hauntView(scene, play);
  return {
    reset: (stage: number) => play.reset(stage),
    tick(dt: number, eye: HauntEye, stage: number, fire: boolean, sound: HauntSound) {
      play.tick(dt, eye, stage, fire, sound);
    },
    draw,
    snapshot: () => play.snapshot(),
  };
}
