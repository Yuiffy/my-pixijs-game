import { portraitLight, skirtMotion } from "./linLight";
import { brocade } from "./castSilk";
import * as T from "three";
import type { Person, Rig } from "./castBody";

let ink: T.CanvasTexture | undefined;
function tags() {
  if (ink) return ink;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#cfcab7";
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = "#343434";
  ctx.fillRect(0, 0, 512, 45);
  ctx.fillStyle = "#dad2af";
  ctx.font = "bold 24px Microsoft YaHei";
  ctx.fillText("云 岸 里   /   物 业 服 务", 28, 33);
  ctx.fillStyle = "#221f1c";
  ctx.font = "bold 83px SimSun";
  ctx.fillText("周 宁", 153, 152);
  ctx.fillStyle = "#73614c";
  ctx.fillRect(19, 60, 113, 154);
  ctx.fillStyle = "#28242a";
  ctx.beginPath();
  ctx.ellipse(76, 122, 32, 43, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(76, 203, 55, 36, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#742623";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(21, 118);
  ctx.lineTo(119, 107);
  ctx.stroke();
  ctx.fillStyle = "#4f4334";
  ctx.font = "24px monospace";
  ctx.fillText("ID / 0 2 0 3", 166, 203);
  for (let i = 0; i < 32; i++) ctx.fillRect(373 + i * 3.2, 173, 1.25 + Math.sin(i) * 0.66, 33);
  ctx.fillStyle = "#882720";
  ctx.font = "bold 109px SimSun";
  for (let i = 0; i < 4; i++) {
    const x = i * 128;
    ctx.strokeStyle = "#8a3728";
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 6, 266, 116, 238);
    ctx.fillText("囍", x + 10, 371);
    ctx.font = "bold 48px SimSun";
    ctx.fillText(["良缘", "同心", "百年", "合卺"][i], x + 16, 439);
    ctx.font = "bold 109px SimSun";
    ctx.fillRect(x + 18, 466, 93, 4);
  }
  ink = new T.CanvasTexture(canvas);
  ink.colorSpace = T.SRGBColorSpace;
  return ink;
}

// The main walk uses baked lighting. Character shading uses the same cool
// ambient and warm practicals without requiring a dynamic light per character.
const vertexShader = `
uniform mat4 rig[RIG_COUNT];
uniform vec4 drape;
uniform float annoyed;
uniform vec4 act;
uniform vec4 expression;
attribute vec3 baseTint;
attribute vec3 joints;
attribute vec2 surface;
varying vec3 pigment, viewN, bindP, eyeP;
varying vec2 textUV;
varying float family;
void main() {
  pigment=baseTint;
  bindP=position;
  family=surface.x;
  textUV=uv;
  mat4 skin=rig[int(joints.x)]*(1.-joints.z)+rig[int(joints.y)]*joints.z;
  vec3 rest = position;
  vec3 norm = normal;
  #ifdef PORTRAIT
    ${skirtMotion}
    // Preserve a fine arc of lashes and move the iris behind the lids.
    if(surface.x==19.) {
      // The eyebrows have zero lash offset. Pull just their inner ends
      // together while Lin is waiting for an answer.
      if(uv.y==0. && annoyed>0.) {
        float inside = 1.-smoothstep(.04,.85,uv.x);
        rest.y += (.003-.009*inside)*annoyed;
        rest.x -= sign(rest.x)*.0035*inside*annoyed;
        rest.z += .0014*annoyed;
      }
      rest.y += uv.y*(1.-expression.z)/max(.015,expression.z);
    }
    if(surface.x==18.) rest.z -= .006*(1.-smoothstep(.04,.23,expression.z));
    if(surface.x>20.5 && surface.x<21.5) rest.y += expression.w*.0035*uv.x*uv.x;
  #endif
  vec3 p=(skin*vec4(rest,1.)).xyz;
  float wind=surface.y;
  if(wind>0.0001){
    // A changing attack weight must not multiply elapsed time. Otherwise
    // a single dip of the head can skip whole cycles late in the story.
    float phase=act.x*3.48+act.y*.63+position.y*4.46+position.x*6.96;
    p.x += wind*(.56*sin(phase)+.217*sin(phase*1.516));
    p.z += wind*(.29*cos(phase)-1.14*act.y*(1.-.95*smoothstep(.015,.14,position.z)));
    p.y += wind*.25*cos(phase*.83);
  }
  #ifndef PORTRAIT
    // Only the woman touching the glass supplies a local plane here.
    // Loose threads settle just behind the palm as she draws it back.
    if(drape.z>0.)p.xz-=drape.xy*max(0.,dot(drape.xy,p.xz)-drape.z+.015*step(.0001,wind));
  #endif
  vec4 pos=modelViewMatrix*vec4(p,1.);
  eyeP=-pos.xyz;
  viewN=normalMatrix*mat3(skin)*norm;
  gl_Position=projectionMatrix*pos;
}
`;
const fragmentShader = `
uniform sampler2D labels;
uniform sampler2D stitch;
uniform float phantom;
uniform vec4 act;
uniform vec4 expression;
uniform vec3 lamp;
varying vec3 pigment, viewN, bindP, eyeP;
varying vec2 textUV;
varying float family;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+33.33);return fract((p.x+p.y)*p.z);}
float stain(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  float a=mix(h3(vec3(i,1.)),h3(vec3(i+vec2(1.,0.),1.)),f.x);
  float b=mix(h3(vec3(i+vec2(0.,1.),1.)),h3(vec3(i+vec2(1.),1.)),f.x);
  return mix(a,b,f.y);
}
void main(){
  vec3 n=normalize(viewN);
  vec3 V=normalize(eyeP);
  if(dot(n,V)<0.)n=-n;
  vec3 c=pigment;
  float d=length(eyeP);
  float key=max(0.,dot(n,normalize(vec3(.35,.78,.52))));
  float fill=clamp(dot(n,normalize(vec3(-.72,.25,.61))),0.,1.);
  float fresnel=pow(1.-max(0.,dot(V,n)),3.);
  float spec=pow(max(0.,dot(n,normalize(V+vec3(.4,.72,.41)))),33.);
  // Fade fine fabric, hair and skin detail at the subpixel limit. This
  // keeps stitching from crawling across distant figures during a pan.
  vec3 span=fwidth(bindP);
  float micro=1.-smoothstep(.00131,.0047,max(max(span.x,span.y),span.z));
  float grain=.5+micro*(h3(floor(bindP*592.))-.5);
  float weave=.5+micro*(.25*sin(bindP.x*967.+bindP.z*441.)+.25*cos(bindP.y*1118.));
  float shine=.012;
  int category=int(family+.5);
  float direct=.24+.72*key+.125*fill;
  vec3 rim=vec3(.028,.043,.053);
  float emit=0.;
  if(category==1){
    direct=.405+.57*key+.14*fill;
    c*=vec3(1.,.94+.06*key,.91+.09*key)*(1.+(grain-.5)*.075);
    shine=.022;
    if(phantom<.5 && d<2.8){
      vec2 pores=bindP.xy+bindP.zz*vec2(.718,.51);
      float bloom=(stain(82.*pores)-.5)*(1.-smoothstep(.7,2.8,d));
      c*=1.+bloom*vec3(.043,.085,.093);
      shine*=.86+.24*grain;
    }
    rim=vec3(.15,.063,.035);
    if(phantom>.5){
      vec2 layer=bindP.xy+vec2(bindP.z*.418,bindP.z*.693);
      float ash=stain(161.*layer)*.36+stain(63.*layer)*.64;
      float dye=stain(layer*vec2(87.,16.));
      float decay=smoothstep(.46,.883,.48*ash+.52*dye);
      c*=1.-decay*vec3(.41,.54,.55);
      c*=.832+.273*ash+.118*(grain-.5);
      direct=.231+.768*key+.18*fill;
      rim=vec3(.087,.127,.175);
      shine=.014;
    }
  }else if(category==2 || category==16){
    float fiber=category==16
      ? textUV.x*52.+.42*sin(textUV.y*5.6+textUV.x*5.)
      : bindP.x*1047.+bindP.z*694.+sin(bindP.y*19.)*4.2;
    float strand=.595+micro*(.24*sin(fiber)+.165*sin(fiber*2.279+sin(bindP.y*9.8)));
    c*=.592+.706*strand;
    float gloss=.28+.72*strand;
    shine=.037*gloss;
    float ribbon=pow(max(0.,1.-abs(n.y-.30)*.69),11.);
    c+=vec3(.016,.014,.013)*gloss*ribbon;
    rim*=1.17;
  }else if(category==3){
    direct=.24+.93*key;
    shine=.78;
    rim=vec3(.28,.22,.18);
    c+=vec3(.075,.057,.031)*smoothstep(.4,.73,fill);
  }else if(category==4){
    shine=.045;
    direct=.67+key*.48;
  }else if(category==5){
    emit=1.6;
  }else if(category==6){
    emit=1.35+act.z*.45+act.y*.25+act.w*.22*(.56+.44*sin(act.x*17.3));
  }else if(category==7){
    shine=.084;
  }else if(category==8 || category==14){
    vec2 q=bindP.xy+vec2(bindP.z*.49,bindP.z*.254);
    q+=.005*sin(q.yx*22.);
    vec2 silk=texture2D(stitch,q*(category==8?2.36:3.84)).rg;
    float thread=.37*silk.r+.403*silk.g;
    float satin=.83+.145*weave+.041*grain;
    vec3 gold=category==8?vec3(.463,.205,.049):vec3(.53,.318,.174);
    c=mix(c*satin,gold,thread*(category==8?.644:.411));
    if(category==8){
      float damp=stain(q*vec2(57.,9.));
      c*=.528+.459*damp;
      c*=vec3(1.,.876+.124*damp,.959);
      rim=vec3(.146,.038,.027);
    }
    shine=.016+silk.g*.167;
  }else if(category==9){
    c*=.8+.25*grain;
  }else if(category==10){
    c*=texture2D(labels,vec2(textUV.x,.51+textUV.y*.485)).rgb;
    shine=.055;
  }else if(category==11){
    c*=texture2D(labels,vec2(.001+textUV.x*.247,textUV.y*.49)).rgb;
    shine=.024;
  }else if(category==12){
    float knit=sin(bindP.y*370.+2.*sin(bindP.x*180.+bindP.z*120.));
    c*=.92+(.044+.06*micro)*knit;
    shine=.016;
  }else if(category==15){
    c*=act.z;
    emit=1.34+act.z*2.1;
    shine=.012;
  }else if(category==13){
    c*=1.+.4*micro*smoothstep(.86,.99,sin(431.*bindP.x+177.*bindP.z));
  }else{
    c*=.91+.17*weave;
  }
  ${portraitLight}
  vec3 lightColor = lamp;
  #ifdef PORTRAIT
    if (category >= 17 && category <= 21) {
      lightColor = mix(lamp,vec3(.94,.98,1.0),.32);
    }
  #endif
  vec3 lit=lightColor*(c*direct+vec3(1.,.94,.87)*shine*spec+rim*fresnel*(.44+.56*key));
  lit+=vec3(.3,.014,.006)*act.z*(.049+fresnel*.65)*(.43+fill);
  lit+=c*emit;
  float fog=clamp(1.-exp(-d*d*.00158),0.,.96);
  gl_FragColor=vec4(mix(lit,vec3(.00699,.0168,.0222),fog),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
const shadowGeometry = new T.PlaneGeometry(1, 1);
const shadowMat = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -2,
  polygonOffsetUnits: -2,
  vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 v;void main(){vec2 q=v*2.-1.;float r=dot(q,q); gl_FragColor=vec4(.0015,.0008,.003,.58*pow(max(0.,1.-r),3.));}`,
});
export function dressRig(r: Rig, p: Person, geo: T.BufferGeometry) {
  const act = new T.Vector4();
  const drape = new T.Vector4();
  const expression = new T.Vector4(0, 0, 1, 0);
  const lamp = new T.Vector3(1, 1, 1);
  const skin = new T.ShaderMaterial({
    defines: { RIG_COUNT: r.palette.length, ...(p.kind === "date" ? { PORTRAIT: 1 } : {}) },
    vertexShader,
    fragmentShader,
    side: T.DoubleSide,
    uniforms: {
      act: { value: act },
      expression: { value: expression },
      annoyed: { value: 0 },
      drape: { value: drape },
      lamp: { value: lamp },
      rig: { value: r.palette },
      labels: { value: tags() },
      stitch: { value: brocade() },
      phantom: { value: Number(p.dead) },
    },
  });
  const mesh = new T.Mesh(geo, skin);
  const shadow = new T.Mesh(shadowGeometry, shadowMat);
  shadow.position.y = 0.014;
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(p.dead ? 1.8 : 1.34, p.dead ? 1.38 : 0.94, 1);
  r.root.add(mesh, shadow);
  return { act, lamp, expression, drape, shadow, mesh };
}
