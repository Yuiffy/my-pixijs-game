$ErrorActionPreference='Stop'
Push-Location $PSScriptRoot
try {
  node build.cjs
  if ($LASTEXITCODE) {throw 'Compilation failed'}
  $dest=(Resolve-Path '../../output/suirun').Path
  $lan="$dest/online"
  New-Item -Force -ItemType Directory "$lan/ws" | Out-Null
  $ws=Split-Path (node -p "require.resolve('next/dist/compiled/ws')")
  Copy-Item "$ws/index.js","$ws/LICENSE","$ws/package.json" "$lan/ws"
  Copy-Item server.cjs,README.md $lan
  @"
@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js LTS from https://nodejs.org/ and reopen this launcher.
) else (
  node server.cjs --lan
)
pause
"@ | Set-Content "$lan/启动联机.cmd" -Encoding ascii

  $files=@("index.html","game.js")
  $files+=@(node -e "for(const k of Object.keys(require('./atlas.json').pictures))console.log('assets/'+k+'.webp')")
  $extra=@("server.cjs","README.md","启动联机.cmd","ws/index.js","ws/LICENSE","ws/package.json")
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  function Write-GameArchive($source,$target,$list){
    $output="$target.tmp"
    $stream=[IO.File]::Open($output,[IO.FileMode]::Create)
    try {
      $archive=[IO.Compression.ZipArchive]::new($stream,[IO.Compression.ZipArchiveMode]::Create)
      try {
        foreach($entry in $list) {
          $null=[IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,"$source/$entry",$entry,[IO.Compression.CompressionLevel]::Fastest)
        }
      } finally {$archive.Dispose()}
    } finally {$stream.Dispose()}
    $verify=[IO.Compression.ZipFile]::OpenRead($output)
    try {
      if($verify.Entries.Count -ne $list.Count){throw 'Incomplete ZIP'}
      foreach($entry in $list){if(!$verify.GetEntry($entry).Length){throw "Invalid entry $entry"}}
    } finally {$verify.Dispose()}
    Move-Item -Force -LiteralPath $output -Destination $target
  }
  Write-GameArchive "$dest/box" "$dest/box.zip" $files
  Write-GameArchive $lan "$dest/online.zip" ($extra+@($files | ForEach-Object {"box/$_"}))
  Get-Item "$dest/box.zip","$dest/online.zip","$dest/play.html" | Select-Object FullName,Length
} finally {Pop-Location}
