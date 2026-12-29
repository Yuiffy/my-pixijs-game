import * as T from "three";
import { firstFrame, releaseRoom } from "./firstFrame";
import type { Play } from "./play";
import { clamp } from "./plan";

const vertexShader = `
varying vec2 uv0;
void main(){
  uv0=position.xy*.5+.5;
  gl_Position=vec4(position.xy,0.,1.);
}`;

const depth = `
uniform sampler2D worldDepth;
uniform vec2 px, projection,clip;
varying vec2 uv0;
float metres(vec2 uv){
  float d=texture2D(worldDepth,uv).x;
  return clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
}
vec3 pointAt(vec2 uv) {
  return vec3((uv*2.-1.)*projection,-1.)*metres(uv);
}
float noiseAt(vec2 pixel){
  return fract(52.9829189*fract(dot(pixel,vec2(.06711056,.00583715))));
}`;

// Estimate a visible tangent plane from the closer pair of depth samples.
// This prevents the wall behind a character from contaminating their outline.
const occlusion = `${depth}
vec3 along(vec2 stepUV,vec3 center){
  vec3 a=pointAt(uv0+stepUV)-center;
  vec3 b=center-pointAt(uv0-stepUV);
  return abs(a.z)<abs(b.z)?a:b;
}
void main(){
  vec3 p=pointAt(uv0);
  float d=-p.z;
  if(d>23. || d<.22){
    gl_FragColor=vec4(1.,d,0.,1.);
    return;
  }
  vec3 nor=cross(along(vec2(px.x,0.),p),along(vec2(0.,px.y),p));
  nor*=inversesqrt(max(1.e-14,dot(nor,nor)));
  float radius=clamp(.19+.047*d,.18,.76);
  float bias=.007+.0017*d;
  vec2 footprint=min(.18*vec2(1.),.5*radius/(d*projection));
  float noise=noiseAt(gl_FragCoord.xy);
  float theta=6.283185*noise;
  vec2 dir=vec2(cos(theta),sin(theta));
  float wall=0.;
  for(int j=0;j<14;j++){
    float k=(float(j)+.7)/14.;
    vec2 uv=uv0+dir*(footprint*(.084+.915*k*k));
    vec3 q=pointAt(uv)-p;
    float len=length(q);
    float weight=1.-smoothstep(radius*.33,radius,len);
    wall+=weight*max(0.,(dot(nor,q)-bias)/max(.004,len)-.052);
    dir=mat2(-.737369,.67549,-.67549,-.737369)*dir;
  }
  float visibility=1.-.73*(1.-exp(-.23*wall))*(1.-smoothstep(13.,23.,d));
  gl_FragColor=vec4(visibility,d,0.,1.);
}
`;

// Wide, soft halos are built only from emissive areas. Unlit objects and
// printed signage keep their edges and are never part of the blurred base.
const glowPass = `
uniform sampler2D inputTex;
varying vec2 uv0;
uniform vec2 spread;
uniform float first;
vec3 gatherAt(vec2 x){
  vec3 color=max(vec3(0.),texture2D(inputTex,x).rgb);
  float v=max(max(color.r,color.g),color.b);
  return first>.5?min(color,vec3(1.73))*smoothstep(.31,.987,v):color;
}
void main(){
  vec2 a=spread;
  vec2 b=vec2(-a.x,a.y);
  vec2 c=vec2(a.x*1.6,0.);
  vec2 d=vec2(0.,a.y*1.6);
  vec3 v=gatherAt(uv0)*4.;
  v+=2.*(gatherAt(uv0+a)+gatherAt(uv0-a)+gatherAt(uv0+b)+gatherAt(uv0-b));
  v+=gatherAt(uv0+c)+gatherAt(uv0-c)+gatherAt(uv0+d)+gatherAt(uv0-d);
  gl_FragColor=vec4(v*.0625,1.);
}
`;
const combine = `${depth}
uniform sampler2D colorTex,contactTex,nearGlow,midGlow,wideGlow;
uniform vec2 quarter;
uniform vec4 grade;
uniform vec3 dream;
uniform float fine;
vec2 weightAt(vec2 uv,float z){
  vec2 sampleData=texture2D(contactTex,uv).rg;
  float w=1./(1.+abs(sampleData.g-z)*(73./(1.+z*.35)));
  return vec2(sampleData.r*w,w);
}
float gatherContact(float d){
  vec2 offset=px*2.2;
  vec2 flip=vec2(-offset.x,offset.y);
  vec2 a=weightAt(uv0,d)*1.94;
  a+=weightAt(uv0+offset,d)+weightAt(uv0-offset,d);
  a+=weightAt(uv0+flip,d)+weightAt(uv0-flip,d);
  a+=weightAt(uv0+vec2(offset.x,0.),d)+weightAt(uv0-vec2(offset.x,0.),d);
  a+=weightAt(uv0+vec2(0.,offset.y),d)+weightAt(uv0-vec2(0.,offset.y),d);
  return (a.x+.045)/(a.y+.045);
}
vec3 scatter(sampler2D map,vec2 distanceUV){
  vec2 b=vec2(-distanceUV.x,distanceUV.y);
  return .25*(texture2D(map,uv0+distanceUV).rgb+texture2D(map,uv0-distanceUV).rgb+
    texture2D(map,uv0+b).rgb+texture2D(map,uv0-b).rgb);
}
// On the non-MSAA path use the near and middle bloom budgets for edge
// samples. Follow the edge rather than softening text in both directions.
float ink(vec3 rgb){ return dot(min(rgb,vec3(1.4)),vec3(.2126,.7152,.0722)); }
vec3 edge(vec3 centre){
  float n=ink(texture2D(colorTex,uv0+vec2(0.,px.y)).rgb);
  float s=ink(texture2D(colorTex,uv0-vec2(0.,px.y)).rgb);
  float e=ink(texture2D(colorTex,uv0+vec2(px.x,0.)).rgb);
  float w=ink(texture2D(colorTex,uv0-vec2(px.x,0.)).rgb);
  vec2 slope=vec2(n-s,w-e);
  float peak=max(max(n,s),max(e,w));
  float strength=max(abs(slope.x),abs(slope.y));
  float threshold=max(.013,peak*.14);
  if(strength<=threshold) return centre;
  vec2 uv=px*.71*slope/strength;
  vec3 along=.5*(texture2D(colorTex,uv0+uv).rgb+texture2D(colorTex,uv0-uv).rgb);
  return mix(centre,along,.54*smoothstep(threshold,threshold*3.2,strength));
}
void main(){
  vec3 c=max(vec3(0.),texture2D(colorTex,uv0).rgb);
  if(fine<.5)c=edge(c);
  if(dream.z>0.) {
    vec2 offset=(uv0-.5)*dream.z*.028;
    c=mix(c,scatter(colorTex,offset),.54*dream.z);
  }
  vec3 light=scatter(wideGlow,quarter*2.41)*.203;
  if(fine>.5) {
    c*=mix(1.,gatherContact(metres(uv0)),.92);
    light+=scatter(nearGlow,quarter*.56)*.098+scatter(midGlow,quarter*1.23)*.132;
  } else {
    light+=texture2D(nearGlow,uv0).rgb*.098+texture2D(midGlow,uv0).rgb*.132;
  }
  c=c*grade.x+light*grade.y;
  float gray=dot(c,vec3(.2126,.7152,.0722));
  float shadow=1.-smoothstep(.023,.347,gray);
  float high=smoothstep(.18,.8,gray);
  c=mix(vec3(gray),c,1.043-.22*grade.z);
  c+=shadow*c*vec3(-.038,.038,.082);
  c+=high*c*vec3(.026,.003,-.034);
  c=mix(c,c*vec3(1.08,.923,.987),grade.z);
  c+=vec3(.36,.41,.47)*dream.x*.081;
  c+=vec3(.025,.012,.002)*grade.w*smoothstep(.01,.26,gray);
  // A gentle highlight shoulder instead of clipping lamps to white.
  vec3 top=max(c-.65,0.);
  c=min(c,.65)+.35*top/(top+.35);
  // Leave the horizon, corners and input angle untouched even when pursued.
  float rim=dot(uv0-.5,uv0-.5);
  c*=1.-rim*(.26+dream.y*.37);
  c+=vec3(.009,.007,.004)*max(0.,.19-gray)*.26;
  c=max(c,vec3(.00002));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(noiseAt(gl_FragCoord.xy)-.5)*(.009+.012*dream.y);
}
`;

export type Quality = "fine" | "balanced" | "light";
const labelFor = (q:Quality) => (q === "fine" ? "精细" : q === "balanced" ? "均衡" : "轻量");

// Shared by the cold title and the live lens. Choosing a lighter first
// frame never needs a throwaway WebGL context or writable file storage.
export function qualityChoice() {
  let choice:Quality = "balanced";
  try {
    const saved = localStorage.getItem("echo.lens");
    if (saved === "light" || saved === "balanced" || saved === "fine") choice = saved;
  } catch { /* File URLs may disable storage. */ }
  return {
    get quality() { return choice; },
    get label() { return labelFor(choice); },
    change() {
      choice = choice === "fine" ? "balanced" : choice === "balanced" ? "light" : "fine";
      try { localStorage.setItem("echo.lens", choice); } catch { /* keep this session */ }
      return choice;
    },
  };
}

export function lens(renderer:T.WebGLRenderer, camera:T.PerspectiveCamera, scene:T.Scene, preference:ReturnType<typeof qualityChoice>) {
  const supported = renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float");
  let quality:Quality = supported ? preference.quality : "light";
  const main = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples: 0,
  });
  const target = () => new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false });
  const ao = target();
  const blooms = [target(), target(), target()];
  const tri = new T.BufferGeometry();
  tri.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const uniforms = {
    worldDepth: { value: main.depthTexture },
    px: { value: new T.Vector2() },
    projection: { value: new T.Vector2() },
    clip: { value: new T.Vector2() },
    colorTex: { value: main.texture },
    contactTex: { value: ao.texture },
    nearGlow: { value: blooms[0].texture },
    midGlow: { value: blooms[1].texture },
    wideGlow: { value: blooms[2].texture },
    quarter: { value: new T.Vector2() },
    grade: { value: new T.Vector4() },
    dream: { value: new T.Vector3() },
    fine: { value: 1 },
  };
  const create = (fragmentShader:string, inputs:Record<string, T.IUniform>) => new T.ShaderMaterial({
    uniforms: inputs, fragmentShader, vertexShader, depthTest: false, depthWrite: false,
  });
  const shade = create(occlusion, uniforms);
  const blend = create(combine, uniforms);
  const blur = blooms.map((_, i) => create(glowPass, {
    inputTex: { value: i ? blooms[i - 1].texture : main.texture },
    first: { value: i ? 0 : 1 },
    spread: { value: new T.Vector2() },
  }));
  const mesh = new T.Mesh(tri, shade);
  mesh.frustumCulled = false;
  const screen = new T.Scene();
  screen.add(mesh);
  const view = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const render = (mat:T.ShaderMaterial, out:T.WebGLRenderTarget | null) => {
    renderer.setRenderTarget(out);
    mesh.material = mat;
    renderer.render(screen, view);
  };
  renderer.info.autoReset = false;
  const size = new T.Vector2();
  function resize() {
    renderer.getDrawingBufferSize(size);
    const w = quality === "light" ? 1 : size.x;
    const h = quality === "light" ? 1 : size.y;
    const samples = quality === "fine" ? Math.min(4, renderer.capabilities.maxSamples) : 0;
    if (main.samples !== samples) { main.dispose(); main.samples = samples }
    main.setSize(w, h);
    // A quality change need not alter the drawing buffer on small screens.
    // Retire the fine-only pass even when width and height stay unchanged.
    const fine = quality === "fine";
    ao.setSize(fine ? Math.ceil(w / 2) : 1, fine ? Math.ceil(h / 2) : 1);
    uniforms.contactTex.value = fine ? ao.texture : main.texture;
    uniforms.px.value.set(1 / w, 1 / h);
    blooms.forEach((v, i) => {
      const k = [3, 7, 15][i];
      v.setSize(Math.ceil(w / k), Math.ceil(h / k));
      blur[i].uniforms.spread.value.set(0.49 / v.width, 0.49 / v.height);
    });
    uniforms.quarter.value.set(1 / blooms[0].width, 1 / blooms[0].height);
    uniforms.fine.value = Number(quality === "fine");
  }
  let filtersReady = false;
  let shadeReady = false;
  let live: "scene" | "passes" | undefined;
  let retirement: number | undefined;
  function cancelRetirement() {
    if (retirement === undefined) return;
    window.clearTimeout(retirement);
    retirement = undefined;
  }
  function wake() {
    cancelRetirement();
    live = quality === "light" ? "scene" : "passes";
  }
  function releasePasses() {
    if (live !== "passes") return;
    live = "scene";
    main.dispose();
    if (quality === "fine") ao.dispose();
    for (const bloom of blooms) bloom.dispose();
  }
  function stillEnding(p: Play) {
    // The early film reaches "end" only after its last shot. The other
    // two films enter "end" while their cameras are still moving.
    return p.mode === "end" && !p.extra &&
      (!!p.story.hours.end || !(p.years ? p.years.rolling : p.echoes.meal.rolling));
  }
  function prepare(set = scene, viewCamera = camera) {
    wake();
    const previous = renderer.getRenderTarget();
    const jobs: Promise<unknown>[] = [];
    try {
      // Programs compiled for a render target have a different output
      // transform to the canvas. Compile each pass in its actual colour space.
      if (quality !== "light") {
        if (!filtersReady) {
          renderer.setRenderTarget(null);
          jobs.push(renderer.compileAsync(new T.Mesh(tri, blend), view, screen));
          renderer.setRenderTarget(blooms[0]);
          jobs.push(renderer.compileAsync(new T.Mesh(tri, blur[0]), view, screen));
          filtersReady = true;
        }
        if (quality === "fine" && !shadeReady) {
          renderer.setRenderTarget(ao);
          jobs.push(renderer.compileAsync(new T.Mesh(tri, shade), view, screen));
          shadeReady = true;
        }
        renderer.setRenderTarget(main);
      }
      jobs.push(renderer.compileAsync(set, viewCamera));
    } finally {
      renderer.setRenderTarget(previous);
    }
    const upload = firstFrame(renderer, set, viewCamera);
    let compiled = false;
    const ready = () => { compiled = true; };
    // Compilation is opportunistic. A driver without parallel compilation
    // can still use the normal first render.
    Promise.all(jobs).then(ready, ready);
    return () => 0.84 * upload() + (compiled ? 0.16 : 0);
  }
  function paint(p:Play, set = scene, viewCamera = camera) {
    wake();
    renderer.info.reset();
    if (quality === "light") {
      renderer.setRenderTarget(null);
      renderer.render(set, viewCamera);
      return;
    }
    const s = p.story;
    const projection = viewCamera.projectionMatrix.elements;
    uniforms.projection.value.set(1 / projection[0], 1 / projection[5]);
    uniforms.clip.value.set(viewCamera.near, viewCamera.far);
    const bright = (s.indoors && p.z > 49) || s.kind || p.echoes.arrived >= 0;
    const alert = clamp(s.shade + 0.73 * p.warning);
    uniforms.grade.value.set(s.city ? 1.138 : s.indoors ? 1.117 : 1.093, bright ? 0.816 : 0.744, alert, Number(bright));
    uniforms.dream.value.set(s.flash, alert, Math.sin(Math.PI * clamp(s.falling / 1.92)));
    renderer.setRenderTarget(main);
    renderer.render(set, viewCamera);
    if (quality === "fine")render(shade, ao);
    blur.forEach((mat, i) => render(mat, blooms[i]));
    render(blend, null);
    if (p.mode === "pause" || stillEnding(p)) idle(p);
  }
  // Keep the last composite and all room geometry. Only intermediate
  // framebuffers go away on long pauses, including a tab losing focus.
  // A resize, quality change or resumed frame will call wake() first.
  function idle(p: Play) {
    if (live !== "passes" || retirement !== undefined) return;
    const timer = window.setTimeout(() => {
      if (retirement !== timer) return;
      retirement = undefined;
      if (p.mode === "pause" || p.extra || stillEnding(p)) releasePasses();
    }, 10000);
    retirement = timer;
  }
  return {
    idle,
    // Returning to the title stops all passes. Three recreates the
    // framebuffer on setRenderTarget even if its dimensions are unchanged.
    rest() {
      if (!live) return;
      cancelRetirement();
      releasePasses();
      live = undefined;
      // The first-person props travel between districts on this camera.
      // Rest them only at the title, never during a transfer or a pause.
      releaseRoom(camera);
      renderer.renderLists.dispose();
    },
    get quality() { return quality },
    get supported() { return supported },
    get label() { return labelFor(quality); },
    resize,
    paint,
    prepare,
    change() {
      if (supported) quality = preference.change();
    }
  };
}
