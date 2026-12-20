# 猛攻我推 · 柳州五星街

第三人称动作撤离原型。游玩时用 Chrome / Edge 打开 [play.html](../../output/oshi/play.html)。按 F1 选择一条预设路线，或者直接随机出击。按键、存档和经营规则见 [五星街游玩指南](./五星街游玩指南.txt)。

## 本地构建

从仓库根目录运行。开发机使用 Node 24、Three.js 和 @types/three 0.180.0。根目录需可解析这两个包。辅助依赖独立装在 tmp/oshi。

```powershell
npm install --prefix tmp/oshi --no-audit --no-fund esbuild@0.28.2 sharp@0.35.6 playwright-core@1.66.1
node toy/oshi/pack.cjs
pnpm exec eslint "toy/oshi/*.ts"
pnpm exec tsc --noEmit --skipLibCheck --strict --target es5 --lib "esnext,dom" --module esnext --moduleResolution bundler toy/oshi/main.ts
node toy/oshi/regression.cjs
```

构建读取 output/tripo-characters 下的原始模型、本目录 models 和 heads 下的离线模型与头像，以及 toy/extra-seat/maps、本目录 textures、stills 的环境纹理与封面。pack.cjs 在生成游戏前核对主角、夜巡魔王和 27 名干员所需的模型和头像。角色处理见 sui-prepare.cjs、crew-prepare.cjs、legacy-prepare.cjs 与 headshots.cjs。犬绒与米米会优先读取离线修过绑骨的 models/mofu.glb 和 models/nagisa.glb。构建输出为 output/oshi/dev.html，所有模型和纹理内嵌，游玩无需服务器。已有的 play.html 与离线包可以在没有源素材的机器上运行。

### 干员和路线码

- crew.ts 定义新增干员的名称、专长、战斗距离、武器与行为，reinforcements.ts 实现支援。entity.ts 的 roster 保持原先七人的顺序。存档与路线码都引用该顺序，新增角色时请向后追加。
- 首次随机出击沿用教学阵容。从下一局起，lineup.ts 按未带回的干员优先分配初始名单与后续增援。旧版路线码按原来的七人规则复现，扩展版改为按位记录住客。
- models.ts 进入主菜单前只解码原有的九个模型。出击、陪练、图鉴预览、回房各自只加载所需的干员。图鉴头像来自游戏模型，不会触发整套模型预加载。
- 可用 `node toy/oshi/crew.cjs` 复核 27 人点名、冷启动陪练、图鉴、支援、换岗和六组屏幕尺寸。支援实战回放可用 `node toy/oshi/reinforcements.cjs --ui`。

### 地图与实地参考

[五星街地图参考](./五星街地图参考.md) 记录街区位置的来源、改编和标注规则。默认 M 地图用 atlas.ts 绘制地标简图，tactics.ts 处理分层、定位和导航，roam.ts 独立配置逛街的镜头起点。脚下位置与拍摄点各有用途，改地标要同步核对 world.ts 的区域名和三维招牌。

- `node toy/oshi/atlas.cjs` 验证五种屏幕尺寸下的玩家箭头、北侧路名顺序、缩放拖动、不同楼层的目标、江岸台地与地下街。另在 59 个位置上各试四档缩放，检查「你在这里」是否压住地标图标。
- `node toy/oshi/roam.cjs` 逐一检查自由逛街地标、载具、隐藏界面、退出和出击，校验存档及物资不变。纯模拟用 30、60、144 Hz 各走完北线和江线。
- `node toy/oshi/population.cjs 256 240 streets` 回放 256 局，每局观察最初 5 名干员 240 秒，记录停滞和碰撞。等待空投落地的干员单独统计。
- `node toy/oshi/terrain.cjs --stress` 检查通路和不同高度的地面。先完成 pack.cjs，再串行运行这些脚本。

### 生产与地图回归

- 八名以上住客可组成协作班组。每个岗位一名负责人。其余人按专长加入已开工的岗位，缺少对应岗位时均匀分配。协作加成影响实际进度，预测和离线生产用相同的每秒速率。切换到自动排班会重新安排所有人，手动休息可单独保留。
- `node toy/oshi/team.cjs` 检查七人以前的速率兼容、2,520 组不同人员和设置、十分钟离线结算、生产预测、暂停和存档。
- `node toy/oshi/sim.cjs` 复查主要据点、空投点、滑索两端、货梯、地下与梦境的落脚点和往返路径。运行 `node toy/oshi/roof-drop.cjs` 可复查种子 1500846699 的夜运补给。

## 发布与自测

- 验证开发版后，用 `node toy/oshi/pack.cjs --release` 生成同目录的 play.html。保留文件路径，方便浏览器沿用进度。
- `node toy/oshi/regression.cjs --play` 串行执行纯逻辑检查与 Chrome 操作回放。可选的 `--skill` 需要本机 develop-web-game 脚本。逐项结果在 tmp/oshi/qa，截图和状态在 output/oshi。
- 自测使用临时浏览器上下文，静音并替换指针锁定和语音接口。截图取整个页面并检查明暗分布、画布、DOM 与脚本异常。用 `window.render_game_to_text()` 读当前状态，`window.advanceTime(ms)` 推进模拟。模拟指针锁定不代表已验证系统级鼠标或音频设备。
- `node toy/oshi/stills.cjs` 可从已发布的游戏重新实拍六张路线卡封面。源图已随项目保留。
- PowerShell 7 运行 `./toy/oshi/package.ps1` 生成离线包并逐项校验解压结果，随后 `node toy/oshi/portable.cjs` 断网验证解压包的追猎、撤离、读档和采矿。
- `node toy/oshi/guide-walk.cjs --portable` 断网实走解压包。在浏览器中从主菜单进入自由逛街，模拟按 W，通过画面上箭头的角度转向。核对北线 5 站与江线 8 站的先后顺序，检查返回主菜单后存档不变。去掉参数可使用开发版。
- 全仓检查与 Next.js 构建依次运行 `pnpm run check` 和 `pnpm run build`。这两个任务与独立 HTML 打包分开。

## 主要入口

| 模块 | 用途 |
| --- | --- |
| main.ts、game.ts、view.ts | 键鼠、行动状态、三维场景与镜头 |
| world.ts、district.ts、elevated.ts、tunnel.ts、nav.ts | 多层街区、碰撞与寻路 |
| combat.ts、counter.ts、intent.ts、hunt.ts | 招式、弹反追击、干员决策与追猎 |
| industry.ts、workshop.ts、plant.ts、storage.ts | 生产、排班、收益预测和本地存档 |
| itinerary.ts、tour.ts | 路线码、每日追猎与带路开局 |
| dream.ts、mini-room.ts | 五厘米梦境的关卡与美术 |

