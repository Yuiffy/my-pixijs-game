import { brush, random, type Page } from "./dateReelPaint";
import { glide, type Water } from "./wharfFilmHarbour";
import { enamel } from "./wharfFilmBowl";
import { seatedShadow } from "./wharfFilmShadow";
import type { WharfShadow } from "./wharf";

function seat(c: Page, x: number, y: number, s: number) {
  const { box, line, oval, gradient, polygon } = brush(c);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  oval("#211932ac", 19, 162, 137, 13, -0.031);
  line("#302136", 16, -54, 7, -55, 138);
  line("#302136", 16, 57, 7, 68, 138);
  for (const sign of [-1, 1]) {
    polygon("#582f34", 62 * sign, 5, 82 * sign, 4, 96 * sign, 167, 74 * sign, 167);
    line("#a95736", 5, 63 * sign, 11, 77 * sign, 159);
  }
  line("#48212c", 13, -70, 104, 80, 104);
  line("#8f4b35", 3, -69, 99, 81, 99);
  box(gradient(-81, 0, 65, 0, "#984130", "#512a35"), -94, 0, 188, 22, 7);
  box(gradient(-94, -22, 0, 4, "#ffbf63", "#ce693e", "#b14332"), -93, -10, 186, 18, 7);
  line("#ffd48a", 2, -84, -8, 80, -8);
  line("#ef975e", 1.7, -65, 2, 22, 1);
  for (const u of [-67, 66]) oval("#412835", u, 14, 3.2, 2.8);
  c.restore();
}

function floorboards(c: Page) {
  const { box, line, gradient } = brush(c);
  box(gradient(0, 473, 0, 721, "#a95746", "#543043", "#261f36"), 0, 473, 1280, 254);
  const r = random(639);
  for (let i = 0; i < 6; i++) {
    const y = 475 + 4 * i * i + 22 * i;
    box("#391e31", 0, y, 1280, 4);
    box("#e683476e", 0, y + 4, 1280, 2);
    for (let j = 0; j < 151; j++) {
      box(
        j % 3 ? "#ffbd7231" : "#33182e55",
        r() * 1280,
        y + 6 + r() * (14 + i * 8),
        r() * 103,
        1 + r() * 2,
      );
    }
  }
  for (let i = 0; i < 5; i++) line("#371e31", 3, 127 + i * 260, 473, -62 + i * 335, 730);
}

function portrait(c: Page, t: number, bite: number, lift: number) {
  const { oval, polygon, line, gradient } = brush(c);
  c.save();
  c.translate(789, 252);
  c.rotate(-bite * 0.085 + lift * 0.29);
  c.translate(-789, -252);
  const breeze = 4 + Math.sin(3.6 * t) * 8;
  const dark = "#2a2336";
  c.beginPath();
  c.moveTo(808, 176);
  c.bezierCurveTo(876, 135, 853, 232, 936, 216 + breeze);
  c.bezierCurveTo(858, 261 + breeze, 848, 203, 819, 208);
  c.fillStyle = dark;
  c.fill();
  line("#8d4c48", 2.1, 847, 182, 869, 202, 895, 220, 924, 221 + breeze);
  line("#211d30", 4, 842, 193, 856, 216, 886, 229, 913, 229 + breeze);
  oval("#d06b47", 828, 182, 10, 16, -0.48);
  oval(dark, 781, 207, 55, 61, 0.13);
  const skin = gradient(728, 183, 789, 245, "#ffdd93", "#eea066", "#ae5450", "#80384b");
  polygon("#a5544e", 768, 235, 799, 222, 815, 270, 788, 283, 769, 260);
  c.beginPath();
  c.moveTo(733, 181);
  c.lineTo(730, 207);
  c.lineTo(717, 221);
  c.lineTo(728, 224);
  c.quadraticCurveTo(731, 256, 748, 257);
  c.bezierCurveTo(779, 257, 806, 233, 806, 209);
  c.quadraticCurveTo(796, 150, 733, 181);
  c.fillStyle = skin;
  c.fill();
  polygon("#fbd08a", 729, 205, 717, 221, 729, 221);
  oval("#f89762", 753, 225, 12, 5, 0.18);
  c.beginPath();
  c.moveTo(722, 191);
  c.bezierCurveTo(739, 140, 800, 139, 824, 178);
  c.lineTo(822, 233);
  c.lineTo(796, 240);
  c.lineTo(788, 212);
  c.quadraticCurveTo(766, 201, 763, 175);
  c.quadraticCurveTo(745, 193, 722, 191);
  c.fillStyle = dark;
  c.fill();
  polygon(dark, 763, 168, 744, 195, 765, 184, 778, 200, 783, 183);
  oval("#cd745d", 787, 219, 9, 13, -0.25);
  line("#ffae74", 2.7, 781, 215, 788, 211, 792, 217);
  oval("#ffe8b7", 788, 235, 3.3, 4);
  line("#ffd190", 3.6, 725, 184, 739, 164, 760, 154, 777, 152, 795, 154);
  line("#bd6961", 2.3, 734, 183, 744, 175, 758, 168);
  line("#ad6268", 1.7, 774, 166, 796, 169, 815, 184);
  line("#8e4842", 3.4, 737, 198, 747, 196, 757, 199);
  const blink = glide(t, 1.67, 1.91) - glide(t, 2.32, 2.57) + glide(t, 5.43, 5.62) - glide(t, 5.71, 5.89);
  line("#3b2a35", 3.6, 736, 208, 744, 206 + 4 * blink, 752, 208);
  if (blink < 0.74) {
    oval("#382535", 741 + lift * 1.4, 210, 3.1, 3.8 * (1 - blink));
    oval("#ffd391", 740, 209, 1.2, 1.2);
  }
  line("#743945", 3.5, 730, 235 - bite * 1.9, 737, 236, 744, 235 - lift * 2);
  line("#ffcf85", 1.7, 732, 239, 738, 239);
  c.restore();
}

// The striped cuff and worn red shoulder bag echo the child at the cart.
// After tasting a spoonful the shoulders settle, then the chin lifts.
function woman(c: Page, t: number) {
  const { line, box, oval, gradient, polygon } = brush(c);
  const lift = glide(t, 3.81, 6.34);
  const bite = glide(t, 0.52, 1.92) - glide(t, 2.32, 3.56);
  const relax = glide(t, 2.53, 4.61);
  seat(c, 841, 479, 1.022);
  oval("#271c31ae", 661, 662, 161, 15, 0.052);
  for (const [x, y] of [
    [609, 610],
    [668, 645],
  ]) {
    line("#2b2339", 62, 823, 447, x - 12, 447, x, y);
    line("#6d4352", 5, x - 27, 482, x - 15, y - 18);
    line("#c07655", 24, x, y - 23, x - 4, y + 16);
    oval("#271f2e", x - 22, y + 18, 47, 15, -0.065);
    line("#c5835c", 4.6, x - 67, y + 25, x + 16, y + 27);
    line("#edbb87", 3, x - 37, y + 11, x - 29, y + 15);
  }
  const jacket = gradient(735, 236, 857, 442, "#eec584", "#537674", "#29535a", "#253343");
  c.save();
  c.translate(22 * relax, 8 * relax + 2 * Math.sin(2 * t));
  polygon(jacket, 741, 421, 748, 291, 775, 246, 801, 245, 843, 267, 866, 302, 878, 429, 861, 462, 744, 449);
  line("#395260", 5, 749, 402, 818, 419, 859, 408);
  line("#713545", 15, 831, 272, 853, 311, 875, 413);
  line("#f2a658", 3, 826, 272, 848, 313, 870, 412);
  box("#76333a", 827, 367, 94, 83, 17);
  box("#ae4935", 830, 371, 90, 38, 11);
  line("#ee9b56", 2.8, 837, 384, 906, 382);
  box("#db9a53", 874, 402, 14, 16, 3);
  portrait(c, t, bite, lift);
  polygon("#d6b684", 768, 256, 789, 274, 811, 248, 823, 257, 799, 290, 789, 280, 775, 292);
  c.restore();
  const bx = 659 + 23 * relax;
  const by = 343 + 34 * relax - 16 * bite;
  const sx = bx + 13 + 63 * bite;
  const sy = by + 1 - (by - 232) * bite;
  // Far hand turns the spoon, near hand cradles the base of the bowl.
  line("#914747", 29, 781, 286, 751, 377, 709 + 49 * bite, sy + 18);
  line("#dc8056", 20, 781, 289, 749, 371, 708 + 49 * bite, sy + 18);
  line("#ffe0a5", 6, sx, sy, sx + 56 - 18 * bite, sy + 18);
  oval("#e3bf86", sx - 3, sy, 13, 6, 0.08);
  oval("#977640", sx - 3, sy - 2, 10, 3, 0.05);
  oval("#d88157", sx + 34 - 11 * bite, sy + 14, 14, 11, 0.21);
  line("#834041", 39, 812 + 15 * relax, 291, 805 + 17 * relax, 398, bx + 5, by + 28);
  line("#de895f", 28, 813 + 15 * relax, 299, 802 + 17 * relax, 393, bx + 6, by + 28);
  line("#fdbc80", 4, bx + 17, by + 19, 798 + 20 * relax, 383);
  oval("#eb9560", bx + 6, by + 30, 33, 12);
  enamel(c, bx, by, 1.62);
  oval("#ef9d68", bx + 31, by + 21, 14, 6, -0.47);
  for (let i = 0; i < 3; i++) line("#a8574c", 1.9, bx - 21, by + 29 + i * 3, bx + 2, by + 29 + i * 3);
  line("#293442", 14, bx + 64, by + 21, bx + 58, by + 45);
  oval("#efbb7e", bx + 62, by + 32, 8.4, 12, 0.21);
  line("#375e64", 56, 811 + 19 * relax, 295, 813 + 21 * relax, 344);
  for (let j = 0; j < 2; j++) line("#f0d39c", 6, 786 + 21 * relax, 326 + j * 12, 841 + 21 * relax, 322 + j * 12);
  line("#eab977", 2.6, 785 + 21 * relax, 310, 794 + 21 * relax, 290, 806 + 21 * relax, 286);
}

function worker(c: Page, t: number) {
  const { oval, line, box, polygon, gradient } = brush(c);
  seat(c, 1092, 478, 0.84);
  c.save();
  c.translate(1092, 478);
  c.scale(0.86, 0.86);
  oval("#211c2fa6", -84, 171, 144, 16);
  for (let i = 0; i < 2; i++) {
    const x = -111 + i * 62;
    line("#272034", 56, 19, -30, x, -38, x - 24, 132);
    line("#654051", 4, x - 29, 9, x - 44, 121);
    oval("#271e31", x - 42, 148, 45, 15);
    line("#be6b4a", 4, x - 78, 156, x - 4, 156);
  }
  polygon(
    gradient(-53, -234, 31, -17, "#d88d57", "#824446", "#3c2b40"),
    -57,
    -39,
    -61,
    -179,
    -32,
    -232,
    19,
    -230,
    58,
    -184,
    64,
    -24,
  );
  const wind = Math.sin(4.08 * t);
  line("#ad6047", 36, -17, -212, -13, -259);
  c.save();
  c.translate(-20, -249);
  c.rotate(-0.12 + 0.15 * glide(t, 3.4, 5.7));
  oval("#c06e4c", -8, -21, 40, 49, -0.12);
  polygon("#f7a95a", -43, -22, -54, -7, -41, -4);
  oval("#251f33", 0, -52, 47, 33);
  box("#251f33", 3, -54, 39, 62, 17);
  polygon("#36324a", -93, -33, -52, -49, -48, -73, -24, -87, 29, -83, 48, -59, 47, -41);
  line("#ec9858", 3, -88, -35, -55, -46, -45, -72, -20, -85);
  line("#422431", 3, -42, -19, -32, -20, -27, -19);
  line("#703e38", 3, -37, 6, -26, 6, -23, 5);
  oval("#dd8053", 6, -15, 8, 10);
  c.restore();
  // The towel lifts in the same breeze as her hair. The fan catches the
  // light edge-on at each turn of the hand.
  line("#e2ad76", 20, -36, -224, -44, -147);
  line("#e9be7a", 24, 17, -225, 13, -168, 40 + 6 * wind, -115);
  line("#814f53", 5, 21 + 6 * wind, -119, 43 + 6 * wind, -130);
  line("#a15b47", 26, -34, -177, -63, -91, -129, -95);
  box("#4b4b52", -153, -117, 107, 39, 11);
  box("#d8945c", -160, -123, 120, 13, 5);
  oval("#ffe3a1", -106, -125, 55, 6);
  line("#8c4642", 33, 37, -188, 44, -86, -30, -112);
  line("#bd6c48", 23, 41, -134, 40, -89, -27, -116);
  c.save();
  c.translate(-29, -115);
  c.rotate(-0.81 + wind * 0.49);
  line("#e0a251", 7, 0, 18, 0, -68);
  const width = 40 + 11 * Math.sin(t * 4.08 + 0.82);
  oval("#cc8248", 0, -87, width, 59);
  oval("#e5b364", 0, -87, width - 4, 55);
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.441;
    line("#a46141", 1.7, 0, -35, width * 0.91 * Math.sin(a), -89 - 48 * Math.cos(a));
  }
  c.restore();
  oval("#ce7550", -30, -116, 17, 12);
  c.restore();
}

function shade(c: Page, t: number) {
  const { oval, line, glow, box } = brush(c);
  const r = random(796);
  c.save();
  c.translate(0, Math.sin(t * 2) * 1.3);
  line("#242238", 15, 1322, 0, 1182, 56, 962, 41, 807, -41);
  line("#252136", 7, 1230, 34, 1082, 85, 964, 64);
  for (let i = 0; i < 184; i++) {
    const u = r();
    const x = 781 + 512 * u;
    const y = -65 + Math.sin(u * 2.953) * 139 * r();
    const tilt = 0.95 * Math.sin(2 * t + 9 * u) + r();
    oval(i % 3 ? "#212335" : "#34263a", x + 4 * tilt, y, 6 + r() * 9, 19 + r() * 26, tilt);
  }
  c.restore();
  const on = glide(t, 3.2, 4.11);
  c.save();
  c.translate(1040, 57);
  c.rotate(0.04 * Math.sin(2 * t));
  line("#302539", 3, 0, 0, 0, 72);
  box("#252137", -12, 53, 24, 26, 5);
  oval("#b56848", 0, 84, 16, 21);
  c.globalAlpha = on;
  glow(0, 85, 132, "#f98e53c7");
  glow(0, 85, 52, "#ffbf61ec");
  oval("#fff5b3", 0, 85, 16, 21);
  c.restore();
}

export function evening(c: Page, t: number, river: Water, shadow?: WharfShadow) {
  const out = glide(t, 0.18, 6.62);
  const zoom = 2.08 - 1.08 * out;
  c.save();
  c.translate(640, 360);
  c.scale(zoom, zoom);
  c.translate(-598.1 - 41.9 * out, -328 - 32 * out);
  c.lineJoin = "round";
  c.lineCap = "round";
  river(c, t + 15.84, 0.001 + 0.999 * glide(t, 0.2, 7.34));
  floorboards(c);
  const { line, box, glow } = brush(c);
  for (const x of [61, 619, 1219]) {
    box("#342338", x, 370, 18, 115, 6);
    line("#ef9455", 2, x + 1, 374, x + 1, 465);
  }
  line("#532e3c", 7, 0, 391, 1280, 391);
  line("#e29d6a", 2, 0, 388, 1280, 388);
  seat(c, 352, 484, 1.046);
  if (shadow?.seat) seatedShadow(c, shadow, t);
  shade(c, t);
  worker(c, t);
  woman(c, t);
  glow(281, 206, 253, "#ffc16227");
  for (let i = 0; i < 27; i++) {
    const x = 27 + i * 12;
    line(
      i % 3 ? "#202233" : "#332439",
      4,
      x,
      728,
      x + Math.sin(t * 2 + i) * 4 + Math.cos(i * 13) * 31,
      690 - 31 * Math.sin(i),
    );
  }
  c.restore();
}
