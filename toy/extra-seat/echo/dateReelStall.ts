import { brush, random, turn, type Page } from "./dateReelPaint";

// Coordinates are the projectionist's chosen still, 960 × 392. Keep the
// bowl silhouetted against open water in the gap between the two figures.
function family(c: Page) {
  const { oval, box, line, polygon, gradient } = brush(c);
  const ink = "#492f2f";
  const hand = gradient(484, 157, 557, 210, "#ffe7ae", "#edab72", "#b9654f");
  const cloth = gradient(440, 176, 573, 207, "#f4d388", "#c9644f", "#80403b");
  c.lineCap = "round";
  c.lineJoin = "round";

  // Schoolbag, scuffed shoes and the little striped shirt.
  oval("#422a33aa", 696, 358, 75, 9, -0.06);
  for (const s of [-1, 1]) {
    const x = 687 + s * 18;
    line("#c77851", 14, x, 292, x + s * 2, 325, x + s * 7, 350);
    line("#efd798", 15, x + s * 5, 337, x + s * 7, 350);
    oval("#302c39", x - 7 + s * 7, 353, 19, 8);
    line("#ffe3a8", 3, x - 23 + s * 7, 357, x + 9 + s * 7, 357);
  }
  polygon("#293942", 654, 273, 716, 275, 718, 312, 691, 315, 685, 294, 681, 315, 654, 312);
  box("#803527", 701, 226, 39, 63, 11);
  box("#b85838", 719, 244, 25, 37, 6);
  line("#f1ae56", 3, 723, 253, 742, 253);
  polygon("#ffe29d", 657, 216, 682, 211, 703, 219, 713, 244, 718, 282, 650, 282, 653, 241);
  for (let i = 0; i < 5; i++) line("#32817b", 5, 654 - i * 0.38, 233 + i * 10, 706 + i * 2.3, 232 + i * 10);
  line("#93422e", 10, 694, 219, 683, 239, 687, 269, 700, 280);
  line("#f4b568", 2, 692, 219, 681, 240, 685, 269);
  oval("#da8a5e", 675, 193, 29, 32);
  oval("#ffc782", 666, 194, 24, 29, -0.24);
  polygon("#e6a068", 647, 188, 636, 200, 650, 204);
  oval("#2f282e", 679, 178, 37, 27, 0.12);
  polygon(
    "#30282d",
    642,
    180,
    642,
    192,
    655,
    179,
    652,
    190,
    669,
    180,
    674,
    197,
    682,
    194,
    692,
    218,
    712,
    201,
    713,
    175,
  );
  oval("#eeac77", 688, 196, 7, 9);
  line(ink, 2, 650, 194, 655, 192, 659, 194);
  line("#a55540", 2, 645, 207, 651, 207, 654, 204);
  line("#ffe1a4", 2, 645, 164, 658, 154, 681, 152);
  line("#df8c61", 13, 680, 235, 650, 252, 617, 221);
  line("#ffd296", 9, 677, 233, 649, 246, 614, 220);
  line("#ffe39c", 21, 680, 233, 671, 240);
  line("#337e76", 5, 668, 228, 680, 244);

  // A silver bun, wire readers, soft cheeks and a cotton blouse.
  oval("#725147", 482, 130, 24, 23);
  oval("#fad5a1", 479, 126, 20, 20);
  oval("#7c5b51", 525, 138, 43, 44);
  oval(gradient(493, 110, 557, 156, "#fff0bb", "#b79377", "#9e6961"), 522, 131, 43, 36, -0.2);
  oval(hand, 533, 147, 31, 33, -0.17);
  polygon("#ecc088", 552, 134, 569, 151, 559, 154);
  polygon("#b68c71", 488, 148, 508, 148, 523, 128, 543, 118, 548, 109, 497, 106);
  oval("#dc8a5f", 506, 149, 9, 11);
  oval("#ffdd8e", 507, 162, 4, 4);
  line("#ffe8ab", 3, 489, 123, 501, 106, 524, 101, 544, 105);
  line("#ffe9b379", 2, 484, 132, 505, 118, 517, 107);
  line("#8c4f41", 2, 518, 137, 525, 134, 532, 136);
  line("#8c4f41", 2, 547, 133, 554, 132, 558, 135);
  for (const x of [528, 554]) {
    oval("#533c39", x, 144, 12, 9);
    oval("#fed994", x, 144, 10, 7);
    line(ink, 2.7, x - 5, 144, x, 142, x + 4, 144);
  }
  line(ink, 2, 510, 139, 517, 143, 518, 143);
  line(ink, 2, 540, 143, 542, 143);
  line("#a55441", 2, 531, 157, 540, 161, 549, 159, 554, 155);
  line("#b25e44", 1.35, 520, 156, 525, 161, 529, 162);
  line("#ffce85", 13, 519, 169, 515, 186);
  polygon(cloth, 467, 238, 461, 197, 480, 174, 502, 169, 517, 182, 529, 172, 557, 181, 575, 207, 567, 245);
  for (let i = 0; i < 21; i++) {
    const x = 479 + (i % 7) * 12;
    const y = 185 + Math.floor(i / 7) * 16 + (i % 2) * 4;
    oval("#ffdc89", x, y, 2.5, 2.2);
    line("#693b35", 1.6, x, y + 3, x + 2, y + 6);
  }
  polygon("#245654", 486, 238, 491, 176, 500, 172, 505, 198, 539, 197, 541, 177, 550, 180, 555, 239);
  line("#f0b56b", 2, 504, 199, 538, 198);
  line("#954632", 19, 556, 201, 576, 225, 610, 216);
  line("#f7be7a", 14, 555, 198, 576, 221, 609, 213);
  oval("#f9c087", 611, 214, 13, 8);
  line("#fbd597", 4, 604, 216, 614, 212, 623, 212);
  line("#9c4636", 25, 553, 194, 562, 206);
  line("#db7453", 20, 550, 190, 559, 201);
  line("#ffda8a", 4, 551, 209, 571, 196);

  // A long-handled ladle and the thin blue band on the bowl.
  line("#5e3d32", 5, 467, 217, 545, 201);
  line("#e3815b", 24, 477, 191, 467, 213);
  line("#ffd397", 5, 456, 208, 477, 211);
  line("#f6b67d", 14, 470, 217, 527, 202);
  line("#51403d", 4, 509, 194, 591, 181);
  line("#ffdfa2", 2, 509, 192, 591, 179);
  oval("#f5ba78", 529, 196, 10, 8);
  oval("#6b4538", 590, 184, 17, 7, 0.4);
  oval("#ffde93", 590, 181, 15, 4, 0.4);
  line("#c99343", 4, 602, 187, 605, 199);
  polygon("#fff3cb", 580, 198, 635, 198, 624, 214, 597, 214);
  line("#246469", 3, 585, 203, 630, 203);
  oval("#fef4ca", 607, 198, 28, 4);
  oval("#987537", 607, 198, 23, 2.9);
  oval("#eea368", 626, 216, 9, 6, -0.43);
}

export function sugarCart(c: Page) {
  stallWith(c, family);
}

export function stallWith(c: Page, actors: (c: Page) => void) {
  const { oval, box, line, label, glow, polygon, gradient } = brush(c);
  const iron = "#342d37";
  const r = random(1708);
  c.save();
  c.lineCap = "round";
  oval("#291d31a1", 476, 353, 208, 12, -0.02);
  polygon("#321f365e", 376, 297, 594, 314, 861, 389, 543, 392);
  for (const x of [363, 561]) {
    for (const [radius, w, color] of [
      [42, 9, iron],
      [37, 3, "#b47847"],
      [32, 1, "#e9b769"],
    ] as const) {
      c.beginPath();
      c.arc(x, 313, radius, 0, turn);
      c.strokeStyle = color;
      c.lineWidth = w;
      c.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI) / 9;
      const dx = 35 * Math.cos(a);
      const dy = 35 * Math.sin(a);
      line("#704236", 2, x - dx, 313 - dy, x + dx, 313 + dy);
    }
    oval("#f2b55d", x, 313, 7, 7);
    oval(iron, x, 313, 3, 3);
  }
  box("#3a2430", 341, 77, 8, 191);
  box("#d29b5e", 341, 77, 2.5, 175);
  box("#572e2e", 598, 71, 7, 146);
  box("#e8ae67", 598, 73, 2.6, 135);
  line("#684031", 7, 323, 118, 367, 115, 553, 111, 621, 106);
  actors(c);

  const metal = gradient(354, 0, 447, 0, "#673b2e", "#e29146", "#ffdea6", "#b97951", "#854234", "#c98644");
  box(metal, 354, 183, 93, 50, 7);
  oval("#fee2a2", 400, 184, 48, 12);
  oval("#43342d", 400, 184, 44, 8);
  oval("#907233", 400, 186, 41, 5);
  oval("#c79254", 400, 212, 47, 5);
  line("#70362b", 5, 352, 193, 342, 193, 342, 210, 351, 210);
  for (let i = 0; i < 3; i++) {
    const x = 375 + i * 19;
    c.beginPath();
    c.moveTo(x, 178);
    c.bezierCurveTo(x + 18, 152, x - 21, 163, x + 4, 131 - i * 6);
    c.strokeStyle = "#fff6c784";
    c.lineWidth = 3 + i;
    c.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const y = 219 - i * 6;
    polygon("#fff4cf", 450, y, 493, y, 485, y + 10, 458, y + 10);
    line("#327071", 2, 451, y, 491, y);
  }
  box("#eaad61", 287, 225, 326, 12, 3);
  box("#542734", 304, 234, 300, 76, 3);
  box(gradient(330, 239, 566, 308, "#31786a", "#195255", "#173e44"), 315, 241, 278, 60, 5);
  box("#d8a052", 320, 247, 268, 48, 4);
  box("#205751", 322, 249, 264, 44, 3);
  label("绿 豆 沙", 454, 273, 42, "#fbe5a5");
  for (const x of [339, 566]) {
    oval("#e8a852", x, 270, 7, 7);
    oval("#2b5f50", x, 270, 3, 3);
  }
  box("#51282a", 296, 311, 319, 6, 1);
  line("#ea9551", 2, 294, 229, 603, 229);
  line(iron, 7, 303, 251, 268, 240, 250, 240);
  line("#eeb96a", 2, 253, 237, 269, 237);
  for (let i = 0; i < 140; i++) box("#3b243427", 313 + r() * 282, 241 + r() * 57, 1 + r() * 5, r() * 1.7);
  // A sun-bleached striped canvas, repaired on the edge above the kettle.
  polygon("#74372e", 287, 123, 333, 66, 580, 60, 650, 115, 602, 124, 339, 130);
  for (let i = 0; i < 11; i++) {
    const a = i / 11;
    const b = (i + 1) / 11;
    const x = 286 + 363 * a;
    const odd = i % 2 === 0;
    polygon(
      gradient(
        0,
        66,
        0,
        119,
        ...(odd ? ["#ffae5d", "#bf4c32", "#8e3731"] : ["#fff0b7", "#ffdf92", "#e79758"]),
      ),
      332 + 246 * a,
      59 - 7 * a,
      332 + 246 * b + 1,
      59 - 7 * b,
      x + 34,
      107 - 11 * b,
      x,
      107 - 11 * a,
    );
    box(odd ? "#a34232" : "#f2c77d", x, 106 - 11 * a, 33.4, 13, 2);
    oval(odd ? "#a34232" : "#f2c77d", x + 16.5, 117 - 11 * a, 16.6, 6);
  }
  line("#ffd18a", 4, 288, 106, 648, 95);
  line("#ffdaa0", 2, 334, 58, 580, 51);
  line("#4e3a34", 2, 318, 117, 318, 155);
  glow(318, 162, 47, "#ffb25399");
  oval("#fff0b2", 318, 160, 7, 10);
  box(iron, 313, 148, 10, 6);
  c.restore();
}
