import * as T from "three";
import { paint, pi, plane } from "./art";
import type { LaneBatch } from "./laneBatch";
import type { Play } from "./play";

// Opaque screen doors in front of the carriage shell. Two depth layers
// give the opposite seat and hanging grips different parallax. The only
// physically open bays remain the carriage doors at x=+14 and x=-14.
function carriageStrip() {
  const map = paint(1024, 324, (c, w, h) => {
    c.fillStyle = "#48666a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#283a41";
    c.fillRect(0, 0, w, 51);
    c.fillStyle = "#779197";
    c.fillRect(0, 14, w, 24);
    c.fillStyle = "#b9e1cd";
    c.fillRect(0, 43, w, 8);
    c.fillStyle = "#172934";
    c.fillRect(0, 95, w, 141);
    for (let i = 0; i < 4; i++) {
      const x = i * 256;
      c.beginPath();
      c.roundRect(x + 13, 99, 230, 123, 16);
      c.fillStyle = "#0a1e29";
      c.fill();
      c.fillStyle = "#23373d";
      c.fillRect(x + 18, 123, 220, 33);
      c.fillStyle = "#829b95";
      c.fillRect(x + 38, 59, 191, 26);
      c.fillStyle = "#243e4b";
      c.fillRect(x + 57, 68, 97, 5);
      c.fillStyle = "#95501f";
      c.fillRect(x + 168, 68, 41, 5);
      c.fillStyle = "#7b9694";
      c.fillRect(x + 74, 24, 51, 3);
    }
    c.fillStyle = "#306873";
    c.fillRect(0, 229, w, h - 229);
    for (let i = 0; i < 8; i++) {
      c.beginPath();
      c.roundRect(i * 128 + 2, 232, 124, 91, 17);
      c.fillStyle = "#4e8186";
      c.fill();
      c.fillStyle = "#85a9a1";
      c.fillRect(i * 128 + 8, 237, 109, 4);
    }
    for (let i = 0; i < 8; i++) {
      const x = i * 128 + 64;
      c.fillStyle = "#bac6b6";
      c.fillRect(x - 3, 0, 6, 86);
      c.beginPath();
      c.arc(x, 91, 13, 0, pi * 2);
      c.strokeStyle = "#db932d";
      c.lineWidth = 5;
      c.stroke();
      if (i === 1 || i === 5) {
        c.fillStyle = "#aeb9a8";
        c.fillRect(x - 4, 8, 8, h);
        c.fillStyle = "#56676a";
        c.fillRect(x - 2, 8, 3, h);
      }
    }
  });
  map.wrapS = T.RepeatWrapping;
  return map;
}

export function platformGlass() {
  const flow = new T.Vector2();
  const material = new T.ShaderMaterial({
    uniforms: { flow: { value: flow }, inside: { value: carriageStrip() } },
    vertexShader: `
      varying vec3 wp;
      varying vec2 st;
      void main(){
        wp=(modelMatrix*vec4(position,1.)).xyz;st=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }
    `,
    fragmentShader: `
      varying vec3 wp;
      varying vec2 st;
      uniform sampler2D inside;
      uniform vec2 flow;
      float tile(vec2 p){return fract(sin(dot(p,vec2(74.723,61.385)))*16231.47);}
      float block(vec2 p,vec2 h,float r){
        vec2 v=abs(p)-h+r;
        float d=length(max(v,0.))+min(max(v.x,v.y),0.)-r;
        return 1.-smoothstep(-.004,.009,d);
      }
      void main(){
        vec3 eye=cameraPosition-wp;
        float distanceToEye=length(eye);
        eye/=max(.001,distanceToEye);
        vec2 ray=eye.xy/max(.246,abs(eye.z));
        vec2 back=vec2(wp.x,st.y)-ray*vec2(1.53,.686);
        vec2 closePanel=vec2(wp.x,st.y)-ray*vec2(.41,.181);
        vec2 seat=vec2(fract(back.x/9.+.5)-.5,back.y-.293);
        float body=block(seat-vec2(0.,-.028),vec2(.037,.215),.029);
        float head=block(seat-vec2(0.,.233),vec2(.016,.062),.015);
        vec3 c=texture2D(inside,vec2(back.x*.153,back.y)).rgb*.612;
        c*=mix(.9,.14,max(body,head));
        c+=vec3(1.,.041,.011)*.29*head*step(.93,cos(seat.x*710.))*exp(-235.*abs(seat.y-.238));
        c*=.24+.76*smoothstep(-.033,.122,back.y)*(1.-smoothstep(.96,1.22,back.y));
        float post=1.-smoothstep(.012,.022,abs(fract(closePanel.x*.526)-.5));
        c=mix(c,vec3(.083,.11,.12),post*.66);
        float streak=block(vec2(fract((closePanel.x+flow.x*4.52)*.23)-.5,closePanel.y-.657),vec2(.252,.067),.031);
        c=mix(c,c*.213+vec3(.046,.105,.113)*streak,flow.y);
        vec2 mirror=vec2(wp.x,st.y)+ray*vec2(-1.25,-.57);
        vec2 local=vec2(fract(mirror.x*.254)-.5,mirror.y);
        float light=block(local-vec2(0.,.847),vec2(.197,.028),.021);
        float seam=1.-smoothstep(.012,.086,abs(local.x-.369));
        float wall=1.-smoothstep(.027,.1,abs(local.y-.33));
        float rim=pow(1.-abs(eye.z),2.);
        float dust=tile(floor(vec2(wp.x*393.,st.y*533.)));
        c+=vec3(.092,.163,.164)*(light+seam*.346+wall*.274+rim*.42+dust*.078);
        c=mix(c,vec3(.006,.016,.021),1.-exp(-.00194*distanceToEye*distanceToEye));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `,
  });
  function bay(b: LaneBatch, x: number, z: number, w: number, a: number) {
    plane(material, x, 1.506, z, w, 1.429, a, 0, 0, b.root);
  }
  function update(p: Play) {
    const edge = Math.min(1, 4 * p.train, 4 * (3.14 - p.train));
    flow.set(p.clock, p.lightsOut ? Math.max(0, edge) : 0);
  }
  return { bay, update };
}
export type ScreenGlass = ReturnType<typeof platformGlass>;
