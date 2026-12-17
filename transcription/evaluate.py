"""Score Whisper output against existing human transcripts (word error rate).

usage: python evaluate.py <results_dir> <jobs.json>
Writes <results_dir>/evaluation.md. Lower WER is better; 0.10 = 10% of words differ.
Human transcripts are lightly edited (speaker labels, cleaned-up speech), so even a
perfect recognizer won't score 0; the comparison between models is what matters.
"""
import json, re, subprocess, sys, urllib.request
from pathlib import Path
import jiwer

results, jobs_file = Path(sys.argv[1]), sys.argv[2]
cfg = json.loads(Path(jobs_file).read_text())

def normalise(text):
    text = text.lower()
    text = re.sub(r"^\s*[a-z .'-]{2,40}:\s*", " ", text, flags=re.M)  # speaker labels "greg allen:"
    text = re.sub(r"\[[^\]]*\]|\([^)]*\)", " ", text)                    # [music], (laughs)
    text = text.replace("’", "'").replace("—", " ").replace("-", " ")
    text = re.sub(r"[^a-z0-9' ]+", " ", text)
    return re.sub(r"\s+", " ", text).strip()

rows = ["| Recording | Model | Audio (min) | Processing (min) | Word error rate |", "|---|---|---|---|---|"]
for job in cfg["jobs"]:
    if not job.get("reference"):
        continue
    pdf = results / f"{job['name']}-reference.pdf"
    urllib.request.urlretrieve(job["reference"], pdf)
    ref_txt = subprocess.run(["pdftotext", "-layout", str(pdf), "-"], capture_output=True, text=True).stdout
    (results / f"{job['name']}-reference.txt").write_text(ref_txt, encoding="utf-8")
    ref = normalise(ref_txt)
    for model in cfg["models"]:
        f = results / f"{job['name']}.{model}.json"
        if not f.exists():
            rows.append(f"| {job['name']} | {model} | | | missing |"); continue
        d = json.loads(f.read_text())
        hyp = normalise(" ".join(s["text"] for s in d["segments"]))
        wer = jiwer.wer(ref, hyp)
        rows.append(f"| {job['name']} | {model} | {d['audio_seconds']/60:.1f} | {d['processing_seconds']/60:.1f} | {wer:.1%} |")
(results / "evaluation.md").write_text("# Whisper accuracy vs human transcripts\n\n" + "\n".join(rows) + "\n", encoding="utf-8")
print("\n".join(rows))
