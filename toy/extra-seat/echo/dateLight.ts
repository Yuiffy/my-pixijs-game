import * as T from "three";
import { paint } from "./art";
import { terraceScan } from "./hoursKit";
import { rugMap } from "./datePrints";
import { contactGLSL } from "./dateOcclusion";
import { chargeOrigin, riverX } from "./datePlan";
import type { DateSceneState } from "./datePlan";

export type ShadeState = ReturnType<typeof makeMood>;
export function makeMood() {
  return {
    t: { value: 0 },
    fear: { value: 0 },
    peace: { value: 0 },
    shockOrigin: { value: new T.Vector2() },
    shock: { value: 99 },
    paneWave: { value: new T.Vector4(0, 0, 0, -1) },
  };
}

type GlowSource = { x: number; z: number; color: number; r: number; power: number };
type Contact = { x: number; z: number; w: number; d: number; opacity: number; tilt: number };
export function dateLighting(mood: ShadeState) {
  const sources: GlowSource[] = [];
  const contacts: Contact[] = [];
  const atlas = { value: null as T.Texture | null };
  const mirror = { value: null as T.Texture | null };
  const dark = { value: null as T.Texture | null };

  const uniforms = {
    ...mood,
    city: { value: null as T.Texture | null },
    structure: { value: null as T.Data3DTexture | null },
    atlas,
    mirror,
    dark,
    rug: { value: rugMap() },
    stone: { value: terraceScan("concrete_floor_02_diff_1k.jpg") },
    normalTex: { value: terraceScan("concrete_floor_02_nor_gl_1k.jpg") },
    oak: { value: terraceScan("wood_table_001_diff_1k.jpg") },
  };

  function bake() {
    const width = 768;
    const height = 1344;
    const unit = 16;
    const u = (x: number) => (x - riverX + 24) * unit;
    const v = (z: number) => (z + 2) * unit;
    const lampMap = (specular: boolean) => paint(width, height, (c, w, h) => {
        c.fillStyle = specular ? "#040606" : "#142332";
        c.fillRect(0, 0, w, h);
        c.globalCompositeOperation = "lighter";
        for (const { x, z, r, power, color } of sources) {
          const distance = Math.max(0.14, specular ? r * 0.31 : r);
          const tone = new T.Color(color).getHexString();
          const gradient = c.createRadialGradient(u(x), v(z), 0, u(x), v(z), distance * unit);
          gradient.addColorStop(0, `#${tone}ff`);
          gradient.addColorStop(0.28, `#${tone}${specular ? "8e" : "b6"}`);
          gradient.addColorStop(0.62, `#${tone}${specular ? "28" : "51"}`);
          gradient.addColorStop(1, `#${tone}00`);
          c.globalAlpha = Math.min(1, power * (specular ? 1.18 : 0.68));
          c.fillStyle = gradient;
          c.fillRect(
            u(x) - distance * unit,
            v(z) - distance * unit,
            2 * distance * unit,
            2 * distance * unit,
          );
        }
      });
    atlas.value = lampMap(false);
    mirror.value = lampMap(true);
    dark.value = paint(width, height, (c, w, h) => {
      c.fillStyle = "white";
      c.fillRect(0, 0, w, h);
      for (const { x, z, w: dx, d: dz, opacity, tilt } of contacts) {
        c.save();
        c.translate(u(x), v(z));
        c.rotate(-tilt);
        c.scale(Math.max(dx * 0.5, 0.06) * unit, Math.max(dz * 0.5, 0.06) * unit);
        const a = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        a.addColorStop(0, "#000");
        a.addColorStop(0.42, "#000b");
        a.addColorStop(0.76, "#0004");
        a.addColorStop(1, "#0000");
        c.fillStyle = a;
        c.globalAlpha = opacity;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
      }
    });
    for (const texture of [atlas.value, mirror.value, dark.value]) {
      texture.colorSpace = T.NoColorSpace;
      texture.flipY = false;
    }
  }

  return {
    uniforms,
    bake,
    lamp(x: number, z: number, color: number, r: number, power = 1) {
      sources.push({ x, z, color, r, power });
    },
    contact(x: number, z: number, w: number, d: number, opacity = 0.75, tilt = 0) {
      contacts.push({ x, z, w, d, opacity, tilt });
    },
  };
}

export const dateFog = `
  uniform float t, fear, peace, shock;
  uniform vec2 shockOrigin;
  varying vec3 wp;
  vec3 air(vec3 col){
    float d=length(wp-cameraPosition);
    float mist=1.-exp(-.00082*d*d*(1.+.32*fear));
    vec3 haze=mix(vec3(.016,.04,.069),vec3(.025,.015,.039),fear);
    haze=mix(haze,vec3(.083,.056,.072),peace*.63);
    mist=max(mist,smoothstep(26.,32.8,d));
    return mix(col,haze,mist);
  }
  float panic(){
    return fear*(.974+.026*sin(12.3*t+.4*wp.z+.2*wp.x));
  }
  vec3 lamps(vec3 tint){
    float f=panic();
    float rose=clamp((tint.r-tint.b)*2.2,0.,1.);
    vec3 cold=mix(vec3(.11,.32,.57),vec3(1.12,.028,.024),rose);
    float pulse=1.-smoothstep(.08,.93,abs(sin(wp.z*.33+2.18*t)));
    return mix(tint,(.41+.53*pulse)*cold*dot(tint,vec3(.43,.34,.23)),.97*f);
  }
  vec3 caustic(vec3 lit){
    float burst=exp(-max(0.,shock)*3.);
    vec2 origin=shockOrigin;
    if(wp.z>49.)origin=vec2(220.,56.);
    float front=abs(wp.z-origin.y)+.51*abs(wp.x-origin.x)-shock*31.;
    float blackout=(1.-smoothstep(1.,11.,abs(front)))*fear;
    float flicker=.5+.5*sin(53.*t+.46*wp.z);
    return lit*(1.-.87*blackout+1.77*burst*flicker);
  }
`;

export const panorama = `
  uniform sampler2D city;
  vec3 skyColor(vec3 dir){
    float u=.5+atan(dir.x,dir.z)*.15915494;
    float v=.467+asin(clamp(dir.y,-1.,1.))*.823;
    v=clamp(v,.005,.995);
    vec3 a=texture2D(city,vec2(u,v)).rgb;
    a*=.8+.057*sin(t*1.2+u*386.0);
    // The painted strip ends about 37 degrees above the river. Its last
    // scanline otherwise fans out into a spinning pinwheel at the zenith.
    vec3 above=vec3(.0025,.0068,.0168)*(1.+dot(dir.xz,vec2(.18,-.28)));
    a=mix(a,above,smoothstep(.446,.598,dir.y));
    vec3 haze=mix(vec3(.02,.039,.065),vec3(.028,.014,.038),fear);
    a=mix(a,a*vec3(.85,.53,.83),fear);
    a=mix(a,vec3(.35,.165,.122),.19*peace);
    return a+haze*.32;
  }
`;

// Static architecture, furniture and leaves share the same light field.
// The light field has separate diffuse, compact reflection and contact passes.
export function dateSurface(lights: ReturnType<typeof dateLighting>) {
  return new T.ShaderMaterial({
    uniforms: lights.uniforms,
    vertexShader: `
      attribute float iKind;
      varying vec3 wp, nrm, base;
      varying float family;
      varying vec2 st;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        wp=(modelMatrix*p).xyz;
        mat3 m=mat3(instanceMatrix);
        vec3 sn=normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
        nrm=normalize(mat3(modelMatrix)*m*sn);
        base=instanceColor;
        family=iKind;
        st=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }
    `,
    fragmentShader: `${dateFog}
    ${contactGLSL}
    ${panorama}
    uniform sampler2D atlas, dark, mirror, stone, normalTex, oak, rug;
    varying vec2 st;
    varying vec3 nrm,base;
    varying float family;
    vec2 place(vec2 p){return vec2((p.x-${riverX - 24}.)/48.,(p.y+2.)/84.);}
    vec3 shade(vec3 p){
      vec3 a=texture2D(atlas,place(p.xz)).rgb;
      float crossLight=.87+.1*cos(p.x*.83)+.08*sin(p.z*1.28);
      return (.016+.91*a*a)*crossLight;
    }
    float joint(vec2 p, vec2 widths){
      vec2 d=abs(fract(p/widths+.5)-.5)*widths;
      float m=min(d.x,d.y);
      float px=max(.001,fwidth(m));
      return 1.-smoothstep(.002,.0035+px,m);
    }
    void main(){
      vec3 n=normalize(nrm);
      vec3 eye=cameraPosition-wp;
      float dist=length(eye);
      eye/=max(dist,.001);
      vec2 grid=abs(n.y)>.68?wp.xz:(abs(n.x)>.68?vec2(wp.z,-wp.y):vec2(wp.x,-wp.y));
      vec2 plan=wp.xz-vec2(${riverX}.,0.);
      vec3 mat=base;
      float gloss=.18;
      float metal=0.;
      float paver=0.;
      float wet=0.;
      float pooled=0.;
      float ring=0.;
      float wood=0.;
      float blade=0.;
      float lightOn=0.;
      float stonegrain=texture2D(stone,grid*.46).r;
      if (family<.5){
        mat*=max(.32,.45+stonegrain*1.35);
      } else if(family<1.5){
        wood=1.;
        gloss=.34;
        mat*=.38+texture2D(oak,grid*vec2(.62,1.08)).rgb*1.37;
      } else if(family<2.5){
        metal=1.;
        gloss=.65;
        mat*=.91+.25*stonegrain;
      } else if(family<3.5){
        gloss=.65;
      } else if(family<4.5){
        lightOn=1.;
      } else if(family<5.5){
        gloss=.045;
        mat*=.76+.45*stonegrain;
      } else if(family<6.5){
        blade=1.;
        gloss=.26;
        mat*=.55+.36*n.y+.38*stonegrain;
      } else if(family<7.5){
        paver=1.;
        float cool=step(6.,wp.z)*(1.-step(46.,wp.z));
        float inside=step(6.47,abs(plan.x))*(1.-step(16.53,abs(plan.x)))*step(16.,wp.z)*(1.-step(31.,wp.z));
        float awning=(1.-smoothstep(2.53,3.97,abs(plan.x)))*(1.-smoothstep(13.,15.,wp.z));
        wet=max(0.,cool-inside)*(1.-.91*awning);
        mat*=.34+1.32*stonegrain;
        mat*=.94-.28*joint(grid,vec2(.92,1.38));
        if(inside>.5 || wp.z>49.){
          mat*=vec3(1.22,1.06,.91);
        }
        float grit=texture2D(stone,grid*.113).r;
        vec3 fine=texture2D(normalTex,grid*.58).xyz*2.-1.;
        // Run-off collects in depressions in the stone. Use the existing
        // skyline here too, so the reflections respond to turning your head.
        pooled=wet*smoothstep(.41,.511,grit+.245*(stonegrain-.45));
        float ripple=sin(11.*t+64.*grit+8.*grid.y);
        vec2 rough=.114*fine.rg+.012*ripple*wet;
        if(wet>.16 && dist<14.) {
          vec2 tile=grid*1.34, cell=floor(tile);
          vec2 seed=fract(sin(vec2(dot(cell,vec2(31.32,14.91)),dot(cell,vec2(16.2,22.5))))*891.41);
          float a=fract(t*(.81+.88*seed.y)+13.75*seed.x);
          vec2 p=fract(tile)-.24-.52*seed;
          float d=length(p), edge=d-a*(.119+.12*seed.x)+fine.x*.014;
          ring=(1.-smoothstep(.001,.013,abs(edge)))*(1.-a)*wet*(1.-smoothstep(5.,12.,dist));
          ring*=.29+.54*pooled;
          rough+=p/max(.02,d)*ring*.21;
        }
        n=normalize(vec3(n.xz+rough*(1.-.66*pooled),n.y).xzy);
        mat*=1.-.31*pooled;
        gloss=.37+wet*(.32+.25*smoothstep(.29,.55,grit));
      } else if(family<8.5){
        mat*=1.-(.36*joint(grid,vec2(.52,.25)));
        mat*=.85+.49*stonegrain;
        gloss=.28;
      } else if(family<9.5){
        lightOn=2.;
      } else if(family<10.5){
        mat*=.91+.22*stonegrain;
        gloss=.16;
      } else if(family<11.5){
        mat*=max(.33,.41+stonegrain*1.37);
      } else if(family<12.5){
        mat*=texture2D(rug,st).rgb*(.21+1.46*texture2D(stone,grid*1.71).r);
        gloss=.026;
      }

      vec3 key=normalize(vec3(-.52,.83,-.34));
      float lum=max(0.,dot(n,key));
      float view=max(0.,dot(n,eye));
      float fr=pow(max(0.,1.-view),3.);
      float power=.53+.61*lum+.12*view;
      vec3 field=shade(wp+.23*n);
      float f=panic();
      float heat=smoothstep(50.,56.,wp.z);
      float whole=clamp((peace*.97+heat*.22),0.,1.);
      vec3 lit=field*power+vec3(.022,.038,.06);
      float sun=clamp((wp.y-1.02)*.19,0.,.64);
      lit+=sun*vec3(.088,.115,.18);
      float sweep=1.-smoothstep(.06,.81,abs(sin(wp.z*.33+2.18*t)));
      float rim=smoothstep(.32,1.,n.z*.72+n.y*.38+.32)*sweep;
      vec3 panicLight=vec3(.033,.061,.117)+field*vec3(.17,.037,.11)*power;
      panicLight+=vec3(.57,.011,.022)*rim*(.32+field.r);
      lit=mix(lit,panicLight,f);
      lit=mix(lit,vec3(.121,.087,.071)+field*vec3(1.11,.961,.844)*power,whole*.84);
      lit*=blocking(wp,n,key);
      if(family>10.5 && family<11.5) {
        float center=wp.z>63.&&wp.z<68.?2.8:-2.8;
        float u=abs(mod(plan.x-center,2.35)-1.175);
        float v=abs(wp.y-2.18);
        float radius=.21+v*.52;
        float cone=(1.-smoothstep(.07,radius,u))*exp(-1.59*v);
        lit+=lamps(vec3(1.,.59,.24))*(.61*cone+.73*exp(-3.7*length(vec2(u,v*.59))));
      }
      vec3 albedo=mat*lit;
      if(blade>.5) albedo+=mat*(.19+.45*pow(1.-view,3.))*lit;
      if(metal>.5){
        vec3 ev=reflect(-eye,n);
        float studio=smoothstep(.77,.97,abs(sin(ev.y*4.9+.44*ev.x)));
        albedo+=mat*(.42+.85*fr)*(.21+studio)*lit;
        albedo+=lit*(.07+.37*fr)*pow(studio,5.);
      }
      if(wood>.5 || gloss>.31){
        vec3 soft=normalize(key+eye);
        albedo+=min(lit,vec3(1.))*pow(max(0.,dot(soft,n)),26.)*gloss*.137;
      }
      if(paver>.5){
        vec2 off=eye.xz/max(.19,eye.y);
        vec2 ground=wp.xz+n.xz*4.;
        vec3 sparkle=vec3(0.);
        for(int i=0; i<4; i++){
          float zone=1.09+float(i)*.59;
          vec3 refl=texture2D(mirror,place(ground-off*zone)).rgb;
          sparkle+=refl*refl*.245;
        }
        vec3 gl=lamps(sparkle)*gloss*(.22+fr*1.89+wet*.45);
        albedo+=gl+vec3(.015,.037,.084)*fr*wet;
        if(wet>.16){
          vec3 reflected=skyColor(reflect(-eye,n));
          albedo+=reflected*(.045+.36*pooled)*(.21+fr*1.44);
          albedo+=lamps(vec3(.065,.112,.154))*ring;
        }
      }
      float aa=texture2D(dark,place(wp.xz)).r;
      float occ=mix(.18+.82*aa,1.,smoothstep(.02,.74,wp.y));
      albedo*=occ;
      albedo=albedo/(1.+.33*albedo);
      if(lightOn>.5) albedo=(lightOn>1.5?base:lamps(base))*(1.28+.18*view);
      if(family>12.5){
        float center=pow(max(0.,view),2.21);
        float paper=.73+.49*stonegrain+.044*sin(133.*st.y);
        vec3 silk=base*vec3(.46,.14,.11)+vec3(.91,.27,.031)*center;
        albedo=lamps(silk)*paper;
      }
      gl_FragColor=vec4(air(caustic(albedo)),1.);
      #include <colorspace_fragment>
    }
    `,
  });
}

export function moveMood(mood: ShadeState, seconds: number, state: DateSceneState, dt: number) {
  if (state.chase && mood.fear.value === 0 && !state.kind) mood.shock.value = 0;
  mood.shock.value += dt;
  const origin = chargeOrigin(state);
  mood.shockOrigin.value.set(origin.x, origin.z);
  mood.t.value = seconds;
  const { pane } = state;
  const trace = mood.paneWave.value;
  if (pane && pane.age < (pane.count ? 0.88 : 0.42) && state.chase && !state.kind) {
    const { mark } = pane;
    trace.set(mark.x, mark.y, mark.z, pane.age + pane.count);
  } else if (!pane && state.chase && !state.kind && trace.w >= 3 && trace.w + dt < 4.82) {
    // Let the last streaks run down even after the pursuer turns away.
    // Don't retain the character, a sound source, or another render target.
    trace.w += dt;
  } else trace.w = -1;
  const approach = (from: number, to: number, rate: number) => {
    const adjusted = from + (to - from) * (1 - Math.exp(-dt * rate));
    return Math.abs(adjusted - to) < 0.001 ? to : adjusted;
  };
  mood.fear.value = approach(
    mood.fear.value,
    state.chase && !state.kind ? 1 : 0,
    state.chase ? 7.7 : 4.2,
  );
  mood.peace.value = approach(mood.peace.value, state.kind ? 1 : 0, 3.9);
}
