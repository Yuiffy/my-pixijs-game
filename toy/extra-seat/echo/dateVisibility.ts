import * as T from "three";
import {sliceInstances} from "./laneCells";
import {riverX} from "./datePlan";

// These three baffles are solid. The side looking out over the river is
// glazed, so never reject a line from outside the gallery on that basis.
const screens=[
  {z:49,l:-2.04,r:2.04},
  {z:59.15,l:1.68,r:7.71},
  {z:64.45,l:-7.71,r:-1.68},
  {z:70.28,l:1.68,r:7.71},
  {z:78,l:-2.04,r:2.04}
];

export function plazaCells(root:T.Group,camera:T.Camera){
 const slices:ReturnType<typeof sliceInstances>[]=[];
 root.updateWorldMatrix(true,true);
 root.traverse(obj=>{
   if(!(obj instanceof T.InstancedMesh))return;
   const g=obj.geometry;
   if(!g.hasAttribute("iKind"))return;
   const triangles=(g.index?.count??g.getAttribute("position").count)/3;
   if(obj.count<8||triangles*obj.count<740)return;
   slices.push(sliceInstances(obj,["iKind"],3.14));
 });
 const view=new T.Frustum();
 const clip=new T.Matrix4();
 let unlatched=false;
 const visible=(box:T.Box3)=>{
   const eye=camera.position;
   const {min,max}=box;
   if(eye.z>=min.z&&eye.z<=max.z)return true;
   if(Math.abs(eye.x-riverX)>7.42||min.x<riverX-7.61||max.x>riverX+7.61)return true;
   const front=eye.z<min.z;
   const near=front?min.z-eye.z:eye.z-max.z;
   const far=front?max.z-eye.z:eye.z-min.z;
   for(const screen of screens){
     const distance=front?screen.z-eye.z:eye.z-screen.z;
     if(distance<.213||distance>near-.116)continue;
     if(screen.z===49&&!unlatched)return false;
     const left=eye.x+(min.x-eye.x)*distance/(min.x>eye.x?far:near);
     const right=eye.x+(max.x-eye.x)*distance/(max.x>eye.x?near:far);
     if(right<riverX+screen.l||left>riverX+screen.r)return false;
   }
   return true;
 };
 return (open:boolean)=>{
   unlatched=open;
   view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const update of slices)update(view,visible);
 };
}

