import * as T from "three";
import { clamp, mix, pi, type Person, type Rig } from "./castBody";

/**
 * One stationary prop rests against the ground, is grasped, then comes up
 * with the right hand. Solve shoulder and elbow in character space so both
 * versions of her reach the same point despite very different arm lengths.
 * The prop follows palm.getWorldPosition() and can use its +Z as the shaft.
 */
export function handlePose(r: Rig, p: Person, palm: T.Group) {
  const { hips, chest } = r;
  const { arm, elbow, hand } = r.limbs[0];
  const a = p.upperArm;
  const b = p.lowerArm;
  const xDirection = new T.Vector3(1, 0, 0);
  const shoulder = new T.Vector3();
  const handOffset = new T.Vector3();
  const line = new T.Vector3();
  const pole = new T.Vector3();
  const elbowAt = new T.Vector3();
  const x = new T.Vector3();
  const y = new T.Vector3();
  const z = new T.Vector3();
  const lowerY = new T.Vector3();
  const basis = new T.Matrix4();
  const palmAim = new T.Euler(0, 0, 0, "YXZ");
  const parent = new T.Quaternion();
  const armWorld = new T.Quaternion();
  const armLocal = new T.Quaternion();
  const fore = new T.Quaternion();
  const wrist = new T.Quaternion();
  return (
    pickup: number,
    weight: number,
    run: number,
    sway: number,
    waiting: number,
    t: number,
    cup?: { point:T.Vector3, weight:number },
  ) => {
    const reader = p.kind === "date" && p.i === 1;
    if (reader) {
      // +Z on the hand points up the phone. Let the thumb brush the screen.
      r.held.rotation.x = pi * 0.5;
      r.held.scale.setScalar(Math.max(0.0001, waiting));
    }
    const strength = Math.max(weight, waiting, cup?.weight ?? 0);
    if (strength <= 0) return;
    const lift = 1 - pickup;
    parent.copy(hips.quaternion).multiply(chest.quaternion);
    shoulder.copy(arm.rest).applyQuaternion(parent);
    shoulder
      .add(handOffset.copy(chest.position).applyQuaternion(hips.quaternion))
      .add(hips.position);

    if (cup) {
      line.copy(cup.point);
      wrist.setFromEuler(palmAim.set(-1.419, 0.405, 0.104, "YXZ"));
    } else if (waiting > 0) {
      if (reader) {
        // Reading on the high street. A small wrist tilt accompanies the thumb.
        const scroll = Math.sin(t * 2.04);
        palmAim.set(
          -1.974 + 0.061 * scroll,
          0.271 + 0.036 * Math.cos(t * 1.84),
          -0.093,
        );
        line.set(-0.099, 0.918 + 0.018 * scroll, 0.359 + 0.009 * scroll);
      } else {
        // The flower-shop visitor rests her open right hand across her knee.
        palmAim.set(-1.563 + 0.015 * Math.sin(t * 1.39), 0.385, -1.516, "YZX");
        line.set(-0.105, 0.626, 0.313);
      }
      wrist.setFromEuler(palmAim);
    } else {
      // During the run the hand clears the skirt and both knees.
      wrist.setFromAxisAngle(xDirection, -pi * 0.5 * lift);
      line.set(
        mix(-0.29, -0.338 - 0.054 * run, lift),
        mix(0.1, 1.058 + 0.064 * run + 0.016 * sway, lift),
        mix(0.36, 0.382 + 0.128 * run, lift),
      );
    }
    handOffset.copy(palm.position).applyQuaternion(wrist);
    line.sub(shoulder).sub(handOffset);
    const d = clamp(line.length(), Math.abs(a - b) + 0.001, a + b - 0.001);
    line.normalize();
    if (waiting > 0) pole.set(-0.527, -0.619, -0.455);
    else pole.set(-0.69, -0.656, -0.731);
    pole.addScaledVector(line, -pole.dot(line)).normalize();
    const along = (a * a + d * d - b * b) / (2 * d);
    const bend = Math.sqrt(Math.max(0, a * a - along * along));
    elbowAt.copy(line).multiplyScalar(along).addScaledVector(pole, bend);

    // Arm's local -Y runs down the bone and +X is the elbow hinge.
    y.copy(elbowAt).multiplyScalar(-1 / a);
    lowerY
      .copy(elbowAt)
      .addScaledVector(line, -d)
      .multiplyScalar(1 / b);
    x.crossVectors(lowerY, y).normalize();
    z.crossVectors(x, y);
    armWorld.setFromRotationMatrix(basis.makeBasis(x, y, z));
    armLocal.copy(parent).invert().multiply(armWorld);
    fore.setFromAxisAngle(xDirection, -Math.acos(clamp(y.dot(lowerY), -1, 1)));
    wrist.premultiply(armWorld.multiply(fore).invert());
    arm.quaternion.slerp(armLocal, strength);
    elbow.quaternion.slerp(fore, strength);
    hand.quaternion.slerp(wrist, strength);
  };
}
