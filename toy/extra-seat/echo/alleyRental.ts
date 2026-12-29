import * as T from "three";
// eslint-disable-next-line import/extensions
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buildRental } from "../rental";
import { fuse, scene } from "./art";
import { rentalSurface } from "./streamedPicture";
import { ownResources } from "./firstFrame";
import { dressBed } from "./alleyBed";
import { dryShirt, oppositeWindow } from "./alleyWindow";
import { inside203 } from "./alleyVisibility";
import { oldApartment } from "./alleyApartment";

// Static parts of the older apartment share a small set of materials. Preserve
// the live lights, swaying shirts, window figure and luggage as independent
// objects so the original room's changing states still work.
export function olderRoom(requestShadow: () => void) {
  const root = new T.Group();
  const room = buildRental(true, (file, u, v) => {
    const texture = rentalSurface(file, u, v);
    // The wear and colour maps live in custom shader uniforms.
    ownResources(root, texture);
    return texture;
  });
  root.name = "203 · 棠下";
  const items = new T.Group();
  const sets = new Map<string, T.Mesh<T.BufferGeometry, T.Material>[]>();
  root.add(items);
  let moon: T.PointLight | undefined;
  function releaseShadow() {
    if (!moon || !moon.castShadow) return;
    moon.castShadow = false;
    moon.shadow.dispose();
    moon.shadow.map = null;
    moon.shadow.mapPass = null;
  }
  for (const child of room.scene.children.slice()) {
    if (child instanceof T.Mesh) {
      // The shared room supplies an outline in the opposite window. This
      // chapter has a detailed version which uses exactly the same cue.
      if (
        !child.visible &&
        child.position.z < -5.9 &&
        child.geometry instanceof T.SphereGeometry
      ) {
        continue;
      }
      dryShirt(child);
      dressBed(child);
    }
    if (child instanceof T.Light) {
      if (child instanceof T.PointLight && child.castShadow) {
        // A direct train visit never sees the 203 interior. Leave the
        // actual light on without allocating its six-face shadow atlas.
        moon = child;
        moon.castShadow = false;
        moon.shadow.autoUpdate = false;
        ownResources(moon, { dispose: releaseShadow });
      }
      root.add(child);
    } else if (
      child instanceof T.Mesh &&
      child.visible &&
      !Array.isArray(child.material) &&
      !child.material.transparent &&
      child.geometry.index &&
      !(child.geometry instanceof T.PlaneGeometry)
    ) {
      const key = `${child.material.uuid}_${child.castShadow}_${
        child.receiveShadow
      }`;
      const set = sets.get(key) || [];
      set.push(child);
      sets.set(key, set);
    } else {
      items.add(child);
    }
  }
  sets.forEach((objects) => {
    if (objects.length === 1) {
      items.add(objects[0]);
      return;
    }
    const copies = objects.map((source) => {
      source.updateMatrix();
      return source.geometry.clone().applyMatrix4(source.matrix);
    });
    const merged = new T.Mesh(
      mergeGeometries(copies, false),
      objects[0].material,
    );
    merged.castShadow = objects[0].castShadow;
    merged.receiveShadow = objects[0].receiveShadow;
    for (const source of objects) room.scene.remove(source);
    for (const g of copies) g.dispose();
    items.add(merged);
  });
  const start = scene.children.length;
  const echo = oldApartment();
  const across = oppositeWindow();
  fuse(false);
  items.add(...scene.children.slice(start));
  scene.add(root);
  return (time: number, z: number, haunted: boolean, x?: number) => {
    items.visible = inside203(z, x);
    if (items.visible) {
      if (moon && !moon.castShadow) {
        moon.castShadow = true;
        moon.shadow.needsUpdate = true;
        requestShadow();
      }
      room.tick(time, haunted ? 3 : 1);
      echo(haunted);
      across(time, haunted);
    } else if (z > 45.3) {
      // Beyond the alley, with a margin past the 41.8 m sightline.
      // Crossing a threshold or turning at a doorway keeps the atlas.
      releaseShadow();
    }
  };
}
