import { episodes, suits } from "./story"
import { bound } from "./world"

export const SAVE_KEY="sui-sky-mail-v1"
export const EDITION=4
export function fresh(){
 const numbers=()=>Array<number>(32).fill(0),bools=()=>Array<boolean>(32).fill(false)
 return {edition:EDITION,level:0,open:3,won:false,
   checkpoint:0,fruit:0,score:0,bonus:0,power:0,reserve:0,hasLetter:false,
   taken:[] as number[],outcome:[] as number[],back:false,
   photos:Array.from({length:32},()=>[] as number[][]),
   best:numbers(),flags:numbers(),fastest:numbers(),clean:bools(),postcards:bools(),records:numbers(),treasure:numbers(),awards:numbers(),
   finished:bools(), seen:bools(), legacy:[] as number[],
   coinGuide:false,mute:false,music:true,skin:0,motion:true,voice:false,
 }
}
export type Journal=ReturnType<typeof fresh>
export type StorageLike=Pick<Storage,"getItem"|"setItem">
export function loadJournal(store?:StorageLike){
  const s=fresh()
  if(!store)return s
  try{
    const raw=store.getItem(SAVE_KEY)
    if(!raw)return s
    const old=JSON.parse(raw)
    if(!old||typeof old!=="object")return s
    const int=(v:unknown,max=1e8)=>Number.isFinite(v)?bound(Math.trunc(Number(v)),0,max):0
    const cleanList=(lst:unknown,limit:number)=>Array.isArray(lst)?lst.slice(0,limit).map(n=>int(n)):[]
    const progress=old.edition===EDITION
    if(!progress){
      try{if(!store.getItem(SAVE_KEY+"-cloud"))store.setItem(SAVE_KEY+"-cloud",raw)}catch{/* Storage full: import the progress that still fits. */}
      s.legacy=cleanList(old.fastest,32)
    }
    const count=episodes.length-1
    s.level=Math.min(count,(!old.edition&&old.won)?4:int(old.level,31))
    s.open=Math.max(3,s.level,int(old.open,31))
    s.won=Boolean(old.won)
    s.mute=!!old.mute;s.music=old.music!==false;s.coinGuide=!!old.coinGuide
    s.motion=old.motion!==false;s.skin=int(old.skin,suits.length-1)
    for(let i=0;i<32;i++){
      s.best[i]=int(old.best?.[i],7)
      s.flags[i]=int(old.flags?.[i],3)
      s.postcards[i]=!!old.postcards?.[i]
      s.clean[i]=!!old.clean?.[i]
      s.records[i]=int(old.records?.[i])
      s.treasure[i]=int(old.treasure?.[i])
      if(progress){
       s.fastest[i]=int(old.fastest?.[i])
       s.finished[i]=!!old.finished?.[i]
       s.seen[i]=!!old.seen?.[i]
       s.awards[i]=int(old.awards?.[i])
       const roll:unknown=old.photos?.[i]
       if(Array.isArray(roll))s.photos[i]=roll.slice(0,4).map(row=>cleanList(row,41)).filter(row=>row.length===41&&row[0]<suits.length)
      }
    }
    if(progress){
      s.checkpoint=int(old.checkpoint,30)
      s.power=int(old.power,2);s.reserve=int(old.reserve,1);s.fruit=int(old.fruit,7)
      s.score=int(old.score);s.bonus=int(old.bonus);s.hasLetter=!!old.hasLetter;s.back=!!old.back
      s.taken=cleanList(old.taken,1024);s.outcome=cleanList(old.outcome,80)
      s.voice=!!old.voice;s.legacy=cleanList(old.legacy,32)
    }
  }catch{/* In private browsing, the rest of the game remains playable. */}
  return s
}
export function writeJournal(s:Journal,store?:StorageLike){
 try{if(!store)return false;store.setItem(SAVE_KEY,JSON.stringify(s));return true}catch{return false}
}
export const popcount=(bits:number)=>(bits&1)+((bits>>1)&1)+((bits>>2)&1)
export const souvenirs=(s:Journal)=>s.best.reduce((a,v)=>a+popcount(v),0)
export function cleared(s:Journal){
 return s.finished.filter(Boolean).length
}
export const suitTargets=[0,3,9,18,36,64]
export function nextPage(s:Journal,n:number){
  s.level=n;s.checkpoint=0;s.power=0;s.reserve=0;s.fruit=0;s.score=0;s.bonus=0;s.hasLetter=false;s.taken=[];s.outcome=[];s.back=false
}
