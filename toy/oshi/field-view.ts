import * as T from 'three';
import type { Impact } from './patrol';
import { datum } from './relief';
import { shore } from './river-ground';

// Reused across attacks of different radii. The flat centre under the
// clock is safe on alternate beats. Never paint that area as a threat.
const vertexShader = `
 varying vec2 field;
 void main(){
   field=uv*2.-1.;
   gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.);
 }`;
const fragmentShader = `
 varying vec2 field;
 uniform float hole;
 uniform float fraction;
 uniform float kind;
 uniform float urgent;
 float band(float x,float w){
   return 1.-smoothstep(w,w+.011,abs(x));
 }
 void main(){
   float r=length(field);
   if(r>1.||r<hole)discard;
   float t=clamp(fraction,0.,1.);
   float u=(r-hole)/(1.-hole);
   float a=atan(field.x,field.y);
   float border=band(r-.983,.014);
   if(hole>.01)border+=band(r-hole-.01,.01);
   float timer=band(u-t,.017);
   float pattern=0.;
   vec3 tint=vec3(1.,.22,.039);
   if(kind>.5&&kind<1.5){
     tint=vec3(.062,.85,1.);
     pattern=.87*band(u-.62+.08*sin(4.*a+9.*t),.013)+.6*band(u-.35+.094*sin(3.*a-13.*t),.013);
   }else if(kind>1.5&&kind<2.5){
     tint=vec3(1.,.14,.49);
     float leaf=cos(a*5.+t*1.72);
     pattern=band(r-.55-.32*leaf,.021)+band(r-.34-.17*leaf,.014);
   }else if(kind>2.5){
     tint=vec3(1.,.6,.11);
     float h=6.283185*t;
     pattern=band(r-.91,.009)+step(.72,u)*smoothstep(.973,.997,cos(a*12.));
     pattern+=band(sin(a-h)*r,.009)*step(0.,cos(a-h))*step(.07,u);
     pattern+=band(r-.69,.007)*step(0.,cos(a*60.));
   }
   vec3 body=mix(tint,vec3(1.,.065,.022),urgent*.83);
   float rim=clamp(pattern+border+timer,0.,1.);
   vec3 light=mix(body,tint*.76+vec3(.45,.28,.117),rim*.84);
   float alpha=clamp(.072+.078*t+.21*urgent+rim*.77,0.,.95);
   gl_FragColor=vec4(light,alpha);
   #include <colorspace_fragment>
 }`;
export class FieldView {
  private uniforms = { hole: { value: 0 }, fraction: { value: 0 }, kind: { value: 0 }, urgent: { value: 0 } };
  readonly mesh = new T.Mesh(
    new T.PlaneGeometry(2, 2, 28, 28),
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: this.uniforms,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
    }),
  );
  private source?: Impact;
  constructor(scene: T.Scene) {
    scene.add(this.mesh);
    this.mesh.frustumCulled = false;
  }
  update(w: Impact) {
    this.mesh.visible = true;
    const u = this.uniforms;
    if (w !== this.source) {
      this.source = w;
      const { field, radius: r } = w;
      u.hole.value = (field?.inner ?? 0) / r;
      u.kind.value = field?.style === 'tide' ? 1 : field?.style === 'petal' ? 2 : field?.style === 'clock' ? 3 : 0;
      const { position: p, uv } = this.mesh.geometry.attributes;
      const river = Math.abs(w.y - shore(w.z, w.x)) < 0.1;
      for (let i = 0; i < p.count; i++) {
        const x = w.x + r * (uv.getX(i) * 2 - 1);
        const z = w.z - r * (uv.getY(i) * 2 - 1);
        const y = river ? shore(z, x) : w.y;
        p.setXYZ(i, x, datum(x, z) + y + 0.087, z);
      }
      p.needsUpdate = true;
    }
    u.fraction.value = 1 - w.remaining / w.delay;
    u.urgent.value = 1 - T.MathUtils.smoothstep(w.remaining, 0.05, 0.43);
  }
}
