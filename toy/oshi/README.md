# 猛攻我推 · 麻袋套回家

第三人称动作撤离原型。本地预览构建后，用 Chrome / Edge 打开 [preview/play.html](../../output/oshi/preview/play.html)。按 F1 选择一条预设路线，或者直接随机出击。按键、存档和经营规则见 [五星街游玩指南](./五星街游玩指南.txt)。

## 第 59 版 · 街巷雨色和宿舍衣橱

- 用「自由逛街 → M → 直达」逛金鱼巷、青云路和罗池路东一巷。金鱼巷的对照机位在西口，向东看。雨棚遮雨、锅盖反光、檐灯倒影和贴地阴影都在场景里渲染。手机用精简图集和路面光照图，省去反射相机。取材和机位见[画面对照记录](./textures/sources59.md)。
- 主菜单「主角换装」里点「试衣」能暂时隐藏背包和武器。点「试走」可以边走边换搭配，拖动能看侧面和背面。在宿舍可从「战备」进入，也可在二楼舞蹈镜或衣柜旁按 V，触屏点「换装」。F 仍是原家具活动。头套、体型、上装、下装和上装配色分开保存。沿用旧骨骼、武器和碰撞范围。旧档缺少新字段时沿用原来的搭配。
- 武器特写和实战共用刀身材质。折刃、长刀、双匕首保留原刀尖和攻击范围，六把街区武器的刚性零件按每只手合并绘制。可用 `node toy/oshi/strike-pose.cjs` 和 `node toy/oshi/plunge-visual.cjs` 在设置 `OSHI_BUILD=preview/play` 后复查命中、握持和着地。
- 在仓库根目录运行 `node toy/oshi/pack.cjs --preview --web --release`，离线试玩包在 `output/oshi/preview/play.html`，分包入口为 `output/oshi/preview/games/oshi/play.html`。本轮另存的[第 59 版试玩](../../output/oshi/v59/play.html)和[对照页](../../output/oshi/v59/compare.html)在本地，不随站点发布。另附[穿街录像](../../output/oshi/v59/street.mp4)、[实机试穿](../../output/oshi/v59/looks.jpg)、[试走录像](../../output/oshi/v59/walk.mp4)和[六款武器特写](../../output/oshi/v59/tools.jpg)。
- 设 `OSHI_BUILD=preview/play` 后运行 `node toy/oshi/wardrobe59.cjs --packed` 走真实入口，去掉 `--packed` 可查衣服权重、抱人时的暂停恢复和宿舍家具。用 `--catalogue` 检查 12 种体型与衣裤组合。用 `node toy/oshi/ios56.cjs wardrobe --preview --repeat` 在触屏 WebKit 里反复试穿，比较三轮结束后的资源估算。运行 `node toy/oshi/scene58.cjs fish qy lane` 复拍三组街景，追加 `arch outlook wenhui dock` 检查东门至江边的远景，`node toy/oshi/camera.cjs --stress` 回放相机。纯软件渲染可设 `OSHI_SOFTWARE=1`。
- 分包网页测试用 `node toy/oshi/ios56.cjs streets --preview` 和 `node toy/oshi/ios56.cjs wardrobe --preview`。依赖 Playwright WebKit。手机尺寸和触控模拟无法验证真机上的内存回收。

## 帧率和加载

- 主菜单和暂停菜单都可以选择「帧率上限」。默认 60 帧，可选 30、45、60、90、120、144 帧或不限。选择会随存档保存，与画质分开。边看直播边玩时可以试 30 或 45 帧。实际帧率取决于设备和浏览器刷新率。
- 标题街景和追猎预览保持 20 帧。进入街区会分批准备街景、角色和贴图，暂停后停止连续绘制。手机继续使用轻量素材，逐个解码角色。
- 运行 `node --test scripts/tests/oshi-frame-rate.test.mjs` 核对旧档默认值、帧率、时间推进和暂停恢复。

## 第 58 版 · 街巷近景

- 在主菜单选「自由逛街」，打开地图，在金鱼巷、青云路、罗池路东一巷或风情港内街旁点「直达」。从青云菜市北口向西看红墙和齿轮，从公园路进金鱼巷看墙绘和明信片架。
- 商铺和民居按街区搭配。固定门面、街边摊和图集的分配见 [frontage-plan.ts](./frontage-plan.ts)、[pushcarts.ts](./pushcarts.ts) 和[街巷取材](./五星街地图参考.md)。新增橱窗仅用于辨认街道。街区任务、加成店、战斗通行和存档沿用第 57 版。
- 本地打包预览用 `node toy/oshi/pack.cjs --preview --web --release`。桌面离线版在 `output/oshi/preview/play.html`。测试分文件网页用 `node toy/oshi/ios56.cjs streets --preview`，需要 Playwright WebKit。该测试依次直达六个街角，检查人物位置、触控模式、四张精简图集和存档。
- `node toy/oshi/frontage58.cjs` 检查固定地址和近邻橱窗。设置 `OSHI_BUILD=preview/play` 后运行 `node toy/oshi/scene58.cjs fish mural gate lane westhouse clock fruit back port steps letter` 获取同机位截屏。取景工具用当前 TypeScript 源码和指定包的资源，镜头控制代码仅在测试中加载。完整游戏的按键走街测试用 `node toy/oshi/guide-walk.cjs --walk=3`。

## 第 57 版 · 从东门到柳江

- 「自由逛街」打开地图，选「跟走迎船」。从观景酒店上天台，穿东门、登城楼，再沿江堤到东栈桥。靠近柜机自动叫船。也可在地图上直达客运码头，手动呼船。
- 舷梯放下后，到木平台中间按 E 或点「互动」夜游。环游约 45 秒，转动视角看喷泉和两岸，按 E 或点「上岸」随时返回。正式出击保留领票、付费和守点撤离规则。
- 可在本地依次运行 `node toy/oshi/walkways57.cjs`、`node toy/oshi/voyage-path57.cjs`、`node toy/oshi/roam.cjs sim`。离线版用 `node toy/oshi/guide-walk.cjs --walk=12` 走迎船路线，移除该参数可走完 13 条路线。默认读取 output/oshi/dev.html，环境变量 OSHI_BUILD 指定 output/oshi 下不带扩展名的路径。
- 分文件网页版用 `node toy/oshi/ios56.cjs water` 检查触控和提前上岸，用 `node toy/oshi/ios56.cjs sail` 检查 WebKit 的暂停、旋转屏幕和回航。需先安装下文的本地依赖。地标依据与游戏改编见[地图参考](./五星街地图参考.md)。

## 第 56 版 · iOS 出击和青云路

- 用 HTTP 服务打开 `/games/oshi/play.html`。iPhone、iPad 自动用轻量素材并逐个加载模型，横屏时左下摇杆移动，推到底奔跑，拖动画面转向，右侧「•••」打开额外操作。桌面端可用 `/games/oshi/play.html?lite=1` 核对画质和资源，触控面板只在触摸设备上显示。电脑离线单文件保留原素材。
- 移动端在载入画面下先绘制街区再确认出击。模型请求或首次上传失败可重试。若进图时网页被系统刷新，三分钟内在同一标签页重载且会话存储可用时，会尝试更低分辨率。正常进图六秒后清除标记。此设计不恢复已经开始的战局，也不覆盖存档画质。
- 自由逛街打开地图可去「曙光西街牌坊」和「青云菜市」。新增支巷、摊位、墙绘、晒台和随地面起伏的撤离圈。新档可用路线码 `WX-0000006-0000014` 对比就近撤离与加急交货。
- 根目录运行 `node toy/oshi/pack.cjs --web --release --preview` 生成隔离预览。运行 `node toy/oshi/pack.cjs --web-only` 仅更新本地网页目录。桌面包和网页包分别验收。
- 用 `node toy/oshi/ios56.cjs webkit` 测试进图、失败回滚和连续出击。把最后一个参数依次换成 `recovery`、`iphone`、`ipad`、`route`、`crowd` 检查中断后重载、双指操作与上下文恢复、iPad 桌面标识、触控撤离和满员宿舍。加 `--preview` 可测试隔离预览。依赖 tmp/oshi 的 playwright-core、sharp 和设备对应的 Playwright WebKit 或系统 Chrome。这些是模拟测试，需另做真机验收。
- 场景定点检查可运行 `node toy/oshi/scene56.cjs arch alley bowls eastMural upper near inside edge rush quay`。离线旅程回归可令环境变量 `OSHI_BUILD` 为 `v56/play`，依次运行 `node toy/oshi/return50.cjs` 及其 `--express`、`--loss` 参数组合，每轮都覆盖新旧存档。

## 第 53 版 · 脱离险境

- 夜巡魔王击倒的干员起身后会短暂脱离交战。保留首次交战、俘获时长、起身生命值和玩家击倒规则。
- 根目录运行 `node toy/oshi/recovery53.cjs --replay`，核对六个步长下的七种起身条件，再复盘瑞娅离开夜巡魔王的路线。

## 第 52 版 · 继续路线

- 选 F1 的街区路线后，可以按 N 找撤离点或另选地图标记。回到 M 点击「继续路线」会接上最新一站。转视角时箭头逐帧响应，栈桥和票亭的导航保留到按 E 办完。调整地下街出口的冲刺落脚点，减少干员带着战利品在地下街反复追逐楼上守卫的情况。
- 单纯打开图鉴或预览离线收益不会改写主档。两个页面在同一份存档上继续游玩时，发现冲突的页面会提示另存，最多保留三份副本。可以导出、预览、载入或移除副本。浏览器禁止存储或容量不足时需手动导出。
- 在根目录依次运行 `node toy/oshi/guidance52.cjs`、`node toy/oshi/passage52.cjs`、`node toy/oshi/retreat52.cjs`、`node toy/oshi/journal-logic52.cjs`，检查绕路恢复、楼梯、干员撤离和存档。浏览器测试先运行 `node toy/oshi/pack.cjs`，再依次运行 `node toy/oshi/tour-retry51.cjs`、`node toy/oshi/tour-retry51.cjs --legacy`、`node toy/oshi/journal52.cjs`。

## 第 51 版 · 认路与撤离

- M 地图可定位跨层路线的下一段。小地图区分当前层和其他楼层，斜向撤离点与实际范围一致。街区图按边权和原有访问次序寻路，缓存途中的剩余路段。自由逛街仍可直达。
- 出击资源就绪后才扣战备。换武器前提示未收藏风险，靠岸和守圈会显示剩余时间。住宿区补上换位时的座位预留，隐藏楼层只在重新显示时更新整棵家具树。
- 根目录执行 `node toy/oshi/directions51.cjs --walk` 走过楼层连接，`node toy/oshi/deploy51.cjs` 核对准备与结算，`node toy/oshi/residents51.cjs` 核对抢座、双打和抛接。脚本共用模拟包，逐个运行。
- 先运行 `node toy/oshi/pack.cjs`，再依次运行 `node toy/oshi/markers-test51.cjs`、`node toy/oshi/wayfinding51.cjs`、`node toy/oshi/deploy-test51.cjs --legacy`、`node toy/oshi/return50.cjs`，用隔离浏览器检查地图命中、换层、失败重试和回家入账。

## 第 50 版 · 柳湖到柳江

- 在「自由逛街」按 M，新增「柳湖」「赶早」「老街」「夜游」「连桥」五条路线。实战、自由逛街和约会共用场景。出击保留五一路的知识锁，公园从解放北路进入，南门仅供远眺。实景来源和具体改编见[地图参考](./五星街地图参考.md#第-50-版的街区与园林)。
- 柳湖与罗池水面、桥身、石坡和石阶使用同一份几何数据构建碰撞、地形和寻路。街面上方有工贸至天台金库、风情港卖场至内街两条捷径。新增 8 处随机公园物资、7 处街区物资和柳湖东岸撤离点。
- M → 尝鲜选十个小吃点。风情港夜市蓄力套圈，滨江亲水步道看四段水上喷泉。自由逛街时，旧印刷机可做三色版画、下载 PNG、放进宅家相簿。沿街餐饮和商场橱窗使用内置 ImageGen 生成的两张图集。原图保留在 textures 下，发布包用 WebP。
- 在根目录运行 `node toy/oshi/garden50.cjs` 检查水陆、过桥、撤离、天街、滑索及物资。以 `node toy/oshi/pack.cjs` 生成 dev.html 后可运行 `bites-map50.cjs`、`press50.cjs`、`tasting50.cjs` 实测操作和存档。`survey50.cjs plaza ground mezz sky` 检查商场。打包后运行 `node toy/oshi/guide-walk.cjs --portable`，在断网 Chrome 跑完 12 条跟走路线。
- 运行 `node toy/oshi/return50.cjs --portable`，用两个独立的 Chrome 环境分别验证新档和旧档。通过主菜单装备蛋挞，正式出击后跟随地图箭头到青云路尝鲜，拾取稀有矿芯，呼叫撤离，回家查库存，再出击。重载后按码复走，核对出生地、补给、物资、目标和出口。

## 第 49 版 · 客厅之夜

- 二楼的「四人沙发」和「家庭影院」共用一台电视。坐下按 E 选座、邀请、选节目，按 C 切镜头。`living-room.ts` 共用播放时钟，`sofa-cast.ts` 提供个人偏好与台词，`sofa-pose.ts` 根据空位、邻座和片中事件生成姿势。亲吻邀请由 Q 回应。游戏内的双人相约沿用 M 节目、E 换台。
- `screen-programs.ts` 管理四档城市节目、四部原创动画、两款同屏游戏和用户临时选取的影片。`screen-games.ts` 接收双人键盘和最多四个标准手柄的输入，空位由电脑控制。本地电影依浏览器解码，离开宿舍释放 URL，不分析内容。内置短片和比赛有定时反应。本地影片用 1 至 4 标记笑点、感动、惊吓、心动，0 撤销。标记附在本次播放的对象上，可随播放时间回放。
- `home-seats.ts` 管理选座、暂离岗位、拼场、长按 T 让座和电脑椅换位。`household.ts` 安排室友自行相约。`home-lob.ts` 共用抛物线预览、实际飞行和设施预订，落点最远 18 米。`rec-hall.ts` 与 `sports-pose.ts` 驱动双打交替接球。
- 「岗位」里可以安排厨师和清洁。`chores.ts` 驱动工具架、移动清扫和住客分区值班。`dinner-chef.ts` 分批送餐，`dinner-stories.ts` 管理餐桌对白和魔鬼辣聚餐。双卫建成后点螺蛳粉、麦辣鸡翅或蛋炒饭就能选加辣。
- 从仓库根目录运行 `node toy/oshi/pack.cjs` 后，用 `node toy/oshi/名称.cjs` 验证。`living49` 检查节目、邀请、双打和让位，`gather49` 覆盖室友自发组局和中途离席，`recreation49` 验证抛送和双人相约，`screen49 --logic --room --team --video --menus --crowd` 检查游戏、手柄、播放和界面。`chores49` 检查清洁，`dinner49` 可选参数 `basic`、`chef`、`story`、`spice`、`dismiss`、`interrupt`、`mascot`。`lounge-walk49 --packed` 用正式离线包从主菜单走到四人同玩。

## 第 48 版 · 在家开饭，出门探店

- 主菜单「出击补给」或家中 B → 战备，选择急救包或八种食物。`provisions.ts` 管理口味、使用时间、恢复量和连携效果。`meal-model.ts` 缓存食物模型，`meal-pose.ts` 按当前角色的嘴部位置驱动双手与餐具，`supper.ts` 分配住客的餐点和座位。`ration` 记随身物品，`supper` 记家中点餐，旧存档沿用急救包。
- 在原有厨房旁按 F → E 就能点餐。扩建后可以四人拼桌、用微波炉加热。邀请按钮显示住客这次会点什么。自由活动的住客也会自行使用厨房。
- F1 → 2 是正式的五店路线。自由逛街 → M → 跟走探店可无战斗认路。M → 探店可分层查看店铺、选点导航。详见[五店定位及改编](./五星街地图参考.md#第-48-版的五家特色店)与[美术说明](./美术说明-48.md)。
- `meals48.cjs` 检查物品、口味和取消时机。`meal-walk48.cjs --packed` 从未扩建的房间进门，实走到灶台点单、买扩建、重进后上楼依次使用餐桌、微波炉和冰箱。`kitchen48.cjs` 用测试场景检查入座邀请、冷热食与出击，`--packed` 检查离线包。`servings48.cjs` 拉近检查三种头套。`shops48.cjs` 模拟行走、补给、跨层判定和撤离。`shops.cjs` 检查实机互动及 M 地图，`guide-walk.cjs --walk=6` 只按画面上的箭头跟完整条探店线。

## 第 47 版 · 主角换装与街区武器

主菜单的「主角换装」和出租屋的「战备」共用一个试衣间。饼干人、獭獭栞人、脆鲨人可以搭配四款常驻外套和一款收藏外套。角色武器可预览和试招，成功带回后可以在以后的行动里直接装备基础款。免费陪练中数字键 7、8、9 对应双美工刀、贝壳伞、脆鲨锚。

- `cosmetics.ts` 沿用主角的骨骼和动作，用原始模型的颈部接缝分离头部，再给胸部、背部和背包绑定配饰。染色仅影响外套。`fitting.ts` 复用游戏渲染器，预览数据只在保存搭配时写入。
- 「霓虹」外套以三件角色武器的收藏情况解锁。可随时试穿，只有解锁后才能保存。街区档案原来的「十八般武艺」仍是带回任意六把武器，旧进度不变。
- `signature-gear.ts` 和 `signature-fx.ts` 为三种新武器建立握点、可动伞面和战技轨迹。五套岁己用双美工刀，栞栞用贝壳伞，海子姐用脆鲨锚。主角的形象与武器独立选择。
- `finds.ts` 在地图布置完成后，按路线码的独立随机序列分配武器和效果。每九箱覆盖全武器，每四箱有一件双效，末组不足四件也有一件双效。切换主副手、换回旧武器时随物品转移命中计数和回复间隔。加成统计只计算实际收益，溢出的伤害、体力和充能不会计入。单局物品和统计不写入存档。
- 点名追猎的单人展示可以收起、展开专属武器。M 打开街区地图，切到「物资详图」可以点选蓝色单效箱或金色双效箱导航。地面箱子不显示在简图里。
- 在「今日追猎」输入游玩指南中的路线码，即可在出生点拾取武器。旧路线的出生点及地图布局延续原有规则，武器和效果按本版重新生成。

从仓库根目录运行下列测试。换装、拾取、地图三项不加 `--packed` 会载入带有测试控制的当前源码，需预先生成 dev.html。加上 `--packed` 可对正式离线包进行黑盒操作。

```sh
node toy/oshi/signatures47.cjs
node toy/oshi/outfits47.cjs --packed
node toy/oshi/loot47.cjs --packed
node toy/oshi/field47.cjs --packed
node toy/oshi/extract47.cjs
node toy/oshi/gear-export47.cjs
```

`extract47.cjs` 在离线包内依次走到撤离点，把三把新武器放在备用栏成功撤离，重载后再检查收藏与外套解锁。`gear-export47.cjs` 生成五个独立道具 GLB 到 `output/oshi/gear47`，逐个读回检查顶点、尺寸和伞面动画。

## 第 46 版 · 五星街应援怪

「街区档案 → 应援怪」可以直接演练或旋转查看实战模型。点卡片左上角的应援对象可查看对应干员，按 Esc 回到应援怪页。模型页左右键切换，1、2、3 切换待机、移动和招式。双击复位，Esc 返回图鉴。

- `fans.ts` 使用独立随机序列从原巡逻点分配怪物，保留开局近处的缓冲区、原有地标异兽和首领。普通怪与干员属于不同阵营，应援怪不会入住或占用干员编号。绒绒民带着 32 矿，击倒它可额外获得这笔矿。
- `fan-sculptures.ts` 和 `fan-mesh.ts` 每种造型共用一个顶点着色的蒙皮网格。每只怪单独驱动骨骼，图鉴、展台、演练和实际出击共用 `fan-pose.ts`。怪物本身不加载外部贴图或 GLB。图鉴复用干员头像，打开干员详情时再加载本人模型。
- 粉丝称呼参考 [七海 · 脆鲨](https://seesaawiki.jp/nijisanji_china/d/Nanami)、[灰泽满 · 绿冻](https://wikiwiki.jp/nijisanji/%E7%81%B0%E6%B3%BD%E6%BB%A1)、[弥月 · 小博兔](https://www.bilibili.com/opus/878909445922357255)、[瑞娅 · 瑞世糖](https://www.bilibili.com/opus/1094626536321974275)、[犬绒 · 绒绒民](https://www.bilibili.com/opus/1095727418011811849)、[米汀（米米） · 旁汀生](https://www.bilibili.com/opus/879371635926237186)。本作据称呼重新设计造型与动作，未使用这些页面的模型或图片。

从仓库根目录运行。第一项检查路线复现和战斗，第二项使用本地 dev.html 运行 Chrome 演练，第三项导出独立 GLB 到 output/oshi/fans46 并逐个读回检查骨骼和动画。

    node toy/oshi/fans46.cjs
    node toy/oshi/fan-book46.cjs --packed
    node toy/oshi/fan-export46.cjs
    node toy/oshi/finale.cjs

## 第 45 版 · 龙城地下街和文惠桥南岸

- 入口与梯段统一由 underground-plan.ts 定义。地面开孔、地板、碰撞、相机、导视和地图共用同一份轮廓。商业区与后勤区使用不同的吊顶和路面，位置依据见[五星街地图参考](./五星街地图参考.md)。
- [文惠桥南岸摄影](./文惠桥远景参考.md)按实测岸线关系分层投影。素材来自涔水影人，CC BY 3.0，保留主菜单「地图与摄影」和 package.ps1 的相关署名。宿舍窗景由 home-panorama.ts 统一投影。
- 旧路线码保留原六个随机点的抽取顺序。每局还提供五个新区撤离点，桥下步道未抽中时也会开放。靠江三处的撤离圈随路面转向，判定使用相同的椭圆。
- 过场在首次加载或缺少场景资源时显示。模型编译与绘制准备并行，场景可交互后就能操作。回到已缓存场景不会强制停留。

从仓库根目录运行以下回归。浏览器测试默认用当前 dev.html，带 --portable 的两项在 package.ps1 之后运行。

    node toy/oshi/subway45.cjs
    node toy/oshi/evac45.cjs
    node toy/oshi/evac-trail45.cjs
    node toy/oshi/street45.cjs
    node toy/oshi/crossing40.cjs
    node toy/oshi/atlas.cjs
    node toy/oshi/jiang45.cjs
    node toy/oshi/windows45.cjs
    node toy/oshi/passage45.cjs
    node toy/oshi/visit45.cjs --portable
    node toy/oshi/guide-walk.cjs --portable

## 网页与离线打包

从仓库根目录执行 `node toy/oshi/pack.cjs --web --release`。网页入口是 `public/games/oshi/play.html`，和同级 assets 目录一起发布。入口每次重新验证，脚本、GLB、贴图和语音包使用内容哈希与一年缓存。电话亭按两位角色一组打包，首次拨号的求助语音单独加载。按字节切出原始 MP3，保留原音质。可用 `node toy/oshi/phone-pack.cjs` 检查网页端的每段语音。只用静态文件服务时也应照 next.config.mjs 设置响应头。离线单文件另存到 `output/oshi/play.html`，不覆盖网站入口。未提供本地 Tripo 原件时，构建器校验并复用上次网页发布的对应模型。

生产服务启动后运行 `node toy/oshi/web-test.cjs http://127.0.0.1:3000`，检查首屏、二次访问缓存、出击、梦境、基地和约会。运行 `node toy/oshi/gate42.cjs` 检查五星美食街和北线入口。

## 岁己小队

旧 ID sui 保留给小粉帽 R13，另四名干员追加在原名单之后。旧 27 人路线码沿用原阵容池，新码增加一位以容纳 31 人。常规打包直接读取已压缩的 GLB 和头像。需要从本地 Blender 源文件重制时，先在 tmp/oshi 安装 @gltf-transform/core、@gltf-transform/extensions、@gltf-transform/functions 和 meshoptimizer，再依次执行以下命令。源文件目录可替换为同结构的本地检出目录。

    blender -b --factory-startup --disable-autoexec -noaudio --python-exit-code 2 -P toy/oshi/wardrobe-export.py -- ../phantom-blade-zero-sui-r13-release
    node toy/oshi/wardrobe-prepare.cjs
    node toy/oshi/blue-prepare.cjs
    blender -b --factory-startup --disable-autoexec -noaudio --python-exit-code 2 -P toy/oshi/cat-export.py -- F:/fworkspace/workspace3d/tripo3d/sui_cat_hat_character/sui-cat-hat-character-clean.fbx
    node toy/oshi/cat-prepare.cjs
    node toy/oshi/headshots.cjs --outfits

打包后用 node toy/oshi/wardrobe.cjs 检查五人预览、同局追猎和入住。猫耳回弹使用游戏自己的弹簧和骨骼，不依赖 UE 运行时。

## 本地构建

从仓库根目录运行。开发机使用 Node 24、Three.js 和 @types/three 0.180.0。根目录需可解析这两个包。辅助依赖独立装在 tmp/oshi。

```powershell
npm install --prefix tmp/oshi --no-audit --no-fund esbuild@0.28.2 sharp@0.35.6 playwright-core@1.66.1
node toy/oshi/pack.cjs
pnpm exec eslint "toy/oshi/*.ts"
pnpm exec tsc --noEmit --skipLibCheck --strict --target ES2020 --lib "esnext,dom,dom.iterable" --module esnext --moduleResolution bundler --resolveJsonModule --esModuleInterop toy/oshi/main.ts
node toy/oshi/regression.cjs
```

构建读取 output/tripo-characters 下的原始模型、本目录 models 和 heads 下的离线模型与头像，以及 toy/extra-seat/maps、本目录 textures、stills 的环境纹理与封面。pack.cjs 在生成游戏前核对主角、夜巡魔王和 31 名干员所需的模型和头像。角色处理见 sui-prepare.cjs、crew-prepare.cjs、legacy-prepare.cjs 与 headshots.cjs。犬绒与米米会优先读取离线修过绑骨的 models/mofu.glb 和 models/nagisa.glb。构建输出为 output/oshi/dev.html，所有模型和纹理内嵌，游玩无需服务器。已有的 play.html 与离线包可以在没有源素材的机器上运行。

### 干员和路线码

- crew.ts 定义新增干员的名称、专长、战斗距离、武器与行为，reinforcements.ts 实现支援。entity.ts 的 roster 保持原先七人的顺序。存档与路线码都引用该顺序，新增角色时请向后追加。
- 首次随机出击沿用教学阵容。从下一局起，lineup.ts 按未带回的干员优先分配初始名单与后续增援。旧版路线码按原来的七人规则复现，扩展版改为按位记录住客。
- models.ts 在网页模式下进主菜单只解码主角，离线版预载主角、小恶魔和最初的七位住客。出击、陪练、图鉴预览、回房各自只加载所需的干员。图鉴头像来自游戏模型，不会触发整套模型预加载。
- 可用 `node toy/oshi/crew.cjs` 复核 31 人点名、冷启动陪练、图鉴、支援、换岗和六组屏幕尺寸。支援实战回放可用 `node toy/oshi/reinforcements.cjs --ui`。

### 地图与实地参考

[五星街地图参考](./五星街地图参考.md) 记录街区位置的来源、改编和标注规则。默认 M 地图用 atlas.ts 绘制地标简图，tactics.ts 处理分层、定位和导航，roam.ts 独立配置逛街的镜头起点。脚下位置与拍摄点各有用途，改地标要同步核对 world.ts 的区域名和三维招牌。

- `node toy/oshi/atlas.cjs` 验证五种屏幕尺寸下的玩家箭头、北侧路名顺序、缩放拖动、不同楼层的目标、江岸台地与地下街。另在 100 个位置上各试五档缩放，检查「你在这里」是否压住地标图标。
- `node toy/oshi/roam.cjs` 逐一检查自由逛街地标、载具、隐藏界面、退出和出击，校验存档及物资不变。纯模拟用 30、60、144 Hz 各走完七条导览。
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


## 江景公寓与携带

出击携带与二楼项目共用 home-tech.ts 定义的解锁顺序与存档校验。运行 node toy/oshi/home-tech.cjs --logic 检查科技树和旧档，打包后运行 node toy/oshi/home-tech.cjs 测试离线购买及进出二楼。capture.cjs、pose.cjs、life.cjs 分别检查携带结算、实机姿势与住客互动。

本地 Tripo 库 MCP-library-20261202-1212 中，36 个 GLB 包含既有角色、旧版和同一造型的无骨/绑定版本。62 为已收录的猫帽岁。二楼收藏柜使用 63、64 两顶帽子和 21、40、42、44、60 五个旧版造型（十六萤、礼墨、花礼、瑞娅、栞栞）。共用招募身份，不重复抽取。离线包使用 models/exhibits 下的压缩模型，可用 node toy/oshi/exhibits.cjs <tripo3d根目录> 从备份和两张原始帽子贴图重制。

### 柳江边的家

- [五星街游玩指南](五星街游玩指南.txt) 包含家装、约会与拍照的按键和档案规则。江景分层及远岸素材见 [江景素材](江景素材.md)。
- home-stories.ts 里 chapters 的顺序对应每位住客宅家回忆的位序，扩展时向后追加。home-together.ts 负责预约、走位与活动间的衔接。home-offers.ts 按个人喜好、刚完成的活动、已解锁的设施和当前天色选择提议。广场助战只读原有 dates。
- 布置时的通行检查在 room-access.ts。俯视布置和搭配按区试摆，保存时才写入 layout 和余额。home-traffic.ts 提供住客会车和绕行逻辑，暂停菜单没有布局或岗位更改时保留原路线。
- 回归时先构建开发版，串行运行下列脚本。每行从仓库根目录执行，依赖上面的本地构建环境。

```powershell
node toy/oshi/renovate44.cjs
node toy/oshi/planner44.cjs
node toy/oshi/suites44.cjs
node toy/oshi/interior44.cjs
node toy/oshi/evening44.cjs sui-cat --all --fast
node toy/oshi/continue44.cjs shiori --crowd
node toy/oshi/continue44.cjs otter --small
node toy/oshi/approach44.cjs
node toy/oshi/traffic44.cjs 90 --menu
node toy/oshi/social44.cjs --suite
node toy/oshi/studio44.cjs
node toy/oshi/viewport44.cjs
```

### 住客日常与试住

- 两层共用场景和寻路，走右侧楼梯。R 在房间内切磋，Shift + R 进入街头陪练。满区只使用真实住客，小窝不生成替身。
- 镜前舞蹈使用本地小粉帽 MMD 工程导出的 Milk Tea Twist、Rise、Celeste 和 Little Comet 骨骼帧。游戏直接读取 dances.json，重烘焙才需要 output/sui-mmd 下原始 PMX/VMD 和 Python 的 NumPy、SciPy。import-dance.py 只导出骨骼数据。
- 新增测试 home38.cjs、home-spar.cjs、motion-review.cjs、sports.cjs 和 wash.cjs。请先运行 node toy/oshi/pack.cjs。


- 住客有默认爱好，手动安排过的娱乐活动会写入 pastimes。按 B → 岗位能看位置、偏好和去找她，按 F 牵手、长按 F 抱起，再按 F 就地松开或安置。左键向设施或空地抛送。目标筛选会排除隔墙、占用和过远的位置。轮休占用按互动点编号预订，工作产量按整班平均结算。
- node toy/oshi/resident-stations.cjs 遍历二楼所有可抛送项目。resident-play.cjs 验证住客记忆、约战、重载、31 人自主休息和座位独占。loft-tour.cjs 逐个验证玩家操作、球房、电脑和自由摆床。pair-photo.cjs 检查双人结算与导出合影。
- node toy/oshi/showroom.cjs --test 从 dev.html 生成独立试玩文件 showroom.html 并检查存档隔离。它使用内存中的临时档，刷新复原。正式包只包含常规游戏，不加载试住档。
