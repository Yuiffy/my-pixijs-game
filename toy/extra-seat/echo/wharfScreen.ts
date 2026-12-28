import * as T from "three";
import { paint, pi } from "./art";
import { ownResources } from "./firstFrame";
import { type Room, steel, cloth, oak } from "./hoursKit";
import { projection, type Wharf } from "./wharf";
import { wharfFilm } from "./wharfFilm";

const lens = `
varying vec2 st;
uniform float t,light,draw,turn,dust,glint;
uniform sampler2D title,strip;
uniform vec2 target,miss;
float rnd(vec2 p){return fract(sin(dot(p,vec2(23.714,51.158)))*8457.53906);}
float ring(vec2 p,float r,float w){
  return 1.-smoothstep(w,w+.003,abs(length(vec2(p.x*1.777778,p.y))-r));
}
void main(){
  vec2 uv=st;
  vec2 move=clamp(miss,vec2(-.22,-.29),vec2(.22,.29));
  float side=turn==0.?1.:-1.;
  float torn=target.x+.009*sin(76.*uv.y)+.0028*sin(144.*uv.y+.76);
  bool cut=draw==1.;
  bool extra=cut&&side*(uv.x-torn)>0.;
  vec2 spot=extra?move:vec2(0.);
  vec2 v=uv-spot;
  v.x+=.00068*sin(24.*t+19.*uv.y);
  v.y+=.00174*(rnd(vec2(floor(t*12.),3.2))-.5);
  float grain=rnd(floor(uv*vec2(1116.,627.))+floor(t*12.));
  bool valid=all(greaterThanEqual(v,vec2(0.)))&&all(lessThanEqual(v,vec2(1.)));
  vec3 c=draw==0.?texture2D(title,uv).rgb:valid?texture2D(strip,v).rgb:vec3(.016,.029,.025);
  float curtain=cos(uv.x*37.73)+sin(uv.x*108.3+.35*sin(3.9*uv.y));
  float shade=.97+.023*curtain-.251*length((uv-.5)*vec2(1.,1.7));
  c*=shade;
  c+=vec3(.013,.014,.014);
  float flicker=.97+.035*sin(37.*t)+.019*cos(4.*t);
  if(draw>0.)c*=flicker;
  c*=.84+light*.34+grain*.089;
  float feather=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
  c*=.46+.54*smoothstep(.0,.027,feather);
  if(cut){
    float width=.0017+min(.003,length(move)*.037);
    c=mix(c,vec3(.071,.033,.013),1.-smoothstep(width,width+.001,abs(uv.x-torn)));
    vec2 cursor=target+move;
    vec3 white=mix(vec3(1.,.865,.61),vec3(.42,1.,.834),dust);
    float whiteAnnulus=ring(uv-target,.045,.0036);
    float other=ring(uv-cursor,.025,.0033);
    float plate=1.-smoothstep(.048,.064,length((uv-target)*vec2(1.7778,1.)));
    c*=1.-.64*plate;
    c=mix(c,white,min(1.,whiteAnnulus+.88*other));
    float dash=(1.-smoothstep(.0013,.003,abs(uv.y-target.y)))*(1.-step(.042,abs(uv.x-target.x)));
    c+=white*.64*dash;
  }
  c+=vec3(1.,.88,.61)*.31*glint;
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;
function welcome() {
  return paint(1320, 742, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#344457");
    sky.addColorStop(0.59, "#cb8260");
    sky.addColorStop(0.591, "#4a5155");
    sky.addColorStop(1, "#293749");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#fae4ae";
    c.beginPath();
    c.arc(922, 298, 59, 0, pi * 2);
    c.fill();
    for (let i = 0; i < 212; i++) {
      const x = (i * 21.777) % w;
      const s = 14 + 34 * Math.sin(i * 14) ** 4;
      c.fillStyle = i % 3 ? "#ffe59b48" : "#1a203a4a";
      c.fillRect(x, 0.62 * h + ((i * 35.6) % (h * 0.38)), s, 1 + (i % 3));
    }
    c.strokeStyle = "#fed4a49e";
    c.lineWidth = 3;
    c.strokeRect(47, 44, w - 94, h - 88);
    c.fillStyle = "#f7e7bc";
    c.textAlign = "center";
    c.font = "42px SimSun";
    c.fillText("西　堤　码　头　　 /　　 街　坊　放　映", w / 2, 164);
    c.font = "bold 169px SimSun";
    c.fillText("过 江", w / 2, 374);
    c.font = "38px Microsoft YaHei";
    c.fillText("旧片修复　　周 宁", w / 2, 585);
  });
}
export function wharfScreen(k: Room) {
  const title = welcome();
  let develop = wharfFilm();
  let film: ReturnType<typeof develop.next> | undefined;
  const { w, h, y, z } = projection;
  const uniforms = {
    t: { value: 0 },
    light: { value: 0 },
    turn: { value: 0 },
    dust: { value: 0 },
    glint: { value: 0 },
    draw: { value: 0 },
    title: { value: title },
    strip: { value: title },
    target: { value: new T.Vector2() },
    miss: { value: new T.Vector2() },
  };
  ownResources(k.root, {
    dispose() {
      // The room releases both textures. Drop the backing sheets too,
      // even if the player left halfway through preparing the harbour.
      if (!film) return;
      uniforms.strip.value = title;
      film = undefined;
      develop = wharfFilm();
    },
  });
  const panel = new T.Mesh(
    new T.PlaneGeometry(w, h, 32, 4),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `
    varying vec2 st;
    void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: lens,
    }),
  );
  panel.rotation.y = pi;
  panel.position.set(0, y, z);
  k.root.add(panel);
  k.box(0, y, z + 0.059, w + 0.124, h + 0.145, 0.075, 0x514338, cloth);
  for (const d of [-1, 1]) {
    k.box(0, y + d * (h / 2 + 0.079), z + 0.021, w + 0.43, 0.115, 0.15, 0x2b3636, steel);
    const x = (w / 2 + 0.212) * d;
    k.box(x, 3.529, z, 0.113, 7.169, 0.136, 0x333635, steel);
    k.line(x, 6.967, z, x, 0.18, z + 0.82, 0.031, 0x352e24);
    k.line(x, 5.642, z, x, 0.18, z - 0.77, 0.028, 0x352e24);
    k.box(x, 0.097, z, 0.44, 0.191, 1.787, 0x463e32, oak);
    for (let i = 0; i < 15; i++) k.line(x, 1.46 + i * 0.368, z, x - d * 0.212, 1.46 + i * 0.368, z + 0.009, 0.016, 0xb8a779);
    k.shade(x, z, 1.165, 2.26);
  }
  const beamGeometry = new T.BufferGeometry();
  const positions: number[] = [];
  const corners = [
    [-w / 2, y - h / 2],
    [w / 2, y - h / 2],
    [w / 2, y + h / 2],
    [-w / 2, y + h / 2],
  ];
  corners.forEach(([x, a], i) => positions.push(0.43, 1.26, 8.624, x, a, z - 0.05, ...corners[(i + 1) % 4], z - 0.05),);
  beamGeometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  const beam = new T.Mesh(
    beamGeometry,
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec3 v;
      void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
      fragmentShader: `uniform float t,light;varying vec3 v;
      void main(){
        float d=clamp((v.z-8.62)/8.67,0.,1.);
        float wave=.95+.07*sin(78.*v.x+29.*v.y+t*5.58);
        gl_FragColor=vec4(1.,.81,.474,light*wave*(.006+.107*pow(1.-d,2.44)));
        #include <colorspace_fragment>
      }`,
    }),
  );
  k.root.add(beam);
  const flare = k.glow(0.43, 1.26, 8.69, 1.21, 1.12, 0xffcb88, 0.52);
  return (a: Wharf, t: number) => {
    uniforms.t.value = t;
    uniforms.light.value = a.light;
    uniforms.turn.value = Math.min(a.joined, 1);
    uniforms.glint.value = a.glint;
    const screen = a.fixing ? 1 : a.running ? 2 : 0;
    // The first doorway preview and the walk to the projector give us
    // several frames. A save inside the splice or film needs its shot now.
    if (!film?.done) {
      do {
        film = develop.next();
      } while (screen && !film.done);
      if (film.done) uniforms.strip.value = film.value.map;
    }
    uniforms.draw.value = screen;
    if (screen && film.done) {
      film.value.frame(a.fixing ? (a.joined ? 0.745 : 0.154) : a.progress, t, a.running ? a.shadow : undefined);
      uniforms.target.value.set(a.target.x, a.target.y);
      uniforms.miss.value.set(a.aim.x - a.target.x, a.aim.y - a.target.y);
      uniforms.dust.value = a.ready ? 1 : 0;
    }
    beam.visible = a.light > 0.08;
    flare.material.opacity = a.light * (0.43 + 0.062 * Math.sin(19 * t));
  };
}
