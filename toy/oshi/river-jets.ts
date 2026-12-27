import * as T from 'three';

// OSM 1044328365, elongated parallel to the north bank. Compress the
// raft east of the pier and leave the moving water bus its full beam.
export const showX = 100;
export const showZ = 174.1;
export const jetSpan = 112;
export const jetSlope = 0.071;
export const jetZ = (x: number) => showZ - jetSlope * (x - showX);
export const showSeat = { x: 79, z: 150, y: -6, name: '水上喷泉', icon: '泉' };

const choreography = `
const float pi = 3.14159265;
const float span = ${jetSpan.toFixed(1)};
const vec2 line = vec2(${showX.toFixed(1)}, ${showZ});
const float tilt = ${jetSlope};
float signWave(float u){return .5+.5*sin(u);}
float swell(float t,float phase){
  float d=abs(fract(t/32.+phase)*2.-1.);
  return 1.-smoothstep(.16,.32,d);
}
vec3 lighting(float u,float t,float row){
  vec3 blue=vec3(.03,.46,1.41);
  vec3 ice=vec3(.27,1.08,1.53);
  vec3 cherry=vec3(1.31,.026,.164);
  vec3 amber=vec3(1.39,.545,.085);
  vec3 violet=vec3(.63,.146,1.27);
  vec3 a=mix(blue,ice,signWave(t*1.7-u*21.+row));
  vec3 b=mix(cherry,violet,signWave(t*1.05+11.*u));
  vec3 c=mix(amber,vec3(1.35,.12,.063),signWave(t*.96-u*6.));
  vec3 d=mix(blue,violet,signWave(t*1.75+u*17.));
  vec3 light=a*swell(t,.5)+b*swell(t,.25)+c*swell(t,.0)+d*swell(t,-.25);
  return light*(.87+.14*sin(t*1.15-abs(u)*12.+row));
}
float height(float u,float t,float v){
  float centred=exp(-56.*u*u);
  float bands=.5+.5*cos(u*25.1327);
  float l=signWave(9.*abs(u)-1.76*t+v*.71);
  float front=signWave(5.*u-1.08*t+v*.61);
  float a=1.2+1.61*front+3.82*bands*bands;
  float b=2.63+13.51*l;
  float c=3.+4.17*front+(8.+4.7*l)*bands*bands;
  float d=2.98+4.45*front+(11.31+7.1*l)*centred;
  return (a*swell(t,.5)+b*swell(t,.25)+c*swell(t,.0)+d*swell(t,-.25))*(1.-.2*abs(u));
}`;

// Illumination in the water is evaluated where the reflected viewing
// ray crosses the nozzle line. It follows the same chase as the actual
// jets. Break it up with wave normals, especially at grazing angles.
export const jetReflection = `${choreography}
vec3 fountainLight(vec3 p, vec3 r, vec2 wave, float chop, float t){
  float den=r.z+tilt*r.x;
  float dz=line.y-p.z-tilt*(p.x-line.x);
  if(dz*den<=0. || abs(den)<.004)return vec3(0.);
  float reach=dz/den;
  if(reach>166.)return vec3(0.);
  float x=p.x+r.x*reach+(.45+.11*reach)*wave.x+chop*1.74;
  float u=(x-line.x)*2./span;
  float h=r.y*reach+chop*(4.1+.211*reach)+wave.y;
  if(abs(u)>1.046||h>29.)return vec3(0.);
  float glow=exp(-abs(h)*.223);
  float end=1.-smoothstep(.986,1.061,abs(u));
  float band=abs(fract(u*20.+.5)-.5);
  float shaft=exp(-band*6.29);
  float shimmer=clamp(.49+3.66*wave.x+2.24*chop, .1,1.48);
  float high=height(u,t,0.);
  float prism=1.-smoothstep(high*.65,high*1.25+1.,abs(h));
  return lighting(u,t,.0)*end*(glow*.23+prism*(.12+.36*shaft))*shimmer*exp(-reach*.017);
}`;

const kinematics = `${choreography}
uniform float t;
attribute vec4 nozzle;
attribute vec2 detail;
varying vec3 colour;
varying vec3 v;
vec3 water(float s){
  float u=nozzle.x;
  float kind=nozzle.y;
  float side=nozzle.z;
  float group=nozzle.w;
  float phase=t*.986+group*4.55;
  float a=swell(t,.5);
  float b=swell(t,.25);
  float c=swell(t,0.);
  float d=swell(t,-.25);
  float z=0.;
  float x=u*span*.5;
  float h=height(u,t,0.);
  float intensity=1.;
  float jitter=sin(phase-u*3.94);
  float rise=4.*s*(1.-s);
  if(kind<.5){
    // Rear rank: almost vertical jets. A little wind sends falling
    // droplets downstream, keeping rising and falling water distinct.
    z=2.87;
    x+=s*(.41+.63*jitter)+d*1.7*s*sin(u*8.+t);
    z+=s*.53;
    intensity=.88-.33*a;
  } else if(kind<1.5) {
    // Two interwoven low arches pass the other row on opposite sides.
    z=side*1.606;
    h=2.686+1.71*signWave(t*1.19+u*12.)+a*5.754+c*3.04+d*1.12;
    x+=side*(s-.5)*(7.82+a*2.82+.6*jitter);
    z+=side*s*.72;
    intensity=.43+.65*a+.33*c+.19*d;
  }else if(kind<2.5){
    // Three fans. The central lance rises above the drifting sheets.
    h=5.+3.25*signWave(phase+u)+c*9.26+d*11.06;
    x+=side*(s-.21)*(.29*c+.18*d+.04)*h;
    h*=1.-abs(side)*.38;
    z=-.21+abs(side)*.9;
    intensity=.47+.56*c+.69*d;
  }else{
    float ang=group*6.2831853;
    float radius=2.34+(s-.5)*(3.25+sin(phase));
    x+=radius*cos(ang);
    z=radius*sin(ang)-.51;
    h=1.34+signWave(t*1.77+ang)*1.31+1.4*b;
    intensity=.62+.4*b+.27*d;
  }
  float width=(.039+.126*rise+.216*s*s)*(kind<.5?1.:kind<1.5?.85:kind<2.5?1.31:.61);
  colour=lighting(u,t,1.5*kind);
  if(kind>1.5) colour=mix(colour,vec3(.743,.93,.981),.304*rise);
  v=vec3(s,intensity,width);
  return vec3(line.x+x,-.544+h*rise,line.y-tilt*x+z);
}`;

export function riverJets(root: T.Group) {
  const t = { value: 0 };
  const group = new T.Group();
  root.add(group);
  const streams: number[][] = [];
  const fine: number[][] = [];
  // Coarser settings drop the mist and outer fan ribs but keep the show.
  for (let j = 0; j <= 40; j++) {
    const u = j / 20 - 1;
    streams.push([u, 0, 0, j * 0.79]);
    if (j % 4 === 2) for (const side of [-1, 1]) for (let k = -1; k <= 1; k++) streams.push([u + 0.005 * k, 1, side, j * 0.77 + k * 0.057]);
  }
  for (const u of [-0.625, 0, 0.625]) {
    for (let j = -6; j <= 6; j++) streams.push([u, 2, j / 6, u + 0.4]);
    for (let j = 0; j < 20; j++) fine.push([u, 3, 1, j / 20]);
  }
  const all = streams.concat(fine);
  const attributes = (geometry: T.BufferGeometry, positions: number[], nozzles: number[], details: number[]) => {
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('nozzle', new T.Float32BufferAttribute(nozzles, 4));
    geometry.setAttribute('detail', new T.Float32BufferAttribute(details, 2));
    geometry.boundingSphere = new T.Sphere(new T.Vector3(showX, 9, showZ), 66);
  };
  const pos: number[] = [];
  const nozzles: number[] = [];
  const details: number[] = [];
  const indices: number[] = [];
  const slices = 22;
  for (const line of all) for (let j = 0; j <= slices; j++) {
      const a = pos.length / 3;
      for (const side of [-1, 1]) {
        pos.push(j / slices, side, 0);
        nozzles.push(...line);
        details.push(j / slices, side);
      }
      if (j < slices) indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  const geometry = new T.BufferGeometry();
  attributes(geometry, pos, nozzles, details);
  geometry.setIndex(indices);
  const jet = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      blending: T.AdditiveBlending,
      uniforms: { t },
      vertexShader: `${kinematics}
    varying float edge;
    varying float seed;
    void main(){
      float s=detail.x;
      vec3 a=water(max(.0,s-.002));
      vec3 b=water(min(1.,s+.002));
      vec3 p=water(s);
      vec3 eye=(viewMatrix*modelMatrix*vec4(p,1.)).xyz;
      vec2 normal=(viewMatrix*modelMatrix*vec4(b-a,.0)).xy;
      normal=normalize(vec2(normal.y,-normal.x)+vec2(.0001));
      seed=79.77*nozzle.x+nozzle.w*121.52;
      edge=detail.y;
      float width=v.z*(1.+.09*sin(seed+t*9.+s*27.));
      eye.xy+=normal*edge*width*2.177;
      v.y*=1.-smoothstep(159.,228.,-eye.z);
      gl_Position=projectionMatrix*vec4(eye,1.);
    }`,
      fragmentShader: `varying vec3 colour;
      varying vec3 v;
      varying float edge,seed;
      uniform float t;
      void main(){
        float s=v.x;
        float fine=sin(117.*s-t*9.+seed+edge*14.)*sin(73.*s-t*13.+seed+edge*9.);
        float centre=abs(edge+.076*fine);
        float glow=exp(-3.27*centre);
        float core=exp(-16.*centre*centre);
        float alpha=(core*.4+glow*.282)*(1.-s*.67)*v.y*(.91+.25*fine);
        gl_FragColor=vec4(colour+.11*core,alpha);
        #include <colorspace_fragment>
      }`,
    }),
  );
  jet.renderOrder = 13;
  group.add(jet);
  const sprayGeo = new T.BufferGeometry();
  const holes: number[] = [];
  const tips: number[] = [];
  const randoms: number[] = [];
  for (const [j, line] of all.entries()) for (let i = 0; i < 31; i++) {
      holes.push(0, 0, 0);
      tips.push(...line);
      randoms.push(((i * 73 + j * 41) % 257) / 257, ((i * 71 + j * 227) % 173) / 173);
    }
  attributes(sprayGeo, holes, tips, randoms);
  const spray = new T.Points(
    sprayGeo,
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      uniforms: { t },
      vertexShader: `${kinematics}
    void main(){
      float s=fract(t*(.392+detail.y*.101)+detail.x);
      vec3 p=water(s);
      float u=detail.y*76.257;
      float mist=sin(s*pi);
      p.xz+=vec2(sin(u),cos(u))*s*mist*detail.x*1.986;
      p.y+=mist*(detail.y-.55)*1.119;
      vec4 eye=modelViewMatrix*vec4(p,1.);
      v.y*=1.-smoothstep(127.,193.,-eye.z);
      gl_Position=projectionMatrix*eye;
      gl_PointSize=clamp((.68+mist*detail.x*4.)*85./max(-eye.z,6.),1.,23.);
    }`,
      fragmentShader: `varying vec3 colour;
      varying vec3 v;
      void main(){
        float q=1.-smoothstep(.0,.51,length(gl_PointCoord-.5));
        gl_FragColor=vec4(colour+.12,q*v.y*(.16+.255*v.x));
        #include <colorspace_fragment>
      }`,
    }),
  );
  spray.renderOrder = 14;
  group.add(spray);
  const raft = new T.Mesh(
    new T.BoxGeometry(jetSpan + 1.09, 0.219, 7.79),
    new T.MeshBasicMaterial({ color: '#14202a' }),
  );
  raft.position.set(showX, -0.569, showZ);
  raft.rotation.y = Math.atan(jetSlope);
  group.add(raft);
  const lights = new T.InstancedMesh(
    new T.BoxGeometry(0.269, 0.11, 0.301),
    new T.MeshBasicMaterial({ color: '#a3e9ff' }),
    162,
  );
  for (const side of [-1, 1]) for (let j = 0; j <= 80; j++) {
      const x = showX + jetSpan * (j / 80 - 0.5);
      lights.setMatrixAt((side < 0 ? 0 : 81) + j, new T.Matrix4().makeTranslation(x, -0.407, jetZ(x) + side * 3.72));
    }
  group.add(lights);
  return (time: number, quality: number, visible: boolean) => {
    group.visible = visible;
    if (!visible) return;
    t.value = time;
    geometry.setDrawRange(0, (quality > 0 ? all : streams).length * slices * 6);
    spray.visible = quality > 0;
    sprayGeo.setDrawRange(0, quality === 2 ? holes.length / 3 : streams.length * 31);
  };
}
