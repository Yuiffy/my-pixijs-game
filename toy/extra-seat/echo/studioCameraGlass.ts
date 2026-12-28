import * as T from "three";
import { ownResources } from "./firstFrame";
import { print, tau } from "./studioBuild";

function paper(red: boolean) {
  return print(1536, 1024, (c, w, h) => {
    const cx = w / 2;
    const cy = h * 0.576;
    const light = c.createRadialGradient(cx - 27, cy, 6, cx, cy, w * 0.52);
    light.addColorStop(0, red ? "#bb271f" : "#a2c7c9");
    light.addColorStop(0.39, red ? "#811d23" : "#77a0a4");
    light.addColorStop(0.82, red ? "#471524" : "#4a616c");
    light.addColorStop(1, red ? "#210d16" : "#263743");
    c.fillStyle = light;
    c.fillRect(0, 0, w, h);
    if (red) {
      c.textAlign = "center";
      c.textBaseline = "middle";
      for (let row = -6; row <= 5; row++) {
        for (let col = -8; col <= 8; col++) {
          c.save();
          c.translate(cx + col * 113 + (row % 2 === 0 ? 0 : 56.5), cy - 145 + row * 107);
          c.font = "bold 61px SimSun, serif";
          c.fillStyle = row === 0 && !col ? "#ffdc83" : "#ffcb7182";
          c.fillText("囍", 0, 1);
          c.strokeStyle = "#edbc6288";
          c.lineWidth = 1.9;
          c.beginPath();
          c.arc(0, 0, 42.7, 0, tau);
          c.stroke();
          c.beginPath();
          c.arc(0, 0, 46.9, 0, tau);
          c.stroke();
          for (let j = 0; j < 4; j++) {
            c.rotate(Math.PI / 2);
            c.beginPath();
            c.ellipse(0, -52, 6, 2.1, 0, 0, tau);
            c.fill();
          }
          c.restore();
        }
      }
    }
    for (let i = 0; i < w; i++) {
      const fold = Math.sin(i * 0.055 + 3.5 * Math.sin(i * 0.031)) + 0.65 * Math.sin(i * 0.047);
      c.globalAlpha = Math.min(
        1,
        (0.11 + 0.06 * fold) * (red ? 1.21 : 0.19 + 0.86 * (Math.abs(i - cx) / cx) ** 3),
      );
      c.fillStyle = "#1a1118";
      c.fillRect(i, 0, 1, h);
    }
    c.globalAlpha = 1;
    const shade = c.createLinearGradient(0, h * 0.8, 0, h);
    shade.addColorStop(0, "#06001300");
    shade.addColorStop(1, "#080315a9");
    c.fillStyle = shade;
    c.fillRect(0, h * 0.8, w, h * 0.2);
    const surface = c.getImageData(0, 0, w, h);
    const pix = surface.data;
    let seed = 91;
    for (let i = 0; i < pix.length; i += 4) {
      seed = (1664525 * seed + 1013904223) % 4294967296;
      const grain = (seed / 4294967296 - 0.5) * 8;
      pix[i] += grain;
      pix[i + 1] += grain;
      pix[i + 2] += grain;
    }
    c.putImageData(surface, 0, 0);
  });
}

export function portraitCloth() {
  const plain = paper(false);
  const wedding = paper(true);
  const backdrop = new T.MeshBasicMaterial({ map: plain, side: T.DoubleSide });
  const roll = new T.Mesh(new T.PlaneGeometry(4.193, 2.74), backdrop);
  ownResources(roll, plain, wedding);
  roll.position.set(0, 1.397, 14.28);
  roll.rotation.y = Math.PI;
  function show(red: boolean, night: number, swatch = 0) {
    backdrop.map = red ? wedding : plain;
    backdrop.color.setScalar(1 - 0.66 * night);
    if (swatch === 1) backdrop.color.setRGB(2.36, 1.32, 1.041);
    if (swatch === 2) backdrop.color.setRGB(2.46, 0.944, 0.74);
  }
  return { roll, show };
}

export function paperBand() {
  const map = print(512, 168, (c, w, h) => {
    const foil = c.createLinearGradient(0, 0, w, 0);
    foil.addColorStop(0, "#5e151e");
    foil.addColorStop(0.58, "#ba2c22");
    foil.addColorStop(1, "#831621");
    c.fillStyle = foil;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#ffc96a";
    c.lineWidth = 4;
    c.strokeRect(9, 9, w - 18, h - 18);
    c.textAlign = "center";
    c.fillStyle = "#f9ca76";
    c.font = "bold 115px SimSun, serif";
    c.fillText("囍  囍", w / 2, 127);
  });
  const strip = new T.PlaneGeometry(0.189, 0.062, 16, 1);
  const p = strip.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, -x * x * 5.11);
  }
  const tape = new T.Mesh(strip, new T.MeshBasicMaterial({ map, side: T.DoubleSide }));
  tape.position.set(0, 0.124, 0.117);
  tape.rotation.z = -0.059;
  return tape;
}

// Match the live crop to the print on both ultrawide and portrait displays.
// These are optical marks, not a second DOM overlay or a captured still.
export function focusGlass(scene: T.Scene) {
  const glass = new T.ShaderMaterial({
    uniforms: { view: { value: new T.Vector4() } },
    vertexShader: `
      varying vec2 coord;
      void main() {
        coord=uv-.5;
        gl_Position=vec4(position.xy,0.,1.);
      }
    `,
    fragmentShader: `
      varying vec2 coord;
      uniform vec4 view;
      float line(float d,float w) {
        float anti=max(.0002,fwidth(d)*.69);
        return 1.-smoothstep(w-anti,w+anti,abs(d));
      }
      void main() {
        vec2 p=coord*vec2(view.x,1.)/view.y;
        vec2 border=vec2(.4,.5)-abs(p);
        float d=min(border.x,border.y);
        float edge=max(border.x,border.y);
        float shade=mix(.087,.898,1.-smoothstep(-.008,.0,d));
        shade*=min(1.,max(.0,.32-2.*d));
        vec3 rgb=vec3(.001,.005,.009);
        float stroke=max(line(d,.00072)*.34,line(d,.0024)*(1.-smoothstep(.024,.056,edge)));
        shade=max(shade,stroke);
        rgb=mix(rgb,vec3(.81,.88,.77),stroke);
        if(view.w<0.) {
          float hit=1.-smoothstep(-.481,-.119,view.w);
          vec2 focus=vec2(.147,.128)-abs(p-vec2(0.,.086));
          float bracket=line(min(focus.x,focus.y),.00144)*(1.-smoothstep(.016,.024,max(focus.x,focus.y)));
          float lights=0.;
          for(int i=0;i<3;i++) {
            float spot=length(p-vec2((float(i)-1.)*.028,-.462));
            lights=max(lights,line(spot,.006)*step(view.w,-.82*float(i)));
          }
          rgb=mix(rgb,mix(vec3(.12,.93,.38),vec3(.94,.89,.69),hit),bracket);
          rgb=mix(rgb,vec3(1.,.26,.045),lights);
          shade=max(shade,max(bracket*.83,lights));
        }
        gl_FragColor=vec4(mix(rgb,vec3(1.,.976,.88),view.z),max(shade,view.z));
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), glass);
  mesh.renderOrder = 900;
  mesh.visible = false;
  mesh.frustumCulled = false;
  scene.add(mesh);
  function show(visible: boolean, aspect: number, fit: number, flash: number, t: number) {
    mesh.visible = visible;
    glass.uniforms.view.value.set(aspect, fit, flash, t);
  }
  return { show };
}
