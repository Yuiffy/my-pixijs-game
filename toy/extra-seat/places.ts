import { finishScan } from "./materials"
import * as T from "three";

function canvasMap(draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  draw(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function patina(kind: "wood" | "wall" | "stone" | "cloth") {
  const map = canvasMap((c) => {
    c.fillStyle = "#d9d2c7";
    c.fillRect(0, 0, 512, 512);
    const rand = Math.random;
    const wood = kind === "wood";
    for (let i = 0; i < 650; i++) {
      const x = rand() * 512;
        const y = rand() * 512;
        const r = rand() * 68 + 2;
      const grad = c.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, rand() < 0.53 ? "#18090226" : "#ffefcb33");
      grad.addColorStop(1, "#4e181100");
      c.fillStyle = grad;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 62000; i++) {
      const x = rand() * 512;
        const y = rand() * 512;
      c.fillStyle = rand() > 0.45 ? "#ffefd825" : "#1d130a31";
      c.fillRect(x, y, wood ? rand() * 138 : rand() * 3, rand() * 2.5);
    }
    if (kind === "wall") {
      for (let n = 0; n < 120; n++) {
        const x = rand() * 512;
          const h = 5 + rand() ** 4 * 396;
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#3c281d33");
        g.addColorStop(1, "#39261800");
        c.fillStyle = g;
        c.fillRect(x, 0, rand() * 14, h);
      }
      for (let i = 0; i < 5; i++) {
        let x = rand() * 512;
          let y = rand() * 420;
        c.beginPath();
        c.moveTo(x, y);
        for (let j = 0; j < 17; j++) {
          x += rand() * 10 - 5;
          y += rand() * 5;
          c.lineTo(x, y);
        }
        c.strokeStyle = "#27180360";
        c.stroke();
      }
    }
    if (kind === "stone") {
      for (let i = 0; i < 4000; i++) {
        c.fillStyle = rand() < 0.5 ? "#fffde577" : "#12090369";
        c.fillRect(rand() * 512, rand() * 512, rand() * 5, rand() * 5);
      }
      c.strokeStyle = "#302519";
      c.lineWidth = 3;
      c.strokeRect(0, 0, 512, 512);
    }
    if (kind === "cloth") {
      c.fillStyle = "#19091218";
      for (let i = 0; i < 512; i += 3) {
        c.fillRect(i, 0, 1, 512);
        c.fillRect(0, i, 512, 1);
      }
    }
    const fade = c.createLinearGradient(0, 0, 0, 512);
    fade.addColorStop(0, "#0c080436");
    fade.addColorStop(0.18, "#0c080400");
    fade.addColorStop(0.7, "#0c080400");
    fade.addColorStop(1, "#0c080457");
    c.fillStyle = fade;
    c.fillRect(0, 0, 512, 512);
  });
  map.wrapS = T.RepeatWrapping;
  map.wrapT = T.RepeatWrapping;
  return map;
}

export function buildPlace(ch: number) {
  const hall = ch === 2;
  const scene = new T.Scene();
  const width = hall ? 2.4 : 4;
  scene.fog = new T.FogExp2(hall ? 0x122928 : 0x281615, 0.082);
  scene.background = new T.Color(0x070606);
  const grain = patina("wood");
    const flaking = patina("wall");
    const tile = patina("stone");
    const fabric = patina("cloth");
  tile.repeat.set(hall ? 8 : 12, 12);
  const finish = (color: number, map: T.Texture, roughness = 0.81) => new T.MeshStandardMaterial({
      color,
      map,
      bumpMap: map,
      bumpScale: 0.003,
      roughness,
    });
  const plaster = finish(hall ? 0xc9c8af : 0xa47953, flaking);
  const jade = finish(hall ? 0x527d70 : 0x412b20, flaking);
  const oak = finish(0x824528, grain, 0.42);
  const teak = finish(0x49271c, grain, 0.54);
  finishScan(plaster, 1, 3, 2)
 finishScan(jade, 1, 3, 1)
 finishScan(oak, 0)
 finishScan(teak, 0)
 const steel = new T.MeshStandardMaterial({
    color: 0x665d51,
    metalness: 0.54,
    roughness: 0.33,
    map: grain,
  });
  const brass = new T.MeshStandardMaterial({
    color: 0xc79049,
    metalness: 0.48,
    roughness: 0.36,
  });
  const black = finish(0x241b18, grain);
  const burgundy = finish(0x852122, fabric);
  const glowing = (color: number) => new T.MeshBasicMaterial({ color });
  const lit = glowing(hall ? 0xb1fbf6 : 0xffd391);
  const box = new T.BoxGeometry();
  const cylinder = new T.CylinderGeometry(1, 1, 1, 24);
  const batches = new Map<T.Material, T.Matrix4[]>();
  const rods = new Map<T.Material, T.Matrix4[]>();
  const v = new T.Vector3();
    const s = new T.Vector3();
    const quat = new T.Quaternion();
  function batch(
    group: Map<T.Material, T.Matrix4[]>,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    angle = 0,
  ) {
    if (!group.has(mat)) group.set(mat, []);
    group
      .get(mat)!
      .push(
        new T.Matrix4().compose(
          v.set(x, y, z),
          quat.setFromEuler(new T.Euler(angle, 0, 0)),
          s.set(w, h, d),
        ),
      );
  }
  const block = (
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => batch(batches, m, x, y, z, w, h, d);
  const rod = (
    m: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    angle = 0,
  ) => batch(rods, m, x, y, z, r, h, r, angle);
  function put(
    parent: T.Object3D,
    geo: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const o = new T.Mesh(geo, mat);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  }
  function label(
    lines: string[],
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    angle = 0,
    paper = "#e0d4af",
    ink = "#421810",
    isLit = false,
  ) {
    const map = canvasMap((c) => {
      c.fillStyle = paper;
      c.fillRect(0, 0, 512, 512);
      c.strokeStyle = ink;
      c.lineWidth = 4;
      c.strokeRect(12, 12, 488, 488);
      c.fillStyle = ink;
      c.textAlign = "center";
      c.textBaseline = "middle";
      const line = 454 / lines.length;
      lines.forEach((text, i) => {
        c.font =
          `${(i ? "" : "bold ") + Math.round(line * 0.68)}px SimSun,serif`;
        c.fillText(text, 256, 29 + line * (i + 0.5), 449);
      });
      for (let i = 0; i < 4500; i++) {
        c.fillStyle = "#30170a26";
        c.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
      }
    });
    const m = new T.MeshStandardMaterial({
      map,
      emissiveMap: map,
      emissive: isLit ? 0xffffff : 0x484138,
      side: T.DoubleSide,
    });
    const tag = put(scene, new T.PlaneGeometry(w, h), m, x, y, z);
    tag.rotation.y = angle;
    tag.castShadow = false;
    return tag;
  }
  function light(
    x: number,
    y: number,
    z: number,
    color: number,
    power: number,
    range = 6,
  ) {
    const bulb = new T.PointLight(color, power, range);
    bulb.position.set(x, y, z);
    scene.add(bulb);
    return bulb;
  }
  const pi = Math.PI;
  const fill = new T.HemisphereLight(
    hall ? 0x90b5bf : 0xffd5aa,
    0x8c685b,
    0.56,
  );
  scene.add(fill);
  const main = light(
    0,
    2.62,
    0.4,
    hall ? 0xc6ffe8 : 0xffb86c,
    hall ? 10 : 13,
    7,
  );
  main.castShadow = true;
  main.shadow.mapSize.set(1024, 1024);
  main.shadow.bias = -0.00025;
  main.shadow.normalBias = 0.012;
  const end = light(0, 2.1, -3.24, hall ? 0xff3014 : 0x619acf, 4);
  const accent = light(0, 2.3, 3.25, hall ? 0x6bb3ff : 0xdd4926, 4);
  const target = light(0, 1.4, 0, 0xffdfac, 1, 2.6);
  block(
    finishScan(finish(hall ? 0x948d80 : 0x685440, tile, 0.29), 2, 3, 4),
    0,
    -0.06,
    0,
    width * 2,
    0.12,
    8,
  );
  block(plaster, 0, 3.16, 0, width * 2, 0.14, 8);
  for (const side of [-1, 1]) {
    block(plaster, width * side, 1.56, 0, 0.09, 3.12, 8);
    block(jade, (width - 0.04) * side, 0.57, 0, 0.09, 1.14, 8);
    block(teak, (width - 0.08) * side, 1.14, 0, 0.06, 0.05, 8);
    block(black, (width - 0.08) * side, 0.08, 0, 0.08, 0.16, 8);
    block(plaster, 0, 1.56, 4 * side, width * 2, 3.12, 0.09);
    block(jade, 0, 0.57, 3.95 * side, width * 2, 1.14, 0.09);
    block(black, 0, 0.08, 3.91 * side, width * 2, 0.16, 0.09);
    block(black, (width - 0.09) * side, 3, 0, 0.18, 0.17, 8);
  }
  // The exit is framed by a narrow, backlit gap.
  block(black, 0, 1.22, -3.91, 1.56, 2.44, 0.13);
  block(hall ? jade : teak, 0, 1.17, -3.81, 1.34, 2.34, 0.09);
  block(
    glowing(hall ? 0xff390a : 0x7dbdc4),
    0,
    0.027,
    -3.758,
    1.34,
    0.044,
    0.012,
  );
  for (const y of [0.56, 1.7]) {
    block(hall ? steel : black, 0, y, -3.75, 1.14, 0.89, 0.04);
    block(hall ? jade : teak, 0, y, -3.72, 1.07, 0.82, 0.03);
  }
  block(brass, 0.48, 0.99, -3.67, 0.07, 0.24, 0.064);
  block(brass, 0.42, 1.01, -3.61, 0.21, 0.042, 0.09);
  label(
    hall ? ["家 长 专 场"] : ["安 全 出 口"],
    0,
    2.67,
    -3.89,
    1.24,
    0.27,
    0,
    hall ? "#831d0f" : "#07453d",
    "#fff3be",
    true,
  );
  label(
    hall ? ["征 婚", "本 人 缺 席", "家 长 代 办"] : ["打 烊", "请 走 后 门"],
    0,
    1.65,
    -3.69,
    0.48,
    0.44,
  ).rotation.z = 0.064;
  const shadowMap = canvasMap((c) => {
    const g = c.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, "#030000fa");
    g.addColorStop(0.52, "#0c0604a1");
    g.addColorStop(1, "#10060100");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
  });
  const under = new T.MeshBasicMaterial({
    map: shadowMap,
    transparent: true,
    depthWrite: false,
  });
  function contact(x: number, z: number, w: number, d: number, y = 0.004) {
    const o = put(scene, new T.PlaneGeometry(w, d), under, x, y, z);
    o.rotation.x = -pi / 2;
    o.castShadow = false;
  }
  const tags: T.Mesh[] = [];
  const chairs: T.Group[] = [];
  let rain: T.Texture | undefined;
  if (hall) {
    // Exposed district heating and electrical conduits.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) rod(
          i ? steel : burgundy,
          side * (1.68 + 0.21 * i),
          2.88,
          0,
          i ? 0.042 : 0.085,
          8,
          pi / 2,
        );
      for (const z of [-3, -1, 1, 3]) {
        block(steel, side * 1.96, 2.77, z, 0.78, 0.056, 0.088);
        block(steel, side * 1.66, 2.92, z, 0.044, 0.33, 0.065);
      }
      for (const z of [-2.9, 0.18, 2.93]) {
        const x = side * 2.28;
        block(steel, x, 1.17, z, 0.16, 2.34, 1.3);
        block(teak, x - side * 0.092, 1.12, z, 0.065, 2.21, 1.16);
        for (const y of [0.63, 1.64]) block(oak, x - side * 0.139, y, z, 0.033, 0.84, 1);
        for (let j = 0; j < 7; j++) block(
            teak,
            x - side * 0.168,
            1.65,
            z - 0.45 + j * 0.15,
            0.04,
            0.84,
            0.027,
          );
        block(brass, x - side * 0.21, 0.97, z + 0.42, 0.105, 0.055, 0.16);
        label(
          ["402"],
          x - side * 0.188,
          2.18,
          z,
          0.29,
          0.127,
          (-side * pi) / 2,
          "#102941",
          "#f4efe3",
        );
        contact(x, z, 1.45, 2);
      }
    }
    for (const z of [-2.06, 0.38, 2.69]) {
      block(steel, 0, 3.01, z, 1.32, 0.12, 0.3);
      for (const offset of [-0.075, 0.075]) block(lit, 0, 2.934, z + offset, 1.17, 0.048, 0.062);
    }
    // Layered classified notices on the wall opposite each open umbrella.
    const notices = [
      "急售婚房",
      "首付分期",
      "月供面议",
      "本地户口",
      "征婚启事",
      "夜班招聘",
      "包办酒席",
      "有车无贷",
    ];
    for (let i = 0; i < 24; i++) {
      const sign = i < 12 ? 1 : -1;
      const offset = i % 12;
      label(
        [notices[i % 8], "────────", "联系电话", "138 ××××", "────────"],
        sign * 2.275,
        0.83 + (offset % 4) * 0.35,
        sign * (i < 6 ? -1.53 : i < 12 ? 1.56 : 1.45) +
          (Math.floor(offset / 4) - 1) * 0.27,
        0.26,
        0.37,
        (-sign * pi) / 2,
        i % 3 ? "#c1af84" : "#974d42",
        "#261c10",
      ).rotateZ(Math.sin(i * 43) * 0.17);
    }
    const locations = [
      [-1.75, 1.6],
      [1.75, 0],
      [-1.75, -1.6],
    ];
    const colors = [0x1d586a, 0x902620, 0x746046];
    locations.forEach(([x, z], i) => {
      const canvas = finish(colors[i], fabric);
      canvas.side = T.DoubleSide;
      const top = 1.64;
      const hood = put(
        scene,
        new T.CylinderGeometry(0.098, 0.653, 0.286, 10, 1, true),
        canvas,
        x,
        top,
        z,
      );
      hood.rotation.y = 0.314;
      put(scene, new T.ConeGeometry(0.1, 0.058, 10), canvas, x, 1.811, z);
      rod(steel, x, 1, z, 0.017, 1.75);
      rod(black, x, 0.135, z, 0.125, 0.25);
      rod(steel, x, 0.02, z, 0.28, 0.039);
      for (let r = 0; r < 10; r++) {
        const a = ((r + 0.5) * pi) / 5;
        const rib = put(
          scene,
          cylinder,
          steel,
          x + Math.sin(a) * 0.32,
          1.657,
          z + Math.cos(a) * 0.32,
        );
        rib.scale.set(0.005, 0.708, 0.005);
        rib.quaternion.setFromUnitVectors(
          new T.Vector3(0, 1, 0),
          new T.Vector3(
            0.65 * Math.sin(a),
            -0.29,
            0.65 * Math.cos(a),
          ).normalize(),
        );
      }
      const facing = x < 0 ? 1 : -1;
      for (const offset of [-0.34, 0, 0.34]) {
        const tx = x + facing * (offset ? 0.285 : 0.46);
        rod(black, tx, 1.46, z + offset, 0.003, 0.246);
        const card = label(
          offset
            ? ["征 婚", "年龄 适婚", "学历 不限", "有房优先", "家长代办"]
            : [
                "相 亲 登 记",
                `第 0${i + 1} 号`,
                "姓名 ███",
                "职业 ███",
                "意向 待定",
              ],
          tx,
          1.19,
          z + offset,
          offset ? 0.218 : 0.319,
          offset ? 0.321 : 0.413,
          (facing * pi) / 2 - offset,
          offset ? "#c9b89c" : "#ffe5b2",
        );
        if (!offset) tags.push(card);
      }
      contact(x, z, 1.45, 1.4);
    });
  } else {
    // Windows across the street reflected in sheets of water.
    rain = canvasMap((c) => {
      c.fillStyle = "#192c37";
      c.fillRect(0, 0, 512, 512);
      for (let n = 0; n < 2500; n++) {
        c.fillStyle = Math.random() > 0.5 ? "#08121885" : "#9ed6f663";
        c.fillRect(
          512 * Math.random(),
          512 * Math.random(),
          1,
          2 + Math.random() ** 5 * 104,
        );
      }
    });
    rain.wrapT = T.RepeatWrapping;
    const glass = new T.MeshBasicMaterial({
      map: rain,
      transparent: true,
      opacity: 0.53,
    });
    const night = glowing(0x132331);
      const warm = glowing(0xad8453);
      const cold = glowing(0x487284);
    light(3.54, 1.84, 0.2, 0x79bbff, 6);
    for (let j = 0; j < 4; j++) {
      const z = -3 + j * 2;
      block(night, 3.92, 1.75, z, 0.022, 2.39, 1.99);
      for (let r = 0; r < 5; r++) for (let col = 0; col < 6; col++) {
          if (Math.random() > 0.52) block(
              Math.random() > 0.46 ? warm : cold,
              3.88,
              0.94 + r * 0.385,
              z - 0.85 + col * 0.32,
              0.019,
              0.19,
              0.168,
            );
        }
      block(glass, 3.84, 1.8, z, 0.021, 2.26, 1.97);
      block(teak, 3.77, 1.8, z - 0.98, 0.145, 2.39, 0.091);
      for (const y of [0.64, 1.92, 2.93]) block(teak, 3.76, y, z, 0.135, 0.085, 2);
    }
    const cream = new T.MeshStandardMaterial({
      color: 0xeee0c7,
      roughness: 0.19,
    });
    const coffee = finish(0x321305, grain, 0.2);
    const cup = (x: number, y: number, z: number) => {
      rod(cream, x, y + 0.01, z, 0.11, 0.019);
      rod(cream, x, y + 0.069, z, 0.071, 0.115);
      rod(coffee, x, y + 0.128, z, 0.065, 0.004);
      put(
        scene,
        new T.TorusGeometry(0.039, 0.009, 8, 20),
        cream,
        x + 0.071,
        y + 0.068,
        z,
      );
      contact(x, z, 0.4, 0.36, y + 0.002);
    }
    for (const [x, z] of [
      [1.51, 0],
      [-1.51, -1.6],
      [2.92, 2.57],
      [2.91, -2.56],
    ]) {
      rod(teak, x, 0.044, z, 0.31, 0.076);
      rod(steel, x, 0.43, z, 0.066, 0.81);
      rod(brass, x, 0.813, z, 0.545, 0.042);
      rod(oak, x, 0.861, z, 0.56, 0.068);
      contact(x, z, 1.65, 1.66);
      cup(x + 0.21, 0.897, z + 0.23);
      cup(x - 0.183, 0.897, z - 0.23);
      for (const dir of [-1, 1]) {
        const chair = new T.Group();
        scene.add(chair);
        chair.position.set(x, 0, z + dir * 0.912);
        chair.userData = { dir, z };
        chairs.push(chair);
        const part = (
          m: T.Material,
          px: number,
          y: number,
          pz: number,
          w: number,
          h: number,
          d: number,
        ) => {
          put(chair, box, m, px, y, pz).scale.set(w, h, d);
        };
        part(burgundy, 0, 0.486, 0, 0.53, 0.091, 0.54);
        part(teak, 0, 0.416, 0, 0.548, 0.065, 0.546);
        for (const l of [-1, 1]) {
          part(teak, l * 0.225, 0.21, -dir * 0.21, 0.048, 0.42, 0.048);
          part(teak, l * 0.225, 0.556, dir * 0.23, 0.048, 1.108, 0.052);
        }
        part(burgundy, 0, 0.909, dir * 0.224, 0.45, 0.332, 0.054);
        part(oak, 0, 1.09, dir * 0.224, 0.527, 0.048, 0.074);
      }
      rod(black, x, 2.764, z, 0.012, 0.67);
      put(
        scene,
        new T.CylinderGeometry(0.072, 0.27, 0.269, 32),
        teak,
        x,
        2.32,
        z,
      );
      rod(lit, x, 2.182, z, 0.247, 0.01);
    }
    for (const i of [-1, 1]) {
      const receipt = label(
        ["消费小票", "咖 啡 × 1", "￥32.00", "已 结 清", "▌▌▌▌▌▌▌"],
        1.355,
        0.902,
        i * 0.117,
        0.163,
        0.24,
        0,
        "#eee3cd",
        "#19150f",
      );
      receipt.rotation.set(-pi / 2, 0, pi / 2 + i * 0.16);
    }
    for (let i = 0; i < 3; i++) {
      const x = -1.42 + (i - 1) * 0.135;
        const z = -1.613;
      block(black, x, 0.91, z, 0.107, 0.025, 0.204);
      const screen = label(
        i === 1 ? ["妈", "未接来电", "（ 19 ）"] : ["19:12", "勿扰模式"],
        x,
        0.925,
        z,
        0.099,
        0.19,
        0,
        i === 1 ? "#ad1109" : "#18242c",
        "#f2d1ab",
        true,
      );
      screen.rotation.set(-pi / 2, 0, -pi / 2);
    }
    // Dark wood till with a roll of receipts, menu and espresso machine.
    block(teak, -2.55, 0.522, 1.69, 2.46, 1.044, 1.39);
    block(oak, -2.55, 1.064, 1.69, 2.58, 0.084, 1.48);
    for (let k = 0; k < 19; k++) block(oak, -1.31, 0.574, 1.073 + 0.068 * k, 0.04, 0.87, 0.037);
    block(brass, -1.289, 0.977, 1.69, 0.039, 0.036, 1.39);
    block(black, -1.613, 1.16, 1.62, 0.357, 0.112, 0.518);
    block(steel, -1.696, 1.28, 1.62, 0.046, 0.219, 0.156);
    block(black, -1.635, 1.412, 1.62, 0.069, 0.33, 0.47);
    label(
      ["收 银 台", "合计 ￥64", "已 结 清"],
      -1.593,
      1.412,
      1.62,
      0.424,
      0.278,
      pi / 2,
      "#063334",
      "#9dffbe",
      true,
    );
    rod(cream, -1.57, 1.166, 2.077, 0.06, 0.172, pi / 2);
    block(steel, -2.459, 1.374, 1.67, 0.577, 0.55, 0.833);
    for (let j = 0; j < 5; j++) block(black, -2.16, 1.56, 1.401 + j * 0.13, 0.032, 0.039, 0.068);
    for (let j = 0; j < 4; j++) cup(-2.491, 1.655, 1.333 + j * 0.208);
    label(
      [
        "今日特供",
        "手冲咖啡    32",
        "美式咖啡    32",
        "鸳鸯双杯    64",
        "续杯请先付款",
      ],
      -3.88,
      2.033,
      1.616,
      2.1,
      1.4,
      pi / 2,
      "#142222",
      "#ecd5a8",
    );
    for (const y of [0.54, 1.09, 1.647, 2.212]) {
      block(teak, -3.63, y, -1.823, 0.62, 0.074, 3.01);
      for (let k = 0; k < 12; k++) {
        const z = -3.11 + k * 0.237;
        const h = 0.18 + 0.099 * Math.abs(Math.sin(k * 7 + y));
        rod(k % 3 ? oak : jade, -3.56, y + h / 2 + 0.047, z, 0.083, h);
        rod(brass, -3.56, y + h + 0.057, z, 0.084, 0.019);
      }
    }
    label(
      ["本 店 禁 止 自 带 家 属"],
      0,
      1.83,
      3.865,
      2.12,
      0.414,
      pi,
      "#321210",
      "#f8ce8c",
    );
  }
  for (const [group, geo] of [
    [batches, box],
    [rods, cylinder],
  ] as const) {
    group.forEach((matrices, mat) => {
      const instances = new T.InstancedMesh(geo, mat, matrices.length);
      matrices.forEach((m, i) => instances.setMatrixAt(i, m));
      instances.receiveShadow = true;
      instances.castShadow = !(mat instanceof T.MeshBasicMaterial);
      scene.add(instances);
    });
  }
  const focus = hall
    ? [
        [-1, 1.6],
        [1, 0],
        [-1, -1.6],
        [0, -3.15],
      ]
    : [
        [-0.9, 1.6],
        [1, 0],
        [-1, -1.6],
        [0, -3.15],
      ];
  let previous = 0;
  function tick(t: number, step: number) {
    const elapsed = T.MathUtils.clamp(t - previous, 0, 0.1);
    previous = t;
    const [x, z] = focus[Math.min(3, Math.max(step, 0))];
    target.position.set(hall ? x * 0.75 : x, hall ? 1.45 : 1.495, z + 0.083);
    target.intensity = (hall ? 0.76 : 1.45) + 0.19 * Math.cos(t * 4);
    const glitch = Math.sin(t * 2.4) * Math.cos(t * 4.9) > 0.939;
    main.intensity =
      (hall ? 10 : 13) * (glitch ? 0.19 : 1) * (step === 3 ? 0.52 : 1);
    lit.color.setHex(glitch ? 0x38332b : hall ? 0xb1fbf6 : 0xffd391);
    end.intensity = step === 3 ? 7 + Math.cos(t * 6) : 3.4;
    accent.intensity = step >= 2 ? 1.23 : 4.8;
    tags.forEach((card, i) => {
      card.rotation.x = Math.sin(t * 1.6 + i) * 0.071;
      card.rotation.z = Math.cos(t * 1.831 + i) * 0.064;
      card.visible = step <= i;
    });
    chairs.forEach((chair) => {
      const { dir, z: origin } = chair.userData;
      chair.position.z = T.MathUtils.damp(
        chair.position.z,
        origin + dir * (0.912 - Math.min(step, 3) * 0.111),
        3,
        elapsed,
      );
    });
    if (rain) rain.offset.y = t * 0.057;
  }
  const valid = (x: number, z: number) => Math.abs(x) < (hall ? 0.83 : 0.68) && Math.abs(z) < 3.32;
  return { scene, tick, valid };
}
