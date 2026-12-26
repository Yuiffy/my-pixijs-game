// Cut glass, tea-brown irises, makeup and combed highlights for the living
// women at the café. Compile this only into their draw, never the crowd.
export const portraitLight = `
#ifdef PORTRAIT
  if(category>=17) c=pigment;
  if(category==17 || category==21) {
    float ramp = smoothstep(.05,.81, key*.82+.3*fill);
    vec3 rose=vec3(1.,.86,.83);
    float faceLight = .668+.267*ramp+.081*fill;
    c*=mix(rose,vec3(1.),.47+ramp*.53)*(1.+(grain-.5)*.025);
    direct=faceLight;
    shine=category==21 ? .087 : .028;
    rim=vec3(.108,.068,.06);
  }else if(category==18){
    vec2 xy = vec2(textUV.x, textUV.y * expression.z);
    vec2 q = xy - expression.xy - vec2(0.,.033);
    float radius = length(q*vec2(.947,.885));
    float blur = clamp(fwidth(radius)*.68,.012,.31);
    float sun = smoothstep(.28,.94,-q.y);
    float spoke = atan(q.y,q.x);
    float rays = .5+.21*sin(27.*spoke)+.12*sin(53.*spoke-.87)+.14*sin(14.*spoke-1.4);
    vec3 honey = mix(vec3(.148,.041,.017),vec3(.635,.322,.12),sun*(.7+.52*rays*micro));
    honey = mix(honey,vec3(.059,.016,.025),smoothstep(-.36,.57,q.y));
    honey *= 1.+.48*smoothstep(.45,.72,radius)*(1.-smoothstep(.67,.88,radius));
    vec3 iris = mix(honey,vec3(.022,.006,.018),smoothstep(.74,.993,radius));
    iris = mix(vec3(.012,.004,.012),iris,smoothstep(.42-blur,.48+blur,radius));
    vec3 pearl = mix(vec3(.95,.845,.799),vec3(.71,.432,.434),smoothstep(1.28,2.15,abs(textUV.x)));
    c=mix(iris,pearl,smoothstep(.99-blur,1.+blur,radius));
    c*=1.-.39*smoothstep(.14,1.08,textUV.y);
    float g=1.-smoothstep(.17-blur,.175+blur,length(q-vec2(-.38,.37)));
    g+=1.-smoothstep(.081-blur,.09+blur,length(q-vec2(.55,-.37)));
    g+=.59*(1.-smoothstep(.053-blur,.065+blur,length(q-vec2(-.56,-.28))));
    c+=vec3(1.,.956,.883)*g*1.56;
    direct=.978;
    shine=.011;
    rim=vec3(0.);
  }else if(category==19) {
    shine=.001;
    rim=vec3(.007);
    direct=.81+key*.17;
  }else if(category==20) {
    float u=textUV.x;
    float v=textUV.y;
    float fiber= micro*(.12*sin(142.*u+v*3.)+.096*cos(257.*u-v*5.)+.08*sin(501.*u+2.*v));
    float grainLine=.5+.22*cos(31.*u+v*2.3)+.18*sin(65.*u+2.13+v)+fiber;
    float sheen=pow(max(0.,1.-abs(n.y-.38)*.95),8.);
    float ribbon=pow(max(0.,1.-abs(n.y-.42+.046*sin(u*50.))*.97),20.);
    float soft=pow(max(0.,1.-abs(n.y+.123)*1.04),11.);
    c*=.85+.32*grainLine;
    c+=vec3(.133,.087,.077)*(.71*sheen+.28*ribbon+.28*soft)*(.48+.66*grainLine);
    direct=.47+key*.62+fill*.23;
    shine=.043;
    rim=vec3(.125,.097,.135);
  }else if(category==22) {
    c*=.72+.32*grain+.22*weave;
    c+=smoothstep(.875,.975,grain)*vec3(.16,.12,.11)*micro;
    shine=.037;
  }else if(category==23) {
    vec2 k=abs(fract(bindP.yx*vec2(14.,15.2)+bindP.z*vec2(.0,7.8))-.5);
    c*=1.+.32*step(.3,k.x)+.28*step(.3,k.y);
    c+=vec3(.09,.047,.036)*(1.-smoothstep(.006,.031,min(k.x,k.y)));
    shine=.014;
  }else if(category==24) {
    // The fibre and the diagonal twill are anchored in the rest mesh.
    float twill=sin((bindP.x+bindP.z*.44)*874.+bindP.y*773.);
    c*=.984+.105*(grain-.5)+.15*(weave-.5)+.04*twill*micro;
    shine=.009;
  }else if(category==25) {
    vec2 q=textUV;
    float width=clamp(fwidth(q.y),.0006,.006);
    float toe=q.y-.133+q.x*q.x*6.7;
    float join=1.-smoothstep(.0005,.0007+width,abs(toe));
    float holes=1.-smoothstep(.00039,.00073+width,abs(toe+.0036));
    float stitch=holes*smoothstep(.22,.61,.5+.5*cos(q.x*966.));
    float crease=cos(q.y*447.+42.*q.x)*exp(-82.*abs(q.y-.087));
    float upper=smoothstep(.052,.074,q.y);
    c*=.95+.138*(grain-.5)+.116*micro*crease+.155*smoothstep(.0,.006,toe);
    c*=1.-.471*join*micro;
    c+=vec3(.087,.058,.031)*stitch*micro;
    // Slightly brighter toe polish and a broad, soft window reflection.
    vec3 R=reflect(-V,n);
    float strip=exp(-16.*abs(R.y-.51))*smoothstep(-.77,.4,R.z);
    c+=vec3(.041,.049,.054)*strip*upper*(.63+.37*grain);
    shine=.033+.106*smoothstep(.0,.009,toe);
    rim=vec3(.041,.052,.059);
  }
#endif
`;

export const skirtMotion = `
if (surface.x==23. || surface.x==24.) {
  float y=uv.x, c=uv.y;
  float waist=smoothstep(.0,.24,.145-y);
  float edge=mix(max(drape.x,drape.y),min(drape.x,drape.y),smoothstep(-.38,.38,c));
  float side=mix(drape.x,drape.y,smoothstep(-.08,.08,rest.x));
  float tilt=mix(side,edge,smoothstep(.06,.6,abs(c)));
  // For a shoe picture she gathers the long pleats just below her knees.
  // The front hangs back toward the shins, exposing the second toe as well.
  float gather=drape.w*smoothstep(.265,.475,-y)*smoothstep(-.51,.96,c);
  float flex=tilt*waist*(1.-.5*gather);
  rest.z-=.003*gather;
  rest.y+=.021*gather;
  float over=max(0.,-y-.355);
  float knee=smoothstep(.0,.12,over)*drape.z;
  mat2 r=mat2(cos(flex),sin(flex),-sin(flex),cos(flex));
  vec2 swing=r*vec2(y,rest.z*(1.-.32*waist*drape.z));
  rest.yz+=swing-vec2(y,rest.z);
  rest.x*=1.+.04*abs(tilt)*waist;
  rest.z+=.03*c*waist*min(1.,abs(tilt));
  rest.y-=.5*over*knee;
  rest.z-=.5*over*knee;
  norm.yz=r*norm.yz;
}
`;
