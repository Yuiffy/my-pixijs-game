"""Local production of the family visits in 添双筷子. See voices.md."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
import json
import os
import random
import re
import shutil
import subprocess

import numpy as np
import soundfile as sf

SCORE = Path(__file__).resolve().parent
GAME = SCORE.parent
RATE = 24000
# The game ships MP3s. Even a recording session never needs network access.
os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1",
                  HF_HUB_DISABLE_TELEMETRY="1", DO_NOT_TRACK="1")


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def digest(path):
    h = sha256()
    with path.open("rb") as f:
        for part in iter(lambda: f.read(4 << 20), b""):
            h.update(part)
    return h.hexdigest()


def require(condition, description):
    if not condition:
        raise ValueError(description)


def parts(book, lines):
    # Qwen samples all items in a batch with a shared random generator.
    # Replay even a replaced take in its original slot, but don't save it.
    seen = set()
    for batch in book["batches"]:
        ids = batch["ids"]
        keep = batch.get("keep", ids)
        require(set(keep) <= set(ids) and not seen.intersection(keep), str(batch))
        seen.update(keep)
        for key in ids:
            require(re.fullmatch(r"yr[A-Za-z0-9]+", key) and key in lines, key)
            require(key in book["cues"], key)
            require((batch["model"] == "base") == (lines[key]["voice"] == "周宁妈妈"), key)
    require(seen == set(book["cues"]), "Missing recordings")
    reference = book["reference"]
    require(digest(SCORE / reference["file"]) == reference["sha256"], "Wrong mother reference")
    return seen


def generate(args, book, lines, wanted):
    import torch
    from qwen_tts import Qwen3TTSModel

    torch.set_num_threads(4)
    torch.set_float32_matmul_precision("high")
    for family in ("custom", "base"):
        batches = [b for b in book["batches"] if b["model"] == family and
                   wanted.intersection(b.get("keep", b["ids"]))]
        if not batches:
            continue
        folder = getattr(args, family)
        spec = book["models"][family]
        require(folder is not None, f"Provide --{family} pointing to {spec['name']}")
        for path, sha in spec["files"].items():
            require(digest(folder / path) == sha, f"Unexpected weights: {folder / path}")
        model = Qwen3TTSModel.from_pretrained(
            str(folder), local_files_only=True, device_map="cuda:0",
            dtype=torch.bfloat16, attn_implementation="sdpa")
        prompt = None
        if family == "base":
            ref = book["reference"]
            prompt = model.create_voice_clone_prompt(
                ref_audio=str(SCORE / ref["file"]), ref_text=ref["speech"])
        for batch in batches:
            seed, keys = batch["seed"], batch["ids"]
            entries = [dict(lines[k], **batch.get("overrides", {}).get(k, {})) for k in keys]
            words = [v.get("spoken", v["text"]) for v in entries]
            opts = dict(spec["options"], max_new_tokens=batch["max_new_tokens"])
            torch.manual_seed(seed)
            random.seed(seed)
            np.random.seed(seed)
            if family == "base":
                wavs, rate = model.generate_voice_clone(
                    text=words, voice_clone_prompt=prompt * len(keys), **opts)
            else:
                wavs, rate = model.generate_custom_voice(
                    text=words, speaker=[v["voice"] for v in entries],
                    instruct=[v["notes"] for v in entries], **opts)
            require(rate == RATE and len(wavs) == len(keys), f"Invalid audio for {keys}")
            for key, audio in zip(keys, wavs):
                if key not in wanted or key not in batch.get("keep", keys):
                    continue
                require(audio.ndim == 1 and np.isfinite(audio).all() and
                        np.max(np.abs(audio)) > 0.002, f"Invalid take: {key}")
                path = args.work / f"{key}.wav"
                sf.write(path, audio, RATE, subtype="PCM_16")
                same = digest(path) == book["cues"][key].get("wav")
                print(key, f"{len(audio)/rate:.2f}s", "original" if same else "new take", flush=True)
        del prompt, model
        torch.cuda.empty_cache()


def trim(data, pause, threshold):
    """Shorten just the quiet middle of long pauses, leaving breaths intact."""
    width = RATE // 50
    cells = data[:len(data) // width * width].reshape(-1, width)
    rms = np.sqrt(np.mean(cells**2, axis=1))
    quiet = rms < max(0.00038, np.percentile(rms, 95) * threshold)
    edges = np.flatnonzero(np.diff(np.r_[False, quiet, False])).reshape(-1, 2)
    parts_out, last = [], 0
    for a, b in edges:
        start, end = a * width, b * width
        head, tail = a == 0, b == len(cells)
        keep = round(RATE * (0.085 if head else 0.146 if tail else pause))
        if end - start < keep + 0.072 * RATE:
            continue
        left = 0 if head else start + (keep if tail else keep // 2)
        right = len(data) if tail else end - (keep if head else keep // 2)
        n = min(120, left - last, len(data) - right)
        if n:
            data[left-n:left] *= np.linspace(1, 0, n)
            data[right:right+n] *= np.linspace(0, 1, n)
        parts_out.append(data[last:left])
        last = right
    return np.concatenate([*parts_out, data[last:]])


def encode(src, dest, cue):
    data, rate = sf.read(src)
    require(rate == RATE and data.ndim == 1, str(src))
    phone = cue["message"]
    threshold = 0.034 if cue["speaker"] == "周宁" else 0.014
    take = trim(data, cue.get("pause", 0.31 if phone else 0.39), threshold)
    take[:120] *= np.linspace(0, 1, 120)
    take[-120:] *= np.linspace(1, 0, 120)
    filters = []
    if cue.get("speed", 1) != 1:
        filters.append(f"atempo={cue['speed']:.6f}")
    if phone:
        filters += ["highpass=f=125", "lowpass=f=5320", "equalizer=f=250:t=q:w=1.15:g=1",
                    "equalizer=f=2550:t=q:w=1.15:g=0.6"]
    else:
        filters += ["highpass=f=77", "equalizer=f=235:t=q:w=1.15:g=0.6"]
    filters += ["loudnorm=I=-18:TP=-1.65:LRA=10", "aresample=24000",
                "afade=t=in:d=0.009", "apad=pad_dur=0.035"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-nostdin", "-f", "f32le", "-ar", str(RATE),
                    "-ac", "1", "-i", "pipe:0", "-af", ",".join(filters), "-ar", str(RATE),
                    "-ac", "1", "-b:a", "72k", str(dest)], input=take.astype("<f4").tobytes(), check=True)
    return measure(dest)


def measure(path):
    audio, rate = sf.read(path)
    seconds = len(audio) / rate
    require(rate == RATE and audio.ndim == 1 and np.isfinite(audio).all() and
            0.03 < np.max(np.abs(audio)) < 1 and 0.5 < seconds < 14, f"Invalid MP3: {path}")
    return seconds


def jaw_curve(path):
    # Measure the final audio, so the lips pause with the actor even when muted.
    data, rate = sf.read(path)
    width = rate // 25
    frames = np.pad(data, (0, (-len(data)) % width)).reshape(-1, width)
    rms = np.sqrt(np.mean(frames**2, axis=1))
    level = np.clip((rms / max(np.percentile(rms, 96), 0.01) - 0.045) / 0.94, 0, 1)
    curve = np.convolve(level**0.64, [0.16, 0.68, 0.16], mode="same")
    return "".join(format(int(round(x * 15)), "x") for x in curve)


def sync_jaws(book, directory, write):
    path = SCORE / "year-mouths.json"
    at_table = [k for k, v in book["cues"].items() if v["speaker"] in ("爸", "妈", "表妹", "表弟") and not v["message"]]
    # These existing recordings can also play at the table, including
    # the end of Mom's call when Zhou runs through the last doorway.
    curves = {k: jaw_curve(directory / f"{k}.mp3") for k in [*at_table, "forkMom", "savings", "dinner"]}
    if write:
        path.write_text(json.dumps(curves, indent=2) + "\n", encoding="utf8", newline="\n")
    else:
        require(read(path) == curves, "Outdated mouth motion, rerun encode --install")


def code_line(key, cue, entry, seconds):
    text = json.dumps(entry["text"], ensure_ascii=False)
    message = str(cue["message"]).lower()
    return (f'  {key}: {{ speaker: "{cue["speaker"]}", text: {text}, '
            f'seconds: {seconds:.2f}, message: {message} }},')


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["render", "encode", "check", "audition"])
    parser.add_argument("--work", type=Path, help="Raw WAV directory outside the source tree")
    parser.add_argument("--custom", type=Path, help="Local Qwen CustomVoice weights")
    parser.add_argument("--base", type=Path, help="Local Qwen Base weights")
    parser.add_argument("--only", nargs="+", help="One or more line IDs")
    parser.add_argument("--like", help="Borrow an existing performance for a new line")
    parser.add_argument("--text", help="New line to audition without modifying the game")
    parser.add_argument("--seed", type=int, help="Random seed for a new audition")
    parser.add_argument("--install", action="store_true", help="Update dialogue/*.mp3 and lines.ts after encoding")
    parser.add_argument("--replace", action="store_true", help="Allow render to overwrite existing WAVs")
    args = parser.parse_args()
    book = read(SCORE / "year-voices.json")
    lines = read(SCORE / "dialogue.json")
    all_keys = parts(book, lines)
    wanted = set(args.only or all_keys)
    require(wanted <= all_keys, f"Unknown IDs: {wanted - all_keys}")
    require(not args.install or args.action == "encode", "--install requires encode")
    if args.action != "check":
        require(args.work, "Provide --work")
        args.work.mkdir(parents=True, exist_ok=True)
    if args.action == "audition":
        require(not args.only and args.like in all_keys and args.text and args.text.strip(),
                "Use audition --like yrMom02 --text <new line>")
        key = "yrAudition"
        lines[key] = dict(lines[args.like], text=args.text)
        cue = book["cues"][key] = dict(book["cues"][args.like])
        cue.pop("wav", None)
        cue.pop("speed", None)
        mother = lines[key]["voice"] == "周宁妈妈"
        limit = 54 + 4.85 * len(args.text) if mother else 63 + 5.6 * len(args.text)
        seed = args.seed if args.seed is not None else (279512 if mother else 29782)
        book["batches"] = [{"model": "base" if mother else "custom", "ids": [key],
                            "max_new_tokens": round(limit), "seed": seed}]
        wanted = {key}
    if args.action in ("render", "audition"):
        if not args.replace:
            require(not any((args.work / f"{k}.wav").exists() for k in wanted),
                    "Choose a new --work folder or use --replace")
        generate(args, book, lines, wanted)
        if args.action == "audition":
            seconds = encode(args.work / f"{key}.wav", args.work / f"{key}.mp3", cue)
            print(code_line(key, cue, lines[key], seconds))
        return
    directory = GAME / "dialogue"
    index = GAME / "lines.ts"
    code = index.read_text(encoding="utf8")
    if args.action == "encode":
        target = args.work / "mp3"
        target.mkdir(exist_ok=True)
        require(target.resolve() != directory.resolve(), "Use a different work directory")
    for key, cue in book["cues"].items():
        if key not in wanted:
            continue
        name = f"{key}.mp3"
        if args.action == "encode":
            seconds = encode(args.work / f"{key}.wav", target / name, cue)
            print(key, f"{seconds:.2f}", lines[key]["text"], flush=True)
        else:
            seconds = measure(directory / name)
        row = code_line(key, cue, lines[key], seconds)
        pattern = rf"(?m)^  {key}: .*?$"
        if args.action == "check":
            require(re.findall(pattern, code) == [row], f"Stale subtitle/timing for {key}")
        elif args.install:
            if re.search(pattern, code):
                code = re.sub(pattern, lambda _: row, code)
            else:
                require(code.count("} as const;") == 1, "Unknown lines.ts format")
                code = code.replace("} as const;", row + "\n} as const;")
    if args.install:
        for key in wanted:
            name = f"{key}.mp3"
            shutil.copyfile(target / name, directory / name)
        index.write_text(code, encoding="utf8", newline="\n")
    if args.install or args.action == "check":
        sync_jaws(book, directory, args.install)
    print(f"{args.action}: {len(wanted)} lines")


if __name__ == "__main__":
    main()
