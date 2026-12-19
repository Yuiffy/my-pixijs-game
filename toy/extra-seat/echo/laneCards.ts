import * as T from "three";
import { paint } from "./art";

// Printed signs and menu cards are opaque and immobile. Pack each room's
// cards together once, at a resolution proportional to their physical size.
// Dynamic screens and transparent displays have their own parents.
export function fuseCards(parent: T.Group) {
  const cards = parent.children.filter(
    (child): child is T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> => child instanceof T.Mesh &&
      child.geometry instanceof T.PlaneGeometry &&
      child.material instanceof T.MeshBasicMaterial &&
      !child.material.transparent &&
      child.material.map instanceof T.CanvasTexture,
  );
  if (cards.length < 3) return;
  type Sheet = { image: HTMLCanvasElement; x: number; y: number; w: number; h: number };
  const sheets = new Map<T.Texture, Sheet>();
  for (const card of cards) {
    const texture = card.material.map!;
    const image = texture.image as HTMLCanvasElement;
    const scale = Math.min(1, Math.max(196, card.geometry.parameters.width * 287) / image.width);
    const entry = sheets.get(texture);
    const w = Math.floor(image.width * scale);
    const h = Math.floor(image.height * scale);
    if (!entry || entry.w < w) sheets.set(texture, { image, x: 0, y: 0, w, h });
  }
  const margins = 7;
  const width = 1856;
  let y = margins;
  let x = margins;
  let row = 0;
  const ordered = Array.from(sheets.values()).sort((a, b) => b.h - a.h);
  for (const page of ordered) {
    if (x + page.w + margins > width) {
      y += row + margins * 2;
      row = 0;
      x = margins;
    }
    page.x = x;
    page.y = y;
    x += page.w + margins * 2;
    row = Math.max(row, page.h);
  }
  const height = y + row + margins;
  const map = paint(width, height, (c) => {
    c.fillStyle = "#233231";
    c.fillRect(0, 0, width, height);
    for (const page of ordered) {
      const { image, x: u, y: v, w, h } = page;
      c.drawImage(image, u, v, w, h);
      // Extend edges into the gutter so distant mip levels never read a
      // high-contrast stripe from a neighbouring sign.
      c.drawImage(image, 0, 0, image.width, 1, u, v - margins, w, margins);
      c.drawImage(image, 0, image.height - 1, image.width, 1, u, v + h, w, margins);
      c.drawImage(image, 0, 0, 1, image.height, u - margins, v, margins, h);
      c.drawImage(image, image.width - 1, 0, 1, image.height, u + w, v, margins, h);
    }
  });
  const point = new T.Vector3();
  const vertices: number[] = [];
  const tint: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  cards.forEach((card, i) => {
    card.updateMatrix();
    const page = sheets.get(card.material.map!)!;
    const { color } = card.material;
    const src = card.geometry.attributes;
    for (let j = 0; j < 4; j++) {
      point.fromBufferAttribute(src.position, j).applyMatrix4(card.matrix);
      vertices.push(point.x, point.y, point.z);
      tint.push(color.r, color.g, color.b);
      uv.push(
        (page.x + src.uv.getX(j) * page.w) / width,
        1 - (page.y + (1 - src.uv.getY(j)) * page.h) / height,
      );
    }
    for (const k of [0, 2, 1, 2, 3, 1]) indices.push(i * 4 + k);
    card.removeFromParent();
    card.geometry.dispose();
  });
  const merged = new T.BufferGeometry();
  merged.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  merged.setAttribute("color", new T.Float32BufferAttribute(tint, 3));
  merged.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  merged.setIndex(indices);
  parent.add(new T.Mesh(merged, new T.MeshBasicMaterial({ map, vertexColors: true })));
}
