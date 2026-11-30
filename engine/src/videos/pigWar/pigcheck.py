# The Pig War's pig sheet measurer: python pigcheck.py <render.log> <render.mp4> <bg.png>
# From the log (PIGLOG): every hoof's sole within 2 px of the ground; the held potato touching both jaws (its centre within 1.1 radii
# of the upper lip's tip and of the chin's tip). From the rendered frames (diff against the bg layer): the pig's drawn bottom on the
# ground under each hoof and nothing of it below the ground; its drawn top where the log puts it; the potato's drawn pixels where the
# log puts the potato (so a transform that is never applied, or a potato drawn somewhere else, fails).
import json, re, subprocess, sys
import numpy as np
from PIL import Image

log, mp4, bgp = sys.argv[1:4]
R = {}
for line in open(log, encoding="utf8", errors="replace"):
    m = re.search(r"PIGLOG (\{.*\})", line)
    if m: d = json.loads(m.group(1)); R[d["f"]] = d
bg = np.asarray(Image.open(bgp).convert("RGB")).astype(np.int16)
H, W = bg.shape[:2]
raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", mp4, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
POT = np.array([0xc9, 0x99, 0x5a], np.int16)
bad = {k: [] for k in ("hoof", "potato", "pxbottom", "pxbelow", "pxtop", "pxpotato")}
for f, r in sorted(R.items()):
    if f >= len(frames): continue
    img = frames[f].astype(np.int16); mask = np.abs(img - bg).max(axis=2) > 40; gy = r["ground"]
    if any(abs(h[1] - gy) > 2 for h in r["hooves"]): bad["hoof"].append(f)
    p = r["potato"]
    if p is not None:
        R1 = r["potR"] * 1.1
        if np.hypot(p[0] - r["upperTip"][0], p[1] - r["upperTip"][1]) > R1 or np.hypot(p[0] - r["lowerTip"][0], p[1] - r["lowerTip"][1]) > R1: bad["potato"].append(f)
    for h in r["hooves"]:
        x0, x1 = int(h[0] - 25), int(h[0] + 25); col = mask[:, max(0, x0):x1].any(axis=1); ys = np.nonzero(col)[0]
        if len(ys) == 0 or abs(ys.max() - gy) > 5: bad["pxbottom"].append(f); break
    if mask[int(gy) + 6:, :].sum() > 30: bad["pxbelow"].append(f)
    ys = np.nonzero(mask.any(axis=1))[0]
    if len(ys) == 0 or abs(ys.min() - r["top"]) > 12: bad["pxtop"].append(f)
    if p is not None:
        pm = (np.abs(img - POT).max(axis=2) < 34) & mask; yy, xx = np.nonzero(pm)
        if len(xx) < 300 or np.hypot(xx.mean() - p[0], yy.mean() - p[1]) > 14: bad["pxpotato"].append(f)
TXT = {"hoof": "a hoof off the ground (log)", "potato": "the potato not held between the jaws: it floats (log)", "pxbottom": "the drawn hoof bottom not on the ground (pixels)",
       "pxbelow": "something of the pig drawn below the ground (pixels)", "pxtop": "the pig's drawn top not where the log puts it (pixels)", "pxpotato": "the drawn potato not where the log puts it (pixels)"}
def ranges(v):
    out = [];
    for f in v:
        if out and f == out[-1][1] + 1: out[-1][1] = f
        else: out.append([f, f])
    return ", ".join(f"{a}-{b}" if a != b else str(a) for a, b in out)
n = sum(1 for v in bad.values() if v)
print(f"{len(R)} frames logged, {len(frames)} frames read; " + ("CLEAN" if n == 0 else f"{n} fault(s)"))
for k, v in bad.items():
    if v: print(f"  frames {ranges(v)}: {TXT[k]}")
