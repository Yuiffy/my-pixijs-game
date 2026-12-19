import type {Camera} from "three";
import {dateCollisions,setDateGates,type DateSceneState,riverX} from "./datePlan";
import {Kit} from "./dateKit";
import {moveMood} from "./dateLight";
import {atmosphere} from "./dateSky";
import {tablesAndGarden} from "./dateFurniture";
import {shops} from "./dateShop";
import {passages} from "./dateDoors";
import {architecture} from "./dateShell";
import type {Point} from "./plan";

type Update=(clock:number,state:DateSceneState,viewer?:Point)=>void;

// A chapter takes ownership of kit.root after the first step. Every later
// step adds children directly to that root, including all dynamic fixtures.
export function* stagedDates(camera?:Camera):Generator<number,Update>{
  dateCollisions();
  const kit=new Kit();
  kit.root.visible=false;
  const pane=atmosphere(kit);
  yield .082;
  architecture(kit,pane);
  yield .126;
  passages(kit,pane);
  yield .167;
  tablesAndGarden(kit);
  yield .226;
  shops(kit);
  yield .28;
  kit.bakeStructure();
  yield .374;
  kit.lights.bake();
  yield .445;
  kit.bake();
  yield .49;
  const show=kit.visibility(camera);
  yield .536;
  let last=-1;
  return (clock,state,viewer)=>{
    kit.root.visible=!viewer||Math.abs(viewer.x-riverX)<40;
    if(!kit.root.visible){
      last=-1;
      return;
    }
    const dt=last<0?0:Math.max(0,clock-last);
    last=clock;
    show(viewer?.z??25,state.open);
    setDateGates(state);
    moveMood(kit.mood,clock,state,dt);
    for(const update of kit.actions)update(clock,dt,state.round,state.chase,state.kind,state.open,state.canLeave);
  };
}

export function dates(camera?:Camera){
  const work=stagedDates(camera);
  let result=work.next();
  while(!result.done)result=work.next();
  return result.value;
}

