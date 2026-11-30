# bendside.py <log>...: every frame where an arm's elbow bend (the Emu toon's bias rule) changes side, with the arm's reach d/L before and after
import json, re, math, sys
for f in sys.argv[1:]:
    rows = {}
    for l in open(f, encoding="utf8", errors="ignore"):
        if "engine.tsx:69" not in l or '"arms"' not in l: continue
        o = json.loads(re.search(r"ARMLOG (\{.*\})", l).group(1))
        for i, a in enumerate(o["arms"]):
            S, H, L = a["S"], a["H"], a["L"]; d = math.dist(S, H); side = -1 if i == 0 else 1
            nx, ny = -(H[1] - S[1]) / d, (H[0] - S[0]) / d; rows[(o["id"], o["tag"], i, round(o["T"] * 30))] = (1 if nx * side * 10 + ny * 12 >= 0 else -1, d / L)
    fl = [(k, round(rows[(k[0], k[1], k[2], k[3] - 1)][1], 2), round(v[1], 2)) for k, v in sorted(rows.items()) if (k[0], k[1], k[2], k[3] - 1) in rows and rows[(k[0], k[1], k[2], k[3] - 1)][0] != v[0]]
    print(f, "frames", len(set(k[3] for k in rows)), "side changes:", fl or "none")
