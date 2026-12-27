# 婚宴、棉川和清晨的配音

游戏直接播放随包的 MP3。试玩、部署、打包都不用装语音模型。以下流程用于继续录音。原有 171 条成品和台本仍在，下面保留了后加的 90 条配音的制作方法，涵盖婚宴、三次回家和清晨的回电。这套方法直接使用本地模型，全程离线。

## 文件

- `dialogue.json` 记录角色声线、表演要求和字幕原文。周宁用 Ryan，父亲用 Uncle_Fu，表妹用 Vivian，表弟用 Dylan。为同一角色加台词时，挑一条情绪相近的录音做参照。
- `zhou-mother-ref.wav` 是早先给周宁妈妈设计的合成参考音 m7a。参考文本、当时的声线设计描述和文件校验值在 `year-voices.json` 的 `reference` 下。使用 0.6B Base 的提示音和原文组合。其他角色由 1.7B CustomVoice 的预设声线和表演要求生成。
- `year-voices.json` 还保存两套模型的文件校验值、采样设置、分组顺序、随机种子和每句的处理参数。`keep` 只保留指定录音，`overrides` 复原某一批的输入，例如重录前字句或额外的标点停顿。原始 WAV 的 SHA-256 用于比较本次录音与归档成品。CUDA、驱动、库版本或批顺序变化都可能产生差异。
- `year_voices.py` 做模型校验、录制、剪停顿、电话滤波、响度归一和时间回写。原始录音与备选放到工作目录，只有明确带上 `encode --install` 才会改游戏里的 MP3、`lines.ts` 和口型数据。
- `year-mouths.json` 用每秒 25 个采样点记录饭桌上父母、表妹和表弟说话的音量起伏。下颌随成品录音开合，停顿时闭口。游戏静音、暂停、跳过和重播都跟随同一条字幕时间轴。

## 录制环境

从本目录执行。设置 `$custom` 和 `$base` 分别指向已有的 `Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice` 和 `Qwen/Qwen3-TTS-12Hz-0.6B-Base` 模型目录，各自包含 `speech_tokenizer`。权重不入库。环境为 Windows、Python 3.12.4、CUDA 12.8、torch 和 torchaudio 2.11.0+cu128、qwen-tts 0.1.1、transformers 4.57.3、accelerate 1.12.0、huggingface-hub 0.36.2、safetensors 0.7.0、numpy 2.3.5、soundfile 0.13.1，FFmpeg 版本 g5dfc0cc841。录制使用 NVIDIA GPU、bfloat16 与 SDPA。检查只需 numpy 和 soundfile，编码还需要能在 PATH 里找到 ffmpeg。

先指定一个工作目录。用 `audition` 给新句子试配，沿用相同角色的近场或电话效果。每次试配单独放一个目录。

```powershell
$work = Join-Path $env:TEMP "echo-year-voices"
python year_voices.py check
python year_voices.py audition --work "$work/mother" --base $base --like yrMom02 --text "菜还在锅里，回来趁热吃。"
python year_voices.py audition --work "$work/call" --custom $custom --like yrSeventhB --text "你下班了吗？"
```

试听稿为对应工作目录里的 `yrAudition.wav` 和 `yrAudition.mp3`。选择 `--seed` 可以换一种读法。默认保护已有的 WAV，确认要重录同一目录才加 `--replace`。试听不会自动写入游戏。

## 重录现有台词

```powershell
python year_voices.py render --work "$work/replay" --custom $custom --base $base --only yrMom02 yrSeventhB
python year_voices.py encode --work "$work/replay" --only yrMom02 yrSeventhB
```

去掉两条命令中的 `--only yrMom02 yrSeventhB` 可重做整组。模型按原随机批次生成，只保存要求的句子。编码结果见 `mp3` 子目录，24 kHz 单声道、72 kbps，手机采用限频处理。核对首尾、断句、称呼、数字和否定词，确认后再执行以下命令。

```powershell
python year_voices.py encode --work "$work/replay" --only yrMom02 yrSeventhB --install
python year_voices.py check
```

增加正式台词时给它独立的 `yr` 标识，把表演和字幕写进 `dialogue.json`，在 `year-voices.json` 加相应的批次和 cue，再按上面的流程录制和核对。保持老批次的 ID 顺序。重录时把新批次独立出来，并用旧批次的 `keep` 和 `overrides` 保留其他成员的采样条件。结局对白必须通过 `pressureBook.ts` 中的 `say` 读取实长，电话额外预留 0.17 秒接通时间。完成后重新打包 `play.html`。
