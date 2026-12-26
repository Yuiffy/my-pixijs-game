import * as T from "three";
import { print, tau, type StudioBuild } from "./studioBuild";

// Bake both the broad contact under the furniture and each little hard
// shadow from a bentwood foot into a single room-space occlusion map.
function contacts() {
  const map = print(1344, 768, (c, w, h) => {
    c.fillStyle = "white";
    c.fillRect(0, 0, w, h);
    function foot(x: number, z: number, rx: number, rz: number, density: number) {
      c.save();
      c.translate((x + 7) * 96, z * 96);
      c.scale(rx * 96, rz * 96);
      const ink = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      ink.addColorStop(0, `rgba(18,12,11,${density})`);
      ink.addColorStop(0.35, `rgba(18,12,11,${density * 0.69})`);
      ink.addColorStop(1, "rgba(18,12,11,0)");
      c.fillStyle = ink;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    for (const x of [-4.6, 0, 4.6]) {
      foot(x, 1.57, 0.98, 1.13, 0.66);
      foot(x, 2.43, 0.56, 0.51, 0.68);
      foot(x, 1.57, 0.28, 0.28, 0.86);
      for (const s of [-1, 1]) for (const t of [-1, 1]) {
          foot(x + s * 0.198, 2.43 + t * 0.202, 0.101, 0.123, 0.84);
          foot(x + s * 0.247, 1.57 + t * 0.247, 0.106, 0.116, 0.76);
        }
    }
    const g = c.createLinearGradient(0, 5.24 * 96, 0, 5.98 * 96);
    g.addColorStop(0, "#ffffff00");
    g.addColorStop(1, "#26180e");
    c.fillStyle = g;
    c.fillRect(0, 5.24 * 96, w, 96);
    for (const s of [-1, 1]) {
      const side = c.createLinearGradient((7 + 7 * s) * 96, 0, (7 + 6.48 * s) * 96, 0);
      side.addColorStop(0, "#1d1510c7");
      side.addColorStop(1, "#23190e00");
      c.fillStyle = side;
      c.fillRect(0, 0, w, h);
    }
  });
  map.flipY = false;
  map.colorSpace = T.NoColorSpace;
  return map;
}

// Glazed ceramic inlaid with four-petal flowers. A scanned concrete grain
// below the pattern breaks up both the glaze and the reflections of the sky.
function floor() {
  return print(768, 768, (c, w, h) => {
    c.fillStyle = "#7d7764";
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
        const x = i * 96 + 48;
        const y = j * 96 + 48;
        c.fillStyle = ["#dfd6bb", "#e3d9c0", "#dbd1b8", "#e2d8c0"][(i * 5 + j * 7 + j * i) % 4];
        c.fillRect(x - 47, y - 47, 94, 94);
        c.fillStyle = "#fff5df7a";
        c.fillRect(x - 47, y - 47, 94, 2);
        c.fillStyle = "#261e1520";
        c.fillRect(x - 47, y + 45, 94, 2);
        c.save();
        c.translate(x - 48, y - 48);
        c.rotate(Math.PI / 4);
        c.fillStyle = "#254741";
        c.fillRect(-11, -11, 22, 22);
        c.restore();
      }
    for (let j = 1; j <= 5; j += 4) for (let i = 1; i <= 5; i += 4) {
        c.save();
        c.translate(96 * (i + 1), 96 * (j + 1));
        for (let q = 0; q < 4; q++) {
          c.rotate(tau / 4);
          c.strokeStyle = "#50716a";
          c.lineWidth = 3;
          c.beginPath();
          c.arc(0, 0, 70, 0.083, 1.48);
          c.stroke();
          c.fillStyle = "#357064";
          c.beginPath();
          c.moveTo(13, 10);
          c.bezierCurveTo(59, 7, 46, 28, 55, 50);
          c.bezierCurveTo(29, 45, 12, 61, 13, 10);
          c.fill();
          c.strokeStyle = "#f5dfba";
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(22, 20);
          c.lineTo(46, 43);
          c.stroke();
          c.fillStyle = "#b2784e";
          c.beginPath();
          c.ellipse(70, 70, 7, 12, -0.82, 0, tau);
          c.fill();
        }
        c.fillStyle = "#935738";
        c.beginPath();
        c.arc(0, 0, 10, 0, tau);
        c.fill();
        c.restore();
      }
  });
}

const interior = `
varying vec3 point,normalW,tint;
varying float surface;
uniform vec4 mood;
uniform sampler2D plaster,concrete,oak,contact,encaustic;
vec3 n,v;
float warmth,gloss;
float rnd(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
 q+=dot(q,q.yzx+19.19);
 return fract((q.x+q.y)*q.z);
}
float rect(vec2 p,vec2 r,float fuzz){
 vec2 d=abs(p)-r;
 return 1.-smoothstep(-fuzz,fuzz,max(d.x,d.y));
}
// The projection meets the same mullions as the storefront. The neighbouring
// arcade columns cast much softer shadows than the sash at the glass.
float sky(vec2 w,float softness){
 float door=rect(w-vec2(-2.30,1.22),vec2(.838,1.22),softness);
 float open=rect(w-vec2(0.,1.91),vec2(6.858,1.526),softness);
 float bar=min(abs(w.x+3.195),min(abs(w.x+1.405),abs(w.x-2.30)));
 float crossbar=min(abs(w.y-2.45),abs(w.y-3.47));
 float clear=smoothstep(.039-softness,.073+softness,min(bar,crossbar));
 float arcade=abs(mod(w.x+2.328,4.60)-2.30);
 return clear*max(door,open)*mix(.24,1.,smoothstep(.02,.49,arcade));
}
vec3 lamp(vec3 at,vec3 rgb,float r){
 vec3 l=at-point;
 float d=dot(l,l);
 l*=inversesqrt(d+.001);
 float key=.16+.84*max(.0,dot(l,n));
 float spec=pow(max(.0,dot(n,normalize(l+v))),35.);
 return rgb*(key+.92*gloss*spec)/(1.+d/(r*r));
}
void main(){
 vec3 p=point;
 vec3 face=cameraPosition-p;
 float dist=length(face);
 n=normalize(normalW);
 v=face/dist;
 warmth=clamp(mood.y,0.,1.);
 int k=int(surface+.5);
 vec2 uv=abs(n.y)>.65?p.xz:abs(n.z)>.69?p.xy:p.zy;
 vec3 albedo=tint;
 float grit=texture2D(concrete,uv*.57).r;
 float plasterDetail=texture2D(plaster,uv*.529).g;
 gloss=.05;
 if(k==1){
   albedo*=.426+.783*plasterDetail+.23*grit;
   albedo*=.89+.11*smoothstep(0.,.85,min(abs(p.x-7.),abs(p.x+7.)));
 }else if(k==2 || k==11){
   vec2 q=abs(n.y)>.62?uv.yx:uv;
   if(k==11) q=uv.yx;
   vec3 g=texture2D(oak,q*vec2(1.23,.385)).rgb;
   albedo*=.405+1.29*g;
   gloss=.58;
 }else if(k==3 || k==9){
   albedo*=.89+.223*grit;
   gloss=k==3?1.51:.83;
 }else if(k==4){
   albedo*=.72+.49*plasterDetail;
 }else if(k==6){
   float vein=texture2D(plaster,uv*vec2(.89,.41)+vec2(.053*grit)).r;
   albedo*=.497+.353*vein+.09*grit;
   albedo*=1.-.21*exp(-abs(vein-.527)*138.);
   gloss=.85;
 }else if(k==7){
   vec2 scale=uv*vec2(4.86,9.72);
   scale.x+=.5*mod(floor(scale.y),2.);
   vec2 edge=abs(fract(scale)-.5);
   float s=max(edge.x,edge.y);
   float line=smoothstep(.477,.499,s);
   albedo*=.85+.252*rnd(floor(scale));
   albedo+=vec3(.015,.049,.039)*exp(-abs(.465-s)*83.);
   albedo=mix(albedo,vec3(.109,.134,.11),line);
   gloss=.69-.41*line;
 }else if(k==8){
   vec2 coord=(uv+vec2(.1,0.))/.2;
   albedo=texture2D(encaustic,coord/8.).rgb*(.53+.54*grit);
   float border=abs(abs(p.x)-6.3);
   float end=abs(p.z-5.2);
   float line=min(border,end);
   if(line<.064) albedo*=vec3(.079,.214,.223);
   else if(line<.092) albedo*=vec3(.635,.372,.149);
   gloss=.43;
 }else if(k==10){
   vec2 weave=uv*57.;
   float reed=sin((weave.x+weave.y)*6.)*sin((weave.x-weave.y)*6.);
   albedo*=.76+.27*reed;
 }
 vec3 daylight=mix(vec3(.42,.57,.72),vec3(.936,.814,.645),warmth);
 float windowSide=max(0.,dot(n,normalize(vec3(.17,.76,-.91))));
 vec3 amb=mix(vec3(.186,.215,.239),vec3(.296,.302,.296),warmth);
 vec3 light=amb*(.91+.148*n.y)+daylight*(.24+.61*windowSide)/(1.+p.z*p.z*.143);
 float cx=clamp(floor(p.x/4.6+.5),-1.,1.)*4.6;
 light+=lamp(vec3(cx,2.322,1.57),vec3(1.31,.858,.419),1.32);
 float bx=clamp(floor(p.x/3.24+.5),-2.,2.)*3.24;
 light+=lamp(vec3(bx,2.64,5.94),vec3(1.621,1.13,.653),1.42);
 light+=lamp(vec3(0.,2.51,7.121),vec3(.764,.517,.269),2.23);
 float soft=.024+.024*p.z;
 vec2 frame=vec2(p.x+.48*p.z,p.y+.74*p.z);
 float sun=sky(frame,soft)*max(.0,dot(n,normalize(vec3(.48,.74,-1.))));
 float shadow=1.;
 float localX=p.x-cx;
 if(p.y<.739){
   vec2 back=vec2(localX,p.z)+vec2(.48,-1.)*((.747-p.y)/.74);
   shadow*=.24+.76*smoothstep(.568,.731,length(back-vec2(0.,1.57)));
   shadow*=1.-.44*rect(back-vec2(.0,2.54),vec2(.22,.123),.086);
 }
 light+=sun*shadow*warmth*vec3(1.858,1.254,.624);
 if(p.z>5.7&&p.y>.925){
   float basin=1.-smoothstep(.353,.446,abs(p.z-6.135));
   float nearTop=(1.-smoothstep(.0,.183,abs(p.y-1.055)))*basin;
   float objects=rect(p.xz-vec2(-2.44,6.12),vec2(.645,.349),.166)
     +rect(p.xz-vec2(2.71,6.144),vec2(1.,.339),.17)
     +rect(p.xz-vec2(-3.578,6.14),vec2(.213,.241),.154)
     +rect(p.xz-vec2(-5.198,6.116),vec2(.368,.149),.123)
     +rect(p.xz-vec2(4.297,6.137),vec2(.214,.183),.12)
     +rect(vec2(abs(p.x),p.z)-vec2(6.,6.04),vec2(.18,.141),.149);
   light*=1.-.715*min(1.,objects)*nearTop;
   if(p.z>7.42){
     float shelf=rect(p.xy-vec2(-4.046,2.04),vec2(2.59,.866),.117);
     float slide=fract((p.y-1.31)/.51);
     light+=shelf*vec3(1.24,.711,.32)*pow(slide,4.);
     light*=1.-.429*shelf*(1.-smoothstep(.0,.137,slide));
     if(p.z>7.9)light*=1.-.527*rect(p.xy-vec2(0.,2.356),vec2(1.657,.706),.17);
   }
 }
 float edge=1.-max(.0,dot(n,v));
 vec3 r=reflect(-v,n);
 float f=.041+.46*pow(edge,3.);
 float grid=0.;
 if(r.z<-.045 && p.z>.01){
   vec2 w=p.xy-r.xy*(p.z/r.z);
   grid=sky(w,.071+.023*p.z);
 }
 vec3 skyGloss=daylight*f*grid;
 float glint=pow(max(.0,dot(r,normalize(vec3(.48,.74,-1.)))),27.);
 skyGloss+=vec3(1.527,1.138,.593)*glint*warmth;
 if(k==3 || k==9){
   skyGloss+=vec3(.277,.223,.152)*smoothstep(.81,.991,abs(r.y))*.655;
   skyGloss+=vec3(.112,.135,.137)*edge*edge;
 }
 vec3 color=albedo*light+skyGloss*gloss;
 if(k==5)color=albedo*(1.51+.247*max(.0,dot(n,v)));
 if(p.y<.5){
   float ao=texture2D(contact,(p.xz+vec2(7.,0.))/vec2(14.,8.)).r;
   color*=mix(.146+.854*ao,1.,smoothstep(.0,.5,p.y));
 }
 if(abs(p.x)>6.94){
   float fan=length(p.yz-vec2(2.51,2.398));
   float frameShadow=rect(p.yz-vec2(2.153,4.054),vec2(.82,.601),.112);
   color*=1.-.52*frameShadow-.342*(1.-smoothstep(.116,.449,fan));
   color*=1.-.243*rect(p.yz-vec2(2.31,.991),vec2(.17,.211),.227);
 }
 if(k==6 && p.z<2.28){
   vec2 cardAt=vec2(localX+.459,p.z-1.57);
   float penumbra=1.-smoothstep(.01,.125,length(cardAt));
   float cardShade=rect(cardAt+vec2(.052,-.12),vec2(.037,.143),.064);
   vec2 trayAt=vec2(localX-.053,p.z-1.729);
   float coffee=1.-smoothstep(.28,.479,length(trayAt));
   float arrived=step(.46,mood.w)*(1.-smoothstep(.08,.79,abs(mood.z-1.-cx/4.6)));
   color*=1.-.584*penumbra-.18*warmth*cardShade-.171*arrived*coffee;
 }
 if(k==8){
   color*=.681+.319*smoothstep(.02,.48,p.z);
   float aperture=rect(p.xz-vec2(-3.22,.43),vec2(.14,.14),.159);
   float feet=length(vec2(localX-1.04,p.z-1.57));
   float leg=1.-smoothstep(.098,.437,feet);
   float sitting=step(2.,mood.w)*(1.-smoothstep(.08,.79,abs(mood.z-1.-cx/4.6)));
   color*=1.-.62*aperture-.41*sitting*leg;
 }
 if(k==1 && p.y>3.583){
   float trim=abs(mod(p.x,2.3)-1.15);
   float frameZ=min(abs(p.z-2.92),abs(p.z-5.28));
   color*=.613+.387*smoothstep(.0,.398,min(trim,frameZ));
 }
 float back=min(7.-abs(p.x),8.-p.z);
 float corner=1.-smoothstep(0.,.33,max(.0,min(back,3.65-p.y)));
 color*=1.-.123*corner;
 color=mix(color/(vec3(1.)+.198*color),vec3(.341,.413,.425),1.-exp(-dist*dist*.00071));
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`;

export function roomLight(b: StudioBuild) {
  // StudioBuild owns its material, so only this independent interior receives
  // the morning palette. The photo studio and street keep their own shaders.
  const mat = b.surfaces;
  const tile = floor();
  tile.wrapS = T.RepeatWrapping;
  tile.wrapT = T.RepeatWrapping;
  mat.uniforms.encaustic = { value: tile };
  mat.uniforms.contact = { value: contacts() };
  mat.fragmentShader = interior;
  const ambient = new T.HemisphereLight(0xfff0dc, 0x785d49, 1.28);
  const key = new T.DirectionalLight(0xffe7c8, 1.52);
  key.position.set(2.4, 3.7, -5);
  b.scene.add(ambient, key);
  const blue = new T.Color(0xc2d8e6);
  const gold = new T.Color(0xffdfab);
  return (time: number, warmth: number, seat: number, served: number) => {
    b.mood.set(time, warmth, seat, served);
    key.color.lerpColors(blue, gold, warmth);
    key.intensity = 1.34 + 0.67 * warmth;
  };
}
