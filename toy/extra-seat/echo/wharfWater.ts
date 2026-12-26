import * as T from "three";
import { pi } from "./art";
import { type Room } from "./hoursKit";
import { type Wharf } from "./wharf";

// A single horizon wraps the pier. Below the far bank, only the reflected
// view is sampled. Wave crests move with the world as you walk round the rail.
const river = `
uniform sampler2D river;
uniform float t,late;
float noise2(vec2 co){
  vec3 h=fract(vec3(co.xyx)*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
vec3 sky(vec3 ray){
  vec3 v=normalize(ray);
  float a=atan(v.x,v.z)*.318309886+.398;
  float u=.996-abs(fract(a*.824+.204)*2.-1.)*.991;
  float y=.523+asin(clamp(v.y,-1.,1.))*.84;
  float edge=clamp((y-.885)*8.,0.,1.);
  vec3 city=texture2D(river,vec2(u,clamp(y,.518,.987))).rgb;
  vec3 zenith=mix(vec3(.178,.28,.418),vec3(.018,.047,.135),clamp(1.91*(y-1.),0.,1.));
  float window=(1.-smoothstep(.524,.663,y))*step(.54,y)*step(.974,noise2(floor(vec2(u*601.,y*397.))));
  vec3 dusk=city*mix(vec3(.984,.78,.81),vec3(.322,.344,.627),late);
  dusk+=window*late*vec3(1.09,.61,.24)*.69;
  return mix(dusk,zenith*(1.-.63*late),edge);
}
`;
export function wharfWater(k: Room) {
  const uniforms = {
    t: { value: 0 },
    late: { value: 0 },
    river: { value: k.picture("studio-river.webp") },
  };
  const sky = new T.Mesh(
    new T.SphereGeometry(1, 32, 20),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec3 v;
    void main(){v=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);p.z=p.w*.9999;gl_Position=p;}`,
      fragmentShader: `${river}
    varying vec3 v;
    void main(){
      vec3 ray=normalize(v);
      vec3 h=sky(vec3(ray.x,abs(ray.y),ray.z));
      if(ray.y<0.)h*=vec3(.49,.62,.76);
      gl_FragColor=vec4(h,1.);
      #include <colorspace_fragment>
    }`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -23;
  k.root.add(sky);
  const surface = new T.Mesh(
    new T.PlaneGeometry(118, 118, 1, 1),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `
    varying vec3 world;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      vec4 pos=projectionMatrix*viewMatrix*vec4(world,1.);
      pos.z=min(pos.z,pos.w*.9998);
      gl_Position=pos;
    }`,
      fragmentShader: `${river}
    varying vec3 world;
    void main(){
      vec3 eye=normalize(world-cameraPosition);
      vec2 p=world.xz;
      float d=length(world-cameraPosition);
      float a=sin(.72*p.x+3.29*p.y-t*1.11)+.54*cos(.69*p.y+1.61*p.x+.69*t);
      vec2 b=vec2(sin(11.5*p.y+3.7*p.x+t*2.1+a),cos(7.2*p.y-2.7*p.x-2.9*t+a));
      float w=sin(dot(p,vec2(6.5,18.4))-3.74*t+1.36*b.y);
      float h=cos(dot(p,vec2(-12.2,42.1))+5.74*t+1.76*b.x);
      vec2 slope=vec2(.054*a,.067*a)+.083*b+vec2(.035*w,.03*h)+.052*sin(p*104.+t*4.2);
      slope*=.91-.67*smoothstep(10.,51.,d);
      vec3 reflected=reflect(eye,normalize(vec3(slope.x,1.,slope.y)));
      vec3 color=sky(reflected)*vec3(.57,.716,.8);
      float edge=1.-pow(max(.02,1.+eye.y),4.);
      color=mix(color,vec3(.015,.065,.072),.5*edge+.046);
      color+=.009*(a+.36*w);
      color*=.66+.34*smoothstep(0.,5.,abs(world.x-380.)-8.41);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
    }),
  );
  surface.rotation.x = -pi / 2;
  surface.position.set(0, -1.16, 12.72);
  k.root.add(surface);
  const motes = new T.BufferGeometry();
  const pts = [];
  for (let n = 0; n < 590; n++) pts.push(k.rnd() * 17 - 8.5, k.rnd() * 3.48 + 0.16, k.rnd() * 20.36 + 3.27);
  motes.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  const air = new T.Points(
    motes,
    new T.PointsMaterial({
      color: 0xffdf98,
      transparent: true,
      opacity: 0.46,
      size: 0.014,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  k.root.add(air);
  return (a: Wharf, t: number) => {
    uniforms.t.value = t;
    uniforms.late.value = 0.06 + 0.57 * (a.stayed ? 1 : a.progress);
    air.position.set(Math.cos(0.68 * t) * 0.751, Math.sin(0.4 * t) * 0.201, Math.cos(0.82 * t) * 0.307);
  };
}
