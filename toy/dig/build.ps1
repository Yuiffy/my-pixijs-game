$ErrorActionPreference='Stop'
Push-Location "$PSScriptRoot/../.."
try {
  $base='output/bili-dig'
  $dist="$base/toy/dig"
  New-Item -ItemType Directory -Force $dist | Out-Null
  $files=@('index.html','style.css') | ForEach-Object { Copy-Item "toy/dig/$_" $dist -PassThru }
  $files+=Get-ChildItem public/games/brick-excavation/*-excavation.png | Copy-Item -Destination $dist -PassThru
  # Compile both modules to a classic script for offline play.
  node -e "const ts=require('typescript'),fs=require('node:fs');
  function compile(path) {
    return ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{
      module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,removeComments:true
    }}).outputText;
  }
  const engine=compile('src/components/brickExcavation/engine.ts').replaceAll('/games/brick-excavation/','./');
  const game=compile('toy/dig/game.ts');
  fs.writeFileSync('output/bili-dig/toy/dig/dig.js',
    '(()=>{const core={};((exports)=>{'+engine+'})(core);((exports,require)=>{'+game+'})({},()=>core)})();');"
  if ($LASTEXITCODE) { throw "Compile failed" }
  $files+=Get-Item "$dist/dig.js"
  Compress-Archive -LiteralPath $files.FullName -DestinationPath "$base/dig.zip" -Force
  # A separate offline preview keeps canvas exports origin-clean under file://.
  $html=Get-Content "$dist/index.html" -Raw -Encoding utf8
  $css=Get-Content "$dist/style.css" -Raw -Encoding utf8
  $js=Get-Content "$dist/dig.js" -Raw -Encoding utf8
  $html=$html.Replace('<link rel="stylesheet" href="./style.css" />',"<style>$css</style>")
  $html=$html -replace '<script async id="sdk"[^>]*></script>','<script id="sdk"></script>'
  $html=$html.Replace('<script defer src="./dig.js"></script>','')
  $assets=''
  foreach ($file in $files | Where-Object Extension -eq '.png') {
    $id=$file.BaseName.Replace('-excavation','')
    $url='data:image/png;base64,'+[Convert]::ToBase64String([IO.File]::ReadAllBytes($file.FullName))
    $assets+='<script type="text/plain" id="asset-'+$id+'">'+$url+'</script>'
    $html=$html.Replace('./'+$file.Name,$url)
  }
  $html.Replace('</body>',"$assets<script>$js</script></body>") | Set-Content "$base/play.html" -Encoding utf8
  Get-Item "$base/dig.zip"
} finally { Pop-Location }
