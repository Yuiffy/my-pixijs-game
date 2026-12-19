import {
  blend,
  clamp,
  gauss,
  mix,
  pi,
  shade,
  smooth,
  tau,
  type Person,
  type Rig,
} from "./castBody";
import { eye, glint, hair, Loom, signal, ember, skin } from "./castSurface";

export type Portrait = {
  width: number;
  length: number;
  eyeX: number;
  eyeRise: number;
  eyeSpan: number;
  pupilY: number;
  y0: number;
  front: (x: number, y: number) => number;
};

// Fine detail for each side of the face. Measurements and offsets are in
// metres, in the same coordinates as the skull surface.
export function portraitSide(
  m: Loom,
  r: Rig,
  p: Person,
  side: number,
  f: Portrait,
) {
  const { head, eyes, gaze } = r;
  const { width, length, eyeX, eyeSpan, eyeRise, pupilY, y0, front } = f;
  const { skin: tone, female, elder, mature, commuter, wedding } = p;
  const variation = Math.sin(p.i * 3.046 + side * 0.286 + 1.135);
  const point = (x: number, y: number, d: number) => ({
    x,
    y: y0 + y,
    z: front(x, y) + d,
  });

  // The alar fold winds around the nostril, into the cheek rather than
  // being a single dark bead stuck to the end of the nose.
  m.patch(
    head,
    tone,
    skin,
    14,
    4,
    (u, t) => {
      const a = tau * u;
      const x = side * (0.00851 + 0.00371 * t * Math.cos(a)) * width;
      const y =
        length *
        (-0.03338 + t * (0.00164 * Math.sin(a) + 0.000676 * Math.cos(a)));
      return {
        ...point(x, y, 0.00051 + 0.00055 * t),
        color: blend(
          shade(tone, 0.361),
          shade(tone, 0.847),
          smooth((t - 0.465) * 1.921),
        ),
      };
    },
    true,
  );
  m.patch(head, tone, skin, 13, 2, (u, t) => {
    const a = mix(-1.221, 0.788, u);
    const x = side * (0.0108 + 0.00589 * Math.cos(a) + 0.00157 * t) * width;
    const y = length * (-0.029 + 0.0069 * Math.sin(a));
    return {
      ...point(x, y, 0.00046),
      color: shade(
        tone,
        0.972 - (1 - t) * Math.sin(u * pi) * (elder ? 0.247 : 0.184),
      ),
    };
  });
  // The brow darkens at the arch, thinning into individual outer hairs.
  const arch = (u: number) => {
    const base = 0.0219 + (elder ? 0.0027 : 0) + variation * 0.00103;
    const rise = (female ? 0.00512 : 0.00364) + 0.00081 * variation;
    const x = side * width * (0.0115 + 0.0436 * u);
    const y =
      length *
      (base +
        rise * Math.sin(u * 2.935) -
        0.00143 * u +
        0.00062 * Math.sin(5.6 * u + variation));
    const h =
      length *
      (female ? 0.00439 : 0.00585) *
      (1 - 0.774 * u ** 2) *
      smooth(0.256 + 7.36 * u) *
      smooth(8 * (1 - u));
    return { x, y, h };
  };
  const brow = blend(shade(p.hair, 1.146), tone, female ? 0.181 : 0.101);
  m.patch(head, brow, hair, 21, 4, (u, t) => {
    const { x, y, h } = arch(u);
    const fleck = Math.sin(67 * u + 2 * t) * 0.00024;
    const edge = 1 - Math.sin(pi * t);
    return {
      ...point(
        x,
        y + h * (t - 0.5) + fleck,
        0.00066 + 0.00053 * Math.sin(pi * t),
      ),
      color: blend(
        brow,
        tone,
        0.174 * edge + 0.127 * (1 - u) ** 5 + 0.16 * u ** 4,
      ),
      shade: 0.831 + 0.169 * Math.sin(31 * u + 3 * t),
    };
  });
  for (let j = 0; j < 15; j++) {
    const u = 0.011 + j * 0.0636;
    const a = arch(u);
    m.patch(head, brow, hair, 2, 1, (s, t) => {
      const b = arch(u + s * (0.02 + 0.047 * u));
      const { x } = b;
      const y =
        a.y + a.h * (-0.419 + s * 0.966) + (t - 0.5) * 0.00036 * (1 - s);
      return {
        ...point(x, y, 0.00119),
        color: blend(brow, tone, 0.112 + 0.32 * s),
      };
    });
  }
  // Aperture, upper and lower lids share the same rim and blink. At the
  // other edge skin is anchored to the head, so a blink pulls the lids down.
  const slant =
    (female ? 0.149 : 0.102) + variation * 0.063 - (elder ? 0.076 : 0);
  const lid = (v: number, t: number) => {
    const span = clamp(1 - v * v);
    const contour = span ** 0.708 * (1 + 0.039 * v);
    const x = side * (eyeX + v * eyeSpan);
    const y =
      pupilY +
      eyeRise *
        (slant * v + contour * (1.524 * t - 0.612 + 0.086 * v * (1 - t)));
    const z = front(x, y) + 0.00159 + 0.00232 * span * Math.sin(pi * t);
    return { x, y, z };
  };
  const local = (q: ReturnType<typeof lid>) => ({
    x: q.x,
    y: q.y - 0.0049,
    z: q.z - 0.091,
  });
  const baseColor = commuter || wedding ? 0x160f15 : 0xe0d5c5;
  m.patch(eyes, baseColor, eye, 20, 7, (u, t) => {
    const v = 2 * u - 1;
    return {
      ...local(lid(v, t)),
      shade: (0.49 + 0.516 * Math.sin(u * pi)) * (0.939 - 0.448 * t ** 3),
    };
  });
  for (const top of [0, 1]) {
    const color = top ? shade(p.hair, 1.127) : shade(tone, 0.689);
    const sign = top ? 1 : -1;
    m.patch(
      head,
      tone,
      skin,
      24,
      5,
      (u, t) => {
        const v = 2 * u - 1;
        const edge = lid(v, top);
        const rise = (top ? 0.0084 : 0.00572) * clamp(1 - v * v) ** 0.537;
        const x = edge.x + side * v * t * 0.00234;
        const y = edge.y + sign * rise * t;
        const h = mix(0.00181, -0.00032, t) + 0.00071 * Math.sin(pi * t);
        const crease = top
          ? 0.311 * gauss(t, 0.597, 0.19)
          : 0.079 * gauss(t, 0.146, 0.179);
        const hue = top ? 0x763c30 : 0xa45749;
        const blush = 0.174 + 0.136 * (1 - t) + crease;
        return {
          ...point(x, y, h),
          weight: 1 - smooth(t),
          color: blend(tone, hue, blush),
          shade: 0.879 + 0.079 * Math.sin(pi * t),
        };
      },
      false,
      eyes,
    );
    m.patch(eyes, color, hair, 20, 1, (u, t) => {
      const q = local(lid(2 * u - 1, top));
      q.y +=
        sign *
        t *
        (top ? 0.000959 : 0.000326) *
        (0.39 + Math.sin(u * pi)) *
        (top ? 0.719 + u : 1);
      q.z += top ? 0.00152 : 0.000879;
      return q;
    });
  }
  // The tear duct inherits the blink. Its outer edge follows the sclera.
  m.patch(eyes, shade(tone, 0.84), skin, 5, 4, (u, t) => {
    const q = local(lid(-1 + 0.147 * u, t));
    q.z += 0.00028;
    return { ...q, color: blend(tone, 0x9c4639, 0.286 + 0.384 * (1 - u)) };
  });
  m.patch(head, shade(tone, 0.744), skin, 18, 1, (u, t) => {
    const v = 2 * u - 1;
    const ed = lid(v, 1);
    const x = ed.x + side * v * 0.0022;
    const y = ed.y + (0.00482 + 0.000671 * t) * Math.sin(pi * u) ** 0.585;
    return {
      ...point(x, y, 0.00193),
      color: blend(shade(tone, 0.632), shade(tone, 0.826), v * v),
    };
  });
  if (elder || mature) {
    for (let i = 0; i < 2; i++) {
      m.patch(head, tone, skin, 14, 2, (u, t) => {
        const v = 2 * u - 1;
        const ed = lid(v, 0);
        const x = ed.x + side * (0.0026 + 0.00357 * v);
        const y =
          ed.y -
          0.0013 -
          (0.00417 + i * 0.00316) * Math.sin(pi * u) +
          t * 0.0011;
        return {
          ...point(x, y, 0.00098),
          shade: 1 - (elder ? 0.227 : 0.125) * (1 - t) * Math.sin(pi * u),
        };
      });
      m.patch(head, tone, skin, 8, 1, (u, t) => {
        const ed = lid(0.994, 0.43);
        const x = ed.x + side * u * 0.013;
        const y =
          ed.y -
          (0.00353 + i * 0.00463) * u -
          0.001 * Math.sin(u * pi) +
          t * 0.00059;
        return {
          ...point(x, y, 0.00082),
          shade: 1 - (elder ? 0.213 : 0.136) * Math.sin(u * pi),
        };
      });
    }
  }
  if (female) {
    for (let j = 0; j < 11; j++) {
      const v = 0.082 + 0.085 * j;
      const q = local(lid(v, 1));
      const reach = 0.00126 + 0.00157 * Math.abs(Math.sin(j * 3.2 + 0.669));
      m.patch(eyes, shade(p.hair, 1.106), hair, 3, 1, (u, t) => ({
        x:
          q.x +
          side * (0.00107 + 0.00172 * v) * u +
          (t - 0.5) * 0.000462 * (1 - u),
        y: q.y + u * (0.00038 + u * reach),
        z: q.z + 0.000787 + 0.00217 * u,
      }));
    }
  }
  const irisRadius =
    (elder ? 0.00541 : female ? 0.00605 : 0.00573) *
    (0.988 + 0.022 * variation);
  const center = side * (eyeX - 0.000204);
  const pigment = commuter ? 0xff3118 : wedding ? 0xe9ad56 : 0x583523;
  const iris = (
    radius: number,
    color: number,
    material: number,
    d: number,
    dx = 0,
    dy = 0,
  ) => {
    m.patch(
      gaze,
      color,
      material,
      18,
      4,
      (u, t) => {
        const a = u * tau;
        const x = center + dx + radius * t * Math.sin(a);
        const v = clamp((Math.abs(x) - eyeX) / eyeSpan, -1, 1);
        const bottom = lid(v, 0).y;
        const top = lid(v, 1).y;
        const y = clamp(
          pupilY + 0.00032 + dy + radius * t * Math.cos(a),
          bottom + 0.00019,
          top - 0.000127,
        );
        const h = front(x, y) + d - 0.00022 * t;
        const glimmer =
          0.91 +
          0.121 * Math.sin(47 * u + 2 * t) +
          0.094 * Math.cos(76 * u + 1.37);
        const shade0 = 0.528 + 0.552 * Math.sin(pi * t) - 0.314 * t ** 5;
        return {
          ...local({ x, y, z: h }),
          shade:
            material === glint
              ? 1
              : glimmer * shade0 * (0.717 - 0.293 * Math.cos(a)),
        };
      },
      true,
    );
  };
  iris(irisRadius, pigment, commuter ? signal : wedding ? ember : eye, 0.00469);
  iris(irisRadius * 0.529, 0x140e0e, eye, 0.00489);
  iris(
    0.000793,
    0xfff1d6,
    commuter ? signal : glint,
    0.00514,
    -0.00191,
    0.00173,
  );
  if (!commuter && !wedding) iris(0.000463, 0xcda683, eye, 0.00519, 0.0013, -0.00174);
}
