import * as T from "three";
import { half, paint, pi, plane, scene } from "./art";
import { LaneBatch } from "./laneBatch";
import { curb } from "./lanePlan";
import type { Play } from "./play";

function stream(seed: number) {
  return () => {
    seed = (1664525 * seed + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function skyline(time: { value: number }) {
  const r = stream(113);
  const map = paint(2048, 768, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#091923");
    sky.addColorStop(0.37, "#243442");
    sky.addColorStop(0.68, "#395361");
    sky.addColorStop(1, "#19404f");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 350; i++) {
      c.fillStyle = r() < 0.52 ? "#4b666f0e" : "#33414d18";
      c.beginPath();
      c.ellipse(r() * w, r() * h, r() * 361, r() * 63, 0, 0, pi * 2);
      c.fill();
    }
    for (let row = 0; row < 2; row++) {
      let x = -11;
      while (x < w) {
        const height = 110 + r() * 439;
        const y = h - height;
        const width = 52 + r() * 119;
        c.fillStyle = row ? "#182732" : "#2b3a48";
        c.fillRect(x, y, width, height);
        c.fillRect(x + 9, y - 12, width * 0.48, 13);
        c.fillStyle = "#111b226d";
        c.fillRect(x + width * 0.68, y, width * 0.32, height);
        if (r() < 0.36) {
          c.fillRect(x + width * 0.5, y - 67, 2, 57);
          c.fillStyle = "#fc7053";
          c.fillRect(x + width * 0.5 - 1, y - 69, 4, 4);
        }
        for (let u = x + 6; u < x + width - 8; u += 11) for (let v = y + 7; v < h; v += 18) {
            c.fillStyle = r() < 0.77 ? "#324451" : r() < 0.62 ? "#dfba85" : "#8eacbd";
            c.fillRect(u, v, 6, 9);
          }
        x += width + 2 + r() * 24;
      }
    }
  });
  map.wrapS = T.RepeatWrapping;
  const sky = new T.Mesh(
    new T.SphereGeometry(1, 32, 20),
    new T.ShaderMaterial({
      uniforms: { sky: { value: map }, time },
      side: T.BackSide,
      depthWrite: false,
      depthTest: false,
      vertexShader: `
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        p.z=p.w*.999;
        gl_Position=p;
      }`,
      fragmentShader: `
      uniform sampler2D sky;
      uniform float time;
      varying vec3 ray;
      void main(){
        vec3 a=normalize(ray);
        vec2 st=vec2(atan(a.x,a.z)*.159155+.5,asin(a.y)*.63662);
        vec3 c=texture2D(sky,st).rgb;
        float haze=smoothstep(.09,.95,st.y);
        c=mix(c,vec3(.025,.049,.079),.53-.39*haze);
        c*=.986+.023*sin(time*.74+st.x*41.);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -12;
  return sky;
}

// Compact projection of shop signs, windows and traffic lamps for the wet
// paving. Nearby high-frequency rain ripples and worn patches break up the
// reflection without needing another camera pass.
function reflections() {
  const map = paint(1104, 480, (c) => {
    c.fillStyle = "black";
    c.fillRect(0, 0, 1104, 480);
    c.globalCompositeOperation = "lighter";
    function bar(x: number, z: number, w: number, d: number, tint: string) {
      c.save();
      c.translate((x + 18) * 24, (z - 27) * 24);
      c.shadowBlur = 29;
      c.shadowColor = tint;
      c.fillStyle = tint;
      c.fillRect(-w * 12, -d * 12, w * 24, d * 24);
      c.restore();
    }
    for (const s of [-1, 1]) {
      for (const [i, u] of Array.from([4.26, 8.89, 13.52].entries())) {
        bar(s * u, 29.34, 4.24, 0.411, ["#ef643d", "#5be0e5", "#ffb961"][i]);
        bar(s * u, 44.71, 4.18, 0.432, ["#70dcf9", "#ff6741", "#d39342"][i]);
        bar(s * u, 29.856, 2.77, 0.093, "#fbcb98");
        bar(s * u, 44.299, 3.21, 0.116, "#f5815d");
      }
      for (const z of [33.126, 40.872]) {
        bar(s * 8, z, 4.43, 0.414, s < 0 ? "#48e6f8" : "#ffc172");
        bar(s * 8, z + (z > 37 ? 0.4 : -0.4), 2.811, 0.116, "#fff4c4");
      }
      for (let i = 0; i < 8; i++) bar(s * 15.3, 30.2 + i * 1.92, 0.345, 0.356, "#ff5932");
      bar(s * 15.657, 31, 0.268, 0.787, "#ffb35b");
      for (const u of [4.12, 12.14]) {
        bar(s * u, 37, 0.514, 2.928, s < 0 ? "#48d8f6" : "#ed5738");
      }
      bar(s * 1.71, 37, 0.338, 3.1, "#e44823");
      bar(s * 2, 32, 0.265, 0.371, "#6edcf2");
    }
    bar(15.83, 34.1, 0.547, 2.612, "#6ff8db");
    bar(15.83, 41.5, 0.54, 2.583, "#efa869");
    bar(23.212, 40.51, 0.36, 3.214, "#ffa54f");
    bar(0, 44.816, 3.91, 0.36, "#6de5ff");
    bar(0, 29.138, 3.22, 0.431, "#f3c780");
  });
  map.flipY = false;
  return map;
}
function noiseField() {
  const rand = stream(1375);
  const data = Uint8Array.from({ length: 256 * 256 * 4 }, () => rand() * 255);
  const map = new T.DataTexture(data, 256, 256, T.RGBAFormat);
  map.wrapT = T.RepeatWrapping;
  map.wrapS = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

function puddles(time: { value: number }) {
  const sheen = new T.ShaderMaterial({
    uniforms: { time, tints: { value: reflections() }, grain: { value: noiseField() } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 wp;
      void main(){
        wp=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }
    `,
    fragmentShader: `
      uniform sampler2D tints,grain;
      uniform float time;
      varying vec3 wp;
      float rings(vec2 p){
        vec4 cell=texture2D(grain,(floor(p)+.5)/256.);
        float d=length(fract(p)-.281-.438*cell.xy);
        float age=fract(time*(1.04+.63*cell.w)+cell.z);
        float band=abs(d-age*.184);
        float waves=(1.-smoothstep(.001,.009+min(.017,fwidth(d)),band))+.32*(1.-smoothstep(.003,.011,abs(band-.028)));
        return waves*(1.-age)*smoothstep(0.,.057,d);
      }
      vec3 reflected(vec2 p){
        return texture2D(tints,(p+vec2(18.,-27.))/vec2(46.,20.)).rgb;
      }
      void main(){
        vec2 p=wp.xz;
        float x=abs(p.x);
        if(x>4.02&&x<12.03&&p.y>33.12&&p.y<40.88)discard;
        if(p.x>16.&&p.y<37.46)discard;
        vec3 eye=cameraPosition-wp;
        float dist=length(eye);
        eye/=max(.001,dist);
        vec4 coarse=texture2D(grain,p*.00292);
        vec4 fine=texture2D(grain,p*.141);
        vec4 cracks=texture2D(grain,p*.0197);
        float droplet=(rings(p*1.453)+.67*rings(p*2.136+12.69))*(1.-smoothstep(5.,12.,dist));
        float level=.69*coarse.x+.28*cracks.y+.11*fine.z;
        float slick=smoothstep(.346,.749,level);
        float fresnel=pow(1.-clamp(eye.y,.0,1.),2.);
        vec2 n=(.093*(fine.xy-.5)+.081*(cracks.zw-.5)+.045*droplet)*(1.17-slick*.67);
        vec2 ray=(-eye.xz+n)/max(.17,eye.y+n.y*.61);
        vec2 hit=p+ray*2.53;
        vec3 glow=reflected(hit)*.419;
        for(int i=0;i<4;i++){
          float offset=(float(i)-1.5)*.286;
          glow+=reflected(hit+ray*offset)*.177;
        }
        vec3 sky=vec3(.019,.04,.075)*fresnel;
        vec3 c=sky+glow*(.61+.67*slick)*(fresnel+.256);
        c+=vec3(.082,.138,.156)*droplet*(.296+slick*.75);
        float opacity=.221+.25*slick+.156*fresnel+.111*droplet;
        float fade=1.-smoothstep(12.,25.,dist);
        gl_FragColor=vec4(c,opacity*fade);
        #include <colorspace_fragment>
      }
    `,
  });
  const surface = plane(sheen, 5, curb + 0.005, 37, 41.989, 15.986, 0, 0, -half);
  surface.renderOrder = -2;
  return surface;
}

function rain(time: { value: number }) {
  const vertices: number[] = [];
  const offsets: number[] = [];
  const r = stream(13);
  for (let j = 0; j < 4700; j++) {
    const x = r() * 42 - 16;
    const u = Math.abs(x);
    const z = 29 + r() * 16;
    if (
      (u > 4 && u < 12 && z > 33.1 && z < 40.91) ||
      (x > 16 && z < 37.42) ||
      (x > 23.15 && z > 38.1 && z < 42.84)
    ) continue;
    const offset = r() * 14;
    for (let n = 0; n < 2; n++) {
      vertices.push(x + n * 0.018, n * (0.102 + r() * 0.138), z + n * 0.016);
      offsets.push(offset);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("seed", new T.Float32BufferAttribute(offsets, 1));
  const material = new T.ShaderMaterial({
    uniforms: { time },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float time;
      attribute float seed;
      varying float light;
      void main(){
        float speed=6.25+fract(seed*1.823)*5.06;
        float height=mod(seed-speed*time,14.);
        vec3 p=position+vec3(.061*height,height-3.6,.18*sin(1.41*time+.49*seed));
        float d=distance(cameraPosition,p);
        light=smoothstep(.811,2.43,d)*(1.-smoothstep(9.,19.,d))*(.17-.49*position.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader: `
      varying float light;
      void main(){
        gl_FragColor=vec4(.42,.73,.86,light);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new T.LineSegments(geo, material);
  mesh.frustumCulled = false;
  return mesh;
}

function utilityCovers(b: LaneBatch) {
  for (const s of [-1, 1]) {
    for (const z of [29.417, 44.577]) {
      b.box(s * 8.932, 0.008, z, 13.648, 0.015, 0.173, 0x455355, 1);
      for (let i = 0; i < 87; i++) b.box(s * (2.233 + i * 0.155), 0.019, z, 0.063, 0.009, 0.138, 0x121e21);
    }
    b.box(s * 15.782, 0.011, 37, 0.081, 0.02, 15.337, 0x354549, 1);
    for (const z of [31.638, 42.376]) {
      b.box(s * 5.397, 0.007, z, 2.878, 0.014, 0.053, 0xb18445);
      b.box(s * 6.802, 0.007, z + (z > 37 ? 0.85 : -0.85), 0.046, 0.014, 1.72, 0xc89957);
    }
  }
  const disk = paint(312, 312, (c) => {
    c.translate(156, 156);
    c.fillStyle = "#3b4141";
    c.beginPath();
    c.arc(0, 0, 154, 0, pi * 2);
    c.fill();
    c.strokeStyle = "#191e20";
    c.lineWidth = 7;
    for (const r of [151, 137, 75, 61]) {
      c.beginPath();
      c.arc(0, 0, r, 0, pi * 2);
      c.stroke();
    }
    c.fillStyle = "#777567";
    c.font = "bold 29px Microsoft YaHei";
    c.textAlign = "center";
    c.fillText("雨水", 0, 12);
    for (let i = 0; i < 29; i++) {
      c.rotate((pi * 2) / 29);
      c.fillStyle = "#7f8176";
      c.fillRect(-3, 81, 6, 47);
      c.fillStyle = "#282d2b";
      c.fillRect(3, 82, 4, 47);
    }
  });
  const material = new T.MeshBasicMaterial({ map: disk, alphaTest: 0.46 });
  for (const [x, z] of [
    [2.857, 35.16],
    [-2.769, 38.812],
    [13.136, 31.67],
    [21.981, 41.635],
    [-12.94, 43.64],
  ]) {
    plane(material, x, curb + 0.017, z, 0.687, 0.687, 0, x, -half);
  }
}
export function streetWeather() {
  const time = { value: 0 };
  const sky = skyline(time);
  const wet = puddles(time);
  const drops = rain(time);
  const details = new LaneBatch(curb, "巷里的排水沟");
  utilityCovers(details);
  details.bake();
  scene.add(sky, drops);
  return (clock: number, p?: Play) => {
    time.value = clock;
    sky.visible = !p || (p.z > 16 && p.z < 53);
    drops.visible = sky.visible;
    wet.visible = sky.visible;
    details.root.visible = !p || (p.z > 6 && p.z < 62);
  };
}
