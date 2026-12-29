import * as T from "three";
import { half, pi, plane } from "./art";
import { ticketHands } from "./dateTicketsHand";
import { invitationCover } from "./trainKeepsake";
import { releaseRoom } from "./firstFrame";
import { ease, palette } from "./pressureSetKit";
import { clip, labDoor, tray, type FilmLab } from "./filmLab";
import { drying, labTexture, negative, wash } from "./filmPaper";
import { interior } from "./filmInterior";
import type { LightEdge } from "./lightEdge";
import type { Play } from "./play";

declare const scans: Record<string, string>;

// With a cold chapter start the city may still be streaming when the
// door opens. The card from the train has been printed a second time.
function inThePost(camera: T.PerspectiveCamera) {
  const hall = plane(new T.MeshBasicMaterial({
    map: labTexture(scans["chapters/banquet.jpg"]), color: 0x996c61,
  }), 0, 0, -0.75, 1.86, 1.046, 0, 0, 0, camera);
  const invite = new T.Group();
  camera.add(invite);
  const stock = new T.Mesh(new T.BoxGeometry(0.182, 0.242, 0.003), new T.MeshBasicMaterial({ color: 0x7f1817 }));
  invite.add(stock);
  plane(invitationCover(false, true), 0, 0, 0.0016, 0.18, 0.24, 0, 0, 0, invite);
  const { palm } = ticketHands()(1);
  palm.position.set(0.078, -0.101, 0.002);
  invite.add(palm);
  return (time: number, progress: number) => {
    const lift = ease(time / 0.32) * (1 - ease((progress - 0.945) / 0.055));
    const down = 1 - lift;
    const breath = Math.sin(2.99 * time);
    hall.scale.setScalar(Math.max(1, camera.aspect * 0.564));
    invite.position.set(0.08 * down, -0.013 - 0.277 * down + 0.005 * breath, -0.289 - 0.039 * down);
    invite.scale.setScalar(Math.min(1, 1.49 * camera.aspect));
    invite.rotation.set(-0.117 - 0.57 * down, -0.204 + 0.064 * Math.sin(1.72 * time), 0.034 * breath - 0.157 * down, "YXZ");
    return 1 - Math.min(1, lift * 1.39);
  };
}

export function filmRoom(p: Play, lab: FilmLab) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(67, 1, 0.025, 14);
  const root = new T.Group();
  scene.add(root, camera);
  scene.background = new T.Color(0x26110c);
  const tone = palette(root);
  const family = labTexture((document.getElementById("wedding") as HTMLImageElement).src);
  const photo = negative(p);
  const river = !p.walk.story.photo;
  const dress = interior(tone, family);
  const rock = wash(tone, photo, family, river);
  const line = drying(tone, camera, photo, river);
  const up = new T.Quaternion();
  const bend = new T.Vector3(tray.x, 1.821, tray.z - 0.393);
  const step = new T.Vector3(labDoor.x, 1.563, labDoor.z + 0.226);
  function paint(g: Play, edges: LightEdge) {
    lab.visiblePrint = !!photo.image && !!family.image;
    const f = ease(lab.zoom);
    const leave = ease(lab.leaving / 0.938);
    const bob = Math.sin(g.stride * 5.54) * g.walking;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.position.set(g.x, g.eye + 0.022 * bob, g.z);
    camera.rotation.set(g.pitch, pi + g.yaw, 0.002 * bob, "YXZ");
    if (f || leave) {
      up.copy(camera.quaternion);
      if (f) {
        camera.position.lerp(bend, f);
        camera.lookAt(tray.x, 1.085, tray.z - 0.111);
      } else {
        camera.position.lerp(step, leave);
        camera.lookAt(labDoor.x, 1.521, labDoor.z + 2.03);
      }
      camera.quaternion.slerp(up, 1 - (f || leave));
    }
    const closeFov = Math.max(44, (360 * Math.atan(0.605 / camera.aspect)) / pi);
    camera.fov = T.MathUtils.lerp(67 - 9 * g.focus, closeFov, f);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    dress(lab);
    rock(lab);
    line(lab, g);
    if (!lab.active && g.mode === "play" && edges.begin(camera, g, scene)) {
      const near = lab.near(g);
      if (lab.wet) edges.face("显影盘", near === "tray", tray.x, 1.069, tray.z, 0.691, 0.493, pi, -half);
      if (lab.sheet === "held") edges.face("木夹", near === "clip", clip.x, 1.662, clip.z - 0.04, 0.423, 0.194, pi);
      edges.face("下楼", near === "door", labDoor.x - 0.469, 0.943, labDoor.z - 0.209, 0.284, 0.146, pi);
      edges.finish();
    }
  }
  let mail: ReturnType<typeof inThePost> | undefined;
  function cross(time: number, progress: number) {
    if (!mail) {
      root.visible = false;
      for (const hand of camera.children) hand.visible = false;
      mail = inThePost(camera);
    }
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.fov = 67;
    camera.updateProjectionMatrix();
    return mail(time, progress);
  }
  function free() {
    // LightEdge retargets one shared mesh across rooms. Leave it intact.
    scene.remove(root, camera);
    root.add(camera);
    releaseRoom(root);
    const all = new Set<T.Material>();
    root.traverse(obj => {
      if (obj instanceof T.Mesh || obj instanceof T.Sprite) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => all.add(m));
        else all.add(obj.material);
      }
    });
    all.forEach(mat => mat.dispose());
  }
  return { scene, camera, lab, paint, free, cross };
}
