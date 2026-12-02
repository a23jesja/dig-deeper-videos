# The sound of Hannibal (batch 2, Short 6; Emu look; built from audio/night_witches_audio.py, which stays as it is): the recorded voices
# (voice/hannibal: George narrates, Daniel the tribesman, Will the young soldier) on the timeline; our own sounds (craft_sfx.py) on the frames
# where their causes happen in src/videos/hannibal/film.tsx; the elephant's trumpet made here (a brassy buzz bending up and down with a
# wobble, on the frames its trunk is up and its mouth open: shots 1, 10, 22, 23); stones falling, the mule's packs, the banner's rope, the
# fire and the pour, the boulder cracking; wind on the heights; the "roman" piece under the voice, out for line 13 (the deaths, shot 20).
# No footsteps, no creaks. Voices at -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/hannibal_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS = 30
TLJ = json.load(open("voice/hannibal/timeline.json", encoding="utf8")); TL = TLJ["voices"]; DUR = TLJ["end"]
WHO = {"n": "narrator", "w": "young", "d": "partner"}

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/hannibal/{name}/pick.json", encoding="utf8")); a = decode(f"voice/hannibal/{name}/take{p['take']}.mp3")
    a = a[: min(len(a), int((p["words"][-1]["b"] + 0.3) * SR))].copy(); fo = min(len(a), int(0.08 * SR)); a[-fo:] *= np.linspace(1, 0, fo)
    return a, p["line"]

# ---- the elephant's trumpet: a buzzy brass tone (a band-limited saw) gliding up then falling, a fast wobble, breath noise ----
def trumpet(dur=1.0, f0=330.0, seed=1):
    n = ns(dur); tt = np.arange(n) / SR; r = np.random.default_rng(seed); u = tt / dur
    f = f0 * (1 + 0.75 * np.sin(np.pi * np.minimum(1, u * 1.6)) - 0.25 * u) * (1 + 0.025 * np.sin(2 * np.pi * 7.5 * tt))
    ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(k * ph) / k * (1 if k < 9 else 0.5) for k in range(1, 14))
    nz = r.standard_normal(n); k = np.ones(9) / 9; nz = np.convolve(nz, k, mode="same")
    env = np.minimum(1, tt / 0.06) * np.minimum(1, np.maximum(0, (dur - tt) / 0.25)) * (0.8 + 0.2 * np.sin(2 * np.pi * 3 * tt))
    return np.tanh(1.6 * (y * 0.5 + 0.25 * nz)) * env * 0.5
TRUMPETS = [(0.0, 0.95, 330, 1), (18.15, 1.0, 300, 2), (41.15, 0.95, 350, 3), (45.55, 0.49, 330, 4)]      # (s1 from frame 1; s10; s22; s23 into the loop's seam)

CUES = [("whoosh", 0.0, 0.35, -0.2),                                                                                   # s1 frame 1: the wind with the first word
        ("tap", 2.1, 0.5, 0.0), ("tap", 3.0, 0.4, 0.1),                                                                 # s2 the tokens set off, cross the Alps
        ("flap", 4.55, 0.6, 0.2), ("flap", 5.4, 0.45, 0.2),                                                            # s3 his cloak as his arm sweeps out
        ("crack", 10.6, 0.35, -0.1), ("fall", 10.65, 0.5, -0.1, 1.2), ("thud", 11.3, 0.4, 0.0), ("crack", 11.3, 0.35, 0.2), ("fall", 11.35, 0.5, 0.2, 1.0),      # s6 the stones levered over, falling
        ("rattle", 12.95, 0.4, 0.1, 0.5), ("fall", 13.2, 0.45, 0.1, 0.6), ("thud", 13.72, 0.5, 0.0), ("smash", 13.76, 0.35, 0.0),      # s7 the packs slipping, the mule gone, the packs bursting below
        ("smash", 16.45, 0.45, -0.2), ("fall", 16.4, 0.5, 0.0, 1.2), ("smash", 16.85, 0.45, 0.2), ("thud", 17.2, 0.5, 0.0),      # s9 the stones bursting down
        ("flap", 21.25, 0.5, 0.0), ("flap", 21.7, 0.4, -0.2),                                                         # s12 the hood pulled up, the cloak flapping
        ("rope", 22.5, 0.5, 0.2), ("flap", 23.1, 0.4, 0.2),                                                            # s13 the banner hoisted, catching the wind
        ("flap", 24.2, 0.45, -0.2),                                                                                     # s14 his cloak
        ("spray", 27.15, 0.45, 0.3), ("whoosh", 27.6, 0.4, 0.0, 0.8), ("spray", 28.0, 0.45, 0.1), ("whoosh", 28.8, 0.4, -0.2, 0.8), ("spray", 29.6, 0.4, -0.3),      # s16 the sled and the mule sliding
        ("scratch", 30.85, 0.4, -0.1),                                                                                  # s17 the sapper scratching his helmet
        ("pour", 33.3, 0.5, 0.1, 0.9), ("spray", 33.6, 0.5, 0.0), ("crack", 34.05, 0.6, 0.0), ("smash", 34.45, 0.55, 0.0),      # s18 the wine on the hot rock, the steam, the crack, the halves falling apart
        ("paper", 35.0, 0.5, 0.0), ("paper", 35.95, 0.5, 0.0),                                                         # s19 the scroll unrolled, rolled up
        ("whoosh", 38.0, 0.35, 0.0),                                                                                    # s21 time racing
        ("thud", 41.45, 0.35, -0.2), ("thud", 42.05, 0.35, 0.3), ("thud", 42.55, 0.3, -0.4)]                          # s22 the standards toppling
BEDS = [("wind", 0.0, 2.1, 0.55), ("birds", 4.0, 9.2, 0.2), ("wind", 8.2, 14.7, 0.35), ("rumble", 16.0, 17.8, 0.5), ("wind", 17.4, 27.2, 0.5),
        ("wind", 26.8, 30.6, 0.4), ("wind", 30.2, 32.8, 0.3), ("fire", 32.5, 35.1, 0.5), ("wind", 34.9, 40.6, 0.35), ("crowd", 40.3, 43.1, 0.3), ("rumble", 40.3, 43.1, 0.35), ("wind", 42.9, 46.3, 0.55)]
MUSIC_OUT = (36.5, 38.0)      # (the music drops at line 13, the deaths (shot 20), and comes back for the time-lapse)

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "young", "partner")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": v["id"], "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses if np.any(buses[k]))
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 588, "cues": [dict({"k": c[0], "f": int(round(c[1] * FPS)), "g": c[2], "p": c[3]}, **({"dur": c[4]} if len(c) > 4 else {})) for c in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    en = np.zeros(N)
    for t0, d, f0, sd in TRUMPETS: y = trumpet(d, f0, sd); i0 = ns(t0); en[i0:i0 + len(y)] += y[: max(0, N - i0)]
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("roman", DUR, lines)[:, :N]
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    env = np.ones(N); a0, a1 = ns(MUSIC_OUT[0]), ns(MUSIC_OUT[1]); f = ns(0.4); env[a0:a1] = 0; env[a0 - f:a0] = np.linspace(1, 0, f); env[a1:a1 + f] = np.linspace(0, 1, f)
    m = m * env; mg = dbg(-16 - integrated(m) - 18)
    eng = st(en) * dbg(-16 - integrated(st(en)) - 4)
    x = bus * dbg(-11) + m * mg + eng + st(voice)
    for _ in range(3):
        cur = integrated(x); x = x * (dbg(min(-14 - cur, 12)) if np.isfinite(cur) else 1.0); x = np.tanh(x / 0.82) * 0.82
    tp = true_peak(x); x = x * (dbg(-1 - tp) if tp > -1 else 1.0)
    mix = x[:, : ns(DUR)]
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/hannibal.wav"; write_wav(out, mix); os.makedirs("out/hn", exist_ok=True)
    json.dump({"voices": placed, "cues": spec["cues"], "beds": spec["beds"], "trumpets": TRUMPETS, "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/hn/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
