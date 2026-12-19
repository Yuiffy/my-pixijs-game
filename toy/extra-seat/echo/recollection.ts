import * as T from "three";
import { bright, paint, piece, plane } from "./art";
import { furnishing } from "./reunionFurniture";
import { ramp } from "./walker";
import type { Play } from "./play";

declare const scans: Record<string,string>;
let picture:T.Texture | undefined;
function print(){
  if (!picture) {
    picture=new T.TextureLoader().load(scans["stair-light.webp"]);
    picture.colorSpace=T.SRGBColorSpace;
    picture.anisotropy=4;
  }
  return picture;
}

// This is a physical print. In the daylight scene it is in a new frame;
// the snapshot inside is still the one that came out of the old mailbox.
export function inFrame(){
  const frame=new T.Group();
  const k=furnishing(1.5);
  k.cuboid(0,0,-.032,.511,.389,.041,0x603d2d,.0075);
  k.cuboid(0,0,-.011,.47,.35,.009,0xd09c56,.004);
  k.cuboid(0,0,-.006,.458,.338,.01,0xfff9da);
  frame.add(new T.Mesh(k.finish(),new T.MeshBasicMaterial({vertexColors:true})));
  plane(new T.MeshBasicMaterial({map:print()}),0,0,.002,.407,.2713,0,0,0,frame);
  return frame;
}

function pinch(){
  const skin=0xedae93;
  const shade=0xbb765b;
  const k=furnishing(1.6);
  const {shape}=k;
  // Fingers behind the paper, thumb against the lower right corner.
  for(let i=0;i<4;i++){
    const y=-.026-i*.018;
    shape(.094,y,-.011,.079-i*.004,.018,.019,i%2?shade:skin,.11,.02,-.18+.13*i,14);
  }
  shape(.126,-.064,-.019,.06,.088,.048,0xd59577,.1,-.3,.4,18);
  shape(.113,-.068,.006,.055,.054,.038,0xd38969,0,-.15,.34,17);
  shape(.099,-.053,.014,.051,.027,.025,skin,.02,.1,-.66,18);
  shape(.082,-.041,.012,.031,.024,.022,skin,.07,.1,-.42,20);
  shape(.082,-.04,.022,.016,.013,.003,0xffceba,.08,.18,-.47,15);
  k.filament([[.087,-.053,.024],[.091,-.048,.026],[.094,-.043,.025]],.00044,0xb7674f);
  shape(.149,-.099,.012,.069,.12,.061,0xd69b81,.02,-.59,.46,15);
  // Slice the cuff along the axis of the forearm.
  for(let j=0;j<9;j++){
    const mat=[0x545855,0x333c39,0x3b4947];
    const cuff=new T.CylinderGeometry(.044+j*.0009,.045+j*.0009,j===8?.21:.0062,18);
    const d=j===8?.15:.00575*j;
    k.add(cuff.rotateX(-.73).rotateZ(.68).translate(.151+.465*d,-.108-.579*d,.017+.667*d),j===0?mat[0]:mat[1+j%2]);
  }
  return new T.Mesh(k.finish(),new T.MeshBasicMaterial({vertexColors:true}));
}

export function holdPrint(camera:T.Camera){
  const root=new T.Group();
  const paper=new T.MeshBasicMaterial({map:paint(1024,747,(c,w,h)=>{
    c.fillStyle="#e6dfc7";c.fillRect(0,0,w,h);
    c.fillStyle="#414345";
    c.font='italic 37px KaiTi,STKaiti,serif';
    c.fillText("小宁七岁　搬家头一天",51,h-19);
    c.font='italic 32px Georgia';
    c.fillStyle="#ab4632";
    c.fillText("02. 09.",w-154,h-21);
    for(let i=0;i<1700;i++){
      c.fillStyle=i%2?"#fff5":"#592e1214";
      c.fillRect(512+513*Math.sin(i*38.526),375+382*Math.cos(i*11.6291),2,2);
    }
  })});
  const face=new T.MeshBasicMaterial({map:print()});
  plane(paper,0,0,0,.21,.153,0,0,0,root);
  plane(face,0,.0048,.00054,.2,.13333,0,0,0,root);
  piece(root,bright(0x95866b),0,0,-.00045,.21,.153,.00068);
  root.add(pinch());
  camera.add(root);
  root.visible=false;
  return (p:Play)=>{
    const a=p.story.landing;
    root.visible=p.story.city&&a.photo>.001;
    if(!root.visible)return;
    const lift=ramp(a.photo);
    const sway=.002*Math.sin(p.clock*2.34);
    const l=a.brightness*.23+.758;
    root.position.set(.148*(1-lift)-.014+sway,-.341+.341*lift+sway,-.33+.069*lift);
    root.rotation.set(-.323*(1-lift)-.033,.063+.094*(1-lift),.046+.01*Math.sin(p.clock*1.6)-.41*(1-lift));
    face.color.setRGB(l,l*.959,l*.932);
    paper.color.setRGB(.89*l,.86*l,.79*l);
  };
}
