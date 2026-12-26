import * as T from "three";
import type { StudioBuild } from "./studioBuild";

declare const scans: Record<string, string>;

// The wall, its reflection in the road and its reflection in the windows
// are sampled at the same world coordinates, including at a grazing angle.
const across = `
uniform sampler2D arcade, concrete, plaster;
uniform vec4 mood;
uniform vec2 wheels;
const float farSide=-17.62;
float hash(vec2 p){
 vec3 u=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
 u+=dot(u,u.yzx+19.19);
 return fract((u.x+u.y)*u.z);
}
float upright(float x){return abs(fract(x/4.6)-.5)*4.6;}
vec3 air(){
 return mix(vec3(.398,.521,.576),vec3(.818,.758,.624),mood.y);
}
vec3 building(vec2 p){
 vec2 uv=vec2(.5+p.x/34.8,.035+p.y/11.85);
 vec3 wall=texture2D(arcade,uv).rgb;
 vec3 tint=mix(vec3(.49,.657,.793),vec3(1.164,1.102,.962),mood.y);
 float canopy=1.-smoothstep(1.21,5.06,p.y);
 wall=wall*tint+canopy*wall*vec3(.093,.053,.021);
 return mix(wall,air(),smoothstep(11.34,11.5,p.y));
}
vec3 mirror(vec3 p,vec3 r){
 float rz=min(r.z,-.124);
 vec2 q=p.xy+r.xy*((farSide-p.z)/rz);
 vec3 col=building(q);
 if(abs(wheels.x)<38. && p.z>wheels.y+1.14){
   vec2 w=p.xy+r.xy*((wheels.y+1.14-p.z)/rz);
   vec2 q=vec2(w.x-wheels.x,w.y-1.431);
   float edge=max(abs(q.x)-4.16,abs(q.y)-1.064);
   float glaze=smoothstep(.0,.032,q.y)*(1.-smoothstep(.86,.96,q.y));
   float rim=1.-smoothstep(.01,.05,abs(fract(q.x/.984+.5)-.5));
   vec3 coach=mix(vec3(.074,.221,.176),vec3(.587,.554,.412),smoothstep(-.521,-.449,q.y));
   coach=mix(coach,vec3(.036,.062,.068)+.246*col,glaze*(1.-rim));
   col=mix(col,coach,1.-smoothstep(.001,.043,edge));
 }
 if(p.z> -4.85){
   vec2 a=p.xy+r.xy*((-4.85-p.z)/rz);
   float pillar=1.-smoothstep(.21,.303,upright(a.x));
   vec3 base=mix(vec3(.013,.042,.034),vec3(.277,.29,.236),smoothstep(.83,1.02,a.y));
   col=mix(col,base,pillar);
   col=mix(col,vec3(.102,.108,.092),smoothstep(3.05,3.47,a.y));
 }
 return mix(vec3(.166,.214,.224),col,smoothstep(.064,.222,-r.z));
}
`;

const street = `${across}
varying vec3 point,normalW,tint;
varying float surface;
uniform sampler2D oak;


float sunlight(vec3 p){
 // The centre of each beam coincides with the post casting the shadow.
 float x=p.x+.48*(p.z+4.85);
 float pillar=smoothstep(.154,.356,upright(x));
 float top=p.y+.74*(p.z+4.85);
 float open=1.-smoothstep(2.93,3.58,top);
 vec2 dapple=p.xz*vec2(.118,.207)+p.y*.11;
 dapple+=.012*vec2(sin(mood.x*1.141+p.z),sin(1.41*mood.x+p.x));
 float leaves=texture2D(plaster,dapple).g;
 float veil=.29+.71*smoothstep(.557,.627,leaves);
 float sun=mix(1.,open*pillar,smoothstep(-5.37,-4.61,p.z));
 return sun*(.171+.829*veil);
}
vec3 rain(vec3 p,vec3 c,vec3 r,float rim,float grain,float road){
 float x=p.x;
 float z=p.z;
 float life=mood.x;
 float pool=texture2D(concrete,p.xz*.218).r;
 float poolMix=smoothstep(.418,.516,pool+.164*grain+.04*road);
 r.xz+=(texture2D(plaster,p.xz*.926).gr-vec2(.573,.58))*(.287-.151*poolMix);
 float join=upright(x);
 vec3 wall=mirror(p,r);
 if(r.z>.074){
   vec2 s=p.xy-r.xy*p.z/r.z;
   float frame=smoothstep(.06,.31,upright(s.x))*smoothstep(.026,.51,abs(s.x+1.405));
   float shop=(1.-smoothstep(6.75,7.44,abs(s.x)));
   vec3 lamp=vec3(.638,.338,.114)*exp(-.797*abs(s.y-2.19))*frame;
   float lettering=smoothstep(2.46,2.86,s.y)*(1.-smoothstep(3.25,3.62,s.y));
   wall=mix(vec3(.11,.117,.119),lamp+lettering*vec3(.437,.23,.063),shop);
   wall=mix(vec3(.13,.173,.19),wall,smoothstep(.074,.286,r.z));
 }
 float shelter=smoothstep(.052,5.38,-z);
 float wet=(.123+.822*poolMix)*(.487+.406*shelter);
 wet*=.971-.169*mood.y;
 float fresnel=mix(.076,.63,rim);
 vec3 blur=mix(c*.56+.012,wall,.155+fresnel);
 c=mix(c,blur,wet);
 // Drops keep falling from the eaves for a while after the rain.
 vec2 cell=p.xz*1.431;
 vec2 seed=floor(cell);
 float phase=hash(seed);
 float age=fract(life*.566+phase);
 vec2 center=.25+.5*vec2(hash(seed+19.4),hash(seed+71.7));
 float d=length(fract(cell)-center);
 float wave=1.-smoothstep(.0,.023,abs(d-.36*age));
 float strength=(1.-age)*smoothstep(.0,.133,age)*step(.566,phase);
 c+=vec3(.116,.174,.19)*strength*poolMix*wave*(1.-mood.y)*smoothstep(3.89,4.82,-z);
 c*=.462+.538*smoothstep(.012,.683,-z);
 c*=.311+.689*smoothstep(.283,.862,length(vec2(join,z+4.85)));
 float flowerpot=min(abs(x+11.985),abs(x+6.31));
 flowerpot=min(flowerpot,min(abs(x-2.87),min(abs(x-7.476),abs(x-12.13))));
 c*=.408+.592*smoothstep(.203,.474,length(vec2(flowerpot,z+4.887)));
 c*=1.-.424*exp(-1.298*abs(z+5.62));
 vec2 bike=abs(p.xz-vec2(9.157,-4.964));
 c*=1.-.572*exp(-1.881*bike.x*bike.x-16.73*bike.y*bike.y);
 if(road>.5){
  float strip=1.-smoothstep(.039,.071,abs(z+10.64));
  float dash=step(.468,fract((x+.47)/4.73));
  c=mix(c,vec3(.449,.403,.29),.418*strip*dash);
  vec2 d=abs(p.xz-wheels);
  float shade=1.-smoothstep(.02,.789,max(d.x-3.42,d.y-.99));
  c*=1.-.859*shade;
 }
 return c;
}
void main(){
 vec3 p=point;
 vec3 face=cameraPosition-p;
 vec3 n=normalize(normalW);
 vec3 v=normalize(face);
 float x=p.x;
 float y=p.y;
 float z=p.z;
 float d=length(face);
 float sun=mood.y;
 int k=int(surface+.5);
 vec3 color;
 if(k==13){
   color=building(p.xy);
 }else{
   vec2 q=abs(n.y)>.675?p.xz:abs(n.x)>.706?p.zy:p.xy;
   float g=texture2D(plaster,q*.69).g;
   float grit=texture2D(concrete,q*.393).r;
   float shine=.019;
   vec3 base=tint;
   if(k==1){
     base*=.192+1.045*g+.37*grit;
     base*=.619+.381*smoothstep(.21,1.14,y);
   }else if(k==2 || k==11){
     vec2 wood=k==11?q.yx:q;
     base*=.241+1.221*texture2D(oak,wood*vec2(.376,.68)).rgb;
     shine=.196;
   }else if(k==3 || k==9){
     base*=.714+.449*g;
     shine=k==3?1.22:.67;
   }else if(k==4){
     base*=.69+.486*g;
   }else if(k==6){
     float t=fract(y*11.3);
     base*=.739+.258*g+.142*sin(t*5.76)-.318*step(.956,t);
     shine=.27;
   }else if(k==7 || k==8){
     vec2 dim=k==7?vec2(.194,.097):vec2(.634,.464);
     vec2 uv=q/dim;
     uv.x+=.5*mod(floor(uv.y),2.);
     vec2 edge=abs(fract(uv+.5)-.5)*dim;
     float seam=min(edge.x,edge.y);
     float pixel=clamp(fwidth(q.x)+fwidth(q.y),.0001,.024);
     float joint=1.-smoothstep(.0,.006+pixel*.38,seam);
     float stone=hash(floor(uv));
     base*=.548+.25*stone+.164*g+.549*grit;
     if(k==7){
       base+=vec3(.018,.033,.026)*exp(-abs(.006-seam)*147.);
       base=mix(base,vec3(.078,.091,.072),joint);
       shine=.467-.321*joint;
     }else{
       base*=1.-.664*joint;
     }
   }else if(k==10){
     base*=.321+1.21*grit+.163*g+.18*hash(floor(q*137.));
   }
   if(k==9 && z< -7.18 && z> -9.89){
     vec2 w=p.xy+v.xy*vec2(3.5,2.75);
     float angle=exp(-abs(sin(p.y*1.09+.287*p.x))*.827);
     base+=building(vec2(w.x*.74,w.y+4.865))*angle*.238;
     base+=vec3(.026,.071,.056)*(p.y-1.38);
     base*=.691+.271*sqrt(abs(y-1.718));
   }
   float sky=clamp(.5+.5*n.y,0.,1.);
   float lane=smoothstep(1.,6.37,-z);
   vec3 open=mix(vec3(.268,.371,.452),vec3(.474,.521,.55),sun);
   vec3 light=open*(.48+.375*sky+.711*lane);
   float key=max(.0,dot(n,normalize(vec3(.48,.74,-1.))));
   float direct=sun*sunlight(p);
   light+=vec3(1.951,1.45,.768)*direct*(.114+.886*key);
   float lampX=x-4.6*floor(x/4.6+.5);
   vec3 l=vec3(-lampX,3.399-y,-1.53-z);
   float r=dot(l,l);
   light+=vec3(2.016,1.271,.537)*(.127+.873*max(.0,dot(n,normalize(l))))/(1.+.854*r);
   float sign=exp(-.46*abs(z)-.859*abs(2.87-y))*(1.-smoothstep(6.93,7.79,abs(x)));
   light+=vec3(.462,.287,.124)*sign;
   if(mood.w>=0.){
     vec3 seat=vec3((mood.w-1.)*4.6,1.51,.81)-p;
     light+=vec3(.687,.342,.114)*sun/(1.+1.17*dot(seat,seat));
   }
   float corner=1.-smoothstep(.008,.312,max(-z,3.65-y));
   light*=1.-.393*corner;
   float rim=pow(1.-clamp(dot(v,n),0.,1.),3.);
   vec3 reflected=reflect(-v,n);
   float beam=pow(max(.0,dot(reflected,normalize(vec3(.48,.74,-1.)))),23.);
   color=base*light;
   if(shine>.023){
     float bright=pow(max(.0,cos(reflected.z*3.325+reflected.y*5.131)),17.);
     color+=shine*((.012+.147*rim+.094*bright)*sqrt(light)+vec3(.781,.54,.23)*beam*direct);
   }
   if(k==5 || k==12)color=base*(k==5?1.834:1.077);
   if(k==14)color=base*(light+vec3(.081,.113,.034))*(.688+.592*g);
   if((k==8 || k==10) && n.y>.77){
     color=rain(p,color,reflected,rim,g,float(k==10));
   }
 }
 float haze=1.-exp(-d*d*.000317);
 color=mix(color/(vec3(1.)+.114*color),air(),haze);
 color=mix(color,color*vec3(.64,.799,.871),mood.z);
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`;

const glass = `${across}
varying vec3 pane;
void main(){
 vec3 p=pane;
 vec3 v=normalize(cameraPosition-p);
 float edge=1.-abs(v.z);
 vec2 q=p.xy;
 vec2 cell=q*vec2(9.1,5.1);
 vec2 seed=floor(cell);
 float key=hash(seed);
 vec2 center=.211+.578*vec2(hash(seed+3.77),hash(seed+17.9));
 float drift=.02*mood.x;
 float drip=.106*pow(max(0.,sin(11.4*key+drift)),8.);
 center.y-=drip;
 vec2 uv=(fract(cell)-center)*vec2(1.,1.59);
 float blob=length(uv);
 float show=smoothstep(.318,.983,key)*(1.-mood.y*.6);
 float drop=show*(1.-smoothstep(.008,.009+.081*key,blob));
 float run=(1.-smoothstep(.001,.013,abs(uv.x)))*step(.024,uv.y)*(1.-smoothstep(.022,.246,uv.y))*show;
 vec3 r=reflect(-v,vec3(0.,0.,1.));
 r.xy+=drop*uv*5.8;
 vec3 refl=mirror(p,vec3(r.xy,-abs(r.z)));
 float film=texture2D(concrete,q*vec2(.816,.43)).r;
 float fresnel=edge*edge;
 vec3 c=refl*1.45+vec3(.05,.088,.078);
 c+=drop*vec3(1.113,1.41,1.61)*smoothstep(-.016,.024,-uv.y);
 float opacity=.061+.352*fresnel+.313*drop+.124*run;
 if(v.z>0.){
   c=mix(c,vec3(.513,.331,.19),.479);
   opacity*=.511;
 }
 opacity*=.747+.647*film;
 float stroke=min(abs(p.y-.617),abs(p.y-.656));
 float line=1.-smoothstep(.002,.004+fwidth(p.y)*.34,stroke);
 if(p.z<-.06)line=0.;
 if(p.z<-.06)opacity*=.684;
 c=mix(c,vec3(.918,.717,.409),line);
 gl_FragColor=vec4(c,min(.718,opacity+.439*line));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`;

export function streetLight(b: StudioBuild) {
  const file = "coffee-arcade.webp";
  const texture = new T.TextureLoader().load(
    typeof scans === "undefined" ? `panoramas/${file}` : scans[file],
  );
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = T.RepeatWrapping;
  texture.anisotropy = 4;
  const wheels = new T.Vector2(47, -8.52);
  const mat = b.surfaces;
  mat.uniforms.arcade = { value: texture };
  mat.uniforms.wheels = { value: wheels };
  mat.fragmentShader = street;
  const glassMat = new T.ShaderMaterial({
    uniforms: mat.uniforms,
    vertexShader: `
    varying vec3 pane;
    void main(){
      vec4 wp=modelMatrix*vec4(position,1.);
      pane=wp.xyz;
      gl_Position=projectionMatrix*viewMatrix*wp;
    }
   `,
    fragmentShader: glass,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
  });
  function pane(x: number, y: number, z: number, w: number, h: number) {
    const p = new T.Mesh(new T.PlaneGeometry(w, h), glassMat);
    p.position.set(x, y, z);
    p.renderOrder = 2;
    b.scene.add(p);
  }
  return { pane, wheels };
}
export type Pane = ReturnType<typeof streetLight>["pane"];
