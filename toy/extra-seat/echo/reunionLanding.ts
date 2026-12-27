import * as T from "three";
import { paint, pi, plane, scene } from "./art";
import { gradient, unlit } from "./reunionCraft";

// Light through the stippled transom glass. A slow pass behind the bars
// lingers longer the second time the same corridor is visited.
function scatter(i: number) {
  const h = Math.sin(i * 73.37 + 0.315) * 17291.512;
  return h - Math.floor(h);
}
const transom = () => paint(320, 128, (c, w, h) => {
  gradient(c, 0, 0, w, h, [
    "#797979",
    "#c9c9c9",
    "#ababab",
    "#dbdbdb",
    "#858585",
  ]);
  gradient(
    c,
    0,
    0,
    w,
    h,
    ["#24201bcf", "#48432f00", "#57504717", "#1e24265c"],
    true,
  );
  for (let i = 0; i < 4200; i++) {
    const x = scatter(i) * w;
    const y = scatter(i + 5000) * h;
    c.fillStyle = i % 2 ? "#27252830" : "#f1f5ff2c";
    c.fillRect(x, y, 1.53 + Math.sin(i), 1.42 + Math.cos(i * 4));
  }
});
let pebbled: T.CanvasTexture | undefined;
export function frostedPane(x: number, z: number, yaw: number, room: number) {
  pebbled ??= transom();
  const amber = room === 202 || room === 207;
  const bulb = amber ? 0xffb66a : 0x64969d;
  const m = new T.MeshBasicMaterial({ map: pebbled, color: bulb });
  const shadow = { value: new T.Vector3() };
  m.customProgramCacheKey = () => "reunion-door-light";
  m.onBeforeCompile = (shader) => {
    shader.uniforms.passer = shadow;
    shader.fragmentShader = `uniform vec3 passer;\n${shader.fragmentShader.replace(
      "#include <map_fragment>",
      `
    #include <map_fragment>
    // Shadow is behind the glass. The blurred penumbra and the stippling
    // both become more apparent when somebody stops by the door.
    vec2 f=(vMapUv-vec2(passer.x,passer.y))*vec2(2.86,1.);
    float ripple=(sampledDiffuseColor.g-.45)*.066;
    float head=length(f*vec2(1.,.848))-.322;
    float hair=length((f-vec2(-.225,.165))*vec2(1.,1.17))-.156;
    float nose=length((f-vec2(.286,-.045))*vec2(.76,1.))*1.14-.069;
    float neck=length((f+vec2(.064,.339))*vec2(1.,.56))-.164;
    float coat=length((f+vec2(.11,.853))*vec2(.723,1.))-.44;
    float d=min(min(min(head,nose),hair),min(neck,coat));
    float mask=1.-smoothstep(-passer.z,passer.z,d+ripple);
    diffuseColor.rgb*=1.-.925*mask;
  `,
    )}`;
  };
  plane(m, x, 1.55, z, 0.839, 0.279, yaw);
  const phase = 0.93 * room;
  return (time: number, second: boolean) => {
    const drift = time * (amber ? 0.544 : 0.382) + phase;
    const t = Math.sin(drift);
    const stop = second ? t * t * t : t;
    shadow.value.set(
      0.5 + 0.856 * stop,
      0.65 + 0.037 * Math.sin(drift * 6),
      second ? 0.112 : 0.216,
    );
    m.color.setHex(second ? (amber ? 0x98b6bc : 0x77949b) : bulb);
    m.color.multiplyScalar(
      (amber ? 0.566 : 0.312) * (0.96 + 0.036 * Math.sin(2.05 * drift)),
    );
  };
}

function tread() {
  const m = unlit(
    576,
    256,
    (c) => {
      const shape = new Path2D(
        "M39 33Q46 10 77 13C121 12 120 67 107 103Q101 121 91 140Q75 159 58 142Q23 111 39 33ZM52 172Q78 164 99 175C114 222 96 250 67 239Q37 237 52 172Z",
      );
      for (let k = 0; k < 4; k++) {
        c.save();
        c.translate(k * 144, 0);
        c.lineWidth = 3.1;
        c.strokeStyle = "#76969170";
        c.stroke(shape);
        c.save();
        c.clip(shape);
        gradient(
          c,
          0,
          0,
          144,
          256,
          ["#729ca689", "#0b1e23de", "#071113a1", "#87b6bc5d", "#08151bd2"],
          true,
        );
        c.lineWidth = 3.4;
        for (let j = 0; j < 20; j++) {
          c.strokeStyle = j % 2 ? "#8db7bf4e" : "#0617217c";
          c.beginPath();
          c.moveTo(25, j * 12 + 12);
          c.lineTo(64, j * 12 + 25);
          c.lineTo(117, j * 12 + 3);
          c.stroke();
        }
        c.restore();
        // Dry islands interrupt the tread, while stray rain beads refract its edge.
        c.globalCompositeOperation = "destination-out";
        for (let j = 0; j < 410; j++) {
          const seed = k * 931 + j;
          c.fillStyle = j % 2 ? "#0005" : "#0009";
          c.beginPath();
          c.arc(
            22 + scatter(seed) * 104,
            251 * scatter(seed + 5000),
            0.8 + scatter(seed + 2500) ** 8 * 6.1,
            0,
            2 * pi,
          );
          c.fill();
        }
        c.globalCompositeOperation = "source-over";
        for (let j = 0; j < 61; j++) {
          const i = j + k * 77;
          const x = 71 + 62 * Math.sin(2.728 * i);
          const y = 130 + 112 * Math.cos(3.211 * i);
          c.fillStyle = i % 3 ? "#84adb481" : "#121e267d";
          c.beginPath();
          c.arc(x, y, 0.86 + (i % 4) * 0.72, 0, 2 * pi);
          c.fill();
        }
        c.restore();
      }
    },
    true,
  );
  m.vertexColors = true;
  return m;
}
// One batch for the full trail. Each left print uses the mirrored tread.
// The soles dry on the way to the lift, then become wet again at the terrace.
export function rainTracks() {
  const positions: number[] = [];
  const indices: number[] = [];
  const uv: number[] = [];
  const tint: number[] = [];
  function run(points: number[][]) {
    points.forEach(([x, z, damp], i) => {
      const side = i % 2 ? 1 : -1;
      const [xx, zz] = points[i + 1] || [x, z + 0.6];
      const a = Math.atan2(xx - x, zz - z) + side * 0.105;
      const b = Math.sin(a);
      const d = Math.cos(a);
      const base = positions.length / 3;
      const variant = Math.floor(4 * scatter(z));
      for (const sy of [-1, 1]) {
        for (const sx of [-1, 1]) {
          const u = 0.113 * side + 0.093 * sx;
          const v = 0.156 * sy;
          positions.push(x + u * d + v * b, 0.0195, z + v * d - u * b);
          uv.push((variant + (1 + sx * side) * 0.5) * 0.25, (1 + sy) * 0.5);
          tint.push(0.73, 0.91, 0.97, damp);
        }
      }
      indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    });
  }
  run([
    [100, 7.68, 0.83],
    [99.95, 8.31, 0.78],
    [99.913, 8.99, 0.64],
    [99.932, 9.606, 0.68],
    [100, 10.29, 0.38],
    [100.033, 10.91, 0.24],
  ]);
  run([
    [99.973, 13.66, 0.48],
    [100, 14.29, 0.42],
    [100.17, 14.94, 0.38],
    [100.543, 15.432, 0.26],
    [101.151, 15.813, 0.18],
    [101.692, 15.956, 0.11],
  ]);
  run([
    [100.016, 38.47, 0.17],
    [99.949, 39.11, 0.29],
    [99.82, 39.78, 0.42],
    [99.793, 40.414, 0.39],
    [99.864, 41.076, 0.55],
    [99.974, 41.743, 0.67],
    [100.106, 42.26, 0.68],
    [100.178, 42.884, 0.73],
    [100.173, 43.539, 0.82],
    [100.13, 44.206, 0.82],
    [100.08, 44.806, 0.88],
    [99.985, 45.411, 0.89],
  ]);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new T.Float32BufferAttribute(tint, 4));
  g.setIndex(indices);
  const trail = new T.Mesh(g, tread());
  trail.name = "第二回 · 雨痕";
  scene.add(trail);
  return trail;
}
