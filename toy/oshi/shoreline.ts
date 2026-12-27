import { jetReflection } from './river-jets';
import { spans, bridgeSkew } from './wenhui';
import { riverDatum } from './relief';
import * as T from 'three';
import { texture } from './materials';
import { embankment, farDepth, panorama, quayZ, surface } from './south-bank';

export function shoreline(g: T.Group) {
  const bank = texture('bank.png');
  bank.wrapS = T.MirroredRepeatWrapping;
  bank.wrapT = T.ClampToEdgeWrapping;
  const photo = (file: string) => {
    const map = texture(file);
    map.wrapS = T.ClampToEdgeWrapping;
    map.wrapT = T.ClampToEdgeWrapping;
    return { value: map };
  };
  const backdrop = {
    sky: { value: bank },
    panlong: photo('jiang-panlong.jpg'),
    jiahe: photo('jiang-jiahe.jpg'),
    wenhui: photo('jiang-wenhui.jpg'),
    haze: { value: 0 },
  };
  // Unlike the far hills this ribbon sits in front of the final piers.
  // Follow the river edge in 3D so the bridge disappears into the trees.
  const ribbon = new T.PlaneGeometry(106, 12, 53);
  const p = ribbon.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = 271 + p.getX(i);
    p.setXYZ(i, x, surface - g.position.y + 6 + p.getY(i), quayZ(x) - 0.04);
  }
  g.add(new T.Mesh(ribbon, new T.ShaderMaterial({
    uniforms: backdrop,
    side: T.BackSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec3 pos;
      void main() {
        pos=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
        ${farDepth}
      }`,
    fragmentShader: `varying vec3 pos;
      ${embankment}
      void main() {
        vec4 lights=bankLights(pos.xz,pos.y-(${surface}));
        float t=distance(pos.xz,cameraPosition.xz);
        gl_FragColor=vec4(misted(lights.rgb,t,(pos.y-cameraPosition.y)/t),lights.a);
        #include <colorspace_fragment>
      }`,
  })));
  const horizon = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: backdrop,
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
        float east=smoothstep(125.,210.,cameraPosition.x);
        float blend = smoothstep(-.52,.01,dir.z+dir.x*.7*east)*smoothstep(36.,95.,cameraPosition.z+east*57.);
        vec3 col=vec3(.0802,.1301,.2307);
        if(blend>0.) col=mix(col,skyline(cameraPosition, dir, vec2(0.)),blend);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  }));
  horizon.frustumCulled = false;
  horizon.renderOrder = 10;
  g.add(horizon);
  return new T.ShaderMaterial({
    uniforms: {
      t: { value: 0 },
      ...backdrop,
      ripple: { value: texture('concrete_floor_02_nor_gl_1k.jpg', false) },
      ship: { value: 0 },
      storm: { value: 1 },
    },
    vertexShader: `varying vec3 p;
      void main() {
        p = (modelMatrix*vec4(position,1.)).xyz;
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
        // The eastern bend lies beyond the street camera's 230 m clip.
        gl_Position.z=min(gl_Position.z,.99999*gl_Position.w);
      }`,
    fragmentShader: `varying vec3 p;
      uniform float t, ship, storm;
      uniform sampler2D ripple;
      ${panorama}
      ${jetReflection}
      void main() {
        vec2 ray=p.xz-cameraPosition.xz;
        if(length(ray)>coastRange(cameraPosition.xz,normalize(ray))) discard;
        vec3 r=reflect(normalize(p-cameraPosition),vec3(0.,1.,0.));
        vec2 flow=p.xz*vec2(.06,.154);
        vec2 n=texture2D(ripple,flow+vec2(.01*t,.04*t)).xy+
          texture2D(ripple,flow*vec2(.49,.81)+vec2(.025*t,-.029*t)).xy-1.;
        float wave=sin(p.z*5.3+t*1.6+p.x*.46)*.01+sin(p.z*1.63-.36*p.x+1.7*t)*.014;
        vec3 reflected=cameraPosition;
        reflected.y=2.*p.y-cameraPosition.y;
        float chop=(n.y*.62+wave)*storm;
        // Small cross-ripples break the reflected bridge and lamps into
        // vertical glints even when the projected normal map is at a low mip.
        vec2 small=texture2D(ripple,vec2(dot(p.xz,vec2(.106,.367)),dot(p.xz,vec2(.39,-.18)))+vec2(.026,.033)*t).xy-.5;
        float pattern=small.x+small.y;
        chop+=(pattern*.26+wave*.33)*storm;
        vec3 col=skyline(reflected,r,vec2(n.x*.058+n.y*.013,chop));
        col=col*.62+vec3(.007,.028,.044)+vec3(.22,.31,.38)*max(.0,n.y+wave+.94*pattern);
        // Liujiang's near face, seen from either side of the crossing.
        // Ripple the height as well as the span so the lights on the water
        // break up with the waves, even at a grazing angle.
        float fromBridge=p.x+88.;
        float toward=-sign(fromBridge)*r.x;
        if(toward>.001 && abs(fromBridge)>4.) {
          float reach=(abs(fromBridge)-4.)/toward;
          float z=p.z+r.z*reach+n.x*2.+chop*4.;
          float h=p.y+r.y*reach-(${riverDatum})+chop*(5.+.135*reach);
          if(z>151. && z<288. && h<19.) {
            float post=abs(mod(z-175.+12.75,25.5)-12.75);
            float lamp=abs(mod(z-115.+6.,12.)-6.);
            float fade=smoothstep(151.,157.,z)*(1.-smoothstep(278.,288.,z))*exp(-reach*.005);
            float girder=1.-smoothstep(.23,1.1,abs(h-3.85));
            float pier=(1.-smoothstep(.85,1.6,post))*(1.-smoothstep(3.,4.,h));
            float lit=exp(-abs(h-4.34)*1.4)+.5*exp(-abs(h-3.32)*2.);
            lit+=exp(-lamp*1.75-abs(h-11.09)*.78);
            col=mix(col,vec3(.042,.038,.044),fade*max(girder,pier));
            col+=fade*(vec3(.6,.28,.074)*lit+vec3(.205,.112,.044)*pier);
          }
        }
        col+=vec3(.68,.41,.15)*(1.-smoothstep(0.,15.,abs(p.x-ship)))*
          (1.-smoothstep(0.,8.,abs(p.z-179.)))*abs(n.y*5.+wave);
        // The nearest illuminated rib is a slanted vertical plane.
        // Intersect the reflected view ray with it and ripple in projected metres.
        float den=r.x-${bridgeSkew}*r.z;
        float k=(226.+${bridgeSkew}*(p.z-92.)-p.x)/max(.00001,den);
        if(den>0. && k>0.){
          vec3 hit=p+r*k;
          float z=hit.z+n.x*1.4+chop*5.;
          float h=hit.y-(${riverDatum})+chop*(6.+.117*k);
          if(z>91. && z<283. && h<26.){
            float arch=-25.;
            ${spans.map(([a, b, c]) => `if(z>=${a}. && z<${b}.){float u=(z-${a}.)/${b - a}.;arch=-3.92+${(4 * (8.42 + c)).toFixed(3)}*u*(1.-u);}`).join('\n')}
            float glow=exp(-abs(h-arch)*.67);
            float lights=exp(-abs(h-4.35)*1.4);
            float fade=smoothstep(91.,102.,z)*(1.-smoothstep(241.,283.,z))*(1.-smoothstep(18.,26.,h));
            col=mix(col,col*.5,fade*(1.-smoothstep(.2,.83,abs(h-3.8))));
            col+=(vec3(.81,.064,.012)*glow+vec3(.72,.37,.14)*lights)*exp(-k*.005)*fade;
          }
        }
        col+=fountainLight(p,r,small,chop,t);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
}
