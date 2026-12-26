import * as T from "three";
import { studioBlocks } from "./studioPlan";

declare const scans: Record<string, string>;

// A soft contact pass for the matte floor. Projection is in world metres,
// so a collision shape and its shadow cannot disagree after moving a desk.
function contacts() {
  const sheet = document.createElement("canvas");
  sheet.width = 384;
  sheet.height = 1344;
  const c = sheet.getContext("2d")!;
  c.fillStyle = "white";
  c.fillRect(0, 0, 384, 1344);
  for (const b of studioBlocks) {
    const u = (b.l + 6) * 32;
    const v = (b.n + 11.35) * 32;
    c.shadowColor = "#000000a6";
    c.shadowBlur = b.h > 1.9 ? 17 : 9;
    c.shadowOffsetX = b.l > 0 ? -1.5 : 1.5;
    c.shadowOffsetY = 0.3;
    c.fillStyle = b.h > 1.9 ? "#434343" : "#929292";
    c.fillRect(u, v, (b.r - b.l) * 32, (b.s - b.n) * 32);
  }
  const tex = new T.CanvasTexture(sheet);
  tex.flipY = false;
  return tex;
}

const vertex = `
  varying vec3 point,normalW,tint;
  varying float surface;
  attribute float finish;
  void main(){
    mat3 r=mat3(instanceMatrix);
    vec3 n=normal / vec3(dot(r[0],r[0]),dot(r[1],r[1]),dot(r[2],r[2]));
    normalW=normalize(mat3(modelMatrix)*r*n);
    point=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    tint=instanceColor;
    surface=finish;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
  }
`;
const fragment = `
  varying vec3 point,normalW,tint;
  varying float surface;
  uniform vec4 mood;
  uniform sampler2D plaster,concrete,oak,contact;
  vec3 n,v;
  float time,storm,flash,day,shine;
  float grain;
  float hash(vec2 p){
    vec3 u=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
    u+=dot(u,u.yzx+19.19);
    return fract((u.x+u.y)*u.z);
  }
  vec3 source(vec3 pos,vec3 tint,float radius){
    vec3 d=pos-point;
    float r=dot(d,d)+.002;
    vec3 l=d*inversesqrt(r);
    float diff=.19+.81*max(0.,dot(l,n));
    float gleam=pow(max(0.,dot(n,normalize(l+v))),44.);
    return tint*((diff+shine*gleam)/(1.+r/(radius*radius)));
  }
  vec3 lighting(){
    float x=point.x;
    float y=point.y;
    float z=point.z;
    float side=sign(x);
    float f=.71+.29*max(n.y,0.);
    vec3 base=vec3(.093,.116,.139)*f;
    if(z<-.08){
      base+=source(vec3(0.,3.083,-.47),vec3(2.26,1.38,.539),2.26);
      base+=source(vec3(2.13*side,2.623,-2.523),vec3(1.57,.153,.061),1.321);
      base+=source(vec3(2.9*side,2.838,-7.443),vec3(.117,.392,.515),1.742);
      base+=vec3(.074,.095,.123)*(.31+.34*n.y+.23*day);
      base*=mix(.586,1.,smoothstep(0.,.81,y)+max(0.,n.y)*.067);
    }else if(z<5.9){
      base+=source(vec3(.72,2.886,3.67),vec3(1.37,.964,.56),2.62);
      base+=source(vec3(-2.48,2.41,3.139),vec3(1.51,.941,.47),1.85);
      base+=source(vec3(0.,2.102,.17),vec3(.381,.775,.836),1.93);
      base+=source(vec3(4.079,2.468,3.117),vec3(1.142,.771,.406),1.58);
      base=mix(base,base*vec3(.589,.212,.149),storm);
    }else if(z<15.49){
      float shade=1.-storm;
      float flicker=.93+.07*cos(1.47*time);
      base+=source(vec3(0.,2.967,6.34),vec3(1.63,1.172,.602),2.07);
      base+=source(vec3(3.295*side,2.916,9.216),vec3(.619,.769,.896),2.144);
      base+=source(vec3(2.028*side,2.287,10.866),vec3(1.614,1.393,.961),2.04);
      base+=source(vec3(.32,2.8,13.39),vec3(.65,.599,.484),1.76);
      base*=mix(vec3(.341,.238,.232),vec3(1.),shade);
      base+=source(vec3(3.618*side,2.273,15.134),vec3(1.887,.124,.053),1.446+storm*.59)*flicker;
      base+=vec3(.11,.279,.351)*storm*max(.0,n.x*side);
    }else if(z<22.36){
      base*=vec3(.923,.446,.517);
      base+=source(vec3(.28,2.273,18.41),vec3(2.431,.201,.071),2.039);
      base+=source(vec3(3.632*side,2.703,16.172),vec3(1.441,.068,.024),1.261);
      base+=source(vec3(4.15*side,1.898,19.14),vec3(1.482,.131,.083),1.37);
      base+=source(vec3(0.,2.646,22.06),mix(vec3(.149,.319,.399),vec3(1.566,.996,.49),day),1.84);
    }else{
      base+=source(vec3(1.84,2.72,27.375),vec3(1.341,.711,.253),1.84);
      base+=source(vec3(-1.908,2.711,24.91),vec3(.067,.313,.411),2.138);
      base+=source(vec3(-.784,3.342,31.77),vec3(2.517,1.339,.599),3.626)*day;
      base+=mix(vec3(.103,.147,.176),vec3(.538,.601,.693),day)*f;
    }
    return base+vec3(.117,.109,.088)/(1.+.6*length(point-cameraPosition))+
      vec3(1.47,1.71,1.99)*flash*(1.-smoothstep(2.,9.,abs(z-8.4)));
  }
  vec3 glimmer(vec3 r,float lane){
    vec2 q=point.xz+r.xz*3.12/max(.12,r.y);
    float ripple=.09*sin(point.z*34.3+time*.8)+.23*grain;
    float banner=exp(-.58*abs(q.y+.184+ripple))*(1.-smoothstep(2.4,3.88,abs(q.x)));
    float lantern=exp(-.82*abs(q.y+2.473))*exp(-1.84*abs(abs(q.x)-2.833+ripple));
    float shop=exp(-1.12*abs(abs(q.x)-3.+ripple))*smoothstep(2.,6.,abs(q.y));
    vec3 sheen=mix(vec3(.017,.105,.144),vec3(.426,.267,.135),lane);
    sheen+=vec3(.714,.331,.086)*banner+vec3(.841,.121,.048)*lantern;
    return (sheen+shop*vec3(.054,.222,.231))*max(.07,.379+grain);
  }
  void main(){
    time=mood.x;storm=mood.y;flash=mood.z;day=mood.w;
    vec3 eye=cameraPosition-point;
    float d=length(eye);
    v=eye/max(.001,d);
    n=normalize(normalW);
    vec3 a=abs(n);
    vec2 p=a.y>.65?point.xz:(a.x>.71?point.zy:point.xy);
    vec3 albedo=tint;
    float y=point.y;
    float z=point.z;
    int k=int(surface+.5);
    float edge=pow(1.-clamp(dot(v,n),0.,1.),3.);
    vec3 refl=reflect(-v,n);
    grain=texture2D(plaster,p*.637).r;
    float textureGrain=clamp(grain*.91+.399,.47,1.32);
    float speckle=hash(floor(p*331.54))-.5;
    shine=.038;
    if(k==1){
      albedo*=clamp(.282+1.117*grain,.45,1.286);
      albedo*=.783+.33*texture2D(concrete,p*.23).r;
      albedo*=.57+.43*smoothstep(.089,.62,y);
    }else if(k==2 || k==11) {
      vec2 pl=p;
      if(k==11) {
        pl=vec2(p.y,p.x);
        float row=floor(pl.y*5.1);
        float u=pl.x*.625+hash(vec2(row*.7,12.46));
        float seam=min(abs(fract(u+.5)-.5)*1.66,abs(fract(pl.y*5.1+.5)-.5)*.194);
        float anti=max(.0002,fwidth(pl.y));
        albedo*=.43+.56*smoothstep(.0001,.003+anti*.5,seam);
        albedo*=.79+.36*hash(vec2(floor(u),row));
      }
      vec3 bark=texture2D(oak,pl*vec2(.35,.598)).rgb;
      albedo*=.334+.839*bark;
      shine=.199;
    }else if(k==3){
      shine=.951;
      albedo*=textureGrain;
    }else if(k==4){
      albedo*=.73+.437*grain+.046*cos(146.*p.y)+.061*cos(101.*p.x);
    }else if(k==7 || k==8 || k==10) {
      vec2 size=k==7?vec2(.231):k==8?vec2(.59,.327):vec2(.336,.126);
      vec2 uv=p/size;
      if(k!=7) uv.x+=mod(floor(uv.y),2.)*.5;
      vec2 seam=abs(fract(uv+.5)-.5)*size;
      float r=min(seam.x,seam.y);
      float anti=clamp(fwidth(p.x)+fwidth(p.y),.0001,.024);
      float mortar=1.-smoothstep(0.,.005+anti*.45,r);
      float stone=hash(floor(uv));
      float grit=texture2D(concrete,p*.37).r;
      albedo*=.672+.26*stone+.33*grit+.091*speckle;
      albedo*=1.-mortar*(k==8?.67:.398);
      if(k!=8) albedo+=vec3(.026)*mortar;
      shine=k==7?.37:k==8?.52:.048;
    }else if(k==9){
      shine=.72;
      albedo*=textureGrain;
    }
    vec3 light=lighting();
    if (z>0. && z<22.31) {
      float wall=min(5.4-abs(point.x),min(abs(z-6.),abs(z-15.5)));
      float shade=1.-smoothstep(.014,.444,abs(wall));
      float join=1.-smoothstep(.006,.343,abs(y-3.35));
      float edgeOcclusion=shade*join;
      light*=1.-.213*edgeOcclusion-.171*shade*max(0.,n.y);
    } else if(z>22.31 && y<2.91) {
      float w=point.x+(30.5-z)*.093;
      float arc=smoothstep(1.61,2.578,abs(w));
      light*=1.-.312*arc;
      if(y<.151){
        float edge=1.-smoothstep(.051,.163,abs(fract((w+.061)*.581)-.5)*1.721);
        float shadow=edge*exp(-abs(z-30.55)*.37);
        light*=1.-.41*shadow;
      }
    }
    vec3 color=albedo*light;
    if(k==3 || k==9){
      float strip=pow(max(0.,cos(5.71*refl.x+4.31*refl.y+1.27*refl.z)),19.);
      color+=sqrt(max(vec3(.01),light))*(.022+.126*edge+strip*(k==3?.119:.059))*textureGrain;
    }
    if(k==8 && n.y>.69) {
      float puddle=smoothstep(.347,.614,texture2D(concrete,p*.161).r+.24*grain);
      color=mix(color,color*.55,puddle);
      vec3 wave=refl;
      wave.xz+=(vec2(grain,texture2D(concrete,p*1.69).r)-vec2(.588,.39))*.137;
      color+=glimmer(wave,z>21.?day:0.)*(.13+.563*edge)*(.422+puddle*.92);
      if(z< -4.792 && day<.5){
        vec2 cell=point.xz*2.05;
        vec2 key=floor(cell);
        float seed=hash(key);
        float age=fract(.74*time+seed);
        vec2 center=.25+.5*vec2(hash(key+31.8),hash(key+13.7));
        float radius=length(fract(cell)-center);
        float ring=1.-smoothstep(.006,.024,abs(radius-.24*age));
        float wet=puddle*ring*(1.-age)*smoothstep(0.,.144,age)*step(.47,seed);
        color+=vec3(.112,.171,.206)*wet;
      }
      if(z>22.31) {
        float bright=exp(-abs(wave.x-.025)*12.)*smoothstep(.34,.918,wave.z);
        color+=day*vec3(.574,.323,.149)*puddle*bright*(.294+grain);
      }
    }
    // Retain detail in the pale walls and ceiling when the camera fires.
    if(flash>.001) color=mix(color,color/(1.+.649*color),smoothstep(.0,.281,flash));
    if(k==14){
      float paper=.86+.14*cos(y*154.);
      float halo=.41+.61*max(dot(n,v),0.);
      color=vec3(1.379,.116,.027)*paper*halo*textureGrain;
      color+=vec3(.372,.161,.048)*max(.0,dot(v,n))*(1.-abs(n.y));
    }
    if(y<.36 && n.y>-.034) {
      float occluded=texture2D(contact,(point.xz+vec2(6.,11.35))/vec2(12.,42.)).r;
      color*=mix(.238+.762*occluded,1.,smoothstep(.0,.33,y));
    }
    if(k==5 || k==6 || k==12 || k==13){
      float power=k==5?1.49-storm*1.19:k==6?1.2+storm*.74:k==13?.233+day*1.41:1.287;
      color=tint*power;
    }
    vec3 fog=mix(vec3(.009,.019,.027),vec3(.328,.365,.392),day*smoothstep(21.,27.,z));
    color=mix(color,fog,1.-exp(-d*d*.001582));
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function stock() {
  const loader = new T.TextureLoader();
  function surface(id: string) {
    const name = `${id}_diff_1k.jpg`;
    const tex = loader.load(typeof scans === "undefined" ? `../maps/${name}` : scans[name]);
    tex.wrapS = T.RepeatWrapping;
    tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }
  return {
    plaster: { value: surface("rough_plaster_03") },
    concrete: { value: surface("concrete_floor_02") },
    oak: { value: surface("wood_table_001") },
    contact: { value: contacts() },
  };
}
const textures = new WeakMap<T.Scene, ReturnType<typeof stock>>();
export function studioMaterial(scene: T.Scene, mood: T.Vector4) {
  const shared = textures.get(scene) ?? stock();
  textures.set(scene, shared);
  return new T.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      mood: { value: mood },
      ...shared,
    },
  });
}
