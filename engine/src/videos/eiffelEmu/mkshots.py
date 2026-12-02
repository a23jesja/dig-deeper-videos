# Eiffel 1925 (Emu look): writes shots.json. The plates (one camera each, rendered by set.py) and the film's 19 shots, each on a plate (its
# "plate" key: set.py writes its camera only), on the first film's cut times (src/craft/eiffel/timeline.ts, opening (c)). Run from engine/.
import json
E0, TY, SZ = 80000.0, 1150.0, 22.0; PX, QX, QY, SXs = E0 + 300, E0, -2000.0, E0 + 500
CAM = {
 "win":    ([E0 - 0.6, -2.6, SZ + 1.2], [E0 - 0.3, 4.0, SZ + 1.95], 30, "day"),
 "suiteW": ([E0 - 0.6, -3.2, SZ + 1.45], [E0 - 0.25, 4.0, SZ + 1.85], 30, "day"),      # (wide: the con man behind the high table, the tower whole in the window's left pane)
 "suiteM": ([E0 + 0.15, -1.8, SZ + 1.5], [E0 + 0.5, 2.4, SZ + 1.55], 35, "day"),       # (medium on the con man before the window)
 "suiteD": ([E0 - 1.5, 3.4, SZ + 1.6], [E0 - 1.1, -6.0, SZ + 1.35], 30, "day"),        # (from the window: the dealers before the back wall and its door)
 "suiteC": ([E0 - 0.3, 0.6, SZ + 1.55], [E0 - 0.4, -3.0, SZ + 1.5], 50, "day"),        # (close: a dealer before the back wall)
 "suiteS": ([E0 + 3.6, 1.45, SZ + 1.55], [E0 + 0.35, 1.45, SZ + 1.25], 30, "day"),     # (from the side: the high table between the dealer and the con man)
 "suiteT": ([E0 + 0.35, 0.75, SZ + 1.75], [E0 + 0.35, 1.45, SZ + 1.05], 40, "day"),    # (the table's marble top, close, from above)
 "street": ([SXs, -14.0, 1.6], [SXs, 9.0, 3.4], 30, "day"),
 "police": ([PX - 1.35, -3.4, 1.6], [PX - 0.8, 1.5, 1.3], 30, "day"),
 "steamer": ([QX + 0.8, QY + 17.0, 2.4], [QX + 0.2, QY - 0.6, 1.25], 50, "day"),
 "dusk":   ([E0 + 40, TY - 600, 34.0], [E0, TY, 120.0], 35, "dawn"),
}
FILM = [("s1", 0.0, 2.17, "suiteW"), ("s2", 2.17, 3.67, "suiteM"), ("s3", 3.67, 5.23, "suiteM"), ("s4", 5.23, 6.68, "suiteM"), ("s5", 6.68, 8.23, "suiteM"),
        ("s6", 8.23, 10.23, "suiteM"), ("s7", 10.23, 11.73, "suiteD"), ("s8", 11.73, 13.23, "suiteW"), ("s9", 13.23, 14.73, "suiteC"), ("s10", 14.73, 16.23, "suiteS"),
        ("s11", 16.23, 17.83, "suiteM"), ("s12", 17.83, 19.73, "suiteS"), ("s13", 19.73, 21.53, "street"), ("s14", 21.53, 24.13, "suiteC"), ("s15", 24.13, 26.33, "suiteW"),
        ("s16", 26.33, 28.73, "police"), ("s17", 28.73, 30.73, "steamer"), ("s18", 30.73, 32.43, "dusk"), ("s19", 32.43, 33.16, "suiteW")]
cam = lambda c: {"from": [c[0], c[0]], "at": c[1], "lens": c[2]}
out = [{"id": i, "t0": a, "t1": b, "light": CAM[p][3], "plate": p, "cam": cam(CAM[p])} for i, a, b, p in FILM]
out += [{"id": k, "t0": 100.0 + j, "t1": 100.5 + j, "light": c[3], "cam": cam(c)} for j, (k, c) in enumerate(CAM.items())]      # (the plates themselves, outside the film's time)
json.dump({"fps": 30, "shots": out}, open(__file__.replace("mkshots.py", "shots.json"), "w"), indent=1); print(len(out), "shots")
