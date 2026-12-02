# The 1904 marathon: writes shots.json (each shot's time on the voice timeline and its plate's still camera, marathon_set.py). Run from engine/.
import json
M0 = 50000.0; SX, OX, FX, BX = M0 - 300, M0 + 300, M0 + 600, M0 + 900
W = lambda x, lens=35: ([x, -18, 1.6], [x, 0, 1.3], lens)      # (the road, wide: the car at least half the width)
C = lambda x, lens=35: ([x, -8, 1.5], [x, 0, 1.15], lens)      # (the road, close: a runner or a stander big)
cams = {
 "s1": ([M0, -15.5, 1.5], [M0, 0, 1.25], 35), "s2": ([SX, -22, 2.4], [SX, 0, 1.8], 30), "s3": C(M0 + 100), "s3b": C(M0 + 106, 40), "s4": ([M0 + 20.6, -12, 1.6], [M0 + 20.6, 0, 1.25], 35), "s5": C(M0 + 30, 40),
 "s6": ([M0 + 40, -13, 1.5], [M0 + 40, 0, 1.25], 35), "s7": W(M0 + 60), "s7b": C(M0 + 70), "s8": ([FX, -7.5, 1.5], [FX, 0, 1.45], 32), "s9": ([FX + 3.75, -8, 1.6], [FX + 3.75, 0, 1.6], 35),
 "s10": ([FX + 2, -6, 1.55], [FX + 2, 0, 1.5], 40), "s11": C(M0 + 180), "s12": C(M0 + 186, 50), "s12b": C(M0 + 186, 50), "s13": C(M0 + 192), "s13b": C(M0 + 192, 55), "s14": C(M0 + 176, 60), "s15": C(M0 + 170, 40),
 "s16": ([OX, -2.5, 1.5], [OX, 8, 1.4], 30), "s17": ([OX + 1, -2, 1.5], [OX + 1, 8, 1.4], 36), "s18": ([OX - 1, -3, 1.5], [OX - 1, 8, 1.4], 30), "s18b": C(OX + 10),
 "s19": ([FX - 0.1, -10, 1.6], [FX - 0.1, 0, 1.5], 32), "s20": ([FX + 1, -6, 1.6], [FX + 1, 0, 1.6], 40), "s21": ([FX + 8, -7, 1.6], [FX + 8, 0, 1.6], 38), "s21b": ([FX + 8, -7, 1.6], [FX + 8, 0, 1.6], 38), "s21c": ([FX + 8, -7, 1.6], [FX + 8, 0, 1.6], 46),
 "s22": ([BX, -10, 1.6], [BX, 0, 1.8], 30), "s23": C(M0 + 120),
}
T = [("s1", 0.0, 2.0), ("s2", 2.0, 4.4), ("s3", 4.4, 5.8), ("s3b", 5.8, 6.5), ("s4", 6.5, 7.7), ("s5", 7.7, 8.9), ("s6", 8.9, 10.05), ("s7", 10.05, 11.4),
     ("s7b", 11.4, 12.35), ("s8", 12.35, 13.8), ("s9", 13.8, 15.1), ("s10", 15.1, 16.0), ("s11", 16.0, 17.7), ("s12", 17.7, 18.55), ("s12b", 18.55, 19.4), ("s13", 19.4, 19.95), ("s13b", 19.95, 20.85),
     ("s14", 20.85, 22.9), ("s15", 22.9, 24.85), ("s16", 24.85, 26.8), ("s17", 26.8, 29.25), ("s18", 29.25, 30.45), ("s18b", 30.45, 30.9), ("s19", 30.9, 32.75),
     ("s20", 32.75, 34.1), ("s21", 34.1, 35.2), ("s21b", 35.2, 36.7), ("s21c", 36.7, 37.3), ("s22", 37.3, 39.3), ("s23", 39.3, 40.89)]
out = [{"id": i, "t0": a, "t1": b, "light": "day", "cam": {"from": [cams[i][0], cams[i][0]], "at": cams[i][1], "lens": cams[i][2]}} for i, a, b in T]
# (tracking shots: the camera moves along x with the subject, one plate per frame; track[k] = metres moved by the shot's frame k (film.tsx's speeds))
import math
ease = lambda u: (lambda x: x * x * (3 - 2 * x))(max(0.0, min(1.0, u)))
def nfr(a, b): return int(math.floor((b - a) * 30 + 0.5))
def s3d(k): v = lambda u: 3.6 - 1.2 * ease((u - 0.6) / 0.8); return sum(v(f / 30) / 30 for f in range(k))
TRACK = {"s1": lambda k: 3.6 * k / 30, "s6": lambda k: 3.6 * k / 30, "s3": s3d, "s7b": lambda k: 3.8 * k / 30}
for o in out:
    if o["id"] in TRACK: o["track"] = [round(TRACK[o["id"]](k), 4) for k in range(nfr(o["t0"], o["t1"]) + 1)]
json.dump({"fps": 30, "shots": out}, open(__file__.replace("mkshots.py", "shots.json"), "w"), indent=1)
print(len(out), "shots")
