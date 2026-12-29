import * as T from "three";
import { scene } from "./art";
import type { Play } from "./play";
import type { Point } from "./plan";

// Follow the exact tile and tactile-strip elevations in station.ts. The strip
// and its three ridges occlude the lower surfaces in the opaque depth pass.
function concoursePatch() {
  const positions: number[] = [];
  const indices: number[] = [];
  const add = (cx: number, z: number, w: number, d: number, height: number) => {
    const i = positions.length / 3;
    const y = -7.2 + height + 0.00046;
    for (const [u, v] of [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ]) positions.push(cx + u * w * 0.5, y, z + v * d * 0.5);
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  };
  add(0, 63.11, 12.8, 7.78, 0);
  // A runner can stop for the picture just beyond the turnstiles.
  // Keep the second slab flush against the first at z=67.
  add(0, 69.95, 10.4, 5.9, 0);
  add(2.6, 70, 5.2, 0.3, 0.014);
  add(0, 63.48, 0.31, 6.66, 0.014);
  add(0, 60, 10, 0.3, 0.014);
  for (const side of [-1, 0, 1]) {
    add(2.6, 70 + side * 0.082, 5.2, 0.027, 0.023);
    add(side * 0.082, 63.48, 0.027, 6.66, 0.023);
    add(0, 60 + side * 0.082, 10, 0.027, 0.023);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  return g;
}

// Record the approach, including Lin stepping across to join the photo.
// Interpolate between renders so slow frames do not spread the strides out.
function shoeTrail(prints: T.Vector4[], start: number, length: number) {
  let last: Point | undefined;
  let remaining = 0;
  let n = 0;
  return (at?: Point) => {
    if (!at || !last || Math.hypot(at.x - last.x, at.z - last.z) > 8) {
      for (let i = start; i < start + 3; i++) prints[i].set(20, 0, 0, 1);
      last = at && { x: at.x, z: at.z };
      n = 0;
      remaining = length;
      return;
    }
    const dx = at.x - last.x;
    const dz = at.z - last.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.012) return;
    const sx = dx / d;
    const sz = dz / d;
    while (remaining <= d) {
      const foot = n % 2 ? 0.083 : -0.083;
      prints[start + (n % 3)].set(
        last.x + sx * remaining + sz * foot,
        last.z + sz * remaining - sx * foot,
        sx,
        sz,
      );
      n++;
      remaining += length;
    }
    remaining -= d;
    last.x = at.x;
    last.z = at.z;
  };
}

function texture() {
  let seed = 127;
  const data = new Uint8Array(128 * 128 * 4);
  for (let i = 0; i < data.length; i++) {
    seed = (seed * 48271) % 2147483647;
    data[i] = Math.floor(seed / 8388608);
  }
  const map = new T.DataTexture(data, 128, 128);
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearFilter;
  map.wrapS = T.RepeatWrapping;
  map.wrapT = T.RepeatWrapping;
  map.needsUpdate = true;
  return map;
}

export function stationWet(): (p: Play) => void {
  const prints = Array.from({ length: 6 }, () => new T.Vector4(20, 0, 0, 1));
  const player = shoeTrail(prints, 0, 0.54);
  const other = shoeTrail(prints, 3, 0.43);
  const uniforms = {
    grain: { value: texture() },
    ning: { value: new T.Vector4() },
    lin: { value: new T.Vector4() },
    trail: { value: prints },
    wet: { value: 0 },
    time: { value: 0 },
    weight: { value: 0 },
  };
  const film = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      varying vec3 at;
      void main(){
        at=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
      }
    `,
    fragmentShader: reflections,
  });
  const patch = new T.Mesh(concoursePatch(), film);
  patch.renderOrder = 2;
  patch.visible = false;
  scene.add(patch);
  let tracking = false;
  return (p: Play) => {
    const w = p.walk;
    const girl = w.lin;
    const here = p.together && (p.stage === 2 || p.stage === 3) && p.z > 58 && p.z < 71.6;
    if (here) {
      player(p);
      other(girl);
    } else if (tracking) {
      player();
      other();
    }
    tracking = here;
    patch.visible = here && w.closeup > 0.024;
    if (!patch.visible) return;
    uniforms.wet.value = w.closeup;
    uniforms.time.value = p.clock;
    uniforms.ning.value.set(p.x, p.z, Math.sin(p.yaw), Math.cos(p.yaw));
    uniforms.lin.value.set(girl.x, girl.z, Math.sin(girl.yaw), Math.cos(girl.yaw));
    uniforms.weight.value = Math.hypot(girl.x - p.x, girl.z - p.z) > 0.34 ? 1 - girl.walk : 0;
  };
}

const reflections = `
varying vec3 at;
uniform sampler2D grain;
uniform vec4 ning,lin,trail[6];
uniform float wet,time,weight;

vec2 local(vec2 w, vec4 actor) {
  vec2 delta=w-actor.xy;
  return vec2(dot(delta,vec2(actor.w,-actor.z)),dot(delta,actor.zw));
}
float pool(vec2 d){
  return exp2(-dot(d,d));
}
float sole(vec2 uv,float side,float boot) {
  vec2 q=uv-side*mix(vec2(.102,.037),vec2(.097,.029),boot);
  q.y-=.046*boot*wet;
  vec2 s=mat2(.994,.118*side,-.118*side,.994)*q;
  s.y-=.065;
  vec2 radii=mix(vec2(.068,.160),vec2(.045,.125),boot);
  vec2 r=s/radii;
  float edge=length(vec2(r.x,max(abs(r.y)-.58,0.)*2.38));
  return .56*(1.-smoothstep(.84,1.32,edge))+.36*pool(r*.69);
}
float tread(vec2 w) {
  float press=0.;
  for(int i=0;i<6;i++){
    vec2 q=local(w,trail[i]);
    if(dot(q,q)>.029)continue;
    q/=i<3?vec2(.056,.135):vec2(.044,.114);
    float d=length(vec2(q.x,max(abs(q.y)-.56,0.)*2.22));
    float rim=1.-smoothstep(.79,1.,d);
    float groove=abs(fract(7.7*q.y+abs(q.x)*.61)-.5);
    float gap=smoothstep(.068,.19,abs(q.y+.24));
    press=max(press,rim*gap*(.33+.67*smoothstep(.053,.22,groove)));
  }
  return press;
}
void main() {
  vec2 w=at.xz;
  vec3 eye=cameraPosition-at;
  float fade=wet*(1.-smoothstep(1.36,2.38,length(eye.xz)));
  if(fade<.002)discard;
  vec2 a=local(w,ning);
  vec2 b=local(w,lin);
  vec2 tip=a-vec2(-.666,.30);
  float rubber=step(.01,at.y+7.2);
  // The eight-tile texture repeats at .47 per metre in art.ts.
  vec2 grid=abs(fract(w*3.76)-.5);
  float bevel=smoothstep(.445,.49,max(grid.x,grid.y));
  float tile=(1.-bevel)*(1.-rubber);
  vec4 large=texture2D(grain,w*.042);
  vec4 small=texture2D(grain,w*.26);
  vec4 sand=texture2D(grain,w*1.79);
  float broken=.51*large.g+.33*small.g+.16*sand.g;
  float water=smoothstep(.384,.648,broken);
  float steps=tread(w)*(.44+.55*sand.g);
  float film=tile*(.34+water*.69+.24*steps);
  float dark=sole(a,-1.,0.)+sole(a,1.,0.);
  dark+=weight*(sole(b,-1.,1.)+sole(b,1.,1.));
  dark+=.23*pool(a/vec2(.237,.212))+.17*weight*pool(b/vec2(.21,.17));
  dark+=.82*pool(tip/.018)+.31*pool(tip/.058);
  float shade=clamp(dark,0.,.89)*smoothstep(.19,.39,wet);

  // Intersect the reflected view ray with the real fluorescent strips.
  // Broken patches of water blur the bars, while grout stays matte.
  vec2 projected=w-eye.xz*(2.86/max(.27,eye.y));
  vec2 ripple=.13*(large.rg-.5)+.096*(small.rb-.5)+.048*(sand.rg-.5);
  projected+=ripple*(.79+water);
  float x=abs(projected.x);
  float lampX=1.63+4.02*floor((x+0.38)/4.02);
  float lampZ=min(min(abs(projected.y-62.26),abs(projected.y-65.9)),abs(projected.y-71.2));
  vec2 fixture=max(vec2(abs(x-lampX)-.784,lampZ-.062),vec2(0.));
  float white=.68*pool(fixture/vec2(.15,.068))+.19*pool(fixture/.26)+.097*pool(fixture/.64);
  vec2 parallel=max(vec2(abs(x-lampX)-.73,abs(projected.y-62.49)-.023),vec2(0.));
  white+=.32*pool(parallel/vec2(.091,.041));
  // A red display diffused by water. Break its reflection into LED rows.
  vec2 board=projected-vec2(.79,63.53);
  vec2 rect=max(abs(board)-vec2(.7,.066),vec2(0.));
  float led=.37+.63*smoothstep(.18,.63,texture2D(grain,board*vec2(.147,.037)).b);
  float red=.62*led*pool(rect/.059)+.19*pool(rect/.19)+.069*pool(rect/.55);
  vec2 indicator=max(abs(projected-vec2(-1.78,64.98))-vec2(.286,.042),vec2(0.));
  red+=.37*led*pool(indicator/.081)+.092*pool(indicator/.29);
  vec3 reflected=(vec3(.77,1.,1.16)*white+vec3(1.26,.202,.065)*red)*film;

  // A small red reflection and occasional falling drops from the umbrella.
  vec2 canopy=(tip-vec2(.082,.034))/vec2(.069,.05);
  reflected+=vec3(.18,.014,.006)*pool(canopy)*tile;
  float age=fract(time*.48);
  float ring=abs(length(tip-vec2(.01,.02))-.192*sqrt(age));
  float wave=(1.-smoothstep(.001,.005,ring))*(1.-age)*tile;
  vec2 cell=w*19.;
  vec4 seed=texture2D(grain,(floor(cell)+.5)/128.);
  vec2 drop=fract(cell)-.5-(seed.rg-.5)*.6;
  float radius=.044+.149*pow(seed.b,2.46);
  float cap=(tile+.44*rubber)*smoothstep(.59,.77,seed.a)*(.74+water*.57);
  float d=length(drop);
  float rim=cap*(1.-smoothstep(.005,.038,abs(d-radius)));
  float point=cap*pool((drop-vec2(-.47,.54)*radius)/(.023+radius*.34));
  reflected+=vec3(.62,.83,1.)*(point*.82+rim*.115+wave*.17);
  // Rubber panels gather dirt at their seams and along the raised ribs.
  // Keep the puddle clear of the edges and leave only beads on this strip.
  bool platform=w.y>=67.;
  vec2 course=platform?vec2(w.y-70.,w.x):(w.y>60.15?w:vec2(w.y-60.,w.x));
  float across=abs(course.x);
  float edge=abs(across-.155);
  float stripShadow=.335*pool(vec2(edge/.014,0.))*(1.-rubber);
  if(platform&&w.x<0.)stripShadow=0.;
  if(rubber>.5) {
    float grainy=texture2D(grain,course*vec2(3.19,.31)).a;
    float lip=step(.021,at.y+7.2);
    float cut=fract((course.y-.149)/.31);
    float seam=1.-smoothstep(.003,.011,min(cut,1.-cut));
    float ridge=min(across,abs(across-.082));
    float toe=1.-smoothstep(.013,.024,ridge);
    float worn=smoothstep(.12,.68,small.r+grainy*.22);
    float dirty=(.068+.092*grainy+.089*sand.b+.085*large.b)*(1.-lip*.55);
    stripShadow=dirty+.24*toe*(1.-lip)+.094*(1.-worn)+.336*seam+.099*steps;
    float glint=(.011+.062*lip)*worn+.064*(1.-smoothstep(.009,.017,abs(cut-.014)));
    reflected+=vec3(.94,.74,.43)*glint+vec3(.53,.48,.32)*white*.15*water;
  }
  reflected*=1.-shade;
  float tint=clamp(.279*film+tile*.315*steps+.24*rim+.39*cap*pool(drop/radius)+stripShadow+shade,0.,.94);
  float alpha=clamp(tint+max(max(reflected.r,reflected.g),reflected.b)*.53,.001,.986);
  gl_FragColor=vec4((vec3(.009,.019,.023)*tint+reflected)/alpha,alpha*fade);
  #include <colorspace_fragment>
}`;
