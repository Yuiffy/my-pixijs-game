import * as T from "three";

// Grip origin and opening radius match the umbrella in encounter.ts.
// Millimetre-sized details live in this local metre space, before the
// hand layer is reduced for near-wall clearance. No per-frame geometry.
export function rainUmbrella() {
  const root = new T.Group();
  root.name = "雨夜 · 红伞";
  const ribs = 10;
  const pitch = (Math.PI * 2) / ribs;
  const R = 0.624;
  const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
  const axis = (k: number) => V(Math.sin(k * pitch), 0, Math.cos(k * pitch));
  const rim = (k: number, r: number, offset = 0) => axis(k).multiplyScalar(r).setY(0.84 - 0.64 * r * r + offset);

  // The hem draws inward between the tips. Each gore is cut on a chord.
  function fabric(k: number, t: number, f: number) {
    const bow = 4 * t * (1 - t);
    const r = R * f;
    const p = rim(k, r).lerp(rim(k + 1, r), t);
    const loose = Math.sin(t * Math.PI * 4 + k * 1.7 + f * 5.3);
    p.multiplyScalar(1 - 0.022 * bow * f * f);
    p.y = 0.84 - 0.64 * r * r + bow * f * (0.034 * f - 0.018 + 0.0046 * loose);
    return p;
  }

  // A single indexed shell. uv.y >= 0 marks cloth, otherwise uv.x
  // controls the reflection on the brass, steel, lacquer and wood.
  const xyz: number[] = [];
  const rgb: number[] = [];
  const uv: number[] = [];
  const faces: number[] = [];
  const tint = new T.Color();
  function point(p: T.Vector3, hex: number, u: number, v = -1, value = 1) {
    xyz.push(p.x, p.y, p.z);
    tint.setHex(hex).multiplyScalar(value);
    rgb.push(tint.r, tint.g, tint.b);
    uv.push(u, v);
  }
  const silk = [0xb6372c, 0x952327, 0xa93026, 0x912323, 0xbd4033];
  const across = 6;
  const rings = 8;
  for (let k = 0; k < ribs; k++) {
    for (let i = 0; i <= rings; i++) {
      const f = i / rings;
      for (let j = 0; j <= across; j++) {
        const t = j / across;
        const n = xyz.length / 3;
        const curl = 0.049 * Math.sin(k * 3.7 + t * 13 - f * 6.1);
        const backlight = 0.65 + 0.32 * f + curl + 0.14 * Math.sin(t * Math.PI);
        point(fabric(k, t, f), silk[k % 5], t, f, backlight);
        if (i && j) {
          const a = n - across - 2;
          faces.push(a, n - 1, n);
          if (i > 1) faces.push(a, n, a + 1);
        }
      }
    }
  }

  // Parallel rings along a curve or a turned profile. The small lips of
  // the fittings hide their open ends inside the neighbouring spindle.
  type Ring = [T.Vector3, number, number, number];
  function tube(path: Ring[], sides: number, guide = V(1, 0, 0)) {
    for (let i = 0; i < path.length; i++) {
      const [p, radius, colour, sheen] = path[i];
      const tangent = path[Math.min(i + 1, path.length - 1)][0].clone()
        .sub(path[Math.max(0, i - 1)][0]).normalize();
      const u = V(0, 0, 0).crossVectors(tangent, guide).normalize();
      const v = V(0, 0, 0).crossVectors(tangent, u);
      const n = xyz.length / 3;
      for (let j = 0; j < sides; j++) {
        const a = (Math.PI * 2 * j) / sides;
        point(p.clone().addScaledVector(u, Math.cos(a) * radius)
          .addScaledVector(v, Math.sin(a) * radius), colour, sheen);
        if (i) {
          const q = n + j;
          const next = n + ((j + 1) % sides);
          faces.push(q - sides, next - sides, q, q, next - sides, next);
        }
      }
    }
  }
  const brass = 0xbc7943;
  const edge = 0xf5c785;
  const blue = 0x829399;
  const iron = 0x342e33;
  const coal = 0x271e24;
  const nut = 0x713925;
  const oak = 0x935035;
  const lathe = (profile: [number, number, number, number][], n = 12) => tube(profile.map(([y, r, colour, shine]) => [V(0, y, 0), r, colour, shine]), n);
  lathe([
    [-0.093, 0.017, nut, 0.21], [-0.085, 0.021, oak, 0.22],
    [-0.077, 0.0217, nut, 0.23], [0.058, 0.0215, oak, 0.22],
    [0.064, 0.0213, nut, 0.21], [0.067, 0.0216, iron, 0.12],
    [0.069, 0.0225, edge, 0.63], [0.072, 0.0225, brass, 0.7],
    [0.073, 0.0214, coal, 0.13], [0.077, 0.0215, iron, 0.12],
    [0.078, 0.0223, edge, 0.7], [0.084, 0.022, brass, 0.78],
    [0.086, 0.0207, edge, 0.6], [0.088, 0.010, brass, 0.5],
    [0.091, 0.0084, iron, 0.27], [0.094, 0.007, blue, 0.78],
    [0.418, 0.007, blue, 0.78], [0.419, 0.0108, iron, 0.2],
    [0.423, 0.013, coal, 0.15], [0.43, 0.013, iron, 0.24],
    [0.432, 0.014, brass, 0.54], [0.436, 0.014, edge, 0.61],
    [0.437, 0.013, coal, 0.17], [0.466, 0.0135, iron, 0.23],
    [0.47, 0.02, coal, 0.16], [0.476, 0.021, brass, 0.6],
    [0.48, 0.021, iron, 0.23], [0.484, 0.007, blue, 0.78],
    [0.798, 0.007, blue, 0.78], [0.804, 0.024, coal, 0.14],
    [0.817, 0.026, brass, 0.6], [0.831, 0.023, iron, 0.16],
    [0.843, 0.023, nut, 0.2], [0.853, 0.014, brass, 0.57],
    [0.888, 0.0067, iron, 0.32], [0.894, 0, edge, 0.43],
  ]);
  const hook: Ring[] = [];
  for (let i = 0; i <= 16; i++) {
    const a = (i * Math.PI) / 16;
    hook.push([V(0.075 * (1 - Math.cos(a)), -0.09 - 0.075 * Math.sin(a), 0),
      0.017, i === 15 ? brass : i === 16 ? edge : nut, 0.26]);
  }
  hook.push([V(0.15, -0.084, 0), 0.014, nut, 0.25], [V(0.15, -0.081, 0), 0, oak, 0.24]);
  tube(hook, 10, V(0, 0, 1));
  for (let k = 0; k < ribs; k++) {
    const rail: Ring[] = [];
    const cross = axis(k + ribs / 4);
    for (let i = 0; i <= rings; i++) {
      rail.push([rim(k, (i * R) / rings, -0.006), 0.0034, iron, 0.36]);
    }
    rail.push(
[rim(k, 0.625, -0.006), 0.0066, brass, 0.62],
      [rim(k, 0.639, -0.006), 0.0066, edge, 0.67],
[rim(k, 0.643, -0.006), 0, brass, 0.53]
);
    tube(rail, 5, cross);
    const pivot = rim(k, 0.323, -0.008);
    tube([
      [axis(k).multiplyScalar(0.016).setY(0.471), 0.0039, iron, 0.46],
      [pivot.clone().addScaledVector(axis(k), -0.016).setY(pivot.y - 0.014), 0.0028, iron, 0.37],
      [pivot, 0.0041, brass, 0.47],
    ], 5, cross);
    tube([
      [pivot.clone().addScaledVector(cross, -0.008), 0, edge, 0.6],
      [pivot.clone().addScaledVector(cross, -0.006), 0.0066, brass, 0.55],
      [pivot.clone().addScaledVector(cross, 0.006), 0.0066, brass, 0.5],
      [pivot.clone().addScaledVector(cross, 0.008), 0, edge, 0.6],
    ], 6, V(0, 1, 0));
  }
  const shell = new T.BufferGeometry();
  shell.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  shell.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  shell.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  shell.setIndex(faces);
  shell.computeVertexNormals();
  const uniforms = {
    wet: { value: 0 }, blocked: { value: 0 }, tilt: { value: 0 }, clock: { value: 0 },
  };
  const skin = new T.ShaderMaterial({
    uniforms,
    vertexColors: true,
    side: T.DoubleSide,
    vertexShader: `
      varying vec2 cut;
      varying vec3 base, local;
      varying float light;
      void main() {
        cut=uv;
        local=position;
        base=color;
        vec4 p=modelViewMatrix*vec4(position,1.);
        vec3 n=normalMatrix*normal;
        n*=inversesqrt(max(dot(n,n),.000001));
        // Broad fluorescent ceiling reflected along the steel shaft.
        vec3 eye=normalize(-p.xyz);
        vec3 s=normalize(vec3(-.45,.69,.56)+eye);
        float spec=max(0.,dot(n,s));
        spec*=spec;
        spec*=spec;
        float fres=1.-abs(dot(n,eye));
        light=spec*spec+.21*fres*fres;
        if(uv.y<0.) {
          float l=.62+.43*dot(n,vec3(-.44,.72,.53));
          base*=vec3(1.03,.96,.91)*l;
          base+=vec3(.57,.72,.79)*uv.x*light;
        }
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      varying vec2 cut;
      varying vec3 base, local;
      varying float light;
      uniform float wet, blocked, tilt;
      void main() {
        vec3 c=base;
        if (cut.y>=0.) {
          // Slightly faded dye at a double-turned hem and under the ribs.
          vec2 span=max(fwidth(cut),vec2(.0001));
          float rib=min(cut.x,1.-cut.x);
          c*=.60+.40*smoothstep(.003,.092,rib);
          float hem=1.-cut.y;
          float border=1.-smoothstep(.029-span.y,.029+span.y,hem);
          c*=1.-.34*border;
          float trim=1.-smoothstep(.003,.003+span.y,abs(hem-.013));
          float stitch=1.-smoothstep(.0008,.0008+span.y,abs(hem-.033));
          float line=1.-smoothstep(.15,.48,abs(fract(32.*cut.x)-.5));
          c+=vec3(.28,.128,.054)*trim+vec3(.19,.082,.035)*stitch*mix(line,.6,smoothstep(.005,.028,span.x));
          // Coarser fibres disappear at distance instead of crawling.
          vec2 cloth=vec2(local.x+.44*local.z,local.z-.44*local.x)*233.;
          float grain=fract(52.982*fract(dot(floor(cloth),vec2(.06711,.00583))))-.5;
          float fine=1.-smoothstep(.43,1.48,max(span.y*.624,span.x*.38*cut.y)*233.);
          float thread=abs(fract(cloth.y)-.5)-.25;
          c*=1.+fine*(.119*grain+.11*thread)-wet*(.035+.114*border);
          c+=vec3(.026,.042,.065)*light*(.28+.72*wet);
          // The flash transmits through the dye, not the whole screen.
          vec2 p=(local.xz-mix(vec2(-.194,-.53),vec2(-.144,-.313),tilt))*vec2(2.91,4.65);
          float pool=max(0.,1.-dot(p,p));
          c+=blocked*pool*pool*vec3(.53,.176,.09)*(.53+.47*smoothstep(.0,.10,rib));
        } else {
          c+=vec3(.41,.39,.31)*blocked*light*cut.x;
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
  const canopy = new T.Mesh(shell, skin);
  canopy.name = "红绸 · 铜骨";
  root.add(canopy);

  // Slide towards a ferrule, swell, let go. Only the two visible sides
  // drip so that the centre of the viewfinder stays free. The view-space
  // fall stays vertical as the wrist tilts. All beads share one draw.
  const drops = new T.BufferGeometry();
  const vertices: number[] = [];
  const motion: number[] = [];
  const coords: number[] = [];
  const index: number[] = [];
  for (const k of [4, 6]) {
    for (let j = 0; j < 5; j++) {
      const direction = k === 4 ? -1 : 1;
      const start = 0.085 + j * 0.098;
      const dest = j === 0 ? 0 : start - 0.055 - 0.012 * (j % 3);
      const bead = (t: number) => fabric(k + Math.min(0, direction), direction > 0 ? t : 1 - t, 1);
      const p = bead(start);
      const d = bead(dest).sub(p);
      const n = vertices.length / 3;
      for (let i = 0; i < 4; i++) {
        vertices.push(p.x, p.y - 0.004, p.z);
        motion.push(d.x, d.y, d.z, j + (k === 4 ? 0 : 5));
        coords.push(i % 2 ? 1 : -1, i > 1 ? 1 : -1);
      }
      index.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
    }
  }
  drops.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  drops.setAttribute("motion", new T.Float32BufferAttribute(motion, 4));
  drops.setAttribute("uv", new T.Float32BufferAttribute(coords, 2));
  drops.setIndex(index);
  drops.computeBoundingSphere();
  drops.boundingSphere!.radius += 0.27;
  const water = new T.Mesh(drops, new T.ShaderMaterial({
    uniforms,
transparent: true,
depthWrite: false,
    vertexShader: `
      attribute vec4 motion;
      varying vec2 mark;
      varying float alpha;
      uniform float clock, wet;
      void main() {
        float seed=motion.w;
        float t=fract(clock*(.49+.37*fract(seed*.3842))+seed*.618);
        float fall=clamp((t-.78)/.22,0.,1.);
        float slide=smoothstep(0.,.78,t);
        vec4 p=modelViewMatrix*vec4(position+motion.xyz*slide,1.);
        float unit=length(modelViewMatrix[0].xyz);
        float size=.0022+.0016*fract(seed*.782+.12)+.0012*slide;
        p.xy+=unit*(uv*vec2(size-.001*fall,1.4*size+.014*fall)-vec2(0.,.002+.19*fall*fall));
        gl_Position=projectionMatrix*p;
        mark=uv;
        alpha=wet*smoothstep(.0,.26,t)*(1.-smoothstep(.79,.995,t));
      }`,
    fragmentShader: `
      varying vec2 mark;
      varying float alpha;
      uniform float blocked;
      void main() {
        float r=dot(mark,mark);
        float glint=max(0.,1.-1.63*dot(mark+vec2(.21,-.24),mark+vec2(.21,-.24)));
        vec3 c=mix(vec3(.16,.25,.31),vec3(.83,.97,1.),glint+blocked*.26);
        gl_FragColor=vec4(c,alpha*(.56+.43*glint)*(1.-smoothstep(.48,1.,r)));
        #include <colorspace_fragment>
      }`,
  }));
  water.name = "沿伞滴水";
  water.visible = false;
  root.add(water);
  function tick(time: number, rain: number, flash: number, duck: number) {
    uniforms.clock.value = time;
    uniforms.wet.value = rain;
    uniforms.blocked.value = flash;
    uniforms.tilt.value = duck;
    water.visible = rain > 0.01;
  }
  return { root, tick };
}
