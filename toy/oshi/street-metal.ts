import * as T from 'three';
import { texture } from './materials';
import { compact } from './mobile-profile';

// A cheap, direction-dependent probe for the two facing lines of food
// stalls. The brushed surfaces see an amber canopy above, a dark apron
// below, and alternating shop posts and lit windows along the horizon.
// Geometry is pre-transformed by the static street batcher.
export function brushedSteel() {
  const drum = new T.MeshBasicMaterial({ color: '#ffffff' });
  const worn = texture('concrete_floor_02_rough_1k.jpg', false);
  drum.onBeforeCompile = (shader) => {
    shader.uniforms.etch = { value: worn };
    shader.vertexShader = `varying vec3 surface, axis;
    ${shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       surface=position;
       axis=normal;`,
    )}`;
    shader.fragmentShader = `uniform sampler2D etch;
    varying vec3 surface, axis;
    ${shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
      vec3 n=normalize(axis);
      vec3 v=normalize(cameraPosition-surface);
      vec3 ray=reflect(-v,n);
      float y=ray.y;
      float h=ray.x*.62+ray.z*.81;
      vec2 p=vec2(surface.x+surface.z,surface.y);
      float wear=texture2D(etch,p*vec2(.51,1.91)).r-.518;
      float split=sin(5.*h+ray.z*3.+wear*.33);
      float upright=.48+.52*smoothstep(-.74,.38,split);
      vec3 steel=mix(vec3(.038,.033,.029),vec3(.222,.206,.21),smoothstep(-.64,.67,y));
      steel+=vec3(.147,.098,.054)*smoothstep(.43,.83,y);
      steel*=upright*(.63+.31*cos(5.*h+1.5*ray.z)+.21*y);
      float lamp=pow(max(0.,1.-abs(ray.z+.42*ray.x)),16.)+pow(max(0.,1.-abs(ray.z-.82*ray.x)),27.);
      steel+=vec3(.649,.357,.163)*lamp*(.33+.24*sin(6.*y));
      steel+=vec3(.216,.228,.315)*pow(.5+.5*sin(9.*h-3.*ray.z),7.)*(.33+.37*abs(ray.x));
      steel*=.62+.39*smoothstep(-.58,.07,y);
      steel+=vec3(.247,.153,.09)*(1.-smoothstep(.01,.19,abs(y-.38)))*upright;
      steel+=vec3(.343,.321,.315)*pow(1.-clamp(dot(n,v),0.,1.),5.);
      diffuseColor.rgb=steel*clamp(.96+wear*3.89,.54,1.45);
    `,
    )}`;
  };
  return drum;
}

// The shop frames share a vertex-colour draw with the rest of the street.
// Project wear in metres, so a thin column and a wide fascia retain the
// same grain scale without a UV stream on the static batches.
export function ageStreetTrim(m: T.MeshStandardMaterial) {
  if (compact) return;
  const wear = texture('concrete_floor_02_rough_1k.jpg', false);
  m.onBeforeCompile = (shader) => {
    shader.uniforms.scuffs = { value: wear };
    shader.vertexShader = `varying vec2 trimST;
      ${shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      trimST=vec2(position.x+.92*position.z,position.y+position.z*abs(normal.y));`,
      )}`;
    shader.fragmentShader = `uniform sampler2D scuffs;
      varying vec2 trimST;
      ${shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      float smear=texture2D(scuffs,trimST*vec2(.241,.093)).r-.518;
      float chip=texture2D(scuffs,trimST*vec2(.966,.693)).r-.518;
      float mark=clamp(.73+smear*4.41+chip*3.732,.23,1.16);
      diffuseColor.rgb*=mix(mark,1.,smoothstep(11.,36.,vViewPosition.z));
      diffuseColor.rgb+=vec3(.034,.028,.026)*smoothstep(.041,.128,chip+smear*.47);
      `,
      )}`;
  };
}
