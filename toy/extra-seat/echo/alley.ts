import * as T from "three";
import { fuse, scene } from "./art";
import { tailor } from "./alleyTailor";
import { laundryVisible, tailorVisible } from "./alleyVisibility";
import { coinLaundry } from "./alleyLaundry";

// Only the first floor can see through the shop's two doorways. Group the
// side rooms independently from the large outdoor street batches.
export function section(name: string, first: number) {
  fuse(false);
  const group = new T.Group();
  group.name = name;
  group.add(...scene.children.slice(first));
  scene.add(group);
  return group;
}
export function alley() {
  const begin = scene.children.length;
  const sew = tailor();
  const room = section("青禾缝补店", begin);
  const point = scene.children.length;
  const drum = coinLaundry();
  const laundry = section("二楼自助洗衣", point);
  return (t: number, z: number, stitch: number, wash: number, x?: number) => {
    laundry.visible = laundryVisible(z, x);
    if (laundry.visible) drum(t, wash);
    room.visible = tailorVisible(z, x);
    if (room.visible) sew(t, stitch);
  };
}
