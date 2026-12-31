import { rainSky } from './street-light';
import { detail } from './mobile-profile';
import { westArch, counters } from './market-plan';
import { inPress } from './lianhua-plan';
import { tastings } from './tastings';
import { fallingPetals } from './blossoms';
import { lampPosts } from './avenues';
import { TerrainFrame } from './relief-mesh';
import { datum } from './relief';
import { excursion } from './voyage-path';
import { shore, underSail } from './river-ground';
import { coveredFood } from './food';
import { inArcade, eaves } from './arcade-plan';
import { inBook } from './book-plan';
import * as T from 'three';
import { Game } from './game';
import { random, point, candidates, solids, Point, clamp } from './world';
import { gradient } from './materials';

// Test the actual roof at the drop, not the floor the player occupies.
// Looking out through an open doorway should still show rain outside.
function underCover(x: number, z: number, y: number) {
  if (z > 152 && underSail(x, z, y)) return true;
  if (z > 37 && z < 81 && y < 2.96 && x > 91 && x < 107) {
    if ((x < 93 && Math.abs(z - 45) < 3.49)
      || (z < 39 && Math.abs(x - 98.45) < 3.49)
      || (z > 79 && Math.abs(x - 103.5) < 3.49)) return true;
  }
  if (x > 178.5 && x < 201.5 && Math.abs(z - 59.5) < 6.4 && y < 8.75) return true;
  if ((inBook(x, z) || (x > -57 && x < -11 && z > -52 && z < -26)) && y < 9) return true;
  if ((inArcade(x, z) && y < eaves) || (coveredFood(x, z) && y < 4.6)) return true;
  for (const s of candidates(x, z)) {
    if (s.y < 1.8 || s.w < 1 || s.d < 1 || s.y + s.h <= y) continue;
    if (Math.abs(x - s.x) < s.w / 2 && Math.abs(z - s.z) < s.d / 2) return true;
  }
  return false;
}
// A single HDR scene pass and a pair of quarter-resolution separable filters.
// This keeps WebGL MSAA and the HUD independent of the glow treatment.
export class Night {
  private sky: ReturnType<typeof rainSky>;
  private terrain = new TerrainFrame();
  private riverFog = new T.Color('#142949');
  screen = new T.Scene();
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  sceneTex = new T.WebGLRenderTarget(32, 32, { type: T.HalfFloatType, samples: 2 });
  a = new T.WebGLRenderTarget(16, 16, { type: T.HalfFloatType, depthBuffer: false });
  b = this.a.clone();
  pass = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial());
  blur = new T.ShaderMaterial({
    uniforms: { src: { value: this.sceneTex.texture }, texel: { value: new T.Vector2() }, first: { value: 1 }, street: { value: 0 } },
    vertexShader: 'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D src;
 uniform vec2 texel;
 uniform float first,street;
 varying vec2 st;
 vec3 pick(vec2 p){
 vec3 c=texture2D(src,p).rgb;
 return first>.5?c*smoothstep(.24+street*.38,.9+street*.19,max(max(c.r,c.g),c.b)):c;
 }
 void main(){
 vec3 g=pick(st)*.227;
 for(int i=1;i<6;i++){
 float n=float(i);
 g+=(pick(st+texel*n)+pick(st-texel*n))*.21*exp(-.15*n*n);
 }
 gl_FragColor=vec4(g,1.);
 }`,
  });
  final = new T.ShaderMaterial({
    uniforms: {
      src: { value: this.sceneTex.texture },
      bloom: { value: this.b.texture },
      tint: { value: new T.Vector3(1, 1, 1) },
      street: { value: 0 },
      px: { value: new T.Vector2() },
    },
    vertexShader: 'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D src,bloom;
 uniform vec3 tint;
 uniform float street;
 uniform vec2 px;
 varying vec2 st;
 void main(){
 vec3 c=texture2D(src,st).rgb;
 vec3 glow=texture2D(bloom,st).rgb;
 float l=dot(c,vec3(.2126,.7152,.0722));
 if(street>.5){
   // A mild contrast-limited sharpening before the display curve. Avoid
   // dark rings on cables, the weapon and bright lettering.
   vec3 avg=.25*(texture2D(src,st+px.xy).rgb+texture2D(src,st-px.xy).rgb+
                 texture2D(src,st+vec2(-px.x,px.y)).rgb+texture2D(src,st+vec2(px.x,-px.y)).rgb);
   vec3 limit=c*.14+.001;
   c+=clamp((c-avg)*.275,-limit,limit);
   c=mix(vec3(l),c,.945);
   c=max(vec3(.002),c-.006)*vec3(.871,.886,.915)+.192*glow;
   // Protect detail down in the blue hour shadows and roll bright lamps
   // towards white. Home and dream use their own original response.
   c=(c*(2.42*c+.225))/(c*(2.15*c+.82)+.19);
   c=min(c,vec3(1.))*tint;
 }else{
 c=mix(vec3(l),c,1.12);
 c=max(vec3(0.),c-.009);
 c=c*vec3(.91,1.,1.12)+.48*glow;
 c=mix(c,c*vec3(1.13,1.,.85),smoothstep(.16,.75,l));
 c=(1.0-exp(-c*1.22))*tint;
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  });
  rain: T.LineSegments<T.BufferGeometry, T.LineBasicMaterial>;
  seeds: Float32Array;
  petals: ReturnType<typeof fallingPetals>;
  drops = new Float32Array(920 * 6);
  lights: T.PointLight[] = [];
  sunrise = new T.Color(0xffc19c);
  hot: { p: Point; color: string; intensity: number }[] = [];
  glows: T.Sprite[] = [];
  constructor(
    public scene: T.Scene,
    public renderer: T.WebGLRenderer,
  ) {
    this.sky = rainSky(scene);
    this.petals = fallingPetals(scene);
    this.pass.frustumCulled = false;
    this.screen.add(this.pass);
    const rng = random(708);
    const g = new T.BufferGeometry();
    this.seeds = Float32Array.from({ length: 920 * 3 }, rng);
    g.setAttribute('position', new T.BufferAttribute(this.drops, 3).setUsage(T.DynamicDrawUsage));
    this.rain = new T.LineSegments(
      g,
      new T.LineBasicMaterial({
        color: '#c6ddff',
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    this.rain.frustumCulled = false;
    scene.add(this.rain);
    const halo = gradient();
    for (const [x, z] of lampPosts) {
      this.hot.push({ p: point(x - Math.sign(x) * 1.6, z, 5.22), color: '#ffe7ba', intensity: 14 });
    }
    for (const s of solids) {
      if (s.type === 'stall') this.hot.push({ p: point(s.x, s.z + 0.44, s.y + 1.7), color: '#ffb65e', intensity: 4.8 });
      if (s.type === 'tree') this.hot.push({ p: point(s.x + 0.34, s.z + 0.34, s.y + 1.02), color: '#ffd090', intensity: 2.5 });
    }
    for (const [x, z] of [
      [-7.1, 21.8],
      [7, 13.4],
      [6.2, -38.5],
      [-35, -39],
      [-27, -31],
      [-15, -43],
    ]) {
      this.hot.push({ p: point(x, z, 3), color: x === 7 ? '#76e5ff' : '#ffb661', intensity: 11 });
    }
    for (const near of [-1, 1]) {
      this.hot.push({ p: point(-1.8, near * 1.8, 3.1), color: '#ff5936', intensity: 6.5 });
      this.hot.push({ p: point(1.84, near * 2.32, 3.55), color: '#ffc488', intensity: 8.4 });
    }
    this.hot.push({ p: point(-88, 86.88, 3.87), color: '#59d5ff', intensity: 12 });
    for (const z of [127, 139, 151]) {
      for (const x of [-90.17, -85.83]) this.hot.push({ p: point(x, z, 11.08), color: '#ffdd92', intensity: 14 });
    }
    for (const z of [130.5, 149.5]) {
      for (const x of [-91.24, -84.76]) this.hot.push({ p: point(x, z, shore(z, x) + 1.78), color: '#ff9633', intensity: 5 });
    }
    for (const z of [87.813, 94.725, 102.712, 108.091]) {
      this.hot.push({ p: point(-26.129, z, 2.3), color: '#ffaf60', intensity: 6.3 });
      if (z < 96) this.hot.push({ p: point(-33.998, z, 2.3), color: '#ff7937', intensity: 7.22 });
    }
    this.hot.push({ p: point(-39.954, 105.42, 2.97), color: '#ffca89', intensity: 12 });
    for (const [x, y, z] of [[-44, 8.1, -15], [-22.633, 3.269, -8.128], [-22.08, 8.036, -12.211],
       [-16.964, 8.328, -18.437], [14.892, 7.829, -14.58], [20.824, 7.717, -18.882], [17.231, 3.687, -16.447]]) {
      this.hot.push({ p: point(x, z, y), color: '#ffd09f', intensity: 7.2 });
    }
    for (const side of [-1, 1]) {
      this.hot.push({ p: point(westArch.x + side * 2.05, westArch.z, 3.76), color: '#ffad5c', intensity: 7.2 });
    }
    for (const { x, z, side } of counters) {
      this.hot.push({ p: point(x + side * 0.87, z, 2.1), color: '#ffda99', intensity: 2.6 });
    }
    for (const stall of tastings) {
      const p = stall.at(0, 1.08);
      this.hot.push({ p: point(p.x, p.z, p.y + 2.479), color: stall.food === 4 ? '#b9fff3' : '#ffd594', intensity: 4.3 });
    }
    for (const z of [-30.51, -35.943, -41.11]) {
      for (const y of [3.528, 7.933]) this.hot.push({ p: point(121.155, z, y), color: '#ffdb96', intensity: 8 });
    }
    for (const x of [15, 22, 29, 40, 47]) {
      this.hot.push({ p: point(x, -111, 5.347), color: '#ffd08e', intensity: 7.4 });
    }
    for (const x of [125, 129, 133]) {
      this.hot.push({ p: point(x, 26.391, x === 129 ? 1.995 : 2.976), color: '#ffad63', intensity: x === 129 ? 7.84 : 4.07 });
    }
    for (const [x, z] of [[125.534, 32.987], [132.868, 32.987], [147.431, 31.237], [143.846, 31.237]]) {
      this.hot.push({ p: point(x, z, 3.128), color: '#ff692e', intensity: 6.48 });
    }
    for (const spot of this.hot) {
      const sprite = new T.Sprite(
        new T.SpriteMaterial({
          map: halo,
          transparent: true,
          blending: T.AdditiveBlending,
          color: spot.color,
          opacity: spot.intensity > 8 ? 0.34 : 0.18,
          depthWrite: false,
        }),
      );
      const { p } = spot;
      sprite.position.set(p.x, p.y, p.z);
      sprite.scale.setScalar(p.y > 4 ? 4.3 : 1.47);
      scene.add(sprite);
      this.glows.push(sprite);
    }
    for (let i = 0; i < 4; i++) {
      const l = new T.PointLight('#ffeacd', 3, 8, 1.63);
      scene.add(l);
      this.lights.push(l);
    }
  }
  size(w: number, h: number) {
    const x = Math.floor(w / 4);
    const y = Math.floor(h / 4);
    this.sceneTex.setSize(w, h);
    this.final.uniforms.px.value.set(0.81 / w, 0.81 / h);
    this.a.setSize(x, y);
    this.b.setSize(x, y);
  }
  weather(g: Game, cam: T.Camera) {
    const t = g.mode === 'title' ? performance.now() / 1000 : g.time;
    const { x, z } = cam.position;
    const y = cam.position.y - datum(x, z);
    const q = detail(g.save.quality);
    const below = y - shore(z, x) < 0.58;
    this.petals(x, z, t, below ? 0 : q);
    const ship = g.deckVisit && excursion(g.time, g.time - g.deckVisit.since);
    const sYaw = ship ? Math.sin(ship.yaw) : 0;
    const cYaw = ship ? Math.cos(ship.yaw) : 1;
    const inside = below || underCover(x, z, y);
    this.rain.visible = !below && q > 0 && !g.outing.role && !g.finale.won;
    if (this.rain.visible) {
      const a = this.drops;
      const s = this.seeds;
      const count = q === 2 ? 920 : 460;
      const density = g.weather === 1 ? 1 : g.weather === 2 ? 0 : 0.38;
      let lines = 0;
      for (let i = 0; i < count * density; i++) {
        const j = i * 3;
        const dt = (t * (0.72 + s[j] * 0.28) + s[j + 1]) % 1;
        const px = x + s[j] * 26 - 13 + dt * 1.5;
        const pz = z + s[j + 2] * 26 - 13;
        const py = cam.position.y + 10 - dt * 16;
        const foot = py - datum(px, pz) - 0.28;
        if (foot < shore(pz, px) || underCover(px, pz, foot)) continue;
        if (ship) {
          const dx = px - ship.x;
          const dz = pz - ship.z;
          if (Math.abs(cYaw * dx - sYaw * dz) < 8 && Math.abs(sYaw * dx + cYaw * dz) < 2.87) continue;
        }
        const k = lines * 6;
        lines++;
        a[k] = px;
        a[k + 1] = py;
        a[k + 2] = pz;
        a[k + 3] = px + 0.028;
        a[k + 4] = py - 0.28;
        a[k + 5] = pz;
      }
      this.rain.geometry.setDrawRange(0, lines * 2);
      this.rain.geometry.attributes.position.needsUpdate = true;
    }
    const multiFloor = inPress(x, z) || (x < -12 && x > -54 && z > -26 && z < -7) || (x > 10 && x < 27 && z > -25 && z < -8);
    const score = (p: Point) => (p.x - x) ** 2 + (p.z - z) ** 2 + (multiFloor ? (p.y - y) ** 2 * 2 : 0);
    const nearest = this.hot
      .filter((s, i) => {
        const near = y - shore(z, x) >= 0.42 && score(s.p) < 160;
        this.glows[i].visible = y - shore(z, x) >= 0.42 && score(s.p) < 2000;
        return near && q !== 0;
      })
      .sort((a, b) => score(a.p) - score(b.p));
    for (let i = 0; i < this.lights.length; i++) {
      const l = this.lights[i];
      const s = nearest[i];
      if (s) {
        l.position.set(s.p.x, s.p.y, s.p.z);
        l.color.set(s.color);
      }
      if (y - shore(z, x) < 0.42) {
        l.position.set(x + Math.sin(i * 1.57) * 6, -1.36, z + Math.cos(i * 1.57) * 6);
        l.color.setHex(i % 2 ? 0x8ddaff : 0xffb15d);
        l.intensity = q === 0 ? 0 : 5.4;
        continue;
      }
      l.intensity = !s || q === 0 ? 0 : s.intensity * clamp((160 - score(s.p)) * 0.009, 0, 1);
    }
    const fog = this.scene.fog as T.FogExp2;
    fog.density = inside ? 0.012 : g.weather === 2 ? 0.035 : g.weather === 1 ? 0.024 : 0.017;
    fog.color.set(g.weather === 2 ? '#536777' : '#2a405b');
    if (ship) {
      const far = clamp((z - 175) / 11, 0, 1);
      const density = g.weather === 2 ? 0.0095 : g.weather === 1 ? 0.0076 : 0.0063;
      fog.density += (density - fog.density) * far;
      fog.color.lerp(this.riverFog, far);
    }
    if (g.outing.role) {
      fog.density = 0.013;
      fog.color.set('#544776');
    } else if (g.finale.wave === 3 && g.mode !== 'title' && z < -136) {
      const chief = g.actors.find(a => a.wave === 3 && a.chief);
      const fraction = chief ? 1 - Math.max(0, chief.hp / chief.max) : 0;
      const dawn = g.finale.won ? 1 : fraction * 0.83;
      fog.density += (0.022 - fog.density) * dawn;
      fog.color.lerp(this.sunrise, dawn);
    }
    this.sky(t, !g.outing.role && g.weather === 1 ? 1 : 0, fog.color);
  }
  render(cam: T.Camera, g: Game, stage = this.scene) {
    if (stage !== this.scene) return this.draw(cam, g, stage);
    this.weather(g, cam);
    this.terrain.project(stage);
    try {
      this.draw(cam, g, stage);
    } finally {
      this.terrain.restore();
    }
  }
  private hdr(g: Game) {
    return detail(g.save.quality) === 2 && this.renderer.extensions.has('EXT_color_buffer_float');
  }
  // Queue the same programs as draw(). In HDR mode the offscreen target
  // changes which shader variants Three will use. Never hold renderer state
  // across an await: the player may back out or switch windows mid-load.
  prime(cam: T.Camera, g: Game, stage = this.scene) {
    const r = this.renderer;
    const previous = r.getRenderTarget();
    const shadows = r.shadowMap.enabled;
    try {
      if (this.hdr(g)) r.setRenderTarget(this.sceneTex);
      r.shadowMap.enabled = stage !== this.scene && detail(g.save.quality) > 0;
      return r.compileAsync(stage, cam);
    } finally {
      r.shadowMap.enabled = shadows;
      r.setRenderTarget(previous);
    }
  }
  private draw(cam:T.Camera, g:Game, stage:T.Scene) {
    const r = this.renderer;
    if (!this.hdr(g)) {
      r.render(stage, cam);
      return;
    }
    const show = (out: T.WebGLRenderTarget | null) => {
      r.setRenderTarget(out);
      r.render(this.screen, this.ortho);
    };
    r.setRenderTarget(this.sceneTex);
    r.render(stage, cam);
    this.pass.material = this.blur;
    const u = this.blur.uniforms;
    this.final.uniforms.street.value = stage === this.scene ? 1 : 0;
    u.street.value = this.final.uniforms.street.value;
    u.src.value = this.sceneTex.texture;
    u.texel.value.set(1 / this.a.width, 0);
    u.first.value = 1;
    show(this.a);
    u.src.value = this.a.texture;
    u.texel.value.set(0, 1 / this.b.height);
    u.first.value = 0;
    show(this.b);
    this.pass.material = this.final;
    show(null);
  }
}
