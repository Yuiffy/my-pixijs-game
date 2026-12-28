import * as T from "three";
import { bright, paint, piece, plane } from "./art";
import { furnishing } from "./reunionFurniture";
import { ramp } from "./walker";
import { inLobby } from "./plan";
import type { Play } from "./play";

declare const scans: Record<string, string>;
let picture:T.Texture | undefined;
let pictureShared = false;
function print() {
  if (!picture) {
    picture = new T.TextureLoader().load(scans["stair-light.webp"]);
    picture.colorSpace = T.SRGBColorSpace;
    picture.anisotropy = 4;
  } else pictureShared = true;
  return picture;
}

// This is a physical print. In the daylight scene it is in a new frame;
// the snapshot inside is still the one that came out of the old mailbox.
export function inFrame() {
  const frame = new T.Group();
  const k = furnishing(1.5);
  k.cuboid(0, 0, -0.032, 0.511, 0.389, 0.041, 0x603d2d, 0.0075);
  k.cuboid(0, 0, -0.011, 0.47, 0.35, 0.009, 0xd09c56, 0.004);
  k.cuboid(0, 0, -0.006, 0.458, 0.338, 0.01, 0xfff9da);
  frame.add(new T.Mesh(k.finish(), new T.MeshBasicMaterial({ vertexColors: true })));
  plane(new T.MeshBasicMaterial({ map: print() }), 0, 0, 0.002, 0.407, 0.2713, 0, 0, 0, frame);
  return frame;
}

function pinch() {
  const skin = 0xedae93;
  const shade = 0xbb765b;
  const k = furnishing(1.6);
  const { shape } = k;
  // Fingers behind the paper, thumb against the lower right corner.
  for (let i = 0; i < 4; i++) {
    const y = -0.026 - i * 0.018;
    shape(0.094, y, -0.011, 0.079 - i * 0.004, 0.018, 0.019, i % 2 ? shade : skin, 0.11, 0.02, -0.18 + 0.13 * i, 14);
  }
  shape(0.126, -0.064, -0.019, 0.06, 0.088, 0.048, 0xd59577, 0.1, -0.3, 0.4, 18);
  shape(0.113, -0.068, 0.006, 0.055, 0.054, 0.038, 0xd38969, 0, -0.15, 0.34, 17);
  shape(0.099, -0.053, 0.014, 0.051, 0.027, 0.025, skin, 0.02, 0.1, -0.66, 18);
  shape(0.082, -0.041, 0.012, 0.031, 0.024, 0.022, skin, 0.07, 0.1, -0.42, 20);
  shape(0.082, -0.04, 0.022, 0.016, 0.013, 0.003, 0xffceba, 0.08, 0.18, -0.47, 15);
  k.filament([[0.087, -0.053, 0.024], [0.091, -0.048, 0.026], [0.094, -0.043, 0.025]], 0.00044, 0xb7674f);
  shape(0.149, -0.099, 0.012, 0.069, 0.12, 0.061, 0xd69b81, 0.02, -0.59, 0.46, 15);
  // Slice the cuff along the axis of the forearm.
  for (let j = 0; j < 9; j++) {
    const mat = [0x545855, 0x333c39, 0x3b4947];
    const cuff = new T.CylinderGeometry(0.044 + j * 0.0009, 0.045 + j * 0.0009, j === 8 ? 0.21 : 0.0062, 18);
    const d = j === 8 ? 0.15 : 0.00575 * j;
    k.add(cuff.rotateX(-0.73).rotateZ(0.68).translate(0.151 + 0.465 * d, -0.108 - 0.579 * d, 0.017 + 0.667 * d), j === 0 ? mat[0] : mat[1 + (j % 2)]);
  }
  return new T.Mesh(k.finish(), new T.MeshBasicMaterial({ vertexColors: true }));
}

export function holdPrint(camera:T.Camera) {
  const root = new T.Group();
  const backing = paint(1024, 747, (c, w, h) => {
    c.fillStyle = "#e6dfc7"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#414345";
    c.font = 'italic 37px KaiTi,STKaiti,serif';
    c.fillText("小宁七岁　搬家头一天", 51, h - 19);
    c.font = 'italic 32px Georgia';
    c.fillStyle = "#ab4632";
    c.fillText("02. 09.", w - 154, h - 21);
    for (let i = 0; i < 1700; i++) {
      c.fillStyle = i % 2 ? "#fff5" : "#592e1214";
      c.fillRect(512 + 513 * Math.sin(i * 38.526), 375 + 382 * Math.cos(i * 11.6291), 2, 2);
    }
  });
  const snapshot = print();
  const paper = new T.MeshBasicMaterial({ map: backing });
  const face = new T.MeshBasicMaterial({ map: snapshot });
  plane(paper, 0, 0, 0, 0.21, 0.153, 0, 0, 0, root);
  plane(face, 0, 0.0048, 0.00054, 0.2, 0.13333, 0, 0, 0, root);
  piece(root, bright(0x95866b), 0, 0, -0.00045, 0.21, 0.153, 0.00068);
  root.add(pinch());
  camera.add(root);
  root.visible = false;
  let warm = false;
  backing.addEventListener("dispose", () => { warm = false; });
  return (p:Play) => {
    const a = p.story.landing;
    root.visible = p.story.city && a.photo > 0.001;
    if (!root.visible) {
      // The camera outlives the hall. Reopening at the mailbox is free,
      // and a later visit can re-upload the same image once it has loaded.
      if (warm && p.mode !== "menu" && (!p.story.city || !inLobby(p.x, p.z))) {
        backing.dispose();
        if (!pictureShared) snapshot.dispose();
      }
      return;
    }
    warm = true;
    const lift = ramp(a.photo);
    const sway = 0.002 * Math.sin(p.clock * 2.34);
    const l = a.brightness * 0.23 + 0.758;
    root.position.set(0.148 * (1 - lift) - 0.014 + sway, -0.341 + 0.341 * lift + sway, -0.33 + 0.069 * lift);
    root.rotation.set(-0.323 * (1 - lift) - 0.033, 0.063 + 0.094 * (1 - lift), 0.046 + 0.01 * Math.sin(p.clock * 1.6) - 0.41 * (1 - lift));
    face.color.setRGB(l, l * 0.959, l * 0.932);
    paper.color.setRGB(0.89 * l, 0.86 * l, 0.79 * l);
  };
}
