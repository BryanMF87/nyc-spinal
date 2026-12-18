"""Transcribe one recording with faster-whisper (open-source Whisper, CPU).

usage: python transcribe.py <name> <url> <model> <outdir>
writes <outdir>/<name>.<model>.{txt,vtt,json}
"""
import json, sys, time, urllib.request
from pathlib import Path
from faster_whisper import WhisperModel

name, url, model_name, outdir = sys.argv[1:5]
out = Path(outdir); out.mkdir(parents=True, exist_ok=True)
src = out / f"{name}{Path(url).suffix}"
urllib.request.urlretrieve(url, src)

t0 = time.time()
model = WhisperModel(model_name, device="cpu", compute_type="int8")
segments, info = model.transcribe(str(src), language="en", vad_filter=True, beam_size=5)
segs = [{"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip()} for s in segments]
elapsed = time.time() - t0

def ts(t, sep="."):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{int(s):02d}{sep}{int((s % 1) * 1000):03d}"

# Not Path.with_suffix: it would treat the ".en" in "small.en" as an extension and drop it.
def path(ext): return out / f"{name}.{model_name}{ext}"
path(".txt").write_text("\n".join(f"[{ts(s['start'])[:8]}] {s['text']}" for s in segs) + "\n", encoding="utf-8")
vtt = ["WEBVTT", ""]
for i, s in enumerate(segs, 1):
    vtt += [str(i), f"{ts(s['start'])} --> {ts(s['end'])}", s["text"], ""]
path(".vtt").write_text("\n".join(vtt), encoding="utf-8")
path(".json").write_text(json.dumps({"name": name, "model": model_name, "audio_seconds": round(info.duration, 1),
    "processing_seconds": round(elapsed, 1), "segments": segs}, indent=1), encoding="utf-8")
src.unlink()
print(f"{name} {model_name}: {info.duration/60:.1f} min of audio in {elapsed/60:.1f} min, {len(segs)} segments")
