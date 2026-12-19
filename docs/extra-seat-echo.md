# 添双筷子 · 声控灯 ｜ 空间与玩法设计

## 重做的判断标准

旧版 game.ts 用 stage 决定可点物、推进脚本、换整个房间，玩家很难靠对空间的理解改变结果。新作拆掉这条主链。开局拿到移动、侧耳、掷币和操作门的能力。没有对话框、任务列表、章节确认或读完纸条的门槛。关掉声音也能读出声源和危险。旧版独立保留。

- [Smith 与 Worch 的 GDC 讲座](https://www.gdcvault.com/play/1012696/What-Happened-Here-Environmental)和[讲义](https://media.gdcvault.com/gdc10/slides/Smith_Harvey_WhatHappenedHereWeb_Notes.pdf#page=30)强调由玩家解读现场。用窗台外的距离、两张未检的车票、变化的挂牌价和已经摆好的餐位讲周宁的事。全部忽略也能通关。
- [赤烛访谈](https://game.udn.com/game/story/122089/4648870)提到如何取舍长流程、复用公寓并连接不同时空。这里让人真正走过门槛，先认识地标，再改变熟悉空间的通行条件。保留空间记忆带来的优势。
- [Fredrik Olsson 参与的恐怖游戏设计讨论](https://zencastr.com/z/zuZzJhSM)谈到环境声和判断声源的困难。把脚步、硬币和门闩设计为玩家和对手都能感知的事件。雨负责掩盖距离感，近身危险还有画面反馈。对手追查最后的响动，不应穿墙读心。
- [棠下村的实地研究](https://html.rhhz.net/RWDL/html/20170304.htm)及[上一版资料核对](extra-seat-guangzhou.md)。取材于广州天河的密楼、出租屋和晾衣，楼栋、街巷与声控机关均为虚构。

- [《Limbo》开发者在 GDC 谈挑战和挫败感](https://gdcvault.com/play/1013665/Limbo-Balancing-Fun-and-Frustration)，以及 [Thinky Games 对因果关系的分析](https://thinkygames.com/features/the-button-effect-is-an-elegant-exploration-of-cause-and-effect-in-game-design/)。从这两份材料引出的设计问题是，第一次失败后，玩家能否立刻想到下一次要改哪个动作？所以掷币前可看到落点，落地会有波纹，灯边的格子逐个熄灭，闸门每路都有对应的指示灯。惊醒只退到附近，已开通的门禁保持打开。

## 可玩的版本

从仓库根目录打开 [完整离线版](../output/extra-seat/echo/play.html)。初版 [first-night.html](../output/extra-seat/echo/first-night.html) 留作迭代记录，止于 1804 门口。旧版《广州来电》仍在上级目录。三个文件互不覆盖。完整操作、路线与结局见[含剧透的试玩备忘](extra-seat-echo-guide.md)。

### 哪些决定交给玩家

| 空间 | 可以试的动作 | 玩家从现场能推断什么 |
| --- | --- | --- |
| 203 到二楼环廊 | 走两翼或钻洗衣房。奔跑、投币均能触发灯 | 闸门要同时通电，追赶者和灯会对同一个响动做出反应 |
| 驿站和雨巷 | 看地图、穿店抄近路，触发洗衣机或电动车警报 | 重复的噪声可以把人留在一处。拾到的保温壶上留着字 |
| 地下大厅 | 自己先踩住一边，留意另一边的脚印 | 那个人也有重量。危险可以帮自己开门 |
| 车厢 | 等待交会时的暗场，也可以抢先把目光引开 | 红光是别人的视野。安全区会随声音移动 |
| 1804 | 从两间卧室任选一侧，用铃声改变挂牌价和可通行的隔墙 | 越想拿到更低的价，越要在陌生的房间里绕路。存折被放在非必经的角落 |
| 夜班与婚宴 | 用过去六秒、十二秒的自己同时占住远处的位置 | 一个人要同时出现在几个地方。回头才会发现有客人已经落座 |
| 老屋 | 先敲一扇门，再引开声音的追随者。可以改主意 | 穿过门廊就选定去处。天亮后的房间和窗台会反映选择与沿路带来的旧物 |

同一个三维坐标系从出租屋延伸到清晨。两段楼梯各降低 3.6 米。沿途可原路返回，终局穿过门廊后才锁定选择。故事线遵循夜里的空间逻辑，楼下走进车厢、车厢通往样板间，地点和价钱都经过虚构。没有必须搜齐的道具或要读完才能继续的文字。

### 控制和公平性

- 参考项目里的 [夜雨](../src/components/nightRain/controls.ts) 和 [柳州](../src/components/liuzhou/controls.ts)。点入夜或继续就尝试锁定鼠标。浏览器拒绝时，指针在窗口内移动仍能转头。右键和 Q 用于侧耳，Alt 暂放鼠标，Esc 暂停。灵敏度有四档并在本机记忆。
- 玩家和追赶者共享门、墙、桌椅的碰撞数据。跑动传播较远，日常脚步传播较近，轻步安静。对手会转向硬币，视野受墙体和姿势影响，跟丢时去上次听见声音的地方搜查。决定是否转身逃跑时，脚步、钥匙声、边缘红晕和听声标记都能提供线索。
- 三枚硬币分别恢复。没投准可以重试。侧耳会收窄视野、放慢脚步，并显示投掷轨迹。办公室和宴会厅不断覆盖之前的足迹，失误后可以直接重走。
- 八处落脚点自动记录进度。已拾旧物、已开通的门禁和脚印关会随存档保留。短时的灯、硬币、移动中的墙、追赶者与脚步回放会重置。没有远端账号或上传流程。

### 试制与回放

最早一版只需约 22 秒就能从房间冲过两道闸。迭代时把第三灯移出必经路线，让通铺、绕行和警报各有价值。追兵曾卡在洗衣房转角，原因是移动和寻路用的净空不同。现在统一了半径，能追到停留的玩家，也会被投到侧面的硬币引开。整条路线没有加入强制读秒或剧情等待。

第一次玩的设计目标为五至十分钟，未做真人盲测。已知解法的脚本可以瞬间转头、精确跑到目标点。最新版脚本从入夜到 1804 约 71 秒，直达第一个清晨结局约 148 秒，另一路走遍九件旧物、包括重试和读档约 233 秒。这是模拟游戏时间，不包含观察、推理、回看、加载与菜单停留。后续真人试玩重点看三处，第一次响动能不能让人明白因果，站台上能不能读懂视线，婚宴的足迹计时能不能让人自行修正路线。

### 复现

运行离线文件无需安装依赖。开发时使用项目依赖中的 Three.js。打包器会读取上一级 maps 中的九张材质并内联。可在临时目录装 esbuild 与 Playwright，保留仓库主依赖清单。Windows PowerShell 示例

```powershell
npm install --prefix tmp/seat --no-save esbuild@0.28.2 playwright@1.62.1
node toy/extra-seat/echo/pack.cjs
$env:PLAYWRIGHT_MODULE = (Resolve-Path tmp/seat/node_modules/playwright).Path
node toy/extra-seat/echo/verify.cjs
$env:EXPLORE = '1'
node toy/extra-seat/echo/verify.cjs
Remove-Item -LiteralPath Env:EXPLORE
$env:PURSUIT = '1'
node toy/extra-seat/echo/verify.cjs
Remove-Item -LiteralPath Env:PURSUIT
node toy/extra-seat/echo/realtime.cjs
```

回放运行于本机 Chrome 的一次性上下文。禁用语音、静音浏览器并模拟 Pointer Lock，避免改变桌面鼠标状态。常规回放用键鼠事件驱动、固定步长推进，检查页面截图亮度、画布、游戏状态和控制台。探索回放包括关门、回走、错过时限、被列车视线捕获、另一侧入口、九件旧物与存档恢复。奔跑回放检查被抓、重试、不消耗硬币点亮双灯和雨巷多标记。实时测试使用实际动画帧及静音 Web Audio 信号，检查无按键环视、拒绝锁定、灵敏度、键鼠混按、暂停和窗口失焦。没有占用真实桌面指针或进行外放听测。

## 实机画面

[开场](../output/extra-seat/echo/screens/start.png) · [楼梯](../output/extra-seat/echo/screens/stairs.png) · [雨巷](../output/extra-seat/echo/screens/lane.png) · [追赶者](../output/extra-seat/echo/screens/watcher.png) · [车厢](../output/extra-seat/echo/screens/car.png) · [样板间](../output/extra-seat/echo/screens/bedroom.png) · [夜班](../output/extra-seat/echo/screens/mark.png)
