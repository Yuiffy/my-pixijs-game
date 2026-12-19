import { InsideSectors, throughDoors } from "./insideSight";
import * as T from "three";
import {
  box,
  fixed,
  paint,
  bright,
  glow,
  half,
  label,
  light,
  pi,
  piece,
  plane,
  scene,
  tube,
} from "./art";
import { cast } from "./cast";
import { block, walls } from "./plan";
import type { Play } from "./play";

const base = -7.2;
const steel = 0x99abaa;
export function blackOut() {
  const sectors = new InsideSectors();
  const ride = sectors.collect("car", [-18.35, 18.35, 73.05, 76.95], coach);
  return (p: Play) => ride(p, sectors.update(p));
}
function coach() {
  const grips: T.Vector3[] = [];
  const passage = trainGlass();
  const map = stripMap();
  const seats = [-16, -12, -9, -6, -3, 0, 3, 6, 9, 12, 16];
  for (const s of [-1, 1]) {
    trimCar(s);
    const z = 75 + s * 1.47;
    tube(
      -17.95,
      base + 2.34,
      75 + s * 0.82,
      17.95,
      base + 2.34,
      75 + s * 0.82,
      0.038,
      steel,
    );
    for (let j = -17; j < 18; j++) {
      const x = j + 0.35;
      if (Math.abs(x + s * 14) < 1.78) continue;
      box(x, base + 0.45, z, 0.965, 0.15, 0.73, 0x527889);
      box(
        x,
        base + 0.82,
        z + 0.27 * s,
        0.971,
        0.67,
        0.1,
        0x678991,
        5,
        0,
        0,
        s * 0.14,
      );
      seatShell(x, s);
      block(x - 0.5, x + 0.5, z - 0.36, z + 0.36, 1.12);
      tube(
        x,
        base + 2.34,
        75 + s * 0.82,
        x,
        base + 2.04,
        75 + s * 0.82,
        0.026,
        0x25484e,
      );
      grips.push(new T.Vector3(x, base + 1.99, 75 + s * 0.82));
    }
    for (const x of [-16, -11, -6, -3, 3, 6, 11, 16]) {
      tube(x, base, 75 + s * 0.99, x, base + 2.87, 75 + s * 0.99, 0.034, steel);
      if (Math.abs(x + s * 14) > 2.6) {
        box(x, base + 2.44, 75 + s * 1.86, 2.74, 0.469, 0.051, 0x375352);
        plane(map, x, base + 2.44, 75 + s * 1.83, 2.69, 0.42, s > 0 ? pi : 0);
      }
    }
  }
  const sway = straps(grips);
  for (const x of seats) light(x, base + 2.81, 75, 0xd7e7f2, 2.45);
  const monitors = [9, 0, -9].map((x, i) => {
    const passenger = cast("commuter", [2, 5, 8][i]);
    const { root } = passenger;
    root.position.set(x, base + 0.036, 76.417);
    root.rotation.y = pi;
    root.scale.setScalar(1.063);
    scene.add(root);
    block(x - 0.38, x + 0.38, 75.58, 76.24, 1.57);
    const glare = glow(x, base + 1.46, 76.012, 0xff2b1a, 1.7, 0.61, 0.85);
    const mat = new T.MeshBasicMaterial({
      color: 0xff2613,
      opacity: 0.46,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
    const area = plane(mat, x, base + 0.034, 75, 5.04, 3.84, 0, 0, -half);
    const grid = [-1, 1].map((s) => piece(
        scene,
        bright(0xff4938),
        x + s * 2.52,
        base + 0.048,
        75,
        0.036,
        0.032,
        3.81,
      ),);
    const cone = new T.Mesh(
      new T.BufferGeometry(),
      new T.MeshBasicMaterial({
        color: 0xff412a,
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
        opacity: 0.103,
        blending: T.AdditiveBlending,
      }),
    );
    const vertices = new T.BufferAttribute(new Float32Array(9), 3);
    cone.geometry.setAttribute("position", vertices);
    cone.frustumCulled = false;
    scene.add(cone);
    return { passenger, glare, area, grid, cone, vertices };
  });
  for (const x of [-4.55, 4.55, 14]) {
    label(
      x,
      base + 1.62,
      76.792,
      2.78,
      0.94,
      pi,
      "红光内请勿停留",
      "过车时熄灯　·　视线追随响声",
      "#441619",
      "#ffd6b9",
    );
  }
  const wash = plane(
    new T.MeshBasicMaterial({
      color: 0x4af9e9,
      blending: T.AdditiveBlending,
      opacity: 0.18,
      transparent: true,
    }),
    0,
    base + 0.026,
    75,
    35.9,
    3.92,
    0,
    0,
    -half,
  );
  return (p: Play, active: boolean) => {
    if (active) {
      passage(p);
      sway(p);
    }
    wash.visible = !!p.lightsOut;
    monitors.forEach(({ passenger, glare, area, grid, cone, vertices }, i) => {
      const { x, focus } = p.gaze[i];
      const on = !p.lightsOut;
      passenger.root.visible = active;
      if (!active) return;
      for (const o of [glare, area, cone, ...grid]) o.visible = on;
      passenger.update({
        time: p.clock,
        seated: 1,
        targetYaw: -Math.atan2(focus - x, 1.47),
        targetPitch: on ? 0.093 : 0.865,
        light: on ? 0.653 : 0.196,
        warm: on ? -0.43 : -0.876,
        alarm: on ? 1 : 0,
        distance: Math.hypot(p.x - x, p.z - 76.417),
      });
      // The cone originates between the eyes. The floor marker retains the
      // exact centre and 2.52 m half-width used by the detection logic.
      passenger.eyes.getWorldPosition(glare.position);
      // Keep the entire red floor zone legible through an open door even
      // when the passenger projecting it is behind the opaque side wall.
      passenger.root.visible = throughDoors(
        p,
        x - 0.558,
        x + 0.558,
        75.564,
        76.812,
      );
      glare.visible = on && passenger.root.visible;
      glare.position.z -= 0.013;
      glare.material.opacity = 0.728 + 0.07 * Math.sin(6.1 * p.clock + i);
      area.position.x = focus;
      grid[0].position.x = focus - 2.52;
      grid[1].position.x = focus + 2.52;
      vertices.setXYZ(0, glare.position.x, glare.position.y, glare.position.z);
      vertices.setXYZ(1, focus - 2.5, base + 0.09, 73.26);
      vertices.setXYZ(2, focus + 2.5, base + 0.09, 73.26);
      vertices.needsUpdate = true;
    });
  };
}

// The metalwork and the seat shell go into the existing static batches.
// The original box underneath each shell still defines its collision shape.
function seatShell(x: number, s: number) {
  const rows = [
    [1.142, 0.421],
    [1.099, 0.442],
    [1.091, 0.491],
    [1.109, 0.536],
    [1.167, 0.544],
    [1.293, 0.541],
    [1.526, 0.539],
    [1.591, 0.545],
    [1.616, 0.582],
    [1.627, 0.699],
    [1.66, 0.907],
    [1.688, 1.091],
    [1.704, 1.142],
    [1.737, 1.161],
    [1.794, 1.161],
  ];
  const g = new T.PlaneGeometry(0.957, 1, 9, rows.length - 1);
  const v = g.getAttribute("position");
  for (let k = 0; k < v.count; k++) {
    const dx = v.getX(k);
    const i = Math.round((0.5 - s * v.getY(k)) * (rows.length - 1));
    const edge = Math.min(1, Math.abs(dx / 0.477)) ** 4;
    const lip =
      0.023 * edge * Math.min(1, i * 0.5, (rows.length - 1 - i) * 0.5);
    const [d, y] = rows[i];
    v.setXYZ(
      k,
      x + dx,
      base + y + (i < 8 ? lip : 0),
      75 + s * (d - (i > 6 ? lip : 0)),
    );
  }
  g.computeVertexNormals();
  fixed(g, 0x72969e, 5);
  box(x, base + 0.205, 75 + s * 1.548, 0.937, 0.335, 0.486, 0x304c57);
  box(x, base + 0.367, 75 + s * 1.298, 0.938, 0.034, 0.082, steel);
  box(x, base + 0.116, 75 + s * 1.299, 0.927, 0.064, 0.032, 0x23333e);
  box(x, base + 2.318, 75 + s * 0.823, 0.092, 0.084, 0.084, 0x44585a);
  box(x, base + 2.106, 75 + s * 0.821, 0.094, 0.049, 0.062, 0x8c9289);
}

function stripMap() {
  const map = paint(1024, 160, (c, w, h) => {
    c.fillStyle = "#b0bfaf";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#273b3e";
    c.fillRect(0, 0, 173, h);
    c.fillStyle = "#e1cb88";
    c.font = "bold 34px Microsoft YaHei";
    c.fillText("朱村方向", 16, 63);
    c.font = "bold 24px sans-serif";
    c.fillText("→  Zhucun", 17, 108);
    c.fillStyle = "#476a66";
    c.fillRect(174, 76, 850, 9);
    c.fillStyle = "#0e6264";
    c.fillRect(551, 76, 427, 9);
    c.fillStyle = "#0c4d56";
    c.fillRect(189, 10, 5, 140);
    const names = [
      ["棠下", "Tangxia"],
      ["黄村", "Huangcun"],
      ["朱村", "Zhucun"],
    ];
    c.textAlign = "center";
    names.forEach(([cn, en], k) => {
      const x = 315 + 268 * k;
      c.fillStyle = k === 1 ? "#773e2f" : "#243f3f";
      c.font = "bold 37px Microsoft YaHei";
      c.fillText(cn, x, 54);
      c.font = "23px sans-serif";
      c.fillText(en, x, 134);
      c.beginPath();
      c.arc(x, 80, 14, 0, 2 * pi);
      c.fill();
      c.beginPath();
      c.arc(x, 80, 8, 0, 2 * pi);
      c.fillStyle = k === 1 ? "#ffd671" : "#d4eadc";
      c.fill();
    });
    c.fillStyle = "#123e41";
    c.fillRect(0, h - 9, w, 9);
    c.strokeStyle = "#194d50";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(963, 65);
    c.lineTo(976, 80);
    c.lineTo(963, 95);
    c.stroke();
  });
  return new T.MeshBasicMaterial({ map, color: 0xc6d3d7 });
}

function trimCar(s: number) {
  const edge = 75 + 1.83 * s;
  for (const x of [-15, -9, -3, 3, 9, 15]) {
    for (const [height, depth, width, color] of [
      [2.699, 1.712, 0.213, 0x87958c],
      [2.759, 1.608, 0.091, 0x617979],
      [2.816, 1.416, 0.123, 0x24404a],
      [2.854, 1.264, 0.236, 0xb4c2bd],
      [2.922, 0.714, 0.868, 0xa1afac],
    ]) {
      box(x, base + height, 75 + s * depth, 5.99, 0.091, width, color);
    }
    for (let k = 0; k < 5; k++) {
      box(
        x,
        base + 2.817,
        75 + s * (1.156 + 0.041 * k),
        5.91,
        0.016,
        0.018,
        0x334e53,
      );
    }
    const pillar = x === -3 ? 0 : x;
    if (Math.abs(pillar) === 9 || pillar === 0) {
      box(pillar, base + 2.397, edge, 0.535, 0.294, 0.028, 0x74918e);
      for (let k = 0; k < 5; k++) box(
          pillar,
          base + 2.323 + 0.035 * k,
          edge - s * 0.019,
          0.388,
          0.013,
          0.012,
          0x22393c,
        );
    }
  }
  for (const x of [-16, -11, -6, -3, 3, 6, 11, 16]) {
    const z = 75 + s * 0.99;
    for (const y of [0.013, 0.524, 2.329, 2.833]) {
      tube(x, base + y, z, x, base + y + 0.056, z, 0.053, 0x748e89);
    }
    tube(x, base + 2.282, z, x, base + 2.337, 75 + s * 0.82, 0.027, steel);
  }
}

// Both strips of glass share one draw. The tunnel reflections shift with
// the player's viewing angle. A passing train is visible for the exact
// blackout interval used by the game logic.
function trainGlass() {
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (const wall of walls) {
    if (wall.kind !== "car") continue;
    const s = wall.n > 75 ? 1 : -1;
    const a = pos.length / 3;
    for (const v of [0, 1]) {
      for (const x of [wall.l, wall.r]) {
        pos.push(x, base + 1.172 + 0.896 * v, 75 + s * (s > 0 ? 1.874 : 1.861));
        uv.push((x - wall.l - 0.36) / 2.25, v);
      }
    }
    index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    const mid = (wall.l + wall.r) * 0.5;
    const d = wall.r - wall.l;
    for (const y of [1.154, 2.088]) {
      box(mid, base + y, 75 + s * 1.855, d, 0.049, 0.039, 0x546967);
      box(mid, base + y + 0.012, 75 + s * 1.83, d, 0.012, 0.017, steel);
    }
    for (let x = wall.l + 0.36; x < wall.r; x += 2.25) {
      for (const dx of [-0.078, 0.078]) {
        box(x + dx, base + 1.622, 75 + s * 1.85, 0.018, 0.929, 0.033, 0x314349);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  const passage = new T.Vector2();
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { passage: { value: passage } },
    vertexShader: `
      varying vec3 point;
      varying vec2 panel;
      void main(){
        point=(modelMatrix*vec4(position,1.)).xyz;
        panel=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }
    `,
    fragmentShader: `
      varying vec3 point;
      varying vec2 panel;
      uniform vec2 passage;
      float hash(vec2 p){return fract(32.738*sin(dot(p,vec2(13.527,81.541))));}
      float roundedBox(vec2 p,vec2 h,float r){
        vec2 q=abs(p)-h+r;
        return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
      }
      void main(){
        vec3 eye=cameraPosition-point;
        float dist=length(eye);
        vec3 v=eye/dist;
        vec2 inner=vec2((fract(panel.x)-.5)*2.25,(panel.y-.5)*.896);
        float edge=roundedBox(inner,vec2(1.009,.416),.098);
        float angle=v.x/(.26+abs(v.z));
        float y=panel.y-.224*v.y;
        float x=point.x-1.15*angle;
        float streak=hash(floor(vec2(point.x*243.,panel.y*5.)));
        float spots=hash(floor(vec2(point.x*421.,panel.y*351.)));
        float rail=exp(-75.*abs(y-.258))+.56*exp(-127.*abs(y-.742));
        float overhead=exp(-32.*abs(y-.855))*smoothstep(.08,.53,cos(2.11*x));
        float post=1.-smoothstep(.016,.11,abs(fract(x*.377)-.5));
        float farline=smoothstep(.43,.85,cos(x*1.6+.03*passage.x));
        vec3 dark=vec3(.003,.008,.013)+vec3(.009,.017,.018)*y;
        dark+=vec3(.012,.021,.023)*(rail+.27*post+overhead+farline*.278);
        float u=x*.383+passage.x*1.734;
        float car=1.-smoothstep(-.09,.05,roundedBox(vec2(fract(u)-.5,y-.50),vec2(.36,.295),.046));
        vec3 inside=mix(vec3(.008,.016,.019),vec3(.076,.154,.172),car);
        inside+=vec3(.035,.078,.087)*exp(-58.*abs(y-.842));
        dark=mix(dark,inside,passage.y);
        dark+=vec3(.091,.128,.143)*(spots*.048+streak*.024+pow(1.-abs(v.z),3.)*.211);
        vec3 rubber=mix(vec3(.013,.019,.019),vec3(.057,.079,.077),smoothstep(.003,.026,edge));
        vec3 color=mix(dark,rubber,smoothstep(-.001,.001,edge));
        color+=vec3(.052,.074,.073)*exp(-377.*abs(edge+.009));
        color=mix(color,vec3(.00699,.0168,.0222),1.-exp(-dist*dist*.00191));
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  scene.add(new T.Mesh(geometry, material));
  return (p: Play) => {
    const t = p.train ?? 0;
    const inView = p.lightsOut ? Math.min(1, t * 4, (3.14 - t) * 4) : 0;
    passage.set(p.clock, Math.max(0, inView));
  };
}

function straps(positions: T.Vector3[]) {
  const geometry = new T.TorusGeometry(0.098, 0.021, 8, 18);
  const norm = geometry.getAttribute("normal");
  const vertexColor = [];
  const amber = new T.Color(0xd3a653);
  for (let i = 0; i < norm.count; i++) {
    const k = 0.652 + 0.326 * norm.getY(i) + 0.156 * norm.getZ(i);
    vertexColor.push(amber.r * k, amber.g * k, amber.b * k);
  }
  geometry.setAttribute("color", new T.Float32BufferAttribute(vertexColor, 3));
  const material = new T.MeshBasicMaterial({ vertexColors: true });
  const handles = new T.InstancedMesh(geometry, material, positions.length);
  handles.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const grip = new T.Object3D();
  scene.add(handles);
  return (p: Play) => {
    const flutter = p.lightsOut ? 0.146 : 0.023;
    positions.forEach((at, i) => {
      const roll = flutter * Math.sin(4.36 * p.clock + 0.58 * at.x + i * 0.309);
      grip.rotation.set(roll * 0.47, 0.22 * Math.sin(at.x * 13), roll);
      grip.position.copy(at);
      grip.position.x += 0.094 * Math.sin(roll);
      grip.position.z -= 0.047 * Math.sin(roll);
      grip.updateMatrix();
      handles.setMatrixAt(i, grip.matrix);
    });
    handles.instanceMatrix.needsUpdate = true;
  };
}
