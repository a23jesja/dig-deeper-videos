# The sound of the Ghost Army (batch 2, Short 2; Emu look; built from audio/pig_war_audio.py, which stays as it is): the recorded voices
# (voice/ghost-army: George narrates, Will the GI) on the timeline; our own sounds (craft_sfx.py) on the frames where their causes happen in
# src/videos/ghostArmy/film.tsx (the poke's squelch on frame 1 with the first word, for the hook); beds under their shots; the "shanty" piece
# under the voice. No footsteps, no creaks. Voices at -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/ghost_army_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS, DUR = 30, 51.9
TL = json.load(open("voice/ghost-army/timeline.json"))["voices"]
WHO = {"n": "narrator", "w": "young"}

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/ghost-army/{name}/pick.json")); a = decode(f"voice/ghost-army/{name}/take{p['take']}.mp3")
    a = a[: min(len(a), int((p["words"][-1]["b"] + 0.25) * SR))].copy(); fo = min(len(a), int(0.08 * SR)); a[-fo:] *= np.linspace(1, 0, fo)
    return a, p["line"]
# every sound on its visible cause (film seconds), shot by shot as film.tsx draws it
CUES = [("squelch", 0.0, 1.0, 0.2), ("tap", 0.05, 0.4, 0.2),                                                          # s1 the poke: the rubber squelches (frame 1: the hook's hit)
        ("paper", 2.2, 0.6, 0.0), ("thunk", 2.78, 0.8, 0.0),                                                                # s2 the folder, the stamp coming down
        ("scratch", 6.1, 0.5, -0.2), ("scratch", 6.6, 0.5, -0.2), ("scratch", 7.1, 0.5, -0.2),                               # s4 the brush strokes
        ("spray", 8.6, 0.7, 0.2), ("spray", 9.85, 0.6, -0.2), ("spray", 10.3, 0.6, 0.3),                                     # s5 air into the tank, the truck, the plane
        ("whoosh", 11.3, 0.7, -0.4), ("whoosh", 12.1, 0.6, 0.4),                                                             # s6 the plane passing over
        ("thunk", 21.0, 0.6, 0.3),                                                                                           # s10 the half-track stopping
        ("rattle", 23.0, 0.35, 0.2), ("flap", 23.25, 0.6, 0.3), ("flap", 23.45, 0.5, 0.4),                                   # s11 the far shutter, the birds
        ("tap", 24.8, 0.6, 0.1), ("tap", 25.7, 0.6, 0.1),                                                                    # s12 the dial turned
        ("paper", 27.7, 0.4, 0.3),                                                                                           # s13 the spy's newspaper
        ("tap", 30.88, 0.7, -0.1), ("tap", 31.48, 0.7, -0.1), ("tap", 32.08, 0.7, -0.1),                                     # s14 each balloon token set down
        ("thunk", 32.8, 0.35, -0.3), ("thunk", 33.6, 0.35, 0.3),                                                             # s15 the far flashes, faint
        ("squelch", 34.8, 0.9, -0.1),                                                                                        # s16 the pat: the tank dents and squeaks
        ("tap", 36.3, 0.4, 0.2), ("tap", 36.7, 0.4, 0.2), ("tap", 37.1, 0.4, 0.2), ("paper", 37.5, 0.4, 0.2),                # s17 the dabs through the stencil, the stencil lifted
        ("spray", 38.3, 0.5, -0.2), ("thunk", 38.0, 0.3, 0.3),                                                               # s18 one more tank swelling; a far flash
        ("blast", 39.9, 0.8, -0.2), ("spray", 40.2, 0.7, 0.1),                                                               # s19 the shell; the hiss as the tank sags
        ("scratch", 44.0, 0.5, 0.2), ("scratch", 44.3, 0.5, 0.2), ("scratch", 44.6, 0.5, 0.2),                             # s21 the quill drawing the arrow
        ("thunk", 47.78, 0.8, 0.0), ("paper", 48.6, 0.5, 0.1), ("thunk", 49.15, 0.5, 0.1),                                   # s23 the stamp, the label flipping, the drawer pulled
        ("squelch", 50.2, 1.0, 0.2), ("tap", 50.25, 0.4, 0.2)]                                                               # s24 the poke again (the loop)
BEDS = [("birds", 0.0, 2.07, 0.4), ("wind", 2.07, 5.97, 0.5), ("birds", 5.97, 11.0, 0.4), ("rumble", 8.25, 10.95, 0.4), ("birds", 13.11, 20.2, 0.4),
        ("rumble", 21.3, 22.54, 0.55), ("wind", 22.54, 24.64, 0.6), ("crowd", 26.68, 29.88, 0.25), ("rumble", 32.3, 34.41, 0.45), ("wind", 34.41, 41.61, 0.45),
        ("rumble", 38.9, 39.65, 0.4), ("lap", 41.61, 43.59, 0.6), ("rumble", 45.07, 47.03, 0.45), ("birds", 49.66, 52.4, 0.9), ("wind", 49.66, 52.4, 0.6)]      # (frame 1's bed runs on past the end: no dip at the loop's seam)

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "young")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": v["id"], "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses)
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1944, "cues": [{"k": k, "f": int(round(t * FPS)), "g": g, "p": p} for k, t, g, p in CUES],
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
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/ghost-army.wav"; write_wav(out, mix); os.makedirs("out/ghost", exist_ok=True)
    json.dump({"voices": placed, "cues": spec["cues"], "beds": spec["beds"], "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/ghost/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
