import * as T from "three";
import { scene } from "./art";

// A mug in the office and the bowls on the banquet table use the same
// translucent batch. Each thin plume broadens as it rises from the rim.
export class Steam {
  private drops: T.Matrix4[] = [];
  private batch: T.InstancedMesh | undefined;
  private tick = { value: 0 };
  add(x: number, y: number, z: number, height: number, visible = true) {
    const i = this.drops.length;
    this.drops.push(
      new T.Matrix4()
        .makeScale(height, Number(visible), (i * 0.618 + 0.27) % 1)
        .setPosition(x, y, z),
    );
    return i;
  }
  set(i: number, amount: number) {
    const m = this.drops[i];
    if (!this.batch || m.elements[5] === amount) return;
    m.elements[5] = amount;
    this.batch.setMatrixAt(i, m);
    this.batch.instanceMatrix.needsUpdate = true;
  }
  time(t: number) {
    this.tick.value = t;
  }
  mount(parent: T.Object3D = scene) {
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { tick: this.tick },
      vertexShader: `
        uniform float tick;
        varying vec2 st;
        varying float fade;
        varying float phase;
        void main(){
          vec4 p=instanceMatrix[3];
          float h=instanceMatrix[0].x;
          p.y+=h*uv.y;
          vec4 eye=modelViewMatrix*p;
          phase=tick*1.72+instanceMatrix[2].z*6.28;
          st=vec2(uv.x-.5,uv.y);
          eye.x+=(st.x*.94+.074*sin(.65*phase)*st.y)*h;
          fade=instanceMatrix[1].y*(1.-smoothstep(3.,10.,length(eye.xyz)));
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader: `
        varying vec2 st;
        varying float fade;
        varying float phase;
        void main(){
          float v=st.y;
          float u=st.x+.075*sin(7.2*v-phase)+.026*cos(15.*v-1.21*phase);
          float b=st.x-.086*sin(9.*v-.81*phase)+.071;
          float spread=.045+.114*v;
          float density=.26*exp(-pow(abs(u)/spread,2.))+.18*exp(-pow(abs(b)/spread,2.));
          density*=smoothstep(.0,.11,v)*(1.-smoothstep(.08,1.,v));
          gl_FragColor=vec4(.88,.86,.77,density*fade);
          #include <colorspace_fragment>
        }`,
    });
    this.batch = new T.InstancedMesh(
      new T.PlaneGeometry(1, 1),
      material,
      this.drops.length,
    );
    this.drops.forEach((m, i) => this.batch!.setMatrixAt(i, m));
    parent.add(this.batch);
  }
}
