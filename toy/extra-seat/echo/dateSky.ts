import * as T from "three";
import { paint, pi } from "./art";
import { riverX } from "./datePlan";
import type { Kit } from "./dateKit";
import { dateFog, panorama } from "./dateLight";

function skyline(k: Kit) {
  const sky = paint(4096, 1024, (c, w, h) => {
    const random = () => k.random();
    function halo(x: number, y: number, r: number, color: string) {
      const circle = c.createRadialGradient(x, y, 0, x, y, r);
      circle.addColorStop(0, color);
      circle.addColorStop(1, `${color.slice(0, 7)}00`);
      c.fillStyle = circle;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const background = c.createLinearGradient(0, 0, 0, h);
    background.addColorStop(0, "#071426");
    background.addColorStop(0.27, "#1c324e");
    background.addColorStop(0.485, "#8f6971");
    background.addColorStop(0.62, "#49758a");
    background.addColorStop(1, "#081521");
    c.fillStyle = background;
    c.fillRect(0, 0, w, h);
    halo(2721, 302, 242, "#ffcfa538");
    halo(726, 315, 548, "#f2a07f2f");
    halo(3470, 473, 344, "#4d99d948");
    for (let i = 0; i < 460; i++) {
      const x = random() * w;
      const y = random() * 519;
      c.save();
      c.translate(x, y);
      c.scale(1 + random() * 3.2, 0.35 + random() * 0.41);
      halo(0, 0, 38 + random() * 115, random() > 0.54 ? "#0214232c" : "#6e829b1d");
      c.restore();
    }
    for (let i = 0; i < 3200; i++) {
      c.fillStyle = `#f2fae8${random() > 0.9 ? "55" : "1f"}`;
      c.fillRect(random() * w, random() * 460, random() * 1.5 + 0.4, 0.92);
    }

    function tower(cx: number, top: number, scale: number) {
      c.save();
      c.translate(cx, top);
      c.scale(scale, scale);
      const beam = c.createLinearGradient(0, 99, 0, 410);
      beam.addColorStop(0, "#6ce6fe");
      beam.addColorStop(0.41, "#a76ce2");
      beam.addColorStop(0.74, "#f35786");
      beam.addColorStop(1, "#efc267");
      c.fillStyle = "#373749";
      c.fillRect(-8, 80, 16, 344);
      c.fillRect(-2, 0, 4, 108);
      c.fillStyle = "#e1d7b7";
      c.fillRect(-1, 0, 1, 97);
      c.fillRect(-5, 24, 10, 3);
      c.fillRect(-5, 54, 10, 3);
      c.strokeStyle = beam;
      c.lineWidth = 1.27;
      for (let j = 0; j < 18; j++) {
        const a = (j / 18) * pi * 2;
        c.beginPath();
        c.moveTo(Math.cos(a) * 26, 89);
        c.lineTo(Math.cos(a + 2.36) * 44, 410);
        c.stroke();
      }
      c.strokeStyle = "#f7e2ee72";
      c.lineWidth = 1.07;
      for (let y = 93; y < 410; y += 8) {
        const r = Math.hypot((y - 210) * 0.195, 12.4);
        c.beginPath();
        c.moveTo(-r, y);
        c.lineTo(r, y);
        c.stroke();
      }
      c.fillStyle = "#fff6de";
      c.fillRect(-28, 86, 56, 4);
      c.fillRect(-24, 104, 48, 2);
      c.fillRect(-22, 112, 44, 2);
      c.fillStyle = "#f56c81";
      c.fillRect(-2, 0, 4, 4);
      halo(0, 1, 14, "#ff5b49a6");
      halo(0, 107, 57, "#73cfff8d");
      halo(0, 267, 68, "#fc3f756b");
      c.restore();
    }

    for (let layer = 0; layer < 3; layer++) {
      const base = 550 + layer * 21;
      let x = -48;
      while (x < w) {
        const bw = 18 + random() * 64;
        const ht = 54 + random() ** 1.55 * (240 - layer * 45);
        const y = base - ht;
        const dark = ["#33405a", "#23364a", "#13283c"][layer];
        const bright = ["#455470", "#314965", "#1d374e"][layer];
        c.fillStyle = dark;
        c.fillRect(x, y, bw, ht);
        c.fillRect(x + 5, y - 4, bw * 0.47, 6);
        c.fillRect(x + 9, y - 12, bw * 0.23, 8);
        c.fillStyle = bright;
        c.fillRect(x + bw * 0.77, y, bw * 0.24, ht);
        if (random() > 0.64) {
          const color = random() > 0.6 ? "#ffad78" : random() > 0.42 ? "#6edbf8" : "#b6b9f5";
          c.fillStyle = color;
          c.fillRect(x + bw * 0.037, y, bw * 0.93, 1.53);
          c.fillRect(x + 2, y, 1.18, ht);
          if (random() > 0.3) c.fillRect(x + bw * 0.756, y, 1.68, ht * 0.86);
          halo(x + bw * 0.45, y, 29, `${color}3a`);
        }
        if (random() > 0.47) {
          c.fillStyle = dark;
          c.fillRect(x + 6, y - 24, 1, 23);
          c.fillStyle = "#eb574c";
          c.fillRect(x + 6, y - 25, 1.3, 1.5);
          halo(x + 6, y - 25, 5, "#ff5d47ad");
        }
        let level = 0;
        for (let row = y + 6; row < base - 5; row += 7) {
          level++;
          const busy = random() > 0.8;
          for (let col = x + 4; col < x + bw - 3; col += 5.5) {
            c.fillStyle =
              random() < (busy ? 0.52 : 0.19)
                ? random() > 0.52
                  ? "#ffdc94"
                  : random() > 0.4
                    ? "#b1e6ff"
                    : "#ff966a"
                : random() > 0.6
                  ? "#01152b68"
                  : "#6583a534";
            c.globalAlpha = 0.29 + 0.63 * random();
            c.fillRect(col, row, 3.72, 3.2 + random() * 1.37);
          }
          c.globalAlpha = 1;
          c.fillStyle = level % 4 ? "#00152868" : "#88acbf38";
          c.fillRect(x, row + 5, bw, 1);
        }
        x += bw * 0.88 + random() * 12;
      }
      if (layer === 1) tower(w * 0.743, 85, 1.17);
    }
    c.fillStyle = "#102333";
    c.fillRect(0, 590, w, 434);
    const water = c.createLinearGradient(0, 590, 0, 810);
    water.addColorStop(0, "#244355");
    water.addColorStop(1, "#0a1c2e");
    c.fillStyle = water;
    c.fillRect(0, 590, w, 420);
    for (let i = 0; i < 2048; i++) {
      const x = w * random();
      c.fillStyle = random() > 0.6 ? "#ffbd85" : "#a9e9fe";
      c.fillRect(x, 583 + random() * 7, 1 + random() * 2, 1.5);
      if (i % 3 === 0) {
        for (let n = 0; n < 26; n++) {
          c.globalAlpha = random() * 0.35;
          c.fillRect(x - 13 * random(), 594 + random() ** 2 * 258, random() * 16, 1.3);
        }
        c.globalAlpha = 1;
      }
    }
    for (let i = 0; i < 100; i++) {
      const x = w * random();
      halo(x, 583, 13 + 17 * random(), random() > 0.54 ? "#ffa65776" : "#9bdeff73");
    }
    for (let i = 0; i < 46000; i++) {
      c.fillStyle = random() > 0.5 ? "#050f2211" : "#fff1";
      c.fillRect(random() * w, random() * h, 1.3, 1.3);
    }
  });
  sky.wrapS = T.RepeatWrapping;
  return sky;
}

// Draw after the opaque city so covered sky fragments can fail the depth
// test before sampling the panorama. Keep the clear depth for glass and rain.
export function atmosphere(k: Kit) {
  const city = skyline(k);
  k.lights.uniforms.city.value = city;
  const dome = new T.Mesh(
    new T.SphereGeometry(1, 40, 24),
    new T.ShaderMaterial({
      uniforms: { ...k.mood, city: { value: city } },
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `
      varying vec3 direction;
      void main(){
        direction=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        p.z=p.w;
        gl_Position=p;
      }
    `,
      fragmentShader: `
      uniform float t, fear, peace;
      varying vec3 direction;
    ${panorama}
      void main(){
        gl_FragColor=vec4(skyColor(normalize(direction)),1.);
        #include <colorspace_fragment>
      }
    `,
    }),
  );
  dome.frustumCulled = false;
  dome.renderOrder = 20;
  k.root.add(dome);

  const vertices: number[] = [];
  const phase: number[] = [];
  const speed: number[] = [];
  for (let i = 0; i < 5200; i++) {
    const x = (k.random() - 0.5) * 52;
    const z = 2 + k.random() * 46;
    if (
      Math.abs(x) < 22 &&
      z < 48 &&
      ((Math.abs(x) > 5.41 && Math.abs(x) < 17.6 && z > 15.1 && z < 31.9) ||
        (Math.abs(x) < 3.95 && (z < 14.5 || z > 45.8)) ||
        (z > 36.5 && z < 39.5))
    ) continue;
    const offset = k.random() * 12;
    const v = 5.9 + 4.5 * k.random();
    for (let end = 0; end < 2; end++) {
      vertices.push(x + riverX + 0.026 * end, 0.14 * end, z + 0.018 * end);
      phase.push(offset);
      speed.push(v);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("phase", new T.Float32BufferAttribute(phase, 1));
  geometry.setAttribute("speed", new T.Float32BufferAttribute(speed, 1));
  const rain = new T.LineSegments(
    geometry,
    new T.ShaderMaterial({
      uniforms: k.mood,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      attribute float speed,phase;
      varying float alpha;
      uniform float t;
      void main(){
        vec3 p=position;
        float h=mod(phase-speed*t,12.);
        p.y+=h;
        p.x+=(h-6.)*.061+.24*sin(t+.2*p.z);
        float dist=distance(cameraPosition,p);
        alpha=(.12-position.y*.52)*smoothstep(.67,2.4,dist)*(1.-smoothstep(10.,21.,dist));
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }
    `,
      fragmentShader: `
      varying float alpha;
      uniform float fear;
      void main(){
        gl_FragColor=vec4(.43,.67,.88,alpha*(1.+.6*fear));
        #include <colorspace_fragment>
      }
    `,
    }),
  );
  rain.frustumCulled = false;
  rain.renderOrder = 1;
  k.root.add(rain);

  const glass = new T.ShaderMaterial({
    uniforms: { ...k.mood, city: { value: city } },
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 wp,normalV;
      void main(){
        wp=(modelMatrix*vec4(position,1.)).xyz;
        normalV=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }
    `,
    fragmentShader: `${dateFog + panorama}
      varying vec3 normalV;
      uniform vec4 paneWave;
      float scatter(vec2 p){return fract(sin(dot(p,vec2(38.948,11.971)))*19845.525);}
      void main(){
        vec3 eye=normalize(wp-cameraPosition);
        vec3 n=normalize(normalV);
        vec2 s=abs(n.x)>.6?wp.zy:wp.xy;
        vec2 st=s*vec2(37.,24.);
        vec2 cell=floor(st);
        vec2 delta=fract(st)-vec2(.16+.66*scatter(cell),.32+.38*scatter(cell+7.));
        float drop=(1.-smoothstep(.065,.17,length(delta)))*step(.64,scatter(cell-1.));
        float f=pow(max(0.,1.-abs(dot(eye,n))),3.);
        vec3 refl=skyColor(reflect(eye,n));
        vec3 tint=vec3(.049,.108,.14);
        float drip=1.-smoothstep(.0,.031,abs(fract(s.x*21.34)-.4));
        drip*=smoothstep(.89,1.,fract(s.y*.24+t*.14+scatter(vec2(floor(s.x*21.34)))));
        vec3 shade=tint+refl*1.5+vec3(.53,.74,.85)*(drop*.36+drip*.44);
        float opacity=.14+.24*f+.09*drop+.17*drip;
        // One pulse on the actual shop pane. The first is a bright coin
        // strike, then the water shivers where the knuckles touch it.
        if(paneWave.w>=0.){
          vec3 off=wp-paneWave.xyz;
          if(dot(off,off)<.23){
            float r=length(off);
            float count=min(3.,floor(paneWave.w));
            float age=paneWave.w-count;
            float hand=step(1.,count);
            float smear=scatter(cell)-.5;
            float ripple=abs(r-.033-.34*sqrt(age)+.018*smear);
            float ring=1.-smoothstep(.002,.018+age*.041,ripple);
            float flare=(1.-smoothstep(.012,.055,r))*(1.-smoothstep(.01,.154,age));
            float pulse=(1.-smoothstep(.02,.38,age))*(ring*(.29-.12*hand)+drop*.86+flare*.58);
            shade+=mix(vec3(.51,.83,1.),vec3(1.,.63,.38),hand)*pulse;
            opacity+=pulse*.37;
            if(count>0.){
              // Four warm, imperfect knuckle prints in the condensation.
              // On the final knock the wrist slips and leaves thin runs.
              vec2 q=vec2(abs(n.x)>.6?off.z:off.x,off.y);
              q.x+=q.y*.105;
              float j=clamp(floor(q.x*40.+2.),0.,3.)-1.5;
              q-=vec2(j*.025,.024-.007*j*j+.005*j);
              float end=step(3.,count);
              float line=end*(.085+.053*(j+1.5))*smoothstep(.09,1.21,age);
              float tail=clamp(-q.y,0.,line);
              q.x+=.004*sin(tail*68.+j)+.0019*smear;
              float width=.012-.009*smoothstep(.0,.085,tail);
              float nick=length(vec2(q.x,max(0.,abs(q.y+tail)-.005)));
              float mark=(1.-smoothstep(.001,width+.004,nick))*
                (1.-smoothstep(.14,mix(.81,1.78,end),age));
              float bead=(1.-smoothstep(.001,.008,length(q+vec2(.0,line))))*end;
              float dew=mark*.54+bead*.34*(1.-smoothstep(.86,1.77,age));
              shade+=vec3(.56,.72,.73)*dew;
              opacity+=dew*.43;
            }
          }
        }
        gl_FragColor=vec4(air(shade),min(.96,opacity));
        #include <colorspace_fragment>
      }
    `,
  });
  glass.forceSinglePass = true;
  return (x: number, y: number, z: number, w: number, h: number, ry: number, rx = 0) => {
    const item = new T.Mesh(new T.PlaneGeometry(w, h), glass);
    item.rotation.set(rx, ry, 0, "YXZ");
    item.position.set(x, y, z);
    item.renderOrder = 3;
    k.root.add(item);
    return item;
  };
}
export type Pane = ReturnType<typeof atmosphere>;
