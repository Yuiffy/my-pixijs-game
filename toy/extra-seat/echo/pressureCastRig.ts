import * as T from "three";
import { clamp, costume, pi, skeleton, type Person, type Rig } from "./castBody";
import { sculpt } from "./castFace";
import { dressRig } from "./castLight";
import { cloth, enamel, Loom, metal } from "./castSurface";
import { sew } from "./castWardrobe";
import { shirt, templeLocks, tableShade } from "./pressureCastDetails";

// The watch and the jade bangle also appear in the two close-ups at dawn.
function keepsakes(m: Loom, r: Rig, mother: boolean) {
  const { hand } = r.limbs[1];
  if (mother) {
    m.loop(hand, 0x799e89, enamel, [0, -0.014, 0], 0.031, 0.041, 0.005, false, 23);
    m.loop(hand, 0xdeb365, metal, [0, -0.022, 0], 0.032, 0.042, 0.0016);
    return;
  }
  for (let j = 0; j < 5; j++) {
    m.loop(hand, 0x533526, cloth, [0, -0.008 - j * 0.004, 0], 0.029, 0.04, 0.003);
  }
  m.ell(hand, 0xc8a264, metal, [0.032, -0.018, 0], [0.005, 0.021, 0.021], 18);
  m.ell(hand, 0x24364a, enamel, [0.036, -0.018, 0], [0.002, 0.017, 0.017], 18);
  m.strand(hand, 0xead7ab, metal, [
    [0.038, -0.03, 0],
    [0.038, -0.018, 0],
    [0.038, -0.018, 0.008],
  ], 0.00083, { sides: 4, steps: 2 });
}

// Both parents keep their hands in contact with the table while their
// shoulders turn. Solve the elbow in seat space, then undo the chest turn.
function reach(r: Rig, p: Person, limb: Rig["limbs"][number]) {
  const { arm, elbow, hand, prop, s } = limb;
  const { chest, hips } = r;
  const a = p.upperArm;
  const b = p.lowerArm;
  const holdsTea = !p.female && s < 0;
  const wrist = new T.Quaternion();
  const angle = new T.Euler(0, 0, 0, "YXZ");
  const roll = new T.Quaternion();
  const axis = new T.Vector3(0, 1, 0);
  const basis = new T.Matrix4();
  const shoulder = new T.Vector3();
  const direction = new T.Vector3();
  const upper = new T.Vector3();
  const lower = new T.Vector3();
  const across = new T.Vector3();
  const forward = new T.Vector3();
  const rotation = new T.Quaternion();
  return (x: number, y: number, z: number, lift: number, yaw: number, palm: number) => {
    shoulder.copy(arm.rest).applyQuaternion(chest.quaternion).add(chest.position).add(hips.position);
    direction.set(x, y, z).sub(shoulder);
    wrist.setFromEuler(angle.set(-pi / 2 - lift, yaw, 0, "YXZ"));
    if (holdsTea) {
      // The target is the centre of the cup. Keep it upright even when he
      // turns away without letting go of it.
      direction.sub(forward.copy(prop.rest).applyQuaternion(wrist));
      prop.quaternion.copy(wrist).invert();
    } else {
      wrist.multiply(roll.setFromAxisAngle(axis, s * (palm - pi / 2)));
    }
    const d = clamp(direction.length(), Math.abs(a - b) + 0.001, a + b - 0.001);
    direction.normalize();
    const along = (a * a + d * d - b * b) / (2 * d);
    upper.set(s * 0.58, -0.641, -0.79);
    upper.addScaledVector(direction, -upper.dot(direction)).normalize();
    const radius = Math.sqrt(Math.max(0, a * a - along * along));
    // When leaning far forward, roll the elbow around the shoulder-wrist
    // axis so the underside of the winter sleeve can clear the table edge.
    const elbowY = shoulder.y + direction.y * along;
    const nearEdge = clamp((shoulder.z + direction.z * along + radius * upper.z - 0.112) * 12);
    const clearance = 0.778 + 0.055 * nearEdge;
    if (elbowY + radius * upper.y < clearance) {
      forward.set(0, 1, 0).addScaledVector(direction, -direction.y).normalize();
      across.crossVectors(forward, direction).normalize();
      const up = clamp((clearance - elbowY) / (radius * forward.y), -1, 0.995);
      upper.copy(forward).multiplyScalar(up).addScaledVector(across, s * Math.sqrt(1 - up * up));
    }
    upper.multiplyScalar(radius).addScaledVector(direction, along);
    lower.copy(upper).addScaledVector(direction, -d).multiplyScalar(1 / b);
    upper.multiplyScalar(-1 / a);
    across.crossVectors(lower, upper).normalize();
    forward.crossVectors(across, upper);
    rotation.setFromRotationMatrix(basis.makeBasis(across, upper, forward));
    arm.quaternion.copy(chest.quaternion).invert().multiply(rotation);
    elbow.rotation.x = -Math.acos(clamp(upper.dot(lower), -1, 1));
    hand.quaternion.copy(rotation).multiply(elbow.quaternion).invert().multiply(wrist);
  };
}

// Use the regular portrait material and the same bind-space features as
// castFace. These changes are local to the dinner rig, never the public cast
// templates. X curls the brows, Y draws down the lips, Z is elapsed years.
const portrait = `
  vec3 rest = position;
  float h = position.y - eyeLine;
  float x = abs(position.x);
  // A different layer for the next Spring Festival, faded by the last one.
  if (h < -.09 && (family == 0. || family == 12. || family == 14.)) {
    float middle = 1. - abs(2.*expression.z - 1.);
    if (expression.w > .5 && pigment.r > 2.2*pigment.g) {
      pigment = mix(pigment, pigment.r * vec3(.13,.53,.56), middle);
      pigment = mix(pigment, vec3(.24,.14,.12), .145*expression.z);
    } else if (expression.w < .5 && pigment.b > 1.84*pigment.r) {
      pigment = mix(pigment, pigment.b * vec3(.69,.83,.56), middle);
    }
  }
  if (h > -.12) {
    if ((family == 2. || family == 16.) && (x > .056 || h > .042 || position.z < .044)) {
      float temple = smoothstep(.053, .072, x) * (1. - smoothstep(.05, .123, h));
      float streak = sin(x*392. + h*64.);
      float silver = (.105 + temple * .66) * (.58 + .38 * streak * streak);
      pigment = mix(pigment, vec3(.48,.45,.41), silver * expression.z);
    } else if (family == 2. && h > .014 && h < .04 && position.z > .056) {
      float inner = 1. - smoothstep(.01, .047, x);
      rest.y += expression.x * (.0021 - inner*.0074);
      rest.x -= sign(rest.x)*.002*inner*expression.x;
      rest.z += .0014*abs(expression.x);
    }
    if (position.z > .068 && h < -.03) {
      float corner = smoothstep(.003, .025, x) * (1. - smoothstep(.025, .042, x));
      rest.y -= .007 * expression.y * corner * (1. - smoothstep(.009, .024, abs(h+.058)));
    }
    if (family == 1. && position.z > .052) {
      float tired = (1. - smoothstep(.002, .013, abs(h+.009))) *
                    (1. - smoothstep(.006, .024, abs(x-.032)));
      pigment *= 1. - vec3(.15,.23,.19)*tired*expression.z;
      float cheek = abs(x - .018 + (h + .034)*.47);
      float fold = (1. - smoothstep(.0006, .0035, cheek)) * (1. - smoothstep(.01,.021,abs(h+.05)));
      pigment *= 1. - fold * (.12 + .14 * expression.z);
    }
  }
`;

export function dinnerRig(parent: T.Group, mother: boolean) {
  // Same two faces as seats 2 and 5 in the old house. Only Dad keeps a
  // cup this time, so Mom uses the open hands of the civilian costume.
  const p = mother ? costume("self", 9) : costume("relative", 2);
  p.coat = mother ? 0x933533 : 0x364860;
  p.torsoWidth *= mother ? 0.967 : 0.91;
  p.upperArm *= 0.96;
  p.lowerArm *= 0.97;
  const r = skeleton(p);
  const m = new Loom();
  // Leave the wedding tie in the banquet room. No. 6 has a knit collar.
  sew(m, r, mother ? { ...p, elder: true } : { ...p, i: 6 });
  sculpt(m, r, p);
  if (mother) templeLocks(m, r, p);
  else shirt(m, r, p);
  keepsakes(m, r, mother);
  r.head.scale.setScalar(mother ? 1.058 : 1.102);
  r.head.position.y -= mother ? 0.012 : 0.026;
  const levels = m.bake();
  // Roll the bulk out of the sleeves of the banquet coats, without changing
  // the wrists and their attached objects. All three LODs share positions.
  const pos = levels[0].getAttribute("position");
  const joints = levels[0].getAttribute("joints");
  for (const { arm, elbow } of r.limbs) {
    for (let i = 0; i < pos.count; i++) {
      if (joints.getX(i) === arm.index || joints.getX(i) === elbow.index) {
        pos.setX(i, arm.bind.x + (pos.getX(i) - arm.bind.x) * 0.87);
        pos.setZ(i, pos.getZ(i) * 0.86);
      }
    }
  }
  const view = dressRig(r, p, levels[0]);
  const { material } = view.mesh;
  material.uniforms.eyeLine = { value: p.head };
  material.vertexShader = `uniform float eyeLine;\n${material.vertexShader.replace("vec3 rest = position;", portrait)}`;
  r.root.name = mother ? "pressure-mom" : "pressure-dad";
  r.root.position.set(mother ? -0.57 : 0.57, 0, 1.51);
  r.root.rotation.y = pi;
  parent.add(r.root);
  view.shadow.position.z = 0.24;
  r.hips.position.set(0, 0.55, -0.012);
  r.hem.position.set(0, 0.139, 0.033);
  // Keep the heels planted as the upper body withdraws.
  for (const { thigh, shin, foot, s } of r.limbs) {
    const a = p.leg * 0.516;
    const b = p.leg - a;
    const y = r.hips.position.y - p.ankle - (mother ? 0.004 : 0.006);
    const z = (mother ? 0.348 : 0.391) + s * 0.039;
    const d = Math.hypot(y, z);
    const knee = pi - Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
    const flex = -Math.atan2(z, y) - Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    thigh.rotation.set(flex, s * (mother ? 0.079 : 0.162), 0.029 * s);
    shin.rotation.x = knee;
    foot.rotation.set(-flex - knee, 0.105 * s, 0);
  }
  return {
    r,
    view,
    levels,
    contact: tableShade(r, mother),
    right: reach(r, p, r.limbs[0]),
    left: reach(r, p, r.limbs[1]),
  };
}
