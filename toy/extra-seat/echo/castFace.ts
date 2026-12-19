import { hauntedHair } from "./castHaunt";
import { portraitSide } from "./castPortrait";
import { groom } from "./castHair";
import {
  blend,
  clamp,
  gauss,
  mix,
  pi,
  profile,
  shade,
  smooth,
  tau,
  type Person,
  type Rig,
} from "./castBody";
import {
  cloth,
  ember,
  enamel,
  eye,
  glint,
  hair,
  Loom,
  metal,
  paper,
  skin,
} from "./castSurface";

// Vertical craniofacial sections: height from eye line, half breadth,
// frontal depth, occipital depth and centre displacement, in metres.
const skull = [
  [-0.117, 0.003, 0.007, 0.006, 0.055],
  [-0.115, 0.014, 0.018, 0.013, 0.054],
  [-0.111, 0.025, 0.036, 0.03, 0.043],
  [-0.106, 0.036, 0.049, 0.046, 0.034],
  [-0.099, 0.045, 0.059, 0.057, 0.024],
  [-0.081, 0.058, 0.076, 0.073, 0.008],
  [-0.06, 0.065, 0.086, 0.086, 0],
  [-0.039, 0.069, 0.088, 0.09, 0],
  [-0.014, 0.074, 0.09, 0.097, 0],
  [0.008, 0.074, 0.087, 0.104, 0],
  [0.037, 0.076, 0.092, 0.108, 0],
  [0.059, 0.075, 0.09, 0.107, 0],
  [0.087, 0.065, 0.074, 0.089, 0.001],
  [0.109, 0.047, 0.054, 0.069, 0.002],
  [0.121, 0.024, 0.029, 0.034, -0.001],
  [0.126, 0.001, 0.001, 0.002, -0.001],
] as const;

export function sculpt(m: Loom, r: Rig, p: Person) {
  const { elder, mature, female, watcher, wraith, dead, wedding, commuter } = p;
  const b = r.head;
  const y0 = p.head - p.neck;
  const feature = dead ? 0 : Math.sin(p.i * 2.35 + (p.date ? 1.95 : 0.419));
  const width =
    (female ? 0.99 : 1.07) *
    (elder ? 1.087 : 1) *
    (dead ? 1.084 : 1 + (p.date ? 0.013 : 0.034) * feature);
  const length = dead
    ? 1.156
    : (elder ? 1.003 : female ? 0.916 : 0.969) * (1 - 0.017 * feature);
  const tone = p.skin;
  const eyeX = width * (0.03184 + feature * 0.000716);
  const pupilY = (dead ? 0.011 : 0.0049) * length;
  const eyeSpan = width * (dead ? 0.019 : female ? 0.0158 : 0.0154);
  const eyeRise =
    (wraith
      ? 0.0148
      : watcher
        ? 0.008
        : elder
          ? 0.0047
          : female
            ? 0.00631
            : 0.00587) * length;
  const mouthY =
    (wraith
      ? -0.051
      : watcher
        ? -0.061
        : female
          ? -0.0574 + feature * 0.00131
          : -0.0594) * length;
  const lipWidth =
    (wraith
      ? 0.0252 + 0.0017 * (p.i % 3)
      : watcher
        ? 0.058
        : elder
          ? 0.026
          : female
            ? 0.0238 + 0.00083 * feature
            : 0.0248 - 0.00143 * feature) * width;
  const smile = watcher
    ? 0.019
    : wraith
      ? 0.0019
      : commuter
        ? -0.001
        : wedding
          ? 0.005
          : p.date
            ? 0.00316 + 0.00043 * feature
            : 0.0024 + 0.00137 * feature;
  const earX = width * 0.073;
  function bump(x: number, y: number) {
    const ax = Math.abs(x);
    const socket = gauss(ax, 0.032, 0.022) * gauss(y, 0.006, 0.017);
    const bridge =
      ((female && !dead ? 0.00478 : 0.008) + gauss(y, -0.017, 0.023) * 0.0073) *
      gauss(x, 0, 0.0106) *
      gauss(y, -0.002, 0.047);
    const tip =
      gauss(x, 0, 0.00971) *
      gauss(y, -0.0253, 0.00871) *
      (female ? 0.0123 + feature * 0.00098 : 0.0159);
    const ala =
      gauss(ax, 0.0111, 0.00512) *
      gauss(y, -0.0301, 0.0067) *
      (female ? 0.00938 : 0.0113);
    const cheek =
      gauss(ax, 0.043 + feature * 0.0015, 0.022) *
      gauss(y, -0.018, 0.027) *
      (elder ? 0.0054 : 0.0072 + 0.00136 * feature);
    const dimple = dead
      ? 0
      : gauss(ax, 0.027, 0.0045) *
        gauss(y, -0.054, 0.00618) *
        (0.00183 + 0.00074 * feature);
    const smileFold = dead
      ? 0
      : gauss(ax, 0.017 + (-0.031 - y) * 0.427, 0.00364) *
        gauss(y, -0.049, 0.023) *
        (elder ? 0.00216 : mature ? 0.00148 : 0.00078);
    const noseFold = dead
      ? 0
      : gauss(ax, 0.0167, 0.00296) * gauss(y, -0.029, 0.0068) * 0.00183;
    const cupid = dead
      ? 0
      : gauss(x, 0, 0.00373) * gauss(y, -0.042, 0.0106) * 0.00173;
    const jaw = dead
      ? 0
      : gauss(x, 0, 0.0174) * gauss(y, -0.072, 0.007) * 0.00288;
    const lips =
      0.0043 * gauss(x, 0, 0.032) * gauss(y, -0.057, 0.019) +
      0.0018 * gauss(ax, 0.0051, 0.0027) * gauss(y, -0.044, 0.013);
    const chin = 0.005 * gauss(ax, 0, 0.024) * gauss(y, -0.092, 0.015);
    const brow = 0.00539 * gauss(ax, 0.032, 0.024) * gauss(y, 0.027, 0.0103);
    return (
      bridge +
      tip +
      ala +
      cheek +
      lips +
      chin +
      brow -
      dimple -
      smileFold -
      noseFold -
      cupid -
      jaw -
      (dead ? 0.011 : 0.0041) * socket
    );
  }
  const cheekWidth = (y: number) => profile(y, skull, 1) *
    width *
    (dead
      ? 1
      : 1 -
        (female ? 0.109 - 0.043 * feature : 0.054 - 0.046 * feature) *
          smooth((-0.033 - y) / 0.066));
  function front(x: number, y: number) {
    const h = y / length;
    const breadth = cheekWidth(h);
    const factor = clamp(x / breadth, -0.999, 0.999);
    const z =
      profile(h, skull, 4) +
      profile(h, skull, 2) * (1 - factor * factor) ** 0.393;
    return z + bump(x / width, h);
  }
  const jawWeight = (y: number) => smooth((-y / length - (wraith ? 0.055 : 0.058)) / 0.032);
  m.patch(
    b,
    tone,
    skin,
    p.date && !dead ? 80 : 60,
    p.date && !dead ? 58 : 46,
    (u, t) => {
      const a =
        tau * u -
        (dead ? 0.467 : 0.553) * Math.sin(tau * u) -
        (dead ? 0 : 0.037) * Math.sin(tau * 2 * u);
      const cy = Math.cos(a);
      const h =
        mix(-0.117, 0.126, t) +
        (dead ? 0 : 0.0154 * (Math.sin(tau * t + 0.47) - Math.sin(0.47)));
      const f = (Math.sin(a) * cheekWidth(h)) / width;
      const x = f * width;
      const y = length * h;
      const z =
        cy > 0 ? front(x, y) : profile(h, skull, 4) + profile(h, skull, 3) * cy;
      const ex = Math.abs(f);
      let color = tone;
      const cheek = gauss(ex, 0.046, 0.023) * gauss(h, -0.024, 0.022);
      const shadow =
        gauss(ex, 0.032, 0.022) *
        (gauss(h, 0.005, 0.017) + 0.35 * gauss(h, -0.001, 0.026));
      const mouth = gauss(f, 0, 0.041) * gauss(h, -0.066, 0.023);
      if (cy > 0) {
        color = blend(
          color,
          dead ? 0x65525a : 0xcb625e,
          cheek * (dead ? 0.55 : female ? 0.267 : 0.183),
        );
        color = blend(
          color,
          dead ? 0x231523 : 0x653737,
          shadow * (dead ? 1.19 : 0.219),
        );
        color = blend(
          color,
          wraith ? 0x3d1b23 : 0x7f5743,
          mouth * (wraith ? 0.92 : watcher ? 0.41 : elder ? 0.19 : 0.065),
        );
        color = blend(
          color,
          0x683d32,
          0.249 * gauss(h, -0.034, 0.0045) * gauss(f, 0, 0.021),
        );
        if (!dead) {
          const lidShadow = gauss(ex, 0.032, 0.019) * gauss(h, 0.015, 0.0046);
          const cheekbone = gauss(ex, 0.044, 0.016) * gauss(h, -0.013, 0.007);
          const groove = gauss(ex, 0.004, 0.003) * gauss(h, -0.044, 0.009);
          const underneath = gauss(ex, 0.008, 0.011) * gauss(h, -0.071, 0.005);
          color = blend(
            color,
            0x743d37,
            lidShadow * 0.212 + groove * 0.123 + underneath * 0.146,
          );
          color = blend(color, 0xffd7b2, cheekbone * 0.191);
          const tipColour = gauss(f, 0, 0.014) * gauss(h, -0.025, 0.009);
          const mouthCorner =
            gauss(ex, 0.024, 0.0061) * gauss(h, -0.055, 0.0069);
          const lidRidge = gauss(ex, 0.032, 0.019) * gauss(h, 0.027, 0.0061);
          color = blend(color, 0xc26357, 0.19 * tipColour);
          color = blend(color, 0x603528, 0.239 * mouthCorner);
          color = blend(color, 0xffdeca, 0.103 * lidRidge);
        }
        if (elder || mature) {
          const crease =
            gauss(ex, 0.018 + (-0.032 - h) * 0.371, 0.0036) *
            gauss(h, -0.051, 0.023);
          color = blend(color, 0x643b31, (elder ? 0.42 : 0.19) * crease);
        }
        if (wraith) {
          const tear = gauss(ex, 0.033, 0.0114) * gauss(h, -0.02, 0.052);
          const orbit = gauss(ex, 0.032, 0.025) * gauss(h, 0.017, 0.026);
          const streak =
            gauss(ex, 0.048 + 0.004 * Math.sin(117 * h), 0.0036) *
            gauss(h, -0.026, 0.039);
          const split = gauss(ex, 0.025, 0.0142) * gauss(h, -0.077, 0.036);
          color = blend(
            color,
            0x230f18,
            0.392 * orbit + 0.697 * tear + 0.427 * streak + 0.49 * split,
          );
        }
        if (dead) color = blend(
            color,
            0x503147,
            gauss(h, -0.021, 0.023) * gauss(ex, 0.026, 0.012) * 0.74,
          );
      }
      return {
        x,
        y: y0 + y,
        z,
        color,
        weight: jawWeight(y) * clamp(cy),
        shade: 0.88 + cy * 0.108,
      };
    },
    true,
    r.jaw,
  );

  for (const s of [-1, 1]) {
    m.ell(
      b,
      shade(tone, 0.93),
      skin,
      [s * earX, y0 - 0.01, 0.005],
      [0.013, 0.028, 0.017],
      10,
      8,
      0.18,
      -0.12 * s,
    );
    m.ell(
      b,
      shade(tone, 0.69),
      skin,
      [s * (earX + 0.007), y0 - 0.008, 0.012],
      [0.0064, 0.017, 0.012],
      8,
      6,
      0.17,
      -0.13 * s,
    );
    if (female && !commuter) {
      const gem = dead ? 0xbc2524 : p.date ? 0xf2dfb8 : 0xeec982;
      m.ell(
        b,
        gem,
        metal,
        [s * (earX + 0.004), y0 - 0.029, 0.02],
        [0.0046, 0.005, 0.0046],
        8,
        6,
      );
      if (!elder) {
        m.strand(
          b,
          0xc59a46,
          metal,
          [
            [s * earX, y0 - 0.028, 0.018],
            [s * (earX + 0.003), y0 - 0.054, 0.017],
          ],
          0.0014,
          { sides: 4 },
        );
        m.ell(
          b,
          gem,
          enamel,
          [s * (earX + 0.003), y0 - 0.057, 0.017],
          [0.0043, 0.006, 0.0043],
          7,
          5,
        );
      }
    }
    if (!dead) {
      portraitSide(m, r, p, s, {
        width,
        length,
        eyeX,
        eyeRise,
        eyeSpan,
        pupilY,
        y0,
        front,
      });
      continue;
    }
    const noseY = -0.0333 * length;
    const x = s * 0.0085;
    m.ell(
      b,
      shade(tone, 0.38),
      skin,
      [x, y0 + noseY, front(x, noseY) + 0.00018],
      [0.00312, 0.00133, 0.00172],
      8,
      5,
      0.3,
      0.2 * s,
    );
    // Eye, iris, wetline, eyelashes and crease share one observed blink.
    const eyeBone = r.eyes;
    const top = (f: number) => Math.sqrt(Math.max(0, 1 - f * f)) * (0.91 + 0.123 * f);
    const lid = (f: number, t: number) => {
      const yy = pupilY + eyeRise * ((t * 1.68 - 0.69) * top(f) + 0.193 * f);
      const xx = s * (eyeX + f * eyeSpan);
      return {
        x: xx,
        y: yy - 0.012,
        z:
          front(xx, yy) -
          0.091 +
          0.002 +
          0.0022 * (1 - f * f) * Math.sin(t * pi),
      };
    };
    const irisColor = wraith ? 0xe4cf9a : 0xffc6a7;
    m.patch(eyeBone, 0x230f1a, eye, 16, 6, (u, t) => {
      const f = 2 * u - 1;
      return { ...lid(f, t), shade: 0.58 + 0.42 * Math.sin(u * pi) };
    });
    const irisRadius = wraith ? 0.0055 : 0.004;
    const iris = (
      radius: number,
      color: number,
      k: number,
      z: number,
      cx = 0,
      cy = 0,
    ) => {
      m.patch(
        eyeBone,
        color,
        k,
        14,
        4,
        (u, t) => {
          const a = tau * u;
          const xx = s * eyeX + cx + radius * Math.sin(a) * t;
          const yy = pupilY + cy + radius * Math.cos(a) * t;
          const clip = clamp(
            yy,
            pupilY - eyeRise * 0.62,
            pupilY + eyeRise * 0.828,
          );
          return {
            x: xx,
            y: clip - 0.012,
            z: front(xx, clip) - 0.091 + z - 0.00032 * t,
            shade: 0.67 + 0.39 * Math.sin(t * pi) - 0.43 * t ** 5,
          };
        },
        true,
      );
    };
    iris(irisRadius, irisColor, ember, 0.00467);
    iris(irisRadius * 0.653, 0x370d0e, eye, 0.00502);
    iris(0.0013, 0xffc26e, glint, 0.0054, -0.00165, 0.00176);
    for (const upper of [0, 1]) {
      const lash = upper ? shade(p.hair, 1.19) : 0x2c111c;
      m.patch(eyeBone, lash, hair, 16, 1, (u, t) => {
        const q = lid(2 * u - 1, upper);
        q.y +=
          (upper ? 1 : -1) *
          t *
          (upper ? 0.00108 : 0.00053) *
          (0.48 + Math.sin(u * pi));
        q.z += 0.00057;
        return q;
      });
    }
    if (wraith) {
      m.patch(
        b,
        0x27121c,
        skin,
        28,
        5,
        (u, t) => {
          const a = tau * u;
          const f = Math.cos(a);
          const rise = (0.914 + 0.119 * f) * Math.sin(a);
          const roll =
            0.0026 * Math.sin(7 * a + 1.373 * s) + 0.0012 * Math.sin(23 * a);
          const xx = s * (eyeX + f * (eyeSpan * 0.96 + (0.009 + roll) * t));
          const yy =
            pupilY +
            eyeRise * (0.152 + 0.19 * f + 0.79 * rise) +
            rise * (0.009 + roll) * t;
          return {
            x: xx,
            y: y0 + yy,
            z: front(xx, yy) + 0.00263 + 0.0011 * Math.sin(pi * t) - 0.0043 * t,
            color: blend(0x130b16, 0x664048, t * 0.916),
            shade: 0.736 + 0.193 * Math.sin(a * 8),
          };
        },
        true,
      );
    }
    for (let j = 0; j < (wraith ? 6 : 2); j++) {
      const { rand } = p;
      const dx = (rand() - 0.5) * 0.022;
      const len = 0.036 + rand() * 0.063;
      const width0 =
        (wraith ? 0.00143 : 0.00071) + rand() * (wraith ? 0.00426 : 0.00187);
      m.patch(
        b,
        j % 2 ? 0x571824 : 0x30131d,
        skin,
        2,
        12,
        (u, t) => {
          const xx =
            s * (eyeX + dx) +
            Math.sin(t * 9 + j) * 0.002 +
            (u - 0.5) * width0 * (1 - 0.8 * t);
          const yy = pupilY - 0.0065 - t * len;
          return {
            x: xx,
            y: y0 + yy,
            z: front(xx, yy) + 0.0018,
            weight: jawWeight(yy),
          };
        },
        false,
        r.jaw,
      );
    }
  }

  const bloody = dead
    ? 0x41121a
    : elder
      ? 0xa35f50
      : female
        ? 0xad5953
        : 0xa56356;
  function lipAt(f: number) {
    return (
      mouthY +
      smile * f * f +
      (dead
        ? 0.00124 * Math.sin(21 * f) + 0.00088 * Math.sin(33 * f)
        : 0.00062 * Math.sin(2.763 * f + feature * 0.662) -
          0.00058 * gauss(f, 0, 0.187) -
          0.000619 * gauss(Math.abs(f), 0.58, 0.229))
    );
  }
  const gap = (f: number) => clamp(1 - f * f) ** (wraith ? 0.446 : 0.74);
  const open = wraith ? 0.0393 : watcher ? 0.0157 : 0.00068;
  m.patch(
    b,
    0x190c12,
    cloth,
    28,
    11,
    (u, t) => {
      const f = 2 * u - 1;
      const x = f * lipWidth;
      const y = lipAt(f) - (1 - t) * open * gap(f);
      return {
        x,
        y: y0 + y,
        z: front(x, y) + 0.0033 + 0.001 * gap(f),
        weight: (1 - t) * gap(f),
        color: dead
          ? blend(
              0x06030a,
              0x581522,
              0.281 * (Math.abs(f) ** 4 + (1 - t) ** 4 + t ** 6),
            )
          : blend(0x351117, 0x661b29, (1 - t) ** 4),
      };
    },
    false,
    r.jaw,
  );
  if (!dead && !commuter && !wedding) {
    // Kept behind the upper lip at rest. Only a sliver of the front teeth
    // shows during a syllable, following a fraction of the mouth opening.
    m.patch(
      b,
      0xe0c7a1,
      enamel,
      25,
      3,
      (u, t) => {
        const f = (2 * u - 1) * 0.736;
        const x = f * lipWidth;
        const width0 = 0.376 * Math.sin(5.8 * pi * u) ** 2;
        const y = lipAt(f) + 0.00059 - 0.00081 * t * gap(f);
        return {
          x,
          y: y0 + y,
          z: front(x, y) + 0.00432 + 0.00014 * t,
          shade:
            (0.194 + 0.587 * t - 0.11 * width0) * Math.sin(pi * u) ** 0.396,
          weight: t * gap(f) * 0.325,
        };
      },
      false,
      r.jaw,
    );
  }
  for (const top of [true, false]) {
    m.patch(
      b,
      top ? shade(bloody, 0.89) : bloody,
      skin,
      28,
      4,
      (u, t) => {
        const f = 2 * u - 1;
        const x = f * lipWidth;
        const s = gap(f);
        const base = lipAt(f);
        const thickness = (dead ? 0.0054 : female ? 0.00478 : 0.00392) * s;
        const y = top
          ? base +
            t *
              thickness *
              (1.106 -
                0.354 * gauss(f, 0, 0.221) +
                0.146 * gauss(Math.abs(f), 0.292, 0.154))
          : base - open * s - t * thickness * 1.23;
        return {
          x,
          y: y0 + y,
          z:
            front(x, y) + 0.00438 + 0.0022 * s * Math.sin(pi * t) - 0.00257 * t,
          weight: top ? 0 : s,
          color: dead
            ? undefined
            : blend(
                top ? shade(bloody, 0.955) : bloody,
                tone,
                0.127 + 0.374 * t ** 3 + 0.125 * Math.abs(f) ** 4,
              ),
          shade: 0.81 + 0.214 * Math.sin(pi * t) + 0.046 * Math.cos(43 * f),
        };
      },
      false,
      r.jaw,
    );
  }
  if (dead) {
    const count = watcher ? 21 : 11;
    for (let k = 0; k < count; k++) {
      const f = mix(-0.843, 0.843, k / (count - 1));
      const x = lipWidth * f;
      const y = lipAt(f);
      const gap0 = gap(f);
      const len =
        gap0 *
        (watcher ? 0.0039 + 0.0047 * p.rand() : 0.0056 + 0.0111 * p.rand());
      m.patch(b, k % 4 ? 0xb6a58c : 0x84644f, enamel, 3, 3, (u, t) => {
        const xx =
          x +
          (u - 0.5) *
            lipWidth *
            (1.72 / count) *
            (wraith ? 0.239 + 0.761 * t : 0.715 + 0.285 * t);
        const yy = y - (1 - t) * len + (u - 0.5) * 0.00156 * Math.sin(9 * k);
        return {
          x: xx,
          y: y0 + yy,
          z: front(xx, yy) + 0.0049 + 0.00052 * Math.sin(u * pi),
          shade: 0.334 + 0.694 * Math.sin(pi * t),
        };
      });
      if (wraith || k % 2 === 0) m.patch(
          b,
          0x9c7d68,
          enamel,
          3,
          3,
          (u, t) => {
            const xx =
              x +
              (u - 0.5) *
                lipWidth *
                (1.69 / count) *
                (1 - (wraith ? 0.638 : 0.29) * t);
            const yy = y - gap0 * open + t * len * 0.84;
            return {
              x: xx,
              y: y0 + yy,
              z: front(xx, yy) + 0.00492 + 0.00044 * Math.sin(u * pi),
              shade: 0.311 + 0.683 * Math.sin(pi * t),
              weight: gap0,
            };
          },
          false,
          r.jaw,
        );
    }
  }
  if (dead) {
    // Chips in the painted face split at the eye sockets and mouth. Their
    // lower branches move with the jaw, including during the lunge.
    for (const side of [-1, 1]) {
      for (let j = 0; j < (wraith ? 12 : 7); j++) {
        const fromMouth = j % 3 === 0;
        const a = mix(-1.34, 1.42, p.rand());
        const origin = fromMouth
          ? lipWidth * 0.946
          : eyeX + Math.cos(a) * eyeSpan * 0.882;
        const height = fromMouth
          ? mouthY - 0.008
          : pupilY + 0.015 * Math.sin(a);
        const reach = 0.012 + 0.017 * p.rand();
        const slope = fromMouth
          ? -0.014 + 0.026 * p.rand()
          : Math.sin(a) * 0.039;
        const seed = p.rand() * 17;
        const color = j % 2 ? 0x4c2430 : 0x241627;
        for (let l = 0; l < 2; l++) {
          m.patch(
            b,
            l === 0 ? color : 0x977b70,
            skin,
            1,
            11,
            (u, t) => {
              const crack =
                0.0011 * Math.sin(13 * t + seed) + 0.00059 * Math.sin(47 * t);
              const h =
                height +
                t * slope +
                crack +
                (0.00147 * (u + l * 0.753) - 0.0007) * (1 - t);
              const x = side * (origin + t * reach + crack * 0.746);
              return {
                x,
                y: y0 + h,
                z: front(x, h) + 0.0016 - 0.00072 * l,
                weight: jawWeight(h),
              };
            },
            false,
            r.jaw,
          );
        }
      }
    }
    for (let k = 0; k < 7; k++) {
      const f = mix(-0.934, 0.934, k / 6) + 0.033 * Math.sin(5 * k);
      const w0 = 0.00039 + 0.00084 * p.rand();
      if (Math.abs(f) < 0.45) continue;
      m.patch(
        b,
        k % 2 ? 0x722023 : 0x934e41,
        enamel,
        2,
        9,
        (u, t) => {
          const x =
            f * lipWidth + w0 * (u - 0.5) + 0.0012 * Math.sin(pi * t + 4 * k);
          const y = lipAt(f) - open * gap(f) * t;
          return {
            x,
            y: y0 + y,
            z: front(x, y) + 0.00514 + 0.00119 * Math.sin(t * pi),
            shade: 0.491 + 0.436 * Math.cos(u * pi),
            weight: t * gap(f),
          };
        },
        false,
        r.jaw,
      );
    }
  }
  if (wedding) {
    // The old wedding banquet still waits to be called. Their lips have
    // been fastened with the same red thread as the caretaker's name card.
    for (let k = -3; k <= 3; k++) {
      const f = 0.238 * k;
      const x = lipWidth * f;
      const y = lipAt(f);
      const h = 0.0039 + 0.0036 * gap(f);
      m.strand(
        b,
        0x520d18,
        cloth,
        [
          [x - 0.0014, y0 + y + h, front(x - 0.0014, y + h) + 0.002],
          [x, y0 + y, front(x, y) + 0.008],
          [x + 0.0011, y0 + y - h, front(x + 0.0011, y - h) + 0.003],
        ],
        0.00089,
        { sides: 4, steps: 4 },
      );
    }
  }
  if (elder || mature) {
    for (let j = 0; j < (elder ? 3 : 1); j++) m.patch(b, tone, skin, 29, 3, (u, t) => {
        const x =
          (0.087 + 0.012 * Math.sin(3 * j + p.i)) * (u - 0.5) +
          0.004 * Math.cos(p.i + j);
        const y =
          0.0438 +
          0.0064 * j +
          0.00217 * Math.cos(7.74 * u + 0.937 * j) +
          0.00043 * Math.sin(22 * u + p.i) +
          0.00021 * Math.sin(64 * u - 3 * j) +
          t * 0.00172;
        const fold =
          (elder ? 0.179 : 0.082) *
          Math.sin(pi * u) ** 0.745 *
          (0.791 + 0.201 * Math.sin(15 * u + j));
        return {
          x,
          y: y0 + y,
          z: front(x, y) + 0.000496,
          shade: 0.981 - fold * (0.948 - t ** 1.2),
        };
      });
  }
  if (!p.date && !dead && (p.i === 0 || p.i === 2 || p.i === 7 || p.i === 9)) {
    const frame = p.i === 2 ? 0x2a251d : 0x856445;
    m.strand(
      b,
      frame,
      metal,
      [
        [-0.013, y0 + 0.009, 0.098],
        [0, y0 + 0.013, 0.105],
        [0.013, y0 + 0.009, 0.098],
      ],
      0.0018,
      { sides: 5 },
    );
    for (const s of [-1, 1]) {
      m.loop(
        b,
        frame,
        metal,
        [s * eyeX, y0 + 0.0055, 0.098],
        0.023,
        0.017,
        0.00155,
        true,
        22,
      );
      m.strand(
        b,
        frame,
        metal,
        [
          [s * (eyeX + 0.023), y0 + 0.008, 0.097],
          [s * 0.074, y0 + 0.008, 0.078],
          [s * 0.08, y0 + 0.018, 0.004],
          [s * 0.081, y0 + 0.008, -0.006],
        ],
        0.00188,
        { sides: 5 },
      );
    }
  }
  if (elder && !female && (p.i === 0 || p.i === 10)) {
    for (const side of [-1, 1]) {
      const whisker = (f: number, t: number) => {
        const curl = 0.0036 * Math.sin(3.2 * f);
        const x = side * (0.00063 + 0.0272 * f + t * (0.001 + 0.00431 * f));
        const y =
          -0.0437 -
          0.0138 * f * f +
          curl * 0.38 -
          t * (0.0074 + 0.0029 * Math.sin(4 * f) + 0.00118 * Math.cos(7.1 * f));
        return {
          x,
          y: y0 + y,
          z: front(x, y) + 0.00217 + 0.00142 * Math.sin(pi * t),
        };
      };
      const base = shade(p.hair, 0.943);
      m.patch(b, base, hair, 19, 4, (u, t) => ({
        ...whisker(u, t),
        color: blend(base, tone, 0.117 + 0.25 * u ** 4 + 0.12 * (1 - t) ** 2),
        shade: 0.784 + 0.22 * Math.sin(u * 26 + t * 2),
      }));
      for (let j = 0; j < 24; j++) {
        const f = (j + 0.5) / 24;
        const len = 0.826 + 0.327 * Math.sin(j * 21.7 + side) + 0.201;
        const c = shade(
          base,
          j % 6 === 0 ? 1.785 : 0.72 + 0.412 * Math.abs(Math.sin(4.14 * j)),
        );
        m.patch(b, c, hair, 1, 3, (u, t) => {
          const q = whisker(f + 0.032 * (u - 0.5) * (1 - t), -0.077 + t * len);
          q.z += 0.000898;
          return q;
        });
      }
    }
  }
  if (!dead && (elder || (female && p.i % 3 === 0))) {
    const count = elder ? 8 : 1;
    for (let j = 0; j < count; j++) {
      const side = j % 2 === 0 ? 1 : -1;
      const x =
        side *
        width *
        (0.0313 + 0.0264 * Math.sin(j * 41.63 + 0.49 * p.i + 0.915) ** 2);
      const y = elder ? 0.016 - 0.062 * Math.cos(j * 21.16 + p.i) ** 2 : -0.021;
      const radius = elder ? 0.00117 + 0.00061 * Math.cos(27.6 * j) : 0.000919;
      m.patch(
        b,
        tone,
        skin,
        7,
        2,
        (u, t) => {
          const xx = x + Math.sin(tau * u) * radius * t;
          const yy = y + Math.cos(tau * u) * radius * t;
          return {
            x: xx,
            y: y0 + yy,
            z: front(xx, yy) + 0.000911,
            color: blend(tone, 0x63332b, (1 - t * t) * (elder ? 0.37 : 0.81)),
          };
        },
        true,
      );
    }
  }
  if (watcher) {
    // A paper receipt crosses his eyes. It wrinkles around the nose and
    // dissolves into loose threads on the blind side.
    m.patch(b, 0xbbb097, paper, 38, 8, (u, t) => {
      const x = (u - 0.5) * 0.158;
      const y =
        0.017 + (t - 0.5) * 0.047 + 0.077 * x + 0.0016 * Math.sin(u * 24);
      const z = front(x, y) + 0.0064 + 0.0011 * Math.sin(u * 67);
      return {
        x,
        y: y0 + y,
        z,
        color: blend(
          0xb7aa91,
          0x581617,
          gauss(Math.abs(x), eyeX, 0.014) * gauss(y, 0.013, 0.015) * 0.79,
        ),
      };
    });
    for (const s of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const x = s * (0.013 + j * 0.009);
        m.strand(
          b,
          0x391522,
          cloth,
          [
            [x, y0 + 0.025, front(x, 0.025) + 0.008],
            [x + 0.004, y0 + 0.013, front(x + 0.004, 0.013) + 0.01],
            [x - 0.001, y0 + 0.002, front(x - 0.001, 0.002) + 0.007],
          ],
          0.00095,
          { sides: 4 },
        );
      }
    }
  }
  if (dead) hauntedHair(m, r, p, skull, y0, width, length);
  else groom(m, r, p, skull, y0, width, length, front);
}
