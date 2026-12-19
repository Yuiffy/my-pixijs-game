import * as T from "three";
// eslint-disable-next-line import/extensions
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { half, paint, pi, plane, scene, vec } from "./art";
import { clamp, type Point } from "./plan";
import { curb, laundryPlan } from "./lanePlan";

const fur = 0xe98d43;
const dark = 0x9e461e;
const bib = 0xffe7be;
const pink = 0xdf886d;
const ebony = 0x221716;
const tabbyMaterial = new T.ShaderMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  vertexShader: `
    attribute float mark;
    varying float fur;
    varying vec3 wp,p,N,albedo;
    void main(){
      albedo=color;fur=mark;p=position;
      N=normalize(mat3(modelMatrix)*normal);
      wp=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }
  `,
  fragmentShader: `
    varying float fur;
    varying vec3 wp,p,N,albedo;
    void main(){
      vec3 n=normalize(N);
      vec3 eye=normalize(cameraPosition-wp);
      vec3 color=albedo;
      if(fur>.5){
        float stripe=fur<1.5?p.z*81.+3.46*sin(p.x*14.)-15.*p.y:(fur<2.5?p.x*182.-.22*sin(p.y*112.):p.z*97.+.8*sin(p.x*50.));
        float fade=fur<1.5?smoothstep(-.042,.099,p.y):fur<2.5?smoothstep(.014,.083,p.y):1.;
        color*=1.-.52*smoothstep(.2,.95,sin(stripe))*fade;
        float hairs=fract(sin(dot(floor(p*470.),vec3(5.711,33.49,72.27)))*26882.17);
        color*=.88+hairs*.15;
      }
      float face=max(.0,dot(n,eye));
      float sun=max(0.,dot(n,normalize(vec3(-.55,1.,.47))));
      color*=.45+.13*n.y+.4*sun+.28*face;
      color+=vec3(.97,.48,.21)*.124*pow(1.-face,3.)*max(0.,n.y+.32);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }
  `,
});

// Rigid markings, ears and whiskers travel with their bone. Merge each
// bone once so the whole cat only needs a small number of draw calls.
class Part {
  private items: T.BufferGeometry[] = [];
  private add(shape: T.BufferGeometry, tint: number, mark = 0) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    g.deleteAttribute("uv");
    const { count } = g.getAttribute("position");
    const colors = new T.BufferAttribute(new Float32Array(count * 3), 3);
    const c = new T.Color(tint);
    for (let i = 0; i < count; i++) colors.setXYZ(i, c.r, c.g, c.b);
    g.setAttribute("color", colors);
    g.setAttribute("mark", new T.BufferAttribute(new Float32Array(count).fill(mark), 1));
    this.items.push(g);
  }
  puff(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    mark = 0,
    roll = 0,
    xTilt = 0,
  ) {
    const seg = w + h + d > 0.35 ? 18 : w + h + d > 0.1 ? 12 : 8;
    const g = new T.SphereGeometry(0.5, seg, Math.ceil(seg * 0.72)).scale(w, h, d);
    g.rotateX(xTilt);
    g.rotateZ(roll);
    g.translate(x, y, z);
    this.add(g, color, mark);
  }
  ear(s: number, inside: boolean) {
    const corners = inside
      ? [
          [0.046, 0.069, 0.049],
          [0.092, 0.058, 0.045],
          [0.092, 0.132, 0.014],
        ]
      : [
          [0.022, 0.077, 0.044],
          [0.11, 0.039, 0.036],
          [0.095, 0.153, 0.001],
          [0.052, 0.061, -0.04],
          [0.106, 0.033, -0.032],
        ];
    const indices = inside ? [0, 1, 2] : [0, 1, 2, 0, 2, 3, 3, 2, 4, 1, 4, 2, 0, 3, 4, 0, 4, 1];
    const position = indices.flatMap((n) => [corners[n][0] * s, corners[n][1], corners[n][2]]);
    const shape = new T.BufferGeometry();
    shape.setAttribute("position", new T.Float32BufferAttribute(position, 3));
    shape.computeVertexNormals();
    this.add(shape, inside ? pink : dark);
  }
  line(points: number[][], r: number, c: number, mark = 0) {
    const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => vec(x, y, z)));
    this.add(new T.TubeGeometry(path, points.length * 2, r, mark ? 10 : 4), c, mark);
  }
  mesh(parent: T.Object3D, x = 0, y = 0, z = 0) {
    const geometry = mergeGeometries(this.items);
    const part = new T.Mesh(geometry, tabbyMaterial);
    part.position.set(x, y, z);
    parent.add(part);
    return part;
  }
}

function rig() {
  const root = new T.Group();
  root.name = "洗衣店的橘猫";
  scene.add(root);
  const body = new Part();
  body.puff(0, 0, -0.024, 0.263, 0.249, 0.424, fur, 1);
  body.puff(0, 0.037, 0.112, 0.225, 0.214, 0.223, fur, 1);
  body.puff(0, -0.008, 0.187, 0.161, 0.19, 0.13, bib);
  body.puff(0, -0.073, 0.016, 0.214, 0.105, 0.33, bib);
  for (const s of [-1, 1]) {
    body.puff(s * 0.094, -0.041, -0.102, 0.124, 0.221, 0.198, fur, 1, s * 0.09, 0.45);
    body.puff(s * 0.089, -0.14, -0.042, 0.083, 0.057, 0.132, bib);
  }
  const torso = body.mesh(root, 0, 0.17, 0);
  const fore = new Part();
  for (const s of [-1, 1]) {
    fore.puff(0.067 * s, -0.055, 0, 0.075, 0.168, 0.08, fur, 1, -s * 0.09, -0.33);
    fore.puff(0.067 * s, -0.11, 0.026, 0.071, 0.071, 0.095, bib);
    fore.puff(0.067 * s, -0.121, 0.053, 0.08, 0.048, 0.104, bib);
  }
  const feet = fore.mesh(torso, 0, -0.024, 0.113);
  const face = new Part();
  face.puff(0, 0, 0, 0.229, 0.195, 0.206, fur, 2);
  face.puff(0, -0.059, 0.066, 0.138, 0.084, 0.077, bib);
  face.puff(0, -0.017, 0.089, 0.045, 0.069, 0.043, bib);
  face.puff(0, -0.026, 0.124, 0.038, 0.022, 0.017, 0xba6350);
  for (const s of [-1, 1]) {
    face.ear(s, false);
    face.ear(s, true);
    face.puff(0.031 * s, -0.047, 0.095, 0.079, 0.053, 0.056, bib);
    face.puff(0.082 * s, -0.019, 0.053, 0.066, 0.084, 0.042, fur, 2);
    for (let j = 0; j < 2; j++) {
      const h = 0.019 * j;
      face.line(
        [
          [s * 0.099, -0.007 - h, 0.056],
          [s * 0.092, -0.011 - h, 0.067],
          [s * 0.079, -0.011 - h, 0.084],
        ],
        0.0047,
        dark,
      );
    }
    for (let j = 0; j < 3; j++) {
      const dy = -0.027 - 0.012 * j;
      face.line(
        [
          [s * 0.042, dy, 0.121],
          [s * 0.093, dy - 0.005 * j, 0.127],
          [s * (0.159 + 0.019 * j), dy - 0.017 * j, 0.115],
        ],
        0.00092,
        bib,
      );
    }
    face.line(
      [
        [0, -0.031, 0.121],
        [0, -0.05, 0.121],
        [s * 0.018, -0.061, 0.118],
        [s * 0.033, -0.056, 0.119],
      ],
      0.0028,
      ebony,
    );
  }
  const head = face.mesh(torso, 0, 0.096, 0.18);
  const gaze = new Part();
  for (const s of [-1, 1]) {
    gaze.puff(s * 0.047, 0, 0.082, 0.046, 0.044, 0.03, ebony, 0, s * 0.17);
    gaze.puff(s * 0.046, 0, 0.089, 0.036, 0.035, 0.027, 0xb6c783);
    gaze.puff(s * 0.044, 0, 0.094, 0.023, 0.035, 0.025, 0x171819);
    gaze.puff(s * 0.044 - 0.004, 0.007, 0.106, 0.009, 0.01, 0.005, 0xfff8e6);
    gaze.puff(s * 0.05, 0.022, 0.076, 0.044, 0.007, 0.016, dark, 0, s * 0.21);
  }
  const eyes = gaze.mesh(head, 0, 0.009, 0);
  const brush = new Part();
  brush.line(
    [
      [0, 0, 0],
      [0.084, -0.015, -0.085],
      [0.176, -0.057, -0.046],
      [0.207, -0.084, 0.109],
      [0.191, -0.103, 0.222],
      [0.149, -0.101, 0.291],
    ],
    0.026,
    fur,
    3,
  );
  brush.puff(0.148, -0.101, 0.293, 0.052, 0.053, 0.054, bib);
  const tail = brush.mesh(torso, 0, -0.017, -0.172);
  return { root, torso, feet, head, eyes, tail };
}

const smooth = (n: number) => {
  const v = clamp(n);
  return v * v * (3 - 2 * v);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function alleyCat() {
  const { root, torso, feet, head, eyes, tail } = rig();
  const { carton, linen } = laundryPlan;
  const shade = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#100807ed");
    g.addColorStop(0.39, "#250e0bb0");
    g.addColorStop(0.72, "#1d101046");
    g.addColorStop(1, "#160d0400");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const contact = new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false });
  const mat = plane(contact, carton.x, curb + 0.181, carton.z, 0.604, 0.413, 0, 0, -half);
  let started = false;
  let previous = false;
  let elapsed = 0;
  return (clock: number, dt: number, active: boolean, player?: Point) => {
    if (!started || previous !== active) elapsed = active && !started ? 10 : 0;
    if (active) elapsed += dt;
    previous = active;
    started = true;
    const distance = player ? Math.hypot(player.x - linen.x, player.z - linen.z) : 3;
    root.visible = distance < 13;
    mat.visible = root.visible;
    if (!root.visible) return;
    const t = elapsed;
    const alert = smooth(t / 0.21);
    const turn = smooth((t - 0.21) / 0.61);
    const compress = smooth((t - 0.76) / 0.23) - smooth((t - 0.99) / 0.12);
    const jump = clamp((t - 0.99) / 0.67);
    const spring = 4 * jump * (1 - jump);
    const land = smooth((t - 1.52) / 0.14) - smooth((t - 1.66) / 0.36);
    const faceBack = smooth((t - 1.91) / 0.75);
    const nap = smooth((t - 3.12) / 1.26);
    const y = curb + lerp(0.176, 1.038, jump) + spring * 0.509;
    const x = lerp(carton.x, linen.x, jump);
    const z = carton.z - 0.044 * spring;
    const yaw = -pi * 0.55 + (turn - faceBack) * pi * 1.05;
    root.position.set(x, y, z);
    root.rotation.y = yaw;
    mat.position.set(jump < 0.5 ? carton.x : linen.x, curb + (jump < 0.5 ? 0.183 : 1.041), z);
    contact.opacity = 0.84 * (1 - spring);
    const cold = 1 - alert;
    const shake = cold * Math.sin(clock * 53) * 0.0023;
    const breath = 0.004 * Math.sin(clock * 3.29);
    torso.position.y =
      0.17 +
      breath +
      shake -
      0.042 * cold -
      0.052 * compress -
      0.032 * land -
      0.047 * nap +
      0.023 * spring;
    torso.scale.set(
      1 + 0.032 * compress,
      0.999 - 0.126 * cold - 0.176 * nap - 0.13 * compress,
      1 + 0.14 * spring,
    );
    torso.rotation.x = spring * (jump - 0.58) * 1.19;
    feet.rotation.x = -0.98 * spring - 0.5 * nap;
    feet.position.z = 0.114 + 0.042 * spring + 0.014 * nap;
    const direction = player ? Math.atan2(player.x - x, player.z - z) : yaw;
    const offset = Math.atan2(Math.sin(direction - yaw), Math.cos(direction - yaw));
    const look = clamp(offset, -0.72, 0.72) * (1 - turn + faceBack);
    const glance = nap * smooth((Math.sin(clock * 0.71) - 0.1) / 0.54) * clamp(1.3 - distance * 0.22);
    head.rotation.y =
      look * (1 - nap + glance) + 0.106 * Math.sin(clock * 1.52) + 0.74 * nap * (1 - glance);
    head.rotation.x =
      -0.091 -
      0.211 * alert +
      0.22 * spring +
      0.716 * nap -
      0.437 * glance +
      0.039 * Math.sin(clock * 1.41);
    head.rotation.z = 0.085 * Math.sin(clock * 1.03) + 0.17 * nap;
    head.position.y =
      0.099 + 0.054 * alert - 0.117 * nap + 0.059 * glance + 0.003 * Math.cos(clock * 3.64);
    const blink = smooth((Math.sin(clock * 1.672) - 0.957) * 27);
    eyes.scale.y = Math.max(0.043, (1 - blink) * (1 - nap * 0.993 + glance * 0.74));
    tail.rotation.y = 0.162 * Math.sin(clock * 2.27) + spring * 0.73;
    tail.rotation.z = 0.21 + 0.136 * Math.sin(clock * 1.88) + spring * 0.49;
  };
}
