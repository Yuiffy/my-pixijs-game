import { isBasement } from './river-ground';
import * as T from 'three';
import { mines, landings, entries } from './tunnel';
import { lifts } from './excavation';
import { Point, range, visible } from './world';
import { basic, box, std, sign, blob } from './materials';
import type { Game } from './game';

type Mark = (p: Point, y: number, t: string, c: string) => void;
export class Works {
  rigs: T.Group[] = [];
  blades: T.Group[] = [];
  doors: T.Group[] = [];
  band = new T.Mesh(
    new T.RingGeometry(9.54, 9.68, 80),
    new T.MeshBasicMaterial({ color: '#ffc245', transparent: true, opacity: 0.86, side: T.DoubleSide }),
  );
  constructor(public scene: T.Scene) {
    const metal = std('#353e47');
    const body = std('#c75119');
    const edge = basic('#ffc55f');
    const steel = std('#8496a0');
    const mint = basic('#60ffe3');
    const label = basic('#fff', sign('深 层 矿 站', '#ffdc8a', '#33291c', 640, 162));
    this.band.rotation.x = -Math.PI / 2;
    this.band.visible = false;
    scene.add(this.band);
    for (const p of mines) {
      const g = new T.Group();
      const head = new T.Group();
      g.add(head);
      scene.add(g);
      g.position.set(p.x + 1.97, p.y, p.z);
      g.visible = false;
      for (const side of [-1, 1]) {
        box(g, metal, side * 0.782, 1.84, 0, 0.27, 3.68, 0.51);
        box(g, edge, side * 0.866, 2.3, 0, 0.141, 1.21, 0.556);
        box(g, body, 0, 0.304, 0.86 * side, 1.91, 0.61, 0.33);
        box(g, metal, 0, 3.24, 0.47 * side, 2.1, 0.68, 0.37);
        box(g, label, 0, 3.26, 0.672 * side, 1.9, 0.485, 0.047).rotation.y = side === 1 ? 0 : Math.PI;
      }
      box(g, body, 0, 3.17, 0, 1.82, 1.09, 1.21);
      box(g, edge, 0, 3.74, 0, 1.56, 0.08, 1.16);
      const shaft = new T.Mesh(new T.CylinderGeometry(0.246, 0.23, 2.8, 16), steel);
      shaft.position.y = 1.91;
      head.add(shaft);
      for (let i = 0; i < 24; i++) {
        const f = i * 0.59;
        box(
          head,
          i % 6 ? metal : edge,
          Math.sin(f) * 0.323,
          0.25 + i * 0.083,
          Math.cos(f) * 0.323,
          0.49,
          0.157,
          0.28,
        ).rotation.y = f;
      }
      blob(g, '#ff9132', 6, 6, 0.61, true).position.y = 0.04;
      this.rigs.push(g);
      this.blades.push(head);
    }
    const arrow = basic('#fff', sign('百 货 货 梯', '#153a3b', '#73ffcf', 512, 148));
    for (const p of lifts) {
      const g = new T.Group();
      this.doors.push(g);
      scene.add(g);
      g.visible = false;
      g.position.set(p.x, p.y, p.z);
      box(g, metal, 0, 0.024, 0, 3.64, 0.06, 3.71);
      for (const i of [-1, 1]) {
        box(g, mint, 1.72 * i, 0.081, 0, 0.08, 0.068, 3.58);
        box(g, mint, 0, 0.081, 1.74 * i, 3.55, 0.068, 0.071);
        box(g, steel, -1.71, 1.58, 1.74 * i, 0.187, 3.17, 0.18);
      }
      box(g, arrow, -1.71, 3.19, 0, 3.46, 0.69, 0.175).rotation.y = Math.PI / 2;
    }
  }
  update(g: Game, mark: Mark) {
    const p = g.player;
    const d = g.dig;
    this.band.visible = d.site >= 0 && isBasement(p) && !g.dream;
    if (this.band.visible) {
      const m = mines[d.site];
      this.band.position.set(m.x, m.y + 0.084, m.z);
    }
    this.rigs.forEach((r, i) => {
      const q = mines[i];
      const active = d.site === i;
      r.visible = p.y < 0.1 && range(p, q) < 61 && !g.dream;
      this.blades[i].rotation.y = d.elapsed * 8 + (active ? g.time * 2 : 0);
      this.blades[i].position.y = active && !d.stopped && d.cycles[i] < 3 ? 0.137 * Math.cos(d.elapsed * 12) : 0;
      if (!d.used[i] && r.visible && range(p, q) < 33 && visible(p, q)) mark(q, 3.91, `◆ ${q.name}${active ? ` ${d.cycles[i]}/3` : ''}`, 'goal');
    });
    this.doors.forEach((m, i) => {
      const q = lifts[i];
      m.visible = !!g.save.deep && !g.dream && range(p, q) < 45;
      if (m.visible && range(p, q) < 28 && visible(p, q)) mark(q, 3.74, `↕ ${q.name}`, 'gate');
    });
    if (g.dream) return;
    // The street now has several paired vestibules. A single nearby label
    // stays legible on approach. Physical signs handle the other directions.
    const lower = isBasement(p);
    const nearest = lower ? landings : entries;
    let best = lower ? 13 : 15;
    let gate;
    for (const q of nearest) {
      const gap = range(p, q);
      if (gap < best && visible(p, q)) {
        best = gap;
        gate = q;
      }
    }
    if (gate) mark(gate, lower ? 3.45 : 4.25, `${lower ? '↑' : '↓'} ${gate.name}`, 'gate');
  }
}
