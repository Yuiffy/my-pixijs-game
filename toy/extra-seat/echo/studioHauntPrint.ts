import * as T from "three";
import { cast } from "./cast";

// Bind the emulsion to the clothes and skin, before skeletal animation.
// Nitrate streaks remain on the sitter even when they turn their head.
const emulsion = `
  uniform vec4 printState;
  #ifdef ONCLOTH
    varying float onCloth;
  #endif
  #ifdef CONTACT
    varying float onStrip;
  #endif
  varying vec3 pigment, viewN, bindP, eyeP;
  varying float family;
  varying vec2 textUV;
  uniform sampler2D labels;
  float hash(vec2 p) {
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1079,.0996));
    q+=dot(q,q.yzx+19.19);
    return fract((q.x+q.y)*q.z);
  }
  void main() {
    #ifdef ONCLOTH
      if(abs(onCloth)>2.128) discard;
    #endif
    #ifdef CONTACT
      if(onStrip<1.086 || onStrip>1.836)discard;
    #endif
    float lift=printState.x;
    float negative=printState.y;
    float alpha=printState.z;
    float shadow=printState.w;
    if(alpha<1. && hash(floor(gl_FragCoord.xy))>alpha) discard;
    vec3 n=normalize(viewN);
    vec3 v=normalize(eyeP);
    n=faceforward(n,-v,n);
    float key=max(.0,dot(n,normalize(vec3(-.76,.34,.407))));
    float rim=pow(1.-max(0.,dot(n,v)),2.3);
    float second=max(.0,dot(n,normalize(vec3(.9,.27,.12))));
    float silver=dot(pigment,vec3(.27,.60,.13));
    vec2 uv=bindP.xy+bindP.zz*vec2(.19,.07);
    float fine=1.-smoothstep(.001,.006,max(fwidth(uv.x),fwidth(uv.y)));
    float grain=(hash(floor(uv*778.))-.5)*fine;
    float band=uv.x*92.+.26*sin(15.*uv.y)+.11*sin(77.*uv.y);
    float scratch=smoothstep(.95,1.,fract(band))*step(.90,hash(vec2(floor(band),1.)));
    float hole=smoothstep(.986,1.,hash(floor(uv*93.)))*fine;
    float torn=smoothstep(.89,.96,fract(10.2*uv.y+uv.x+.02*sin(172.*uv.x)));
    float fill=.029+.96*key+.046*second;
    float value=(.056+silver)*fill+.083*rim;
    value+=.036*grain+.089*hole+(.27*scratch+.022*torn)*fine;
    vec3 paper=mix(vec3(.007,.004,.008),vec3(.86,.78,.61),clamp(value,0.,1.));
    paper+=vec3(.021,.084,.093)*(rim+.28*key);
    paper+=vec3(.64,.043,.012)*(second*second*.31+rim*.49)*(.48+lift);
    if(family>3.5 && family<4.5)paper*=.10;
    if(family>9.5 && family<10.5)paper*=texture2D(labels,vec2(textUV.x,.51+textUV.y*.485)).rgb;
    if(family>10.5 && family<11.5)paper*=texture2D(labels,vec2(.001+textUV.x*.247,textUV.y*.49)).rgb;
    if(family>4.5 && family<6.5)paper=vec3(1.,.45,.11)*(.62+lift);
    if(family>13.5 && family<14.5) paper*=vec3(1.31,.37,.28);
    if(family>.5 && family<1.5) {
      float tear=abs(bindP.x+.014*sin(23.*bindP.y)+.006*sin(76.*bindP.y)-.035);
      paper+=vec3(.27,.21,.13)*(1.-smoothstep(.0006,.0028,tear));
    }
    vec3 ink=vec3(.002,.0009,.003)+vec3(.103,.055,.033)*(.29*key+.81*rim+.08*scratch+hole);
    if(family>4.5 && family<6.5) ink=vec3(1.,.15,.035);
    vec3 inverted=vec3(.52,.95,1.)*clamp(.81-1.18*value+.67*rim,.086,1.);
    vec3 c=mix(mix(paper,ink,shadow),inverted,negative);
    #ifdef CONTACT
      c*=vec3(1.,.81,.61);
    #endif
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function printGuest(variant: number, shadow = false, strip = false) {
  const actor = variant === -2 ? cast("date") : variant < 0 ? cast("watcher") : cast("guest", variant);
  const printState = new T.Vector4(0, 0, 1, Number(shadow));
  for (const obj of actor.root.children) {
    if (!(obj instanceof T.Mesh) || !(obj.material instanceof T.ShaderMaterial)) continue;
    if (!obj.material.uniforms.rig) {
      obj.visible = !shadow && !strip;
      continue;
    }
    obj.material.uniforms.printState = { value: printState };
    if (shadow || strip) {
      // Undo only the depth compression in the light calculation. The ink
      // keeps a legible profile even while the body is pressed into glass.
      const projection = strip ? 0.027 : 0.053;
      const start = strip ? "varying float onStrip;\n" : "varying float onCloth;\n";
      const crop = strip ? "onStrip=(modelMatrix*vec4(p,1.)).y;" : "onCloth=(modelMatrix*vec4(p,1.)).x;";
      if (strip) obj.material.defines.CONTACT = 1;
      else obj.material.defines.ONCLOTH = 1;
      obj.material.vertexShader =
        start +
        obj.material.vertexShader.replace(
          "gl_Position=projectionMatrix*pos;",
          `vec3 worldN=vec3(vec4(viewN,0.)*viewMatrix);
        worldN.z*=${projection};
        viewN=mat3(viewMatrix)*worldN;
        ${crop}
        gl_Position=projectionMatrix*pos;`,
        );
    }
    if (variant === -2) {
      // Preserve Lin's eyes, wool and combed hair from the live portrait.
      // Her own colour returns as the surrounding exposures drop away.
      obj.material.fragmentShader = `varying float onStrip;\nuniform vec4 printState;\n${obj.material.fragmentShader.replace(
        "#include <tonemapping_fragment>",
        `if(onStrip<1.086 || onStrip>1.836)discard;
        vec3 dye=gl_FragColor.rgb;
        float luma=dot(dye,vec3(.24,.68,.08));
        vec3 latent=vec3(.66,.716,.62)*clamp(.81-1.24*luma,.09,.91);
        gl_FragColor.rgb=mix(dye,latent,printState.y);
        #include <tonemapping_fragment>`,
      )}`;
    } else obj.material.fragmentShader = emulsion;
  }
  return { ...actor, printState };
}

// Two nested rosewood rails, brass fretwork and handles. Every strip and
// tack shares one instanced draw call. Local y=0 is the centre of the grip.
export function moulding() {
  const pieces: { matrix: T.Matrix4; tint: number }[] = [];
  const wood = 0x511821;
  const lacquer = 0x96342b;
  const gold = 0xf6bf70;
  const shade = 0x371e13;
  const line = 0xb37946;
  const bar = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: number,
    angle = 0,
  ) => {
    const matrix = new T.Matrix4().makeRotationZ(angle);
    matrix.scale(new T.Vector3(w, h, d));
    matrix.setPosition(x, y, z);
    pieces.push({ matrix, tint });
  };
  const width = 0.794;
  const height = 0.849;
  const centre = 0.104;
  for (const [inset, thickness, depth, z, tint] of [
    [0, 0.105, 0.078, 0, wood],
    [0.051, 0.017, 0.097, 0.01, line],
    [-0.034, 0.019, 0.045, 0.028, lacquer],
    [0.011, 0.037, 0.019, 0.045, shade],
    [0.015, 0.008, 0.014, 0.053, gold],
    [0.071, 0.022, 0.049, 0.004, shade],
    [0.08, 0.009, 0.055, 0.008, gold],
  ]) {
    for (const s of [-1, 1]) {
      bar(s * (width - inset), centre, z, thickness, 2 * (height - inset) - thickness, depth, tint);
      bar(0, centre + s * (height - inset), z, 2 * (width - inset) + thickness, thickness, depth, tint);
    }
  }
  for (const s of [-1, 1]) {
    bar(s * 0.484, 0, 0, 0.529, 0.034, 0.029, shade);
    bar(s * 0.494, 0, 0.014, 0.534, 0.009, 0.006, line);
    bar(s * 0.259, 0, 0, 0.034, 0.184, 0.037, lacquer);
    for (const t of [-1, 1]) {
      bar(s * 0.259, t * 0.085, 0, 0.043, 0.023, 0.045, gold);
      const y = centre + t * height;
      bar(s * 0.778, y, 0.064, 0.056, 0.056, 0.021, gold, Math.PI / 4);
      bar(s * 0.778, y, 0.078, 0.042, 0.042, 0.018, lacquer, Math.PI / 4);
      for (const k of [0.104, 0.133]) {
        bar(s * (width - k), y - t * 0.147, 0.031, 0.011, 0.125, 0.018, line);
        bar(s * (width - 0.147), y - t * k, 0.031, 0.125, 0.011, 0.018, line);
      }
      bar(s * 0.631, y - t * 0.161, 0.038, 0.063, 0.063, 0.022, line, Math.PI / 4);
      bar(s * 0.631, y - t * 0.161, 0.056, 0.043, 0.043, 0.023, wood, Math.PI / 4);
      bar(s * 0.631, y - t * 0.161, 0.072, 0.017, 0.017, 0.009, gold, Math.PI / 4);
    }
    for (let j = 0; j <= 6; j++) {
      bar(s * 0.78, centre + (j - 3) * 0.208, 0.061, 0.018, 0.018, 0.011, line, Math.PI / 4);
    }
  }
  const sheen = new T.Vector4();
  const trim = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.ShaderMaterial({
      uniforms: { response: { value: sheen } },
      vertexShader: `
      varying vec3 tint, axis, grain;
      uniform vec4 response;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        p.x-=sign(p.x)*max(0.,abs(p.x)-.303)*response.w;
        gl_Position=projectionMatrix*modelViewMatrix*p;
        axis=normalMatrix*mat3(instanceMatrix)*normal;
        grain=p.xyz;
        tint=instanceColor;
      }`,
      fragmentShader: `
      uniform vec4 response;
      varying vec3 tint, axis, grain;
      void main(){
        vec3 n=normalize(axis);
        float lights=.39+.51*max(.0,dot(n,normalize(vec3(-.31,.61,.76))));
        float grainline=sin(grain.y*536.+sin(grain.x*118.)+sin(grain.y*149.)*2.);
        vec3 c=tint*(lights+.056*grainline);
        c+=vec3(.18,.027,.023)*response.x*(.45+tint.r);
        c=mix(c,vec3(.181,.414,.536)+tint*.3,response.y);
        if(fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00583))))>response.z) discard;
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
    pieces.length,
  );
  const color = new T.Color();
  pieces.forEach(({ matrix, tint }, i) => {
    trim.setMatrixAt(i, matrix);
    trim.setColorAt(i, color.set(tint));
  });
  return { trim, sheen };
}
