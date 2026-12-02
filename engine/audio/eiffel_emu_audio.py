# The sound of Eiffel 1925 (Lustig) in the Emu look (built from audio/marathon_audio.py, which stays as it is): the 23 Nov takes (voice/eiffel:
# George narrates, Daniel's "Do you deliver?") on the first film's onsets (voice/eiffel/timeline-emu.json); our own sounds on the frames where
# their causes happen in src/videos/eiffelEmu/film.tsx. Made here: the 1920s car's engine (idling, then pulling away, s13), the steamer's
# horn (a low two-note blast, s17) and a gull's cry (s17). From craft_sfx: the stamp's thump (thunk) and its setting down (tap), papers
# (the deed taken up, the newspaper snapped open and lowered, the letter laid down, the bid, the cheque, the envelope), the pen's scratch,
# the rosette pinned (tap), the wax seal pressed (thunk), the deed torn (tear), the letter slapped on the counter (book); beds: the dealers'
# murmur (court), the street, the sea. No footsteps, no creaks. The "roman" piece under the voice. Voices at -16 LUFS, the whole at -14 LUFS,
# true peak under -1 dB.
#   python audio/eiffel_emu_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS = 30
TLJ = json.load(open("voice/eiffel/timeline-emu.json", encoding="utf8")); TL = TLJ["voices"]; DUR = TLJ["end"]
WHO = {"g": "narrator", "d": "partner"}

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/eiffel/{name}/pick.json", encoding="utf8")); a = decode(f"voice/eiffel/{name}/take{p['take']}.mp3")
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
def horn():
    a, b = honk(0.24, 430), honk(0.3, 410); g = np.zeros(ns(0.1)); return np.concatenate([a, g, b])

def horn(dur=1.3):
    n = ns(dur); tt = np.arange(n) / SR; env = np.minimum(1, tt / 0.08) * np.minimum(1, (dur - tt) / 0.25); y = 0
    for f0, g in ((98.0, 1.0), (147.0, 0.7)):      # (two low notes together, a steamer's chord)
        ph = 2 * np.pi * f0 * tt * (1 + 0.004 * np.sin(2 * np.pi * 4 * tt)); y = y + g * sum(np.sin(k * ph) / k for k in range(1, 12))
    return np.tanh(0.9 * y * env) * 0.55
def gullcry(seed=3):
    r = np.random.default_rng(seed); out = []
    for j in range(3):      # (three falling cries)
        d = 0.18 + 0.05 * r.random(); n = ns(d); tt = np.arange(n) / SR; f = 2300 - 900 * tt / d; ph = 2 * np.pi * np.cumsum(f) / SR
        y = (np.sin(ph) + 0.4 * np.sin(2 * ph)) * np.minimum(1, tt / 0.02) * np.minimum(1, (d - tt) / 0.05) * 0.35; out += [y, np.zeros(ns(0.07))]
    return np.concatenate(out)
# (start s, the made sound, gain dB) on the frames of their causes in film.tsx
MADE = [(19.73, lambda: engine(0.45, 6, 6, 4), -3),                                      # s13 the car idling, shaking
        (20.18, lambda: engine(1.35, 6, 14, 5, lambda s: np.maximum(0.3, 1 - s / 1.35)), 0),      # s13 pulling away and out of the frame (the engine faster, fading as it goes)
        (28.85, horn, -2),                                                               # s17 the steamer's horn (its funnel smoking)
        (29.35, gullcry, -6)]                                                            # s17 the gull crossing the frame
CUES = [("thunk", 0.15, 0.9, 0.1), ("tap", 0.62, 0.4, 0.15), ("paper", 0.8, 0.5, 0.1),       # s1 the stamp lands on the deed (frame 4-5, the hit), set down, the deed taken up
        ("scratch", 2.42, 0.6, 0.2, 0.9),                                               # s2 the pen's flourish
        ("paper", 3.7, 0.7, 0.0),                                                        # s3 the newspaper snapped open
        ("tap", 6.0, 0.25, 0.1), ("paper", 6.1, 0.5, 0.0),                               # s4 the rust flake drops; the paper lowered
        ("tap", 7.18, 0.4, -0.1),                                                        # s5 the rosette pinned on
        ("paper", 9.13, 0.5, 0.0), ("thunk", 9.67, 0.5, 0.1),                            # s6 the letter laid flat on the table; the seal pressed into the wax
        ("whoosh", 11.95, 0.3, -0.2, 0.3),                                               # s8 the plan swung up toward the tower
        ("paper", 15.0, 0.5, -0.2),                                                      # s10 the bid held up
        ("paper", 16.3, 0.5, -0.2, 0.6), ("paper", 17.25, 0.5, 0.2),                     # s11 the cheque pushed across; drawn in
        ("paper", 18.58, 0.45, 0.0), ("paper", 19.11, 0.4, 0.1),                         # s12 the envelope pushed along the table; taken up by the con man
        ("tear", 22.68, 0.8, 0.0, 0.45),                                                 # s14 the deed torn in two (the hands pull first)
        ("thunk", 24.28, 0.9, 0.1), ("tap", 24.75, 0.4, 0.15), ("paper", 24.93, 0.5, 0.1),      # s15 the stamp again
        ("book", 26.95, 0.8, -0.2)]                                                      # s16 the letter slapped down on the counter
BEDS = [("court", 10.23, 11.73, 0.25), ("street", 19.73, 21.53, 0.45), ("sea", 28.73, 30.73, 0.6), ("street", 30.73, 32.43, 0.35)]

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "young", "partner")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": v["id"], "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses if np.any(buses[k]))
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1925, "cues": [dict({"k": c[0], "f": int(round(c[1] * FPS)), "g": c[2], "p": c[3]}, **({"dur": c[4]} if len(c) > 4 else {})) for c in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    made = np.zeros(N); made_list = []
    for t0, mk, gdb in MADE:
        y = mk() * dbg(gdb); i0 = ns(t0); made[i0:i0 + len(y)] += y[: max(0, N - i0)]; made_list.append({"start": t0, "len": round(len(y) / SR, 2), "gain_db": gdb})
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("roman", DUR, lines)[:, :N]
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    mg = dbg(-16 - integrated(m) - 18)
    eng = st(made) * dbg(-16 - integrated(st(made)) - 5)
    x = bus * dbg(-11) + m * mg + eng + st(voice)
    for _ in range(3):
        cur = integrated(x); x = x * (dbg(min(-14 - cur, 12)) if np.isfinite(cur) else 1.0); x = np.tanh(x / 0.82) * 0.82
    tp = true_peak(x); x = x * (dbg(-1 - tp) if tp > -1 else 1.0)
    mix = x[:, : ns(DUR)]
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/eiffel-emu.wav"; write_wav(out, mix); os.makedirs("out/e5", exist_ok=True)
    json.dump({"voices": placed, "cues": spec["cues"], "beds": spec["beds"], "made": made_list, "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/e5/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
