import * as T from "three";
import { paint } from "./art";
import { settled } from "./homecoming";
import type { FamilyYears } from "./pressureYears";

const width = 480;
const height = 308;

// The invitation travels from the train to the fruit dish. After the
// second visit it can reappear under the table leg. Only the copy *under*
// the book is annotated, and only if that choice is in this particular save.
function brochure(c: CanvasRenderingContext2D, w: number, h: number, sale: FamilyYears["sale"] = "unknown") {
  c.fillStyle = "#225353";
  c.fillRect(0, 0, w, h);
  c.lineWidth = 4;
  c.strokeStyle = "#dfb472";
  c.strokeRect(12, 12, w - 24, h - 24);
  c.lineWidth = 1.5;
  c.strokeRect(19, 19, w - 38, h - 38);
  c.strokeStyle = "#d9bc83";
  c.fillStyle = "#ceaf769c";
  for (const [x, y] of [[36, 106], [87, 51], [138, 84]]) {
    c.strokeRect(x, y, 46, 213 - y);
    for (let j = y + 8; j < 206; j += 12) c.fillRect(x + 5, j, 35, 3);
  }
  for (let y = 223; y < 269; y += 11) {
    c.beginPath();
    c.moveTo(22, y);
    c.bezierCurveTo(76, y + 28, 136, y - 19, 199, y + 7);
    c.stroke();
  }
  c.textAlign = "center";
  c.fillStyle = "#ffe0a4";
  c.font = "bold 52px SimSun, serif";
  c.fillText("云岸里", 334, 79);
  c.fillRect(233, 103, 201, 3);
  c.font = "bold 83px Georgia, serif";
  c.fillText("1804", 334, 196);
  c.font = "bold 29px SimSun, serif";
  c.fillText("样板间开放", 334, 267);
  c.fillStyle = "#12292d77";
  c.fillRect(209, 0, 4, h);
  c.fillStyle = "#efd6a758";
  c.fillRect(213, 0, 2, h);
  if (sale === "unknown") return;
  c.save();
  c.translate(111, 157);
  c.rotate(sale === "paid" ? -0.147 : 0.103);
  if (sale === "paid") {
    c.fillStyle = "#ebdbb9";
    c.fillRect(-92, -85, 185, 167);
    c.fillStyle = "#ac3826";
    c.strokeStyle = "#ac3826";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(0, -2, 72, 0, Math.PI * 2);
    c.stroke();
    c.font = "bold 46px SimSun, serif";
    c.fillText("定金", 0, -7);
    c.fillText("收讫", 0, 40);
  } else {
    c.fillStyle = "#112d2f91";
    c.fillRect(-80, -82, 170, 179);
    c.fillStyle = "#edd186";
    c.fillRect(-84, -86, 170, 179);
    c.fillStyle = "#f8ebbe94";
    c.fillRect(-51, -104, 104, 34);
    c.fillStyle = "#343437";
    c.font = "bold 46px KaiTi, SimSun, serif";
    c.fillText("初五", 0, -6);
    c.fillText("再去看", 0, 52);
    c.fillStyle = "#aa452b";
    c.fillRect(-51, 5, 104, 5);
  }
  c.restore();
}

type Point = [number, number, number, number, number];

// One persistent mesh. Each visit draws only the physical part of the
// leaflet that can be seen. The book and the form never carry this mesh.
export function saleFlyer(root: T.Group) {
  const positions: number[] = [];
  const uv: number[] = [];
  function face(a: Point, b: Point, c: Point, d?: Point) {
    const start = positions.length / 3;
    for (const [x, y, z, u, v] of d ? [a, b, c, c, b, d] : [a, b, c]) {
      positions.push(x, y, z);
      uv.push(u / width, 1 - v / height);
    }
    return { start, count: d ? 6 : 3 };
  }
  const top = 0.7614;
  // Only the wordless corner under the fruit dish. Its edge stays outside the foot ring.
  const corner = face([1.077, top, 0.698, 0, 137], [1.077, top, 0.591, 0, height], [0.97, top, 0.591, 171, height]);
  const underBook = face(
    [0.949, top, 0.271, 0, 0],
    [0.949, top, 0.079, 0, height],
    [0.649, top, 0.271, width, 0],
    [0.649, top, 0.079, width, height],
  );
  const besideForm = face(
    [0.995, top, 0.376, 0, 0],
    [1.187, top, 0.376, 0, height],
    [0.995, top, 0.076, width, 0],
    [1.187, top, 0.076, width, height],
  );
  // The front leg starts at z=.0345. The folded edge peeks out on this side.
  const foot = face(
    [1.199, 0.0048, 0.034, 208, 96],
    [1.199, 0.0058, -0.055, 208, 238],
    [1.041, 0.0048, 0.034, 461, 96],
    [1.041, 0.0058, -0.055, 461, 238],
  );
  const edge = face(
    [1.199, 0.0058, -0.055, 228, 102],
    [1.199, 0.0002, -0.055, 228, 111],
    [1.041, 0.0058, -0.055, 439, 102],
    [1.041, 0.0002, -0.055, 439, 111],
  );
  foot.count += edge.count;
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  // One texture for all three dinners. Redraw only on a real chapter change.
  const map = paint(width, height, brochure);
  let marked: FamilyYears["sale"] = "unknown";
  const paper = new T.Mesh(geometry, new T.MeshBasicMaterial({ map }));
  paper.visible = false;
  root.add(paper);
  return (a: FamilyYears) => {
    const previous = a.past[1];
    const piece = a.year === 0 ? corner : a.year === 1 ? underBook : settled(previous) ? foot
      : previous === "work" || previous === "left" ? besideForm : null;
    const sale = a.year === 1 ? a.sale : "unknown";
    if (marked !== sale) {
      marked = sale;
      brochure(map.image.getContext("2d")!, width, height, sale);
      map.needsUpdate = true;
    }
    paper.visible = !!piece;
    if (piece) geometry.setDrawRange(piece.start, piece.count);
  };
}
