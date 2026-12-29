# 添双筷子 · 又一年 ｜ 空间与玩法设计

## 重做的判断标准

旧版 game.ts 用 stage 决定可点物、推进脚本、换整个房间，玩家很难靠对空间的理解改变结果。新作拆掉这条主链。开局拿到移动、侧耳、掷币和操作门的能力。没有对话框、任务列表、章节确认或读完纸条的门槛。关掉声音也能读出声源和危险。旧版独立保留。

- [Smith 与 Worch 的 GDC 讲座](https://www.gdcvault.com/play/1012696/What-Happened-Here-Environmental)和[讲义](https://media.gdcvault.com/gdc10/slides/Smith_Harvey_WhatHappenedHereWeb_Notes.pdf#page=30)强调由玩家解读现场。用窗台外的距离、两张未检的车票、变化的挂牌价和已经摆好的餐位讲周宁的事。全部忽略也能通关。
- [赤烛访谈](https://game.udn.com/game/story/122089/4648870)提到如何取舍长流程、复用公寓并连接不同时空。这里让人真正走过门槛，先认识地标，再改变熟悉空间的通行条件。保留空间记忆带来的优势。
- [Fredrik Olsson 参与的恐怖游戏设计讨论](https://zencastr.com/z/zuZzJhSM)谈到环境声和判断声源的困难。把脚步、硬币和门闩设计为玩家和对手都能感知的事件。雨负责掩盖距离感，近身危险还有画面反馈。对手追查最后的响动，不应穿墙读心。
- [棠下村的实地研究](https://html.rhhz.net/RWDL/html/20170304.htm)及[上一版资料核对](extra-seat-guangzhou.md)。取材于广州天河的密楼、出租屋和晾衣，楼栋、街巷与声控机关均为虚构。

- [《Limbo》开发者在 GDC 谈挑战和挫败感](https://gdcvault.com/play/1013665/Limbo-Balancing-Fun-and-Frustration)，以及 [Thinky Games 对因果关系的分析](https://thinkygames.com/features/the-button-effect-is-an-elegant-exploration-of-cause-and-effect-in-game-design/)。从这两份材料引出的设计问题是，第一次失败后，玩家能否立刻想到下一次要改哪个动作？所以掷币前可看到落点，落地会有波纹，灯边的格子逐个熄灭，闸门每路都有对应的指示灯。惊醒只退到附近，已开通的门禁保持打开。

## 可玩的版本

站内完整版的地址为 `/game/extra-seat-echo`，本地双击入口见[复现](#复现)。除夕饭局后进入[《见过了》](../toy/extra-seat/echo/before-lin.md)。三次相亲之间，你能给自己留下几个晚上？这会影响你能否去江边放电影、遇见林雨。下表记录保留的单人老街路线，入口和主线玩法见[含剧透的试玩备忘](extra-seat-echo-guide.md)。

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

- 参考项目里的 [夜雨](../src/components/nightRain/controls.ts) 和 [柳州](../src/components/liuzhou/controls.ts)。点入夜或继续就尝试锁定鼠标。浏览器拒绝时，指针在窗口内移动仍能转头。右键和 Q 用于侧耳，Alt 暂放鼠标，Esc 暂停。灵敏度可用滑块或数字框设为 0.01 到 3.00，默认 1.00，设置保存在本机。
- 玩家和追赶者共享门、墙、桌椅的碰撞数据。跑动传播较远，日常脚步传播较近，轻步安静。对手会转向硬币，视野受墙体和姿势影响，跟丢时去上次听见声音的地方搜查。决定是否转身逃跑时，脚步、钥匙声、边缘红晕和听声标记都能提供线索。
- 三枚硬币分别恢复。没投准可以重试。侧耳会收窄视野、放慢脚步，并显示投掷轨迹。办公室和宴会厅不断覆盖之前的足迹，失误后可以直接重走。
- 八处落脚点自动记录进度。已拾旧物、已开通的门禁和脚印关会随存档保留。短时的灯、硬币、移动中的墙、追赶者与脚步回放会重置。没有远端账号或上传流程。

### 试制与回放

最早一版只需约 22 秒就能从房间冲过两道闸。迭代时把第三灯移出必经路线，让通铺、绕行和警报各有价值。追兵曾卡在洗衣房转角，原因是移动和寻路用的净空不同。现在统一了半径，能追到停留的玩家，也会被投到侧面的硬币引开。

早期单人老街路线的首次试玩目标为五至十分钟。新版主线更长，尚未做真人盲测。已知解法的脚本可以瞬间转头、精确跑到目标点。早期老街回放从 203 到 1804 约 71 秒，直达第一个清晨结局约 148 秒，另一路走遍九件旧物、包括重试和读档约 233 秒。这是模拟游戏时间，不包含观察、推理、回看、加载与菜单停留。后续真人试玩重点看三处，第一次响动能不能让人明白因果，站台上能不能读懂视线，婚宴的足迹计时能不能让人自行修正路线。

### 复现

#### 网页和离线包

| 用途 | 路径 | 打开方式 |
| --- | --- | --- |
| 双击目录版 | `output/extra-seat/echo-folder/play.html` 和同级 `esa-assets/` | 将整个目录解压到一起，双击入口即可，不需要服务器。 |
| 单文件离线版 | `output/extra-seat/echo/play.html` | 双击一个文件，所有资源内联，无需联网。 |
| 开发站点、Next、ESA | `public/games/extra-seat-echo/play.html` 和同级 `esa-assets/` | 通过 HTTP 或 HTTPS 访问。整组一起发布，保留封面。 |
| 临时试玩 | 设置 `ECHO_OUT` 和 `ECHO_WEB_OUT` 为两个不同的临时目录 | 设置 `ECHO_PREVIEW=1` 会提供章节近路和独立存档。正式打包前清除此变量。 |

双击目录版用 `node toy/extra-seat/echo/folder.cjs` 从网站包生成。可传网页入口和一个尚不存在的目标目录，已存在的包会保留。浏览器通常限制从磁盘直接读取二进制资源，目录版把同一份语音、音乐、章节和表面材质按原分组变为本地脚本，按需读取。场景直用的图像会还原为数据网址供 WebGL 使用。目录版与网站版里同名的资源文件夹不能互换。

需要单文件时，在仓库根目录运行 `node toy/extra-seat/echo/standalone.cjs`。它仅需 Node，会校验网页资源并组装出完整离线文件，也可接收网页入口和离线目标两个路径。制作新版本时再从源码打包。

正式网站、离线单文件、试映包请放在各自的目录。写入前会检查已有入口，不会用试映覆盖正式版，也会拒绝覆盖其他游戏或目录版。若目标不兼容，另选一个空目录即可。主干旧版网站可在原路径升级。解压离线和网站压缩包时也请分开选择目录。

在仓库根目录使用项目依赖中的 Three.js，按需在临时目录安装 esbuild 和 Playwright。普通打包仅更新离线副本，带 `--site` 同时更新网站文件。离线副本可在本地反复生成，无需入库。站点的资源名含内容摘要，版本更新时请将整组变更一起提交。站点入口只需重新验证，未变更的音频、代码、样式和图像可以长缓存。旧版大单页依然可以通过 ESA 的兼容处理发布。

Windows PowerShell 下可以依次运行以下命令。

```powershell
npm install --prefix tmp/seat --no-save esbuild@0.28.2 playwright@1.62.1
node toy/extra-seat/echo/pack.cjs --site
$folder = "tmp/echo-folder-$(Get-Date -Format yyyyMMdd-HHmmss)"
node toy/extra-seat/echo/folder.cjs public/games/extra-seat-echo/play.html $folder
node toy/extra-seat/echo/bytes-check.cjs output/extra-seat/echo/play.html public/games/extra-seat-echo/play.html
node --test --test-concurrency=1 scripts/tests/esa-assets.test.mjs scripts/tests/echo-assets.test.mjs
$env:PLAYWRIGHT_MODULE = (Resolve-Path tmp/seat/node_modules/playwright).Path
$env:ECHO_FILE = (Resolve-Path public/games/extra-seat-echo/play.html).Path
node toy/extra-seat/echo/title-check.cjs
node toy/extra-seat/echo/web-check.cjs
$env:ECHO_FILE = (Resolve-Path "$folder/play.html").Path
node toy/extra-seat/echo/folder-check.cjs
Remove-Item -LiteralPath Env:ECHO_FILE
node toy/extra-seat/echo/look-check.cjs
$env:DREAM = '1'
node toy/extra-seat/echo/verify.cjs
Remove-Item -LiteralPath Env:DREAM
node toy/extra-seat/echo/verify.cjs
$env:EXPLORE = '1'
node toy/extra-seat/echo/verify.cjs
Remove-Item -LiteralPath Env:EXPLORE
$env:PURSUIT = '1'
node toy/extra-seat/echo/verify.cjs
Remove-Item -LiteralPath Env:PURSUIT
node toy/extra-seat/echo/realtime.cjs
```

网页标题阶段只读取入口、样式、脚本和首图。语音按照同场景可能听到的几句话打包，通过偏移和长度取回完整的录音。音乐、照片与场景表面按使用时机读取。网页验证会临时启动仅供本机访问的 HTTP 服务，并模拟首句推迟、脚本或样式失败、音频截断、照片损坏和贴图重试。指定 `ECHO_FILE` 与 `ECHO_HTTP=1` 也可以在网页包上运行 `verify.cjs`。两者都不设置时使用默认离线文件。

标题测试可以把多个网页入口路径作为参数，按同一套压缩规则记录首次载入和再次打开的传输字节。网页测试可用 `WEB_CASES` 选取一组场景，例如 `live,catalog,blocked,noDisplay,readonly,recover,window,ice,portrait,lab,badprint,idle`。设置 `SHOT_DIR` 可指定截图目录，`CATALOG_SHOTS=1` 保存八种尺寸的选章截图，`DISPLAY_SHOTS=1` 保存冷启动和跨过标题布局断点的画面。测试结束后清除这些环境变量，再跑其他用例。

双视频测试用 `ECHO_CLIP` 指定本地静音测试片，长度应覆盖整个过程。设置 `STREAM_TRACE=1` 后运行 `node toy/extra-seat/echo/stream-check.cjs`，会记录回调最长间隔内浏览器实际提交的帧数、媒体时钟、循环与等待事件，以及绘图尺寸改变时间。总帧数包含丢帧，回调间隔长也可能来自渲染线程调度。软件渲染结果不能推断实机直播体验。

若换掉九张表面材质、家人合照、车站照、江面底片或列车、雨窗、冰室的窗外景观，运行 `node toy/extra-seat/echo/quick-view.cjs` 更新弱网用的小图，再执行打包。此步骤需要 ffmpeg。小图按原件摘要匹配，正常情况下使用原图。

回放运行于本机 Chrome 的一次性上下文。禁用语音、静音浏览器并模拟 Pointer Lock，避免改变桌面鼠标状态。常规回放用键鼠事件驱动、固定步长推进，检查页面截图亮度、画布、游戏状态和控制台。探索回放包括关门、回走、错过时限、被列车视线捕获、另一侧入口、九件旧物与存档恢复。奔跑回放检查被抓、重试、不消耗硬币点亮双灯和雨巷多标记。实时测试使用实际动画帧及静音 Web Audio 信号，检查无按键环视、拒绝锁定、灵敏度、键鼠混按、暂停和窗口失焦。没有占用真实桌面指针或进行外放听测。

## 实机画面

[红衣追逐](../public/games/extra-seat-echo/cover.png) · [出租屋](../toy/extra-seat/echo/panoramas/rental.jpg)
