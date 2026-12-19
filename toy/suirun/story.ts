import notes from "./notes.json"
// The archive note is a short account of a stream. All spoken lines and letters
// are original dialogue written for this game, not quotes.
export interface Episode {
  title:string;note:string;source:string;basis:string;prompt:string;reward:string
  item:string;friend:string;art:string;skin:string;accent:string;main:string;dark:string;tag:string
  talk:{who:string,line:string}[]
}
export const chapters=[
 "少了一块！","这屋里谁先醒","今天也出门","小岁开饭啦",
 "醋你来串门","开播倒计时","舞台事故簿","今晚只许饼干进"
]
export const suits=["小红帽","小蓝帽","小花帽","小猫帽","JK岁","四周年"]
export function stageName(i:number){return (1+Math.floor(i/4))+"-"+(1+i%4)}
const catalog=[
 "tin 饼干岁 tin-town wafer #ffca44 #e05338 #803331 饼干王国 追上戴王冠的那一块",
 "nougat 饼干岁 bag-0 plastic #69ecde #21869c #25345a 下播之后 在扔掉之前救下五十颗糖",
 "cup 嘉嘉 wardrobe shelf #ffc98a #bc6363 #71394a 睡前十分钟 接住嘉嘉碰掉的杯子",
 "beef 饼干岁 hotpot brass #ffce4c #cd432b #782939 开锅咯 连踩三次夹起最后一片肥牛",
 "双铃钟 饼干岁打盹 dawn towel #f7cb74 #d7444d #942948 枕头预售 让两只闹钟一起叫你起床",
 "白衣服 嘉嘉抬头 balcony shelf #e8f08a #5ab0af #266474 晾衣服 跳出滚筒，把被子对折",
 "纸飞机 嘉嘉背对 jetstream towel #acffe5 #45a0b5 #294d76 卧室航班 借暖风飞去接嘉嘉",
 "海豹碗 小海豹 china counter #ffe79f #66cacf #284978 选猫碗 站上碗沿，让罐头滑到猫垫",
 "公交车票 饼干岁坐直 bus counter #fff36c #158c91 #274961 作文课 多坐一站，不许花掉零食钱",
 "面包 饼干岁惊 bakery shelf #ffd25b #e94c48 #912344 袋子空空 按刚才的店招认路回车站",
 "地铁纸袋 饼干岁打盹 metro counter #9ad8ff #479ba6 #245d83 车厢摇摆 跳到拉环上，一路荡到空座",
 "电脑包 栞栞 terminal stage #fecb83 #ad6388 #503462 赶飞机 追上栞栞，替她托住包",
 "辣子鸡 饼干岁 galley counter #ffd162 #a5423c #813142 楼上楼下 循着香气去开两只锅",
 "奶茶 饼干岁惊 boba wrapper #ffadbd #51afa2 #284c7a 伸缩吸管 拉出吸管接住杯底的Q果",
 "小龙虾 栞栞 shrimp brass #ffb839 #d84738 #692738 数虾大会 最后一只，夹回去！",
 "巧克力脆皮雪糕 饼干岁 ice-pop counter #ffbbe3 #c85b6b #592d47 最喜欢的第一口 把最好吃的一口留给饼干岁",
 "八只蛋挞 瑞娅 custard brass #efaa55 #b84948 #5d263d 零下两度 一个人怎么排四次队",
 "水煮鱼画板 灰泽满 sketch shelf #9adedd #dc5341 #782d33 我画你猜 请给这道菜补上一笔",
 "回声爪印 犬绒 echo-hall stage #a5f8ff #8a73ba #4b375f 连麦测试 跳到犬绒的回音上",
 "同色糖果 弥月 half-minute wrapper #ffc87f #da6850 #773356 舞台的半分钟 同一颗糖能有两个味道吗",
 "大叶子 饼干岁 chat wrapper #e9f564 #48a776 #235051 角落直播 趁弹幕没散，跳回左上角",
 "开麦话筒 饼干岁惊 live-mic stage #ffc461 #d35e70 #4a224a 晚上好 第一声交给额头",
 "霓虹王冠章 饼干岁举信 feather shelf #74f2d1 #cb8445 #6a3c39 亲笔印签 沿着烫色画出王冠",
 "回信雾窗 栞栞 fog towel #ffec91 #3788a4 #32334e 两个人的字 等一等，玻璃又起雾了",
 "舞台拍立得 饼干岁 stage-pola stage #ffd077 #ed646e #76355a 舞台摄影 给今天的动作留张照片",
 "休息椅 饼干岁打拍子 dance stage #ffdc81 #dc4868 #783365 中场休息 模仿观众的动作再坐下",
 "游戏手柄 饼干岁唱歌 skating wrapper #9cfffe #3398c3 #294787 副歌接力 我滑的时候大家唱",
 "红眼罩 小鸟岁 backstage stage #ffd565 #bf3448 #662036 未播游戏 听一听，到底谁在响",
 "牛轧糖锅 饼干岁捧糖 wok counter #ffcf7b #db7f38 #763240 花生口味 大铁锅还是平底锅",
 "无冠饼干岁 小鸟岁 forest shelf #98f7da #38a69e #163850 森林来信 随小鸟去树屋，不戴王冠",
 "饼干城通行证 饼干岁 restaurant brass #ffdd74 #b33b3a #5e1734 街口的招牌 挡住来车，放饼干岁进街",
 "小屋亮灯 饼干岁举信 last-light tin-edge #ffc775 #c83e3b #552138 一封家书 信上说在家等我们回来",
]
export const episodes: Episode[]=catalog.map((entry,i)=>{
  const [item,friend,art,skin,accent,main,dark,tag,prompt]=entry.split(" ")
  if(notes[i].level!==stageName(i))throw Error("Mismatched episode "+i)
  return {...notes[i],item,friend,art,skin,accent,main,dark,tag,prompt}
})
export const epAt=(n:number)=>episodes[n]||episodes[0]
