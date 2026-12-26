import * as T from 'three';
import { Game, weapons } from './game';
import { signatureRole } from './loadout';
import { Actor, actor, names, roster, suiTeam } from './entity';
import { profile } from './crew';
import { headshot, hasModel } from './models';
import { Puppet } from './actors';
import { paint, std, basic, gradient } from './materials';
import { point } from './world';
import { agendas } from './intent';
import { skill } from './industry';
import { services } from './support';
import { terms, opponents } from './hunt';

const pi = Math.PI;
const swatches = ['#fb8c9e', '#83baff', '#49e3da', '#ffb54b', '#fe7460', '#b8affc', '#a4e67c'];
export class Dossier {
  scene = new T.Scene();
  cam = new T.PerspectiveCamera(32, 1, 0.025, 40);
  stand = new T.Group();
  ring = basic('#fc91af');
  rim = new T.DirectionalLight('#ff91aa', 2.7);
  figure?: Puppet;
  body?: Actor;
  group = false;
  showGear = true;
  team: { figure: Puppet; body: Actor }[] = [];
  cursor = 0;
  facing = 0;
  movement = 0;
  constructor(public g: Game) {
    const texture = paint(1024, 512, (c, w, h) => {
      const bg = c.createRadialGradient(w * 0.71, h * 0.53, 7, w * 0.71, h * 0.53, w * 0.6);
      bg.addColorStop(0, '#365565');
      bg.addColorStop(0.45, '#172d3b');
      bg.addColorStop(1, '#071321');
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#99c6d30e';
      for (let y = 0; y < 512; y += 16) for (let x = 0; x < 1024; x += 16) c.strokeRect(x, y, 16, 16);
      c.strokeStyle = '#bedeee30';
      c.lineWidth = 1;
      for (let k = 0; k < 64; k++) {
        const x = w * 0.716 + Math.sin((k * pi) / 32) * 231;
        const y = h * 0.509 + Math.cos((k * pi) / 32) * 231;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(
          x + Math.sin((k * pi) / 32) * (k % 4 ? 4 : 13),
          y + Math.cos((k * pi) / 32) * (k % 4 ? 4 : 13),
        );
        c.stroke();
      }
    });
    this.scene.background = texture;
    this.rim.position.set(1.7, 2, -3.2);
    const warm = new T.DirectionalLight('#fff1e0', 2.76);
    warm.position.set(-1.9, 3.6, 4.2);
    const light = new T.HemisphereLight('#d6eeff', '#f1ad98', 1.33);
    this.scene.add(this.stand, warm, light, this.rim);
    const pad = new T.Mesh(new T.CylinderGeometry(1.19, 1.13, 0.15, 96), std('#253d4c'));
    pad.position.y = -0.08;
    this.stand.add(pad);
    for (const r of [1.04, 1.16, 0.71]) {
      const m = new T.Mesh(new T.RingGeometry(r, r + 0.009, 108), this.ring);
      m.rotation.x = -pi * 0.5;
      m.position.y = 0.004;
      this.stand.add(m);
    }
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map: gradient(),
        color: '#a4d5ff',
        transparent: true,
        opacity: 0.54,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    glow.position.set(0, 1.44, -1.4);
    glow.scale.set(4, 4, 1);
    this.scene.add(glow);
    for (let i = 0; i < 60; i++) {
      const a = (i * pi) / 30;
      const tab = new T.Mesh(new T.BoxGeometry(0.008, 0.01, i % 5 ? 0.037 : 0.086), this.ring);
      tab.position.set(Math.sin(a) * 1.09, 0, Math.cos(a) * 1.09);
      tab.rotation.y = a;
      this.stand.add(tab);
    }
  }
  select(i: number) {
    this.group = false;
    this.team.forEach(({ figure }) => figure.dispose());
    this.team = [];
    this.cursor = (i + roster.length) % roster.length;
    this.figure?.dispose();
    this.figure = undefined;
    this.body = undefined;
    this.facing = 0;
    this.movement = 0;
    this.rim.color.set(this.accent);
    this.ring.color.copy(this.rim.color);
  }
  get role() {
    return roster[this.cursor];
  }
  get accent() {
    return profile(this.role)?.hue || swatches[this.cursor];
  }
  html() {
    const r = this.role;
    const s = this.g.save;
    const count = suiTeam.filter((id) => s.owned.includes(id)).length;
    if (this.group) return `<div class="suiTeam">
      <header><strong>岁己小队</strong><span>${count} / ${suiTeam.length} 已入住</span><button id="backTitle">Esc\u3000返回</button></header>
      <div>${suiTeam.map((id) => `<button data-face="${roster.indexOf(id)}"><b>${names[id]}</b><span>${s.owned.includes(id) ? '✓ 已入住' : '待招募'}\u3000↗</span></button>`).join('')}</div>
      <p>选择干员查看档案 · 可进入免费陪练</p></div>`;
    const gear = signatureRole(r);
    const term = terms(s, r);
    const { accent } = this;
    const cards = roster
      .map(
        (k, j) => `<button data-face="${j}" class="${j === this.cursor ? 'active' : ''}" aria-label="${names[k]}" aria-pressed="${j === this.cursor}" title="${names[k]} · ${agendas[k]} · ${s.owned.includes(k) ? '已入住' : '尚未带回'}" style="--face:${profile(k)?.hue || swatches[j]}"><img src="${headshot(k)}" alt="" draggable="false"><span>${names[k]}</span>${s.owned.includes(k) ? '<b>✓</b>' : ''}</button>`,
      )
      .join('');
    return `<div class="dossier" style="--hue:${accent}"><small>02\u3000/\u3000双向追猎\u3000\u3000\u3000\u3000${String(this.cursor + 1).padStart(2, '0')} / ${roster.length}</small>
    <div class="fileHeading"><h2>${names[r]}</h2><div class="rank">${agendas[r]}\u3000${'★'.repeat(term.rank + 1)}</div></div>
    <p class="facts">${s.owned.includes(r) ? '已入住' : '待招募'}\u3000·\u3000擅长${skill[r]}\u3000·\u3000支援技「${services[r]!.name}」</p>
    <p class="brief">${opponents[r]}</p>
    <div class="prize"><small>悬赏</small><strong>${term.ore}</strong> 矿石\u3000<strong>${term.alloy}</strong> 合金\u3000·\u3000完成 ${term.wins} 次</div>
    <p class="tip">${suiTeam.includes(r) && r !== 'sui' ? '五人同场 · 点名目标每 10 秒报告位置，105 秒后撤离。' : '每 10 秒互报位置。对方 105 秒后会撤离。若被抢走，追踪押送者。'}</p>
    <div class="faces">${cards}</div>
    <div class="actions"><button id="accept" class="primary">追猎 ${names[r]}\u3000↗</button><button id="spar">免费陪练</button><button id="backTitle">Esc\u3000返回</button></div></div>
    ${
      suiTeam.includes(r)
        ? `<div class="suiLooks" role="group" aria-label="岁己小队"><button id="allSui">小队 · ${count}/${suiTeam.length}</button>${suiTeam
            .map(
              (id) => `<button data-face="${roster.indexOf(id)}" aria-pressed="${r === id}"><img alt="" draggable="false" src="${headshot(id)}"><span>${names[id]}</span><small>${s.owned.includes(id) ? '已入住' : '待招募'}</small></button>`,
            )
            .join('')}</div>`
        : ''
    }
    ${gear !== null ? `<button id="showSignature" aria-pressed="${this.showGear}" style="--tag:${accent}">${weapons[gear]}\u3000${this.showGear ? '收起' : '展示'}</button>` : ''}
    <div class="spinInfo">←\u3000→\u3000切换干员\u3000\u3000拖动旋转</div>`;
  }
  render(renderer: T.WebGLRenderer, dt: number) {
    this.stand.scale.set(this.group ? 1.94 : 1, 1, this.group ? 1.94 : 1);
    if (this.group) {
      const aspect = window.innerWidth / window.innerHeight;
      const time = performance.now() * 0.001;
      this.cam.clearViewOffset();
      this.cam.aspect = aspect;
      this.cam.position.set(0, 1.24, Math.max(5.25, 7.72 / aspect));
      this.cam.lookAt(0, 0.91, 0);
      this.cam.updateProjectionMatrix();
      if (!this.team.length && suiTeam.every(hasModel)) {
        this.team = suiTeam.map((id, i) => {
          const figure = new Puppet(this.scene, id);
          figure.indoor = true;
          figure.yaw = pi;
          return { figure, body: actor(id, point((i - 2) * 0.85, 0), i + 2) };
        });
      }
      this.team.forEach(({ figure, body }, i) => {
        body.yaw = pi + (i - 2) * 0.13 + Math.sin(time * 0.74 + i) * 0.08;
        figure.update(body, time + i, dt);
        figure.arm.visible = false;
        figure.offhand.visible = false;
      });
      renderer.render(this.scene, this.cam);
      return;
    }
    if (this.figure?.outdated) {
      this.figure.dispose();
      this.figure = undefined;
    }
    if (!this.figure && hasModel(this.role)) {
      this.figure = new Puppet(this.scene, this.role);
      this.figure.indoor = true;
      this.figure.yaw = pi;
      this.body = actor(this.role, point(0, 0), 2);
    }
    const gear = signatureRole(this.role);
    const wield = gear !== null && this.showGear;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.cam.aspect = w / h;
    this.cam.setViewOffset(w, h, -w * 0.218, 0, w, h);
    this.cam.position.set(0, 1.36, Math.max(4.16, (3.91 / this.cam.aspect) * 1.22) * (wield ? 1.1 : 1));
    this.cam.lookAt(0, 0.92, 0);
    this.cam.updateProjectionMatrix();
    const time = performance.now() * 0.001;
    this.facing += this.movement * dt;
    this.movement *= Math.exp(-5.5 * dt);
    if (this.body && this.figure) {
      this.body.yaw = pi + 0.18 + Math.sin(time * 0.82) * 0.31 + this.facing;
      this.body.weapon = gear ?? 0;
      this.figure.indoor = !wield;
      this.figure.update(this.body, time, dt);
      if (!wield) {
        this.figure.arm.visible = false;
        this.figure.offhand.visible = false;
      }
    }
    this.stand.rotation.y = time * 0.08;
    renderer.render(this.scene, this.cam);
  }
}
