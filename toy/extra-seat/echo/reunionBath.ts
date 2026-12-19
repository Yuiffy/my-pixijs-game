import * as T from "three";
import { box, glow, half, paint, pi, plane, scene, vec } from "./art";
import { clamp } from "./plan";
import {
  coal,
  cord,
  dice,
  grain,
  gradient,
  haze,
  metal,
  pick,
  range,
  unlit,
  type ReunionFrame,
} from "./reunionCraft";
import { reunionActions } from "./reunionPlan";

function fade(t: number, a: number, b: number) {
  const q = clamp((t - a) / (b - a));
  return q * q * (3 - 2 * q);
}
function foggedGlass(group: T.Group) {
  const mist = unlit(
    256,
    256,
    (c, w, h) => {
      c.beginPath();
      c.arc(128, 128, 126, 0, 2 * pi);
      c.clip();
      haze(c, 126, 218, 182, "#dbf4fb9b");
      haze(c, 189, 174, 113, "#eaf9fe7a");
      for (let n = 0; n < 185; n++) {
        const x = dice() * w;
        const y = range(88, h);
        c.fillStyle = "#15263130";
        c.fillRect(x, y, 1.84, range(0.7, 4));
        c.fillStyle = "#f7f8e572";
        c.fillRect(x + 0.8, y, 1, 1.21);
      }
    },
    true,
  );
  const fog = plane(mist, -0.183, 1.647, 0, 0.831, 0.831, half, 0, 0, group);
  fog.renderOrder = 2;
  return mist;
}
function tapWater() {
  const group = new T.Group();
  group.name = "203 · 洗脸";
  group.position.set(96.389, 0, reunionActions.sink.z);
  scene.add(group);
  const frost = foggedGlass(group);
  const stream = unlit(
    64,
    128,
    (c, w, h) => {
      gradient(c, 0, 0, w, h, [
        "#bde6edb0",
        "#eff8ffed",
        "#abc8c9c3",
        "#d5f1ead8",
        "#e2ffefc9",
      ]);
      for (let i = 0; i < 15; i++) {
        c.fillStyle = "#fdffff81";
        c.fillRect(dice() * w, dice() * h, range(1, 4), range(9, 38));
      }
    },
    true,
  );
  stream.map!.wrapT = T.RepeatWrapping;
  const jet = new T.Mesh(
    new T.CylinderGeometry(0.0071, 0.011, 0.143, 10, 1, true),
    stream,
  );
  group.add(jet);
  const water = unlit(
    192,
    192,
    (c, w, h) => {
      gradient(c, 0, 0, w, h, [
        "#7aacae96",
        "#abceccee",
        "#8eb3b4d7",
        "#52787aa6",
      ]);
      haze(c, 47, 96, 72, "#f1ffffe9");
      for (let i = 0; i < 184; i++) {
        c.beginPath();
        c.arc(range(8, 122), range(13, 179), range(0.7, 3.5), 0.5, 5.67);
        c.strokeStyle = "#ffffff8c";
        c.lineWidth = 1.2;
        c.stroke();
      }
    },
    true,
  );
  const pool = new T.Mesh(new T.CircleGeometry(0.164, 32), water);
  pool.rotation.x = -half;
  group.add(pool);
  const ripples = Array.from({ length: 2 }, () => {
    const ring = new T.Mesh(
      new T.TorusGeometry(1, 0.022, 4, 28),
      new T.MeshBasicMaterial({
        color: 0xf3ffff,
        transparent: true,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -half;
    group.add(ring);
    return ring;
  });
  const bead = new T.InstancedMesh(
    new T.SphereGeometry(1, 7, 4),
    new T.MeshBasicMaterial({ color: 0xcfeced }),
    18,
  );
  bead.boundingSphere = new T.Sphere(vec(0.027, 0.95, 0), 0.257);
  group.add(bead);
  const droplet = new T.Object3D();
  const plume = paint(128, 128, (c) => {
    for (let j = 0; j < 31; j++) {
      haze(c, range(29, 96), range(21, 101), range(13, 38), "#efefef24");
    }
  });
  const vapour = Array.from({ length: 3 }, () => {
    const puff = new T.Sprite(
      new T.SpriteMaterial({
        map: plume,
        depthWrite: false,
        transparent: true,
        color: 0xcaebec,
      }),
    );
    group.add(puff);
    return puff;
  });
  return (t: number, left: number) => {
    group.visible = left > 0;
    if (!group.visible) return;
    const age = 3 - left;
    const on = fade(age, 0, 0.121) * fade(left, 0, 0.223);
    const wet = fade(age, 0.07, 0.426) * fade(left, 0, 0.366);
    const y = 0.911 + 0.018 * wet;
    jet.scale.set(Math.sqrt(on), on, Math.sqrt(on));
    jet.position.y = 1.052 - 0.071 * on;
    stream.map!.offset.y = t * 2.071;
    stream.opacity = on;
    pool.position.set(0.086, y, 0);
    pool.scale.setScalar(0.49 + 0.435 * wet);
    water.opacity = 0.895 * wet;
    frost.opacity = fade(age, 0.5, 1.67) * fade(left, 0, 0.88) * 0.826;
    ripples.forEach((ring, i) => {
      const a = (t * 3.78 + 0.5 * i) % 1;
      ring.position.set(0.013 + 0.052 * a, y + 0.0021, 0);
      ring.scale.setScalar(0.016 + 0.091 * a);
      ring.material.opacity = (1 - a) * 0.8 * wet;
    });
    for (let i = 0; i < bead.count; i++) {
      const a = (t * (2.97 + Math.sin(i) * 0.48) + 0.319 * i) % 1;
      const angle = 2.399 * i;
      const r = (0.044 + 0.036 * Math.cos(i * 0.791)) * a;
      const size = on * (0.0016 + 0.0016 * (i % 3) * 0.5);
      droplet.position.set(
        0.013 + r * Math.sin(angle) + a * 0.037,
        y + 0.263 * a * (1 - a),
        r * Math.cos(angle),
      );
      droplet.scale.set(size, size * (1 + Math.abs(1 - 2 * a)), size);
      droplet.updateMatrix();
      bead.setMatrixAt(i, droplet.matrix);
    }
    bead.instanceMatrix.needsUpdate = true;
    vapour.forEach((puff, i) => {
      const f = (t * 0.751 + 0.333 * i) % 1;
      const w = 0.175 + 0.314 * f;
      puff.position.set(
        0.073 + 0.034 * Math.sin(2 * t + i),
        0.976 + 0.464 * f,
        0.054 * Math.sin(3 * t + i),
      );
      puff.scale.set(w, w * 1.129, 1);
      puff.material.opacity = 0.27 * wet * Math.sin(f * pi);
      puff.material.rotation = i * 0.67 + f * 0.66;
    });
  };
}

function washerWindow() {
  const cloth = paint(256, 256, (c, w, h) => {
    gradient(c, 0, 0, w, h, ["#29393d", "#0b1417", "#2e4146"], true);
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = i % 2 ? "#bfd8db5c" : "#273d44";
      c.lineWidth = 5;
      c.beginPath();
      c.arc(128, 128, 105 + i * 6, 0, pi * 2);
      c.stroke();
    }
    for (let i = 0; i < 22; i++) {
      const x = range(23, 218);
      const y = range(136, 237);
      c.save();
      c.translate(x, y);
      c.rotate(range(-1, 1));
      const r = range(34, 89);
      const b = range(12, 39);
      const fill = pick([
        "#717e84",
        "#3f606e",
        "#546f79",
        "#9a916e",
        "#7e4337",
        "#c6c9b0",
      ]);
      const g = c.createLinearGradient(0, -b, 0, b);
      g.addColorStop(0, "#233137");
      g.addColorStop(0.4, fill);
      g.addColorStop(1, "#1b2a30");
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(0, 0, r, b, 0, 0, pi * 2);
      c.fill();
      c.strokeStyle = "#d1e2d629";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-r * 0.83, -b * 0.43);
      c.quadraticCurveTo(0, -b * 1.17, r * 0.83, b * 0.26);
      c.stroke();
      c.restore();
    }
    grain(c, w, h, 8900, 0.148);
  });
  const m = new T.MeshBasicMaterial({ map: cloth });
  const phase = { value: 0 };
  const level = { value: -0.15 };
  const clock = { value: 0 };
  // The clothes rotate behind a stationary glass reflection. Water stays
  // horizontal as the motor reverses, then runs out before the final spin.
  m.customProgramCacheKey = () => "203-drum";
  m.onBeforeCompile = (shader) => {
    shader.uniforms.washerTurn = phase;
    shader.uniforms.washerFill = level;
    shader.uniforms.washerT = clock;
    shader.fragmentShader = `uniform float washerTurn,washerFill,washerT;\n${shader.fragmentShader.replace(
      "#include <map_fragment>",
      `
      vec2 q=vMapUv-.5;
      float a=cos(washerTurn), b=sin(washerTurn);
      vec2 clothAt=mat2(a,b,-b,a)*q+.5;
      vec3 threads=texture2D(map,clothAt).rgb;
      float r=length(q);
      float wave=.023*sin(9.*q.x+washerT*5.8)+.008*sin(q.x*27.-washerT*8.);
      float water=washerFill+wave-vMapUv.y;
      float foam=(1.-smoothstep(.002,.024,abs(water)))*(.5+.45*sin(q.x*74.+washerT*8.));
      threads=mix(threads,vec3(.11,.24,.28),.51*smoothstep(-.011,.012,water));
      threads+=foam*vec3(.47,.6,.58);
      float ray=dot(q,vec2(.87,-.49));
      float strip=1.-smoothstep(.016,.046,abs(ray+.22));
      float edge=smoothstep(.368,.491,r);
      threads*=1.-.63*edge;
      threads+=vec3(.6,.78,.86)*(.12*strip+.057*(1.-smoothstep(.004,.016,abs(ray+.31)))+.035*edge);
      diffuseColor.rgb*=threads;
    `,
    )}`;
  };
  const face = new T.Mesh(new T.CircleGeometry(0.19, 48), m);
  face.rotation.y = half;
  face.position.set(96.864, 0.428, reunionActions.washer.z);
  scene.add(face);
  return (t: number, remaining: number) => {
    const age = 12 - remaining;
    phase.value =
      2 *
      pi *
      (0.779 * fade(age, 0.4, 4.179) -
        0.779 * fade(age, 4.39, 8.27) +
        3 * fade(age, 8.47, 11.95));
    level.value =
      -0.079 + 0.527 * fade(age, 0.07, 1.642) * fade(remaining, 1.38, 4.34);
    clock.value = t;
  };
}
function display() {
  const x = reunionActions.washer.x + 0.003;
  const z = reunionActions.washer.z + 0.166;
  // One texture contains the thirteen display states. A second boundary
  // changes only its UV offset, never allocates another canvas.
  const lcd = unlit(224, 13 * 96, (c, w) => {
    c.fillStyle = "#111e20";
    c.fillRect(0, 0, w, 13 * 96);
    c.font = 'bold 52px "Consolas","Microsoft YaHei",monospace';
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i <= 12; i++) {
      const y = i * 96;
      c.fillStyle = i ? "#92f2ef" : "#739793";
      c.fillText(
        i ? `0:${String(i).padStart(2, "0")}` : "待 机",
        w * 0.5,
        y + 39,
        178,
      );
      for (let j = 0; j < 5; j++) {
        c.fillStyle = i && j < Math.ceil(i / 2.4) ? "#84e8d1" : "#34484a";
        c.fillRect(18 + 39 * j, y + 75, 31, 8);
      }
    }
  });
  lcd.map!.repeat.set(1, 1 / 13);
  plane(lcd, x, 0.763, z, 0.193, 0.094, half);
  const led = glow(x + 0.016, 0.783, z - 0.023, 0xa6ffdf, 0.273, 0.12, 0.317);
  return (left: number) => {
    lcd.map!.offset.y = (12 - Math.ceil(clamp(left, 0, 12))) / 13;
    led.visible = left > 0;
  };
}
function drain() {
  const x = 96.877;
  const z = 1.429;
  box(x, 0.035, z, 0.184, 0.011, 0.169, metal);
  for (let i = -3; i <= 3; i++) {
    box(x + i * 0.022, 0.043, z, 0.011, 0.007, 0.127, coal);
  }
  cord(
    0.022,
    metal,
    [
      [x - 0.187, 0.138, z + 0.06],
      [x - 0.098, 0.143, z - 0.041],
      [x - 0.007, 0.107, z],
      [x, 0.077, z],
    ],
    7,
  );
  const m = unlit(
    96,
    96,
    (c) => {
      haze(c, 48, 48, 46, "#a8e0fb8d");
      for (let k = 0; k < 67; k++) {
        c.strokeStyle = "#c8edf5a4";
        c.lineWidth = 1.13;
        c.beginPath();
        c.arc(range(28, 69), range(29, 72), range(0.53, 6.41), 0.5, 4.98);
        c.stroke();
      }
    },
    true,
  );
  const pool = plane(m, x, 0.048, z, 0.182, 0.182, 0, 0, -half);
  const flow = new T.Mesh(
    new T.CylinderGeometry(0.017, 0.026, 0.033, 8, 1, true),
    new T.MeshBasicMaterial({
      color: 0xb3e4ec,
      transparent: true,
      depthWrite: false,
      opacity: 0.66,
    }),
  );
  flow.position.set(x, 0.061, z);
  scene.add(flow);
  return (t: number, left: number) => {
    const wet = fade(left, 0.69, 1.39) * (1 - fade(left, 3.73, 4.54));
    pool.visible = wet > 0;
    flow.visible = pool.visible;
    m.opacity = wet;
    flow.material.opacity = wet * (0.64 + 0.111 * Math.sin(t * 25));
    pool.scale.setScalar(0.714 + 0.253 * wet + 0.047 * Math.sin(14 * t));
    pool.rotation.z = t * 3.1;
  };
}
export function bathActions(): ReunionFrame {
  const runWater = tapWater();
  const drum = washerWindow();
  const lcd = display();
  const empty = drain();
  return (clock, _progress, _second, _z, state) => {
    const remaining = state?.washer || 0;
    runWater(clock, state?.sink || 0);
    drum(clock, remaining);
    lcd(remaining);
    empty(clock, remaining);
  };
}
