# rig work, step 3: measure a RigSit render's log. Faults: an arm part off its length by more than 15 %; an elbow bent the wrong way (up);
# a hand step over 150 px a frame; a holding hand more than 3 px off its grip; a hand above the head's top; the thighs more than 2 px off the seat.
import sys, json, re, math
rows = {}
for line in open(sys.argv[1], encoding="utf8", errors="replace"):
    m = re.search(r"RIGSIT (\{.*?\})(?:\"|\s*$|\x1b)", line)
    if m:
        try: d = json.loads(m.group(1)); rows[d["f"]] = d
        except Exception: pass
F = sorted(rows); out = []
def runs(fs):
    if not fs: return []
    r = [[fs[0], fs[0]]]
    for f in fs[1:]:
        if f == r[-1][1] + 1: r[-1][1] = f
        else: r.append([f, f])
    return r
for i, nm in ((0, "near"), (1, "far")):
    bad, back, step, off, high = [], [], [], [], []
    for f in F:
        r = rows[f]; S, e, h, L = r["S"], r["elbows"][i], r["hands"][i], r["seg"]
        up, fo = math.dist(S, e), math.dist(e, h)
        if abs(up / L - 1) > 0.15 or abs(fo / L - 1) > 0.15: bad.append(f)
        c = (h[0] - S[0]) * (e[1] - S[1]) - (h[1] - S[1]) * (e[0] - S[0])
        if c < -0.02 * L * L: back.append(f)
        if f - 1 in rows and math.dist(h, rows[f - 1]["hands"][i]) > 150: step.append(f)
        g = r["holdN"] if i == 0 else r["holdF"]
        if g and math.dist(h, g) > 3.0: off.append(f)
        if h[1] < r["crown"]: high.append(f)
    for fs, what in ((bad, "arm part off its length by more than 15 %"), (back, "elbow bent the wrong way (up)"), (step, "hand step over 150 px"), (off, "hand off its grip while it holds"), (high, "hand above the head")):
        for a, b in runs(fs): out.append(f"{nm} arm, frames {a}-{b}: {what}")
seat = [f for f in F if abs(rows[f]["thigh"] - rows[f]["seat"]) > 2.0]
for a, b in runs(seat): out.append(f"SEAT, frames {a}-{b}: the thighs {rows[a]['seat'] - rows[a]['thigh']:+.1f} px off the seat's top (+ = above it)")
print(f"{len(F)} frames logged; " + ("CLEAN" if not out else f"{len(out)} fault(s)"))
for o in out: print("  " + o)
