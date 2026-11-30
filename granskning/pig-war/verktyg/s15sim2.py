import json, numpy as np
P = np.array(json.load(open("src/videos/pigWar/cams.json"))["s15"])
def proj(q): v = P @ np.array([*q, 1.0]); return v[:2] / v[2]
def pxm(q): return proj(q)[1] - proj([q[0], q[1], q[2] + 1])[1]
CZ, CY = 1.93, -30.75
def ss(x): x = min(1, max(0, x)); return x*x*x*(x*(6*x-15)+10)
def nrm(v): v = np.array(v, float); return v / np.linalg.norm(v)
H0, H1 = nrm([0.35, 0.3, -0.9]), nrm([0.6, 0.3, -0.6]); HR = nrm(H0 + H1)
V = np.array([-1.0, -1.75, 1.84]); UR, T1, T, GB, LOADK, RISE = 0.375, 0.125, 0.2, 6.0, 0.12, 0.45
TX = 0.5
def BR(x): return np.array([x - 0.1, -30.02, CZ + 0.45])      # the blade tip at release
def blade(u, x):
    Bs = BR(x) - V * T1 / 2
    if u < 0.25: k = ss(u / 0.25); return Bs + np.array([0, 0, -RISE * (1 - k)]), nrm(H0 * (1 - k) + HR * k)
    if u < UR: tau = u - 0.25; return Bs + V * tau * tau / (2 * T1), HR
    tau = u - UR; s = tau - tau * tau / (2 * T) if tau < T else T / 2; sx = tau - tau * tau / (2 * TX) if tau < TX else TX / 2
    return BR(x) + np.array([V[0] * sx, V[1] * s, V[2] * s - 0.5 * GB * tau * tau]), HR
def load(u, x): B, H = blade(u, x); return B + LOADK * H
def zf(y): return max(0.5, 0.5 + (y + 32.2) * 0.875)
def earth(u, x):
    if u < UR: return load(u, x), False
    L = load(UR, x); t = u - UR; tt = 0
    while tt <= t:
        q = L + V * tt + np.array([0, 0, -4.9 * tt * tt])
        if q[1] < CY and q[2] <= zf(q[1]): sl = 0.06 * (1 - (1 - min(1, (t - tt) / 0.15)) ** 2); return q + np.array([0, -0.75 * sl, -0.66 * sl]), True
        tt += 0.002
    return L + V * t + np.array([0, 0, -4.9 * t * t]), False
if __name__ == "__main__":
    x = 3120.8; prev = None; worst = 0; clear = 9; w0 = None
    for f in range(0, 36):
        u = f / 30; B, H = blade(u, x); q, st = earth(u, x); s = proj(q); w = 1.24 * 0.14 * pxm(q)
        if u >= UR and w0 is None: w0 = w
        if u >= UR and q[1] > CY: clear = min(clear, q[2] - CZ)
        sep = np.linalg.norm(q - load(u, x)); bs = np.linalg.norm(proj(blade(u + 1/60, x)[0]) - proj(blade(u - 1/60, x)[0]))
        step = 0 if prev is None else np.hypot(*(s - prev)); prev = s
        if u > UR - 0.05 and not st: worst = max(worst, step / w)
        print(f"{f:2d} u{u:.2f} bladeZ {B[2]-CZ:+.2f} blade px/f {bs:5.1f} earth-load sep {sep:.3f} m  earth step {step:5.1f} w {w:4.0f} {st}")
    print("worst step/width", round(worst, 2), "crest clear", round(clear, 2), "growth", round(w / w0, 2))
