# Hannibal: writes shots.json (each shot's time and its plate's still camera on our own Alps stages, hannibal_set.py). Run after editing.
import json, math
SX, SY, SZ = 27920.0, -1420.0, 872.6511285277279
def g(dx, dy):      # (the summit mound's top surface over its centre: x 60, y 40, z 12 half-axes, centre SZ - 10)
    return SZ - 10 + 12 * math.sqrt(max(0.0, 1 - (dx / 60) ** 2 - (dy / 40) ** 2))
CX, CY, CZ = 34200.0, 0.0, 300.0; GX, GY = 34200.0, -900.0; IX, IY, IZ = 34200.0, -2200.0, 500.0; VX, VY, VZ = 30000.0, -2600.0, 60.0; TX = 36000.0
def S(dx, dy, up): return [SX + dx, SY + dy, round(g(dx, dy) + up, 3)]
cams = {
 "s1":  (S(4.5, -4.0, 0.5), [SX - 40, SY + 52, SZ + 4], 20),
 "s2":  ([TX, -0.01, 2.75], [TX, 0, 0.9], 30),
 "s3":  ([VX + 1.5, VY - 6.5, VZ + 1.3], [VX - 2, VY + 300, VZ + 27], 26),
 "s4":  ([VX, VY + 20, VZ + 1.6], [VX, VY + 300, VZ + 30], 35),
 "s5":  ([CX, CY - 15, CZ + 0.75], [CX, CY, CZ + 2.2], 24),
 "s6":  ([CX + 5, CY - 62, CZ + 50], [CX, CY + 1, CZ + 61.2], 130),
 "s7":  ([CX + 30, CY - 60, CZ + 22], [CX + 40, CY, CZ - 1.5], 120),
 "s8":  ([GX, GY - 6.8, 1.5], [GX, GY + 12, 0.5], 38),
 "s9":  ([GX - 4, GY - 8, 1.5], [GX + 4, GY + 10.5, 40], 45),
 "s10": ([GX - 7, GY - 10.5, 1.2], [GX + 3, GY + 12, 14], 14),
 "s11": ([GX - 1.5, GY + 15.2, 46.6], [GX + 6, GY + 15, 48.2], 40),
 "s12": (S(6, -7, 1.5), S(-4, 6, 1.6), 26),
 "s13": (S(-2.5, -4.5, 0.9), S(0, 2, 3.6), 28),
 "s14": (S(-0.05, -29.6, 1.75), [SX + 500, SY - 3000, 0], 26),
 "s15": (S(0, -5.5, 1.2), S(0, 6, 1.3), 34),
 "s16": ([IX + 16, IY - 9, IZ + 2], [IX, IY - 8, IZ - 4.5], 26),
 "s17": ([IX - 8, IY - 1.8, IZ + 1.6], [IX + 2, IY - 0.4, IZ + 1.6], 24),
 "s18": ([IX - 2.6, IY - 3.6, IZ + 1.5], [IX + 3, IY - 0.2, IZ + 1.2], 26),
 "s19": ([TX + 0.3, -0.21, 1.75], [TX + 0.3, -0.2, 0.9], 30),
 "s20": (S(2, -1, 0.75), S(4, 4, 0), 28),
 "s21": ([VX + 2, VY - 30, VZ + 6], [VX, VY + 400, VZ + 200], 26),
 "s22": ([VX + 3, VY - 60, VZ + 2.2], [VX, VY + 400, VZ + 50], 30),
}
T = [("s1", 0.0, 1.9), ("s2", 1.9, 4.2), ("s3", 4.2, 6.7), ("s4", 6.7, 8.4), ("s5", 8.4, 10.0), ("s6", 10.0, 12.2), ("s7", 12.2, 14.5), ("s8", 14.5, 16.2),
     ("s9", 16.2, 17.6), ("s10", 17.6, 18.6), ("s10b", 18.6, 19.4), ("s11", 19.4, 20.8), ("s12", 20.8, 22.4), ("s13", 22.4, 23.9), ("s14", 23.9, 25.8), ("s15", 25.8, 27.0),
     ("s16", 27.0, 30.4), ("s17", 30.4, 32.6), ("s18", 32.6, 35.0), ("s19", 35.0, 36.5), ("s20", 36.5, 38.0), ("s21", 38.0, 40.4), ("s22", 40.4, 43.0), ("s23", 43.0, 46.04)]
HIDE = {"s7": []}
out = []
for sid, a, b in T:
    c = cams.get(sid, cams["s1"]) ; sh = {"id": sid, "t0": a, "t1": b, "light": "day", "cam": {"from": [c[0], c[0]], "at": c[1], "lens": c[2]}}
    if sid == "s23": sh["plate"] = "s1"
    if sid == "s21": sh["plate"] = "s12"
    if sid == "s9": sh["plate"] = "s10"
    if sid == "s10b": sh["plate"] = "s11"
    sh["hide"] = ["hn s7 near"]
    out.append(sh)
json.dump({"fps": 30, "shots": out}, open(__file__.replace("mkshots.py", "shots.json"), "w"), indent=1)
print(len(out), "shots")
