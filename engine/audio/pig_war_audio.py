# The sound of the Pig War (batch 2, Short 1; Emu look; built from audio/itter_emu_audio.py, which stays as it is): the recorded voices
# (voice/pig-war: George narrates, Daniel the farmer's "...Oops.", Will the young soldier) on the timeline; our own sounds (craft_sfx.py) on
# the frames where their causes happen in src/videos/pigWar/film.tsx (the pig's munch on frame 1 with the first word, for the hook); birds,
# sea, wind and flag beds under their shots; the "shanty" piece under the voice. No footsteps, no creaks.
# Voices at -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/pig_war_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS, DUR = 30, 51.0
TL = json.load(open("voice/pig-war/timeline.json"))["voices"]
WHO = {"n": "narrator", "d": "farmer", "w": "young"}

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/pig-war/{name}/pick.json")); a = decode(f"voice/pig-war/{name}/take{p['take']}.mp3")
    a = a[: min(len(a), int((p["words"][-1]["b"] + 0.25) * SR))].copy(); fo = min(len(a), int(0.08 * SR)); a[-fo:] *= np.linspace(1, 0, fo)
    return a, p["line"]
# every sound on its visible cause (film seconds), shot by shot as film.tsx draws it
CUES = [("munch", 0.0, 0.9, -0.2), ("munch", 0.62, 0.6, -0.2), ("munch", 1.25, 0.6, -0.2), ("munch", 1.87, 0.6, -0.2),        # s1 the pig chewing (frame 1: the hook's hit)
        ("thunk", 0.72, 0.25, 0.4), ("thunk", 1.22, 0.25, 0.4),                                                                  # s1 the frigate far off: ports, guns
        ("tap", 2.95, 0.7, 0.3), ("tap", 3.95, 0.7, -0.3), ("tap", 4.12, 0.8, 0.0), ("thunk", 4.6, 0.5, 0.0),                    # s2 the tokens set down, the bump, the US one tipping over
        ("whoosh", 5.85, 0.35, -0.3),                                                                                             # s3 the top hat jumping
        ("whoosh", 8.55, 0.4, -0.2),                                                                                              # s4 the farmer's flung arm
        ("munch", 9.4, 0.7, 0.2), ("munch", 9.98, 0.6, 0.2), ("munch", 10.4, 0.5, 0.2),                                          # s5 the stuffed pig chewing
        ("crack", 11.0, 1.0, 0.3), ("whoosh", 11.08, 0.5, -0.3),                                                                  # s6 the shot at the window, the potato flying
        ("rope", 13.92, 0.4, 0.2),                                                                                                # s8 the halyard hauled
        ("paper", 15.85, 0.6, -0.3), ("tap", 16.5, 0.6, -0.3), ("tap", 17.0, 0.6, -0.3),                                          # s9 the bill held up and tapped
        ("whoosh", 19.4, 0.35, -0.3),                                                                                             # s10 the top hat jumping
        ("rattle", 20.2, 0.6, 0.2), ("spray", 20.75, 0.5, -0.4), ("spray", 21.25, 0.5, 0.4), ("spray", 21.45, 0.45, -0.4),     # s11 the handcuffs; steam from his ears
        ("scratch", 23.45, 0.6, 0.2), ("scratch", 23.8, 0.6, 0.2), ("scratch", 24.15, 0.6, 0.2),                                 # s13 the chalk
        ("thunk", 25.3, 0.6, -0.2), ("thunk", 25.6, 0.6, 0.0), ("thunk", 25.9, 0.6, 0.2), ("thunk", 26.2, 0.7, 0.0),             # s14 the port lids banging open, the guns run out
        ("scratch", 26.75, 0.45, -0.3), ("scratch", 27.05, 0.45, 0.2), ("scratch", 27.4, 0.45, -0.1), ("scratch", 27.7, 0.45, 0.3), ("scratch", 28.0, 0.45, -0.2), ("scratch", 28.3, 0.45, 0.25),    # s15 each spade biting
        ("sack", 27.35, 0.45, -0.3), ("sack", 27.65, 0.45, 0.2), ("sack", 28.0, 0.45, -0.1), ("sack", 28.3, 0.45, 0.3), ("sack", 28.6, 0.45, -0.2), ("sack", 28.9, 0.45, 0.25),            # s15 each spadeful landing on the wall's face
        ("thunk", 29.45, 0.7, -0.2),                                                                                              # s16 the cannon stopping
        ("scratch", 30.05, 0.5, 0.2), ("scratch", 30.5, 0.6, 0.2), ("scratch", 30.85, 0.6, 0.2),                                 # s17 the wipe, the chalk
        ("paper", 34.75, 0.6, 0.0),                                                                                               # s20 the dispatch raised
        ("tap", 37.6, 0.6, 0.2), ("tap", 37.85, 0.6, 0.2),                                                                        # s21 the thumb on the pig
        ("thunk", 43.2, 0.8, 0.1),                                                                                                # s24 the seal pressed
        ("scratch", 44.75, 0.5, -0.1), ("scratch", 45.1, 0.5, -0.1), ("tap", 45.8, 0.5, 0.2),                                    # s25 the quill, the token taken
        ("rope", 46.72, 0.4, 0.3),                                                                                                # s26 the halyard
        ("tap", 48.0, 0.35, 0.1), ("tap", 48.35, 0.3, 0.05), ("tap", 48.65, 0.25, 0.0),                                           # s27 the potato rolling to a stop
        ("munch", 49.45, 0.7, -0.2), ("munch", 50.07, 0.6, -0.2), ("munch", 50.62, 0.8, -0.2), ("munch", 50.84, 0.9, -0.2)]      # (chewing right to the last frame: the loop has no quiet gap)                                    # s28 the pig chewing again (the loop)
BEDS = [("birds", 0.0, 2.25, 0.35), ("sea", 0.0, 2.25, 0.3), ("birds", 4.9, 13.2, 0.4), ("flap", 13.9, 15.6, 0.5), ("birds", 15.6, 21.75, 0.3),
        ("sea", 21.75, 23.3, 0.6), ("rumble", 21.75, 23.3, 0.35), ("sea", 24.75, 26.6, 0.6), ("rumble", 28.7, 29.6, 0.45), ("sea", 33.4, 34.6, 0.6),
        ("wind", 38.3, 39.9, 0.6), ("birds", 39.9, 41.5, 0.4), ("flap", 46.6, 47.95, 0.45), ("lap", 46.6, 47.95, 0.5), ("birds", 47.95, 51.8, 0.8), ("sea", 49.4, 51.8, 1.3)]      # (the beds run on past the end, so they do not fade inside the last second: no dip at the loop)      # (s28 has frame 1's beds, so the loop's seam carries the same sea and birds)

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "farmer", "young")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": v["id"], "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses)
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1859, "cues": [{"k": k, "f": int(round(t * FPS)), "g": g, "p": p} for k, t, g, p in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("shanty", DUR, lines)[:, :N]
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    mg = dbg(-16 - integrated(m) - 18)
    x = bus * dbg(-11) + m * mg + st(voice)
    for _ in range(3):
        cur = integrated(x); x = x * (dbg(min(-14 - cur, 12)) if np.isfinite(cur) else 1.0); x = np.tanh(x / 0.82) * 0.82
    tp = true_peak(x); x = x * (dbg(-1 - tp) if tp > -1 else 1.0)
    mix = x[:, : ns(DUR)]
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/pig-war.wav"; write_wav(out, mix); os.makedirs("out/pig", exist_ok=True)
    json.dump({"voices": placed, "cues": spec["cues"], "beds": spec["beds"], "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/pig/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
