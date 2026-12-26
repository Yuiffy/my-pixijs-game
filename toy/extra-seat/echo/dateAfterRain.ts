import * as T from "three";
import { paint, pi } from "./art";
import type { Kit } from "./dateKit";
import { riverX } from "./datePlan";

// Only the occupied tables and the last pair still have hot coffee.
// Give steam a short upward drift, then let the crosswind pull it sideways.
function steam(k: Kit) {
  const cups = [
    [2.122, 0.932, 10.642],
    [2.178, 0.932, 11.358],
    [9.716, 1.064, 20.416],
    [2.122, 0.932, 55.642],
    [2.178, 0.932, 56.358],
  ];
  const cupLap = { value: 0 };
  const haze = new T.InstancedMesh(
    new T.PlaneGeometry(0.18, 0.356),
    new T.ShaderMaterial({
      uniforms: { ...k.mood, cupLap },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
        varying vec2 st; varying float phase,fade;
        uniform float cupLap;
        void main(){
          vec4 at=instanceMatrix*vec4(0.,0.,0.,1.);
          vec4 eye=viewMatrix*at;
          st=uv;
          phase=at.x*11.5+at.z*1.79;
          fade=1.-smoothstep(4.,9.,length(eye.xyz));
          if(at.z<49. && (cupLap > 1.5 || (at.z<15.) != (cupLap<.5)))fade=0.;
          eye.xy+=position.xy;
          gl_Position=projectionMatrix*eye;
        }
      `,
      fragmentShader: `
        varying vec2 st; varying float phase,fade;
        uniform float t, fear;
        void main(){
          float a=st.y;
          float curl=phase+4.3*t-9.6*a;
          float center=st.x-.5-.26*a*(.57*sin(curl)+.62*sin(curl*.47));
          float l=exp(-64.*pow(abs(center-.088*sin(curl+1.37)),2.));
          float r=exp(-72.*pow(abs(center+.128+.057*sin(2.*curl)),2.));
          float vapor=(l+.41*r)*smoothstep(0.,.089,a)*pow(1.-a,1.24);
          gl_FragColor=vec4(.88,.92,.96,fade*vapor*(.216+.062*sin(curl))*(1.-fear));
          #include <colorspace_fragment>
        }
      `,
    }),
    cups.length,
  );
  cups.forEach(([x, y, z], i) => haze.setMatrixAt(i, new T.Matrix4().makeTranslation(riverX + x, y + 0.178, z)),);
  haze.renderOrder = 2;
  k.root.add(haze);
  k.actions.push((_t, _dt, lap, chase, kind) => {
    haze.visible = !chase;
    cupLap.value = kind ? 3 : lap;
  });
}

function tread(k: Kit) {
  const map = paint(132, 284, (c, w, h) => {
    c.fillStyle = "#fff";
    c.beginPath();
    c.moveTo(29, 105);
    c.bezierCurveTo(12, 25, 55, 2, 82, 16);
    c.bezierCurveTo(113, 32, 119, 76, 102, 121);
    c.quadraticCurveTo(94, 149, 77, 158);
    c.lineTo(36, 145);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(31, 201);
    c.lineTo(83, 192);
    c.bezierCurveTo(106, 278, 23, 295, 31, 201);
    c.fill();
    c.globalCompositeOperation = "destination-out";
    c.lineWidth = 6;
    c.strokeStyle = "#000b";
    for (let y = 24; y < 265; y += 17) {
      c.beginPath();
      c.moveTo(10, y);
      c.lineTo(66, y + 11);
      c.lineTo(123, y);
      c.stroke();
    }
    for (let i = 0; i < 1620; i++) c.clearRect(k.random() * w, k.random() * h, 1 + k.random() * 3, 1 + k.random() * 4);
    c.globalCompositeOperation = "source-over";
    for (let i = 0; i < 37; i++) {
      c.beginPath();
      c.ellipse(k.random() * w, k.random() * h, 1 + k.random(), 1 + 3 * k.random(), 0.2, 0, pi * 2);
      c.fill();
    }
  });
  // Direction disks carry the route at a distance. These marks are small
  // enough to notice when looking down at the first empty chair.
  const tracks: T.Matrix4[] = [];
  const legs: T.Color[] = [];
  function trail(lap: number, points: number[][]) {
    const spline = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x + riverX, 0.018, z)));
    const steps = Math.floor(spline.getLength() / 0.598);
    for (let i = 0; i < steps; i++) {
      const u = (i + 0.5) / steps;
      const position = spline.getPointAt(u);
      const v = spline.getTangentAt(u);
      const side = i % 2 ? 1 : -1;
      const yaw = Math.atan2(v.x, v.z);
      position.x += side * 0.095 * v.z;
      position.z -= side * 0.095 * v.x;
      // On the exposed terrace rain has already washed the print away.
      if (Math.abs(position.x - riverX) > 3.2 && position.z < 16) continue;
      tracks.push(
        new T.Matrix4()
          .makeRotationFromQuaternion(k.rot(yaw + pi + 0.095 * side, -pi / 2))
          .setPosition(position),
      );
      legs.push(new T.Color(side, 0.68 + 0.32 * k.random(), lap));
    }
  }
  trail(0, [
    [0.72, 0.9],
    [0.37, 5.24],
    [0.51, 8.94],
    [1.11, 10.74],
    [1.335, 11.78],
    [1.88, 11.87],
  ]);
  for (const side of [-1, 1]) {
    trail(side > 0 ? 1 : 2, [
      [0.57 * side, 0.84],
      [0.54 * side, 5.94],
      [0.554 * side, 10.78],
      [1.64 * side, 12.84],
      [4.2 * side, 13.23],
    ]);
  }
  trail(1, [
    [11.02, 15.97],
    [11.16, 17.95],
    [11.15, 19.56],
    [10.86, 20.13],
  ]);
  trail(2, [
    [-11.82, 15.97],
    [-11.87, 19.74],
    [-11.94, 22.72],
    [-12.56, 24.55],
    [-13.153, 24.86],
  ]);
  trail(3, [
    [0.73, 49.29],
    [0.47, 52.47],
    [0.83, 55.78],
    [1.24, 56.69],
    [1.87, 56.95],
  ]);
  const lapNumber = { value: 0 };
  const prints = new T.InstancedMesh(
    new T.PlaneGeometry(0.157, 0.293),
    new T.ShaderMaterial({
      uniforms: { sole: { value: map }, lap: lapNumber },
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 st;varying float amount;
        uniform float lap;
        void main(){
          vec4 pos=instanceMatrix*vec4(position,1.);
          vec4 eye=viewMatrix*pos;
          float viewer=length(eye.xyz);
          st=vec2(.5+instanceColor.r*(uv.x-.5),uv.y);
          amount=instanceColor.g*(1.-smoothstep(4.,9.8,viewer));
          if(instanceColor.b!=lap && instanceColor.b!=3.)amount=0.;
          gl_Position=projectionMatrix*eye;
        }
      `,
      fragmentShader: `
        uniform sampler2D sole;
        varying vec2 st; varying float amount;
        void main(){
          float a=texture2D(sole,st).a;
          gl_FragColor=vec4(.004,.013,.015,amount*.57*a);
          #include <colorspace_fragment>
        }`,
    }),
    tracks.length,
  );
  tracks.forEach((m, i) => {
    prints.setMatrixAt(i, m);
    prints.setColorAt(i, legs[i]);
  });
  k.root.add(prints);
  k.actions.push((_t, _dt, round, chase, kind) => {
    lapNumber.value = round;
    prints.visible = !chase && !kind;
  });
}

export function afterRain(k: Kit) {
  steam(k);
  tread(k);
}
