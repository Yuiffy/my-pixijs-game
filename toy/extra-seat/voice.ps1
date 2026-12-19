$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$voice = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice.SelectVoice('Microsoft Huihui Desktop')
$voice.Rate = -1
$folder = Join-Path $PWD 'toy/extra-seat/voice'
New-Item -ItemType Directory -Force $folder | Out-Null
$lines = [regex]::Matches(((Get-Content toy/extra-seat/game.ts -Encoding UTF8 -Raw) + (Get-Content toy/extra-seat/story.ts -Encoding UTF8 -Raw) + (Get-Content toy/extra-seat/city.ts -Encoding UTF8 -Raw)),'"妈(?: · (?:厨房里|从棉花里传出来))?\|([^"]+)"')
foreach ($line in $lines) {
    $words = $line.Groups[1].Value
    $path = Join-Path $folder 'dry.wav'
    $voice.SetOutputToWaveFile($path)
    $voice.Speak($words)
    $voice.SetOutputToNull()
    $output = Join-Path $folder ($words.Substring(0,5) + '.mp3')
    ffmpeg -loglevel error -y -i $path -af 'highpass=f=130,lowpass=f=3600,aecho=0.85:0.76:78|192:0.24|0.12' -b:a 64k $output
    if ($LASTEXITCODE) { throw 'ffmpeg failed' }
}
$voice.Dispose()
Remove-Item -LiteralPath $path

