// The work floor, showroom and family banquet share the same footprint.
// Project the window frames in room space, using the original material and
// baked contact fields. No shadow maps, full-screen pass or running lights.
export const daylight = /* glsl */ `
  #ifdef SHIFT_HALL
    if(m!=3. && m!=10.){
      float along=smoothstep(.92,2.1,p.z)*(1.-smoothstep(17.93,19.1,p.z));
      float edgeX=abs(p.x);
      float above=1.-smoothstep(.0,.82,3.46-p.y);
      float skirting=1.-smoothstep(.0,.87,min(abs(p.z-18.82),abs(p.z-1.58)));
      float drape=1.-smoothstep(.0,.87,6.45-edgeX);
      float jamb=max(drape,skirting);
      float trim=1.-smoothstep(.02,.25,abs(p.y-.16));
      col*=1.-.29*jamb*(.48+.52*max(trim,above));
      if(room>.5 && room<1.5){
        // A low sun crosses the green seats. Most of the floor stays in
        // the shade of the mullions. Keep the price, faces and exits clear.
        float dx=6.7+p.x;
        float glassZ=p.z-.47*dx;
        float glassY=p.y+.284*dx;
        float sun=smoothstep(.66,.92,glassY)*(1.-smoothstep(2.64,2.99,glassY));
        sun*=smoothstep(1.52,1.96,glassZ)*(1.-smoothstep(18.21,18.74,glassZ));
        float bars=abs(fract((glassZ-1.61)/1.435+.5)-.5);
        float soft=.065+.004*dx;
        sun*=.16+.84*smoothstep(.004,soft,bars);
        float curtain=fract((glassZ-1.61)/2.87);
        sun*=.19+.81*smoothstep(.108,.181,curtain);
        vec3 toward=normalize(vec3(-1.,.284,-.47));
        float through=sun*along*(1.-.64*shade)*(.13+.87*max(0.,dot(n,toward)));
        float jade=smoothstep(1.22,6.12,p.x);
        col*=mix(vec3(.72,.79,.83),vec3(.58,.82,1.01),jade*along);
        col+=through*vec3(1.57,.872,.276)*surf*(.49+.51*occlusion);
        float shine=max(dot(ray,toward),0.);
        col+=sun*refl*pow(shine,13.)*vec3(.49,.276,.106);
        if(pavement){
          // Marble inset under the model and two inlaid brass fillets.
          vec2 q=(p.xz-vec2(0.,8.57))/vec2(1.97,2.18);
          float r=length(q);
          float rim=1.-smoothstep(.003,.013,abs(abs(r-1.)-.027));
          float circle=1.-smoothstep(.949,.971,r);
          col=mix(col,col*vec3(.29,.5,.56),circle);
          col=mix(col,vec3(.48,.29,.11)*(.74+through),rim*.92);
          float src=1.-smoothstep(.0,.054,abs(abs(p.x)-1.657));
          col+=vec3(.17,.091,.026)*src;
        }
      }else if(room<.5){
        // Empty bays between pools of office fluorescents, with slatted
        // blue reflections from the blinds at the end of each aisle.
        float rest=abs(fract((p.z-3.22)/3.64+.5)-.5);
        float stall=smoothstep(.09,.45,rest);
        float aisle=smoothstep(.54,2.19,edgeX);
        float daylightFall=smoothstep(2.45,6.35,edgeX);
        float slats=abs(fract((p.y-.39*edgeX+p.z*.071)*5.4+.5)-.5);
        vec3 lamps=mix(vec3(.78,.92,.965),vec3(.48,.625,.737),stall*.67+aisle*.33);
        col*=mix(vec3(1.),lamps,along);
        col+=vec3(.054,.153,.197)*daylightFall*along*(.28+.72*smoothstep(.063,.18,slats))*surf;
      }else{
        // Warm islands beneath the two rows of lanterns. The scanner
        // is composited afterwards, retaining its original warning colour.
        vec2 q=vec2((edgeX-4.23)*.59,(fract((p.z-3.22)/3.64+.5)-.5)*2.15);
        float red=1.-smoothstep(.113,1.08,dot(q,q));
        col*=mix(vec3(1.),vec3(.89,.752,.71),along);
        col+=surf*along*red*vec3(.48,.116,.057)*(.69+.31*above);
        if(pavement && edgeX<1.56){
          float ribbon=1.-smoothstep(.006,.019,abs(edgeX-1.357));
          float flower=abs(fract((p.z+.26)/.42)-.5)+abs(edgeX-1.457)*2.39;
          col+=vec3(.38,.212,.071)*(.67*ribbon+.59*(1.-smoothstep(.135,.183,flower)));
        }
      }
    }
  #endif
`;
