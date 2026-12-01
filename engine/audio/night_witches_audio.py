# The sound of the Night Witches (batch 2, Short 5; Emu look; built from audio/mad_jack_audio.py, which stays as it is): the recorded voices
# (voice/night-witches: George narrates, Daniel the sentry, Will the young soldier) on the timeline; our own sounds (craft_sfx.py) on the
# frames where their causes happen in src/videos/nightWitches/film.tsx; the biplane's engine made here (a small five-cylinder radial: a
# putter of firing pulses whose rate and loudness follow the propeller's spin in each shot: barely turning in the glide (shots 1, 21), a
# roar at take-off (8, 9), winding down to silence as she eases the throttle (11), silent over the trench (12-15: the silent glide), coughing
# back to life on the climb (17)); the falling bombs' whistle; beds under their shots; the "roman" piece under the voice, out from line 13
# (the deaths) to the end of shot 20. No footsteps, no creaks. Voices at -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/night_witches_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS = 30
TLJ = json.load(open("voice/night-witches/timeline.json", encoding="utf8")); TL = TLJ["voices"]; DUR = TLJ["end"]
WHO = {"n": "narrator", "w": "young", "d": "partner"}

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/night-witches/{name}/pick.json", encoding="utf8")); a = decode(f"voice/night-witches/{name}/take{p['take']}.mp3")
    a = a[: min(len(a), int((p["words"][-1]["b"] + 0.3) * SR))].copy(); fo = min(len(a), int(0.08 * SR)); a[-fo:] *= np.linspace(1, 0, fo)
    return a, p["line"]

# ---- the radial engine: firing pulses (5 cylinders, a rate from the spin), each a short damped knock, plus a little exhaust noise ----
def engine(t0, t1, spin, gain=1.0, seed=1):
    """spin(t): 0..1 at film time t (0 stopped, about 0.12 the glide's idle, 1 full power); the pulse rate 8 + 62 * spin per second"""
    n = ns(t1 - t0); y = np.zeros(n); r = np.random.default_rng(seed); ph = 0.0; i = 0
    knock = np.exp(-np.arange(ns(0.03)) / (SR * 0.006)) * np.sin(2 * np.pi * 95 * np.arange(ns(0.03)) / SR)
    while i < n:
        s = spin(t0 + i / SR)
        if s < 0.02: i += ns(0.01); continue
        rate = 8 + 62 * s; a = (0.25 + 0.75 * s) * (0.85 + 0.3 * r.random()); m = min(len(knock), n - i); y[i:i + m] += a * knock[:m]; i += max(1, int(SR / rate)); ph += 1
    nz = r.standard_normal(n) * 0.04; k = np.ones(201) / 201; nz = np.convolve(nz, k, mode="same") * 6
    env = np.array([spin(t0 + j / SR) for j in range(0, n, 64)]); env = np.interp(np.arange(n), np.arange(0, n, 64), env)
    f = ns(0.1); w = np.ones(n); w[:f] = np.linspace(0, 1, f); w[-f:] *= np.linspace(1, 0, f)
    return (y + nz * env) * w * gain
def whistle(t0, t1, f0=1500.0, f1=600.0):      # (a small bomb falling: a thin tone gliding down)
    n = ns(t1 - t0); tt = np.arange(n) / SR; f = f0 + (f1 - f0) * (tt / (t1 - t0)); ph = 2 * np.pi * np.cumsum(f) / SR; env = np.minimum(1, tt / 0.15) * np.minimum(1, (t1 - t0 - tt) / 0.05)
    return 0.12 * np.sin(ph) * env
def ease(u): u = min(1.0, max(0.0, u)); return u * u * (3 - 2 * u)
# the engine runs (film seconds) with their spin curves, as film.tsx turns the propeller (s11: full until 18.9, down to nothing by 19.75)
ENGINES = [(0.0, 1.95, lambda t: 0.12, 0.55, 1), (12.6, 14.55, lambda t: 0.5 + 0.5 * ease((t - 12.6) / 0.4), 1.0, 2),
           (14.5, 16.45, lambda t: 0.85, 0.45, 3), (16.4, 18.45, lambda t: 0.9, 0.35, 4), (18.4, 19.9, lambda t: 1 - ease((t - 18.9) / 0.85), 0.9, 5),
           (27.62, 28.65, lambda t: 0.15 + 0.85 * ease((t - 27.7) / 0.35), 0.7, 6), (29.8, 32.45, lambda t: 0.8, 0.12, 7), (35.6, 39.2, lambda t: 0.12, 0.55, 8)]
BOMBS = [(24.95, 25.65), (25.01, 25.7)]

CUES = [("whoosh", 0.0, 0.35, -0.2),                                                                                   # s1 frame 1: the wind over the wing with the first word
        ("tap", 8.02, 0.5, 0.2), ("tap", 8.39, 0.5, 0.2),                                                               # s5 her palm on the canvas, twice
        *[("tap", 10.4 + k * 0.25, 0.18, 0.1) for k in range(9)], ("rattle", 10.5, 0.15, 0.3),                           # s7 the stopwatch ticking; the cut wire
        ("blast", 16.75, 0.45, 0.3), ("blast", 17.1, 0.5, -0.1), ("blast", 17.4, 0.45, -0.3), ("blast", 17.65, 0.5, -0.4), ("blast", 18.0, 0.4, -0.5),      # s10 the flak bursts
        ("tap", 18.58, 0.35, 0.0),                                                                                      # s11 the throttle eased back (a click)
        ("whoosh", 23.85, 0.3, -0.3),                                                                                   # s14 the shadow passing over them
        ("blast", 25.7, 1.0, 0.1), ("crack", 25.74, 0.5, 0.2),                                                          # s15 the fuel drums bursting
        ("thunk", 29.35, 0.55, 0.1), ("ting", 29.37, 0.3, 0.1),                                                        # s18 the bomb on the rack
        ("paper", 30.4, 0.45, -0.1), ("paper", 31.05, 0.45, -0.1), ("paper", 31.7, 0.45, -0.1),                        # s19 the calendar's pages
        ("thud", 34.1, 0.25, 0.2)]                                                                                      # s20 the helmet set on the shelf
BEDS = [("wind", 0.0, 2.1, 0.5), ("fire", 1.7, 4.1, 0.35), ("birds", 3.7, 12.8, 0.25), ("wind", 12.4, 23.0, 0.45), ("fire", 21.55, 28.8, 0.4),
        ("wind", 27.4, 29.0, 0.4), ("wind", 28.4, 30.0, 0.3), ("birds", 32.2, 35.8, 0.2), ("wind", 35.4, 39.4, 0.5)]      # (each bed overlaps the next by 0.2 s: no digital silence at the joins; frame 1's wind runs on past the end: no dip at the loop's seam)
MUSIC_OUT = (32.4, 35.6)      # (the music drops at line 13, the deaths, and comes back for the last shot)

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "young", "partner")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": v["id"], "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses if np.any(buses[k]))
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 588, "cues": [{"k": k, "f": int(round(t * FPS)), "g": g, "p": p} for k, t, g, p in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    en = np.zeros(N)
    for t0, t1, sp, g, sd in ENGINES: y = engine(t0, min(t1, DUR + 0.25), sp, g, sd); i0 = ns(t0); en[i0:i0 + len(y)] += y[: max(0, N - i0)]
    for t0, t1 in BOMBS: y = whistle(t0, t1); i0 = ns(t0); en[i0:i0 + len(y)] += y[: max(0, N - i0)]
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("roman", DUR, lines)[:, :N]
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    env = np.ones(N); a0, a1 = ns(MUSIC_OUT[0]), ns(MUSIC_OUT[1]); f = ns(0.4); env[a0:a1] = 0; env[a0 - f:a0] = np.linspace(1, 0, f); env[a1:a1 + f] = np.linspace(0, 1, f)
    m = m * env; mg = dbg(-16 - integrated(m) - 18)
    eng = st(en) * dbg(-16 - integrated(st(en)) - 8)
    x = bus * dbg(-11) + m * mg + eng + st(voice)
    for _ in range(3):
        cur = integrated(x); x = x * (dbg(min(-14 - cur, 12)) if np.isfinite(cur) else 1.0); x = np.tanh(x / 0.82) * 0.82
    tp = true_peak(x); x = x * (dbg(-1 - tp) if tp > -1 else 1.0)
    mix = x[:, : ns(DUR)]
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/night-witches.wav"; write_wav(out, mix); os.makedirs("out/nightw", exist_ok=True)
    json.dump({"voices": placed, "cues": spec["cues"], "beds": spec["beds"], "engines": [list(r[:2]) for r in ENGINES], "bombs": BOMBS, "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/nightw/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
