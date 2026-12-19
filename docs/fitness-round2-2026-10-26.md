# 肥岁健身第二轮 · 2026-10-26

本轮入口 `/game/sui-fitness`，基线 `a27fa7c`。工作目录为 `C:/Users/yuiffy/.codex/worktrees/action-games-release/my-pixijs-game`，没有编辑 D 盘旧工作区。源码已冻结；本记录不代表已提交、发布或通过全仓构建，统一门禁由主线程负责。

## 体验假设与实际变更

手机完整世界等比缩小使角色、敌人和破围反馈太小。假设：只显示角色附近的战场，同时保留三站方向和关键离屏冲锋预警，可以改善迎击辨识与场内定位。

- 手机宽度不超过600px且开始游戏后，镜头宽度最多560世界单位，按战场DOM实际宽高比推导高度；高度不超过700。相同场宽下，角色显示尺度约为原全场1100宽视野的1.96倍。
- 镜头只改变绘制：水平30、垂直34单位静止区，`1 - exp(-12 * dt)`平滑跟随，在模拟更新后绘制；保持视野位于1100×700场地内，长步进也保证玩家留在画面内。暂停不漂移，重新开局重置镜头；减少动态效果时使用直接跟随。
- 桌面和横屏宽度大于600px时保留原全场视野。画布backing仍为1100×700，绘制变换和DOM显示比例共同保证实际世界比例，保留原验证接口。
- 三处训练站离屏时显示与地图一致的地点方向。已加入当前连携的站点有勾号；同一区域提示做纵向避让。可见站点使用原场景标牌。
- 肉干和果茶正在蓄力/冲锋、距玩家480单位内且位于画面边缘外时，只提示最近的一处“冲锋 !”。普通追逐敌人不增加边缘标签。
- 手机战场高度受视口限制，摇杆、破围/Q/训练按钮保持可见。提示位于战场内，控件位于场外。

`engine.ts`未修改，碰撞、移动向量、冲刺伤害、训练成本、三站连携、三天赋、五日目标和记录存储逻辑均沿用基线。本轮没有新增玩法或更换美术。

## 文件

- 新增 `src/components/suiFitness/camera.ts`：纯显示镜头与边缘投影函数。
- 修改 `src/components/suiFitness/renderer.ts`：世界绘制变换、场边地点与关键威胁提示。
- 修改 `src/components/suiFitness/SuiFitness.tsx`：实际DOM视口、镜头更新与公开诊断状态。
- 修改 `src/components/suiFitness/fitness.module.css`：手机游玩阶段的战场比例和高度。
- 新增 `scripts/tests/fitness-camera-round2.test.mjs`、`scripts/verify-fitness-camera-round2.cjs`。

## 验证

规则命令：

```text
node --test scripts/tests/fitness-camera-round2.test.mjs scripts/tests/fitness-redesign.test.mjs scripts/tests/sui-fitness.test.mjs
```

45/45通过，包括5条镜头规则、9条破围规则和31条既有规则。镜头规则覆盖桌面/开局全场、实际视口比例、四角边界与长步进、静止区与按时间跟随、无模拟状态修改和三站投影。原规则包含三天赋63次正常输入通关与无训练失败对照。

最后源码编辑后，定向ESLint通过：

```text
pnpm exec eslint src/components/suiFitness/camera.ts src/components/suiFitness/renderer.ts src/components/suiFitness/SuiFitness.tsx
```

浏览器使用安装版Chrome、`--mute-audio`、speech与Pointer Lock测试桩，不操作系统鼠标。场景先确认HTTP200；所有截图为全页截图，检查像素非黑/非透明、DOM、画布尺寸和`render_game_to_text`。最终两组38张截图全部逐张打开。

1. `tmp/fitness-round2-2026-10-26/camera-final-fixed/report.json`：passed，23图，errors为空。390×844、320×844均通过实际比例、控件在视口内、真实CDP双指冲刺、依靠普通方向键到达三站再触控训练、真实破围命中、拾星增经验、暂停冻结。另有自然约17秒离屏冲锋截图、约25秒破围战斗、桌面/横屏全场、正常RAF跟随和运行中转横屏。
2. `tmp/fitness-round2-2026-10-26/old-regression-final/report.json`：passed，15图，errors为空。原`verify-fitness-redesign.cjs`未经修改完整通过：实际键盘破围与截击、暂停重开、320/390身体指标折叠与展开、双指能力、训练升级、鼠标与原生Enter/Space各激活一次、触控取消清摇杆、正常RAF。

复现两组浏览器：

```powershell
$env:FITNESS_BASE_URL = 'http://127.0.0.1:4180'
$env:FITNESS_QA_DIR = 'tmp/fitness-round2-2026-10-26/camera-final-fixed'
node scripts/verify-fitness-camera-round2.cjs
$env:FITNESS_QA_DIR = 'tmp/fitness-round2-2026-10-26/old-regression-final'
node scripts/verify-fitness-redesign.cjs
```

中间测试曾因三站路线耗尽动力而中断；测试改为正常击退拾星补动力后训练，没有改规则或注入状态。动态backing中间版本与旧验证固定尺寸断言冲突；最终保持原backing并保留DOM比例映射，新旧专项均重新通过。`camera-final-reviewed`等中间目录不作为最终交付证据。

## 人工审核与限制

请直接试玩：手机是否能看清敌人预警和破围？追敌后能否依靠地点方向自然回到训练站？放大的局部视野是否限制了提前规划？是否更愿意主动迎击？

自动化证明输入、镜头、训练、拾取和既有规则契约成立，不能证明游戏更好玩。没有真实手机、Safari或真人趣味性对照。横屏仍是原全场小画面；展开身体详情时页面可能需要滚动，正常战斗建议收起。桌面场地上边缘角色造型可能被原场地裁切，本轮未改变其物理边界。全五日流程本轮用原纯引擎规则覆盖，没有重跑原19图完整浏览器战役脚本；已重新跑原15图破围专项。

应用了`camera-systems`的静止区、时间平滑、边界与模拟后更新，`game-feel`的表现不改模拟/不阻断输入，以及Game UI保护战场和按需提示的原则；`prototype-fast`仅用于单一体验假设，没有用原型替换现有游戏。
