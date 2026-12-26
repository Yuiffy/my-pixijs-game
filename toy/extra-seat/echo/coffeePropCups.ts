import * as T from "three";
import {
  enamel,
  gold,
  jade,
  marble,
  paint,
  pi,
  Pottery,
  ring,
  rod,
  saucer,
  seed,
  shadow,
  tau,
  turned,
  V,
} from "./coffeeProp";

function flowerGlaze(lin: boolean) {
  return paint(768, 224, (c) => {
    c.fillStyle = lin ? "#fff5df" : "#26645e";
    c.fillRect(0, 0, 768, 224);
    for (let j = 0; j < 6; j++) {
      c.save();
      c.translate(49 + j * 128, 104);
      c.rotate(j % 2 ? 0.4 : -0.6);
      c.fillStyle = lin ? "#c5412f" : "#ffdd95";
      for (let i = 0; i < 5; i++) {
        c.rotate(tau / 5);
        c.beginPath();
        c.ellipse(0, 19, 13, 21, 0, 0, tau);
        c.fill();
      }
      c.fillStyle = "#c39448";
      c.beginPath();
      c.arc(0, 0, 12, 0, tau);
      c.fill();
      c.rotate(0.51);
      c.fillStyle = lin ? "#225647" : "#efd092";
      c.beginPath();
      c.ellipse(43, 36, 9, 23, 1.01, 0, tau);
      c.fill();
      c.restore();
    }
    c.fillStyle = lin ? "#205d52" : "#ffcd87";
    c.fillRect(0, 184, 768, 9);
    c.fillStyle = "#c18541";
    c.fillRect(0, 34, 768, 5);
    c.fillRect(0, 201, 768, 3);
  });
}

function crema(lin: boolean) {
  return paint(384, 384, (c) => {
    const random = seed(lin ? 3765 : 6243);
    const g = c.createRadialGradient(179, 170, 7, 192, 192, 194);
    g.addColorStop(0, lin ? "#efba76" : "#6f331a");
    g.addColorStop(0.71, lin ? "#ce8c4f" : "#32150e");
    g.addColorStop(0.91, lin ? "#e79f55" : "#713415");
    g.addColorStop(0.962, lin ? "#fde6b0" : "#bd6e39");
    g.addColorStop(1, "#722f1b");
    c.fillStyle = g;
    c.fillRect(0, 0, 384, 384);
    c.translate(192, 192);
    for (let i = 0; i < 130; i++) {
      const a = random() * tau;
      const r = 168 * Math.sqrt(random());
      c.strokeStyle = i % 3 ? "#fdeab71a" : "#93351b14";
      c.lineWidth = random() * 4;
      c.beginPath();
      c.arc(0, 0, r, a, a + 0.1 + random() * 1.1);
      c.stroke();
    }
    for (let i = 0; i < 570; i++) {
      const a = random() * tau;
      const r = 185 - 36 * random() ** 3 * (1 + 0.62 * Math.sin(3 * a));
      const x = r * Math.sin(a);
      const z = r * Math.cos(a);
      const b = 1.7 + 3.7 * random() ** 3;
      c.fillStyle = lin ? "#83401e72" : "#531b087a";
      c.strokeStyle = lin ? "#fff7d39b" : "#f7c8789a";
      c.lineWidth = 1;
      c.beginPath();
      c.arc(x, z, b, 0, tau);
      c.stroke();
      c.fill();
      c.fillStyle = "#fff6c695";
      c.fillRect(x - b * 0.49, z - b * 0.61, b * 0.62, b * 0.45);
    }
  });
}

function wisp() {
  const time = { value: 0 };
  const mist = new T.Mesh(
    new T.PlaneGeometry(0.145, 0.283),
    new T.ShaderMaterial({
      uniforms: { time },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      varying vec2 st;
      void main(){
        st=uv;
        vec4 eye=modelViewMatrix*vec4(0.,0.,0.,1.);
        eye+=viewMatrix*vec4(0.,st.y*.276,0.,0.);
        eye.x+=position.x;
        gl_Position=projectionMatrix*eye;
      }`,
      fragmentShader: `
      varying vec2 st;uniform float time;
      void main(){
        float h=st.y;
        float phase=time*3.9-12.3*h;
        float sway=.117*sin(phase)+.217*cos(phase*.51);
        float u=st.x-.5-sway*h;
        float a=.68*exp(-149.*pow(abs(u-.057*sin(phase+1.4)),2.));
        a+=.52*exp(-257.*pow(abs(u+.129-.032*cos(phase*1.6)),2.));
        a*=smoothstep(.0,.069,h)*pow(1.-h,1.23)*(.82+.18*cos(phase));
        gl_FragColor=vec4(.95,.863,.792,.504*a);
        #include <colorspace_fragment>
      }`,
    }),
  );
  mist.position.y = 0.082;
  mist.renderOrder = 4;
  return { mist, time };
}

export function coffeeCup(tray: T.Group, lin: boolean) {
  const base = lin ? V(-0.068, 0.031, 0.132) : V(-0.079, 0.031, -0.113);
  const plates = new Pottery();
  saucer(plates, 0.077, lin ? jade : 0xa24c32);
  const dish = plates.bake(tray);
  dish.position.set(base.x, 0.021, base.z);
  const stain = shadow(dish, 0.111, 0.111, 0.59);
  stain.position.y = 0.0086;
  const cup = new T.Group();
  cup.position.copy(base);
  tray.add(cup);
  const profile = [
    [0.032, 0],
    [0.034, 0.002],
    [0.035, 0.008],
    [0.042, 0.014],
    [0.05, 0.029],
    [0.054, 0.045],
    [0.055, 0.07],
    [0.055, 0.096],
  ];
  const body = turned(profile);
  const { position, uv } = body.attributes;
  for (let i = 0; i < position.count; i++) uv.setY(i, position.getY(i) / 0.096);
  cup.add(new T.Mesh(body, enamel(0xffffff, 0.26, flowerGlaze(lin))));
  const ceramic = new Pottery();
  ceramic.add(
    turned([
      [0.055, 0.096],
      [0.054, 0.098],
      [0.052, 0.099],
      [0.05, 0.098],
      [0.05, 0.06],
      [0.042, 0.024],
      [0.0001, 0.013],
    ]),
    marble,
  );
  ceramic.add(ring(0.0546, 0.096, 0.001), gold);
  ceramic.add(ring(0.0338, 0.004, 0.0013), gold);
  const handleDir = lin ? -Math.atan2(0.041, 0.073) : 1.144;
  const handle = rod(
    [
      [0.049, 0.078, 0],
      [0.073, 0.083, 0],
      [0.087, 0.078, 0],
      [0.092, 0.063, 0],
      [0.087, 0.046, 0],
      [0.07, 0.032, 0],
      [0.048, 0.028, 0],
    ],
    0.0072,
    14,
  ).rotateY(handleDir);
  ceramic.add(handle, lin ? marble : jade);
  ceramic.bake(cup, 0.214);
  const grip = lin ? V(0.073, 0.056, 0.041) : V(0.035, 0.056, -0.076);
  const tea = new T.Mesh(
    new T.CircleGeometry(0.0506, 60).rotateX(-pi / 2),
    enamel(0xffecd9, 0.129, crema(lin)),
  );
  tea.position.y = 0.082;
  cup.add(tea);
  const { mist, time } = wisp();
  cup.add(mist);

  return {
    cup,
    base,
    grip,
    settle(clock: number, lean: number, rise: number) {
      const t = clock + (lin ? 0 : 3.811);
      time.value = t;
      stain.material.opacity = 0.58 - Math.max(0, cup.position.y - base.y) * 2.17;
      tea.rotation.x = lean + 0.021 * Math.sin(t * 12.7) * Math.abs(lean) * 4;
      tea.rotation.z = -rise + 0.007 * Math.sin(t * 9.77);
      tea.position.y = 0.082 + 0.0011 * Math.sin(t * 9.1);
      mist.position.set(0.007 * Math.cos(t), 0.082, 0.009 * Math.sin(t));
    },
  };
}
