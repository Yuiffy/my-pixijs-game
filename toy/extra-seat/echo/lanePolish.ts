import * as T from "three";
import { half, paint, plane } from "./art";
import type { LaneBatch } from "./laneBatch";

// The ceiling fixtures are stationary. Intersect the reflected eye ray
// with their height to put highlights in the right place from every
// angle, without a second scene render or a framebuffer-sized texture.
export function polishedFloor(b: LaneBatch, z: number, width: number, depth: number) {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { band: { value: z } },
    vertexShader: `
     varying vec3 point;
     void main(){
       vec4 p=modelMatrix*vec4(position,1.);
       point=p.xyz;
       gl_Position=projectionMatrix*viewMatrix*p;
     }
   `,
    fragmentShader: `
     uniform float band;
     varying vec3 point;
     float noise2(vec2 p){
       vec3 p3=fract(vec3(p.xyx)*.1031);
       p3+=dot(p3,p3.yzx+33.33);
       return fract((p3.x+p3.y)*p3.z);
     }
     void main(){
       vec3 eye=cameraPosition-point;
       float distance=length(eye);
       if(distance>13.)discard;
       vec2 uv=point.xz;
       float rough=noise2(floor(uv*133.));
       float finish=.69+.31*rough;
       vec2 source=uv-eye.xz*2.86/max(.26,eye.y);
       source+=(rough-.5)*(.07+.022*distance);
       float id=clamp(floor((abs(source.x)-1.63)/4.02+.5),0.,3.);
       float x=1.63+4.02*id;
       float dz=abs(source.y-(band<75.?71.2:79.49));
       if(band<65.){
         dz=min(min(abs(source.y-53.4),abs(source.y-57.8)),abs(source.y-62.26));
         if(id!=2.)dz=min(dz,abs(source.y-65.9));
       }
       float grain=noise2(floor(uv*vec2(9.,114.)));
       float spread=.068+.032*distance+.033*grain;
       vec2 offset=max(vec2(abs(abs(source.x)-x)-.618,dz-.054),vec2(0.));
       float q=length(offset)/spread;
       float strip=.103*exp2(-q*1.33)+.049*exp2(-q*.36);
       vec3 tint=band>75.?vec3(1.,.67,.431):vec3(.591,.918,1.);
       float view=pow(1.-clamp(eye.y/distance,0.,1.),1.71);
       float fade=1.-smoothstep(7.,13.,distance);
       // Dim spill from the long platform lights and ad cases.
       float side=band<65.?abs(abs(source.x)-14.7):abs(source.y-(band>75.?77.33:72.72));
       float wash=.063*exp2(-side*1.5)*view;
       float level=(strip*(.53+view)+wash)*finish*fade;
       gl_FragColor=vec4(tint,level);
       #include <colorspace_fragment>
     }
   `,
  });
  plane(material, 0, 0.0034, z, width, depth, 0, 0, -half, b.root);
}

// Two sets of wet soles leave the stairs together and approach the two
// pressure pads. The print fades as each shoe dries on the tiled floor.
export function wetFootsteps(b: LaneBatch) {
  const map = paint(112, 224, (c) => {
    c.translate(56, 112);
    c.fillStyle = "#17222a";
    c.shadowBlur = 6;
    c.shadowColor = "#16191aff";
    c.beginPath();
    c.moveTo(-35, 78);
    c.quadraticCurveTo(-41, 48, -27, 22);
    c.quadraticCurveTo(-24, 0, -44, -34);
    c.bezierCurveTo(-55, -101, -16, -106, 17, -98);
    c.bezierCurveTo(57, -76, 46, -29, 34, 12);
    c.bezierCurveTo(32, 44, 42, 63, 24, 88);
    c.quadraticCurveTo(-4, 106, -35, 78);
    c.fill();
    c.clip();
    c.globalCompositeOperation = "destination-out";
    c.shadowBlur = 0;
    c.fillRect(-41, 18, 92, 11);
    for (let j = 0; j < 13; j++) {
      const y = -85 + j * 14;
      c.lineWidth = 5;
      c.strokeStyle = "#292c2dd6";
      c.beginPath();
      c.moveTo(-47, y);
      c.lineTo(-8, y + 7);
      c.lineTo(48, y - 7);
      c.stroke();
    }
    c.globalAlpha = 0.68;
    for (let i = 0; i < 263; i++) c.fillRect(49 * Math.sin(i * 0.527), 103 * Math.cos(i * 23.871), 2 + (i % 5), 4);
  });
  const coords: number[] = [];
  const colors: number[] = [];
  const tex: number[] = [];
  const index: number[] = [];
  for (const s of [-1, 1]) {
    const steps = s < 0 ? 17 : 19;
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.4) / steps;
      const side = i % 2 === 0 ? 1 : -1;
      const a = s * Math.atan2(5.84 * t, 7.811) + 0.07 * side;
      const x = s * (0.58 + 4.363 * t * t) + 0.114 * side + 0.035 * Math.sin(4.33 * i);
      const z = 51.19 + 7.45 * t + 0.029 * Math.cos(3.91 * i);
      const w = s < 0 ? 0.084 : 0.071;
      const h = s < 0 ? 0.171 : 0.149;
      const k = coords.length / 3;
      for (const [u, v] of [
        [-1, -1],
        [-1, 1],
        [1, 1],
        [1, -1],
      ]) {
        coords.push(
          x + u * w * Math.cos(a) + v * h * Math.sin(a),
          0.0051,
          z - u * w * Math.sin(a) + v * h * Math.cos(a),
        );
        tex.push((1 + side * u) * 0.5, (1 + v) * 0.5);
        colors.push(1, 1, 1, (0.519 - 0.305 * t) * (0.93 + 0.11 * Math.sin(i * 2.91)));
      }
      index.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 4));
  geo.setAttribute("uv", new T.Float32BufferAttribute(tex, 2));
  geo.setIndex(index);
  const mat = new T.MeshBasicMaterial({
    map,
    transparent: true,
    vertexColors: true,
    depthWrite: false,
  });
  b.root.add(new T.Mesh(geo, mat));
}
