// The upstairs hall is too narrow for an extra camera or a planar render.
// Intersect a reflected ray with the actual height of the fluorescent tubes.
// A broad, broken highlight leaves the two shadows at 206 legible.
export const corridorTiles = /* glsl */ `
  if(surfaceP.z>5.5 && surfaceP.z<46. && abs(surfaceP.x-100.)<1.3 && abs(surfaceP.y)<.001 && flatN.y>.92) {
    float run=surfaceP.z;
    float across=surfaceP.x-100.;
    bool entry=run<14.84;
    bool endWing=run>26.05;
    if(entry || endWing) {
      vec2 lamp=vec2(across,run)-eye.xz*(2.688/max(.08,eye.y));
      float warmBand=min(abs(lamp.y-32.816),abs(lamp.y-43.771));
      float coolBand=min(abs(lamp.y-28.672),abs(lamp.y-39.22));
      coolBand=entry?min(abs(lamp.y-15.847),min(abs(lamp.y-8.32),abs(lamp.y-12.054))):min(abs(lamp.y-24.781),coolBand);
      float band=entry?coolBand:min(warmBand,coolBand);
      vec3 tint=(!entry && warmBand<coolBand)?vec3(1.,.56,.25):vec3(.48,.80,.89);
      float edgeX=abs(lamp.x+.21*(wear-.49));
      float strip=band+.38*(grit-.5);
      float feather=.09+.044*min(d,11.);
      float twin=1.-smoothstep(.014,.07+feather,abs(abs(strip)-.076));
      float reflection=(1.-smoothstep(.49-feather,.62+feather,edgeX))*twin;
      reflection+=.28*(1.-smoothstep(.1,1.17,band))*(1.-smoothstep(.45,1.16,edgeX));
      float damp=smoothstep(.32,.75,.6*wear+.4*grit);
      float edgeDust=smoothstep(.74,1.271,abs(across));
      diffuseColor.rgb*=1.-.39*edgeDust-.12*damp;
      diffuseColor.rgb+=reflection*tint*(.031+.126*damp)*(.34+.66*shade)*(1.-.66*edgeDust);
    }
  }
`;

// Keep dust, damp patches and old paint in wall coordinates. Reuse the
// existing plaster samples. No new textures or geometry in the hallway.
export const corridorPaint = /* glsl */ `
  if(surfaceP.z>5.51 && surfaceP.z<45.94 && abs(abs(surfaceP.x-100.)-1.285)<.027 && abs(flatN.x)>.97){
    float paintY=surfaceP.y;
    float rim=1.-smoothstep(.0,.34,abs(paintY-1.14));
    float edgeAO=smoothstep(2.26,2.88,paintY)+1.-smoothstep(.12,.49,paintY);
    float chipped=1.-smoothstep(.025,.143,abs(paintY-1.095+.137*(wear-.47)));
    float sediment=smoothstep(.52,.71,grit*.34+wear*.66);
    float damage=sediment*(rim+.53*edgeAO);
    diffuseColor.rgb*=1.-.37*edgeAO-.13*rim-.23*damage;
    diffuseColor.rgb+=vec3(.044,.03,.017)*chipped*smoothstep(.56,.77,wear*.43+grit*.57);
  }
`;
