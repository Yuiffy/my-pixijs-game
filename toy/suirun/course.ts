import { glasses,hotpot,missingCookie,nougat } from "./first"
import { outings } from "./outings"
import { kitchen } from "./kitchen"
import { meet } from "./meet"
import { studio } from "./studio"
import { gala } from "./gala"
import { homecoming } from "./homecoming"
import { home } from "./home"
import type { EpisodeScript } from "./episode"
import type { Route } from "./world"
const maps:EpisodeScript[]=[
 {map:missingCookie},{map:nougat,cupboard:"看看妈妈的糖盒"},
 {map:glasses,bonus:g=>"凌空接杯 "+g.bonus+" / 3"},{map:hotpot},
 ...home,
 ...outings,
 ...kitchen,
 ...meet,
 ...studio,
 ...gala,
 ...homecoming,
]
export function scriptAt(i:number){
 if(!maps[i])throw new Error("No recipe for stage "+i)
 return maps[i]
}
export function course(i:number):Route {return scriptAt(i).map()}
