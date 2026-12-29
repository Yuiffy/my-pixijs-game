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
        float shore=smoothstep(27.,82.,cameraPosition.z+east*54.);
        float blend=smoothstep(-.54,.03,dir.z+dir.x*.7*east)*shore;
        vec3 col=vec3(.0802,.1301,.2307);
        // Looking inland from the water, continue the clouds over the
        // city. Sampling only sky here keeps the opposite bank out of town.
        if(shore>0. && blend<1.) {
          vec2 cloud=vec2(.49+.437*dir.x,clamp(.632+dir.y*.757,.63,.992));
          vec3 night=texture2D(sky,cloud).rgb*vec3(.55,.68,.8);
          night=mix(night,vec3(.005,.014,.044),smoothstep(.35,.71,dir.y));
          night=mix(night,vec3(.012,.044,.103),.68*(1.-smoothstep(.02,.33,dir.y)));
          float mist=.034+.081*haze;
          night+=vec3(.11,.17,.28)*mist*(1.-smoothstep(.04,.35,dir.y));
          col=mix(col,night,shore);
        }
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
      ship: { value: new T.Vector4(0, 209, 1, 0) },
      thrust: { value: 0 },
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
      uniform float t, thrust, storm;
      uniform vec4 ship;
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
        // Reflections of the fixed shoreline lamps, aligned with their
        // physical 17 m spacing. Suppress reversed tower textures at the
        // north pole of the panorama when looking back from a boat.
        if(r.z<-.08 && cameraPosition.z>173.){
          float reach=(p.z-151.)/max(-r.z,.08);
          float flicker=(chop+.23*pattern+.184*sin(4.7*p.z+sin(p.x*.37+t*.69)+1.6*t));
          float height=r.y*reach+flicker*(reach*.14+4.);
          float land=p.x+r.x*reach+n.x*2.6+flicker*2.87;
          float lampIndex=floor((land+143.+8.5)/17.);
          float amber=.5+.5*sin(lampIndex*32.7+2.);
          float lamp=abs(mod(land+143.+8.5,17.)-8.5);
          float bay=smoothstep(173.,190.,cameraPosition.z)*smoothstep(.08,.67,-r.z);
          vec3 water=vec3(.009,.027,.068);
          float reflection=exp(-lamp*(.89+.46*amber)-abs(height-5.)*.28);
          float line=exp(-abs(height-10.)*.19)*(.54+.39*cos(land*.83));
          float narrow=exp(-abs(height-2.6)*1.07);
          float pier=1.-smoothstep(22.,26.,abs(land));
          vec3 sodium=mix(vec3(.44,.23,.086),vec3(1.22,.665,.18),amber);
          water+=sodium*reflection*(.42+3.3*abs(flicker));
          water+=mix(vec3(.08,.23,.35),vec3(.64,.21,.058),amber)*line*(.57+.28*cos(land*.21));
          water+=pier*vec3(.04,.48,.51)*(.18+.35*abs(cos(land*.73)))*narrow;
          col=mix(col,water,bay);
        }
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
        // Cabin light and a Kelvin wake share the hull's moving frame.
        // A narrow broadside reflection, broken up in the ripple field,
        // replaces the unmoving band of light in front of the empty berth.
        vec2 rel=p.xz-ship.xy;
        if(dot(rel,rel)<1450.){
          float along=dot(rel,ship.zw);
          float crosswise=abs(dot(rel,vec2(-ship.w,ship.z)))+chop*.75;
          float side=1.-smoothstep(2.89,7.96,crosswise);
          float bow=1.-smoothstep(6.8,10.6,abs(along+.41+chop*2.));
          float windowLight=max(0.,.39+cos(along*4.6+n.x*3.1+chop)*.38+n.y);
          col=mix(col,vec3(.008,.031,.046),.66*side*bow);
          col+=side*bow*vec3(.97,.52,.129)*(.055+windowLight*.42+abs(chop)*1.21);
          col+=side*exp(-abs(along+chop)*.89)*vec3(.29,.48,.47)*(.18+abs(chop));
          float aft=10.6-along;
          float wake=crosswise-1.81-aft*.226;
          float stern=1.-smoothstep(.07,.91,abs(wake+n.x*.85));
          float foam=sin(8.*wake+aft*.39-t*4.7+n.y*10.);
          float trail=(1.-smoothstep(5.,36.,aft))*smoothstep(0.,3.5,aft);
          float bubbles=(1.-smoothstep(1.,4.5,crosswise))*smoothstep(19.,22.,aft);
          col+=vec3(.42,.62,.63)*thrust*trail*(stern+bubbles)*max(.0,.43+foam*.34+chop*1.54);
        }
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
