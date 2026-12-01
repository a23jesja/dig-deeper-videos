# The sound of Mad Jack Churchill (batch 2, Short 4; Emu look; built from audio/ghost_army_audio.py, which stays as it is): the recorded voices
# (voice/mad-jack: George narrates, Will the young commando, Daniel the runner) on the timeline; our own sounds (craft_sfx.py) on the frames
# where their causes happen in src/videos/madJack/film.tsx (frame 1: a far blast with the first word, for the hook); the bagpipes made here
# (three drones and a chanter, our own synthesis) while his cheeks are puffed in shots 10-12 and 20-21, the dying drone in 22; beds under
# their shots; the "shanty" piece under the voice, out from the mortar to the end of the knock-out. No footsteps, no creaks.
# Voices at -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/mad_jack_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS = 30
TLJ = json.load(open("voice/mad-jack/timeline.json", encoding="utf8")); TL = TLJ["voices"]; DUR = TLJ["end"]
WHO = {"n": "narrator", "w": "young", "d": "partner"}

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/mad-jack/{name}/pick.json", encoding="utf8")); a = decode(f"voice/mad-jack/{name}/take{p['take']}.mp3")
    a = a[: min(len(a), int((p["words"][-1]["b"] + 0.3) * SR))].copy(); fo = min(len(a), int(0.08 * SR)); a[-fo:] *= np.linspace(1, 0, fo)
    return a, p["line"]

# ---- the bagpipes: drones (bass and two tenors) and a chanter, a reedy tone of many harmonics ----
PIPE = {"G": 418, "A": 470, "B": 528, "C": 587, "D": 627, "E": 705, "F": 783, "g": 836, "a": 940}      # (the Highland chanter's scale, its A near 470 Hz)
def reed(f, n, bright=1.0):
    t = np.arange(n) / SR; y = np.zeros(n)
    for h in range(1, 14): y += np.sin(2 * np.pi * f * h * t + h * 0.7) / (h ** (1.1 / bright))
    return y / 3.0
def pipes(t0, t1, tune, gain=1.0, die=False):
    n = ns(t1 - t0); y = 0.35 * reed(117.5, n, 0.8) + 0.3 * reed(235, n, 0.9) + 0.25 * reed(235 * 1.002, n, 0.9)      # (the drones: bass two octaves under the chanter's A, the tenors one under)
    if tune:
        i = 0; seq = tune * 20
        while i < n:
            for note, d in seq:
                m = min(n - i, ns(d))
                if m <= 0: break
                g = reed(PIPE["g"], min(m, ns(0.035)), 1.3) if m > ns(0.08) else np.zeros(0)      # (a grace note on the high G before each melody note)
                body = reed(PIPE[note], m - len(g), 1.3); seg = np.concatenate([g, body]); y[i:i + m] += 0.55 * seg[:m]; i += m
            else: continue
            break
    a = ns(0.12); env = np.ones(n); env[:a] = np.linspace(0, 1, a); env[-a:] *= np.linspace(1, 0, a)
    if die: env *= np.linspace(1, 0, n) ** 1.6      # (the bag emptying: the drone fades out at its own pitch)
    return y * env * gain
TUNE_MARCH = [("A", 0.18), ("A", 0.09), ("C", 0.27), ("E", 0.27), ("a", 0.36), ("g", 0.18), ("E", 0.27), ("C", 0.27), ("B", 0.36), ("A", 0.54)]      # (a jaunty march figure)
TUNE_SLOW = [("E", 0.5), ("D", 0.25), ("C", 0.5), ("B", 0.25), ("A", 0.75), ("C", 0.5), ("E", 0.75)]      # (a slow lament figure on the hilltop)
PIPE_RUNS = [(16.7, 20.5, TUNE_MARCH, 1.0, False), (37.75, 39.55, TUNE_SLOW, 1.0, False), (40.45, 41.45, None, 0.55, True)]

def ring(t0, t1, f=3100.0):      # (the ringing in the ears after the blast: a thin high tone fading)
    n = ns(t1 - t0); tt = np.arange(n) / SR; return 0.08 * np.sin(2 * np.pi * f * tt) * np.linspace(1, 0, n) ** 2

# every sound on its visible cause (film seconds), shot by shot as film.tsx draws it
CUES = [("blast", 0.0, 0.55, 0.3), ("shing", 0.12, 0.9, -0.1), ("whoosh", 0.5, 0.6, 0.1), ("blast", 0.85, 0.35, -0.4), ("blast", 1.3, 0.35, 0.2),      # s1 frame 1: a far blast with the first word; the draw; the swing; the far guns
        ("tap", 3.40, 0.7, 0.2), ("tap", 3.70, 0.7, 0.2),                                                                                               # s3 the sword's flat on the box
        ("ting", 5.25, 0.35, -0.1),                                                                                                                     # s4 the glint running up the blade
        ("ting", 7.05, 0.45, -0.2),                                                                                                                     # s5 the tap on the empty frog's buckle
        ("whoosh", 11.45, 0.7, -0.4), ("thunk", 11.95, 0.5, 0.4), ("flap", 12.02, 0.6, 0.4),                                                             # s7 the arrow, into the hedge, the bird up
        ("thunk", 15.22, 0.8, 0.0), ("rattle", 15.4, 0.5, 0.0), ("splash", 15.78, 0.9, 0.0),                                                            # s9 the craft grounding, the ramp's chains, its splash
        ("rattle", 20.6, 0.35, -0.3), ("shing", 21.07, 0.9, 0.1),                                                                                         # s12 the pipes set on the crate; the draw
        ("blast", 22.0, 0.7, -0.4), ("blast", 22.3, 0.7, 0.3), ("blast", 22.57, 0.65, 0.0), ("blast", 22.85, 0.7, 0.5),                                 # s13 the shore batteries
        ("blast", 30.95, 0.85, 0.2), ("blast", 32.25, 0.8, -0.3), ("blast", 33.05, 0.75, 0.3),                                                                                       # s17 the mortar flashes
        ("shing", 36.6, 0.6, 0.1), ("thunk", 37.35, 0.45, 0.1),                                                                                         # s19 the sword slid home, the hilt seated
        ("blast", 39.55, 1.0, 0.0),                                                                                                                     # s21 the flash close by
        ("thunk", 42.3, 0.5, 0.4),                                                                                                                      # s23 the searchlight swinging on
        ("crack", 43.12, 0.25, -0.2), ("thunk", 43.36, 0.4, 0.0),                                                                                       # s24 the lights flickering, failing
        ("paper", 44.25, 0.6, 0.0), ("paper", 45.55, 0.4, 0.0), ("paper", 46.65, 0.5, 0.0), ("fall", 47.1, 0.3, 0.0),                                   # s25 the paper opened, lowered, dropped
        ("shing", 49.25, 0.8, -0.1), ("thunk", 49.6, 0.5, -0.1)]                                                                                        # s26 the sword slid home, the hilt seated (the loop: frame 1 draws it)
BEDS = [("wind", 0.0, 4.9, 0.5), ("rumble", 0.0, 4.9, 0.3), ("birds", 4.5, 14.6, 0.4), ("surf", 14.2, 23.45, 0.5), ("wind", 14.2, 23.45, 0.4), ("birds", 23.05, 30.85, 0.4),
        ("wind", 30.45, 39.75, 0.5), ("rumble", 30.45, 41.9, 0.25), ("wind", 41.5, 44.4, 0.45), ("wind", 47.05, 50.2, 0.5), ("rumble", 47.05, 50.2, 0.3)]      # (each bed overlaps the next by 0.2 s: no digital silence at the joins)      # (frame 1's bed runs on past the end: no dip at the loop's seam)
MUSIC_OUT = (30.6, 41.9)      # (the music drops at the mortar and comes back after the knock-out)

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "young", "partner")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": v["id"], "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses if np.any(buses[k]))
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1941, "cues": [{"k": k, "f": int(round(t * FPS)), "g": g, "p": p} for k, t, g, p in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    pp = np.zeros(N)
    for t0, t1, tune, g, die in PIPE_RUNS: y = pipes(t0, t1, tune, g, die); i0 = ns(t0); pp[i0:i0 + len(y)] += y[: max(0, N - i0)]
    y = ring(39.65, 40.45); pp[ns(39.65):ns(39.65) + len(y)] += y * 4
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("shanty", DUR, lines)[:, :N]
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    env = np.ones(N); a0, a1 = ns(MUSIC_OUT[0]), ns(MUSIC_OUT[1]); f = ns(0.4); env[a0:a1] = 0; env[a0 - f:a0] = np.linspace(1, 0, f); env[a1:a1 + f] = np.linspace(0, 1, f)
    m = m * env; mg = dbg(-16 - integrated(m) - 18)
    pip = st(pp) * dbg(-16 - integrated(st(pp)) - 7)
    x = bus * dbg(-11) + m * mg + pip + st(voice)
    for _ in range(3):
        cur = integrated(x); x = x * (dbg(min(-14 - cur, 12)) if np.isfinite(cur) else 1.0); x = np.tanh(x / 0.82) * 0.82
    tp = true_peak(x); x = x * (dbg(-1 - tp) if tp > -1 else 1.0)
    mix = x[:, : ns(DUR)]
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/mad-jack.wav"; write_wav(out, mix); os.makedirs("out/madjack", exist_ok=True)
    json.dump({"voices": placed, "cues": spec["cues"], "beds": spec["beds"], "pipes": [list(r[:2]) for r in PIPE_RUNS], "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/madjack/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
