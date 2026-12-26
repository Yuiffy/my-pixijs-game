import * as T from 'three';
import { texture } from './materials';
import { bankProjection } from './home-panorama';

// Physical panes behind the frame, in metres. The clear door to the balcony
// is left open; there should be no drops stuck to the player or the camera.
const vertexShader = `
  varying vec3 pos;
  void main(){
    vec4 v=modelMatrix*vec4(position,1.0);
    pos=v.xyz;
    gl_Position=projectionMatrix*viewMatrix*v;
  }
`;
const fragmentShader = `
 varying vec3 pos;
 uniform float clock, strength;
 uniform sampler2D image;
 ${bankProjection}
 float random(vec2 x){
    vec3 p=fract(x.xyx*vec3(.3019,.3167,.1259));
    p+=dot(p,p.zxy+34.27);
    return fract((p.x+p.z)*p.y);
 }
 // Stationary beads and the occasional faster drop sliding down a winding
 // trail. Each column has a distinct phase, speed and vertical repeat.
 vec3 beads(vec2 coord, float drift){
   float lane=floor(coord.x);
   float seed=random(vec2(lane,drift));
   float t=clock*(.44+.69*seed);
   coord.y+=31.*seed+drift*(t-.075*sin(t*9.));
   vec2 id=floor(coord);
   float key=random(id);
   vec2 uv=fract(coord)-.5;
   uv.x+=.173*sin(29.*seed+pos.y*7.)+(.173-key*.346)*(1.-drift);
   uv.y+=(key-.5)*.45;
   vec2 p=uv*vec2(1.,1.+3.*drift);
   float r=.032+.102*key;
   float d=length(p);
   float alpha=1.-smoothstep(r-.024,r+.011,d);
   float trail=drift*(1.-smoothstep(.003,.055,abs(uv.x)))*smoothstep(.008,.11,uv.y)*(1.-smoothstep(.154,.306,uv.y));
   alpha*=smoothstep(.18,.34,key);
   return vec3(p*alpha/r,alpha+.23*trail);
 }
 void main(){
   vec2 x=pos.xy;
   vec3 fine=beads(x*vec2(17.,13.6),0.);
   vec3 drops=beads(x*vec2(7.4,1.41),1.);
   vec3 hit=fine.z*.78>drops.z?fine*vec3(1.,1.,.69):drops;
   if(hit.z<.018)discard;
   vec3 ray=pos-cameraPosition;
   vec2 uv=bankUV(bankPoint(pos));
   vec3 light=texture2D(image,vec2(uv.x,.245)+hit.xy*vec2(.046,.091)).rgb;
   float rim=smoothstep(.53,.86,length(hit.xy));
   float glint=1.-smoothstep(.095,.43,length(hit.xy-vec2(-.27,.428)));
   vec3 col=light*.777+vec3(.051,.108,.19)+(.18*rim+glint)*vec3(.72,.913,1.);
   float visibility=(.91-.511*smoothstep(2.,10.,length(ray)))*strength;
   gl_FragColor=vec4(col,hit.z*visibility);
   #include <colorspace_fragment>
 }
`;
export class HomeGlass {
  private mat = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { clock: { value: 0 }, strength: { value: 0 }, image: { value: texture('bank.png') } },
    transparent: true,
    depthWrite: false,
  });
  pane(g: T.Object3D, x: number, z: number, width: number, top: number, bottom: number) {
    const glass = new T.Mesh(new T.PlaneGeometry(width, top - bottom), this.mat);
    glass.position.set(x, (top + bottom) / 2, z);
    glass.renderOrder = 1;
    g.add(glass);
  }
  update(t: number, wet: number) {
    this.mat.visible = wet > 0.008;
    this.mat.uniforms.clock.value = t;
    this.mat.uniforms.strength.value = wet;
  }
}
