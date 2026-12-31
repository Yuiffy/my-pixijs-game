import { streetLight } from './street-light';
import { frontage } from './frontage';
import { collectionWindow } from './collection-window';
import { streetPlan, isTenant, florist } from './frontage-plan';
import { eastLimit, eastBackdrop } from './east-plan';
import { riversideHomes } from './riverside-homes';
import { funfair } from './fair';
import { lianhua } from './lianhua';
import { inPress } from './lianhua-plan';
import { snackStreet } from './snack-street';
import { isStallWall } from './tastings';
import { liuhou } from './liuhou';
import { gardenSurface, parkFragment } from './garden-surface';
import { specialtyShops } from './specialty-shops';

import { southStop } from './south-stop';
import { pressCourt } from './press-court';
import { printHouse } from './print-house';
import { bauhinia, flowering } from './bauhinia';
import { streetSigns } from './street-signs';
import { northSurface } from './north-surface';
import { streetSurface } from './street-surface';
import { oldTown } from './old-town';
import { eastBank, wenhuiBridge } from './wenhui';
import { drape } from './relief-mesh';
import { datum, bridgeStart, riverDatum } from './relief';
import { skyline } from './skyline';
import { arcade } from './arcade';
import { food } from './food';
import { cinema } from './cinema';
import { hotel } from './hotel';
import { overlooks } from './overlooks';
import { market } from './market';
import { pontoon } from './pontoon';
import { promenade } from './promenade';
import { northLane } from './north-lane';
import { civic } from './civic';
import { books } from './books';
import { waterfront } from './waterfront';
import { dongmen } from './dongmen';
import { plaza } from './plaza';
import { lanterns } from './lanterns';
import * as T from 'three';
import { Reflector, BufferGeometryUtils } from 'three/addons';
import { streetBatches, streetBox } from './street-batches';
import { afterPaint } from './passage';
import { streetPlane, basement } from './subterranean';
import { street } from './street';
import { mall } from './mall';
import { random, solids } from './world';

import { texture, basic, std, soft } from './materials';

const pi = Math.PI;
function wet(scene: T.Scene, light: T.DataTexture) {
  // The bridge top shares the existing rain reflector. An attribute keeps
  // its asphalt separate from the pavement underneath the deck.
  const road = streetPlane();
  const deckY = riverDatum + 4.5;
  const bridge = new T.PlaneGeometry(11.43, 90 - bridgeStart).translate(232, 15 - (bridgeStart + 90) / 2, deckY + 0.047);
  for (const g of [road, bridge]) {
    g.setAttribute('deck', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(g === bridge ? 1 : 0), 1));
  }
  const mesh = new Reflector(BufferGeometryUtils.mergeGeometries([road, bridge]), {
    textureWidth: 640,
    textureHeight: 360,
    multisample: 0,
    clipBias: 0.003,
    shader: {
      name: 'Rain',
      uniforms: {
        tDiffuse: { value: null },
        streetLight: { value: light },
        rainfall: { value: 0 },
        textureMatrix: { value: null },
        color: { value: null },
        slab: { value: null },
        norm: { value: null },
        rough: { value: null },
        mirrors: { value: 1 },
        streets: { value: null },
        northern: { value: null },
        garden: { value: null },
        second: { value: 0 },
      },
      vertexShader: `uniform mat4 textureMatrix;
 varying vec4 proj; varying vec2 uvw; varying float depth; attribute float deck; varying float onDeck;
 varying vec3 eyeToStreet;
 void main(){
  eyeToStreet=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
  onDeck=deck;proj=textureMatrix*vec4(position,1.);uvw=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);depth=gl_Position.w;}`,
      fragmentShader: `uniform sampler2D tDiffuse,slab,norm,rough,streets,northern,garden,streetLight;
 uniform float rainfall;
 uniform float second;
 uniform float mirrors;
 varying vec4 proj;varying vec2 uvw;varying float depth;varying float onDeck;
 varying vec3 eyeToStreet;
 float hash(vec2 id){
   vec3 p=fract(id.xyx*vec3(.11319,.11369,.13787));
   p+=dot(p,p.yzx+19.19);
   return fract((p.x+p.y)*p.z);
 }
 float grate(vec2 local,float lip,float edge){
   float d=abs(fract(local.x*9.72+.5)-.5);
   float slots=1.-smoothstep(.236-edge,.286+edge,d);
   float gutter=1.-smoothstep(.068,.082,lip);
   return mix(.31,.054,slots*gutter)+.42*(1.-smoothstep(.0,.009,abs(lip-.091)));
 }
 void main(){
 vec2 uv=uvw/4.;
 vec2 n=texture2D(norm,uv).rg-.5;
 vec3 pavement=texture2D(slab,uv).rgb;
 vec2 zz=vec2(uvw.x,15.-uvw.y);
 vec4 bounce=texture2D(streetLight,(zz+vec2(168.,284.))/448.);
 if(onDeck>.5)bounce=vec4(0.);
 float grain=texture2D(rough,uv*4.6).g;
 float wetMap=texture2D(rough,uv*.53).r;
 float film=smoothstep(.202,.74,.39+(.521-wetMap)*7.+(.518-grain)*2.33+rainfall*.136);
 float grit=clamp(.96+(grain-.518)*3.12+pavement.r*.78-.15,.54,1.42);
 float rainRing=0.;
 if(mirrors>.5 && rainfall>0. && depth<14. && bounce.a<.1 && dot(bounce.rgb,vec3(1.))<.18){
   vec2 cell=zz*1.34;
   float seed=hash(floor(cell));
   vec2 v=fract(cell)-.29-.42*fract(seed*vec2(7.4,53.));
   float phase=fract(second*(.72+.34*seed)+seed*13.);
   float d=length(v)-phase*.412;
   rainRing=(1.-smoothstep(.002,.019,abs(d)))*max(.0,1.-phase*1.56);
   rainRing*=step(seed,.88*rainfall)*(1.-smoothstep(5.,14.,depth));
   n+=v*rainRing*.53;
 }
 vec2 f=fract(uvw*vec2(1.35,2.7));
 float edge=smoothstep(.001,.02,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
 vec3 ref=vec3(.066,.106,.145);
 if(mirrors>.5){
 vec2 screen=proj.xy/proj.w;
 vec2 micro=texture2D(norm,uv.yx*3.63).gr-.5;
 vec2 st=screen+(n+.91*micro)*vec2(.142,.507)*(1.27-.92*film);
 vec2 blur=vec2(.0007,.0046)*(1.5-film);
 ref=texture2D(tDiffuse,st).rgb*.4;
 for(int i=1;i<=3;i++){
   vec2 k=blur*float(i);
   ref+=(texture2D(tDiffuse,st+k).rgb+texture2D(tDiffuse,st-k).rgb)*.1;
 }
 // Dark stone shows little sky at the feet but resolves shop light cores.
 float hot=max(max(ref.r,ref.g),ref.b);
 ref*=.85+1.85*smoothstep(.28,1.0,hot);
 ref*=mix(.86,grit,1.-smoothstep(3.,17.,depth));
 }else if(onDeck<.5 && depth<31.){
   // No second camera on phones. Project the reflected view towards the
   // shop lights, with a short reach to avoid leaking through side roads.
   // The normal texture and the lamp map are already bound for this draw.
   float dist=length(eyeToStreet.xz);
   float reach=min(4.75/max(.2,dist),2.42/max(.65,-eyeToStreet.y));
   vec2 hit=zz+eyeToStreet.xz*reach+n*(2.8+min(dist,10.)*.82);
   vec3 stall=texture2D(streetLight,(hit+vec2(168.,284.))/448.).rgb;
   float chip=smoothstep(.35,.83,film*.65+grit*.41+dot(n,vec2(1.17,.84)));
   float sparkle=.108+chip*chip*(.41+.62*film);
   float facing=smoothstep(.03,.56,max(max(stall.r,stall.g),stall.b));
   ref=ref*vec3(.64,.77,.85)+stall*facing*sparkle*(1.-smoothstep(12.,31.,depth));
 }
 float fres=clamp(depth/18.,0.,1.);
 vec3 rgb=pavement*vec3(.151,.2,.249)+ref*(.099+.465*film+.267*fres);
 rgb*=mix(.52,1.,edge);
 vec4 road=uvw.y>171. ? texture2D(northern,(uvw+vec2(128.,-171.))/vec2(256.,128.)) : texture2D(streets,(uvw+vec2(152.,122.))/vec2(408.,240.));
 if(onDeck>.5){
   road=vec4(.224,.267,.325,1.);
   float lateral=abs(uvw.x-232.);
   float line=abs(lateral-2.63);
   float pixel=max(.013,fwidth(lateral)*.5);
   float dashed=(1.-smoothstep(.066-pixel,.066+pixel,line))*step(.55,fract((uvw.y+.92)/6.03));
   road.rgb=mix(road.rgb,vec3(.68,.69,.64),dashed);
 }
 // Tighten painted edges at walking distance without causing subpixel
 // lane markings to shimmer on the far side of the junction.
 float close=1.-smoothstep(7.,19.,depth);
 vec3 ink=mix(road.rgb,smoothstep(vec3(.26),vec3(.65),road.rgb)*.58+vec3(.219,.257,.308),close*.75);
 vec3 paint=ink*ink*(.35+.72*pavement.g+.31*grain);
 rgb=mix(rgb, paint*.86+ref*(.083+.365*film+.134*fres),smoothstep(.05,.95,road.a));
 // Fine masonry at walking distance. The street mask only holds inlays
 // and broad widths, so the seams don't depend on its texel density.
 bool bazaar=zz.x>-150. && zz.x< -98. && zz.y>4. && zz.y<84.;
 bool hall=zz.x> -123.81 && zz.x< -106.19 && zz.y>52. && zz.y<78.;
 bool paving=bazaar && road.a>.5 && road.r>.415;
 bool courtyard=zz.x>165. && zz.x<209.4 && zz.y>54.9 && zz.y+.72*(zz.x-150.)<114.;
 float axis=abs(zz.x-190.);
 // An open central run from the street to the river. Long paving courses
 // flank two shallow brass-edged runnels, with a dry strip under the vault.
 if(courtyard){
   float alley=1.-smoothstep(2.08,2.54,axis);
   float cover=alley*(1.-smoothstep(3.22,5.12,abs(zz.y-59.5)));
   float channel=abs(axis-3.61);
   float trim=step(64.,zz.y)*(1.-smoothstep(107.05,107.52,zz.y+.72*(zz.x-150.)));
   rgb=mix(rgb,paint*vec3(.47,.43,.41)+ref*.055,cover);
   rgb*=1.-.48*trim*(1.-smoothstep(.24,.267,channel));
   rgb+=trim*(1.-smoothstep(.012,.029,abs(channel-.181)))*vec3(.204,.113,.041);
 }
 // Local paving belongs to the terrain, including at the bottom of the
 // slope. Geometry strips would float above stairs or cover a passage.
 bool fishRow=zz.x>=10. && zz.x<=51. && abs(zz.y+111.)<=4.;
 bool fishTurn=zz.x>=30. && zz.x<=39. && zz.y> -107. && zz.y< -90.;
 bool fish=fishRow || fishTurn;
 bool quay=zz.x>= -62. && zz.x<= -26. && zz.y>=9. && zz.y<=49.;
 bool service=road.a<.1 && zz.y< -11. && zz.y> -80. && ((zz.x> -150. && zz.x< -62.) || (zz.x>97. && zz.x<151.));
 // The east passage uses the blue channel of the existing road mask.
 // Street markings and crossings on top of that mask keep priority.
 bool eastYard=zz.x>120. && zz.x<195. && zz.y> -25. && zz.y<35.;
 bool woven=eastYard && road.a>.46 && road.b-road.r>.136;
 vec2 local=fishTurn ? zz.yx : zz;
 if(woven){
   local=mat2(.987,.161,-.161,.987)*zz;
   rgb=vec3(.047,.057,.068)*grit+ref*(.045+.353*film+.124*fres);
 }
 vec2 tile=local*(woven ? vec2(2.07) : fish ? vec2(1.81,3.1) : quay ? vec2(1.37,1.37) : service ? vec2(.45,.61)
                : courtyard ? vec2(.913,1.638) : hall ? vec2(1.5,2.) : vec2(1.45,2.35));
 float pixelWidth=max(.002,fwidth(local.y));
 if(fish){
   // Warm brick paving, with twin iron drains under the edge of the
   // awnings. Stop the inner run across the mouth of the side passage.
   float across=abs(local.y+(fishTurn ? -34.5 : 111.));
   float lip=abs(across-(fishTurn ? 3.12 : 2.69));
   float channel=fishRow && zz.y> -111. && abs(zz.x-34.5)<4.48 ? 0. : 1.;
   float rim=channel*(1.-smoothstep(.169,.185+pixelWidth,lip));
   float slots=channel*(1.-smoothstep(.092,.107+pixelWidth,lip));
   float wet=1.-smoothstep(2.54,3.93,across);
   vec3 bricks=vec3(.041,.039,.042)*grit;
   rgb=bricks+ref*(.054+wet*(.073+.367*film+.122*fres));
   rgb*=1.+.23*rim;
   rgb*=mix(1.,grate(local,lip,.72*fwidth(local.x)*9.72),slots);
 }else if(quay){
   float eave=zz.y<24. ? abs(zz.x+46.)-3. : zz.y<31. ? 9.
      : zz.y<40. ? abs(zz.x+40.)-3. : abs(zz.x+50.5)-2.5;
   float crossway=zz.x< -52.9 ? abs(zz.y-35.75)-1.75 : 9.;
   float drip=min(eave,crossway);
   float roof=(1.-smoothstep(-.58,.91,drip))*(1.-smoothstep(47.62,49.,zz.y));
   vec3 granite=vec3(.079,.101,.115)*(.66+.45*pavement.g+.32*grain);
   rgb=mix(rgb*.73+granite*.27,granite+ref*.057,roof);
   float trim=1.-smoothstep(.056,.068+pixelWidth,abs(drip+.24));
   rgb+=vec3(.12,.089,.038)*trim*close;
 }else if(service){
   vec3 concrete=vec3(.108,.119,.13)*(.48+.59*pavement.g+.52*grain);
   rgb=mix(rgb,concrete+ref*(.038+.24*film),.89);
 }
 bool carts=zz.y>5. && zz.y<25. && abs(zz.x+113.)<4.39;
 if(carts)tile=zz*vec2(1.625,2.12);
 bool lane=zz.x>122. && zz.x<151.9 && zz.y>22.03 && zz.y<34.;
 if(lane && !woven){
   float pavingBlend=smoothstep(122.,124.,zz.x)*(1.-smoothstep(149.,151.9,zz.x));
   vec3 grey=vec3(.045,.053,.059)*grit;
   // Rough wet granite scatters the brightest amber panes and red
   // lanterns further than the blue sky. Use the reflected scene itself
   // so the highlights disappear when something blocks the view.
   float amber=smoothstep(.06,.72,ref.r-ref.b);
   float speck=clamp(grit+3.*n.x+1.6*n.y,.21,1.77);
   vec3 sheen=ref*(.063+.414*film+.171*fres+amber*speck*(.26+.43*film));
   rgb=mix(rgb,grey+sheen,pavingBlend);
   tile=zz*vec2(2.06,2.95);
 }
 vec2 footprint=fwidth(tile);
 // Extend the highlights of the low windows and awning lamps on wet
 // stone. Project into the existing shop-light field in reflected-view
 // direction, fading the lobe towards a wall or a sheltered counter.
 // No extra geometry or render target, and no extra sampling on phones.
 if(mirrors>.5 && (carts || lane) && close>0.){
   float coverage=lane ? smoothstep(122.,125.,zz.x)*(1.-smoothstep(148.9,151.9,zz.x))
                     : smoothstep(6.,10.,zz.y)*(1.-smoothstep(21.5,24.8,zz.y));
   float up=max(-eyeToStreet.y,.6);
   float march=min(6.85/max(length(eyeToStreet.xz),.1),(carts?2.44:1.78)/up);
   vec2 reflected=zz+eyeToStreet.xz*march+n*(5.2+min(7.,depth)*.62);
   vec3 lit=texture2D(streetLight,(reflected+vec2(168.,284.))/448.).rgb;
   float roughness=clamp((grain-.51)*4.9+1.62*n.x+.84*n.y+.51,0.,1.);
   float streak=(.39+1.9*roughness*roughness)*(.27+.73*film);
   float glow=smoothstep(.015,.45,ref.r-ref.b);
   rgb+=coverage*close*streak*(lit*(carts?.47:.57)+glow*ref*.23);
 }
 // The open aisle stays damp. Under the two covered counters on
 // either side, the roof breaks the continuous mirror on the ground.
 if(bazaar && road.a>.5) {
   float rain=hall ? .26+.74*(1.-smoothstep(2.52,3.4,abs(zz.x+115.))) : 1.;
   float tarmac=1.-smoothstep(.38,.47,road.r);
   vec3 dry=paint*vec3(1.,.97,.94)+ref*(.016+.024*fres);
   rgb=mix(dry,rgb,rain);
   rgb*=1.+(grain-.52)*1.56*tarmac*close;
   if(carts){
     float x=abs(zz.x+113.);
     float curb=smoothstep(2.41,2.47,x);
     float drain=abs(x-2.32);
     vec3 sidewalk=vec3(.043,.041,.04)*grit+ref*(.06+.17*film+.053*fres);
     float coverage=smoothstep(5.,9.,zz.y)*(1.-smoothstep(22.,25.,zz.y));
     rgb=mix(rgb,mix(rgb*.89,sidewalk,curb),coverage);
     rgb*=mix(1.,grate(zz.yx,drain,.72*fwidth(zz.y)*9.72),coverage*(1.-smoothstep(.096,.113,drain)));
     rgb*=mix(1.,.38+.62*smoothstep(.005,.03,abs(x-2.467)),close*coverage);
   }
 }
 bool promenade=zz.x>-10. && zz.x<18. && ((zz.y>=12. && zz.y<=78.9) || (zz.y>85.25 && zz.y<111.9 && zz.x>5.));
 if(close>0. && woven){
   // A basketweave bond with two bricks to each square, rotated 90
   // degrees on alternate courses. Keep the seams stable at a distance.
   float across=mod(dot(floor(tile),vec2(1.)),2.);
   vec2 pair=tile*(vec2(1.,2.)+vec2(across,-across));
   vec2 seam=abs(fract(pair+.5)-.5);
   vec2 edge2=smoothstep(vec2(.009),vec2(.036)+footprint*.58,seam);
   float tone=fract(dot(floor(pair),vec2(.348,.697)))-.5;
   float nearBrick=(1.-smoothstep(.12,.33,max(footprint.x,footprint.y)))*close;
   rgb*=mix(1.,(.542+.458*edge2.x*edge2.y)*(1.+.242*tone+.093*(across-.5)),nearBrick);
 }else if(close>0. && (fish || lane || quay || service || (road.a>.5 && (promenade || paving || courtyard || carts)))){
   if(!quay && !service && !lane && !carts) tile.x+=mod(floor(tile.y),2.)*.5;
   vec2 grout=abs(fract(tile+.5)-.5);
   vec2 panel=smoothstep(vec2(.002),vec2(.012)+footprint*.64,grout);
   float colour=hash(floor(tile))-.5;
   float inlay=(1.-smoothstep(.09,.27,max(footprint.x,footprint.y)))*close;
   rgb=mix(rgb,rgb*(.89+.31*colour+.22*grain)+ref*(hall || courtyard || fish || lane || quay || service || carts ? .016 : .075),inlay);
   float edgeLit=1.-smoothstep(.006,.023,abs(min(fract(tile.x),fract(tile.y))-.024));
   rgb*=mix(1.,.31+(.69+.18*edgeLit)*panel.x*panel.y,inlay);
 }
 if(lane && !woven && close>0.){
   // Pairs of recessed drains either side of the clear central walkway.
   vec2 lid=abs(vec2(mod(zz.x-123.91,8.08)-4.04,abs(zz.y-29.37)-2.05));
   float cover=max(lid.x*.75,lid.y);
   float aa=min(.04,footprint.x*.15);
   float mask=(1.-smoothstep(.182-aa,.187+aa,cover))*close;
   float rib=1.-smoothstep(.152-aa,.155+aa,cover);
   float metal=grate(zz*vec2(1.44,1.),lid.y*.461,min(.26,aa*17.));
   rgb=mix(rgb,rgb*(.53+.63*(1.-rib))*metal,mask);
 }
 // Use the same ground masks for spill and shadow instead of painting
 // transparent discs on top of the reflections and the actors' feet.
 rgb=(rgb+bounce.rgb*(.095+.113*(1.-film))*grit)*(1.-.93*bounce.a);
 rgb+=rainRing*vec3(.136,.189,.251)*film;
   ${parkFragment}
  gl_FragColor=vec4(mix(rgb,vec3(.043,.085,.14),smoothstep(28.,88.,depth)),1.);
 #include <colorspace_fragment>
 }`,
    },
  });
  const u = (mesh.material as T.ShaderMaterial).uniforms;
  u.streets.value = streetSurface();
  u.northern.value = northSurface();
  u.garden.value = gardenSurface();
  u.slab.value = texture('concrete_floor_02_diff_1k.jpg');
  u.norm.value = texture('concrete_floor_02_nor_gl_1k.jpg', false);
  u.rough.value = texture('concrete_floor_02_rough_1k.jpg', false);
  const mirror = mesh.onBeforeRender.bind(mesh);
  // One reflection pass. Mirror through the tangent at the camera, then
  // remap its projector back to the draped pavement's own model matrix.
  const original = new T.Matrix4();
  const tangent = new T.Matrix4();
  const normal = new T.Vector3();
  const axis = new T.Vector3(0, 0, 1);
  const turn = new T.Quaternion();
  mesh.onBeforeRender = (...args) => {
    if (!u.mirrors.value) return;
    const { x, z, y } = args[2].position;
    const onDeck = x >= 226 && x <= 238 && z >= bridgeStart && z <= 92 && y > deckY;
    const overPark = x >= 128 && z < -92;
    const base = onDeck ? deckY : overPark ? 0 : datum(x, z);
    if (y <= base) return;
    original.copy(mesh.matrixWorld);
    const gx = onDeck || overPark ? 0 : (datum(x + 2, z) - datum(x - 2, z)) / 4;
    const gz = onDeck || overPark ? 0 : (datum(x, z + 2) - datum(x, z - 2)) / 4;
    normal.set(-gx, 1, -gz).normalize();
    tangent.makeRotationFromQuaternion(turn.setFromUnitVectors(axis, normal)).setPosition(x, base, z);
    // The main pass has already updated the street. Reuse its world matrices
    // during Reflector's synchronous render with the virtual camera.
    const autoUpdate = scene.matrixWorldAutoUpdate;
    const { visible } = mesh;
    try {
      mesh.matrixWorld.copy(tangent);
      scene.matrixWorldAutoUpdate = false;
      mirror(...args);
    } finally {
      scene.matrixWorldAutoUpdate = autoUpdate;
      mesh.matrixWorld.copy(original);
      mesh.visible = visible;
    }
    u.textureMatrix.value.multiply(tangent.invert().multiply(original));
  };
  mesh.position.z = 15;
  mesh.rotation.x = -pi / 2;
  scene.add(mesh);
  return (quality: number, time: number, rain: number) => {
    u.second.value = time;
    u.rainfall.value = rain;
    u.mirrors.value = quality > 0 ? 1 : 0;
  };
}
const boxForStreet = streetBox();
function shapes(put: Parameters<typeof mall>[3]) {
  const cube = (m: T.Material, x: number, y: number, z: number, w: number, h: number, d: number, rot = 0) => {
    const geometry = boxForStreet(m, w, h, d);
    put(geometry.rotateY(rot).translate(x, y, z), m);
  };
  const quad = (
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    rot = 0,
    rx = 1,
    ry = 1,
    ox = 0,
    oy = 0,
  ) => {
    const g = new T.PlaneGeometry(w, h).rotateY(rot).translate(x, y, z);
    const uv = g.getAttribute('uv');
    for (let i = 0; i < 4; i++) uv.setXY(i, ox + uv.getX(i) * rx, oy + uv.getY(i) * ry);
    put(g, m);
  };
  return { cube, quad };
}
// Keep placement order (including the seeded shop signs) while letting
// the browser paint the loading card and service other windows.
async function buildNext<T>(work: Generator<void, T>): Promise<T> {
  const end = performance.now() + 28;
  let next = work.next();
  while (!next.done && performance.now() < end) next = work.next();
  if (next.done) return next.value;
  await afterPaint();
  return buildNext(work);
}

export function city(scene: T.Scene) {
  return buildNext(buildCity(scene));
}

function* buildCity(scene: T.Scene) {
  const rnd = random(314159);
  scene.background = new T.Color('#506584');
  scene.fog = new T.FogExp2('#384c68', 0.019);
  scene.add(new T.HemisphereLight('#d0e6ff', '#f6b894', 1.55));
  const sun = new T.DirectionalLight('#fff2e3', 2.04);
  sun.position.set(6, 11, 7);
  scene.add(sun);
  const rim = new T.DirectionalLight('#8ddcff', 1.35);
  rim.position.set(-4, 6, -7);
  scene.add(rim);
  const light = streetLight();
  const ground = wet(scene, light.tex);
  const batches = streetBatches(scene);
  let grade = 0;
  const put = (g: T.BufferGeometry, m: T.Material, flat?: number) => {
    if (grade) g.translate(0, grade, 0);
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
    batches.put(flat === undefined ? drape(g) : flat ? g.translate(0, flat, 0) : g, m);
  };
  const { cube, quad } = shapes(put);
  const lamps = new T.MeshBasicMaterial({
    map: soft,
    transparent: true,
    opacity: 0.32,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexColors: true,
  });
  const pool = (x: number, y: number, z: number, w: number, d: number, color: string) => {
    if (y + grade > 0 && y + grade < 0.06 && x > -167 && x < 279 && z > -283 && z < 163) {
      light.pool(x, z, w, d, color);
      return;
    }
    const g = new T.PlaneGeometry(w, d).rotateX(-pi / 2).translate(x, y, z);
    g.setAttribute('color', new T.Float32BufferAttribute(Array(4).fill(new T.Color(color).toArray()).flat(), 3));
    put(g, lamps);
  };
  const flats = basic('#ecf2ff', texture('flats.png'));
  const shops = basic('#ffefe5', texture('shops.png'));
  const retail = basic('#fff5f0', texture('retail.png'));
  const lane = basic('#fff5f1', texture('lane.png'));
  const balcony = basic('#e2eafa', texture('balcony.png'));
  const iron = std('#243143');
  const silver = std('#758797');
  const white = basic('#ffefd1');
  const gold = basic('#ffbb58');
  const stone = std('#67737c');
  const dark = std('#17202d');
  const green = std('#205843');
  skyline(put);
  basement(scene, cube, quad, pool, put);
  yield;
  promenade(cube, quad, pool, put, lane, retail, balcony);
  northLane(cube, quad, pool, put);
  specialtyShops(cube, quad, pool, put);
  yield;
  const buildCinema = cinema(cube, quad, pool, put);
  const buildHotel = hotel(cube, quad, pool, put, lane, retail);
  const buildMarket = market(cube, quad, pool, put);
  const clockwork = collectionWindow(scene, cube, quad, pool, put);
  const ringDisplay = funfair(scene, cube, quad, pool, put);
  const steam = snackStreet(scene, cube, quad, pool, put);
  yield;
  const buildArcade = arcade(cube, quad, pool, put, retail, lane);
  const buildBooks = books(cube, quad, pool, put, shops, retail);
  const detail = street(cube, put, pool);
  const bloom = bauhinia(put);
  liuhou(cube, quad, pool, put);
  lianhua(cube, quad, pool, put);
  const buildFood = food(cube, quad, pool, put, detail.lantern, balcony);
  streetSigns(cube, quad, pool, put);
  yield;
  pressCourt(cube, quad, pool, put);
  const printer = printHouse(cube, quad, pool, put);
  const older = oldTown(cube, quad, pool, put);
  const pier = pontoon(cube, quad, pool, put);
  const gate = dongmen(cube, quad, pool, put);
  const buildMall = mall(cube, quad, pool, put);
  const buildHomes = riversideHomes();
  const dress = frontage(lane, cube, quad, pool, put);
  const plan = streetPlan();
  for (const s of solids) {
    yield;
    grade = s.y < 0 && /^(tree|stall|planter|freight)$/.test(s.type) ? s.y : 0;
    if (
      s.type === 'gardenStep' ||
      ((s.type === 'stair' || s.type === 'slab') && inPress(s.x, s.z)) ||
      s.type === 'shopDesk' ||
      s.type === 'arcWalk' ||
      s.type === 'basin' ||
      s.type === 'fixture' ||
      s.type === 'civicWall' ||
      s.type === 'outing' ||
      s.type === 'callbox' ||
      buildArcade(s) ||
      buildBooks(s) ||
      buildFood(s) ||
      buildCinema(s) ||
      buildHotel(s) ||
      buildMarket(s) ||
      printer(s) ||
      older(s) ||
      gate(s) ||
      pier(s) ||
      buildMall(s)
    ) continue;
    const { x, z, w, d, y, h, type } = s;
    if (type === 'stall') {
      cube(iron, x, 0.48, z, w, 0.89, d);
      cube(silver, x, 0.95, z, w + 0.12, 0.08, d + 0.1);
      rnd(); // Retain the previous per-stall roll for the original shop signs.
      detail.cart(x, z);
      pool(x, 0.02, z, 8, 7, '#ff942a');
    } else if (type === 'tree') {
      cube(stone, x, 0.28, z, w, 0.55, d);
      cube(green, x, 0.6, z, w, 0.2, d);
      if (flowering(x, z)) bloom(x, z, 1, (Math.round(Math.abs(z)) % 3) * 0.11 + 0.64);
      else if (x >= 165 && x < 218 && z > 49 && z < 84 && (x < 171 || x > 210)) bloom(x, z, 1.41, 0);
      else detail.canopy(s);
      cube(gold, x, 0.42, z, w + 0.01, 0.04, d + 0.01);
    } else if (type === 'bridge' || type === 'column') {
      cube(stone, x, y + h / 2, z, w, h, d);
    } else {
      // Concrete still meets the grade exactly, even above an underpass.
      // Windows and parapets share one level foundation. Ground-floor
      // tenants step down independently like shops on a real hillside.
      const left = x - w / 2;
      const right = x + w / 2;
      const near = z - d / 2;
      const far = z + d / 2;
      const corners = [datum(left, near), datum(right, near), datum(left, far), datum(right, far)];
      const roof = Math.max(...corners);
      const drop = roof - Math.min(...corners);
      const stepped = type === 'block' && drop > 0.04 && drop < 3.65 && h > 5 && !y;
      let plane = stepped ? roof : undefined;
      const { cube: box, quad: front } = shapes((geo, material) => put(geo, material, plane));
      cube(dark, x, h / 2, z, w, h, d);
      if (stepped) box(dark, x, h - drop / 2, z, w, drop, d);
      box(iron, x, Math.min(h - 0.1, 4.4), z, w + 0.6, 0.34, d + 0.6);
      if (h > 4.4) box(stone, x, h, z, w + 0.4, 0.45, d + 0.4);
      const bays = buildHomes(s, box);
      for (let i = 0; i < 4; i++) {
        plane = stepped ? roof : undefined;
        const rot = (i * pi) / 2;
        const dx = Math.round(Math.sin(rot));
        const dz = Math.round(Math.cos(rot));
        const length = i % 2 ? d : w;
        const dep = i % 2 ? w : d;
        const X = (u: number, v = 0) => x + dx * (dep / 2 + 0.025 + v) + dz * u;
        const Z = (u: number, v = 0) => z + dz * (dep / 2 + 0.025 + v) - dx * u;
        // Outside the playable rail the south and west faces are still
        // in view from the bend and the high bridge. Keep them residential
        // and do not consume the street's shared shop selection sequence.
        if (type === 'block' && left >= eastLimit && x < eastBackdrop && (i === 0 || i === 3)) {
          const rooms = Math.max(2, Math.round(length / 3.8));
          const floors = Math.max(2, Math.round(h / 3.05));
          front(
            h < 12 ? flats : balcony,
            X(0),
            h / 2,
            Z(0),
            length,
            h,
            rot,
            rooms / (h < 12 ? 6 : 4),
            floors / 4,
            (Math.round(x) % 4) / 4,
            0,
          );
          box(iron, X(0, 0.06), h - 0.26, Z(0, 0.06), length + 0.38, 0.15, 0.36, rot);
          box(h > 13 ? gold : white, X(0, 0.256), h - 0.34, Z(0, 0.256), length + 0.34, 0.107, 0.09, rot);
          if (i === 0) {
            box(stone, x + 0.69, h + 0.84, z, w * 0.41, 1.46, d * 0.39);
            box(iron, x + 0.69, h + 1.64, z, w * 0.43, 0.18, d * 0.41);
          }
          continue;
        }
        if (X(0) < -150.5 || X(0) > eastLimit || Z(0) < -120.5 || Z(0) > 153 || length < 3) continue;
        const bright = Math.floor(x * 7 + z * 11 + w * 13) % 3 !== 0;
        const rows = Math.max(1, Math.round((h - 4.4) / 3.35));
        const local = dress({ X, Z, rot, box, front });
        const hash = Math.abs(Math.round(X(0) * 10) * 73856093 + Math.round(Z(0) * 10) * 19349663 + (i + 1) * 83492791);
        if (h > 4.4) {
          const offset = Math.floor(rnd() * 4) * 0.25;
          const repeat = Math.max(1, Math.round(length / (bright ? 4.3 : 3.46))) / (bright ? 4 : 6);
          const base = (!bays && type === 'block' && local.homes(length, h, rows, hash)) || 4.4;
          if (h - base > 0.01) front(
            bays || (bright ? balcony : flats),
            X(0),
            (h + base) / 2,
            Z(0),
            length,
            h - base,
            rot,
            bays ? (i % 2 ? 0.625 : 1) : repeat,
            bays ? 1 : rows * 0.25 * ((h - base) / (h - 4.4)),
            bays ? (i % 2 ? offset / 2 : 0) : bright ? offset : Math.floor(offset * 6) / 6,
            0,
          );
        }
        if (bright) for (let k = 4; k < rows; k += 4) {
            box(stone, X(0, 0.03), 4.4 + ((h - 4.4) * k) / rows, Z(0, 0.03), length, 0.13, 0.26, rot);
          }
        const n = Math.max(1, Math.round(length / 6.6));
        if (isStallWall(X(0), Z(0), dx, dz) || (dz === 1 && z === 35 && Math.abs(x + 119.9) < 0.01)) {
          for (let j = 0; j < n * 2; j++) rnd();
          continue;
        }
        // Match the six narrow southern awnings in north-lane.ts. Consume
        // the same old rolls, regardless of the change to the bay count.
        if (dz === -1 && z === -104 && (x === 20 || x === 45)) {
          const runs = x === 20 ? 4 : 2;
          const span = length / runs;
          for (let j = 0; j < runs; j++) {
            const u = (j + 0.5) * span - length / 2;
            const key = plan(X(u), Z(u), span, hash);
            if (isTenant(key)) local.trade(key, u, span, j);
          }
          for (let j = 0; j < n * 2; j++) rnd();
          continue;
        }
        const span = length / n;
        for (let j = 0; j < n; j++) {
          const u = span * (j + 0.5) - length / 2;
          if (stepped) {
            plane = datum(X(u), Z(u));
            const gap = Math.max(0, roof - plane);
            const riser = Math.abs(datum(X(u - span / 2), Z(u - span / 2)) - datum(X(u + span / 2), Z(u + span / 2)));
            if (gap > 0.05) {
              box(iron, X(u, 0.029), 4.275 + gap / 2, Z(u, 0.029), span, gap, 0.091, rot);
              for (let l = 0.16; l < gap; l += 0.24) box(stone, X(u, 0.078), 4.26 + l, Z(u, 0.078), span, 0.033, 0.025, rot);
              box(iron, X(u, 0.25), 4.282, Z(u, 0.25), span, 0.16, 0.526, rot);
              box(silver, X(u, 0.51), 4.28, Z(u, 0.51), span, 0.066, 0.035, rot);
            }
            if (riser > 0.04) {
              box(stone, X(u, 0.056), 0.064, Z(u, 0.056), span - 0.08, riser + 0.2, 0.134, rot);
              box(silver, X(u, 0.127), 0.14 + riser / 2, Z(u, 0.127), span - 0.08, 0.045, 0.066, rot);
            }
          }
          const bakery = Math.abs(Z(u) + 38.5) < 0.1 && Math.abs(X(u) - 7.975) < 0.1 && dx === -1;
          const k = bakery ? 3 : 2;
          const bay = Math.abs(florist.x - X(u)) < 0.1 && Math.abs(florist.z - Z(u)) < 0.1;
          rnd(); // Preserve the random sequence for projecting signs.
          const blade = rnd() < 0.34 && !(z < -88 && x > 0 && x < 60);
          const frame = blade && rnd() < 0.5 ? dark : iron;
          // Cosmetic choices use a local address. Do not perturb the seeded
          // selection of carts and signs elsewhere as the kit evolves.
          const tint = Math.abs(Math.imul(hash + (j + 1) * 7393, 73856093));
          const key = type === 'block' ? plan(X(u), Z(u), span, tint) : 'original';
          if (key !== 'original') {
            if (key === 'counter') local.counter(u, span);
            else if (isTenant(key)) local.trade(key, u, span, tint);
            else if (key !== 'reserved') local.residence(key, u, span, tint);
            continue;
          }
          const alt = bay ? florist.id : bakery ? 6 : plan.legacy(X(u), Z(u), Math.floor(tint / 2048) % 16);
          if (!bakery && alt > 6) {
            const id = alt - 7;
            front(
              lane,
              X(u),
              2.13,
              Z(u),
              span - 0.1,
              4.26,
              rot,
              0.326,
              0.324,
              (id % 3) / 3 + 0.003,
              (2 - Math.floor(id / 3)) / 3 + 0.005,
            );
            pool(
              X(u, 1.14),
              0.016,
              Z(u, 1.14),
              dx ? 8 : span * 1.5,
              dx ? span * 1.5 : 8,
              id === 2 ? '#76a9ff' : id === 8 ? '#70f9ff' : id === 3 ? '#8ade74' : '#f68228',
            );
          } else if (!bakery && alt !== 6) {
            front(
              retail,
              X(u),
              2.13,
              Z(u),
              span - 0.1,
              4.26,
              rot,
              0.323,
              0.49,
              (alt % 3) / 3 + 0.005,
              alt < 3 ? 0.505 : 0.005,
            );
            if ([1, 3, 5].includes(alt)) pool(
                X(u, 1.23),
                0.017,
                Z(u, 1.23),
                dx ? 9 : span * 1.5,
                dx ? span * 1.5 : 9,
                alt === 3 ? '#8aeaff' : alt === 5 ? '#ef3594' : '#ff992b',
              );
          } else front(
              shops,
              X(u),
              2.13,
              Z(u),
              span - 0.1,
              4.26,
              rot,
              0.495,
              0.495,
              (k % 2) * 0.5 + 0.002,
              k < 2 ? 0.502 : 0.002,
            );
          box(iron, X(u - span / 2, 0.08), 2.13, Z(u - span / 2, 0.08), 0.21, 4.26, 0.23);
          if (k !== 2) pool(
              X(u, 0.88),
              0.015,
              Z(u, 0.88),
              dx ? 9 : span * 1.7,
              dx ? span * 1.7 : 9,
              '#ff852d',
            );
          if (blade) {
            if (bay) continue;
            // Take the sign from the same tile as the storefront, including the bakery.
            const m = bakery || alt === 6 ? shops : alt > 6 ? lane : retail;
            const id = m === shops ? k : m === lane ? alt - 7 : alt;
            const columns = m === shops ? 2 : 3;
            const tileRows = m === lane ? 3 : 2;
            const ox = (id % columns) / columns + 0.006;
            const top = 1 - Math.floor(id / columns) / tileRows;
            const height = m === lane ? 0.081 : 0.109;
            box(frame, X(u, 1), 5.92, Z(u, 1), 0.13, 0.67, 2, rot);
            for (const e of [-1, 1]) {
              const v = u + e * 0.073;
              front(
                m,
                X(v, 1),
                5.92,
                Z(v, 1),
                1.95,
                0.61,
                rot + (e * pi) / 2,
                1 / columns - 0.012,
                height,
                ox,
                top - height - 0.004,
              );
            }
          }
        }
      }
    }
  }
  grade = 0;
  const paving = waterfront(cube, quad, pool, put);
  yield;
  eastBank(paving, cube, quad, pool, put);
  yield;
  wenhuiBridge(cube, quad, pool, put);
  const star = plaza(scene, put, pool);
  const people = civic(scene, cube, quad, pool, put);
  const fountain = (eye: T.Vector3, t: number, quality: number) => {
    steam(eye, t, quality);
    clockwork(eye, t);
    star(eye, t, quality);
    people(eye, t, quality);
  };
  overlooks(cube, quad, pool, put);
  southStop(cube, quad, pool, put);
  const strings = lanterns(scene, detail.lantern, iron);
  const cull = yield* batches.finish();
  return { ground, strings, fountain, ringDisplay, cull };
}
