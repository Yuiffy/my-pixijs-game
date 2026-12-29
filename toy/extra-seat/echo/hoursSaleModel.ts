import * as T from "three";
import { paint, pi } from "./art";
import { half, on, shell, steel, type Room } from "./hoursKit";

const deck = 0.885;
const mid = 8.88;
const blocks = [
  [-0.83, 0.35, 13],
  [-0.28, 0.33, 16],
  [0.28, 0.34, 15],
  [0.83, 0.35, 14],
  [-0.73, -0.18, 10],
  [0, -0.15, 12],
  [0.73, -0.18, 11],
];

// A fixed floor pitch lets whole new storeys come up through the model.
// The roof plant and railings travel at full size with the last floor.
const towerVertex = `
  attribute vec4 block;
  uniform float opened,years;
  varying vec3 face,axis;
  varying vec4 panel;
  void main() {
    vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
    float reach=smoothstep(block.z,.64+block.z,opened);
    float count=mix(block.x,20.+years*10.,reach);
    float height=count*.045;
    p.y+=step(.999,p.y)*(height-1.);
    face=vec3(p.x,p.y,p.z);
    panel=vec4(block.y,block.w,reach,height);
    axis=normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`;

const towerFragment = `
  varying vec3 face,axis;
  varying vec4 panel;
  uniform float signedFor;
  uniform vec2 visited;
  float randomRoom(vec2 v){
    vec3 p=fract(v.xyx*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yzx+31.32);
    return fract((p.x+p.y)*p.z);
  }
  void main(){
    float side=abs(axis.x);
    float facing=.83-.21*axis.x-.09*axis.z+.17*axis.y;
    float storey=face.y/.045;
    float floorY=fract(storey);
    float col=mix(face.x,face.z,side)/.043+panel.x;
    vec2 edge=abs(fract(vec2(col,storey))-.5);
    float base=mix(.48,.92,smoothstep(0.,.1,face.y));
    vec3 wall=vec3(.69,.56,.40)*facing*base;
    if(panel.y<.5 && abs(axis.y)<.5) {
      vec2 blur=clamp(fwidth(vec2(col,storey))*.55,.012,.24);
      vec2 pane=1.-smoothstep(vec2(.375,.35)-blur,vec2(.375,.35)+blur,edge);
      float room=randomRoom(floor(vec2(col,storey))+vec2(panel.x,side));
      float brass=smoothstep(.815,.87,floorY)-smoothstep(.9,.975,floorY);
      float complete=mix(visited.y,visited.x,smoothstep(-.14,.14,face.x));
      float lit=smoothstep(.57,.65,room+panel.z*(.41+.25*complete));
      vec3 glass=mix(vec3(.018,.067,.088),vec3(.054,.133,.169),room);
      glass+=vec3(.04,.07,.06)*step(.7,fract(col));
      vec3 tungsten=mix(vec3(1.,.64,.29),vec3(1.,.87,.56),room);
      tungsten=mix(tungsten,vec3(1.,.29,.06),signedFor*.81);
      vec3 light=mix(glass,tungsten*(.75+.55*room),lit);
      light*=.85+.15*smoothstep(.15,.6,floorY);
      vec3 frame=mix(vec3(.104,.135,.112),wall,brass);
      float mullion=mix(.33,1.,smoothstep(.01,.034+blur.x,edge.x));
      wall=mix(frame,light*mullion,pane.x*pane.y);
      // The ground floor stays in shadow under the podium.
      wall*=.7+.3*smoothstep(.0,.115,face.y);
    } else if(panel.y>2.5) {
      wall=mix(vec3(1.,.76,.40),vec3(1.,.13,.045),signedFor);
    } else if(panel.y>1.5){
      wall=vec3(.024,.083,.073)*facing;
    } else {
      wall*=1.-.15*smoothstep(.025,.092,panel.w-face.y);
    }
    gl_FragColor=vec4(wall,1.);
    #include <colorspace_fragment>
  }
`;

function rising(k: Room) {
  const parts: T.Matrix4[] = [];
  const styles: number[] = [];
  blocks.forEach(([x, z, floors], i) => {
    const piece = (u: number, y: number, v: number, w: number, h: number, d: number, kind: number) => {
      parts.push(new T.Matrix4().makeScale(w, h, d).setPosition(x + u, y, z + v));
      styles.push(floors, i * 0.37, i * 0.054, kind);
    };
    const wall = (u: number, v: number, w: number, d: number, kind: number) => {
      piece(u, 0.5, v, w, 1, d, kind);
    };
    wall(0, 0, 0.326, 0.158, 0);
    wall(0, -0.006, 0.057, 0.184, 2);
    for (const s of [-1, 1]) {
      wall(s * 0.112, -0.006, 0.086, 0.207, 0);
      wall(s * 0.163, -0.005, 0.015, 0.213, 1);
      wall(s * 0.065, -0.008, 0.009, 0.208, 1);
      wall(s * 0.017, -0.101, 0.004, 0.005, 3);
      piece(s * 0.112, 1.009, -0.006, 0.116, 0.018, 0.223, 1);
      piece(s * 0.112, 1.021, -0.006, 0.108, 0.006, 0.219, 3);
      piece(s * 0.111, 1.036, -0.012, 0.078, 0.025, 0.11, 2);
      piece(s * 0.111, 1.051, -0.012, 0.086, 0.007, 0.117, 1);
    }
    piece(0, 1.007, 0, 0.354, 0.014, 0.169, 1);
    piece(0, 1.037, 0, 0.11, 0.046, 0.112, 2);
    piece(0, 1.061, 0, 0.12, 0.012, 0.124, 1);
    piece(0.027, 1.096, 0, 0.005, 0.059, 0.005, 1);
    piece(0.027, 1.127, 0, 0.007, 0.006, 0.007, 3);
    k.box(x, deck + 0.012, mid + z, 0.404, 0.022, 0.258, 0x9c9778, shell);
    k.box(x, deck + 0.026, mid + z - 0.133, 0.11, 0.052, 0.039, 0x284238, steel);
    k.box(x, deck + 0.055, mid + z - 0.141, 0.131, 0.008, 0.058, 0xffe2a5, on);
  });
  const geometry = new T.BoxGeometry();
  geometry.setAttribute("block", new T.InstancedBufferAttribute(new Float32Array(styles), 4));
  const uniforms = {
    opened: { value: 0 },
    years: { value: 0.5 },
    signedFor: { value: 0 },
    visited: { value: new T.Vector2() },
  };
  const mat = new T.ShaderMaterial({ vertexShader: towerVertex, fragmentShader: towerFragment, uniforms });
  const towers = new T.InstancedMesh(geometry, mat, parts.length);
  parts.forEach((m, i) => towers.setMatrixAt(i, m));
  towers.position.set(0, deck + 0.021, mid);
  towers.boundingSphere = new T.Sphere(new T.Vector3(0, 0.76, 0), 1.47);
  k.root.add(towers);
  let age = -1;
  k.steps.push((h) => {
    const dt = Math.max(0, Math.min(0.2, h.age - age));
    const loaded = h.done && h.releaseAt < 0;
    const term = h.confirmed && h.choice !== true ? 1 : h.term;
    const target = h.choice === true ? 0 : !h.started ? 0 : Math.min(1, h.clock * 1.54);
    if (age < 0 || h.age < age || loaded || !h.started) {
      uniforms.years.value = term;
      uniforms.opened.value = loaded && h.choice === false ? 1 : target;
    } else {
      uniforms.years.value += (term - uniforms.years.value) * (1 - Math.exp(-11 * dt));
      uniforms.opened.value +=
        (target - uniforms.opened.value) * (1 - Math.exp((h.choice === true ? -3.3 : -13) * dt));
    }
    // Both quotations are printed on the same sheet. Walking away from
    // it must leave the model in the same state as turning the dial.
    uniforms.visited.value.set(Number(h.short || h.confirmed || loaded), Number(h.long || h.confirmed || loaded));
    uniforms.signedFor.value = h.choice === false ? h.open : 0;
    age = h.age;
  });
}

function garden(k: Room) {
  const map = paint(1152, 640, (c, w, h) => {
    c.translate(w / 2, h / 2);
    c.scale(-500, -500);
    c.fillStyle = "#55765a";
    c.fillRect(-1.16, -0.65, 2.32, 1.3);
    for (const [x, z] of blocks) {
      c.fillStyle = "#2b523f";
      c.fillRect(x - 0.222, z - 0.192, 0.442, 0.349);
      c.fillStyle = "#9fa385";
      c.fillRect(x - 0.208, z - 0.161, 0.416, 0.299);
    }
    const path = (color: string, size: number) => {
      c.strokeStyle = color;
      c.lineWidth = size;
      c.stroke();
    };
    c.beginPath();
    c.moveTo(-1.18, 0.071);
    c.lineTo(1.18, 0.071);
    for (const x of [-1.087, -0.481, 0.481, 1.087]) {
      c.moveTo(x, -0.39);
      c.lineTo(x, 0.65);
    }
    c.moveTo(-1.18, -0.389);
    c.lineTo(1.18, -0.389);
    path("#d2c8a1", 0.091);
    path("#495653", 0.069);
    c.setLineDash([0.025, 0.017]);
    path("#dfc18d", 0.003);
    c.setLineDash([]);
    c.beginPath();
    c.moveTo(-1.2, -0.59);
    c.bezierCurveTo(-0.6, -0.375, 0.61, -0.711, 1.21, -0.483);
    path("#dbc796", 0.159);
    path("#327672", 0.13);
    path("#519e93", 0.107);
    for (let i = 0; i < 540; i++) {
      const x = k.rnd() * 2.3 - 1.15;
      c.fillStyle = k.rnd() < 0.5 ? "#fcf5d663" : "#062b272d";
      c.fillRect(x, -0.638 + k.rnd() * 0.17, 0.007 + 0.016 * k.rnd(), 0.002);
    }
  });
  k.sheet(0, deck, mid, 2.304, 1.28, map, pi, -half);
  // Plane and model share the same local footprint. Trees leave the roads clear.
  for (const [x, z] of blocks) {
    for (let i = 0; i < 8; i++) {
      const X = x + (i > 3 ? 1 : -1) * (0.15 + 0.017 * (i % 4));
      const Z = mid + z - 0.177 + k.rnd() * 0.035;
      const r = 0.029 + k.rnd() * 0.021;
      k.line(X, deck, Z, X, deck + r, Z, 0.0026, 0x403828);
      k.orb(
        X,
        deck + r,
        Z,
        r,
        0.04 + k.rnd() * 0.043,
        r,
        k.pick([0x85a05b, 0x457958, 0xc39a49, 0x537439]),
        shell,
      );
    }
  }
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.212;
    for (const z of [mid + 0.017, mid - 0.332]) {
      k.line(x, deck, z, x, deck + 0.048, z, 0.00175, 0x7e6942);
      k.orb(x, deck + 0.049, z, 0.013, 0.008, 0.013, 0xffe2a9, on);
      if (k.rnd() < 0.62) {
        k.box(
          x - 0.068,
          deck + 0.009,
          z + (z > mid ? 0.041 : -0.046),
          0.044,
          0.015,
          0.021,
          k.pick([0xa95030, 0x193731, 0xe6e7d3]),
          shell,
        );
        k.box(
          x - 0.068,
          deck + 0.018,
          z + (z > mid ? 0.041 : -0.046),
          0.029,
          0.008,
          0.019,
          0x31515a,
          steel,
        );
      }
    }
  }
  for (const x of [-0.58, 0.58]) {
    k.box(x, deck + 0.017, mid - 0.51, 0.089, 0.018, 0.243, 0xe1c493, shell);
    for (const d of [-0.043, 0.043]) {
      for (let j = -3; j <= 3; j++) {
        const z = mid - 0.51 + j * 0.039;
        k.line(x + d, deck + 0.023, z, x + d, deck + 0.046, z, 0.0024, 0xc7ab79);
      }
      k.line(x + d, deck + 0.045, mid - 0.627, x + d, deck + 0.045, mid - 0.393, 0.003, 0xffda8e, on);
    }
  }
}

export function scaleModel(k: Room) {
  k.shade(0, mid, 3.52, 2.36, 0.92);
  k.light(0, mid, 0xffe2a6, 3.4, 0.94);
  k.light(0.13, 8.23, 0x88edd8, 1.71, 0.84);
  k.box(0, 0.424, mid, 2.28, 0.84, 1.31, 0x123833, shell);
  for (let i = -24; i <= 24; i++) {
    for (const s of [-1, 1]) {
      k.box(i * 0.045, 0.441, mid + s * 0.657, 0.014, 0.584, 0.014, 0x8b7247, steel);
    }
  }
  for (const y of [0.069, 0.135, 0.736, 0.809]) {
    k.box(0, y, mid, 2.362, 0.027, 1.368, 0xc89450, steel);
  }
  k.box(0, 0.779, mid, 2.368, 0.023, 1.374, 0xd8ffeb, on);
  k.box(0, 0.84, mid, 2.445, 0.077, 1.435, 0x355956, shell);
  k.box(0, 0.876, mid, 2.4, 0.014, 1.407, 0xd7ae67, steel);
  k.box(0, 0.886, mid - 0.656, 1.37, 0.009, 0.017, 0xffd586, on);
  k.box(0, 0.5, 8.198, 1.071, 0.314, 0.039, 0xcfac70, steel);
  k.sign(0, 0.5, 8.176, 1.041, 0.288, "云 岸 里", "月 供 试 算", "#113330", "#ffdfa5");
  garden(k);
  rising(k);
  const glow = k.glow(0, deck + 0.054, mid - 0.612, 1.36, 0.37, 0x9fffe6, 0.42);
  k.steps.push((h, t) => {
    glow.material.opacity = h.done ? 0.11 : h.started ? 0.32 : 0.39 + 0.11 * Math.sin(t * 2.65);
  });
}
