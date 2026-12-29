import { passerBy } from "./castDateStyle";
import { lines } from "./lines";
import { twoPairs } from "./stationBoots";
import { stationWet } from "./stationWet";
import { firstWave, herTrain, replyWave } from "./stationWave";
import { stairRain } from "./stairRain";
import { gateFlowers } from "./gateFlowers";
import { stationPull } from "./stationSteps";
import * as T from "three";
import { bright, vec, glow, half, joinTrim, paint, pi, piece, plane, realtime, scene } from "./art";
import { cast } from "./cast";
import { foldedRedUmbrella } from "./reunionUmbrella";
import { clamp, dist, gates, ground } from "./plan";
import type { Play } from "./play";
import { cameraSpots, noodleDoor, sheets } from "./underOneUmbrella";
import { angleDelta, facing, ramp } from "./walker";

/** There is no invisible collision here. Walk right through a sheet, or
 * keep it between you and a camera until the focus frame disappears. */
function hangingLaundry() {
  const group = new T.Group();
  scene.add(group);
  const cotton = paint(256, 256, (c, w, h) => {
    c.fillStyle = "#b6b3a7";
    c.fillRect(0, 0, w, h);
    for (let n = 0; n < 256; n += 2) {
      c.fillStyle = "#ffffff0d";
      c.fillRect(n, 0, 1, h);
      c.fillStyle = "#2d291311";
      c.fillRect(0, n, w, 1);
    }
    for (const x of [4, 8, 245, 249]) {
      c.fillStyle = "#506576";
      c.fillRect(x, 0, 2, h);
    }
    for (const y of [6, 9, 232, 238, 242]) {
      c.fillStyle = "#456262";
      c.fillRect(0, y, w, y === 232 ? 4 : 1);
    }
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) {
        c.fillStyle = "#39707543";
        c.beginPath();
        c.arc(25 + 40 * i, 23 + 32 * j, 3, 0, 2 * pi);
        c.fill();
      }
  });
  const curtains = sheets.map(({ x, z, width }, i) => {
    const cloth = new T.PlaneGeometry(width, 1.87, 24, 15);
    const pos = cloth.getAttribute("position");
    const rest = pos.clone();
    const mat = new T.MeshBasicMaterial({
      map: cotton,
      side: T.DoubleSide,
      vertexColors: true,
      color: i % 2 ? 0x93bdc1 : 0xe1cfaf,
    });
    const veil = new T.Mesh(cloth, mat);
    group.add(veil);
    veil.rotation.y = half;
    veil.position.set(x, 1.476, z);
    const colours = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
    cloth.setAttribute("color", colours);
    piece(group, bright(0x3c3433), x, 2.41, z, 0.017, 0.02, width + 0.32);
    for (const side of [-1, 1]) {
      piece(group, bright(0x594e45), x, 2.71, z + side * (width / 2 + 0.126), 0.014, 0.61, 0.014);
      piece(
        group,
        bright(side < 0 ? 0x8e3f39 : 0x4f897f),
        x,
        2.4,
        z + side * width * 0.417,
        0.058,
        0.132,
        0.038,
      );
    }
    return (p: Play) => {
      const time = p.clock * 1.84 + i;
      const brush =
        ramp((0.75 - Math.abs(x - p.x)) / 0.75) * ramp((width * 0.5 + 0.39 - Math.abs(z - p.z)) / 0.46);
      for (let j = 0; j < pos.count; j++) {
        const u = rest.getX(j);
          const v = rest.getY(j);
        const free = (0.94 - v) * 0.53;
        const fold = Math.sin(22 * u + Math.cos(time + v) * free) + 0.35 * Math.cos(33 * u);
        const wind = 0.067 * Math.sin(time + v * 1.63 + u * 2.12);
        const push = brush * Math.cos((u - z + p.z) * 1.45);
        pos.setXYZ(j, u, v + free * (wind * 0.21 + 0.46 * push), fold * 0.041 + free * (wind + 0.62 * push));
        const lit = 0.59 + fold * 0.11 + wind + 0.31 * free;
        colours.setXYZ(j, lit, lit, lit);
      }
      pos.needsUpdate = true;
      colours.needsUpdate = true;
    };
  });
  return (p: Play) => {
    group.visible = p.pair && p.z < 24;
    if (group.visible) curtains.forEach((tick) => tick(p));
  };
}

function procession() {
  const group = new T.Group();
  scene.add(group);
  const paper = paint(512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#a51912";
    c.strokeStyle = "#e8a856";
    c.beginPath();
    c.arc(256, 256, 249, 0, 2 * pi);
    c.fill();
    c.lineWidth = 8;
    c.stroke();
    c.lineWidth = 3;
    c.beginPath();
    c.arc(256, 256, 231, 0, 2 * pi);
    c.stroke();
    c.font = "bold 338px SimSun";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#ffcb70";
    c.fillText("囍", 256, 272);
    for (let i = 0; i < 24; i++) {
      const a = (i * pi) / 12;
      c.beginPath();
      c.arc(256 + 215 * Math.sin(a), 256 + 215 * Math.cos(a), 4, 0, 2 * pi);
      c.fill();
    }
  });
  const seal = new T.MeshBasicMaterial({
    map: paper,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const ribbons = [-1, 1].map((side) => {
    const post = new T.Group();
    group.add(post);
    post.position.set(1.76 * side, -0.69, 44.58);
    piece(post, bright(0x89332b), 0, -1.36, 0, 0.19, 2.72, 0.068);
    for (const s of [-1, 1]) piece(post, bright(0xedb466), s * 0.083, -1.36, -0.046, 0.009, 2.7, 0.014);
    const lantern = new T.Group();
    post.add(lantern);
    piece(lantern, bright(0xf04a27), 0, -0.5, -0.39, 0.51, 0.68, 0.51, 1);
    for (const h of [-0.816, -0.187]) piece(lantern, bright(0xae6026), 0, h, -0.39, 0.24, 0.063, 0.24, 2);
    piece(lantern, bright(0x643036), 0, -0.103, -0.39, 0.016, 0.216, 0.016);
    for (let i = 0; i < 5; i++) piece(lantern, bright(i % 2 ? 0xd84817 : 0xfa9e22), 0.019 * i - 0.032, -1.013, -0.39, 0.012, 0.34, 0.012);
    plane(seal, 0, -0.5, -0.655, 0.32, 0.32, pi, 0, 0, lantern);
    const warmth = glow(0, -0.473, -0.47, 0xff5624, 2.74, 2.36, 0.53);
    lantern.add(warmth);
    joinTrim(lantern);
    joinTrim(post);
    return lantern;
  });
  const stamp = gateFlowers();
  group.add(stamp);
  const carpet = paint(320, 640, (c, w, h) => {
    c.fillStyle = "#701f21";
    c.fillRect(0, 0, w, h);
    for (const x of [5, 9, 25, 294, 310, 314]) {
      c.fillStyle = "#af7445";
      c.fillRect(x, 0, 2, h);
    }
    for (const x of [17, 302]) for (let y = 0; y < h; y += 16) {
        c.fillStyle = "#d9935c";
        c.beginPath();
        c.arc(x, y + 8, 4, 0, 2 * pi);
        c.fill();
      }
    for (let k = 0; k < 2000; k++) {
      c.fillStyle = k % 2 ? "#00000016" : "#ffdf9821";
      c.fillRect((k * 93.3) % w, (k * k * 43.28) % h, 1 + 3 * Math.sin(k), 0.8);
    }
  });
  plane(new T.MeshBasicMaterial({ map: carpet }), 0, -3.565, 42.34, 2.18, 4.89, 0, 0, -half, group);
  return (p: Play) => {
    group.visible = p.pair && p.z > 20 && p.z < 55;
    if (!group.visible) return;
    const height = gates[1].progress;
    stamp.position.y = -2.41 + height * 2.5;
    stamp.visible = height < 1;
    ribbons.forEach((v, i) => {
      v.rotation.z = Math.sin(p.clock * 1.54 + i) * 0.085;
    });
  };
}
function postLetter() {
  const woman = cast("date", passerBy);
  const envelope = new T.Group();
  const target = vec(0, 0, 0);
  const slot = vec(0, 0, 0);
  const poke = vec(0, 0, 0);
  const address = bright(0xf7d3a4);
  piece(envelope, bright(0xb43127), 0, 0, 0.064, 0.098, 0.006, 0.167);
  piece(envelope, address, 0, 0.0038, 0.077, 0.039, 0.0014, 0.079);
  piece(envelope, bright(0xb66a43), -0.034, 0.0039, 0.047, 0.004, 0.0014, 0.119);
  piece(envelope, bright(0xb66a43), 0.034, 0.0039, 0.047, 0.004, 0.0014, 0.119);
  for (let i = 0; i < 4; i++) {
    piece(envelope, bright(0x763628), 0, 0.0048, 0.056 + i * 0.015, 0.015, 0.0012, 0.008);
  }
  scene.add(woman.root, envelope);
  return (p: Play) => {
    const { resident } = p.walk.lockers;
    const a = resident.person;
    const d = dist(a, p);
    woman.root.visible = p.together && p.stage <= 1 && p.z > 14 && p.z < 39 && d > 0.38 && d < 17.5;
    envelope.visible = woman.root.visible && !resident.posted;
    if (!woman.root.visible) return;
    woman.root.position.set(a.x, ground(a.z), a.z);
    woman.root.rotation.y = a.yaw;
    const posting = resident.hand;
    const aside = resident.looking;
    const { slot: mailSlot } = resident;
    slot.set(mailSlot.x, ground(mailSlot.z) + mailSlot.y, mailSlot.z);
    const slotYaw = facing(a, mailSlot);
    const turn = angleDelta(slotYaw - a.yaw);
    // The small red letter leaves the fingers only at the slot. Its leading
    // edge and her wrist line up before it slips behind the cabinet face.
    const arm = ramp(resident.posting / 1.18);
    poke.set(-0.11, 1.014 + 0.023 * Math.sin(4.7 * a.stride), 0.279);
    poke.lerp(target.set(-0.105, mailSlot.y, 0.41 + 0.104 * resident.insert), posting);
    woman.update({
      time: p.clock,
      distance: d,
      tilt: -0.043 * aside,
      walk: a.walk,
      stride: a.stride,
      targetYaw: turn * (0.48 * aside + posting) + 0.08 * Math.sin(a.stride * 2.8),
      targetPitch: 0.051 + 0.13 * aside + 0.14 * posting,
      light: 1.03,
      warm: 0.22,
      smile: 0.045,
      cup: { point: poke, weight: resident.posted ? posting : 1 },
    });
    if (envelope.visible) {
      woman.palm.getWorldPosition(envelope.position);
      envelope.position.lerp(target.copy(slot).addScaledVector(poke.set(-1, 0, 0), resident.insert * 0.188 - 0.146), arm);
      envelope.rotation.set(-0.47 * (1 - arm), a.yaw, -0.27 * (1 - arm), "YXZ");
    }
  };
}

export function walkView() {
  const letter = postLetter();
  const feet = twoPairs();
  const wet = stationWet();
  const stair = stairRain();
  const laundry = hangingLaundry();
  const party = procession();
  const girl = cast("date", 0);
  const grip = { point: new T.Vector3(), weight: 0 };
  const folded = foldedRedUmbrella();
  scene.add(girl.root, folded);
  const onlookers = cameraSpots.map((at) => {
    const rig = cast("camera", at.actor);
    scene.add(rig.root);
    const lamp = glow(0.016, 0.052, 0.022, 0xb8fbff, 1.1, 1, 0);
    rig.device.add(lamp);
    const led = piece(rig.device, bright(0xc5fdfa), 0.014, 0.053, 0.012, 0.017, 0.017, 0.005, 1);
    return { rig, lamp, led };
  });
  return (p: Play) => {
    letter(p);
    feet(p);
    wet(p);
    stair(p);
    laundry(p);
    party(p);
    const w = p.walk;
    const l = w.lin;
    const d = dist(l, p);
    girl.root.visible = p.together && d > 0.34 && d < 24;
    folded.visible = girl.root.visible && p.stage < 2 && !p.story.umbrella;
    if (girl.root.visible) {
      const speaking = p.story.line?.id;
      const passing = p.stage === 1 ? w.lockers : undefined;
      const sulk = passing?.frown ?? 0;
      const pardon = passing?.soften ?? 0;
      const glance = passing?.watchHer ?? 0;
      const inviting = speaking === "teaAway" && p.story.line && !passing?.engaged && p.z < 29.2;
      const beat = inviting && p.story.line ? p.clock - p.story.line.start : 0;
      const nod = ramp(beat / 0.46) * (1 - ramp((beat - 1.43) / 0.63));
      const chair = w.seatedGirl;
      const toUs = angleDelta(facing(l, p) - l.yaw);
      const looking = toUs * (1 - nod) + angleDelta(facing(l, noodleDoor) - l.yaw) * nod;
      const toHer = angleDelta(facing(l, w.lockers.resident.person) - l.yaw);
      // She is a step lower on the slope. Check the damp shoulder first,
      // then look back up. If she saved the shot, glance back at the crowd.
      const steps = gates[1].open && !w.framing && d < 3.8
        ? ramp((p.z - 43.4) / 1.73) * ramp((52.8 - p.z) / 2.38) : 0;
      const comment = speaking === "safeNow" && p.story.line ? p.clock - p.story.line.start : -1;
      const check = steps * ramp((comment + 0.12) / 0.46) * ramp((2.04 - comment) / 0.87);
      const mine = w.crossing === "player" || w.story.heldForLin || comment >= 0;
      const lookBack = steps * (mine ? 1 : w.crossing === "lin" ? 0.81 : 0.46);
      const beside = lookBack * clamp(toUs, -1.43, 1.43);
      const face = (looking * (1 - glance) + toHer * glance) * (1 - chair);
      const groundGap = steps * (ground(l.z) - ground(p.z));
      const answer = p.stage === 3 ? replyWave(w.waveTime, w.farewell) : undefined;
      const wave = p.stage === 3 ? Math.max(firstWave(w.waveTime), answer?.lift ?? 0) : 0;
      const leaving = p.stage === 3 && w.leavingPlatform;
      const running = leaving ? 0 : clamp((d - 1.92) / 2.1);
      girl.root.position.set(l.x, ground(l.z), l.z);
      const friendly = chair * w.tea.delighted;
      const smile = ramp((w.tea.together - 1.62) * 3.04) * (1 - ramp((w.tea.together - 2.32) * 2.22)) * friendly;
      const bashful = p.stage === 0 ? ramp((4.14 - w.shy) * 1.9) * ramp(w.shy * 0.86) * (1 - l.walk) : 0;
      girl.root.position.lerp(vec(w.opposite.x, ground(l.z), w.opposite.z), chair);
      girl.root.rotation.y =
        l.yaw + Math.atan2(Math.sin(w.seatSide * half - l.yaw), Math.cos(w.seatSide * half - l.yaw)) * chair;
      const hand = ramp(w.grip);
      const lookout = hand * ramp((w.opening - 0.11) / 0.39) * ramp((1.57 - w.opening) / 0.53);
      if (hand) {
        const handleX = clamp(l.x - 0.23, stationPull.x - 0.106, stationPull.x + 0.106);
        const lift = Math.min(0.115, gates[1].progress * 2.5);
        grip.point.set(handleX, ground(l.z) + stationPull.height + lift, stationPull.z);
        girl.root.worldToLocal(grip.point);
        grip.weight = hand;
      }
      // Ease her turn from the handle to the staircase without snapping
      // the shoulders when the walking cycle begins.
      const clearing = p.stage === 1 && gates[1].open && !chair && p.z >= 40.1;
      const strideWeight = clearing ? ramp((l.walk - 0.1) / 0.8) : Number(l.walk > 0.55);
      const gaze = leaving
        ? clamp(toUs, -1.08, 1.08) * ramp(1 - l.walk * 1.65) * ramp((dist(l, herTrain) - 0.22) / 0.85)
        : face * (1 - strideWeight) + beside * strideWeight;
      girl.update({
        time: p.clock,
        cup: hand ? grip : undefined,
        distance: d,
        seated: chair,
        posing: w.closeup,
        shoes: w.closeup,
        eyelids: smile > 0.02 ? smile : undefined,
        tilt: 0.085 * friendly + 0.1 * bashful - 0.112 * sulk + 0.095 * pardon + check * 0.135,
        annoyed: sulk,
        smile: clamp(lookBack * (mine ? 0.38 - check * 0.36 : -0.34) + 0.72 * bashful - 1.21 * sulk + 0.66 * pardon + 0.37 * friendly + 0.22 + 0.48 * wave + 0.59 * chair + w.closeup - 1.27 * w.focus - 1.77 * w.tea.threat * chair, -1, 1),
        thanks: chair * w.tea.reply,
        knock: w.tea.tap,
        walk: l.walk,
        stride: l.stride,
        attack: running,
        reach: Math.max(wave, clearing || w.finale ? 0 : w.shield * 0.42),
        waveReply: answer,
        offer: folded.visible ? 0.63 : 0,
        carrying: folded.visible ? 1 : 0,
        speak: speaking && lines[speaking].speaker === "林雨" ? 1 : 0,
        targetYaw: chair > 0.5 ? 0.43 * w.tea.threat - 0.19 * w.tea.reply : w.finale ? -1.32 * lookout : w.framing || w.sharingPrint ? 0 : gaze * (1 - hand),
        targetPitch: chair > 0.5 ? 0.10 + 0.126 * smile + 0.33 * w.tea.reply + 0.28 * w.tea.threat : w.finale ? (0.43 - 0.49 * lookout) * hand : w.framing || w.sharingPrint ? 0.8 : Math.atan2(1.54 + groundGap - p.eye, d) + 0.09 + check * 0.249 + 0.06 * bashful - sulk * 0.117 + pardon * 0.046,
        light: 1.14 + w.flash - 0.56 * w.tea.threat * chair,
        warm: w.filming ? -0.2 : 0.43,
      });
      if (folded.visible) {
        girl.palm.getWorldPosition(folded.position);
        folded.rotation.set(0.15 + 0.08 * Math.cos(l.stride * 4), l.yaw, pi - 0.18, "YXZ");
      }
    }
    onlookers.forEach(({ rig, lamp, led }, index) => {
      const c = w.cameras[index];
      const range = dist(c, p);
      rig.root.visible =
        p.pair && range < 21 && p.stage < 3 && range > 0.4 && Math.abs(ground(c.z) - ground(p.z)) < 3.45;
      if (!rig.root.visible) return;
      rig.root.position.set(c.x, ground(c.z), c.z);
      rig.root.rotation.y = c.yaw;
      const pan = ramp(c.pan);
      const toPlayer = c.bait ? 0 : angleDelta(facing(c, p) - c.yaw);
      const toLin = pan ? clamp(angleDelta(facing(c, l) - c.yaw), -0.55, 0.55) : 0;
      rig.update({
        time: p.clock,
        distance: range,
        walk: c.pace,
        stride: c.stride,
        toast: c.raise,
        light: 0.71 + c.light * 1.3 + c.raise * 0.24,
        warm: 0.45 - c.raise,
        speak: index === 0 && p.story.line?.id === "closer" ? 1 : 0,
        targetPitch: 0.35 * (1 - c.raise),
        targetYaw: toPlayer * (1 - pan) + toLin * pan,
        posing: pan,
        tilt: (index % 2 ? 1 : -1) * 0.065 * pan,
      });
      const beam = c.raise * (0.36 + 0.22 * Math.sin(7 * p.clock)) + c.light;
      lamp.material.opacity = clamp(beam + 0.33 * w.focus * c.raise);
      lamp.scale.setScalar((0.35 + c.raise * 0.68 + 5.3 * c.light) * clamp(range / 2, 0.3, 1.6));
      led.visible = c.raise > 0.25;
      lamp.material.color.setHex(w.focus > 0.5 && c.watching ? 0xff6031 : 0xb4f6ff);
    });
    if (p.together && p.stage < 2) {
      const camera = w.cameras[w.lead];
      if (camera) realtime[5].set(camera.x, ground(camera.z) + 1.5, camera.z, 3 + 6 * w.focus);
      if (w.press > 0.01) {
        realtime[0].set(-1.64, -1.92, 44.16, 5 * w.press);
        realtime[1].set(1.64, -1.92, 44.16, 5 * w.press);
      }
      if (w.flash > 0.01) realtime[5].set(p.x, p.y, p.z, w.flash * 18);
    }
  };
}
