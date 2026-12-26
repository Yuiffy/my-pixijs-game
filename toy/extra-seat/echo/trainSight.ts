import * as T from "three";
import { cast } from "./cast";
import { glow, pi, plane, scene } from "./art";
import { throughDoors } from "./insideSight";
import { clamp } from "./plan";
import { crossing, sight } from "./trainStory";
import type { Play } from "./play";

const base = -7.2;
const pools = new T.PlaneGeometry(2 * sight, 3.82);

// It is the red spill on the *whole floor*, not a triangle in the air, that
// matters. The two glints at the edges move exactly with the detection strip.
function projection() {
  const pulse = new T.Vector3();
  const material = new T.ShaderMaterial({
    uniforms: { pulse: { value: pulse } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      varying vec2 floorUV;
      void main() {
        floorUV = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,
    fragmentShader: `
      uniform vec3 pulse;
      varying vec2 floorUV;
      void main() {
        vec2 uv = floorUV;
        float x = (uv.x - .5) * 2.;
        float z = uv.y;
        float u = abs(x);
        float skim = max(.0, 1. - u * u);
        float column = 1. - smoothstep(.004,.041,abs(x - .055*sin(6.*z)));
        float wash = .78 - .26 * smoothstep(.4,1.,z);
        float edge = 1. - smoothstep(.002,.015,1.-u);
        float seam = smoothstep(.919,1.,u);
        float grain = fract(17.31*sin(dot(floor(uv*vec2(410.,280.)),vec2(4.21,12.832))));
        float skimLight = (1.-smoothstep(.01,.18,abs(.48+sin(uv.x*5.33+.27)*.15-z)));
        float film = (.81 + .16*grain + skimLight*.07 + .09*column)*wash;
        vec3 hot = vec3(1.,.047,.014);
        vec3 gold = vec3(1.,.292,.076);
        vec3 color = hot * (.43 * film + .26 * skim + seam*.13);
        color += mix(hot,gold,.36) * edge * .77;
        color += gold * (pulse.z * .16 + .212 * smoothstep(.91,1.,sin(7.*uv.x - pulse.y*.9))*skim);
        gl_FragColor = vec4(color,(.54 + .31*pulse.z) * pulse.x);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const area = new T.Mesh(pools, material);
  area.rotation.x = -pi / 2;
  area.position.set(0, base + 0.037, 75);
  scene.add(area);
  return { pulse, area };
}

export function trainWatch(i: number) {
  const passenger = cast("commuter", [2, 5, 8][i]);
  const { root } = passenger;
  root.rotation.y = pi;
  root.scale.setScalar(1.063);
  scene.add(root);
  const glare = glow(0, 0, 0, 0xff4c2e, 0.545, 0.208, 0.69);
  const phone = glow(0, 0, 0, 0xf66443, 0.462, 0.318);
  const { pulse, area } = projection();
  const down = new T.Color(0xa6f1de);
  const up = new T.Color(0xff5837);
  return (p: Play) => {
    const { x, focus, until } = p.gaze[i];
    const { closed, fold } = p.lineRide;
    const active = !p.lightsOut && !closed && !p.lineRide.knocks;
    const catching = Math.abs(focus - p.x) < sight && p.z > 73.11 && p.z < 76.91 && active;
    const strength = closed ? 1 - clamp(fold * 1.83 - 0.32 * i) : Number(active);
    area.visible = strength > 0;
    area.position.x = focus;
    pulse.set(strength, p.clock, catching ? p.exposure : 0);
    phone.visible = throughDoors(p, x - 0.558, x + 0.558, 75.564, 76.812);
    glare.visible = phone.visible && strength > 0;
    root.visible = phone.visible;
    if (!root.visible) return;
    root.position.set(x, base + 0.036, 76.417);
    // The phone attracts their gaze a fraction before the light goes out.
    // Glance up again just before it returns, so a late runner has a warning.
    const raise = p.lineRide.knocks
      ? clamp(1 - p.lineRide.knocks / 0.352)
      : p.lightsOut && !closed
        ? clamp(1 - (crossing - p.train) / 0.369)
        : strength;
    const glance = until > p.clock ? focus : catching ? p.x : x;
    const falling = closed ? clamp(fold * 1.82 - i * 0.266) : 0;
    const yaw = -Math.atan2(glance - x, Math.max(0.686, catching ? 76.41 - p.z : 1.47));
    passenger.update({
      time: p.clock,
      seated: 1,
      targetYaw: yaw * raise + (1 - raise) * -0.162,
      targetPitch: (0.81 + falling * 0.084) * (1 - raise) + (catching ? -0.109 : 0.082) * raise,
      light: 0.283 + 0.446 * raise + 0.304 * falling,
      warm: -0.587 + 0.536 * raise + 0.804 * falling,
      alarm: raise,
      distance: Math.hypot(p.x - x, p.z - 76.417),
    });
    passenger.eyes.getWorldPosition(glare.position);
    glare.position.z -= 0.019;
    glare.material.opacity = strength * (0.476 + 0.106 * Math.sin(6.1 * p.clock + i) + 0.24 * p.exposure);
    passenger.device.getWorldPosition(phone.position);
    phone.position.y += 0.037;
    phone.material.color.copy(down).lerp(up, strength);
    phone.material.opacity = 0.258 + 0.158 * strength + 0.043 * Math.sin(p.clock * 2.61 + i);
  };
}

// The carriage spans the station's large static slab. One narrow layer gives
// it a separate rubber floor, threshold markings and soft, moving reflections.
export function carriageLights() {
  const ride = new T.Vector3();
  const material = new T.ShaderMaterial({
    uniforms: { ride: { value: ride } },
    vertexShader: `
      varying vec3 point;
      void main(){
        point=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }
    `,
    fragmentShader: `
      varying vec3 point;
      uniform vec3 ride;
      float grit(vec2 p) {
        vec3 u=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
        u+=dot(u,u.yzx+19.19);
        return fract((u.x+u.y)*u.z);
      }
      void main() {
        vec2 pos=point.xz-vec2(0.,75.);
        float x=pos.x;
        float z=abs(pos.y);
        vec3 eye=cameraPosition-point;
        float d=length(eye);
        float noise=grit(floor(326.*pos));
        float grains=mix(.93+noise*.14,1.,smoothstep(1.3,5.,d));
        float door=1.-smoothstep(1.26,1.29,abs(x+14.*sign(pos.y)));
        float light=.64+.20*cos(.81*x)+.05*cos(2.1*x);
        vec3 base=vec3(.094,.127,.133)*(.74+.43*light);
        float line=1.-smoothstep(.007,.017,abs(z-.874));
        line*=1.-door;
        base=mix(base,vec3(.127,.19,.187),line);
        float seam=smoothstep(.493,.499,abs(fract(x*.16667)-.5));
        base*=1.-seam*.45;
        base*=1.-.7*smoothstep(.77,1.41,z)*(1.-door);
        float foot=length(vec2(mod(x+4.5,9.)-4.5,1.1*(pos.y-.642)));
        base*=1.-.6*(1.-smoothstep(.12,.51,foot));
        float tread=smoothstep(1.38,1.39,z)*(1.-smoothstep(1.46,1.47,z));
        base=mix(base,vec3(.63,.35,.076),tread*door*.76);
        vec2 r=pos-eye.xz*2.81/max(.62,eye.y);
        float lamps=.64+.32*cos(r.x*2.1+.2);
        float brush=grit(floor(pos*vec2(51.,242.)));
        float strip=exp(-7.34*abs(r.y+.103*(brush-.5)));
        float gloss=pow(1.-clamp(eye.y/d,0.,1.),2.);
        base+=vec3(.142,.217,.243)*strip*lamps*(.67+gloss);
        base+=vec3(.029,.053,.064)*gloss;
        vec3 reflection=mix(vec3(.096,.23,.26),vec3(.374,.107,.031),ride.z);
        float portal=.32+.27*cos(1.69*x+8.83*ride.x)+.35*z;
        base+=reflection*max(.0,portal)*ride.y*.53;
        base*=grains;
        base=mix(base,vec3(.00699,.0168,.0222),1.-exp(-d*d*.00191));
        gl_FragColor=vec4(base,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  plane(material, 0, base + 0.008, 75, 35.94, 3.79, 0, 0, -pi / 2);
  return (p: Play) => {
    const t = p.train;
    const passing = p.lightsOut ? clamp(Math.min(t, crossing - t) * 3.5) : 0;
    ride.set(t, passing, p.lineRide.chapter ? 1 - p.lineRide.fold : 0);
  };
}
