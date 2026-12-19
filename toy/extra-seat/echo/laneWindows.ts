import { clerk } from "./laneClerks";
import { studioPrint } from "./lanePortrait";
import * as T from "three";
import { paint, pi } from "./art";
import type { LaneBatch } from "./laneBatch";

// Each lit flat has a small back wall behind the pane. The window frame
// stays fixed in the scene while the visible room shifts with the viewpoint.
function interiors() {
  let seed = 47;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return paint(1280, 1040, (c) => {
    function fill(x: number, y: number, w: number, h: number, col: string) {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    }
    function ellipse(x: number, y: number, w: number, h: number, col: string) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, w, h, 0, 0, pi * 2);
      c.fill();
    }
    function rack(x: number, y: number, cols: number, levels: number) {
      const tones = ["#963426", "#a87438", "#b79a69", "#65847c", "#576046"];
      fill(x - 6, y - 6, cols * 19 + 12, levels * 31 + 3, "#3f332b");
      for (let row = 0; row < levels; row++) {
        for (let u = 0; u < cols; u++) {
          const ht = 13 + rand() * 13;
          const bx = x + u * 19;
          const by = y + row * 31 + 24;
          fill(bx, by - ht, 17, ht, tones[Math.floor(rand() * tones.length)]);
          fill(bx + 2, by - ht * 0.65, 13, 4, "#e9d2ab");
        }
        fill(x - 6, y + row * 31 + 24, cols * 19 + 12, 4, "#916148");
      }
    }
    for (let room = 0; room < 16; room++) {
      const shop = room >= 12;
      const cold = !shop && room % 4 === 0;
      c.save();
      c.translate((room % 4) * 320, Math.floor(room / 4) * 208);
      c.beginPath();
      c.rect(0, 0, 320, 208);
      c.clip();
      const wall = c.createRadialGradient(170, 38, 4, 163, 74, 211);
      wall.addColorStop(0, cold ? "#bad6cc" : "#ffdfac");
      wall.addColorStop(0.56, cold ? "#638b88" : "#ba855b");
      wall.addColorStop(1, cold ? "#303f43" : "#654034");
      c.fillStyle = wall;
      c.fillRect(0, 0, 320, 208);
      fill(0, 167, 320, 41, "#4a342b");
      fill(0, 0, 320, 17, "#30262172");
      fill(0, 16, 320, 3, "#422d21");
      if (shop) {
        if (room === 12) {
          rack(8, 68, 4, 3);
          fill(108, 46, 116, 68, "#d9b782");
          fill(111, 49, 110, 15, "#923d2e");
          c.fillStyle = "#fbecd0";
          c.font = "bold 12px Microsoft YaHei";
          c.fillText("汤 粉   ·   粥 面", 128, 61);
          for (let j = 0; j < 5; j++) fill(121, 72 + 7 * j, 82, 2, "#583824");

          for (let i = 0; i < 4; i++) {
            fill(238 + i * 21, 41, 2, 34, "#67432f");
            ellipse(239 + i * 21, 82, 8, 17, "#8f411d");
          }
          fill(18, 144, 288, 58, "#453b30");
          fill(18, 144, 288, 9, "#a9ab96");
          for (let i = 0; i < 3; i++) {
            fill(219 + i * 28, 125, 23, 19, "#828580");
            ellipse(230 + i * 28, 125, 13, 3, "#c0c4a7");
          }
        } else if (room === 13) {
          fill(37, 51, 239, 86, "#365550");
          for (let i = 0; i < 5; i++) {
            const x = 45 + i * 46;
            fill(x, 57, 38, 72, "#ede4c7");
            fill(x + 4, 61, 30, 21, i % 2 ? "#8eaeae" : "#a38368");
            for (let j = 0; j < 5; j++) fill(x + 4, 88 + 6 * j, 28, 2, "#765646");
          }

          fill(54, 166, 223, 41, "#4d3522");
          fill(164, 144, 54, 32, "#242723");
        } else if (room === 14) {
          fill(27, 34, 135, 101, "#344d57");
          studioPrint(c, 32, 39, 125, 91);
          fill(202, 46, 97, 107, "#272f3c");
          fill(210, 60, 80, 80, "#7494ba");
          fill(51, 159, 239, 44, "#405464");
          fill(61, 126, 69, 34, "#c1bdb2");
          fill(68, 131, 56, 14, "#223329");
        } else {
          rack(24, 42, 6, 4);
          rack(184, 63, 5, 3);
          fill(21, 164, 282, 42, "#644d38");
          fill(29, 159, 271, 7, "#d7ae7b");
        }
      } else {
        const furniture = room % 3;
        const edge = room % 2 ? 24 : 226;
        fill(edge, 52, 57, 116, "#382f2a");
        fill(edge + 6, 57, 43, 111, cold ? "#2e3c46" : "#784b2b");
        fill(edge + 9, 111, 4, 3, "#cdaa70");
        if (furniture === 0) rack(room % 2 ? 213 : 25, 75, 4, 3);
        if (furniture === 1) {
          fill(104, 62, 91, 55, "#46362b");
          fill(110, 68, 79, 43, "#cfbc91");
          ellipse(136, 86, 11, 11, "#963926");
          for (let j = 0; j < 7; j++) ellipse(114 + j * 12, 108, 12, 7 + rand() * 11, "#5b665b");
        }
        if (furniture === 2) {
          fill(127, 98, 95, 55, "#332529");
          fill(132, 103, 85, 45, "#799caa");
          for (let j = 0; j < 4; j++) fill(141, 109 + j * 8, 28 + (j % 3) * 11, 4, "#cfcbc1");
        }
        if (room % 2) {
          clerk(c, 108, 115, 0.98, room, "#342626");
          if (room % 4 === 1) clerk(c, 183, 126, 0.83, room, "#333532");
          fill(67, 161, 159, 45, "#352721");
          ellipse(144, 157, 27, 6, "#9e7f62");
        }
        const curtain = room % 2 ? 32 : 57;
        for (let i = 0; i < 4; i++) {
          fill((i * curtain) / 4, 0, curtain / 4, 208, i % 2 ? "#392e2aca" : "#443631ca");
          fill(320 - i * 11, 0, 11, 208, i % 2 ? "#221e1bb3" : "#503d2dc0");
        }
      }
      fill(154, 0, 3, 37, "#473b31");
      ellipse(156, 36, 29, 8, cold ? "#ccf1ee" : "#fff2bf");
      for (let i = 0; i < 2400; i++) fill(rand() * 320, rand() * 208, 1.6, 1.5, rand() > 0.5 ? "#ffffff0e" : "#1714111c");
      c.restore();
    }
    // Bottom row of the same atlas holds the closer moving layer.
    c.save();
    c.translate(0, 832);
    clerk(c, 171, 94, 1.472, 12, "#ebe0be");
    clerk(c, 320 + 232, 126, 1.413, 13, "#463c39");
    clerk(c, 640 + 148, 113, 1.29, 14, "#716454");
    clerk(c, 960 + 148, 89, 1.566, 15, "#43534c");
    c.restore();
  });
}

export function windowBank(batch: LaneBatch) {
  const frames: T.Matrix4[] = [];
  const rooms: number[] = [];
  const brightness: number[] = [];
  function pane(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    yaw: number,
    index: number,
    power: number,
  ) {
    const transform = new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(w, h, 1));
    transform.setPosition(x, y, z);
    frames.push(transform);
    rooms.push(index);
    brightness.push(power);
  }
  function bake() {
    const geometry = new T.PlaneGeometry(1, 1);
    geometry.setAttribute("room", new T.InstancedBufferAttribute(new Float32Array(rooms), 1));
    geometry.setAttribute("power", new T.InstancedBufferAttribute(new Float32Array(brightness), 1));
    const material = new T.ShaderMaterial({
      uniforms: { atlas: { value: interiors() }, clock: { value: 0 } },
      vertexShader: `
        attribute float room,power;
        varying float panel,amount,phase;
        varying vec3 wp,n;
        varying vec2 st;
        void main(){
          st=uv; panel=room;amount=power;
          phase=dot(instanceMatrix[3].xyz,vec3(.384,.772,.234));
          wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
          n=normalize(mat3(instanceMatrix)*normal);
          gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
        }
      `,
      fragmentShader: `
        uniform sampler2D atlas;
        uniform float clock;
        varying float panel,amount,phase;
        varying vec2 st;
        varying vec3 wp,n;
        float hash(vec2 p){return fract(sin(dot(p,vec2(72.78,85.56)))*3968.915);}
        void main(){
          vec3 eye=cameraPosition-wp;
          float d=length(eye);
          eye/=max(.01,d);
          vec2 lateral=vec2(eye.x*n.z-eye.z*n.x,eye.y);
          float tilt=max(.09,dot(n,eye));
          vec2 depth=clamp(lateral/tilt,vec2(-2.),vec2(2.))*(panel>11.5?.18:.24);
          vec2 back=(st-.5)*.78+.5-depth;
          vec2 src=clamp(back,vec2(.018),vec2(.982));
          float wall=smoothstep(.49,.72,max(abs(back.x-.5),abs(back.y-.5)));
          float id=floor(panel+.5);
          vec2 tile=vec2(mod(id,4.),4.-floor(id*.25));
          vec3 room=texture2D(atlas,(tile+src)*vec2(.25,.2)).rgb;
          room=mix(room,vec3(.093,.064,.048),wall*.85);
          if(id>11.5){
            vec2 near=(st-.5)*.83+.5-depth*vec2(.491,.672);
            float stride=sin(.591*clock+phase);
            float lean=sin(1.524*clock+phase)*.004;
            near.x+=stride*.021+lean;
            near.y+=.004*sin(clock*1.64+phase);
            vec2 worker=clamp(near,vec2(.02),vec2(.98));
            vec4 front=texture2D(atlas,(vec2(tile.x,0.)+worker)*vec2(.25,.2));
            room=mix(room,front.rgb,front.a*.949);
          }else if(mod(id,3.)==2.){
            float tv=.069+.034*sin(12.5*clock+phase)+.023*sin(16.1*clock);
            room+=vec3(.52,.75,1.)*tv;
          }
          vec2 at=st*vec2(81.,49.);
          float spot=hash(floor(at));
          float wet=step(.82,spot)*(1.-smoothstep(.06,.16,length(fract(at)-.5)));
          float rim=pow(1.-clamp(tilt,0.,1.),2.);
          vec3 reflectColor=vec3(.04,.139,.174)*(.091+rim+.28*wet);
          float streak=pow(max(0.,cos((st.x*6.25+eye.x*2.14+phase)*.72)),26.);
          reflectColor+=vec3(.16,.137,.088)*(.035+.112*rim)*streak;
          vec3 c=amount*room+reflectColor;
          float fog=1.-exp(-.0019*d*d);
          gl_FragColor=vec4(mix(c,vec3(.006,.021,.031),fog),1.);
          #include <colorspace_fragment>
        }
      `,
    });
    const mesh = new T.InstancedMesh(geometry, material, frames.length);
    frames.forEach((m, i) => mesh.setMatrixAt(i, m));
    batch.root.add(mesh);
    return (clock: number) => {
      material.uniforms.clock.value = clock;
    };
  }
  return { pane, bake };
}
export type WindowBank = ReturnType<typeof windowBank>;
