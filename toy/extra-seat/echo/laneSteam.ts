import * as T from "three";
import type { LaneBatch } from "./laneBatch";

// Condensation above open pots. Sheets are transformed in view space and
// diffuse as they travel away from the rim.
export function kitchenSteam(batch: LaneBatch, sources: number[][]) {
  const clock = { value: 0 };
  const material = new T.ShaderMaterial({
    uniforms: { clock },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float clock;
      varying vec2 st;
      varying float fade;
      void main(){
        vec4 p=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        float seed=instanceMatrix[0].x;
        float f=fract(seed+clock*.67);
        bool table=p.z>39.18 && p.z<39.56 && p.x>9.7 && p.x<11.1;
        p.y+=(table?.44:.91)*f;
        p.x+=f*.113*cos(5.2*f+1.3*clock+seed*7.);
        p.z+=f*.166*sin(4.2*f+clock+seed*6.4);
        vec4 v=viewMatrix*p;
        v.xy+=(table?.49:1.)*vec2(.67,.85)*(.21+f)*position.xy;
        st=uv*2.-1.;
        fade=sin(f*3.14159)*(table?.038:.088)*(1.-smoothstep(4.,14.,length(v.xyz)));
        gl_Position=projectionMatrix*v;
      }
    `,
    fragmentShader: `
      varying vec2 st;
      varying float fade;
      void main(){
        float shape=1.-smoothstep(.13,.993,length(st));
        gl_FragColor=vec4(.9,.8,.69,fade*shape);
        #include <colorspace_fragment>
      }
    `,
  });
  const unit = 9;
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(1, 1), material, sources.length * unit);
  sources.forEach(([x, y, z], i) => {
    for (let n = 0; n < unit; n++) {
      const seed = n / unit + (i + 1) * 0.039;
      mesh.setMatrixAt(
        i * unit + n,
        new T.Matrix4()
          .makeScale(seed, 1, 1)
          .setPosition(x + 0.052 * Math.sin(n * 2.4), y, z + 0.059 * Math.cos(n * 2.4)),
      );
    }
  });
  batch.root.add(mesh);
  return (time: number) => {
    clock.value = time;
  };
}
