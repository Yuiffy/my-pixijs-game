import * as T from "three";
import { paint } from "./art";
import { settled } from "./homecoming";
import type { FamilyYears } from "./pressureYears";

const width = 480;
const height = 308;

// The same gold-on-green open house invitation as on the train home.
// Leave signatures and names to the later paperwork.
function brochure() {
  return paint(width, height, (c, w, h) => {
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
  });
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
  const paper = new T.Mesh(geometry, new T.MeshBasicMaterial({ map: brochure() }));
  paper.visible = false;
  root.add(paper);
  return (a: FamilyYears) => {
    const previous = a.past[1];
    const piece = a.year === 0 ? corner : a.year === 1 ? underBook : settled(previous) ? foot
      : previous === "work" || previous === "left" ? besideForm : null;
    paper.visible = !!piece;
    if (piece) geometry.setDrawRange(piece.start, piece.count);
  };
}
