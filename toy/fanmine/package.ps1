$ErrorActionPreference='Stop'
Push-Location $PSScriptRoot
try {
  $dest='../../output/fanmine'
  $root="$dest/toy/box"
  New-Item -Force -ItemType Directory $root | Out-Null
  node -e "const ts=require('typescript'),io=require('node:fs');
    const js=ts.transpileModule(io.readFileSync('booth.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS,removeComments:true}}).outputText;
    io.writeFileSync('../../output/fanmine/toy/box/booth.js','((exports)=>{'+js+'})({})');"
  if ($LASTEXITCODE) {throw 'TypeScript compile failed'}
  $parts=Copy-Item index.html,booth.css,pieces.png,tokens.png,wardrobe.png,hats.png,friends.png $root -PassThru
  $parts+=Get-Item "$root/booth.js"
  Compress-Archive -LiteralPath $parts.FullName -DestinationPath "$dest/box.zip" -Force
  $page=Get-Content index.html -Raw -Encoding utf8
  $styles=Get-Content booth.css -Raw -Encoding utf8
  $art=''
  $index=0
  foreach ($file in 'pieces.png','tokens.png','wardrobe.png','hats.png','friends.png') {
    $data='data:image/png;base64,'+[Convert]::ToBase64String([IO.File]::ReadAllBytes((Resolve-Path $file)))
    $styles=$styles.Replace("./$file",$data)
    $art+='<script type="text/plain" id="art'+$index+'">'+$data+'</script>'
    $index++
  }
  $script=Get-Content "$root/booth.js" -Raw -Encoding utf8
  $page=$page -replace '<script[^>]*></script>', ''
  $page=$page.Replace('<link rel="stylesheet" href="./booth.css" />',"<style>$styles</style>")
  $page=$page.Replace('</body>',('<script id="bridge"></script>'+$art+'<script>'+$script+'</script></body>'))
  $page | Set-Content "$dest/play.html" -Encoding utf8
  Get-Item "$dest/box.zip"
} finally { Pop-Location }





Copy-Item (Join-Path $PSScriptRoot 'launch-cover.png') (Join-Path $PSScriptRoot '../../output/fanmine/cover.png')
Copy-Item (Join-Path $PSScriptRoot 'launch-icon.png') (Join-Path $PSScriptRoot '../../output/fanmine/icon.png')
