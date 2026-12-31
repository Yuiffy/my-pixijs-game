import * as T from 'three';
import { channel, confluence, lipCurve, seaSpring, waterFront, whitewater } from './brook';
import { fog, type Weather } from './paint';
import type { Voyage } from './routebook';

// One continuous strip, including the exposed gravel when either spring is
// closed. Distances along and across the stream are the ones used by motion.
export function brookArt(parent: T.Group, weather: Weather) {
  const position: number[] = [];
  const water: number[] = [];
  const triangles: number[] = [];
  for (const q of channel) {
    const n = position.length / 3;
    for (const k of [-1, 0, 1]) {
      const side = k * q.width;
      position.push(q.x + q.dz * side, q.h + (k ? 0.176 : 0.14), -q.z + q.dx * side);
      water.push(q.s, side, q.width, whitewater(q.s));
    }
    if (n) triangles.push(n - 3, n - 2, n, n - 2, n + 1, n, n - 2, n - 1, n + 1, n - 1, n + 2, n + 1);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  geo.setAttribute('water', new T.Float32BufferAttribute(water, 4));
  geo.setIndex(triangles);
  const upper = { value: -100 };
  const lower = { value: -100 };
  const clock = { value: 0 };
  const stream = new T.ShaderMaterial({
    uniforms: { ...weather, upper, lower, clock },
    side: T.DoubleSide,
    vertexShader: `
      attribute vec4 water;
      varying vec4 course;
      varying float dist;
      void main() {
        course=water;
        vec4 p=modelViewMatrix*vec4(position,1.);
        dist=length(p.xyz);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      uniform float upper, lower, clock;
      varying vec4 course;
      varying float dist;
      ${fog}
      float grit(vec2 p) {
        vec3 q=fract(p.xyx*vec3(.137,.173,.219));
        q+=dot(q,q.yzx+13.72);
        return fract((q.x+q.y)*q.z);
      }
      void main() {
        float s=course.x;
        float b=course.y;
        float lip=s-${lipCurve}*b*b+.25*sin(1.42*b);
        if (lip<0.) discard;
        float rim=min(course.z-abs(b),lip);
        float line=abs(b-course.w);
        float head=(s<${confluence.toFixed(4)}?upper:lower)-s;
        float front=max(head,s-${seaSpring.toFixed(4)}+2.-abs(b)*.25);
        float live=smoothstep(-.5,1.7,front+.36*sin(b*1.2));
        float t=clock;
        float wiggle=sin(s*1.36+.66*b-t*3.1)*sin(b*2.751-s*.27+t);
        float rill=abs(b-.93*sin(s*.223)-.24*sin(s*.51));
        float edge=mix(1.12-rill,rim,live)+wiggle*.11;
        float depth=smoothstep(.04,2.8,edge+.19*wiggle);
        float current=live*(1.-smoothstep(.44,1.82,line+.37*wiggle));
        float flow=s-t*(3.4+3.5*live);
        float dash=sin(b*6.4+.37*flow+sin(1.7*b+.72*flow))*.5+.5;
        float foam=smoothstep(.8,.97,dash)*smoothstep(-.37,.58,sin(.92*flow+2.3*b));
        vec3 c=mix(vec3(.477,.856,.762),vec3(.069,.57,.692),depth);
        c+=vec3(.038,.067,.089)*(.63*wiggle+.67*sin(.22*s+.52*b));
        float rush=sin(1.75*flow-2.*line+.6*wiggle);
        c=mix(c,vec3(.814,.994,.973),current*(.52+.29*rush+.19*dash)+foam*.118);
        float swash=1.-smoothstep(.075,.23,abs(edge-.2+.086*wiggle));
        c=mix(c,vec3(.955,1.,.971),max(swash,.86*(1.-smoothstep(.31,1.5,abs(front+.46*wiggle)))));
        if (live<.99 && edge<0.) {
          vec2 uv=vec2(s*.88+b*.216+1.45*sin(b*1.61),b*.73+.426*sin(s*3.57));
          float h=grit(floor(uv));
          vec2 stone=fract(uv)-.5+.31*vec2(h-.5,.5-h);
          float pebble=step(length(stone*vec2(1.26,.86)),.016+.187*h);
          vec3 gravel=mix(vec3(.575,.56,.468),vec3(.932,.825,.62),.61+.21*sin(s*.76+b*.72)+.14*wiggle);
          vec3 shale=mix(vec3(.24,.31,.48),vec3(.37,.44,.35),smoothstep(510.,697.,s));
          shale=mix(shale,vec3(.72,.54,.38),smoothstep(1600.,1725.,s));
          gravel=mix(shale,gravel,smoothstep(-.4,4.3,rim+.21*sin(b*3.1)));
          c=mix(gravel,mix(vec3(.395,.495,.491),vec3(.914,.86,.727),h),pebble*.85);
          c*=.94+.06*smoothstep(.05,1.24,-edge);
        }
        vec3 shaded=grading(c)*mix(vec3(1.),vec3(.63,.76,.93),night*smoothstep(4.,40.,dist));
        gl_FragColor=vec4(mix(shaded,air,veil(dist)),1.);
      }`,
  });
  const mesh = new T.Mesh(geo, stream);
  parent.add(mesh);
  return {
    update(w: Voyage, time: number, less: boolean) {
      upper.value = waterFront(w, time, true);
      lower.value = waterFront(w, time, false);
      clock.value = less ? 0 : time % 8192;
    },
    dispose() {
      mesh.removeFromParent();
      geo.dispose();
      stream.dispose();
    },
  };
}
