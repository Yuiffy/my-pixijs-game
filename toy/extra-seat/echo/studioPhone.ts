import * as T from "three";
import { print, tau } from "./studioBuild";
import { phoneGrip } from "./studioPhoneHand";

function lockScreen() {
  // Draw the lock-screen furniture once. The photograph underneath is
  // the very same sRGB texture exposed in the camera, not a second render.
  return print(720, 1510, (c, w, h) => {
    c.fillStyle = "#ffffff";
    c.strokeStyle = "#ffffff";
    c.lineCap = "round";
    c.lineJoin = "round";
    c.textAlign = "center";
    c.shadowColor = "#172b3f70";
    c.shadowBlur = 5;
    c.shadowOffsetY = 3;
    c.font = "600 23px 'Segoe UI',sans-serif";
    c.fillText("5G", 81, 55);
    for (let j = 0; j < 4; j++) c.fillRect(554 + j * 9, 53 - 5 * (j + 1), 6, 5 * (j + 1));
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(607, 32, 44, 21, 5);
    c.stroke();
    c.fillRect(612, 37, 30, 11);
    c.fillRect(655, 38, 3, 9);
    c.shadowColor = "transparent";
    c.fillStyle = "#0a0c11";
    c.beginPath();
    c.roundRect(295, 22, 130, 36, 19);
    c.fill();
    c.fillStyle = "#233044";
    c.beginPath();
    c.arc(403, 40, 8, 0, tau);
    c.fill();
    c.shadowColor = "#18242da8";
    c.shadowBlur = 7;
    c.fillStyle = "#fff8eb";
    c.strokeStyle = c.fillStyle;
    c.beginPath();
    c.roundRect(w / 2 - 16, 94, 32, 23, 5);
    c.fill();
    c.lineWidth = 6;
    c.beginPath();
    c.arc(w / 2, 94, 10.1, Math.PI, tau);
    c.lineTo(w / 2 + 10.1, 99);
    c.stroke();
    c.font = "600 39px 'Microsoft YaHei',sans-serif";
    c.fillText("大年初一", w / 2, 178);
    c.font = "500 153px 'Segoe UI',sans-serif";
    c.fillText("06:07", w / 2, 343);
    c.shadowColor = "transparent";
    for (const x of [102, 618]) {
      c.fillStyle = "#0d172259";
      c.beginPath();
      c.arc(x, h - 126, 42, 0, tau);
      c.fill();
    }
    c.fillStyle = "#fffdf3";
    c.lineWidth = 4;
    c.beginPath();
    c.roundRect(598, h - 139, 40, 28, 6);
    c.stroke();
    c.beginPath();
    c.arc(618, h - 125, 9, 0, tau);
    c.stroke();
    c.fillRect(608, h - 144, 20, 5);
    c.fillRect(88, h - 148, 28, 6);
    c.beginPath();
    c.moveTo(88, h - 138);
    c.lineTo(116, h - 138);
    c.lineTo(109, h - 126);
    c.lineTo(109, h - 106);
    c.lineTo(95, h - 106);
    c.lineTo(95, h - 126);
    c.fill();
    c.beginPath();
    c.roundRect(248, h - 25, 224, 7, 4);
    c.fill();
  });
}

function handset(root: T.Group) {
  const shell = new T.Shape();
  shell.moveTo(-28, -78.5);
  shell.lineTo(28, -78.5);
  shell.quadraticCurveTo(38.5, -78.5, 38.5, -68);
  shell.lineTo(38.5, 68);
  shell.quadraticCurveTo(38.5, 78.5, 28, 78.5);
  shell.lineTo(-28, 78.5);
  shell.quadraticCurveTo(-38.5, 78.5, -38.5, 68);
  shell.lineTo(-38.5, -68);
  shell.quadraticCurveTo(-38.5, -78.5, -28, -78.5);
  const bevel = new T.ExtrudeGeometry(shell, {
    depth: 7.2,
    bevelEnabled: true,
    bevelSize: 1.18,
    bevelThickness: 1.18,
    bevelSegments: 3,
    curveSegments: 10,
  });
  bevel.translate(0, 0, -3.6);
  const body = new T.Mesh(
    bevel,
    new T.MeshStandardMaterial({ color: 0x78685c, roughness: 0.335, metalness: 0.38 }),
  );
  const black = new T.Mesh(new T.ShapeGeometry(shell, 10), new T.MeshBasicMaterial({ color: 0x0c1018 }));
  black.position.z = 4.91;
  root.add(body, black);
  const display = new T.ShaderMaterial({
    uniforms: {
      portrait: { value: null as T.Texture | null },
      ui: { value: lockScreen() },
      tilt: { value: 0 },
    },
    vertexShader: `
      varying vec2 image;
      void main(){
        image=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec2 image;
      uniform sampler2D portrait;
      uniform sampler2D ui;
      uniform float tilt;
      void main() {
        vec2 local=abs(image-.5)*vec2(72.,151.)-vec2(27.,66.5);
        if(length(max(local,vec2(0.)))>9.)discard;
        vec2 paper=vec2(.5+(image.x-.5)*.596,image.y);
        vec3 c=texture2D(portrait,paper).rgb;
        float falloff=.41*(1.-smoothstep(.0,.145,image.y))+.57*smoothstep(.793,.989,image.y);
        c*=1.-falloff;
        vec4 text=texture2D(ui,image);
        c=mix(c,text.rgb,text.a);
        vec2 thumb=(image-vec2(.954,.371))*vec2(72.,151.);
        float shade=.29*(1.-smoothstep(5.,21.,length(thumb)));
        for(int i=0;i<3;i++){
          vec2 finger=(image-vec2(-.04,.579-.118*float(i)))*vec2(72.,151.);
          shade+=.327*(1.-smoothstep(3.,11.,length(finger)));
        }
        c*=1.-shade;
        float strip=image.x+.61*image.y+tilt;
        c+=vec3(.042,.058,.062)*(smoothstep(.846,1.42,strip)+.36*exp(-743.*(strip-1.351)*(strip-1.351)));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `,
  });
  const front = new T.Mesh(new T.PlaneGeometry(72, 151), display);
  front.position.z = 5.05;
  root.add(front);
  return display;
}

export function studioPhone(scene: T.Scene) {
  const root = new T.Group();
  root.visible = false;
  scene.add(root);
  const display = handset(root);
  const cuff = phoneGrip(root);
  const offset = new T.Vector3();
  function draw(camera: T.PerspectiveCamera, portrait: T.Texture, amount: number, time: number) {
    root.visible = amount > 0.001;
    if (!root.visible) return;
    cuff();
    const a = Math.min(1, amount);
    const up = a * a * (3 - 2 * a);
    const down = 1 - up;
    const sway = 0.011 * Math.sin(time * 1.38);
    const tangent = Math.tan((camera.fov * Math.PI) / 360);
    const depth = 0.176 + 0.014 * down;
    const half = depth * tangent;
    const right = Math.min(0.347, Math.max(0.027, (camera.aspect - 0.451) * 0.387));
    // Frame Lin on the right, leaving the sunlit riverbank in the left
    // half. Width, not height, limits the photograph on a vertical display.
    const x = half * (right * camera.aspect + 0.222 * down + sway);
    const y = half * (0.057 - 2.15 * down + 0.016 * Math.sin(time * 1.82));
    offset.set(x, y, -depth).applyQuaternion(camera.quaternion);
    root.position.copy(camera.position).add(offset);
    root.quaternion.copy(camera.quaternion);
    root.rotateY(-Math.atan(x / depth) + 0.077 + 0.187 * down);
    root.rotateX(-0.087 - 0.411 * down + sway);
    root.rotateZ(0.054 - 0.327 * down - 0.43 * sway);
    root.scale.setScalar((2 * half * Math.min(0.654, 1.33 * camera.aspect)) / 157);
    display.uniforms.portrait.value = portrait;
    display.uniforms.tilt.value = down * 0.519 + 3.89 * sway;
  }
  return { draw };
}
