import type * as T from 'three';
import { farDepth, surface } from './south-bank';

export function bridgeFinish<M extends T.Material>(m: M) {
  // Street fog would wash out the spans and their lights seen from the piers.
  m.onBeforeCompile = (shader) => {
    // Keep the far spans joined when viewed from the ferry.
    shader.vertexShader = shader.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed.y=max(transformed.y,${surface});`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n${farDepth}`);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <fog_fragment>',
      `
      #ifdef FOG_EXP2
        float mist=1.0-exp(-fogDensity*max(0.,vFogDepth-12.)*.32);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,mist*.78);
      #endif`,
    );
  };
  m.customProgramCacheKey = () => 'bridgeFog';
  return m;
}
