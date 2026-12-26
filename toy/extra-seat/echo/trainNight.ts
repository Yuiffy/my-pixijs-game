import * as T from "three";
import { paint, pi } from "./art";
import { clamp } from "./plan";
import { carriageReply, glassTaps, ghostGlass } from "./trainReply";
import { crossing } from "./trainStory";
import type { Play } from "./play";

// One bank of windows and the dining room behind them travel at slightly
// different speeds. In the aisle you get a glimpse, facing the glass you
// can see that the place between the other guests has been left empty.
function supperWindow() {
  return paint(896, 320, (c, w, h) => {
    const ellipse = (x: number, y: number, a: number, b: number, shade: string) => {
      c.fillStyle = shade;
      c.beginPath();
      c.ellipse(x, y, a, b, 0, 0, pi * 2);
      c.fill();
    };
    const warmth = c.createRadialGradient(448, 136, 14, 448, 146, 452);
    warmth.addColorStop(0, "#ffbe62");
    warmth.addColorStop(0.58, "#ca5731");
    warmth.addColorStop(1, "#281925");
    c.fillStyle = warmth;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 15) {
      c.fillStyle = i % 30 ? "#5e180d12" : "#43181025";
      c.fillRect(i, 0, i % 30 ? 7 : 3, h);
    }
    for (const x of [116, 779]) {
      c.fillStyle = "#121721bf";
      c.fillRect(x - 66, 21, 132, 182);
      c.fillStyle = "#364958";
      c.fillRect(x - 61, 26, 122, 170);
      c.fillStyle = "#11202c";
      for (let i = 0; i < 4; i++) {
        c.fillRect(x - 60 + i * 32, 65 + 30 * Math.sin(i * 4.6), 26, 143);
        c.fillStyle = "#ffc84b";
        for (let j = 0; j < 9; j++) if ((j * 7 + i * 5) % 4 === 0) {
            c.fillRect(x - 57 + i * 32, 76 + j * 13, 13, 4);
          }
        c.fillStyle = "#11202c";
      }
      c.fillRect(x - 3, 22, 6, 170);
      c.fillRect(x - 63, 94, 126, 6);
    }
    for (const x of [278, 617]) {
      c.fillStyle = "#492630";
      c.fillRect(x - 1, 0, 2, 44);
      c.fillRect(x - 3, 76, 6, 49);
      ellipse(x, 64, 50, 42, "#9d2020");
      ellipse(x, 64, 39, 41, "#db2712");
      ellipse(x, 64, 22, 39, "#fc4a12");
      c.fillStyle = "#ffbc4d";
      c.fillRect(x - 21, 22, 42, 7);
      c.fillRect(x - 21, 99, 42, 7);
    }
    c.save();
    c.textAlign = "center";
    c.shadowColor = "#ffcf72";
    c.shadowBlur = 34;
    c.fillStyle = "#b91711";
    c.font = "bold 103px SimSun,serif";
    c.fillText("囍", 449, 143);
    c.restore();
    c.fillStyle = "#361724";
    c.fillRect(385, 177, 126, 70);
    c.fillStyle = "#86512c";
    c.fillRect(391, 184, 114, 57);
    for (let x = 399; x < 503; x += 17) c.fillRect(x, 184, 5, 57);
    for (const side of [-1, 1]) {
      c.save();
      c.translate(side < 0 ? 0 : w, 0);
      c.scale(-side, 1);
      const dark = "#251423";
      // Guests across the table have their cups raised toward the empty chair.
      ellipse(185, 240, 71, 79, dark);
      ellipse(187, 144, 37, 43, dark);
      ellipse(194, 143, 31, 40, "#532422");
      ellipse(179, 134, 31, 38, dark);
      ellipse(216, 145, 10, 6, "#54211f");
      c.lineCap = "round";
      c.strokeStyle = dark;
      c.lineWidth = 24;
      c.beginPath();
      c.moveTo(216, 207);
      c.lineTo(251, 229);
      c.lineTo(293, 177);
      c.stroke();
      c.fillStyle = "#ffe8a3";
      c.fillRect(286, 153, 26, 7);
      c.fillRect(296, 158, 4, 20);
      c.restore();
    }
    ellipse(448, 283, 366, 63, "#bc4a22");
    ellipse(448, 271, 350, 49, "#f19f48");
    for (let i = 0; i < 9; i++) {
      const x = 190 + 64 * i;
      const y = 266 + 24 * Math.sin(4.6 * i);
      ellipse(x, y + 5, 42, 8, "#963017");
      ellipse(x, y, 40, 7, "#ffefbe");
      ellipse(x, y - 3, 28, 9, i % 2 ? "#682b17" : "#434017");
    }
    for (const x of [72, 816]) {
      ellipse(x, 309, 125, 116, "#130f1b");
      ellipse(x, 157, 63, 80, "#130f1b");
    }
  });
}

const view = `
  varying vec3 point;
  varying vec2 panel;
  uniform vec4 passage;
  uniform sampler2D supper;
  uniform sampler2D friendGlass;
  uniform vec4 knocks;
  uniform vec2 visitor;
  varying vec4 reflected;
  float echo(vec2 offset,float t){
    if (t<0. || t>.65)return 0.;
    float ring=length(offset)-t*.39;
    return exp(-110.*abs(ring))*(1.-smoothstep(.12,.65,t));
  }
  float hash(vec2 p){return fract(32.738*sin(dot(p,vec2(13.527,81.541))));}
  float roundedBox(vec2 p,vec2 h,float r){
    vec2 q=abs(p)-h+r;
    return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
  }
  float oval(vec2 p,vec2 scale){
    vec2 v=p/scale;
    return 1.-smoothstep(.78,1.26,dot(v,v));
  }
  float figure(vec2 p){
    float head=oval(p+vec2(0.,.012),vec2(.057-.009*smoothstep(.014,.064,-p.y),.084));
    float ears=oval(vec2(abs(p.x)-.052,p.y+.026),vec2(.011,.017));
    float neckLine=.124+.12*abs(p.x)+3.*p.x*p.x;
    float body=(1.-smoothstep(.115,.147,abs(p.x)))*(1.-smoothstep(-.008,.008,p.y+neckLine));
    float neck=oval(p+vec2(.0,.081),vec2(.037,.08));
    return max(neck,max(max(head,ears),body));
  }
  void main(){
    vec3 eye=cameraPosition-point;
    float dist=length(eye);
    vec3 v=eye/dist;
    float side=sign(point.z-75.);
    vec2 inner=vec2((fract(panel.x)-.5)*2.25,(panel.y-.5)*.896);
    float edge=roundedBox(inner,vec2(1.009,.416),.098);
    vec2 slope=v.xy/(.245+abs(v.z));
    float y=panel.y-.233*slope.y;
    float x=point.x-1.15*slope.x;
    float streak=hash(floor(vec2(point.x*243.,panel.y*5.)));
    float spots=hash(floor(vec2(point.x*421.,panel.y*351.)));
    float rail=exp(-75.*abs(y-.258))+.56*exp(-127.*abs(y-.742));
    float overhead=exp(-32.*abs(y-.855))*smoothstep(.08,.53,cos(2.11*x));
    float post=1.-smoothstep(.016,.11,abs(fract(x*.377)-.5));
    float lights=pow(max(0.,cos(x*.861+passage.w)),28.);
    float farline=smoothstep(.43,.85,cos(x*1.6+.03*passage.w));
    vec3 dark=vec3(.004,.008,.013)+vec3(.007,.015,.018)*y;
    dark+=vec3(.012,.021,.023)*(rail+.27*post+overhead+farline*.278);
    dark+=vec3(.15,.203,.213)*lights*exp(-40.*abs(y-.66));

    // Passing carriage. Parallax is shared across mullions.
    float clock=passage.x;
    float u=x*.269+clock*1.405;
    float inside=1.-smoothstep(-.028,.031,roundedBox(vec2(fract(u)-.5,y-.512),vec2(.411,.37),.065));
    float moving=point.x-1.44*slope.x;
    float bay=fract(moving*.268+clock*1.405);
    vec2 passenger=vec2(fract(3.*bay)-.5,y-.55);
    float head=oval(passenger,vec2(.104,.115));
    float coat=oval(passenger+vec2(0.,.26),vec2(.199,.233));
    vec3 coach=vec3(.162,.38,.446)*(.541+.4*y);
    coach*=1.-max(head,coat)*.91;
    coach+=vec3(.4,.54,.56)*exp(-75.*abs(y-.794));
    float table=passage.z*(1.-.518*mod(floor(u),2.));
    vec2 uv=vec2(.5+(bay-.5)*-side*1.173,(panel.y-.5-.38*slope.y)*1.314+.51);
    vec3 dinner=texture2D(supper,clamp(uv,.0,1.)).rgb*1.64;
    coach=mix(coach,dinner,table);
    vec3 car=mix(vec3(.013,.022,.031),coach,inside);
    car+=vec3(.052,.093,.124)*exp(-78.*abs(y-.952));
    dark=mix(dark,car,passage.y);

    // Horizontal bars and overhead straps reflected in the glass. These
    // features stay put when the other train slides past.
    vec2 ref=point.xy-1.033*slope;
    float strap=exp(-92.*abs(length(vec2(fract(ref.x-.35)-.5,ref.y+5.21))-.093));
    float rod=exp(-93.*abs(fract(point.x*.334-.308*slope.x+.501)-.5));
    float trim=exp(-43.*abs(y-.862));
    float glints=rod+.46*strap+.414*trim;
    dark+=vec3(.109,.183,.195)*glints*(1.-passage.y*.431);
    // The companion's missing place becomes visible only if the player
    // turns to the window. The reflection tracks the player's own height.
    vec2 silhouette=point.xy-cameraPosition.xy;
    float me=figure(silhouette);
    dark=mix(dark,vec3(.006,.011,.017),me*.72);
    if(visitor.x>0. && side==visitor.y){
      vec2 screenPoint=.5+.5*reflected.xy/reflected.w;
      vec4 uninvited=texture2D(friendGlass,screenPoint);
      float weight=visitor.x*uninvited.a*(.74-.61*passage.y);
      vec3 dye=uninvited.rgb*vec3(.807,.338,.297)+vec3(.031,.012,.016);
      dark=mix(dark,dye,weight);
    }
    dark+=vec3(.091,.128,.143)*(spots*.048+streak*.024+pow(1.-abs(v.z),3.)*.211);
    if(knocks.x>0. && side<0.){
      vec2 uv=.5+.5*reflected.xy/reflected.w;
      vec4 lin=texture2D(friendGlass,uv);
      float opacity=knocks.x*lin.a*(.86-.16*abs(v.x));
      dark=mix(dark,lin.rgb*vec3(.93,1.,1.12)+vec3(.053,.076,.071),opacity);
      vec2 q=point.xy-knocks.zw;
      float rings=echo(q,knocks.y)+echo(q-vec2(-.154,.011),knocks.y-.31);
      dark+=vec3(.29,.44,.455)*knocks.x*rings;
    }
    vec3 rubber=mix(vec3(.013,.019,.019),vec3(.057,.079,.077),smoothstep(.003,.026,edge));
    vec3 color=mix(dark,rubber,smoothstep(-.001,.001,edge));
    color+=vec3(.052,.074,.073)*exp(-377.*abs(edge+.009));
    color=mix(color,vec3(.00699,.0168,.0222),1.-exp(-dist*dist*.00191));
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function trainNight() {
  const passage = new T.Vector4();
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      passage: { value: passage },
      supper: { value: supperWindow() },
      friendGlass: carriageReply,
      knocks: glassTaps,
      visitor: ghostGlass,
    },
    vertexShader: `
      varying vec4 reflected;
      varying vec3 point;
      varying vec2 panel;
      void main(){
        point=(modelMatrix*vec4(position,1.)).xyz;
        panel=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
        reflected=gl_Position;
      }
    `,
    fragmentShader: view,
  });
  const update = (p: Play) => {
    const t = p.train;
    const { chapter, elapsed, fold } = p.lineRide;
    const near = p.lightsOut ? clamp(Math.min(t, crossing - t) * 4) : 0;
    const haunted = chapter === 0 ? 0 : (1 - fold) * (chapter === 1 ? clamp(elapsed * 2.45) : 1);
    passage.set(t, near, haunted, p.clock * 1.82);
  };
  return { material, update };
}
