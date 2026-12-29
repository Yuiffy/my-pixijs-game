# From repository root, after verifying output/oshi/play.html.
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path 'output/oshi').Path
$test = (New-Item -ItemType Directory -Force -Path 'tmp/oshi/portable').FullName
$three = Get-Content -Raw -LiteralPath 'node_modules/three/LICENSE' -Encoding utf8
$mesh = $three.Replace('Copyright © 2010-2025 three.js authors', 'Copyright (C) 2016-2024, by Arseny Kapoulkine (arseny.kapoulkine@gmail.com)')
if ($mesh -eq $three) {throw 'Review bundled MeshoptDecoder copyright before packaging'}
$credits = @"
猛攻我推 · 麻袋套回家 ／ 第 57 版
东门城楼、码头、水上巴士和客舱等为本作重建。观景酒店、登船点与夜游线路按玩法设计。
柳侯公园、青云早市、风情港、东都和工贸、旧印刷厂、套圈摊、水上喷泉和三张街景版画由本作制作。第 50 版的餐饮和商场橱窗图集由内置 ImageGen 生成。街道走向和地标参考柳州市区，建筑内外、店位、桥廊、坡度、活动与历史年代有游戏化调整。
客厅四部动画短片、两款同屏小游戏、放映厅节目卡、清洁用具和客厅互动由本作制作。本地影片由玩家自行选取，未随包附送。
餐食与店面图集由内置 ImageGen 生成。手持食物、微波炉、四人餐桌、招牌与用餐姿势由本作制作。商店楼层和街区经过游戏化改编。
獭獭栞人、脆鲨人的头套和配饰，以及双美工刀、贝壳伞和脆鲨锚均为本作新建的三维模型。双美工刀的配色与分段刀片参考项目自有的岁己插画。
应援怪取意于海子姐的脆鲨、灰泽满的绿冻、弥月的小博兔、瑞娅的瑞世糖、犬绒的绒绒民和米米的旁汀生，造型、骨骼和动作由本作独立制作。
镜前舞蹈取自本地小粉帽 MMD 工程的 Milk Tea Twist、Rise、Celeste、Little Comet 动作轨道。
本地试玩。地标、建筑、通道和距离均按游戏节奏重新设计。
柳州地理参考 © OpenStreetMap contributors · Open Database License
https://www.openstreetmap.org/copyright
高低关系参考本地柳州工程重建的地面网格，原始地形来自 Mapzen Terrain Tiles。游戏坡度、台阶和高程经重新设计。
https://registry.opendata.aws/terrain-tiles/

文惠桥南岸实景摄影 © 涔水影人，来源为 Wikimedia Commons。
《柳州美景-3》 2011 年
https://commons.wikimedia.org/wiki/File:柳州美景-3_-_panoramio.jpg
《蟠龙山风光》 2010 年
https://commons.wikimedia.org/wiki/File:蟠龙山风光_-_panoramio.jpg
《驾鹤山风光》 2010 年
https://commons.wikimedia.org/wiki/File:驾鹤山风光_-_panoramio.jpg
以上三张照片按 Creative Commons 署名 3.0（CC BY 3.0）使用。
https://creativecommons.org/licenses/by/3.0/
游戏对照片取景、转码、分层投影并适配夜色、雨雾和水面倒影。摄影者未参与游戏制作。

电话语音为本地 VoxCPM2 合成，部分角色使用替代声线。
角色模型使用本地 Tripo 作品与项目自制模型。岁己小队收录小粉帽 R13、JK 侧马尾、地雷双马尾、小蓝帽和紫翼猫帽。二楼展柜收录原库的两顶猫耳帽及五款早期造型。小蓝帽源自本项目 After Hours 的蓝白裙模型。门头、街景、住宅和植被使用项目内的 ImageGen 纹理。江景晨光与晚霞使用内置 ImageGen 基于原有远岸素材生成。水面、动态桥面车流、近岸步道和室内家具由本作绘制。推荐路线封面来自本作实机。
基础材质沿用 extra-seat 的 Concrete Floor 02、Rough Plaster 03、Wood Table 001（Poly Haven，CC0）。
街区使用自定义几何、骨骼动作、灯光与 Web Audio 合成音效。第三方代码的许可仅适用于相应组件。

Three.js
$three

MeshoptDecoder (meshoptimizer 0.22)
$mesh
"@
Copy-Item -LiteralPath 'toy/oshi/五星街游玩指南.txt' -Destination "$root/五星街游玩指南.txt"
Set-Content -LiteralPath "$root/制作与许可.txt" -Value $credits -Encoding utf8BOM
$files = @("$root/play.html","$root/五星街游玩指南.txt","$root/制作与许可.txt")
$zip = "$root/猛攻我推-五星街.zip"
Compress-Archive -LiteralPath $files -DestinationPath $zip -CompressionLevel Optimal -Force
Expand-Archive -LiteralPath $zip -DestinationPath $test -Force
foreach ($f in $files) {
  $extracted = Join-Path $test ([IO.Path]::GetFileName($f))
  if ((Get-FileHash -LiteralPath $extracted).Hash -ne (Get-FileHash -LiteralPath $f).Hash) {throw "Mismatch $extracted"}
}
(Get-Item -LiteralPath $zip) | Select-Object Name,Length
(Get-FileHash -LiteralPath $zip) | Select-Object Hash

