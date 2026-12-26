import * as T from "three";
import { foldedRedUmbrella } from "./reunionUmbrella";
import { grasp } from "./palms";
import { furnishing } from "./reunionFurniture";
import { cafeRack, coffeeTables } from "./coffeePlan";
import { ramp } from "./walker";
import type { CoffeeChapter } from "./coffeeChapter";

// The hand lives on the camera, the waves on the window. Record one glass
// contact per knock so turning the head never drags the ripple along with it.
function glassContact(camera: T.PerspectiveCamera) {
  const hand = grasp();
  camera.add(hand);
  const point = new T.Vector2();
  const contact = new T.Vector3();
  const local = new T.Vector3();
  const knuckle = new T.Vector3();
  let lastStamp = -1;
  function show(pane: T.Mesh, stamp: number, age: number, nextWeek: boolean) {
    if (stamp !== lastStamp) {
      lastStamp = stamp;
      const halfHeight = Math.tan((camera.fov * Math.PI) / 360);
      const left = -0.56 * Math.min(1, camera.aspect / 1.37) * halfHeight;
      // Keep the nearest knuckles below her face on oblique approaches.
      local.set(pane.position.x, 1.24, 2.43).applyMatrix4(camera.matrixWorldInverse);
      const nearFace = local.z < 0 && Math.abs(local.x / -local.z - left) < 0.32 * halfHeight;
      const low = nearFace
        ? Math.min(-0.24 * halfHeight, local.y / -local.z - 0.33 * halfHeight)
        : -0.24 * halfHeight;
      local.set(left, low, -1).applyQuaternion(camera.quaternion);
      const distance = (pane.position.z - camera.position.z) / Math.max(0.04, local.z);
      contact.copy(camera.position).addScaledVector(local, distance).sub(pane.position);
      point.set(
        T.MathUtils.clamp(contact.x / pane.scale.x, -1.16, 1.16),
        T.MathUtils.clamp(contact.y / pane.scale.y, -0.56, 0.56),
      );
      contact.set(point.x, point.y, 0).multiplyScalar(pane.scale.x).add(pane.position);
    }
    local.copy(contact).applyMatrix4(camera.matrixWorldInverse);
    const depth = -local.z;
    hand.visible = age < 0.593 && depth > 0.04;
    if (!hand.visible) return;
    const lift = ramp(age / 0.053);
    const recoil = ramp((age - 0.079) / 0.129);
    const drop = ramp((age - 0.213) / 0.38);
    // Scale the viewmodel back at close range; its knuckle stays on the
    // contact ray even when standing right against the glass.
    const reach = Math.min(0.545, depth * 0.87);
    const size = (nextWeek ? 0.416 : 1) * (reach / 0.545);
    hand.scale.set(-size, size, size);
    hand.rotation.set(0.45 - 0.3 * drop, 0.32, 0.23 - 0.09 * drop, "YXZ");
    knuckle.set(-0.006, 0.019, -0.041).applyQuaternion(hand.quaternion);
    hand.position
      .copy(local)
      .multiplyScalar(reach / depth)
      .addScaledVector(knuckle, -size);
    hand.position.y -= size * ((1 - lift) * 0.029 + recoil * 0.047 + drop * 0.365);
    hand.position.z += size * ((1 - lift) * 0.047 + recoil * 0.063 + drop * 0.072);
  }
  function hide() {
    hand.visible = false;
    lastStamp = -1;
  }
  return { point, show, hide };
}
function signalGlass(scene: T.Scene, camera: T.PerspectiveCamera) {
  const contact = glassContact(camera);
  const geometry = new T.PlaneGeometry(3.35, 2.19);
  const times = new T.Vector4(9, 9, 9, 9);
  const strike = { value: 0 };
  const mat = new T.ShaderMaterial({
    uniforms: { times: { value: times }, hit: strike, point: { value: contact.point } },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 local;
   void main(){local=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 local;
   uniform vec4 times;
   uniform float hit;
   uniform vec2 point;
   float circle(vec2 p,float t){
     if(t<0. || t>1.11)return 0.;
     float d=length(p);
     float g=smoothstep(0.,.04,t)*(1.-smoothstep(.08,1.11,t));
     float f=abs(d-.015-t*.561);
     float q=abs(d-t*.27);
     return g*((1.-smoothstep(.001,.012,f))*.72+(1.-smoothstep(.002,.006,q))*.56+.32*exp(-39.*d));
   }
   void main(){
     vec2 a=local-vec2(.335,.012);
     float r=circle(a,times.x)+circle(a-vec2(.067,-.043),times.y)+circle(a-vec2(-.023,.066),times.z);
     float h=circle(local-point,times.w);
     float angle=atan(local.x,local.y);
     float power=abs(sin(angle*8.+.22*sin(angle*35.+length(local)*8.1)+.14*sin(94.*length(local))));
     float cut=hit*(1.-smoothstep(.01,.067,power))*(1.-smoothstep(.21,1.07,length(local)));
     float light=r+h+cut;
     gl_FragColor=vec4(mix(vec3(.86,1.,1.),vec3(1.,.51,.16),min(1.,h*6.+hit*.8)),min(.8,light));
   }`,
  });
  const pane = new T.Mesh(geometry, mat);
  pane.renderOrder = 16;
  scene.add(pane);
  return (g: CoffeeChapter) => {
    pane.scale.setScalar(g.nextWeek ? 0.224 : 1);
    if (g.nextWeek) {
      const back = g.returnKnocks - 0.585;
      const age = g.clink - g.lastKnock;
      pane.visible = age < 0.8 || (back >= 0 && back < 1.41);
      pane.position.set(g.who.x + 0.058, 1.284, -0.02);
      if (age < 0.8) contact.show(pane, g.lastKnock, age, true);
      else contact.hide();
      times.set(back, back - 0.304, 9, age);
      return;
    }
    const last = g.time - g.previous;
    const other = g.hush > 0 && g.hush < 2.13;
    const close = g.stage === 1 && g.age < 0.715;
    const listening = g.gaze >= 0.8;
    const target = other ? g.seat : g.reply || last < 0.81 || close ? g.tap : g.look;
    pane.visible = target >= 0 && (other || last < 0.81 || g.reply > 0 || close || listening);
    if (pane.visible) pane.position.set(coffeeTables[target].x, 1.367, other ? 0.016 : -0.016);
    if (pane.visible && !other && last < 0.81 && g.stage === 0) contact.show(pane, g.previous, last, false);
    else contact.hide();
    if (!pane.visible) return;
    const t = other
      ? g.hush - 0.23
      : close
        ? g.age + 0.87
        : g.reply
          ? g.reply - 0.29
          : listening
            ? (g.gaze % 3.74) - 0.81
            : -1;
    times.set(
      t,
      t - (other ? 0.285 : 0.342),
      other ? t - 0.606 : target !== g.seat ? t - 0.72 : 9,
      other ? 9 : last,
    );
    strike.value = ramp(g.scare * 8) * ramp((1.32 - g.scare) * 1.8);
  };
}
function shopShutter(scene: T.Scene) {
  const kit = furnishing(1.389);
  const height = 0.116;
  for (let i = 0; i < 32; i++) {
    const y = (i + 0.5) * height;
    kit.cuboid(0, y, 0, 14.11, 0.117, 0.023, i % 3 === 0 ? 0x54706c : 0x53716a);
    kit.cuboid(0, y - 0.04, -0.029, 14.113, 0.047, 0.046, 0x67817c, 0, 0, 0.24);
    kit.cuboid(0, y - 0.056, -0.051, 14.1, 0.009, 0.022, 0x97ada2);
    kit.cuboid(0, y - 0.017, -0.038, 14.1, 0.007, 0.014, 0x2a3736);
  }
  kit.cuboid(0, 0.016, 0, 14.14, 0.076, 0.089, 0x273735);
  for (const x of [-4.6, 0, 4.6]) {
    kit.cuboid(x, 0.474, -0.046, 0.44, 0.197, 0.041, 0x3e4e49, 0.01);
    kit.cuboid(x, 0.476, -0.084, 0.288, 0.024, 0.041, 0xabbab4, 0.01);
    for (const s of [-1, 1]) kit.cuboid(x + 0.133 * s, 0.489, -0.063, 0.021, 0.061, 0.068, 0x7b8881);
  }
  const panels = new T.Mesh(kit.finish(), new T.MeshBasicMaterial({ vertexColors: true }));
  scene.add(panels);
  return (fraction: number) => {
    panels.visible = fraction > 0;
    if (panels.visible) panels.position.set(0, 3.375 - 3.386 * fraction + 0.009 * Math.sin(fraction * 71), -0.221);
  };
}
export function coffeeGlass(scene: T.Scene, camera: T.PerspectiveCamera) {
  const roll = shopShutter(scene);
  const rings = signalGlass(scene, camera);
  const stored = foldedRedUmbrella();
  stored.rotation.set(0.041, 0.531, -Math.PI + 0.135, "YXZ");
  stored.position.set(cafeRack.x - 0.041, 0.94, cafeRack.z);
  const umbrella = foldedRedUmbrella();
  const closed = grasp();
  const carried = new T.Group();
  carried.add(umbrella, closed);
  umbrella.rotation.set(-Math.PI * 0.614, 0.214, 0.621, "YXZ");
  umbrella.rotateY(0.55);
  const up = new T.Vector3(0, -1, 0).applyQuaternion(umbrella.quaternion);
  const side = up
    .clone()
    .cross(new T.Vector3(0, 0, 1))
    .normalize();
  closed.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side, up, side.clone().cross(up)));
  camera.add(carried);
  scene.add(stored, camera);
  const hoop = new T.Mesh(
    new T.TorusGeometry(0.14, 0.014, 8, 28),
    new T.MeshBasicMaterial({ color: 0xa07b42 }),
  );
  hoop.position.set(cafeRack.x, 0.406, cafeRack.z);
  hoop.rotation.x = Math.PI / 2;
  const leg = new T.Mesh(
    new T.CylinderGeometry(0.012, 0.017, 0.398, 9),
    new T.MeshBasicMaterial({ color: 0x324948 }),
  );
  const floor = new T.Mesh(new T.CylinderGeometry(0.15, 0.17, 0.034, 24), leg.material);
  floor.position.set(cafeRack.x, 0.024, cafeRack.z);
  scene.add(hoop, floor);
  for (let i = 0; i < 3; i++) {
    const rod = leg.clone();
    rod.position.set(
      cafeRack.x + 0.132 * Math.cos(i * 2.094),
      0.212,
      cafeRack.z + 0.132 * Math.sin(i * 2.094),
    );
    scene.add(rod);
  }
  return (g: CoffeeChapter) => {
    rings(g);
    roll(g.curtain);
    const drop = ramp(g.hang * 2.411);
    stored.visible = drop > 0.685 && !g.nextWeek;
    carried.visible = g.stage < 2 && drop < 0.983;
    const sway = Math.sin(g.step * 4.32) * g.speed;
    const c = Math.min(1, camera.aspect / 1.37);
    if (carried.visible) {
      carried.position.set(
        0.305 * c + 0.008 * sway,
        -0.231 + 0.013 * sway - 0.382 * drop,
        -0.43 + 0.023 * Math.sin(g.time),
      );
      carried.rotation.set(-0.041 + 0.042 * sway, -0.113, -0.104 - 0.064 * Math.sin(g.time * 0.73));
    }
  };
}
