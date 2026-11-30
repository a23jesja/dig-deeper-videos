# rig work, step 1: measure a RigWalk render's log. Faults: a stance foot that slides (> 2 px), a foot below the ground line (> 2 px),
# a hip off its smooth path (a jump: > 3 px from the mean of its neighbours), an arm swinging with its same-side leg.
# usage: python rigcheck.py render.log
import sys, json, re
rows = {}
for line in open(sys.argv[1], encoding="utf8", errors="replace"):
    m = re.search(r"RIGLOG (\{.*?\})(?:\"|\s*$|\x1b)", line)
    if m:
        try: d = json.loads(m.group(1)); rows[d["f"]] = d
        except Exception: pass
F = sorted(rows); out = []
ground = rows[F[0]]["ground"]
for leg in (0, 1):
    run = []
    for f in F + [None]:
        r = rows.get(f) if f is not None else None
        if r and r["stance"][leg]: run.append(f); continue
        if len(run) > 1:
            xs = [rows[q]["ank"][leg][0] for q in run]
            if max(xs) - min(xs) > 2.0: out.append(f"SLIDE {'near' if leg else 'far'} foot: frames {run[0]}-{run[-1]} moves {max(xs) - min(xs):.1f} px while it bears weight")
        run = []
planted = sorted(rows[f]["ank"][leg][1] for f in F for leg in (0, 1) if rows[f]["stance"][leg]); base = planted[len(planted) // 2]      # (the planted ankle's height: the median over every weight-bearing frame)
below = [f for f in F if max(rows[f]["ank"][0][1], rows[f]["ank"][1][1]) > base + 2.0]
if below: out.append(f"BELOW GROUND: frames {below[0]}-{below[-1]} ({len(below)} frames), a foot up to {max(max(rows[f]['ank'][0][1], rows[f]['ank'][1][1]) for f in below) - base:.1f} px below its planted height")
for i in range(1, len(F) - 1):
    a, b, c = rows[F[i - 1]]["hip"][1], rows[F[i]]["hip"][1], rows[F[i + 1]]["hip"][1]
    if abs(b - (a + c) / 2) > 3.0: out.append(f"HIP JUMP: frame {F[i]}, {b - (a + c) / 2:+.1f} px off its path")
wrong = []
for f in F:
    r = rows[f]
    if abs(r["nearFwd"]) > 0.4 and len(r["hands"]) > 1:
        legx = r["ank"][1][0] - r["hip"][0]; handx = (r["elbows"][0][0] - r["shoulder"][0]) if r.get("elbows") else (r["hands"][0][0] - r["hip"][0])      # (the upper arm's swing: the elbow against the shoulder)
        if legx * handx > 0: wrong.append(f)
if wrong: out.append(f"ARM PHASE: frames {wrong[0]}-{wrong[-1]} ({len(wrong)} frames), the near arm swings with the near leg")
fl = [f for f in F if not rows[f]["stance"][0] and not rows[f]["stance"][1]]
touch = [f for f in fl if max(rows[f]["ank"][0][1], rows[f]["ank"][1][1]) > base - 1.0]
touch = [f for f in touch if (f - 1) in touch or (f + 1) in touch]      # (a foot dragging through the flight; a single frame caught at the instant of toe-off or touchdown is contact, not a fault)
info = f"; flight frames (both feet off the ground): {len(fl)}" if fl else ""
if touch: out.append(f"FLIGHT TOUCH: frames {touch[0]}-{touch[-1]} ({len(touch)}), a foot on the ground in a flight phase")
print(f"{len(F)} frames logged; " + ("CLEAN" if not out else f"{len(out)} fault(s)") + info)
for o in out: print("  " + o)
