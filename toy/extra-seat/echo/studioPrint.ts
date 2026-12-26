import * as T from "three";
import { F, StudioBuild, print, pi, half } from "./studioBuild";
import { studioSink } from "./studioPlan";
import { clamp } from "./plan";

// A strip of paper in the developer. The moving meniscus refracts the edge
// of the negative. Highlights and ink arrive at different concentrations.
function chemistry() {
  return new T.ShaderMaterial({
    uniforms: {
      image: { value: null },
      time: { value: 0 },
      tilt: { value: 0 },
      development: { value: 0 },
      settling: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main(){ vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D image;
      uniform float time, tilt, development, settling;
      float grain(vec2 uv){
        return fract(sin(dot(floor(uv * vec2(675.,844.)),vec2(57.8423,12.444)))*43368.294);
      }
      void main(){
        vec2 q = (vUv-0.5) * vec2(1.0,1.25);
        float ripple=sin(q.x*22.+sin(q.y*34.-time*1.83)+time*5.9)*.016+sin(28.*q.y+time*4.)*.011;
        float lace=.019*sin(q.y*13.+time*4.4)+.028*sin(q.y*23.-time*2.61);
        float meniscus=q.x+tilt*.426+lace+.019*ripple;
        float wet = smoothstep(-.07,.025,meniscus)*(1.-settling);
        float spec=(.21*exp(-abs(meniscus)*142.)+.027*wet+.009)*(1.-settling);
        float edge=max(abs(q.x)-.376,abs(q.y)-.47);
        float rim=max(abs(q.x)-.401,abs(q.y+.011)-.506);
        vec2 uv=q/vec2(.752,.94)+.5;
        uv += (1.-settling)*vec2(ripple*.16,lace*.041)*wet;
        float shade=grain(q)-.5;
        vec3 col=texture2D(image,clamp(uv,.001,.999)).rgb;
        float y=dot(col,vec3(.2126,.7152,.0722));
        float wash=development+.082*ripple+.075*lace+.036*shade+tilt*q.x*.153+q.y*.051;
        float emerge=smoothstep(.084,.96,wash+.28*(1.-y));
        vec3 proof=mix(vec3(.91,.57,.34),vec3(.082,.019,.015),clamp((1.-y)*emerge*1.28,0.,1.));
        vec3 ink=mix(proof,col*vec3(1.,.879,.746),smoothstep(.52,.99,wash));
        vec3 border=mix(vec3(.91,.57,.34),vec3(1.,.86,.72),settling);
        vec3 paper=mix(ink,border,smoothstep(-.002,0.,edge));
        vec3 bath=mix(vec3(.013,.006,.006),vec3(.121,.031,.011),wet+.17);
        bath+=.043*smoothstep(.426,.507,abs(q.x))*vec3(.84,.24,.088);
        vec3 rgb=mix(paper,bath,smoothstep(-.002,0.,rim));
        rgb *= 1.-.21*wet;
        rgb=mix(rgb,rgb*vec3(.65,.18,.19),.55*(1.-settling));
        rgb+=vec3(1.,.56,.31)*spec+shade*.012;
        gl_FragColor=vec4(max(vec3(.0),rgb),1.);
        #include <colorspace_fragment>
      }
    `,
  });
}

function supplies(b: StudioBuild) {
  const { y, z } = studioSink;
  const labels = ["显 影 液", "停 显 液", "定 影 液"];
  for (const [i, title] of labels.entries()) {
    const x = 0.62 + 0.218 * i;
    const tz = z + 0.327 + 0.043 * Math.sin(i * 5);
    const amber = [0x722917, 0x335048, 0x3b1f16][i];
    const matte = [0xb05735, 0x537668, 0x483521][i];
    b.cyl(x, y + 0.161, tz, 0.093, 0.293, amber, F.glass);
    b.cyl(x, y + 0.028, tz, 0.096, 0.052, amber, F.glass);
    b.ball(x, y + 0.314, tz, 0.186, 0.106, 0.187, amber, F.glass);
    b.cyl(x, y + 0.361, tz, 0.042, 0.073, amber, F.glass);
    b.cyl(x, y + 0.394, tz, 0.048, 0.046, 0x151310, F.metal);
    b.cyl(x, y + 0.377, tz, 0.049, 0.009, 0xd49060, F.metal);
    b.cyl(x, y + 0.157, tz, 0.094, 0.139, matte, F.matte);
    const label = print(160, 148, (c, w, h) => {
      c.fillStyle = "#f4cb9d";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#631e19";
      c.textAlign = "center";
      c.font = "bold 62px Georgia";
      c.fillText(`0${i + 1}`, w / 2, 75);
      c.font = "bold 28px SimSun";
      c.fillText(title, w / 2, 118);
      c.strokeStyle = c.fillStyle;
      c.strokeRect(5, 6, w - 10, h - 12);
    });
    b.panel(label, x, y + 0.159, tz - 0.096, 0.13, 0.118, pi, 0xd99778);
  }
  // Agitation tongs resting on a damp folded cotton towel.
  for (let i = 0; i < 4; i++) {
    b.box(0.724, y + 0.012 + i * 0.009, z - 0.19, 0.297, 0.016, 0.579, 0xe9bc89, F.cloth, 0.081);
    b.box(0.735, y + 0.016 + i * 0.009, z - 0.411, 0.301, 0.014, 0.011, 0x68271d, F.cloth, 0.081);
  }
  for (const sign of [-1, 1]) {
    const ax = 0.647 + 0.042 * sign;
    b.rod([ax, y + 0.056, z + 0.038], [0.83, y + 0.061, z - 0.362], 0.011, 0x9c9a8f, F.metal);
    b.rod([ax, y + 0.056, z + 0.038], [ax - 0.022, y + 0.056, z + 0.072], 0.014, 0x291515);
  }
  b.rim(0.83, y + 0.062, z - 0.362, 0.053, 0.053, 0xbca697, F.metal, 0, half);
  // Stacked paper boxes and a scratched metal test strip ruler.
  for (let i = 0; i < 2; i++) {
    b.box(-0.793, y + 0.036 + i * 0.079, z + 0.028, 0.521, 0.069, 0.675, 0x48251e, F.matte);
    b.box(-0.793, y + 0.051 + i * 0.079, z + 0.028, 0.535, 0.054, 0.683, 0xdba369, F.matte);
  }
  const lid = print(448, 566, (c, w, h) => {
    c.fillStyle = "#e7c586";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#8b2017";
    c.fillRect(0, 33, w, 150);
    c.fillRect(0, 436, w, 130);
    c.textAlign = "center";
    c.font = "bold 78px SimSun";
    c.fillStyle = "#ffffe1";
    c.fillText("银  鹭", 224, 132);
    c.font = "bold 42px SimSun";
    c.fillText("人 像 相 纸", 224, 503);
    c.fillStyle = "#52382e";
    c.font = "bold 93px Georgia";
    c.fillText("4 × 5", 224, 311);
    c.font = "31px SimSun";
    c.fillText("细面    /    20张", 224, 389);
    c.lineWidth = 3;
    c.strokeStyle = "#e1b675";
    c.strokeRect(12, 10, w - 24, h - 20);
  });
  b.panel(lid, -0.793, y + 0.16, z + 0.028, 0.526, 0.675, pi, 0xd07857, -half);
  b.box(-0.817, y + 0.01, z - 0.422, 0.61, 0.014, 0.048, 0x94968e, F.metal, 0.044);
  for (let i = 0; i < 47; i++) {
    const dx = (i - 23) * 0.012;
    b.box(
      -0.817 + dx,
      y + 0.018,
      z - 0.419 - dx * 0.044,
      0.0018,
      0.0015,
      i % 5 === 0 ? 0.036 : 0.019,
      0x31221d,
    );
  }
}

export function studioPrint(b: StudioBuild) {
  supplies(b);
  const group = new T.Group();
  const { y, z } = studioSink;
  group.position.set(0, y + 0.056, z);
  b.scene.add(group);
  const enamel = new T.MeshStandardMaterial({ color: 0xb87b64, roughness: 0.21 });
  const liner = new T.MeshStandardMaterial({ color: 0x30211d, roughness: 0.32 });
  const tray = (
    x: number,
    dy: number,
    dz: number,
    w: number,
    h: number,
    d: number,
    material: T.Material,
  ) => {
    const slab = new T.Mesh(new T.BoxGeometry(w, h, d), material);
    slab.position.set(x, dy, dz);
    group.add(slab);
  };
  tray(0, -0.019, 0, 0.833, 0.044, 1.028, liner);
  for (const side of [-1, 1]) {
    tray(0.398 * side, 0.01, 0, 0.027, 0.077, 1.019, enamel);
    tray(0, 0.01, 0.493 * side, 0.806, 0.077, 0.026, enamel);
    tray(0.407 * side, 0.047, 0, 0.033, 0.012, 1.052, liner);
    tray(0, 0.047, 0.506 * side, 0.83, 0.012, 0.039, liner);
  }
  const fluid = chemistry();
  const sheet = new T.Mesh(new T.PlaneGeometry(0.776, 0.972), fluid);
  sheet.position.y = 0.026;
  sheet.rotation.set(-half, pi, 0, "YXZ");
  group.add(sheet);
  return (texture: T.Texture | null, time: number, tilt: number, development: number, settling: number) => {
    const float = 1 - settling;
    group.rotation.z = -tilt * 0.089 * float;
    group.position.y = y + 0.056 + Math.abs(tilt) * 0.043 * float;
    group.rotation.x = 0.008 * Math.sin(time * 2.712) * float;
    sheet.visible = !!texture;
    if (!texture) return;
    fluid.uniforms.image.value = texture;
    fluid.uniforms.time.value = time;
    fluid.uniforms.tilt.value = tilt;
    fluid.uniforms.development.value = clamp(development);
    fluid.uniforms.settling.value = settling;
  };
}
