# 马上就播：第二轮体验改造

日期：2026-10-26。基线：a27fa7c；仅在 action-games-release worktree 工作。入口 `/game/pre-stream`，本地验收地址 `http://127.0.0.1:4180/game/pre-stream`。

## 单一体验假设

上一轮已上线快步、门洞路线、接水期间建议和折叠清单，本轮不重复实现。当前主要问题是小游戏动作结果不够清楚：点心盘只编号，错误仅泛称顺序不对，喂猫只说分量不对，完成后立即回房间。玩家会把时间花在猜操作与确认结果上。

本轮把拿取→放盘→纠错→完成→继续准备做成可读的完整循环，保持现有规则、三晚和自由任务顺序。采用固定SHA184b72be02884f782a0058f2eeae2ce4277453e4的game-feel方法及game-ui-frontend技能：即时响应、事件分级、展示不修改模拟、反馈不阻断输入。

## 实际改变

- 点心盘直接标注所需食材；选食材后匹配盘位描绿边，已用食材淡出并禁用重复拿取。仍可自由选择盘位顺序。
- 放错会明确指出第几盘需要哪种食材；摆对单盘有简短确认和盘内轻微回弹。
- 喂猫失败区分倒少/倒多，说明下次多按一会儿或早点松手。
- 所有小游戏反馈移到小游戏面板内，普通提示、成功、重试有不同颜色和符号；移除移动端外部提示条上下锚点冲突导致的纵向拉长。
- 完成准备后短暂显示勾选、完成数和下一步建议；2600ms自动消失，pointer-events:none，立即接受移动和快步。若同时触发意外，意外提示优先，不被成功回执遮住。
- 帮助补充X/K与手机快步。新增视觉运动服从已有prefers-reduced-motion规则。

没有新增保存字段或改变v2存档结构；回执与反馈颜色只存在于React展示状态。没有新增资产、系统或等待阶段。

## 文件

- `src/components/preStreamGame/gameplay3d.ts`
- `src/components/preStreamGame/PreStream3D.tsx`
- `src/components/preStreamGame/preStream3D.module.css`
- `scripts/tests/pre-stream-round2.test.mjs`（新增）
- `scripts/verify-pre-stream-round2.cjs`（新增）
- 本文档

## 验证结果

定向ESLint退出0，git diff --check通过。以下规则测试22/22通过，包含原有三夜、旧存档、控制和上轮快步规则：

```powershell
pnpm exec eslint src/components/preStreamGame/gameplay3d.ts src/components/preStreamGame/PreStream3D.tsx
node --test scripts/tests/pre-stream-round2.test.mjs scripts/tests/pre-stream-redesign.test.mjs scripts/tests/pre-stream-3d.test.mjs scripts/tests/pre-stream-controls.test.mjs
```

专项浏览器通过：

```powershell
$env:PLAYWRIGHT_MODULE='C:/Users/yuiffy/.codex/skills/develop-web-game/node_modules/playwright'
node scripts/verify-pre-stream-round2.cjs
```

报告 `.tmp/pre-stream-round2-2026-10-26/report.json`，1280/390/320三个宽度、12张整页截图、errors为空。12张全部逐张打开目检，交叉核查文本状态、canvas、DOM和像素sanity。断言包括：错误盘位明确纠正、选择后匹配盘描边、非顺序装盘、成功/重试区分、完成回执时立即快步、喂猫少量纠正、所有状态提示高度小于100px、页面无横向溢出。浏览器使用静音系统Chrome、speech和Pointer Lock桩，不操作系统鼠标。

推荐审核截图：`food-teaching-390.png`、`food-retry-390.png`、`food-complete-390.png`、`cat-correction-320.png`。

另外运行原 `scripts/verify-pre-stream-3d.cjs`，输出 `.tmp/pre-stream-round2-2026-10-26/full/`。它完成了三夜并生成三张结算图，随后在最后320px触屏瞄准用例失败：`sprayTargetTouch`第220行期望flush-ready，实际shoot。该完整脚本本轮**没有通过**，未生成末尾report；不能将已完成的三夜子流程说成整套浏览器回归通过。失败前32张截图全部打开目检，无黑屏；桌面厕所瞄准/冲水通过。未修改厕所模拟或输入逻辑，也未将失败擅自归因为脚本问题，需主线程后续复查触屏瞄准。

## 人工审核与限制

建议先随意选择点心，试一次放错，再自由顺序装完，观察是否能立即理解纠正并继续；喂猫故意早松/晚松各一次，观察反馈能否指导下一次动作。

自动化验证操作可用，不能证明游戏已好玩或新玩家理解速度提高。真实手机触屏厕所完成流程仍需复查。320/390截图中点心标题字形下沿略紧，但内容与按钮未被挡住，可后续优化。全仓check/build交主线程统一串行执行；本代理未运行、未提交推送。
