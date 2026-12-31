import * as T from 'three';
import { Batch, V, Color, tint, group, place, rgb } from './paint';
import { objectShape } from './craft';
import { birdPage, showMap, walkerPage } from './foldout';
import { Hiker, palette, Body, walkerHat, inktips, feathers } from './walk';
import { dayAt, inRange, onIce } from './range';
import { ground, smooth, clamp } from './island';
import { skimming } from './skim';
import { birdBody, birdFace, birdFeet, birdScarf, eyes, feather } from './bird';

const { sin, PI, abs } = Math;
const cream = 0xfff6df;
const ink = 0x253143;
// The compact model is shared by a whole flock. Track the fold per bird,
// independent of render rate and without adding anything to the wire format.
const spread = new WeakMap<Body, { at: number; amount: number }>();
function glidePose(b: Body, time: number) {
  let pose = spread.get(b);
  if (!pose) {
    pose = { at: time, amount: b.fly ? 1 : 0 };
    spread.set(b, pose);
  }
  const dt = time - pose.at;
  const target = b.fly ? 1 : 0;
  pose.amount = dt > 0.5 || dt < 0 ? target : target + (pose.amount - target) * Math.exp(-dt * (target ? 18 : 15));
  pose.at = time;
  return pose.amount;
}
const leather = 0x373047;
function jacket(b: Batch, c: Color) {
  b.oval(0, 0.794, 0, 0.409, 0.491, 0.372, c, 16, 11);
  b.oval(0, 1.064, 0, 0.403, 0.124, 0.398, 0xffd958, 14, 6);
  b.box(0, 0.87, -0.37, 0.166, 0.166, 0.04, 0xfff3bc, 0, PI / 4);
  b.box(0, 0.87, -0.397, 0.079, 0.079, 0.03, c, 0, PI / 4);
}

function cheeks(h: Batch, c: Color, hat: number) {
  h.oval(0, 0.008, 0, 0.538, 0.501, 0.495, c, 20, 15);
  h.oval(0, -0.052, 0.342, 0.417, 0.316, 0.194, 0xfff3df, 18, 10);
  for (const side of [-1, 1]) {
    h.oval(side * 0.158, -0.019, 0.517, 0.043, 0.078, 0.031, ink, 9, 6);
    h.oval(side * 0.261, -0.134, 0.484, 0.073, 0.038, 0.024, 0xffb098, 10, 4);
    h.tube([0, -0.129, 0.533], [side * 0.043, -0.113, 0.532], 0.013, 0.011, ink, 6);
  }
  if (hat === walkerHat) {
    h.oval(0.057, 0.496, 0, 0.072, 0.157, 0.081, c, 9, 6, 0, -0.748);
  }
}
function kite(c: Color, compact: boolean) {
  const b = new Batch(compact);
  const top: V = [0, 2.96, 0.98];
  for (const s of [-1, 1]) {
    const back: V = [0, 2.87, -1.42];
    const wing: V = [s * 2.64, 2.47, -0.64];
    const ridge: V = [s * 1.48, 2.86, -0.942];
    const a: V = [s * 0.98, 2.809, 0.38];
    const d: V = [s * 2.08, 2.61, -0.3];
    b.tri(top, ridge, back, cream);
    b.tri(top, a, ridge, 0xffc133);
    b.tri(a, d, ridge, c);
    b.tri(d, wing, ridge, cream);
    b.tube(top, wing, 0.052, 0.031, ink, 5);
    const buckle: V = [s * 0.58, 1.17, 0.415];
    b.tube(buckle, a, 0.023, 0.024, leather, 5);
    b.tube(buckle, ridge, 0.023, 0.024, leather, 5);
    b.tube([s * 0.31, 0.829, 0.34], buckle, 0.041, 0.033, leather, 6);
    b.tube([s * 0.34, 1.04, 0.731], buckle, 0.052, 0.037, 0xffc533, 6);
    b.tube(wing, [s * 2.7, 2.22, -1.42], 0.07, 0.013, c, 5);
  }
  return b;
}

export function disposeObject(o: T.Object3D) {
  o.traverse((m) => {
    if (m instanceof T.Mesh || m instanceof T.Line || m instanceof T.Points) {
      m.geometry.dispose();
    }
  });
  o.removeFromParent();
}
export function shadowMat() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 coord;
    void main(){
      coord=uv;
      vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*p;
    }`,
    fragmentShader:
      'varying vec2 coord; void main(){float d=length(coord-.5);gl_FragColor=vec4(.068,.109,.176,.40*(1.-smoothstep(.055,.50,d)));}',
  });
}
export function traveler(
  parent: T.Object3D,
  material: T.Material,
  sh: T.Material,
  color: number,
  hat: number,
  wing = 0,
  down = 0,
  props?: Map<string, T.Mesh>,
) {
  const compact = !!props;
  const bird = hat !== walkerHat;
  let onWater = false;
  const paletteColor: Color = compact ? 0xff00ff : palette[color] || palette[0];
  const white = compact ? 0x00ffff : rgb(feathers[down]);
  const tip = compact ? 0x00ff00 : rgb(inktips[wing]);
  const root = group(parent);
  const peer = group(root);
  const pivot = group(peer);
  if (bird) {
    pivot.scale.set(1.066, 0.956, 1.06);
  }
  const shadow = new T.Mesh(new T.PlaneGeometry(2.15, 1.62), sh);
  shadow.rotation.x = -PI / 2;
  parent.add(shadow);
  const b = new Batch(compact);
  if (bird) {
    birdBody(b, paletteColor, compact, white);
  } else {
    jacket(b, paletteColor);
  }
  b.mesh(material, pivot).name = bird ? 'down' : 'jacket';
  shadow.name = 'shade';
  const face = new Batch(compact);
  if (bird) {
    birdFace(face, hat);
  } else {
    cheeks(face, paletteColor, hat);
  }
  const head = place(face.mesh(material, pivot), 0, bird ? 1.411 : 1.467, 0);
  head.name = `head${hat}`;
  const looks = bird
    ? [false, true].map((smile) => {
        const detail = new Batch(compact);
        eyes(detail, smile);
        const marks = detail.mesh(material, head);
        marks.name = smile ? 'laugh' : 'glare';
        return marks;
      })
    : [];
  let featherTail: T.Mesh | undefined;
  if (bird) {
    const tailBatch = new Batch(compact);
    feather(tailBatch, compact, white, tip);
    featherTail = place(tailBatch.mesh(material, pivot), 0.095, 0.92, -0.655);
    featherTail.name = 'birdTail';
    featherTail.scale.set(0.827, 1.036, 1.136);
    featherTail.rotation.order = 'ZXY';
  }
  const limbs = [-1, 1].map((side) => {
    const legs = new Batch(compact);
    if (bird) {
      birdFeet(legs);
    } else {
      legs.oval(0, -0.105, 0, 0.132, 0.203, 0.139, tint(paletteColor, 0.86));
      legs.oval(0, -0.273, 0.04, 0.16, 0.126, 0.23, leather, 10, 6);
      legs.oval(0, -0.36, 0.042, 0.171, 0.063, 0.239, 0x322937, 10, 4);
      legs.pole(0, -0.22, 0, 0.071, 0.152, 0.157, 0xd19045, 9);
    }
    const leg = place(legs.mesh(material, pivot), side * (bird ? 0.224 : 0.188), 0.43, 0);
    const arms = new Batch(compact);
    if (bird) {
      feather(arms, compact, white, tip);
    } else {
      arms.oval(0, -0.179, 0, 0.14, 0.256, 0.174, tint(paletteColor, 1.06), 10, 6);
      arms.oval(0, -0.392, 0, 0.12, 0.137, 0.126, cream, 9, 5);
    }
    const arm = place(
      arms.mesh(material, pivot),
      side * (bird ? 0.703 : 0.375),
      bird ? 1.267 : 0.994,
      bird ? 0.132 : 0,
    );
    leg.name = bird ? 'feet' : 'leg';
    arm.name = bird ? 'wing' : 'arm';
    return { leg, arm, side };
  });
  const canopy = bird ? undefined : kite(paletteColor, compact).mesh(material, peer);
  if (canopy) canopy.name = 'sail';
  const scarf = new Batch(compact);
  if (bird) {
    birdScarf(scarf, paletteColor);
  } else {
    scarf.box(0, -0.22, 0, 0.181, 0.512, 0.048, 0xffcd44);
    scarf.box(0, -0.419, 0, 0.182, 0.045, 0.049, 0xfff1b6);
  }
  const tail = place(scarf.mesh(material, pivot), -0.34, 1.022, bird ? -0.74 : -0.295);
  const cable = new Batch(compact);
  cable.pole(0, 2.1, 0, 0.26, 0.041, 0.041, ink);
  cable.tube([-0.67, 2.12, 0], [0.67, 2.12, 0], 0.042, 0.042, 0xffc44d, 6);
  for (const side of [-1, 1]) {
    cable.tube([side * 0.56, 2.1, 0], [side * 0.462, 1.321, 0.084], 0.032, 0.034, leather, 5);
  }
  cable.oval(0, 2.34, 0, 0.09, 0.16, 0.19, 0xff8631);
  const handle = cable.mesh(material, peer);
  tail.name = bird ? 'kerchief' : 'scarf';
  handle.name = 'handle';
  let item = '';
  let thing: T.Mesh | undefined;
  const handleItem = (p: Hiker, time: number) => {
    const h = p.hand;
    const display = h?.item === 'map' && p.mood === 7 && time < p.until && !p.body.air;
    const key = display ? `sheet-${h.n}` : h ? h.item + (h.item === 'egg' || h.item === 'tarts' || h.item === 'snout' || h.item === 'filefish' ? h.n : '') : '';
    if (key !== item) {
      if (thing) {
        if (props) {
          thing.removeFromParent();
        } else {
          disposeObject(thing);
        }
      }
      thing = h ? props?.get(key) || (display ? showMap(h.n) : objectShape(h, compact).mesh(material)) : undefined;
      if (thing) {
        thing.name = `prop-${key}`;
        pivot.add(thing);
        if (props) {
          props.set(key, thing);
        }
      }
      item = key;
    }
    if (thing && thing.parent !== pivot) {
      pivot.add(thing);
    }
    if (bird && p.body.fly) {
      // Feet carry the same single item in flight. Neither wing is pinned by
      // carrying, pointing, a kick animation, or a squeak.
      if (thing) {
        if (onWater) place(thing, 0, 1.41, -0.96);
        else place(thing, 0, 0.127, 0.105);
        thing.rotation.set(0.15, h?.item === 'horn' ? 1.18 : 0.18, 0);
        thing.scale.setScalar(h?.item === 'snout' ? 0.71 : 0.85);
        for (const { leg } of limbs) leg.rotation.x = 0.316;
      }
      return;
    }
    if (thing && display) {
      root.rotation.y = -p.aim;
      const page = bird ? birdPage : walkerPage;
      place(thing, -page.side, 1.914 + sin(time * 2) * 0.028, page.front);
      thing.rotation.set(0.067, -0.07, -0.028);
      thing.scale.setScalar(bird ? 1.36 : 1.22);
      limbs[0].arm.rotation.set(0.46, 0, -2.12);
    } else if (thing) {
      const up = p.mood === 7 && time < p.until;
      const front = h?.item === 'tarts' || h?.item === 'soup' || h?.item === 'chicken' || h?.item === 'fishpot' || h?.item === 'oilpot';
      const whistle = h?.item === 'snout';
      const squeeze = whistle && p.mood === 9 && p.until > time;
      const f = squeeze ? clamp(Math.min(1.32 + time - p.until, p.until - time) * 5) : 0;
      const px = up ? -0.74 : front ? 0 : bird ? -1.217 : -0.634;
      const py = up ? 2.123 : (bird ? 1.181 : 0.954) + sin(time * 2) * 0.021;
      const pz = front ? (bird ? 1.023 : 0.62) : bird ? 0.454 : 0.372;
      place(thing, px * (1 - f), py * (1 - f) + f * (bird ? 1.341 : 1.414), pz * (1 - f) + f * (bird ? 1.063 : 0.714));
      thing.scale.setScalar(whistle ? (bird ? 0.713 : 0.726) : h?.item === 'horn' ? 0.865 : 1);
      if (squeeze) {
        thing.scale.y *= 1 - 0.218 * f * abs(sin((p.until - time) * 10.8));
        head.rotation.y = 0;
        root.rotation.y = -p.aim;
      }
      thing.rotation.y = h?.item === 'horn' ? 0.77 : whistle ? 0.21 * (1 - f) : 0;
      thing.rotation.z = up ? sin(time * 7) * 0.13 : -0.052 * (1 - f);
      limbs[0].arm.rotation.x = up ? 2.44 : 1.36 + f * 0.27;
      limbs[0].arm.rotation.z = bird ? (front ? 0.165 : -0.36) + 0.78 * f : -0.41 + 0.97 * f;
      if (front) {
        limbs[1].arm.rotation.x = 1.36;
        limbs[1].arm.rotation.z = -0.165;
      }
      if (bird && !front) {
        limbs[0].arm.rotation.z = up ? -2.782 : -0.756 + 1.26 * f;
        limbs[0].arm.rotation.x = up ? 0.165 : 1.041 + 0.589 * f;
        if (whistle) {
          limbs[0].arm.scale.y = 1 + 0.24 * f;
        }
      }
    }
    if (h && !p.body.air && (p.mood === 0 || p.mood === 6) && time < p.until) {
      limbs[1].arm.rotation.z = 2.34 + sin(time * 12) * 0.36;
      limbs[1].arm.rotation.x = 0;
    }
    if (p.mood === 8 && time < p.until) {
      const swing = sin((p.until - time) * 6.23);
      root.rotation.y = -p.aim;
      limbs[1].leg.rotation.x = 1.83 * swing;
      limbs[0].leg.rotation.x = -0.28 * swing;
      limbs[1].arm.rotation.z = 0.6 + swing * 0.8;
      pivot.rotation.x = -0.33 * swing;
    }
    if (p.mood === 4 && time < p.until) {
      root.rotation.y = -p.aim;
      limbs[1].arm.scale.y = bird ? 1.34 : 1.66;
    } else if (p.mood === 10 && time < p.until) {
      limbs[1].arm.rotation.set(0.22, 0, 2.12);
      limbs[1].arm.scale.y = bird ? 1.52 : 1.78;
      head.rotation.y = 0.17;
      head.rotation.x = 0.15;
    } else {
      limbs[1].arm.scale.y = 1;
    }
  };
  function animate(bd: Body, time: number, mood: number, far = false) {
    const walk = bd.run;
    const a = bd.walk;
    const { fly } = bd;
    const skating = !bd.air && walk > 0.39 && inRange(bd.z) && dayAt(bd.z) === 5 && onIce(bd.x, bd.z);
    const hang = bd.ride === 1;
    const zoom = bd.ride === 2;
    const sit = skating || (mood === 1 && walk < 0.13 && !bd.air) || bd.ride === 3 || bd.ride === 4 || bd.ride === 5;
    const spin = mood === 2;
    const wave = mood === 0 || mood === 6;
    place(root, bd.x, bd.y, bd.z);
    root.rotation.y = -bd.facing;
    const surface = ground(bd.x, bd.z);
    onWater = !!skimming(bd, surface);
    shadow.visible = !far && bd.y - surface < 5;
    if (shadow.visible) {
      place(shadow, bd.x + 0.12, surface + 0.086, bd.z + 0.064);
      const slope = (ground(bd.x + 0.42, bd.z) - ground(bd.x - 0.42, bd.z)) / 0.84;
      const front = (ground(bd.x, bd.z + 0.42) - ground(bd.x, bd.z - 0.42)) / 0.84;
      shadow.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(-slope, 1, front).normalize());
      shadow.scale.setScalar(1 - smooth(0, 6, bd.y - surface) * 0.75);
    }
    const open = bird ? glidePose(bd, time) : 0;
    if (canopy) canopy.visible = fly;
    handle.visible = hang;
    peer.rotation.z = bd.ride === 4 ? 0.052 * sin(time * 2.17 + bd.vehicle) : -bd.bank * (0.8 + open * 0.17);
    pivot.position.y = sit ? -0.296 : bd.air ? 0 : abs(sin(a)) * 0.083 * walk + sin(time * 3) * 0.017;
    pivot.rotation.x = zoom ? -1.16 : fly ? (bird ? -0.24 : -0.43) : hang ? 0.21 : -walk * 0.127;
    if (skating) pivot.rotation.x = 0.22;
    if (onWater) {
      pivot.position.y = bird ? -0.39 + 0.036 * sin(time * 9.6) : -0.21;
      pivot.rotation.x = bird ? -0.341 : 0.15;
    }
    pivot.rotation.y = spin ? time * 5 : 0;
    pivot.rotation.z = !bd.air ? sin(a) * walk * 0.056 : 0;
    head.rotation.x = 0.082 * sin(time * 2.74) + (fly ? 0.34 : 0);
    head.rotation.y = wave ? 0.38 : sin(time * 1.39) * 0.155 * (1 - walk);
    head.rotation.z = wave ? -0.16 : 0.021 * sin(time * 1.4);
    tail.rotation.x = -0.85 - walk * 0.58 - sin(time * 8) * 0.23;
    tail.rotation.z = -0.56 + sin(time * 4) * 0.22;
    if (bird && featherTail) {
      pivot.rotation.z += sin(a) * walk * 0.048 * (1 - open);
      head.rotation.x *= 0.39;
      head.rotation.y *= 0.42;
      head.rotation.z *= 0.8;
      tail.rotation.x = sin(time * 6.4) * 0.22;
      tail.rotation.z = 0.16 + 0.17 * sin(time * 4.8) - 0.34 * walk;
      tail.rotation.y = -0.43 - walk * 0.41;
      const smile = wave || spin || mood === 3 || mood === 7 || mood === 9 || sit || fly;
      looks[0].visible = !smile;
      looks[1].visible = smile;
      const blink = (time + color * 0.712) % 4.58;
      looks[0].scale.y = blink < 0.138 ? Math.max(0.118, abs(blink - 0.069) * 14.5) : 1;
      looks[0].position.y = (1 - looks[0].scale.y) * 0.081;
      looks[0].position.z = -(1 - looks[0].scale.y) * 0.028;

      featherTail.rotation.y = 1.812;
      featherTail.rotation.z = -0.43 + 0.138 * sin(time * 3.11) + 0.293 * walk * sin(a) * (1 - open);
      featherTail.rotation.x = -2.526 + walk * 0.18 + 0.093 * sin(time * 3.81 + a);
    }
    limbs.forEach(({ leg, arm, side }) => {
      arm.rotation.order = 'XYZ';
      arm.rotation.y = 0;
      arm.scale.set(1, 1, 1);
      const stride = sin(a) * side * walk;
      leg.rotation.x = sit ? 1.3 : bd.air ? -0.27 + side * 0.28 + sin(time * 6) * 0.12 : stride * 0.87;
      arm.rotation.x = fly || hang ? 2.68 : -stride * 0.72;
      arm.rotation.z = side * (fly || hang ? 0.14 : bd.air || spin ? 1.32 : 0.28);
      if (bird) {
        leg.rotation.x *= 1.14;
        if (!bd.air && !fly && !hang && !spin) {
          arm.rotation.x = -0.856 - 0.16 * sin(time * 2.83) - 0.494 * stride;
          arm.rotation.z = side * (0.217 + 0.16 * walk + 0.032 * sin(time * 3.17));
        } else if (fly || (bd.air && !hang)) {
          arm.rotation.x = -0.118;
          arm.rotation.z = side * (1.59 + sin(time * (fly ? 5 : 12)) * 0.293);
        }
      }
      if (skating) {
        leg.rotation.x = 1.4;
        arm.rotation.x = 0.34;
        arm.rotation.z = side * (1.21 + 0.15 * sin(time * 4.71));
      }
      if (!bd.air && ((wave && side === -1) || mood === 3 || mood === 5 || mood === 7)) {
        if (bird) {
          arm.rotation.x = 0.149;
        }
        arm.rotation.z = side * (2.34 + sin(time * 12) * 0.36);
      } else if (mood === 4 && side === 1) {
        arm.rotation.x = 1.59;
      }
      if (open > 0.001) {
        const sweep = time * 3.76 + color * 0.8;
        arm.rotation.order = 'YXZ';
        // A little dihedral, broad vanes, trailing wingtips in a turn.
        const lift = PI / 2 + 0.076 + sin(sweep) * 0.051 + side * bd.bank * 0.106;
        arm.rotation.z += (side * lift - arm.rotation.z) * open;
        arm.rotation.y = -side * (0.201 + 0.029 * sin(sweep)) * open;
        arm.rotation.x += (-0.067 - arm.rotation.x) * open;
        arm.scale.set(1 - 0.184 * open, 1 + 0.837 * open, 1 + 0.39 * open);
        leg.rotation.x += (-0.907 - leg.rotation.x) * open;
      }
    });
  }
  // The trailhead tableau uses the same rig, including the one held item.
  function bound(time: number, index: number) {
    const a = time * 2.42 + index * 2.64;
    const spring = Math.max(0, sin(a)) ** 2;
    const s = index === 0 ? -1 : 1;
    peer.rotation.z = (index === 0 ? -0.083 : index === 1 ? 0.119 : -0.061) + 0.044 * sin(a);
    pivot.position.y += 0.12 * spring;
    limbs[0].leg.rotation.x = s * (0.69 + 0.221 * sin(a));
    limbs[1].leg.rotation.x = -s * (0.627 + 0.34 * sin(a));
    if (thing && bird && index !== 2) {
      place(thing, -0.692, 1.204, 0.733);
      limbs[0].arm.rotation.z = -0.329;
      limbs[0].arm.rotation.x = 1.366;
      if (index === 1) {
        thing.rotation.y = 1.54;
      }
    }
    if (index === 2 && bird) {
      if (thing && (time % 9 <= 5.5 || time % 9 >= 6.82)) {
        place(thing, -0.957, 1.986 + 0.071 * sin(a), 0.441);
        thing.rotation.z = -0.18 + 0.054 * sin(a);
        thing.rotation.y = 0.092;
        limbs[0].arm.rotation.z = -2.544 + 0.09 * sin(a);
        limbs[0].arm.rotation.x = -0.37;
      }
      limbs[1].arm.rotation.z = 2.32 + 0.357 * sin(2.27 * a);
      limbs[1].arm.rotation.x = 0.13;
      limbs[1].arm.rotation.order = 'ZXY';
      limbs[1].arm.rotation.y = 1.104;
    }
    if (index !== 2) {
      limbs[1].arm.rotation.z = 1.1 + 0.24 * sin(a);
      limbs[1].arm.rotation.x = -0.778;
    }
  }
  function showPlumage(time: number) {
    if (!bird) {
      return;
    }
    for (const { arm, side } of limbs) {
      arm.rotation.x = -0.16 + 0.1 * sin(time * 2);
      arm.rotation.z = side * (0.88 + 0.115 * sin(time * 2.37));
      arm.rotation.order = 'ZXY';
      arm.rotation.y = side * 1.33;
    }
    head.rotation.y = 0.12 * sin(time * 1.04);
    pivot.rotation.z = 0.031 * sin(time * 1.68);
  }
  return {
    showPlumage,
    bound,
    root,
    shadow,
    color,
    hat,
    wing,
    down,
    animate,
    update(p: Hiker, time: number, far: boolean) {
      animate(p.body, time, p.until > time ? p.mood : -1, far);
      handleItem(p, time);
    },
    dispose() {
      disposeObject(root);
      disposeObject(shadow);
    },
  };
}

// All distant visitors and larger groups share one articulated template per
// hat. Copy the current pose straight to each part's instance buffer. Two
// arms and two legs per visitor still only cost two draw calls.
export function caravan(parent: T.Scene, m: T.Material, sh: T.Material) {
  const stock = new Map<string, T.Mesh>();
  const outfits = new Map<number, { rig: ReturnType<typeof traveler>; root: T.Group }>();
  const parts = new Map<string, T.InstancedMesh>();
  const colors = palette.map(rgb);
  const quills = inktips.map(rgb);
  const fluffy = feathers.map(rgb);
  const frustum = new T.Frustum();
  const vp = new T.Matrix4();
  const sphere = new T.Sphere(new T.Vector3(), 3.6);
  const color = new T.Color();
  function push(o: T.Object3D) {
    if (!(o instanceof T.Mesh)) {
      return;
    }
    let pile = parts.get(o.name);
    if (!pile) {
      pile = new T.InstancedMesh(o.geometry, o.material, 64);
      pile.frustumCulled = false;
      pile.instanceMatrix.setUsage(T.DynamicDrawUsage);
      pile.count = 0;
      parts.set(o.name, pile);
      parent.add(pile);
    }
    const j = pile.count++;
    pile.setMatrixAt(j, o.matrixWorld);
    if (!o.name.startsWith('prop-sheet-')) pile.setColorAt(j, color);
  }
  return {
    start(cam: T.Camera) {
      for (const o of parts.values()) {
        o.count = 0;
      }
      vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      frustum.setFromProjectionMatrix(vp);
    },
    add(q: Hiker, t: number, d: number) {
      const b = q.body;
      sphere.center.set(b.x, b.y + 1.25, -b.z);
      if (!frustum.intersectsSphere(sphere)) {
        return;
      }
      let model = outfits.get(q.hat);
      if (!model) {
        const root = new T.Group();
        model = { root, rig: traveler(root, m, sh, 0, q.hat, 0, 0, stock) };
        outfits.set(q.hat, model);
      }
      color.setRGB(colors[q.color], quills[q.wing], fluffy[q.down]);
      model.rig.update(q, t, d > 26);
      model.root.updateMatrixWorld(true);
      model.root.traverseVisible(push);
    },
    finish() {
      for (const o of parts.values()) {
        o.visible = o.count > 0;
        if (!o.visible) {
          continue;
        }
        o.instanceMatrix.needsUpdate = true;
        if (o.instanceColor) {
          o.instanceColor.needsUpdate = true;
        }
      }
    },
  };
}
