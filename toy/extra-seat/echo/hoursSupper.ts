import * as T from "three";
import { paint, pi } from "./art";
import { half, type Room } from "./hoursKit";

const top = 0.79;
const z = 7.65;
const tau = 2 * pi;
const jarX = 0.227;
const jarZ = 0.145;
const orangeX = 0.195;
const orangeZ = -0.091;

function china() {
  return paint(1536, 200, (c, w, h) => {
    c.fillStyle = "#faf2dc";
    c.fillRect(0, 0, w, h);
    for (const r of [11, 18, 46, 149, 155, 177]) {
      c.fillStyle = r === 46 ? "#58929a" : "#28516c";
      c.fillRect(0, r, w, r === 18 ? 5 : 2);
    }
    c.save();
    for (let i = 0; i < 12; i++) {
      const y = 94 + 4 * Math.cos(i * 1.73);
      c.fillStyle = i % 2 ? "#346b87" : "#a64932";
      for (let j = 0; j < 6; j++) {
        const a = (j * pi) / 3 + i * 0.23;
        c.beginPath();
        c.ellipse(13 * Math.cos(a), y + 13 * Math.sin(a), 11, 6, a + 0.37, 0, tau);
        c.fill();
      }
      c.fillStyle = "#cf9346";
      c.beginPath();
      c.arc(0, y, 6, 0, tau);
      c.fill();
      c.strokeStyle = "#356580";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(23, y);
      c.bezierCurveTo(38, 52, 101, 126, 107, 95);
      c.stroke();
      for (let j = 0; j < 4; j++) {
        const s = j % 2 === 0 ? 1 : -1;
        c.fillStyle = j % 2 ? "#3c7182" : "#528983";
        c.beginPath();
        c.ellipse(37 + j * 17, 84 - j * 6 + 11 * j - 10 * s, 16, 5, s * 0.71, 0, tau);
        c.fill();
      }
      c.translate(128, 0);
    }
    c.restore();
  });
}

function preserves() {
  return paint(896, 460, (c, w, h) => {
    const tint = c.createLinearGradient(0, 0, 0, h);
    tint.addColorStop(0, "#aa602e");
    tint.addColorStop(0.26, "#792516");
    tint.addColorStop(0.88, "#912f1d");
    tint.addColorStop(1, "#381610");
    c.fillStyle = tint;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 38; i++) {
      const x = (i * 133.71) % w;
      const y = 124 + ((i * 83.47) % 300);
      c.save();
      c.translate(x, y);
      c.rotate(0.47 * Math.sin(i * 0.81));
      c.fillStyle = i % 3 ? "#b45b2e65" : "#63120a74";
      c.fillRect(-45, -33, 87, 69);
      c.restore();
    }
    c.fillStyle = "#2e180e60";
    c.fillRect(174, 147, 557, 207);
    c.fillStyle = "#f5e1b2";
    c.fillRect(171, 143, 555, 204);
    c.fillStyle = "#a53522";
    c.fillRect(184, 156, 529, 178);
    c.strokeStyle = "#e8b865";
    c.lineWidth = 2;
    c.strokeRect(190, 162, 517, 166);
    c.textAlign = "center";
    c.font = "bold 83px SimSun,serif";
    c.fillStyle = "#ffe8ae";
    c.fillText("腐 乳", 448, 269);
    c.font = "24px SimSun";
    c.fillText("广　式　红　腐　乳", 448, 315);
    c.translate(454, 148);
    c.rotate(-0.114);
    c.fillStyle = "#f1e6c8";
    c.fillRect(-112, -27, 232, 48);
    c.fillStyle = "#302318";
    c.font = "bold 34px KaiTi,serif";
    c.fillText("开了放冰箱", 0, 9);
  });
}

// Table-local metres. Batch all the wet surfaces together so the highlights
// follow the tracking shot even in the room's baked lighting.
class StillLife {
  positions: number[] = [];
  normals: number[] = [];
  uv: number[] = [];
  tint: number[] = [];
  finish: number[] = [];
  index: number[] = [];
  seed = 5941;
  rnd() {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  }
  add(g: T.BufferGeometry, color: number, gloss = 0.12, kind = 0) {
    const a = g.attributes;
    const offset = this.positions.length / 3;
    const c = new T.Color(color);
    for (let i = 0; i < a.position.count; i++) {
      this.positions.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i));
      this.normals.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i));
      this.uv.push(a.uv.getX(i), a.uv.getY(i));
      this.tint.push(c.r, c.g, c.b);
      this.finish.push(gloss, kind);
    }
    const ids = g.index!;
    for (let i = 0; i < ids.count; i++) this.index.push(offset + ids.getX(i));
    g.dispose();
  }
  oval(
    x: number,
    y: number,
    v: number,
    rx: number,
    ry: number,
    rz: number,
    color: number,
    gloss: number,
    a = 0,
    n = 12,
  ) {
    this.add(
      new T.SphereGeometry(1, n, Math.max(5, Math.floor(n / 2)))
        .scale(rx, ry, rz)
        .rotateY(a)
        .translate(x, y, v),
      color,
      gloss,
    );
  }
  ribbon(points: T.Vector3[], r: number, color: number, gloss = 0.12, n = 6) {
    const path = new T.CatmullRomCurve3(points);
    this.add(new T.TubeGeometry(path, points.length + 2, r, n, false), color, gloss);
  }
  turn(x: number, v: number, profile: [number, number][], color: number, gloss: number, kind = 0) {
    const g = new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      80,
    );
    const h = kind === 1 ? 0.1 : 0.132;
    const attr = g.attributes;
    for (let i = 0; i < attr.position.count; i++) {
      attr.uv.setY(i, Math.min(1, attr.position.getY(i) / h));
    }
    g.translate(x, 0, v);
    this.add(g, color, gloss, kind);
  }
  bake(k: Room) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.positions, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(this.normals, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(this.uv, 2));
    g.setAttribute("tint", new T.Float32BufferAttribute(this.tint, 3));
    g.setAttribute("finish", new T.Float32BufferAttribute(this.finish, 2));
    g.setIndex(this.index);
    const m = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { china: { value: china() }, jar: { value: preserves() } },
      vertexShader: `
        attribute vec3 tint;
        attribute vec2 finish;
        varying vec3 pos,N,base,ray;
        varying vec2 glaze,Tc;
        void main(){
          pos=position;
          N=normal;
          base=tint;
          Tc=uv;
          glaze=finish;
          vec4 world=modelMatrix*vec4(position,1.);
          ray=cameraPosition-world.xyz;
          gl_Position=projectionMatrix*viewMatrix*world;
        }
      `,
      fragmentShader: `
        varying vec3 pos,N,base,ray;
        varying vec2 glaze,Tc;
        uniform sampler2D china,jar;
        float fleck(vec3 v){
          v=fract(v*vec3(.1031,.1030,.0973));
          v+=dot(v,v.yxz+33.33);
          return fract((v.x+v.y)*v.z);
        }
        void main(){
          vec3 n=normalize(N);
          vec3 eye=normalize(ray);
          if(dot(n,eye)<0.)n=-n;
          vec3 key=normalize(vec3(.6,1.,.34));
          float lamp=max(0.,dot(key,n));
          float edge=pow(1.-clamp(dot(eye,n),0.,1.),3.);
          float glint=max(0.,dot(reflect(-eye,n),key));
          float r=length(pos.xz);
          float kind=floor(glaze.y+.5);
          vec3 c=base;
          float grain=fleck(floor(pos*1320.));
          if(kind==1.)c*=texture2D(china,Tc).rgb;
          if(kind==2.)c*=texture2D(jar,Tc).rgb;
          if(kind==3.)c*=mix(vec3(1.,.78,.48),vec3(.26,.59,.21),smoothstep(.05,.77,Tc.y));
          if(kind==4.)c*=.8+.23*grain;
          if(kind==5.)c*=mix(vec3(1.,.54,.29),vec3(1.),smoothstep(.08,.096,pos.y));
          float lift=smoothstep(.002,.036,pos.y);
          float shade=.53+.47*lift;
          vec3 diffuse=vec3(.52,.418,.32)+vec3(.54,.5,.41)*lamp+.1*n.y;
          vec3 light=vec3(1.,.91,.75)*glaze.x*(.91*pow(glint,47.)+.19*pow(glint,12.)+.27*edge);
          float slit=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(-.34,.37,-.91)))),21.);
          light+=vec3(.73,.84,.9)*glaze.x*.48*slit;
          light*=.15+.85*smoothstep(.001,.011,pos.y);
          if(kind==5.){
            float egg=1.-smoothstep(.021,.046,length((pos.xz-vec2(.052,-.038))*vec2(.927,1.11)));
            shade*=1.-.37*egg;
          }
          if(r<.134&&pos.y<.087&&kind!=1.)shade*=.74;
          gl_FragColor=vec4(c*diffuse*shade*(.97+.055*grain)+light,1.);
          #include <colorspace_fragment>
        }
      `,
    });
    const table = new T.Mesh(g, m);
    table.position.set(0, top, z);
    k.root.add(table);
  }
}

function stock(k: Room, b: StillLife) {
  const map = paint(640, 640, (c, w, h) => {
    const gradient = c.createRadialGradient(360, 347, 0, 320, 320, 324);
    gradient.addColorStop(0, "#e4a758");
    gradient.addColorStop(0.68, "#cb762d");
    gradient.addColorStop(0.95, "#88401a");
    gradient.addColorStop(1, "#ffcea1");
    c.fillStyle = gradient;
    c.fillRect(0, 0, w, h);
    c.lineCap = "round";
    for (let i = 0; i < 54; i++) {
      const a = b.rnd() * tau;
      const r = 55 + 224 * b.rnd();
      c.strokeStyle = i % 2 ? "#b751204c" : "#ffe59a56";
      c.lineWidth = 6 + b.rnd() * 8;
      c.beginPath();
      c.arc(320 + 56 * Math.cos(a), 320 + 47 * Math.sin(a), r, i * 0.63, i * 0.63 + 1.4);
      c.stroke();
    }
    for (const [x, y, r] of [
      [425, 211, 93],
      [192, 446, 146],
      [271, 318, 161],
    ]) {
      const cast = c.createRadialGradient(x, y, 0, x, y, r);
      cast.addColorStop(0, "#5d2e1679");
      cast.addColorStop(0.73, "#69351063");
      cast.addColorStop(1, "#54210000");
      c.fillStyle = cast;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 962; i++) {
      const a = b.rnd() * tau;
      const r = i > 605 ? 303 + 12 * b.rnd() : 311 * Math.sqrt(b.rnd());
      const x = 320 + r * Math.cos(a);
      const y = 320 + r * Math.sin(a);
      const d = 0.61 + 4.15 * b.rnd() ** 4;
      c.beginPath();
      c.arc(x, y, d, 0, tau);
      c.fillStyle = i % 9 ? "#ffc853a8" : "#8e320fe0";
      c.fill();
      c.lineWidth = 0.96;
      c.strokeStyle = "#ffecd8af";
      c.beginPath();
      c.arc(x, y, d, 1.2, 3.4);
      c.stroke();
    }
    for (let i = 0; i < 14; i++) {
      c.lineWidth = 1 + 0.92 * b.rnd();
      c.strokeStyle = "#ffe4b3b8";
      c.beginPath();
      c.arc(320, 320, 292 + 22 * b.rnd(), i * 0.47, i * 0.47 + 0.07 + 0.28 * b.rnd());
      c.stroke();
    }
  });
  const surface = new T.Mesh(new T.CircleGeometry(0.1365, 84), new T.MeshBasicMaterial({ map }));
  surface.position.set(0, top + 0.084, z);
  surface.rotation.x = -half;
  k.root.add(surface);
}

function noodles(b: StillLife) {
  b.turn(
    0,
    0,
    [
      [0.001, 0],
      [0.046, 0],
      [0.051, 0.001],
      [0.052, 0.008],
      [0.055, 0.011],
      [0.076, 0.015],
      [0.092, 0.021],
      [0.11, 0.032],
      [0.124, 0.049],
      [0.138, 0.071],
      [0.148, 0.092],
      [0.149, 0.096],
      [0.148, 0.099],
      [0.145, 0.1],
      [0.142, 0.099],
      [0.14, 0.095],
      [0.135, 0.084],
      [0.127, 0.069],
      [0.11, 0.046],
      [0.081, 0.028],
      [0.001, 0.022],
    ],
    0xfffbf4,
    0.59,
    1,
  );
  // Keep each noodle in the soup at both ends. Parallel strands form loose folds.
  for (let i = 0; i < 17; i++) {
    const points: T.Vector3[] = [];
    const bundle = Math.floor(i / 4);
    const p = i % 4;
    const phase = bundle * 1.157 + 0.057 * p;
    for (let j = 0; j <= 78; j++) {
      const u = j / 78;
      const a = u * 7.39 + phase * 1.73 + p * 0.018;
      const r =
        0.069 - 0.007 * p + 0.018 * Math.cos(3 * a + phase) + 0.009 * Math.sin(5 * a - 1.93 * phase);
      const X = r * Math.cos(a) + 0.012 * Math.sin(phase + 2 * a) + 0.005 * Math.cos(6 * a + phase);
      const Y =
        0.077 +
        0.009 * Math.sin(3 * a + phase * 4) +
        0.014 * Math.sin(u * pi) ** 0.69 +
        0.00128 * p -
        0.013 * (2 * u - 1) ** 8;
      const Z = 0.828 * r * Math.sin(a) + 0.019 * Math.cos(phase) + 0.006 * Math.cos(phase * 4 + 7 * a);
      points.push(new T.Vector3(X, Y, Z));
    }
    const g = new T.TubeGeometry(new T.CatmullRomCurve3(points), 92, 0.00212 + 0.00041 * b.rnd(), 7, false);
    b.add(g, i % 3 ? 0xffdc88 : 0xffeda8, 0.236, 5);
  }
  for (let i = 0; i < 37; i++) {
    const a = b.rnd() * tau;
    const r = 0.091 + 0.038 * b.rnd();
    b.oval(
      r * Math.cos(a),
      0.08437,
      r * Math.sin(a),
      0.00116,
      0.00069,
      0.00241,
      i % 4 ? 0xfcd991 : 0x773714,
      0.34,
      a,
      7,
    );
  }
}

function halfEgg(b: StillLife) {
  const pose = (g: T.BufferGeometry) => {
    g.rotateY(0.407).rotateX(-0.287).translate(0.052, 0.108, -0.038);
    return g;
  };
  const white = new T.LatheGeometry(
    [
      [0, -0.022],
      [0.49, -0.02],
      [0.78, -0.015],
      [0.943, -0.009],
      [1, -0.002],
      [0.995, 0],
      [0.965, 0.001],
      [0.61, 0.0016],
      [0.01, 0.0013],
    ].map(([r, y]) => new T.Vector2(r, y)),
    62,
  );
  const p = white.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i);
    const V = p.getZ(i);
    p.setXYZ(i, X * 0.036, p.getY(i) + 0.00034 * Math.sin(V * 12), V * 0.027 * (1 + 0.145 * X));
  }
  white.computeVertexNormals();
  b.add(pose(white), 0xfff6d9, 0.2);
  const yolk = (y: number, rx: number, ry: number, color: number) => {
    const g = new T.SphereGeometry(1, 48, 14).scale(rx, ry, rx * 0.94).translate(0.004, y, 0.001);
    b.add(pose(g), color, 0.25);
  };
  yolk(0.00119, 0.0177, 0.0025, 0xfbad25);
  yolk(0.00324, 0.0144, 0.002, 0xe47a10);
  for (let i = 0; i < 13; i++) {
    const a = b.rnd() * tau;
    const r = b.rnd() * 0.012;
    const speck = new T.SphereGeometry(0.00064, 6, 4).translate(
      0.004 + r * Math.cos(a),
      0.00481,
      0.001 + r * Math.sin(a),
    );
    b.add(pose(speck), i % 3 ? 0xffc13e : 0xe7881d, 0.42);
  }
}

function greens(b: StillLife) {
  // Zhou Ning always orders his noodles without spring onion.
  for (let i = 0; i < 4; i++) {
    const a = 1.77 + i * 0.524;
    const w = 0.018 + i * 0.0015;
    const point = (u: number, v: number) => {
      const radius = 0.012 + (0.103 - 0.004 * (i % 2)) * u;
      const width = w * (0.215 + 0.924 * Math.sin(pi * u ** 2.13) ** 0.56);
      const flank = width * v * (1 + 0.108 * Math.sin(17 * u + i)) + 0.006 * Math.sin(4.9 * u + i);
      const y =
        0.096 +
        0.018 * Math.sin(pi * u) -
        0.009 * u +
        0.003 * Math.sin(7 * u + i) +
        0.0049 * Math.abs(v) * Math.sin(19 * u + i) +
        0.0016 * i;
      return new T.Vector3(
        radius * Math.cos(a) - flank * Math.sin(a),
        y,
        radius * Math.sin(a) + flank * Math.cos(a),
      );
    };
    const g = new T.PlaneGeometry(1, 1, 10, 24);
    const p = g.attributes.position;
    const { uv } = g.attributes;
    for (let n = 0; n < p.count; n++) {
      const v = point(uv.getY(n), 2 * uv.getX(n) - 1);
      p.setXYZ(n, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    b.add(g, i % 2 ? 0xbcd651 : 0x8ac754, 0.132, 3);
    const stalk = Array.from({ length: 19 }, (_, n) => point((0.708 * n) / 18, 0));
    b.ribbon(stalk, 0.00229, i % 2 ? 0x99ba42 : 0x94c95f, 0.21);
    for (let n = 0; n < 3; n++) {
      for (const s of [-1, 1]) {
        const u = 0.46 + n * 0.118;
        b.ribbon(
          [point(u, 0.01), point(u + 0.052, 0.39 * s), point(u + 0.086, 0.77 * s)],
          0.00063,
          0x72aa3c,
          0.16,
          4,
        );
      }
    }
  }
}

function fruit(b: StillLife) {
  const x = orangeX;
  const v = orangeZ;
  const fruitG = new T.SphereGeometry(1, 88, 31);
  const p = fruitG.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i);
    const t = p.getY(i);
    const l = p.getZ(i);
    const r = 0.035 - 0.0025 * Math.cos(5 * Math.atan2(l, u)) ** 10;
    p.setXYZ(i, x + u * r, 0.032 + 0.029 * t - 0.006 * Math.max(0, t) ** 16, v + l * r);
  }
  fruitG.computeVertexNormals();
  b.add(fruitG, 0xffb544, 0.36, 4);
  for (let j = 0; j < 10; j++) {
    const a = (tau * j) / 10;
    const path = Array.from({ length: 15 }, (_, i) => {
      const f = 0.055 + i * (0.104 + 0.029 * Math.sin(j * 2.36));
      const q = a + 0.035 * Math.sin(i * 1.71 + j);
      return new T.Vector3(
        x + 0.034 * Math.sin(f) * Math.cos(q),
        0.032 + 0.0296 * Math.cos(f) - 0.006 * Math.max(0, Math.cos(f)) ** 16,
        v + 0.034 * Math.sin(f) * Math.sin(q),
      );
    });
    b.ribbon(path, 0.00071, 0xffe7b5, 0.12, 4);
  }
  for (let i = 0; i < 6; i++) {
    for (const inner of [false, true]) {
      const g = new T.PlaneGeometry(1, 1, 9, 18);
      const pos = g.attributes.position;
      const { uv } = g.attributes;
      for (let j = 0; j < pos.count; j++) {
        const u = uv.getX(j) - 0.5;
        const t = uv.getY(j) * (0.962 + 0.032 * Math.sin(i + 19 * u) + 0.042 * Math.sin(i * 3 + 6 * u));
        const a = (tau * (i + u * (0.97 - 0.49 * t * t))) / 6 - 0.208 + 0.063 * Math.sin(i * 2.1 + 5 * t);
        const arc = t * (2.07 + 0.42 * Math.sin(i * 2.17));
        const r = (inner ? 0.0354 : 0.0385) + 0.00061 * Math.cos(a * 8);
        const curl = i < 3;
        const radius = curl
          ? r * Math.sin(arc)
          : r * Math.sin(Math.min(1.36, t * 3.06)) + (0.031 + 0.009 * Math.sin(i * 3.8)) * t * t;
        const y = curl
          ? 0.032 - 0.03 * Math.cos(arc)
          : 0.003 + 0.011 * Math.sin(t * 5) + (0.011 + 0.007 * Math.sin(i * 2.6)) * t * t * t;
        const lift = inner ? 0.0029 * (curl ? Math.cos(arc) : 1) : 0;
        pos.setXYZ(
          j,
          x + radius * Math.cos(a),
          Math.max(0.001, y + 0.008 * u * u) + lift,
          v + radius * Math.sin(a),
        );
      }
      g.computeVertexNormals();
      b.add(g, inner ? 0xffdf9c : 0xf17b13, 0.23, 4);
    }
  }
  b.oval(x, 0.056, v, 0.005, 0.002, 0.005, 0xfde1ac, 0.17);
}

function jar(b: StillLife) {
  b.turn(
    jarX,
    jarZ,
    [
      [0.001, 0.001],
      [0.032, 0.001],
      [0.039, 0.003],
      [0.042, 0.009],
      [0.042, 0.091],
      [0.04, 0.098],
      [0.033, 0.104],
      [0.032, 0.109],
      [0.034, 0.114],
      [0.034, 0.123],
      [0.001, 0.123],
    ],
    0xfff6da,
    0.71,
    2,
  );
  b.turn(
    jarX,
    jarZ,
    [
      [0.032, 0.109],
      [0.036, 0.11],
      [0.037, 0.113],
      [0.037, 0.126],
      [0.035, 0.13],
      [0.033, 0.131],
      [0.03, 0.13],
      [0.028, 0.129],
      [0.006, 0.129],
      [0.001, 0.129],
    ],
    0xb93321,
    0.57,
  );
  for (const y of [0.112, 0.126]) {
    const g = new T.TorusGeometry(0.0367, 0.00092, 7, 64).rotateX(half).translate(jarX, y, jarZ);
    b.add(g, 0xd79745, 0.7);
  }
  for (let i = 0; i < 44; i++) {
    const a = (tau * i) / 44;
    b.oval(
      jarX + 0.0369 * Math.cos(a),
      0.119,
      jarZ + 0.0369 * Math.sin(a),
      0.00096,
      0.0051,
      0.00116,
      0x932617,
      0.39,
      0,
      6,
    );
  }
}

function chopsticks(b: StillLife) {
  const X = -0.183;
  const v = 0.033;
  b.oval(X, 0.009, v, 0.043, 0.009, 0.014, 0xf9efd6, 0.52, 0.152, 24);
  for (const j of [-1, 1]) {
    b.oval(X + 0.031 * j, 0.013, v - 0.004 * j, 0.013, 0.012, 0.014, 0x368481, 0.51, 0, 20);
  }
  for (let i = 0; i < 2; i++) {
    const base = new T.Vector3(-0.215 + 0.021 * i, 0.005, -0.164 + 0.004 * i);
    const tip = new T.Vector3(-0.187 + i * 0.014, 0.0256, 0.096 + 0.003 * i);
    const mid = new T.Vector3();
    const q = new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      tip.clone().sub(base).normalize(),
    );
    const shaft = (u: number, t: number, topR: number, bottomR: number, color: number) => {
      mid.lerpVectors(base, tip, 0.5 * (u + t));
      const geom = new T.CylinderGeometry(topR, bottomR, base.distanceTo(tip) * (t - u), 14);
      geom.applyQuaternion(q).translate(mid.x, mid.y, mid.z);
      b.add(geom, color, 0.25);
    };
    shaft(0, 0.317, 0.0044, 0.0049, 0x4e2014);
    shaft(0.317, 1, 0.00263, 0.0044, 0x995737);
    shaft(0.012, 0.032, 0.005, 0.005, 0x9b3221);
    for (const a of [0.179, 0.202, 0.29]) shaft(a, a + 0.011, 0.00482, 0.00482, 0xe4ba6c);
  }
}

function shade(k: Room) {
  const map = paint(798, 798, (c, w, h) => {
    c.translate(w / 2, h / 2);
    c.scale(-1000, -1000);
    const spot = (x: number, v: number, a: number, d: number, out: string) => {
      c.save();
      c.translate(x, v);
      c.scale(a, d);
      const gradient = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      gradient.addColorStop(0, "#160a05e2");
      gradient.addColorStop(0.45, out);
      gradient.addColorStop(1, "#36170100");
      c.fillStyle = gradient;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    };
    spot(-0.031, -0.022, 0.199, 0.184, "#2b0f037c");
    spot(0, 0, 0.092, 0.094, "#240d03d2");
    spot(jarX - 0.027, jarZ - 0.014, 0.104, 0.085, "#1808018a");
    spot(jarX, jarZ, 0.069, 0.068, "#240e04ae");
    spot(orangeX - 0.007, orangeZ - 0.006, 0.096, 0.092, "#30130699");
    spot(-0.183, 0.033, 0.063, 0.031, "#1d0b04a1");
    c.strokeStyle = "#230b0382";
    c.lineWidth = 0.009;
    for (let j = 0; j < 2; j++) {
      c.beginPath();
      c.moveTo(-0.217 + j * 0.021, -0.164 + j * 0.004);
      c.lineTo(-0.195 + j * 0.014, 0.091 + j * 0.003);
      c.stroke();
    }
  });
  k.sheet(0, top + 0.001, z, 0.798, 0.798, map, pi, -half, true);
}

// The threads disperse at different heights. A soft edge is much more
// readable against the dark chair than a succession of opaque particles.
function vapour(k: Room) {
  const phase = { value: 0 };
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { phase },
    vertexShader: `
      varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec2 coord;
      uniform float phase;
      void main(){
        float h=coord.y;
        float x=coord.x-.5;
        float fog=0.;
        for(int j=0;j<5;j++){
          float seed=float(j);
          float t=phase*(.64+seed*.041)-h*5.7+seed*2.51;
          float swirl=.058*sin(t*1.9)+.028*sin(t*3.+h*9.)+.064*sin(t*.64);
          float center=(seed-2.)*.107+swirl*(.27+h)+.063*h;
          float d=(x-center)/(.019+.041*h+.01*cos(t*1.35));
          fog+=exp(-d*d)*(.55+.39*sin(t));
        }
        float alpha=smoothstep(.0,.096,h)*(1.-smoothstep(.19,.97,h))*(1.-smoothstep(.31,.49,abs(x)));
        gl_FragColor=vec4(.99,.94,.83,min(.27,alpha*fog*.122));
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(0.31, 0.281), m);
  mesh.position.set(0, top + 0.23, z + 0.003);
  mesh.renderOrder = 3;
  k.root.add(mesh);
  return (time: number) => {
    phase.value = time;
  };
}

export function privateSupper(k: Room) {
  const b = new StillLife();
  shade(k);
  stock(k, b);
  noodles(b);
  halfEgg(b);
  greens(b);
  fruit(b);
  jar(b);
  chopsticks(b);
  b.bake(k);
  return vapour(k);
}
