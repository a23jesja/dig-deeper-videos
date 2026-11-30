# The sound of Short 4, Castle Itter (Tyrol, May 1945; Emu look; built from audio/bakers_emu_audio.py, which stays as it is): the recorded
# voices (voice/castle-itter: George narrates, Daniel the elderly prisoner, Will the young GI) on the timeline; our own sounds (craft_sfx.py)
# on the frames where their causes happen in src/videos/itterEmu/film.tsx (a crack on frame 1 with the first word, for the hook); wind, street,
# engine and fire beds under their shots; the "roman" piece under the voice, cut away while the major's cap lies on the stones (s17, s17b).
# No footsteps, no creaks. Voices at -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/itter_emu_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, place, pan, integrated, true_peak, write_wav, st  # noqa: E402

FPS, DUR = 30, 52.6
TL = json.load(open("voice/castle-itter/timeline.json"))["voices"]
WHO = {"n": "narrator", "d": "elder", "w": "young"}

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/castle-itter/{name}/pick.json")); a = decode(f"voice/castle-itter/{name}/take{p['take']}.mp3")
    a = a[: min(len(a), int((p["words"][-1]["b"] + 0.25) * SR))].copy(); fo = min(len(a), int(0.08 * SR)); a[-fo:] *= np.linspace(1, 0, fo)
    return a, p["line"]
# every sound on its visible cause (film seconds): see film.tsx shot by shot
CUES = [("crack", 0.0, 0.9, 0.3), ("crack", 0.44, 0.8, -0.3), ("crack", 0.85, 0.8, 0.3),                       # s1a/s1b the rounds striking the stone
        ("crack", 1.53, 0.7, -0.2), ("crack", 2.43, 0.7, 0.2), ("crack", 3.23, 0.7, -0.2),                    # s2 the strikes on the sill
        ("rattle", 10.45, 0.0, 0.3),                                                                            # s5 the keys swaying (v8: no keys; kept at gain 0 so every later sound draws the same random numbers)
        ("flap", 12.1, 0.5, -0.2), ("flap", 13.2, 0.5, -0.2),                                                  # s6 the white flag
        ("thunk", 19.75, 0.7, 0.1),                                                                             # s9 the hatch
        ("crack", 23.32, 0.0, 0.0), ("fall", 23.4, 0.0, 0.0),                                                  # s11 the strike, the stone falling (v8: gain 0, replaced below)
        ("blast", 27.72, 0.0, -0.4), ("blast", 28.22, 0.0, 0.0), ("fall", 28.3, 0.0, 0.0),                    # s13 the 88 far off, its strike (v8: gain 0, replaced below)
        ("blast", 29.25, 0.9, 0.1), ("thunk", 29.35, 0.6, 0.1),                                                # s14 the Sherman hit, the hatch
        ("crack", 31.25, 0.4, -0.3), ("crack", 31.5, 0.4, 0.3), ("crack", 31.8, 0.4, 0.0), ("crack", 32.05, 0.4, -0.3),   # s15a rifles from the windows
        ("crack", 32.48, 0.7, 0.0),                                                                             # s15b the pane struck and cracking
        ("thunk", 38.2, 0.0, 0.0),                                                                              # s18 the box's lid (v8: no box; gain 0)
        ("blast", 43.3, 0.45, -0.2), ("blast", 44.1, 0.45, 0.1), ("blast", 44.9, 0.45, 0.2),                   # s20 the relief tanks' guns
        ("tear", 47.4, 0.8, -0.2),                                                                              # s22 the calendar's page
        ("crack", 50.1, 0.6, 0.3), ("crack", 50.4, 0.6, -0.3), ("crack", 51.2, 0.6, 0.3), ("crack", 51.5, 0.6, -0.3), ("crack", 52.2, 0.6, 0.3)]   # s23 the pistols fired upward
BEDS = [("wind", 3.7, 12.0, 0.6), ("street", 11.8, 16.4, 0.7), ("rumble", 16.4, 21.0, 0.6), ("fire", 29.4, 31.1, 0.6), ("wind", 33.2, 37.9, 0.5), ("rumble", 42.8, 46.6, 0.7), ("fire", 46.6, 49.5, 0.0)]      # (v8: the wreck no longer burns on 7 MAI: gain 0)
# v8 (the reviewer's film decision on v7): the new causes' sounds, on their own bus with its own seed, so the v7 sounds above keep their exact
#  random draws; the v7 loudness gains are kept, so the unchanged shots sound as they did
BEDS_V8 = [("rumble", 9.7, 11.8, 0.6), ("wind", 46.6, 49.5, 0.35)]      # (s5 the truck's engine; s22 wind where the fire was)
CUES_V8 = [("thunk", 10.02, 0.35, 0.0), ("thunk", 10.65, 0.4, 0.0), ("flap", 11.57, 0.3, 0.1),      # s5 the wheels over the threshold, the cap landing
           ("thunk", 12.4, 0.3, 0.0),                                                                  # s6 the car stopping
           ("crack", 22.78, 0.45, 0.1), ("crack", 22.88, 0.75, 0.0), ("crack", 23.35, 0.45, -0.3), ("crack", 23.45, 0.75, -0.1),
           ("crack", 23.85, 0.45, 0.3), ("crack", 23.95, 0.75, 0.1), ("crack", 24.45, 0.45, 0.1), ("crack", 24.55, 0.75, 0.0),      # s11 each rifle, then its strike on the sill
           ("blast", 28.02, 0.7, -0.3),                                                                # s13 the 88 firing
           ("rattle", 39.0, 0.35, 0.1),                                                                # s18 the clip shaken
           ("blast", 43.5, 0.3, 0.4), ("blast", 44.3, 0.3, 0.4), ("blast", 45.1, 0.3, 0.4)]           # s20 the shells bursting in the pines
V7_GAIN = {("rattle", 10.45): 0.6, ("crack", 23.32): 0.8, ("fall", 23.4): 0.6, ("blast", 27.72): 0.35, ("blast", 28.22): 0.8, ("fall", 28.3): 0.6, ("thunk", 38.2): 0.5, ("fire", 46.6): 0.4}      # (the v7 gains of the sounds now at 0: v7's loudness gains are measured on v7's own mix)
SILENT = (35.6, 37.9)      # (s17, s17b: the music drops out while the cap lies there)

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "elder", "young")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": v["id"], "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses)
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1945, "cues": [{"k": k, "f": int(round(t * FPS)), "g": g, "p": p} for k, t, g, p in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    spec8 = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1946, "cues": [{"k": k, "f": int(round(t * FPS)), "g": g, "p": p} for k, t, g, p in CUES_V8], "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS_V8]}
    bus8 = fx.effects(spec8)[:, :N]
    if bus8.shape[1] < N: bus8 = np.pad(bus8, ((0, 0), (0, N - bus8.shape[1])))
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("roman", DUR, lines)[:, :N]
    a0, a1 = int(SILENT[0] * SR), int(SILENT[1] * SR); fade = int(0.25 * SR); env = np.ones(m.shape[1]); env[a0:a1] = 0.0; env[max(0, a0 - fade):a0] = np.linspace(1, 0, a0 - max(0, a0 - fade)); env[a1:a1 + fade] = np.linspace(0, 1, len(env[a1:a1 + fade])); m = m * env
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    extra = np.zeros(N)
    mg = dbg(-16 - integrated(m) - 18)
    def level(x, gains=None):      # (the loudness passes; with gains given (v7's) the same gains are applied, so the unchanged shots stay the same)
        out = []
        for i in range(3):
            cur = integrated(x); gn = gains[i] if gains else (dbg(min(-14 - cur, 12)) if np.isfinite(cur) else 1.0); out.append(gn); x = x * gn; x = np.tanh(x / 0.82) * 0.82
        tp = true_peak(x); gn = gains[3] if gains else (dbg(-1 - tp) if tp > -1 else 1.0); out.append(gn); return x * gn, out
    spec7 = {**spec, "cues": [{"k": k, "f": int(round(t * FPS)), "g": V7_GAIN.get((k, t), g), "p": p} for k, t, g, p in CUES], "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": V7_GAIN.get((k, a), g)} for k, a, b, g in BEDS]}
    bus7 = fx.effects(spec7)[:, :N]
    if bus7.shape[1] < N: bus7 = np.pad(bus7, ((0, 0), (0, N - bus7.shape[1])))
    _, g7 = level(bus7 * dbg(-11) + m * mg + st(voice) + st(extra) * dbg(-6))      # (v7's own mix, for its gains)
    mix, _ = level((bus + bus8) * dbg(-11) + m * mg + st(voice) + st(extra) * dbg(-6), g7)
    mix = mix[:, : ns(DUR)]
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/itter-emu.wav"; write_wav(out, mix); os.makedirs("out/itr", exist_ok=True)
    json.dump({"voices": placed, "cues": spec["cues"], "beds": spec["beds"], "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/itr/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
