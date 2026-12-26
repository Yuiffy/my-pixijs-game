import { riverDatum } from './relief';
import { waterline } from './river-ground';

// The far bank bends from Jiahe Rd through Fuzilu towards the temple.
// Simplified supporting lines of the OSM shoreline, in the same compressed
// metres as the two bridges. The Wenhui crossing hits land just past pier 4.
// See 文惠桥远景参考.md for the projections and photo credits.
const coast = [
  [0, 1, 284],
  [0.2, 1, 314],
  [0.69, 1, 447],
  [2.4, 1, 1087],
  [6.25, 1, 2650],
  [1, 0, 428],
  [-1, 0, 382],
  [0, -1, 120],
];
export const quayZ = (x: number) => Math.min(...coast.filter(([, b]) => b > 0).map(([a, b, c]) => (c - a * x) / b));
export const surface = riverDatum + waterline - 0.58;
// Reserve the last 80 m of the camera's depth range for the entire bridge
// and its abutment. Their relative depth remains monotone beyond 230 m.
export const farDepth = 'gl_Position.z-=.076*max(0.,gl_Position.w/150.-1.);';

// The same lit bank runs through the photograph and across the feet of
// the approach piers. Its mesh uses the same shader as the reflected ray.
export const embankment = `
  uniform sampler2D sky;
  uniform float haze;
  vec4 bankLights(vec2 at, float h) {
    float x=at.x;
    float turn=smoothstep(200.,245.,x)*(1.-smoothstep(290.,341.,x));
    float cover=turn*(.6+.31*cos(x*.24)+.13*sin(x*.92)+.09*sin(x*1.39));
    float crown=5.9+2.5*cover;
    vec2 base=vec2(.34+(at.y-x)*.00217,.04+min(9.,h)/157.);
    vec3 park=texture2D(sky,base).rgb*vec3(.58,.63,.67);
    float a=1.-smoothstep(crown-2.65,crown+1.2,h);
    return vec4(park,a);
  }
  vec3 misted(vec3 col, float t, float up) {
    vec3 mist=mix(vec3(.028,.062,.123),vec3(.109,.157,.217),haze);
    return mix(col,mist,clamp(.03+t*(.00025+.00064*haze),.04,.32)*(1.-smoothstep(.17,.72,up)));
  }
`;
export const panorama = `
  ${embankment}
  uniform sampler2D panlong, jiahe, wenhui;
  const float waterY = ${surface};
  float coastRange(vec2 o, vec2 d) {
    float t = 1000.;
    ${coast.map(([a, b, c]) => `t=min(t,(${c}. - dot(o,vec2(${a},${b})))/max(.0001,dot(d,vec2(${a},${b}))));`).join('\n    ')}
    return max(1.,t);
  }

  // Each photograph is a separate physical plane. Intersect from the
  // actual eye (or the eye mirrored across the water), not the sky centre.
  // Positive u always points right when looking at the picture.
  vec2 photo(vec2 centre, vec2 normal, vec2 o, vec2 d, float eye, float up) {
    float t = dot(centre-o,normal)/max(.0001,dot(d,normal));
    return vec2(dot(o+t*d-centre,vec2(-normal.y,normal.x)),eye+t*up);
  }
  // The two mountain photos were taken 14 minutes apart. Blue haze
  // separates the distant ridges from the two darker tree-covered hills.
  vec4 hill(sampler2D image, vec2 uv, vec2 crop, vec2 beacon) {
    vec3 src=texture2D(image,clamp(uv,vec2(crop.x,.25),vec2(crop.y,.99))).rgb;
    float edge=smoothstep(crop.x,crop.x+.036,uv.x)*(1.-smoothstep(crop.y-.04,crop.y,uv.x));
    float mask=1.-smoothstep(.124,.582,src.b)*smoothstep(.008,.143,src.b-src.r);
    float tower=exp(-length((uv-beacon)*vec2(98.,53.)));
    tower+=exp(-length((uv-vec2(.291,.602))*vec2(138.,69.)));
    vec3 col=vec3(.003,.008,.016)+src*vec3(.205,.25,.27);
    col+=vec3(.14,.062,.013)*smoothstep(.06,.64,src.r)*smoothstep(.69,.8,uv.x);
    col+=vec3(.55,.22,.038)*tower;
    return vec4(col,mask*edge*(1.-smoothstep(.91,.985,uv.y)));
  }
  vec4 waterfront(vec2 uv, vec2 crop) {
    vec3 src=texture2D(wenhui,uv).rgb;
    float edge=smoothstep(crop.x,crop.x+.009,uv.x)*(1.-smoothstep(crop.y-.012,crop.y,uv.x));
    float roof=1.-smoothstep(.087,.481,src.b);
    float light=smoothstep(.15,.54,src.r)*smoothstep(.0,.165,src.r-src.b);
    vec3 col=vec3(.002,.008,.012)+src*vec3(.14,.18,.221)+light*vec3(.55,.217,.032);
    // The temple stands on a white terrace. Its pale stone is nearly as
    // blue as the source sky, so keep the wall below the eaves opaque.
    if (uv.x < .29) {
      float terrace=1.-smoothstep(.436,.444,uv.y);
      float limestone=terrace*(1.-smoothstep(.088,.125,uv.x))*smoothstep(.31,.72,min(src.r,src.g));
      col=mix(col,vec3(.008,.007,.009)+src*vec3(.247,.169,.081),limestone);
      roof=max(roof,terrace);
    }
    return vec4(col,edge*roof);
  }
  vec3 skyline(vec3 origin, vec3 dir, vec2 perturb) {
    vec2 d=normalize(dir.xz+vec2(.00001));
    float up=dir.y/max(.0001,length(dir.xz));
    d=normalize(d+vec2(-d.y,d.x)*perturb.x*.62);
    up+=perturb.y*.69;
    vec2 o=origin.xz;
    float t=coastRange(o,d);
    vec2 at=o+d*t;
    float eye=origin.y-waterY;
    float h=max(0.,eye+up*t);
    float east=smoothstep(93.,171.,at.x);
    // Project the far western skyline onto a curved horizon. Mapping the
    // clouds to the corners of the shoreline made streaks above Liujiang.
    float west=1.-smoothstep(-224.,-39.,at.x);
    vec2 offset=o-vec2(0.,137.);
    float along=dot(offset,d);
    float radius=285.;
    float skyRange=sqrt(max(0.,along*along+radius*radius-dot(offset,offset)))-along;
    float distanceToSky=mix(t,skyRange,west);
    vec2 radial=offset+d*distanceToSky;
    float u=.5-atan(radial.x,radial.y)*.266;
    float v=.04+max(0.,eye+up*distanceToSky)/mix(101.-25.*west,76.,smoothstep(0.,168.,at.x));
    vec3 col=texture2D(sky,vec2(u,min(.995,v))).rgb*vec3(.67,.74,.85);
    col*=1.-.5*west;
    col=mix(col,vec3(.005,.014,.044),smoothstep(.71,.96,v));
    if(west>0.) {
      vec2 clouds=vec2(.5-atan(d.x,d.y)*.265,min(.99,.62+.73*max(0.,up)));
      vec3 high=texture2D(sky,clouds).rgb*vec3(.62,.72,.85);
      high=mix(high,vec3(.005,.014,.044),smoothstep(.35,.72,up));
      col=mix(col,high,west*smoothstep(.46,.69,v));
    }
    if(at.x>28.) {
      // Clouds only in the eastern sky. The skyline below them is local.
      vec3 back=texture2D(sky,vec2(.5+atan(d.y,d.x)*.32,min(.99,.67+.6*max(0.,up)))).rgb;
      back=mix(back,vec3(.005,.014,.044),smoothstep(.32,.68,up));
      back=mix(back,vec3(.054,.112,.209),.59*(1.-smoothstep(.0,.255,up)));
      back=mix(col,back,max(east,smoothstep(28.,88.,at.x)*smoothstep(.38,.59,v)));
      // A distant layer of karst fades into blue haze between the peaks.
      if(up<.48) {
        vec2 hillsUV=vec2(.03+atan(d.y,d.x)*.306,.477+clamp(up,0.,.282)*1.765);
        vec3 ridges=texture2D(panlong,hillsUV,1.8).rgb;
        vec3 distant=vec3(.012,.031,.074)+ridges*vec3(.049,.067,.106);
        back=mix(back,distant,east*.66*(1.-smoothstep(.34,.57,ridges.b)));
        // Two pagodas of Panlong Shan, then the nearer round Jiahe peak.
        vec2 p=photo(vec2(536.,54.),vec2(1.,0.),o,d,eye,up);
        vec2 uv=vec2(.609,.398)+p/vec2(293.,167.);
        vec4 layer=hill(panlong,uv,vec2(.018,.957),vec2(.609,.727));
        back=mix(back,layer.rgb,layer.a);
        p=photo(vec2(331.,301.),vec2(.6,.8),o,d,eye,up);
        uv=vec2(.555,.559)+p/vec2(312.,192.);
        layer=hill(jiahe,uv,vec2(.362,.802),vec2(.556,.748));
        back=mix(back,layer.rgb,layer.a);
        // North-bank photograph. Sample only the temple and low riverfront
        // on either side of the old span. The bridge itself is always 3D.
        p=photo(vec2(397.,176.),vec2(.96,.28),o,d,eye,up);
        uv=vec2(.075,.387)+p/vec2(321.,179.);
        layer=waterfront(uv,vec2(.043+.57*max(0.,uv.y-.465),.289));
        back=mix(back,layer.rgb,layer.a*(1.-smoothstep(.493,.499,uv.y)));
        p=photo(vec2(279.,306.),vec2(0.,1.),o,d,eye,up);
        uv=vec2(.686,.415)+p/vec2(502.,191.);
        layer=waterfront(uv,vec2(.684,.999));
        float headland=1.-smoothstep(.903,.988,uv.x+.28*max(0.,uv.y-.492));
        back=mix(back,layer.rgb,headland*layer.a*(1.-smoothstep(.612,.65,uv.y)));
        // A dark tree line and lamps run along the actual water's edge,
        // in front of all three photographed layers.
        vec4 lamps=bankLights(at,h);
        back=mix(back,lamps.rgb,lamps.a*smoothstep(55.,113.,at.x));
      }
      col=mix(col,back,smoothstep(28.,65.,at.x));
    }
    return misted(col,t,up);
  }
`;
