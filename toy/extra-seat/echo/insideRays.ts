import * as T from "three";
import { half, scene } from "./art";
import { base } from "./insideCraft";

// Light falls through the old mullions. The footprint stays fixed on the
// floor as the viewer moves, while motes drift across the same sheared volume.
export function shafts(count: number) {
  const tick = { value: 0 };
  const floor = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      varying vec2 st;
      varying float fog;
      void main(){
        st=vec2(uv.x,1.-uv.y);
        vec3 p=position;
        p.x+=.677*st.y;
        vec4 eye=modelViewMatrix*instanceMatrix*vec4(p,1.);
        fog=1.-smoothstep(7.,21.,length(eye.xyz));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      varying vec2 st;
      varying float fog;
      void main(){
        vec2 e=min(st,1.-st);
        float edge=smoothstep(.004,.149,e.x)*smoothstep(.002,.196,e.y);
        float soft=.013+.09*st.y;
        float post=smoothstep(.014,.047+soft,abs(fract(6.*st.x+.5)-.5));
        float rail=smoothstep(.004,.009+.27*soft,abs(st.y-.417));
        float beam=(.096*post*rail+.045)*edge*fog*(1.-.526*st.y);
        gl_FragColor=vec4(.24,.347,.416,beam);
        #include <colorspace_fragment>
      }`,
  });
  const glass = new T.InstancedMesh(
    new T.PlaneGeometry(3.012, 3.862).rotateX(-half).translate(0, 0, 1.977),
    floor,
    count,
  );
  let index = 0;
  const motes: number[] = [];
  function mark(x: number, z: number, yaw: number) {
    const matrix = new T.Matrix4()
      .makeRotationY(yaw)
      .setPosition(x, base + 0.007, z);
    glass.setMatrixAt(index++, matrix);
    const v = new T.Vector3();
    for (let j = 0; j < 41; j++) {
      const k = j + index * 41;
      const d = 1.5 + 1.43 * Math.sin(k * 13.73);
      const h = (1.139 + 0.739 * Math.cos(k * 8.13)) * (1 - 0.159 * d);
      v.set(1.251 * Math.cos(3.63 * k) + 0.141 * d, h, d).applyMatrix4(matrix);
      motes.push(v.x, v.y, v.z);
    }
  }
  function finish() {
    const dust = new T.BufferGeometry();
    dust.setAttribute("position", new T.Float32BufferAttribute(motes, 3));
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { tick },
      vertexShader: `
        uniform float tick;
        varying float opacity;
        void main(){
          float r=dot(position,vec3(2.3,11.7,1.4));
          vec3 p=position+.058*vec3(cos(.439*tick+r),sin(.283*tick-r),cos(.52*tick+3.*r));
          vec4 eye=modelViewMatrix*vec4(p,1.);
          float d=length(eye.xyz);
          opacity=(.13+.088*sin(.751*tick+2.1*r))*(1.-smoothstep(3.,9.,d))*smoothstep(.23,.762,d);
          gl_PointSize=clamp(6.742/max(.1,d),1.1,3.018);
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader: `
        varying float opacity;
        void main(){
          float spark=1.-smoothstep(.032,.493,length(gl_PointCoord-.5));
          gl_FragColor=vec4(.962,.813,.657,opacity*spark);
          #include <colorspace_fragment>
        }`,
    });
    scene.add(glass, new T.Points(dust, material));
  }
  return { tick, mark, finish };
}
