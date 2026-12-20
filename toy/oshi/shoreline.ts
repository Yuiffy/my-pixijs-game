import * as T from 'three';
import { texture } from './materials';

// Match both the backdrop and its reflection to a cylindrical bank. A flat
// billboard clips at the far plane when looking along the river from a pier.
const panorama = `
  uniform sampler2D sky;
  vec3 skyline(vec3 origin, vec3 dir, vec2 perturb) {
    vec2 v = origin.xz - vec2(0.,153.);
    vec2 d = normalize(dir.xz + vec2(1e-6));
    float r = 162.;
    float b = dot(v,d);
    float t = sqrt(max(1., b*b+r*r-dot(v,v))) - b;
    vec2 hit = v + d*t;
    float u = .5 - atan(hit.x,hit.y)*.31830989;
    float h = origin.y + t*dir.y/max(.0001,length(dir.xz));
    float y = .04 + (h+6.58)/168.;
    vec2 uv = vec2(u, clamp(y,.04,.99)) + perturb;
    vec3 col = texture2D(sky,uv).rgb*vec3(.67,.74,.85);
    vec3 mist = vec3(.028,.062,.123);
    col = mix(col, mist, clamp(.06 + t*.00032, .06,.21));
    return mix(col, vec3(.005,.014,.044), smoothstep(.65,.96,y));
  }
`;
export function shoreline(g: T.Group) {
  const bank = texture('bank.png');
  bank.wrapS = T.MirroredRepeatWrapping;
  bank.wrapT = T.ClampToEdgeWrapping;
  const horizon = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { sky: { value: bank } },
    depthWrite: false,
    vertexShader: `varying vec3 ray;
      void main() {
        vec2 xy = position.xy / vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
        ray = vec3(xy,-1.)*mat3(viewMatrix);
        gl_Position=vec4(position.xy,1.,1.);
      }`,
    fragmentShader: `varying vec3 ray;
      ${panorama}
      void main() {
        vec3 dir = normalize(ray);
        vec3 col = skyline(cameraPosition, dir, vec2(0.));
        float blend = smoothstep(-.52,.01,dir.z)*smoothstep(44.,101.,cameraPosition.z);
        gl_FragColor=vec4(mix(vec3(.0802,.1301,.2307),col,blend),1.);
        #include <colorspace_fragment>
      }`,
  }));
  horizon.frustumCulled = false;
  horizon.renderOrder = 10;
  g.add(horizon);
  return new T.ShaderMaterial({
    uniforms: {
      t: { value: 0 },
      sky: { value: bank },
      ripple: { value: texture('concrete_floor_02_nor_gl_1k.jpg', false) },
      ship: { value: 0 },
      storm: { value: 1 },
    },
    vertexShader: `varying vec3 p;
      void main() {
        p = (modelMatrix*vec4(position,1.)).xyz;
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `varying vec3 p;
      uniform float t, ship, storm;
      uniform sampler2D ripple;
      ${panorama}
      void main() {
        vec3 r=reflect(normalize(p-cameraPosition),vec3(0.,1.,0.));
        vec2 flow=p.xz*vec2(.06,.154);
        vec2 n=texture2D(ripple,flow+vec2(.01*t,.04*t)).xy+
          texture2D(ripple,flow*vec2(.49,.81)+vec2(.025*t,-.029*t)).xy-1.;
        float wave=sin(p.z*5.3+t*1.6+p.x*.46)*.01+sin(p.z*1.63-.36*p.x+1.7*t)*.014;
        vec3 reflected=cameraPosition;
        reflected.y=2.*p.y-cameraPosition.y;
        vec3 col=skyline(reflected,r,vec2(n.x*.058+n.y*.013,(n.y*.62+wave)*storm));
        col=col*.62+vec3(.007,.028,.044)+vec3(.18,.28,.33)*max(.0,n.y);
        vec3 beam=p+r*(3.65-p.y)/max(.001,r.y);
        float edge=abs(beam.x+88.+n.x*8.);
        float span=smoothstep(152.,154.,beam.z)*(1.-smoothstep(285.,288.,beam.z));
        col=mix(col,vec3(.012,.02,.03),span*(1.-smoothstep(3.,4.,edge)));
        col+=vec3(.52,.24,.076)*span*(1.-smoothstep(.05,.67,abs(edge-3.5)));
        col+=vec3(.68,.41,.15)*(1.-smoothstep(0.,15.,abs(p.x-ship)))*
          (1.-smoothstep(0.,8.,abs(p.z-179.)))*abs(n.y*5.+wave);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
}
