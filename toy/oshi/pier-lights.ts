import { kit } from './equipment';
import { offset } from './district';
import { piers, slips } from './voyage';
import type { Game } from './game';
import * as T from 'three';
import { basic, box, paint, blob } from './materials';

function screen(text: string, status: string, band: string) {
  return basic('#fff', paint(416, 192, (c, w, h) => {
    c.fillStyle = '#082637'; c.fillRect(0, 0, w, h);
    c.fillStyle = band;
    c.fillRect(0, 0, w, 9);
    c.fillStyle = '#0e4858';
    c.fillRect(0, 127, w, 65);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 78px Microsoft YaHei, sans-serif';
    c.fillStyle = '#fff7d2'; c.fillText(text, w / 2, 75, w - 23);
    c.font = 'bold 33px Microsoft YaHei, sans-serif';
    c.fillStyle = band; c.fillText(status, w / 2, 160, w - 24);
  }));
}

// Quays and ticket dispensers share the same chassis and card slot.
// Keep one render root per site. TerrainFrame applies the local height to
// city machines, while the quays inherit the river's waterline.
function terminal(standby: T.MeshBasicMaterial) {
  const stand = new T.Group();
  const surfaces: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>[] = [];
  const iris = basic('#8bfbe9');
  const ink = '#112f40';
  const brass = '#ebb449';
  const face = '#296578';
  const rim = '#bcceca';
  const metal = kit();
  function part(x: number, y: number, z: number, w: number, h: number, d: number, m: string) {
    metal.panel(m, x, y, z, w, h, d);
  }
  const statusFace = new T.PlaneGeometry(1.077, 0.511);
  part(0, 0.077, 0, 1.26, 0.15, 0.73, ink);
  part(0, 0.483, 0, 1.094, 0.797, 0.577, face);
  part(0, 0.889, 0, 1.225, 0.07, 0.73, brass);
  part(0, 1.337, 0, 1.176, 0.859, 0.625, ink);
  part(0, 1.758, 0, 1.26, 0.047, 0.73, rim);
  box(stand, iris, 0, 1.814, 0, 1.26, 0.055, 0.73);
  for (const side of [-1, 1]) {
    const m = new T.Mesh(statusFace, standby);
    m.rotation.y = side > 0 ? 0 : Math.PI;
    m.position.set(0, 1.424, side * 0.32);
    stand.add(m); surfaces.push(m);
    part(0.589 * side, 1.33, 0, 0.042, 0.811, 0.682, rim);
    part(0.523 * side, 0.537, 0, 0.069, 0.658, 0.624, ink);
    part(0, 0.991, side * 0.319, 0.649, 0.099, 0.074, face);
    part(0, 0.996, side * 0.36, 0.578, 0.035, 0.02, ink);
    for (let i = 0; i < 5; i++) part(0, 0.236 + 0.053 * i, side * 0.296, 0.71, 0.021, 0.036, ink);
    metal.panel('#fff3c7', 0.422 * side, 1.017, side * 0.319, 0.097, 0.079, 0.076, 0, true);
  }
  stand.add(metal.done());
  return {
    stand,
    face(material: T.MeshBasicMaterial, color: string) {
      if (surfaces[0].material === material) return;
      for (const mesh of surfaces) mesh.material = material;
      iris.color.set(color);
    },
  };
}

export function dockConsole() {
  const stand = new T.Group();
  const called = screen('正在驶来', '请沿地灯前行', '#ffd07a');
  const berthed = screen('已靠岸', '请前往浮码头', '#84ffdd');
  const standby = screen('呼叫客船', '柳江水上巴士', '#86ffe4');
  const docks = piers.map((p) => {
    const unit = terminal(standby);
    unit.stand.position.set(offset(p.x), 0, p.z);
    stand.add(unit.stand);
    return unit;
  });
  return {
    stand,
    update(arrival?: number) {
      const active = arrival !== undefined && arrival > 0;
      const current = active ? called : arrival === 0 ? berthed : standby;
      for (const unit of docks) unit.face(current, active ? '#ffc769' : '#8bfbe9');
    },
  };
}

export function ticketConsoles(scene: T.Scene) {
  const ready = screen('免费船票', '柳江水上巴士', '#86ffe4');
  const used = screen('已领票', '请前往栈桥', '#ffe381');
  const closed = screen('已发船', '请前往浮码头', '#ffca72');
  const shops = slips.map((p) => {
    const unit = terminal(ready);
    const k = unit.stand;
    k.position.set(offset(p.x), p.y, p.z);
    k.visible = false;
    scene.add(k);
    const light = blob(scene, '#46ffd5', 3.6, 3.6, 0.54, true);
    light.position.set(k.position.x, p.y + 0.045, p.z);
    light.visible = false;
    return { unit, light };
  });
  return (g: Game) => {
    const { called, ticket } = g.boat;
    const mat = called ? closed : ticket ? used : ready;
    for (const { unit, light } of shops) {
      const here = unit.stand.position;
      const near = g.mode !== 'title' && Math.abs(g.player.x - here.x) < 68 && Math.abs(g.player.z - here.z) < 68;
      unit.stand.visible = near;
      light.visible = near && mat === ready;
      if (near) unit.face(mat, mat === ready ? '#86ffe4' : '#ffc769');
    }
  };
}

// A single draw for the two runs of recessed deck lights. The strip
// follows each real walking lane round its cabin, well clear of the pad.
export function deckLights() {
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (const s of [-1, 1]) {
    const route = new T.CatmullRomCurve3([
      new T.Vector3(s * 16, 0.034, 153.672),
      new T.Vector3(s * 16, 0.034, 164.872),
      new T.Vector3(s * 13.469, 0.034, s < 0 ? 171.897 : 167.844),
      new T.Vector3(s * 7.893, 0.034, s < 0 ? 172.815 : 168.295),
      new T.Vector3(s * 4.954, 0.034, s < 0 ? 172.875 : 170.191),
    ]);
    for (let j = 0; j < 18; j++) {
      const t = j / 17;
      const q = route.getPointAt(t);
      const dir = route.getTangentAt(t);
      const start = position.length / 3;
      for (const [v, u] of [[-0.28, -0.16], [-0.28, -0.065], [0, 0.159], [0.28, -0.065], [0.28, -0.16], [0, 0.044]]) {
        position.push(q.x + dir.x * u - dir.z * v, q.y, q.z + dir.z * u + dir.x * v);
        uv.push(t, v);
      }
      for (const k of [0, 1, 5, 1, 2, 5, 5, 2, 3, 3, 4, 5]) index.push(start + k);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setIndex(index);
  geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  const material = new T.ShaderMaterial({
    vertexShader: 'varying float stepId;void main(){stepId=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying float stepId;
      uniform float phase;
      uniform float moored;
      void main(){
        float intensity=pow(fract(stepId*1.35-phase),4.);
        vec3 m=mix(vec3(.98,.59,.12),vec3(.12,.97,.68),moored);
        gl_FragColor=vec4(m*(.22+intensity*1.7),1.);
        #include <colorspace_fragment>
      }`,
    uniforms: { phase: { value: 0 }, moored: { value: 0 } },
    side: T.DoubleSide,
  });
  const lights = new T.Mesh(geometry, material);
  return {
    lights,
    update(t: number, arrival?: number) {
      lights.visible = arrival !== undefined;
      material.uniforms.phase.value = (t * 0.78) % 1;
      material.uniforms.moored.value = arrival === 0 ? 1 : 0;
    },
  };
}
