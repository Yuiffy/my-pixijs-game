// The 203 parquet replaces 230 separate, subpixel strips of wood. Use the
// continuous coordinates for derivatives so plank ends stay soft in motion.
// Applied only to horizontal wood at floor height in the rented apartment.
export const parquet = /* glsl */ `
  if(surfaceP.x>95.99 && surfaceP.x<104.01 && surfaceP.z<5.49 && surfaceP.z>-3.79 && abs(surfaceP.y)<.001 && flatN.y>.92){
    vec2 at=surfaceP.xz-vec2(100.,-3.78);
    vec2 st=at/vec2(1.98,.205);
    vec2 width=max(fwidth(st),vec2(.00001));
    float row=floor(st.y);
    st.x+=fract(row*.52937);
    vec2 joint=min(fract(st),1.-fract(st));
    vec2 band=vec2(.0014,.008);
    vec2 seam=1.-smoothstep(band-width*.58,band+width*.58,joint);
    float chip=max(seam.x,seam.y)*(1.-smoothstep(.21,.74,width.y));
    float board=fract(13.85*row+floor(st.x)*.43957);
    vec3 varnish=vec3(.92,.871,.818)+vec3(.25,.23,.19)*board;
    // Reflected window sill point, viewed across the varnish.
    vec3 mirrorRay=reflect(-eye,flatN);
    float scale=at.y/max(.07,-mirrorRay.z);
    vec2 pane=vec2(at.x,0.)+mirrorRay.xy*scale;
    float windowX=(1.-smoothstep(2.21,2.8,abs(pane.x)));
    float windowY=smoothstep(.55,1.08,pane.y)*(1.-smoothstep(2.22,2.76,pane.y));
    float bars=.21+.79*smoothstep(.012,.123,abs(fract((pane.x+.5875)/1.175)-.5));
    float sky=windowX*windowY*bars*smoothstep(.05,.48,-mirrorRay.z);
    float spill=(1.-smoothstep(.04,3.83,at.y))*(1.-smoothstep(1.84,3.54,abs(at.x)));
    vec3 wash=vec3(.051,.162,.21)*(.26*spill+sky*(.22+.58*edge));
    float neon=1.-smoothstep(.0,.43,abs(pane.x+1.13+.068*(grit-.5)));
    wash+=sky*neon*vec3(.235,.043,.009);
    diffuseColor.rgb+=wash*(.56+.53*wear+.13*grit)*(.3+.7*shade);
    diffuseColor.rgb*=varnish*(1.-.48*chip);
  }
`;
