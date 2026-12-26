import * as T from "three";
import { paint, pi } from "./art";
import { gold, marble, oval, Pottery, ring, rod, seed, shadow, tau, turned } from "./coffeeProp";
import { cloth, half, oak, steel, type Room } from "./hoursKit";

const table = 0.79;
const crimson = 0xb9241a;
const ink = 0x192b31;

// He has already filled in the third line. Nobody else has signed.
function recordForm() {
  return paint(1024, 704, (c, w, h) => {
    const rand = seed(2418);
    const tint = c.createLinearGradient(0, 0, w, h);
    tint.addColorStop(0, "#dccbaa");
    tint.addColorStop(0.46, "#f9ebd1");
    tint.addColorStop(0.52, "#e0d2b7");
    tint.addColorStop(0.54, "#f7eace");
    tint.addColorStop(1, "#d6c4a5");
    c.fillStyle = tint;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 12000; i++) {
      c.fillStyle = i % 3 ? "#6040170a" : "#fff7dc37";
      c.fillRect(rand() * w, rand() * h, 1 + rand() * 4, 1 + rand());
    }
    c.fillStyle = "#83392b";
    c.fillRect(46, 39, 112, 73);
    c.font = "bold 49px Georgia,serif";
    c.fillStyle = "#fff1ca";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("02", 102, 80);
    c.fillStyle = "#372e26";
    c.font = "bold 72px SimSun,serif";
    c.fillText("相亲人员信息表", 535, 84);
    c.lineWidth = 4;
    c.strokeStyle = "#955740";
    c.strokeRect(45, 149, 934, 505);
    c.lineWidth = 2;
    c.strokeRect(53, 157, 918, 489);
    c.fillStyle = "#995c41";
    for (const y of [270, 383, 534]) c.fillRect(53, y, 918, 2);
    c.fillRect(315, 157, 2, 489);
    c.fillStyle = "#51291f";
    c.font = "bold 48px SimSun,serif";
    for (const [j, word] of ["见面地点", "介绍人", "进度", "本人签字"].entries()) c.fillText(word, 184, [216, 328, 462, 595][j]);
    c.fillStyle = "#173854";
    c.font = "bold 55px KaiTi,SimSun,serif";
    c.save();
    c.translate(495, 222);
    c.rotate(-0.054);
    c.fillText("未晚咖啡", 0, 0);
    c.translate(-37, 112);
    c.rotate(-0.021);
    c.font = "italic bold 73px KaiTi,SimSun,serif";
    c.fillText("周 宁", 0, 0);
    c.restore();
    c.strokeStyle = "#684637";
    c.lineWidth = 4;
    c.strokeRect(385, 425, 69, 69);
    c.textAlign = "left";
    c.fillStyle = "#44281e";
    c.font = "bold 76px SimSun,serif";
    c.fillText("已见面", 494, 462);
    c.strokeStyle = "#102e51";
    c.lineWidth = 13;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(374, 448);
    c.quadraticCurveTo(403, 466, 414, 496);
    c.quadraticCurveTo(445, 436, 507, 395);
    c.stroke();
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(374, 443);
    c.lineTo(416, 499);
    c.lineTo(450, 440);
    c.stroke();
    c.fillStyle = "#96594475";
    c.fillRect(364, 625, 556, 2);
    c.save();
    c.translate(930, 70);
    c.rotate(0.12);
    c.fillStyle = "#bcb59b";
    c.beginPath();
    c.arc(0, 0, 7, 0, tau);
    c.fill();
    c.fillStyle = "#776149";
    c.fillRect(-3, -58, 6, 63);
    c.fillStyle = "#e6dbb8";
    c.fillRect(-2, -56, 2, 58);
    c.restore();
  });
}

function label() {
  return paint(768, 336, (c, w, h) => {
    const base = c.createLinearGradient(0, 0, w, h);
    base.addColorStop(0, "#dcc39b");
    base.addColorStop(0.58, "#fceabf");
    base.addColorStop(1, "#c9af82");
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#97633b";
    c.lineWidth = 5;
    c.strokeRect(15, 15, w - 30, h - 30);
    c.lineWidth = 2;
    c.strokeRect(23, 23, w - 46, h - 46);
    c.fillStyle = "#78291d";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 133px SimSun,serif";
    c.fillText("02 · 表妹", w * 0.5, 139);
    c.fillStyle = "#815234";
    c.fillRect(80, 216, w - 160, 3);
    c.font = "bold 51px SimSun,serif";
    c.fillText("未 晚 咖 啡　　 预 留", w * 0.5, 265);
  });
}

function stationery(k: Room) {
  const x = 0.154;
  const z = 7.473;
  const yaw = pi + 0.11;
  const backing = shadow(k.root, 0.424, 0.285, 0.68);
  backing.rotation.y = yaw;
  backing.position.set(x - 0.006, table + 0.0008, z - 0.005);
  k.box(x, table + 0.0021, z, 0.353, 0.0038, 0.241, 0xd5b284, cloth, yaw);
  k.sheet(x, table + 0.0056, z, 0.353, 0.241, recordForm(), yaw, -half);
  // An uncapped black lacquer pen, its nib pointing towards the tick.
  const tip = 0.378;
  const penShade = shadow(k.root, 0.036, 0.235, 0.88);
  penShade.position.set(0.395, table + 0.001, 7.467);
  penShade.rotation.y = 0.216;
  const pen = (a: number, b: number, r: number, tint: number) => k.line(
      tip + 0.219 * a,
      table + 0.009,
      7.374 + a,
      tip + 0.219 * b,
      table + 0.009,
      7.374 + b,
      r,
      tint,
      steel,
    );
  pen(0, 0.009, 0.0013, ink);
  pen(0.009, 0.028, 0.0042, gold);
  pen(0.027, 0.172, 0.0084, ink);
  pen(0.171, 0.177, 0.0086, gold);
  pen(0.177, 0.188, 0.008, ink);
  pen(0.064, 0.067, 0.0087, gold);
  k.line(0.418, table + 0.017, 7.545, 0.407, table + 0.018, 7.491, 0.0018, gold, steel);
  const tx = -0.319;
  const tz = 7.853;
  const smudge = shadow(k.root, 0.207, 0.105, 0.72);
  smudge.position.set(tx, table + 0.001, tz);
  k.cyl(tx, table + 0.006, tz, 0.059, 0.012, 0x53331c, oak);
  k.cyl(tx, table + 0.014, tz, 0.053, 0.006, gold, steel);
  k.cyl(tx, table + 0.064, tz, 0.006, 0.097, gold, steel);
  const angle = pi - 0.243;
  k.box(tx, 0.93, tz, 0.245, 0.113, 0.016, gold, steel, angle, -0.32);
  k.sheet(tx + 0.003, 0.934, tz - 0.012, 0.234, 0.103, label(), angle, -0.32);
}

type Drink = "latte" | "coffee" | "tea";

function cupMark() {
  return paint(592, 512, (c, w, h) => {
    c.strokeStyle = "#f5c178";
    c.lineWidth = 5;
    c.strokeRect(15, 12, w - 30, h - 24);
    c.strokeStyle = "#deb865";
    c.lineWidth = 2;
    c.strokeRect(24, 21, w - 48, h - 42);
    c.fillStyle = "#ffe7a2";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 312px SimSun,serif";
    c.fillText("囍", w / 2, 185);
    c.fillRect(78, 346, w - 156, 4);
    c.font = "bold 115px SimSun,serif";
    c.fillText("周先生", w / 2, 418);
  });
}

function surfaceMap(drink: Drink) {
  const milk = drink === "latte";
  const tea = drink === "tea";
  const random = seed(tea ? 1504 : milk ? 902 : 612);
  return paint(512, 512, (c, w, h) => {
    const g = c.createRadialGradient(276, 240, 21, 256, 256, 256);
    g.addColorStop(0, tea ? "#a45518" : milk ? "#c88047" : "#45221b");
    g.addColorStop(0.65, tea ? "#6d2d0a" : milk ? "#af5424" : "#29120e");
    g.addColorStop(0.913, tea ? "#451303" : milk ? "#ce7335" : "#67331a");
    g.addColorStop(0.971, tea ? "#c16d1d" : milk ? "#efba83" : "#b5743f");
    g.addColorStop(1, "#481606");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.translate(256, 256);
    for (let i = 0; i < 256; i++) {
      const a = random() * tau;
      const r = 236 * Math.sqrt(random());
      c.beginPath();
      c.arc(0, 0, r, a, a + 0.1 + random() * 0.98);
      c.lineWidth = 1 + 3 * random();
      c.strokeStyle = i % 3 ? "#ffeec415" : "#66321320";
      c.stroke();
    }
    if (milk) {
      c.save();
      c.rotate(0.462);
      for (let i = 0; i < 9; i++) {
        for (const side of [-1, 1]) {
          c.save();
          c.scale(side, 1);
          c.translate(0, 128 - i * 28);
          c.scale(1.14 - 0.015 * (i - 3) ** 2, 1);
          c.fillStyle = i % 2 ? "#ffefd0" : "#f8daa6";
          c.beginPath();
          c.moveTo(-4, 0);
          c.bezierCurveTo(83, -11, 117, -61, 153, -97);
          c.bezierCurveTo(169, -78, 135, 0, -4, 14);
          c.fill();
          c.restore();
        }
      }
      c.fillStyle = "#fff2ce";
      c.beginPath();
      c.moveTo(-6, 98);
      c.quadraticCurveTo(-12, 122, 6, 194);
      c.quadraticCurveTo(5, 71, 12, -121);
      c.bezierCurveTo(118, -210, 31, -224, 0, -191);
      c.bezierCurveTo(-36, -228, -105, -195, -7, -119);
      c.fill();
      c.restore();
    }
    if (tea) {
      c.fillStyle = "#371902";
      for (let j = 0; j < 5; j++) {
        c.save();
        c.rotate(1.06 * j + 0.22);
        c.beginPath();
        c.moveTo(17, 159);
        c.bezierCurveTo(38, 140, 59, 166, 88, 142);
        c.quadraticCurveTo(70, 184, 17, 159);
        c.fill();
        c.restore();
      }
    }
    for (let j = 0; j < (tea ? 79 : 429); j++) {
      const r = 236 - (tea ? 12 : 32) * random() ** 3;
      const a = random() * tau;
      const x = Math.sin(a) * r;
      const y = Math.cos(a) * r;
      const b = 1 + 4.7 * random() ** 3;
      c.fillStyle = tea ? "#4e1d00" : "#57220992";
      c.strokeStyle = "#ffecb994";
      c.lineWidth = 1.1;
      c.beginPath();
      c.arc(x, y, b, 0, tau);
      c.fill();
      c.stroke();
      c.fillStyle = "#ffe9c781";
      c.fillRect(x - 0.41 * b, y - 0.54 * b, 0.58 * b, 0.47 * b);
    }
    c.save();
    c.rotate(-0.25);
    c.fillStyle = milk ? "#fff8cc20" : "#e0f9ff43";
    for (let j = 0; j < 4; j++) c.fillRect(-90 + j * 64, -147, 55, j % 2 ? 18 : 24);
    c.restore();
  });
}

function porcelain() {
  // No scene light is needed: the same pair of window panes catches the rim
  // as the camera moves from the two cold cups to the newly arrived tea.
  return new T.ShaderMaterial({
    vertexColors: true,
    vertexShader: `
     varying vec3 tint,worldN,worldP;
     void main() {
       tint=color;
       worldN=normalize(mat3(modelMatrix)*normal);
       worldP=(modelMatrix*vec4(position,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
     }
   `,
    fragmentShader: `
     varying vec3 tint,worldN,worldP;
     void main(){
       vec3 N=normalize(worldN);
       vec3 E=normalize(cameraPosition-worldP);
       vec3 R=reflect(-E,N);
       float edge=pow(clamp(1.-dot(N,E),0.,1.),3.);
       float side=max(dot(N,normalize(vec3(.35,.72,-.46))),0.);
       vec3 fill=vec3(.61,.59,.56)+side*vec3(.52,.46,.34);
       fill+=vec3(.06,.11,.16)*max(0.,-N.x);
       fill*=.68+.32*smoothstep(.796,.855,worldP.y);
       float bar=1.-smoothstep(.036,.088,abs(abs(R.x-.52)-.12));
       float pane=bar*smoothstep(.33,.48,R.y)*smoothstep(-.63,-.57,R.z);
       float lamp=pow(max(dot(R,normalize(vec3(-.61,.64,.38))),0.),152.);
       vec3 col=tint*fill+vec3(.57,.82,1.)*(.046*edge+.21*pane);
       col+=vec3(1.,.76,.55)*(.73*lamp+.033*max(0.,N.y));
       gl_FragColor=vec4(col,1.);
       #include <colorspace_fragment>
     }
   `,
  });
}

function crockery(parent: T.Group, drink: Drink, material: T.Material) {
  const red = drink === "tea";
  const body = red ? crimson : marble;
  const accent = red ? gold : drink === "latte" ? 0xa36a31 : 0x315b55;
  const set = new Pottery();
  const size = red ? 1.29 : 1;
  const r = 0.109;
  set.add(
    turned(
      [
        [0.001, 0],
        [0.037, 0],
        [0.04, 0.002],
        [0.081, 0.005],
        [0.106, 0.014],
        [r, 0.017],
        [0.107, 0.02],
        [0.097, 0.019],
        [0.075, 0.012],
        [0.041, 0.009],
        [0.001, 0.009],
      ],
      64,
    ),
    red ? 0x6f1614 : body,
  );
  set.add(ring(0.107, 0.019, 0.00135), gold);
  set.add(ring(0.094, 0.0186, 0.0012), accent);
  set.add(ring(0.09, 0.017, 0.00064), gold);
  set.add(ring(0.049, 0.01, 0.0015), red ? 0x430f0a : 0xb8a080);
  set.add(
    turned(
      [
        [0.001, 0.009],
        [0.038, 0.009],
        [0.04, 0.012],
        [0.04, 0.019],
        [0.043, 0.021],
        [0.048, 0.025],
        [0.054, 0.031],
        [0.057, 0.039],
        [0.059, 0.05],
        [0.066, 0.122],
        [0.066, 0.126],
        [0.065, 0.128],
        [0.062, 0.129],
        [0.06, 0.127],
        [0.06, 0.121],
        [0.057, 0.079],
        [0.001, 0.073],
      ],
      64,
    ),
    body,
  );
  set.add(ring(0.065, 0.127, 0.0015), gold);
  set.add(ring(0.065, 0.115, 0.0013), accent);
  set.add(ring(0.04, 0.015, 0.0013), gold);
  const angle = drink === "latte" ? 0.18 : pi + 0.23;
  const handle = rod(
    [
      [0.061, 0.101, 0],
      [0.081, 0.103, 0],
      [0.096, 0.096, 0],
      [0.101, 0.08, 0],
      [0.095, 0.063, 0],
      [0.072, 0.046, 0],
      [0.056, 0.045, 0],
    ],
    0.0073,
    14,
  );
  set.add(handle.rotateY(angle), body);
  if (!red) {
    const side = drink === "latte" ? 1 : -1;
    const spoon = rod(
      [
        [-0.053, 0.02, -0.065],
        [0.003, 0.017, -0.074],
        [0.054, 0.018, -0.076],
        [0.091, 0.022, -0.081],
      ],
      0.00345,
      10,
    );
    set.add(spoon.rotateY(0.16 * side), 0xbdb3a0);
    set.add(oval(-0.059, 0.019, -0.061, 0.024, 0.004, 0.013).rotateY(0.16 * side), 0xd5c3a0);
  }
  const mesh: T.Mesh<T.BufferGeometry, T.Material> = set.bake(parent);
  mesh.material.dispose();
  mesh.material = material;
  mesh.scale.setScalar(size);
  const liquid = new T.Mesh(
    new T.CircleGeometry(0.0601 * size, 64).rotateX(-half),
    new T.MeshBasicMaterial({ map: surfaceMap(drink) }),
  );
  liquid.position.y = (red ? 0.118 : 0.116) * size;
  parent.add(liquid);
  if (red) {
    const mark = new T.Mesh(
      new T.CylinderGeometry(0.0662, 0.05985, 0.066, 48, 1, true, pi - 0.432 - 0.865, 1.73),
      new T.MeshBasicMaterial({ map: cupMark(), transparent: true, depthWrite: false }),
    );
    mark.scale.setScalar(size);
    mark.position.y = 0.078 * size;
    parent.add(mark);
  }
  return liquid;
}

function steam(parent: T.Group, y: number, heat: number) {
  const clock = { value: 0 };
  const mist = new T.Mesh(
    new T.PlaneGeometry(0.196, 0.269),
    new T.ShaderMaterial({
      uniforms: { clock, strength: { value: heat } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      varying vec2 st;
      void main(){
        st=uv;
        vec4 centre=modelViewMatrix*vec4(0.,0.,0.,1.);
        centre.x+=position.x;
        centre+=viewMatrix*vec4(0.,st.y*.275,0.,0.);
        gl_Position=projectionMatrix*centre;
      }
    `,
      fragmentShader: `
      uniform float clock,strength;
      varying vec2 st;
      void main(){
        // MSAA can evaluate a fragment just outside the top edge of
        // the quad. Keep the fractional power finite at oblique angles.
        float h=clamp(st.y,0.,1.);
        if(h>.994)discard;
        float a=h*11.4-clock*2.19;
        float p=st.x-.5+(.042+.127*h)*sin(a)-.082*cos(a*.56);
        float haze=.59*exp(-127.*p*p);
        p-=.091+.104*sin(a*1.32);
        haze+=.58*exp(-342.*p*p);
        haze*=strength*smoothstep(.0,.087,h)*pow(1.-h,1.27)*(.74+.24*sin(a));
        gl_FragColor=vec4(1.,.87,.71,haze);
        #include <colorspace_fragment>
      }
    `,
    }),
  );
  mist.position.y = y;
  mist.renderOrder = 4;
  parent.add(mist);
  return clock;
}

function smooth(n: number) {
  const t = Math.max(0, Math.min(1, n));
  return t * t * (3 - 2 * t);
}

export function introduceSomeone(k: Room) {
  stationery(k);
  const glaze = porcelain();
  function cup(drink: Drink, x: number, z: number) {
    const group = new T.Group();
    group.name = drink;
    group.position.set(x, table + 0.001, z);
    k.root.add(group);
    const size = drink === "tea" ? 0.359 : 0.284;
    const contact = shadow(k.root, size, size, 0.86);
    contact.position.set(x - 0.005, table + 0.0013, z + 0.004);
    const surface = crockery(group, drink, glaze);
    return { group, contact, surface };
  }
  const first = cup("latte", 0.235, 7.771);
  cup("coffee", -0.079, 7.846);
  const third = cup("tea", -0.249, 7.416);
  const cold = steam(first.group, 0.118, 0.165);
  const fresh = steam(third.group, 0.153, 0.59);
  third.group.visible = false;
  third.contact.visible = false;
  return (time: number) => {
    cold.value = time * 0.85;
    fresh.value = time + 3.1;
    const { group, contact, surface } = third;
    const t = time - 7;
    group.visible = t >= 0;
    contact.visible = t >= 0;
    if (t < 0) return;
    // Carry it in from the bottom-right, touch the rim of the table, then
    // push it between the unsigned form and the empty place setting.
    const arrive = smooth(t / 0.924);
    const push = smooth((t - 0.913) / 0.603);
    const carry = 1 - arrive;
    // The wider lead-in stays outside the 16:9 frame, and prevents the
    // saucer from appearing in place on ultrawide displays.
    const lead = 0.312 * (1 - smooth(t / 0.381));
    const x = -0.249 - 0.076 * (1 - push) - 0.597 * carry - lead;
    const z = 7.416 - 0.031 * (1 - push) - 0.162 * carry;
    group.position.set(x, table + 0.001 + 0.067 * carry, z);
    group.rotation.y = -0.044 * carry + 0.039 * (1 - push);
    contact.position.set(x - 0.008, table + 0.0013, z + 0.004);
    contact.material.opacity = 0.84 * smooth((t - 0.726) / 0.219);
    const move = Math.sin(arrive * pi) + 0.56 * Math.sin(push * pi);
    surface.rotation.z = 0.026 * move * Math.sin(t * 17.3);
    surface.rotation.x = 0.012 * move * Math.cos(t * 18);
  };
}
