// Reuse the transparent door sheets, including their existing occlusion
// groups. Tape, ribs and paper scraps must not add any separate draw calls.
type Brush = CanvasRenderingContext2D;

export function neighbours(c: Brush, house: number, kind: number) {
  c.save();
  const panel = c.createLinearGradient(53, 0, 331, 0);
  panel.addColorStop(0, "#0910139b");
  panel.addColorStop(0.19, "#13161916");
  panel.addColorStop(0.68, "#130f0900");
  panel.addColorStop(1, "#05080a92");
  c.fillStyle = panel;
  c.fillRect(51, 61, 282, 551);
  const foot = c.createLinearGradient(0, 455, 0, 610);
  foot.addColorStop(0, "#11121300");
  foot.addColorStop(1, "#0b0d12b4");
  c.fillStyle = foot;
  c.fillRect(51, 455, 282, 156);
  c.lineWidth = 4;
  for (const x of [84, 197]) {
    c.strokeStyle = "#11181b97";
    c.strokeRect(x, 476, 104, 113);
    c.strokeStyle = "#b3a68b4c";
    c.strokeRect(x + 3, 479, 104, 113);
  }
  for (const x of [75, 301]) {
    c.fillStyle = "#16171864";
    c.fillRect(x, 227, 6, 217);
    c.fillStyle = "#a7aca537";
    c.fillRect(x + 3, 227, 2, 217);
  }
  if (house === 204 || house === 208) {
    c.translate(house === 204 ? 229 : 147, 166);
    c.scale(0.855, 0.855);
    c.rotate(house === 204 ? -0.081 : 0.09);
    c.fillStyle = "#08131790";
    c.fillRect(-72, -38, 155, 87);
    c.fillStyle = house === 204 ? "#a69879" : "#84958d";
    c.fillRect(-77, -42, 155, 87);
    c.fillStyle = "#48372c";
    c.font = "bold 27px KaiTi,serif";
    c.fillText(house === 204 ? "夜班补觉" : "外卖放门口", 0, -13);
    c.fillStyle = "#753022";
    c.font = "bold 29px KaiTi,serif";
    c.fillText(house === 204 ? "勿敲门" : "谢谢", 0, 18);
    c.rotate(0.045);
    c.fillStyle = "#cfbd8f66";
    c.fillRect(-36, -58, 72, 23);
  } else if (!kind) {
    // Tape from last year's couplet, and the outline of a missing square.
    c.translate(192, 356);
    c.rotate(Math.PI * 0.25 + 0.036);
    c.fillStyle = "#a8947116";
    c.fillRect(-56, -56, 112, 112);
    c.strokeStyle = "#a86e4025";
    c.strokeRect(-56, -56, 112, 112);
    c.fillStyle = "#bb9c5e41";
    c.fillRect(-70, -41, 27, 34);
    c.fillRect(48, 9, 21, 39);
  }
  c.restore();
}

export function oldPaste(c: Brush, house: number) {
  // Tiny torn paper edges on the handles and frame. Deterministic, so the
  // second morning cannot accidentally add clues beside the real changes.
  c.save();
  for (let i = 0; i < 10; i++) {
    const x = (i % 2 ? 347 : 11) + ((house + i * 7) % 16);
    const y = 118 + ((i * 239 + house * 31) % 341);
    c.fillStyle = i % 3 ? "#b7946522" : "#97452c3b";
    c.fillRect(x, y, 7 + (i % 4) * 4, 4 + ((house + i) % 19));
  }
  for (const x of [162, 222]) {
    c.fillStyle = "#b7a179";
    c.beginPath();
    c.arc(x, 97, 2.6, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}
