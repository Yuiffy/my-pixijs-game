import * as T from 'three';
import { way } from './avenues';
import { boulders, benches, copses, outline, paths, ponds } from './garden-plan';
import { paint } from './materials';
import { random } from './world';

// The RGB channels hold mottled turf, fine granite slabs and the red
// health trail. Alpha is the lake mask in the shared reflection pass.
export function gardenSurface() {
  const rng = random(133052);
  const t = paint(1024, 1536, (c) => {
    c.scale(8, 8);
    c.translate(-128, 284);
    c.fillStyle = '#233b35';
    c.fillRect(128, -284, 128, 192);
    c.save();
    c.clip(new Path2D(`${way(outline)}Z`));
    c.fillStyle = '#315a44';
    c.fillRect(128, -284, 128, 192);
    for (let i = 0; i < 1700; i++) {
      const x = 128 + rng() * 124;
      const z = -278 + rng() * 182;
      c.fillStyle = `${['#355b32', '#667139', '#19493d', '#3e8364'][i % 4]}41`;
      c.beginPath();
      c.ellipse(x, z, 2 + rng() * 2.5, 1.3 + rng() * 2, rng() * 6, 0, Math.PI * 2);
      c.fill();
    }
    c.lineJoin = 'round';
    c.lineCap = 'round';
    for (const [i, path] of paths.entries()) {
      const p = new Path2D(way(path));
      const w = i < 3 ? 5.96 : 3.85;
      for (const [off, color] of [
        [0.9, '#142f2cb8'],
        [0.37, '#a6a58c'],
        [0, '#787f7e'],
      ] as const) {
        c.lineWidth = w + off;
        c.strokeStyle = color;
        c.stroke(p);
      }
    }
    const trail = new Path2D(`${way(paths[0].slice(0, 13))}L153 -224 Q151 -232 155 -241 Q159 -248 164 -245 L171 -243`);
    c.lineWidth = 2.37;
    c.strokeStyle = '#e3d8b9';
    c.stroke(trail);
    c.lineWidth = 2.16;
    c.strokeStyle = '#ae5040';
    c.stroke(trail);
    c.setLineDash([0.45, 0.4]);
    c.lineWidth = 0.085;
    c.strokeStyle = '#f5dbad';
    c.stroke(trail);
    c.setLineDash([]);
    c.fillStyle = '#868579';
    for (const [x, z, w, d] of [
      [173, -122, 21, 13],
      [195, -113, 22, 17],
      [214, -137.5, 11.5, 12.5],
      [128, -211, 35, 36],
      [230, -203, 22, 10],
    ]) c.fillRect(x, z, w, d);
    c.strokeStyle = '#46483f';
    c.lineWidth = 0.23;
    for (const r of [7, 6.5, 3.2, 2.9]) {
      c.beginPath();
      c.arc(205, -104, r, 0, Math.PI * 2);
      c.stroke();
    }
    for (const [x, z] of copses) {
      const r = 2.8 + rng() * 3.3;
      const g = c.createRadialGradient(x, z, 0, x, z, r);
      g.addColorStop(0, '#061811f0');
      g.addColorStop(0.32, '#10291eb0');
      g.addColorStop(1, '#08221800');
      c.fillStyle = g;
      c.fillRect(x - r, z - r, r * 2, r * 2);
      c.fillStyle = rng() < 0.45 ? '#ffc89c9c' : '#c3b56899';
      for (let j = 0; j < 43; j++) c.fillRect(x + (rng() - 0.5) * 6, z + (rng() - 0.5) * 6, 0.13, 0.18);
    }
    for (const [x, z] of [...benches, ...boulders]) {
      const g = c.createRadialGradient(x, z, 0, x, z, 2);
      g.addColorStop(0, '#081519cc');
      g.addColorStop(1, '#08151900');
      c.fillStyle = g;
      c.fillRect(x - 2, z - 2, 4, 4);
    }
    c.restore();
    c.strokeStyle = '#7d8173';
    c.lineWidth = 1.23;
    for (const p of ponds) {
      const water = new Path2D(`${way(p)}Z`);
      c.stroke(water);
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = 'black';
      c.fill(water);
      c.globalCompositeOperation = 'source-over';
    }
  });
  t.colorSpace = T.NoColorSpace;
  return t;
}

// Small ripples distort the existing rain reflection, avoiding a second
// offscreen scene pass at the park. Low quality retains reflected sky.
export const parkFragment = `
  if(zz.x>=128. && zz.y < -92. && zz.x < 256.){
    vec4 tileMask=texture2D(garden,(vec2(zz.x,-zz.y)-vec2(128.,92.))/vec2(128.,192.));
    vec2 p=zz*vec2(1.44,2.35);
    p.x+=mod(floor(p.y),2.)*.5;
    vec2 edgeDist=abs(fract(p+.5)-.5);
    vec2 slabs=smoothstep(vec2(.005),vec2(.02)+fwidth(p)*.71,edgeDist);
    float hard=smoothstep(.24,.42,tileMask.r);
    float tex=.50+.40*pavement.g+.23*grain;
    float grit=fract(dot(floor(p),vec2(.467,.371)));
    vec3 mat=tileMask.rgb*tileMask.rgb*tex;
    mat*=mix(.85+1.8*pavement.r,(.91+.14*grit)*(.59+.41*slabs.x*slabs.y),hard*close);
    mat+=ref*(.04+.19*hard+.12*hard*film);
    if(tileMask.a<.999){
      vec2 ripple=texture2D(norm,zz*vec2(.081,.29)+vec2(second*.015,-second*.023)).rg-.5;
      vec2 wind=texture2D(norm,zz.yx*vec2(.26,.072)-vec2(second*.018,0.)).gr-.5;
      vec2 crest=ripple+.51*wind;
      vec2 moved=proj.xy/proj.w+crest*vec2(.048,.102);
      vec3 glint=mirrors>.5?texture2D(tDiffuse,moved).rgb:vec3(.083,.24,.28);
      vec3 water=vec3(.012,.12,.121)*(.75+crest.g)+glint*vec3(.68,.82,.74)*(.64+.28*fres);
      water+=vec3(.136,.27,.29)*smoothstep(.12,.24,crest.g);
      mat=mix(water,mat,tileMask.a);
    }
    rgb=mat;
  }
`;
