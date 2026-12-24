# From repository root, after verifying output/oshi/play.html.
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path 'output/oshi').Path
$test = (New-Item -ItemType Directory -Force -Path 'tmp/oshi/portable').FullName
$three = Get-Content -Raw -LiteralPath 'node_modules/three/LICENSE' -Encoding utf8
$mesh = $three.Replace('Copyright © 2010-2025 three.js authors', 'Copyright (C) 2016-2024, by Arseny Kapoulkine (arseny.kapoulkine@gmail.com)')
if ($mesh -eq $three) {throw 'Review bundled MeshoptDecoder copyright before packaging'}
$credits = @"
猛攻我推 · 五星街 ／ 第 41 版
镜前舞蹈取自本地小粉帽 MMD 工程的 Milk Tea Twist、Rise、Celeste、Little Comet 动作轨道。
本地试玩。地标、建筑、通道和距离均按游戏节奏重新设计。
柳州地理参考 © OpenStreetMap contributors · Open Database License
https://www.openstreetmap.org/copyright

电话语音为本地 VoxCPM2 合成，部分角色使用替代声线。
角色模型使用本地 Tripo 作品与项目自制模型。岁己小队收录小粉帽 R13、JK 侧马尾、地雷双马尾、小蓝帽和紫翼猫帽。二楼展柜收录原库的两顶猫耳帽及五款早期造型。小蓝帽源自本项目 After Hours 的蓝白裙模型。门头、街景、住宅和植被使用项目内的 ImageGen 纹理。推荐路线封面来自本作实机。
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

