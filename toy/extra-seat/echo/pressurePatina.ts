// Only the shell of the old flat uses these terms. The tile mask lives
// on one continuous surface. The old gaps between boxes aliased to black
// dashes at the dinner camera, especially on lower resolution displays.
export const patina = /* glsl */ `
  vec3 at=wallP;
  vec2 tileP=at.xz;
  float edge=3.36-max(abs(at.x),abs(at.z));
  float upWall=1.-abs(n.y);
  float endGap=3.38-abs(abs(n.x)>.62 ? at.z : at.x);
  float windowZ=3.38-at.z;
  float acrossX=abs(at.x);
  float windowBeam=(1.-smoothstep(.67,1.89,acrossX))*(1.-smoothstep(.09,3.61,windowZ));
  float kitchen=1.-smoothstep(.0,1.68,length(vec2(3.31-at.x,(at.z+2.37)*1.24)));
  vec2 g=texture2D(grain,uv*vec2(.014,.022)).gb;
  float dirt=g.x*.39+mottling*.35+smudge*.26;
  float stain=smoothstep(.46,.77,dirt);
  if(at.y<.002 && n.y>.9){
    // Fine stone chips and soft, worn grout. Gradients are taken in
    // continuous floor coordinates so a distant joint stays sub-pixel.
    vec2 cell=tileP/.519+.5;
    vec2 wid=max(vec2(.0005),fwidth(cell));
    vec2 joint=abs(fract(cell)-.5);
    vec2 fall=smoothstep(.5-.004-wid*.54,.5-.004+wid*.54,joint);
    float grout=max(fall.x,fall.y);
    float scale=1.-smoothstep(.046,.28,max(wid.x,wid.y));
    float fleck=smoothstep(.6,.88,dust)-smoothstep(.69,.92,1.-dust);
    float band=abs(edge-.486);
    float aa=clamp(fwidth(edge),.001,.09);
    float line=1.-smoothstep(.055-aa,.055+aa,band);
    float brass=1.-smoothstep(.011-aa,.011+aa,abs(band-.088));
    vec2 centre=abs(fract(cell+.5)-.5);
    float diamond=1.-smoothstep(.079,.107,centre.x+centre.y);
    vec3 stone=vec3(.49,.424,.327)*(.92+.2*g.y+.175*fleck);
    stone=mix(stone,vec3(.087,.164,.148),max(line,.61*diamond*scale));
    stone=mix(stone,vec3(.46,.273,.112),brass);
    diffuseColor.rgb=stone*(1.-.42*grout*scale);
    // Broad occlusion from the table, feet, the two cupboards and the
    // bench. All in room coordinates, with no per-lamp shadow map.
    vec2 under=abs(tileP-vec2(0.,.61));
    vec2 delta=under-vec2(1.12,.519);
    float foot=1.-smoothstep(.026,.217,length(delta));
    float table=1.-smoothstep(-.07,.41,max(under.x-1.41,under.y-.86));
    float side=1.-smoothstep(-.07,.31,max(2.66-acrossX,abs(at.z+.65)-.86));
    float back=1.-smoothstep(.0,.65,3.15-at.z);
    float low=1.-smoothstep(.033,.58,edge);
    float shadow=max(side,.76*back);
    irradiance*=(1.-.37*low)*(1.-.58*shadow)*(1.-.59*table)*(1.-.65*foot);
    vec3 viewDir=normalize(cameraPosition-at);
    float grazing=1.-max(0.,viewDir.y);
    vec3 bounce=vec3(.095,.255,.30)*windowBeam+vec3(.109,.24,.19)*kitchen;
    irradiance+=bounce*(.62+1.37*grazing)*(.72+.53*dirt);
    vec3 r=reflect(-viewDir,n);
    vec2 hotspot=(r.xz*2.17/max(.06,r.y)+tileP-houseKey.xz);
    float warm=1./(1.+3.51*dot(hotspot,hotspot));
    // Do not reflect the ceiling light through the table.
    diffuseColor.rgb+=vec3(.22,.155,.078)*warm*(1.-table)*(.32+.95*g.x);
  }else{
    float trimD=min(abs(at.y-1.18),.78*abs(at.y-2.81));
    float border=1.-smoothstep(.002,.14,trimD);
    float corner=1.-smoothstep(.025,.77,endGap);
    float above=1.-smoothstep(.089,.89,2.93-at.y);
    float chalk=(1.-smoothstep(.048,.32,abs(at.y-1.16)))*stain;
    float damp=1.-smoothstep(.22,.67,at.y-.23*dirt);
    irradiance*=1.-.41*corner*upWall;
    irradiance*=1.-.35*upWall*border;
    irradiance*=1.-.3*above*(1.-smoothstep(.16,1.2,edge));
    irradiance*=.89+.26*dirt-.18*stain-.31*chalk-.34*damp*stain;
    // Soft falloff from the cool window and through the kitchen screen.
    irradiance+=vec3(.05,.19,.24)*windowBeam+vec3(.043,.18,.14)*kitchen;
    float halo=max(0.,1.-length(tileP-vec2(.0,.61))*.307);
    irradiance+=vec3(.62,.406,.204)*halo*halo*above;
  }
`;
