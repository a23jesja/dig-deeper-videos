# The sound of the 1904 Olympic marathon (Emu look; built from audio/hannibal_audio.py, which stays as it is): the recorded voices
# (voice/marathon-1904: George narrates, Daniel the driver, Will the boy) on the timeline; our own sounds on the frames where their causes
# happen in src/videos/marathon1904/film.tsx. Made here: the 1904 car's engine (a chug of low firing pulses, faster when it drives, slow at
# idle, slowing to a stop), its backfiring cough (sharp bangs with the black smoke, shot 7), its bulb horn (two nasal honks, shot 23) and the
# starter's pistol (shot 2). From craft_sfx: the tape snapping (whoosh), the egg cracking (crack), the egg white (drip), the powder
# shaken in (tap), the drop on the spoon (ting), the brandy (pour), the twig as the apple is picked (crack), the chewing (munch), the
# newspaper (paper); nothing that lands out of the frame; beds: the country (birds, wind), the stadium crowd, a stomach's rumble. No footsteps, no creaks (the runners and walkers
# are silent). The "shanty" piece under the voice. Voices at -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/marathon_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS = 30
TLJ = json.load(open("voice/marathon-1904/timeline.json", encoding="utf8")); TL = TLJ["voices"]; DUR = TLJ["end"]
WHO = {"n": "narrator", "w": "young", "d": "partner"}

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/marathon-1904/{name}/pick.json", encoding="utf8")); a = decode(f"voice/marathon-1904/{name}/take{p['take']}.mp3")
    a = a[: min(len(a), int((p["words"][-1]["b"] + 0.3) * SR))].copy(); fo = min(len(a), int(0.08 * SR)); a[-fo:] *= np.linspace(1, 0, fo)
    return a, p["line"]

def lowpass(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")
# ---- the 1904 car's engine: firing pulses (a low thump with a puff of noise), the rate gliding from r0 to r1 per second, swell = gain curve ----
def engine(dur, r0, r1, seed, swell=None):
    n = ns(dur); r = np.random.default_rng(seed); y = np.zeros(n); t = 0.0
    while t < dur:
        u = t / dur; rate = r0 + (r1 - r0) * u
        if rate < 0.8: break
        i0 = ns(t); m = ns(0.07); tt = np.arange(m) / SR; f = 55 + 8 * r.standard_normal()
        p = (np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.025) + 0.35 * lowpass(r.standard_normal(m), 12) * np.exp(-tt / 0.012)) * (0.8 + 0.4 * r.random())
        y[i0:i0 + m] += p[: max(0, n - i0)]; t += 1.0 / rate * (0.9 + 0.2 * r.random())
    y = np.tanh(1.4 * y) * 0.6
    if swell is not None: y *= swell(np.arange(n) / SR)
    fo = ns(0.05); y[:fo] *= np.linspace(0, 1, fo); y[-fo:] *= np.linspace(1, 0, fo); return y
# ---- a backfire: a sharp bang (a short burst of noise and a low knock) with a little room ----
def bang(seed, big=1.0):
    n = ns(0.5); tt = np.arange(n) / SR; r = np.random.default_rng(seed)
    y = r.standard_normal(n) * np.exp(-tt / 0.012) * 0.9 + np.sin(2 * np.pi * 70 * tt) * np.exp(-tt / 0.06) * 0.8 + lowpass(r.standard_normal(n), 30) * np.exp(-tt / 0.12) * 0.3
    return np.tanh(1.8 * y) * 0.7 * big
# ---- the starter's pistol: a bright crack and a long open-air tail ----
def pistol(seed):
    n = ns(1.2); tt = np.arange(n) / SR; r = np.random.default_rng(seed); w = r.standard_normal(n)
    y = (w - lowpass(w, 6)) * np.exp(-tt / 0.008) * 1.2 + lowpass(w, 20) * np.exp(-tt / 0.35) * 0.25 + np.sin(2 * np.pi * 110 * tt) * np.exp(-tt / 0.03) * 0.5
    return np.tanh(2.0 * y) * 0.7
# ---- the bulb horn: a nasal reed honk, its pitch dipping, twice ----
def honk(dur=0.28, f0=420.0):
    n = ns(dur); tt = np.arange(n) / SR; u = tt / dur; f = f0 * (1.0 - 0.12 * u); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph) * (1.0 / k if k % 2 else 0.6 / k) for k in range(1, 16)); env = np.minimum(1, tt / 0.015) * np.minimum(1, (dur - tt) / 0.05)
    return np.tanh(1.5 * y * env) * 0.5
def horn():
    a, b = honk(0.24, 430), honk(0.3, 410); g = np.zeros(ns(0.1)); return np.concatenate([a, g, b])

# (start s, the made sound, gain dB) on the frames of their causes in film.tsx
MADE = [(0.0, lambda: engine(2.0, 10, 10, 1), 0),                                       # s1 the car driving, from frame 1 (the loop's seam: s23 ends on the same engine)
        (2.03, lambda: pistol(2), 2),                                                    # s2 the pistol fired: its white smoke from t 0.03
        (6.5, lambda: engine(1.2, 10, 6, 3, lambda s: np.minimum(1, 0.5 + s)), -1),      # s4 the car drives in and stops by him (to idle)
        (7.7, lambda: engine(1.2, 6, 6, 4), -3),                                         # s5 idling, the car shaking
        (8.9, lambda: engine(1.15, 10, 10, 5), 0),                                       # s6 driving, Lorz waving
        (10.05, lambda: engine(1.1, 10, 0.5, 6), 0),                                     # s7 slowing to a stop (it stops at t 1.1)
        (10.22, lambda: bang(7), 0), (10.5, lambda: bang(8, 0.8), 0), (10.8, lambda: bang(9, 0.6), 0),      # s7 the cough: the black smoke from t 0.15
        (39.3, lambda: engine(1.59, 10, 10, 10, lambda s: 0.45 + 0.55 * np.sin(np.pi * np.minimum(1, s / 1.6))), -2),      # s23 the car passing behind him
        (39.45, horn, 0)]                                                                # s23 the horn, the car's bonnet already in the frame
CUES = [("whoosh", 13.12, 0.5, 0.1, 0.3),                       # s8 Lorz breaks the tape (x reaches the tape at t 0.77)
        ("crack", 18.05, 0.35, -0.2), ("drip", 18.2, 0.5, -0.2),       # s12 the egg cracked in his fingers over the cup, the white running in
        ("tap", 18.92, 0.35, 0.2), ("tap", 19.08, 0.3, 0.2),     # s12b the bottle shaken over the cup: the powder falling
        ("ting", 21.9, 0.5, 0.0),                                # s14 the drop lands on the spoon (t 1.05)
        ("pour", 23.15, 0.5, 0.1, 0.7),                          # s15 the brandy poured into the cup
        ("crack", 25.5, 0.25, -0.3),                             # s16 the apple's twig snaps as he picks it
        ("munch", 26.85, 0.55, 0.0, 0.7),                        # s17 chewing, cheeks full
        ("whoosh", 32.61, 0.45, 0.0, 0.3),                       # s19 Hicks breaks the tape (t 1.71)
        ("paper", 34.15, 0.5, 0.0), ("paper", 35.25, 0.5, 0.0),      # s21 the paper lifted to read; s21b the page shaking in his hands
        ("whoosh", 38.2, 0.5, 0.0, 0.3)]                         # s22 Lorz breaks the Boston tape (t 0.9)
BEDS = [("birds", 0.0, 12.35, 0.25), ("wind", 0.0, 12.35, 0.2), ("crowd", 12.35, 16.0, 0.55), ("birds", 16.0, 30.9, 0.25),
        ("wind", 16.0, 30.9, 0.2), ("rumble", 28.1, 29.25, 0.35), ("crowd", 30.9, 37.3, 0.4), ("birds", 37.3, 40.89, 0.25)]

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "young", "partner")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": v["id"], "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses if np.any(buses[k]))
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1904, "cues": [dict({"k": c[0], "f": int(round(c[1] * FPS)), "g": c[2], "p": c[3]}, **({"dur": c[4]} if len(c) > 4 else {})) for c in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    made = np.zeros(N); made_list = []
    for t0, mk, gdb in MADE:
        y = mk() * dbg(gdb); i0 = ns(t0); made[i0:i0 + len(y)] += y[: max(0, N - i0)]; made_list.append({"start": t0, "len": round(len(y) / SR, 2), "gain_db": gdb})
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("shanty", DUR, lines)[:, :N]
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    mg = dbg(-16 - integrated(m) - 18)
    eng = st(made) * dbg(-16 - integrated(st(made)) - 5)
    x = bus * dbg(-11) + m * mg + eng + st(voice)
    for _ in range(3):
        cur = integrated(x); x = x * (dbg(min(-14 - cur, 12)) if np.isfinite(cur) else 1.0); x = np.tanh(x / 0.82) * 0.82
    tp = true_peak(x); x = x * (dbg(-1 - tp) if tp > -1 else 1.0)
    mix = x[:, : ns(DUR)]
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/marathon-1904.wav"; write_wav(out, mix); os.makedirs("out/m4", exist_ok=True)
    json.dump({"voices": placed, "cues": spec["cues"], "beds": spec["beds"], "made": made_list, "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/m4/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
