# 春日第一单 · 第二轮

2026-10-26，源码于14:39附近冻结。本轮仅改善首单晒饼棚与阳台的动作衔接，保留原四区十二单、存档和第一处面团挑跃。

## 实际发现

用系统Chrome、正常键盘和RAF从新存档取汤，走过第一处挑跃/无Shift屋顶、面包支线，再落到晒饼棚。旧规则要求接触棚布满300ms才能自动弹起；落棚后自然重按跳会先触发普通590跳，取消棚布压缩，随后落回地面。`.tmp/spring-oct26-before/report.json`记录这次复现，两张全页截图均已打开。这个卡点让刚学会的“跳跃借力”在下一段失效。

依照level-design的先教后练和game-feel的响应原则，改成脚踩棚布时重按跳可以直接用原790棚弹力。仍依赖实体脚部接触，土狼时间离棚不能获得额外弹力。原静候300ms自动弹仍可用；一直按跳不自动连跳。增加棚布压缩进度金线，并在接触时提示可主动跳/等待自动弹。没有新增按钮、菜单、数值成长或关卡。

## 改动文件

- `src/components/suiDelivery/engine.ts`：实际脚部接触普通弹棚时，把这次跳跃转换为棚弹力；冷却沿用原棚布状态。
- `src/components/suiDelivery/content.ts`：该棚教学牌说明主动跳与自动弹两个解法。
- `src/components/suiDelivery/DeliveryScene.ts`：压缩时显示短金线。
- `scripts/tests/spring-oct26.test.mjs`：本轮5项规则。
- `scripts/verify-spring-oct26.cjs`：正常键盘与RAF前后复现脚本，不用testHook/advanceTime或玩家坐标注入。

## 验证

3份源码定向ESLint通过，原72项规则全部通过，包括十二单、原首单路线、无Shift首屋顶、存档和后期机制。新增5项规则通过：实际踩棚重按跳无Shift落上365px阳台；按住跳继续旧自动弹；落棚前预按可在落地后借力；错过棚只有普通土狼跳；完整首单仍满血零死亡送达。

新测试中空中边界用少量状态构造隔离物理条件；正常首段和主动弹棚阳台路线用公开按钮实际模拟，未伪称所有边界都由真人完成。

修复后正常RAF脚本从新存档再走同一路线，重按跳后真实上升并在无Shift情况下落上365px阳台，满血、零死亡，errors=[]。报告`.tmp/spring-oct26-after/report.json`，两张最终全页截图均已逐张打开，并与文字状态、DOM/画布和PNG非黑 sanity交叉检查。前后共4张证据图均目检。测试Chrome静音、禁语音，并替换PointerLock；未影响正常游戏声音或控制。

首轮after固定速度断言被截图耗时影响：截图期间RAF继续推进，速度已衰减，状态实际已升至y330。最终改为真实上升轨迹和365px平台落地断言，重跑通过；没有为适配断言修改游戏物理。

重跑命令（由仓库目录运行）：

```powershell
node --test scripts/tests/spring-oct26.test.mjs
node --test scripts/tests/sui-delivery-vault.test.mjs scripts/tests/sui-delivery.test.mjs scripts/tests/sui-delivery-feedback.test.mjs scripts/tests/sui-delivery-animation.test.mjs
$env:DELIVERY_BASE_URL='http://127.0.0.1:4180'
$env:SPRING_EXPECT_FIX='1'
$env:DELIVERY_QA_DIR='.tmp/spring-oct26-after'
node scripts/verify-spring-oct26.cjs
```

全仓check→build由主线程统一执行，本子任务未运行。没有提交或推送。此次专项没有重新浏览器遍历十二单，也没有对主动弹棚做触屏专项；按钮仍走同一个jump输入。自动路线验证证明可达与兼容，不证明人类觉得更好玩。人工审核重点是是否自然重按跳、是否看懂可弹的棚布、进入阳台后是否愿意继续；这些判断留给用户。
