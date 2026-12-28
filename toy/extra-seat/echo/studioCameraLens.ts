import * as T from "three";
import { ownResources } from "./firstFrame";
import { print, tau } from "./studioBuild";
import { studioCamera } from "./studioPlan";

function inscription() {
  return print(512, 512, (c) => {
    c.translate(256, 256);
    const edge = c.createLinearGradient(-228, -201, 223, 264);
    edge.addColorStop(0, "#594236");
    edge.addColorStop(0.4, "#272122");
    edge.addColorStop(0.66, "#352723");
    edge.addColorStop(1, "#6d5440");
    c.fillStyle = edge;
    c.fillRect(-256, -256, 512, 512);
    c.strokeStyle = "#bc946e";
    for (const radius of [179, 184, 238, 244, 252]) {
      c.beginPath();
      c.arc(0, 0, radius, 0, tau);
      c.lineWidth = radius === 238 ? 3 : 1;
      c.stroke();
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#f0dcb0";
    c.font = "bold 27px SimSun, serif";
    const label = "光  记    1 : 4.5    f = 1 0 5 m m    •    N° 0 1 2 6    •    ";
    c.rotate(-0.374);
    for (const char of label) {
      c.fillText(char, 0, -209);
      c.rotate(tau / label.length);
    }
  });
}

// Curved glass with a faceted iris viewed through two reflections of the
// soft boxes. Only the optical parts need this many radial subdivisions.
export function cameraLens(scene: T.Scene) {
  const z = studioCamera.z + 0.257;
  const { y } = studioCamera;
  const ring = new T.Mesh(
    new T.RingGeometry(0.052, 0.074, 80),
    new T.MeshBasicMaterial({ map: inscription() }),
  );
  ring.position.set(0, y, z);
  const glass = new T.ShaderMaterial({
    uniforms: { iris: { value: 0 } },
    vertexShader: `
      varying vec2 surface;
      varying vec3 eye;
      void main(){
        surface=position.xy/.053;
        vec4 p=modelMatrix*vec4(position,1.);
        eye=cameraPosition-p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader: `
      varying vec2 surface;
      varying vec3 eye;
      uniform float iris;
      void main() {
        vec2 p=surface;
        vec2 q=p-.154*normalize(eye).xy;
        float r=length(q);
        float a=atan(q.y,q.x);
        float blade=mod(a+iris+.259,.524)-.262;
        float open=mix(.251,.442,iris);
        float hole=smoothstep(open-.018,open,r*cos(blade));
        float b=blade+.094/(.1+r);
        vec3 c=mix(vec3(.0014,.0012,.0023),vec3(.021,.019,.024)*(.71+.53*sin(b*13.)),hole);
        c*=1.-.871*smoothstep(.58,.72,r);
        c+=vec3(.013,.058,.061)*(.212+.684*smoothstep(.321,.984,length(p)))*(.688+.442*p.y);
        c+=vec3(.022,.013,.043)*smoothstep(.28,.926,-p.y);
        float rings=pow(max(0.,cos(length(p)*68.)),8.)*smoothstep(.712,.923,length(p));
        c+=vec3(.069,.082,.093)*rings;
        vec2 reflectP=normalize(eye).xy*.24+p;
        vec2 u=reflectP-vec2(-.403,.428);
        vec2 v=reflectP-vec2(.611,.091);
        c+=vec3(.874,.744,.569)*(1.-smoothstep(.147,.169,length(u*vec2(1.,1.48))));
        c+=vec3(.319,.758,.919)*(1.-smoothstep(.081,.103,length(v*vec2(1.38,.94))));
        c+=vec3(.085,.049,.036)/(1.+68.*dot(u,u));
        c+=vec3(.016,.043,.067)/(1.+113.*dot(v,v));
        c*=1.-.86*smoothstep(.938,1.,length(p));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `,
  });
  const lens = new T.Mesh(new T.SphereGeometry(0.053, 72, 24, 0, tau, 0, Math.PI / 2), glass);
  lens.geometry.rotateX(Math.PI / 2);
  lens.scale.z = 0.23;
  lens.position.set(0, y, z - 0.0004);
  const rim = new T.Mesh(
    new T.TorusGeometry(0.0737, 0.0021, 8, 72),
    new T.MeshStandardMaterial({ color: 0xe5bd76, roughness: 0.4 }),
  );
  rim.position.set(0, y, z - 0.001);
  scene.add(ring, lens, rim);
  return (t: number) => {
    glass.uniforms.iris.value = 0.5 - 0.5 * Math.cos(tau * Math.min(0.5, 0.62 * t));
  };
}

// The ground-glass plate is the view THROUGH the camera. One exposure of
// the empty set is enough. No need to redraw it while crossing the shop.
export function groundGlass(scene: T.Scene, renderer: T.WebGLRenderer) {
  const preview = new T.WebGLRenderTarget(320, 250, { colorSpace: T.SRGBColorSpace });
  const plate = new T.ShaderMaterial({
    uniforms: { frame: { value: preview.texture }, brightness: { value: 0.72 } },
    vertexShader: `
      varying vec2 image;
      void main(){
        image=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec2 image;
      uniform sampler2D frame;
      uniform float brightness;
      void main(){
        vec2 p=image-.5;
        vec3 negative=texture2D(frame,1.-image).rgb;
        vec2 guide=abs(abs(p)-.168);
        float line=1.-smoothstep(.0,.004,min(guide.x,guide.y));
        float aim=1.-smoothstep(.0,.004,abs(length(p*vec2(1.28,1.))-.091));
        float peak=1.-smoothstep(.39,.5,max(abs(p.x),abs(p.y)));
        vec3 c=negative*brightness*(1.-dot(p,p)*1.65)+vec3(.019,.031,.029);
        c=mix(c,vec3(.964,.728,.425),min(1.,max(aim,line)*.53));
        gl_FragColor=vec4(c*peak,1.);
        #include <colorspace_fragment>
      }
    `,
  });
  const finder = new T.Mesh(new T.PlaneGeometry(0.208, 0.163), plate);
  finder.position.set(0, studioCamera.y, studioCamera.z - 0.143);
  finder.rotation.y = Math.PI;
  finder.visible = false;
  scene.add(finder);
  ownResources(finder, preview);
  // A new visit starts with a blank framebuffer, even at the same size.
  preview.addEventListener("dispose", () => { finder.visible = false; });
  function show(stage: number) {
    plate.uniforms.brightness.value = stage >= 3 && stage <= 5 ? 0.311 : 0.83;
    if (finder.visible || stage !== 1) return;
    const camera = new T.PerspectiveCamera(27, 1.28, 0.1, 7);
    camera.position.set(0, studioCamera.y, studioCamera.z + 0.31);
    camera.lookAt(0, 0.887, 12.44);
    const initial = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(preview);
      renderer.clear();
      renderer.render(scene, camera);
    } finally {
      renderer.setRenderTarget(initial);
    }
    finder.visible = true;
  }
  return { show, preview };
}
