# rig work, step 4 part 3: measure a RigPillory render from its log AND from the rendered frames.
#   log: each hand within 4 px of its hole; the neck within 6 px of the neck hole's centre line; each arm's length within 15 % of its rest.
#   pixels (against the board-only and background-only renders): nothing of the man drawn on the wood outside the holes and the head;
#   the head visible over the board (it must differ from bare wood there); the figure's drawn top and bottom where the log says the head and feet are.
# usage: python pilcheck.py render.log render.mp4 board.png bg.png
import sys, json, re, math, subprocess
import numpy as np
from PIL import Image
log, mp4, boardp, bgp = sys.argv[1:5]
rows = {}
for line in open(log, encoding="utf8", errors="replace"):
    m = re.search(r"RIGPIL (\{.*?\})(?:\"|\s*$|\x1b)", line)
    if m:
        try: d = json.loads(m.group(1)); rows[d["f"]] = d
        except Exception: pass
F = sorted(rows); out = []
raw = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", mp4, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 1920, 1080, 3).astype(np.int16)
board = np.asarray(Image.open(boardp).convert("RGB")).astype(np.int16); bg = np.asarray(Image.open(bgp).convert("RGB")).astype(np.int16)
yy, xx = np.mgrid[0:1920, 0:1080]
def runs(fs):
    r = []
    for f in fs:
        if r and f == r[-1][1] + 1: r[-1][1] = f
        else: r.append([f, f])
    return r
bad = {k: [] for k in ("hand", "neck", "arm", "wood", "headhid", "handhid", "top", "bottom")}
for f in F:
    r = rows[f]; img = fr[f]
    if any(math.dist(h, q) > 4.0 for h, q in zip(r["hands"], r["holes"])): bad["hand"].append(f)
    if abs(r["chin"][0] - r["neckHole"][0]) > 6.0: bad["neck"].append(f)
    if any(abs(a - 1) > 0.15 for a in r["armLen"]): bad["arm"].append(f)
    x0, y0, x1, y1 = r["board"]; inb = (xx >= x0 + 6) & (xx <= x1 - 6) & (yy >= y0 + 6) & (yy <= y1 - 6)
    holes = np.zeros_like(inb)
    FRp = r.get("fistR", 30.0)
    for h in r["holes"]: holes |= ((xx - h[0]) / (FRp * 1.45)) ** 2 + ((yy - h[1]) / (FRp * 1.3)) ** 2 <= 1.0
    hx, hy = r["head"]; a, b = r["headAB"]; head = ((xx - hx) / (a * 1.12)) ** 2 + ((yy - hy) / (b * 1.12)) ** 2 <= 1.0
    diffb = np.abs(img - board).max(axis=2) > 45
    if (diffb & inb & ~holes & ~head).sum() > 60: bad["wood"].append(f)
    for h in r["holes"]:
        core = ((xx - h[0]) / (FRp * 0.45)) ** 2 + ((yy - h[1]) / (FRp * 0.45)) ** 2 <= 1.0
        fine = np.abs(img - board).max(axis=2) > 20      # (skin against the cuff differs by 30-45 in a channel: a finer threshold here, well above the encoding noise)
        if (fine & core).sum() < 0.4 * core.sum(): bad["handhid"].append(f); break
    inner = ((xx - hx) / (a * 0.97)) ** 2 + ((yy - hy) / (b * 0.97)) ** 2 <= 1.0
    zone = inner & inb
    if zone.sum() > 80 and (diffb & zone).sum() < 0.5 * zone.sum(): bad["headhid"].append(f)
    fig = np.abs(img - bg).max(axis=2) > 45; fig &= ~(np.abs(board - bg).max(axis=2) > 45)
    ys = np.nonzero(fig.any(axis=1))[0]
    if len(ys):
        if abs(ys[0] - (hy - b)) > 14: bad["top"].append(f)
        if abs(ys[-1] - r["feet"][1]) > 16: bad["bottom"].append(f)
    else: bad["top"].append(f)
names = {"hand": "a hand off its hole (log)", "neck": "the neck off its hole (log)", "arm": "an arm part off its length by more than 15 % (log)", "wood": "something of the man drawn on the wood outside the holes and the head (pixels)",
         "headhid": "the head hidden behind the board (pixels)", "handhid": "a hand not showing in its hole: the wrist not through (pixels)", "top": "the figure's drawn top not where the log puts the head (pixels)", "bottom": "the figure's drawn bottom not at the logged feet (pixels)"}
for k, fs in bad.items():
    for a, b in runs(fs): out.append(f"frames {a}-{b}: {names[k]}")
print(f"{len(F)} frames logged, {len(fr)} frames read; " + ("CLEAN" if not out else f"{len(out)} fault(s)"))
for o in out: print("  " + o)
