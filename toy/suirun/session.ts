import { Run, STEP, type Hooks } from "./engine"
import { type Journal, loadJournal, writeJournal } from "./journal"
import { playCue,playNotes,scoreAudio,unlockAudio } from "./music"
import { createLink } from "./network"
import { episodes,stageName } from "./story"
import { pack,unpack } from "./wire"
import type { Paper } from "./paper"

export type Page="loading"|"menu"|"play"|"pause"|"win"|"map"|"album"|"styles"|"guide"|"team"|"lobby"|"join"|"ending"|"error"
export class Session {
  page:Page="loading"
  previous:Page="menu"
  save:Journal
  storage?:Storage
  stored=true
  g:Run|null=null
  guestActive=false
  local=false
  clock=0
  since=0
  sizeDirty=true
  pulse=0
  buffered=0
  lag=0
  link=createLink()
  code=""
  progress=0
  notice=""
  sendClock=0
  select=0
  book=0
  readSource=false
  booted=false
  uiReset=()=>{}
  uiFit=()=>{}
  constructor(public d:Paper){
    try{this.storage=localStorage}catch{this.stored=false}
    this.save=loadJournal(this.storage)
    this.select=this.save.level;this.book=this.select
  }
  get guest(){return this.link.role==="guest"}
  get host(){return this.link.role==="host"}
  get level(){return this.g?.level??this.save.level}
  get team(){return this.local||this.link.role!=="off"}
  get inWorld(){return !!this.g&&(this.page==="play"||this.page==="pause"||this.page==="win")}
  get hooks():Hooks{
    return {save:()=>this.store(),cue:playCue,notes:playNotes,say:()=>{}}
  }
  unlock(){
    this.booted=true
    unlockAudio(this.save.mute)
  }
  store(){
    if(!this.guest)this.stored=writeJournal(this.save,this.storage)
  }
  go(to:Page,quiet=false){
    if(!quiet&&this.booted)playCue("letter")
    this.since=0;this.page=to;this.buffered=0;this.pulse=0
    this.uiReset();this.uiFit()
    this.d.down="";this.d.hover=""
  }
  visit(to:Page){
    this.previous=this.page==="play"?"pause":this.page
    if(to==="map")this.select=this.g?.level??this.save.level
    if(to==="album")this.book=this.g?.level??this.save.level
    this.go(to)
  }
  home(){
    this.guestActive=false
    if(this.link.role!=="off")this.link.leave()
    this.local=false
    this.g=null;this.go("menu")
  }
  start(level=this.save.level,resume=true,carry=false){
    if(this.guest||!episodes[level])return
    if(this.host&&!this.link.ready){this.go("lobby");return}
    const power=carry?this.g?.p.power:0,reserve=carry?this.g?.reserve:0
    this.g=new Run(level,this.save,this.hooks,{power,reserve,team:this.team,resume,width:this.d.W})
    this.go("play",true);playCue("box")
    this.g.camera(0,true)
  }
  pause(){
    if(this.guest)return
    if(this.page==="play")this.go("pause",true)
    else if(this.page==="pause"){
      if(this.host&&!this.link.ready)return
      this.go("play",true)
    }
  }
  back(){
    if(this.guest){this.home();return}
    switch(this.page){
      case "play":case "pause":this.pause();break
      case "lobby":this.link.leave();this.go("team");break
      case "join":this.go("team");break
      case "team":this.local=false;this.go("menu");break
      case "album":case "map":case "styles":case "guide":this.go(this.previous);break
      case "ending":case "win":this.home();break
    }
  }
  next(){
    if(!this.g||this.guest)return
    if(this.g.level+1<episodes.length)this.start(this.g.level+1,false,true)
    else this.go("ending")
  }
  single(){this.local=false;this.start()}
  pair(){this.local=true;this.start()}
  invite(code=""){this.local=false;this.notice="";this.link.connect(code);this.go("lobby")}
  type(n:string){
    if(this.page!=="join")return
    if(n==="del")this.code=this.code.slice(0,-1)
    else if(this.code.length<6)this.code+=n
    playCue("coin")
  }
  confirm(){
    switch(this.page){
      case "menu":this.single();break
      case "pause":this.pause();break
      case "win":this.next();break
      case "ending":this.home();break
      case "map":this.choose();break
      case "team":this.pair();break
      case "lobby":if(this.host&&this.link.ready)this.start();break
      case "join":if(this.code.length===6)this.invite(this.code);break
      case "styles":case "guide":case "album":this.back()
    }
  }
  choose(){
    if(!episodes[this.select]||this.select>this.save.open)return
    this.start(this.select,false)
  }
  guide(){
    this.save.coinGuide=!this.save.coinGuide;this.store()
    this.g?.banner(this.save.coinGuide?"下方金点是还没拿的饼干":"已收起提示","coin",1.1)
  }
  toggle(which:"mute"|"music"|"motion"|"voice"){
    this.save[which]=!this.save[which]
    if(which==="mute")this.unlock()
    this.store();this.music()
    if(!this.save.mute)playCue("coin")
  }
  music(){
    if(this.booted)scoreAudio(this.level,this.page==="play"&&this.g?this.g.tone:this.page==="win"||this.page==="ending"?this.level===31?"goodnight":"win":this.g?"pause":"menu",this.save.mute,this.save.music,this.g?.flagGrade)
  }
  tap(bits:number){this.pulse|=bits}
  frame(seconds:number,keys:number,wing:number){
    this.clock+=seconds;this.since+=seconds
    if(this.guestActive&&!this.guest){
      this.guestActive=false;this.g=null;this.local=false;this.notice=this.link.notice||"房主已离开，连接结束";this.go("team",true);return
    }
    if(this.guest){
      this.guestActive=true
      this.link.sendKeys((keys|this.pulse)&15)
      if(this.link.latest){
        const packet=unpack(this.link.latest,this.g,this.d.W)
        this.link.latest=""
        if(packet){
          this.g=packet.g
          if(packet.mode!==this.page)this.go(packet.mode as Page,true)
        }
      }
      this.pulse=0;this.music();return
    }
    if(this.host&&!this.link.ready&&this.page==="play"){this.pause();this.notice="搭档离开了，原房号还在。"}
    if(this.host&&this.link.ready&&this.page==="pause")this.notice=""
    const g=this.g
    if(g&&this.page==="play"){
      this.lag+=seconds
      while(this.lag+1e-9>=STEP){
        this.lag-=STEP
        g.tick(STEP,keys|this.pulse,this.host?this.link.keys:wing)
        this.pulse=0
        if(g.phase==="finish"){this.go("win",true);this.lag=0;break}
      }
    }else this.lag=0
    if(g&&this.host&&this.link.ready){
      this.sendClock+=seconds
      if(this.sendClock>=.049){
        this.link.sendState(pack(g,this.inWorld?this.page:"pause"))
        this.sendClock=0
      }
    }
    this.music()
  }
  state(){
    const g=this.g,area=g?.area
    const text={
      mode:this.page,level:this.level,stage:stageName(this.level),title:episodes[this.level]?.title,
      W:this.d.W,H:this.d.H,phase:g?.phase||"idle",objective:g?.objective,event:g&&g.toastTime>0?g.toast:g?.talk?.line,
      story:g?.story,local:g?.local,scene:area?.backdrop,
      p:g?.p||{x:0,y:0},hp:g?.p.hp,power:g?.p.power,reserve:g?.reserve,coins:g?.coins,
      total:g?.allItems().filter(q=>q.kind==="coin").length,
      score:g?.score,fruit:g?.fruit,cp:g?.cp,elapsed:g?.elapsed,falls:g?.falls,
      back:g?.back,underground:g?.underground,hasLetter:g?.hasLetter,goal:g?.target,cam:g?.cam,mast:g?.flagGrade,flagGrade:g?.flagGrade,magnet:g?.magnet,
      shots:g?.shots,mail:area?.mail,tubes:area?.tubes,
      tiles:area?.tiles.filter(q=>g?.on(q.side)).map(q=>({x:q.x,y:q.y,w:q.w,h:q.h,id:q.id,kind:q.form,visible:q.visible,gone:q.gone,crack:q.crack})),
      items:area?.items.filter(q=>!q.taken&&g?.on(q.side)).map(q=>({x:q.x,y:q.y,kind:q.kind,art:q.art,id:q.id})),
      mobs:area?.mobs.filter(m=>!m.off&&g?.on(m.side)),buddy:this.team?g?.buddy:null,
      team:this.local?"local":this.link.role,room:this.link.code,ready:this.link.ready,notice:this.notice||this.link.notice,
      connected:this.link.ready,online:this.link.available,
      controls:this.d.buttons.map(({id,x,y,w,h,label})=>({id,x,y,w,h,label})),
      save:this.save,offline:!this.stored,time:this.clock,coords:"pixels, x from left, y down, player origin at feet",
    }
    return JSON.stringify(text,(_,n)=>typeof n==="number"?Math.round(n*1000)/1000:n)
  }
}
