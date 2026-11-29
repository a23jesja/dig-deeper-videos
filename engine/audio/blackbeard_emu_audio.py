# The sound of Short 2, Blackbeard at Charleston (Emu look, 29 Nov; a copy of audio/roberts_emu_audio.py, which stays as it is): the recorded
# voices (voice/blackbeard-charleston: George narrates, Daniel is the governor, Will the young pirate) placed on the timeline, our own
# synthesised sounds (craft_sfx.py) on the frames where their causes happen in src/videos/blackbeardEmu/film.tsx, the sea under the ship's
# shots (not in the governor's office), gulls and the townsfolk's alarm where they are seen, and the "shanty" piece (film_music.py) under the
# voice. No footsteps, no creaks, nothing low or buzzing. Voices at -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/blackbeard_emu_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, place, pan, integrated, true_peak, write_wav, st  # noqa: E402

FPS, DUR = 30, 35.2
TL = json.load(open("voice/blackbeard-charleston/timeline.json"))["voices"]
WHO = {"n": "narrator", "d": "governor", "w": "young"}

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/blackbeard-charleston/{name}/pick.json")); a = decode(f"voice/blackbeard-charleston/{name}/take{p['take']}.mp3")
    a = a[: min(len(a), int((p["words"][-1]["b"] + 0.25) * SR))].copy(); fo = min(len(a), int(0.08 * SR)); a[-fo:] *= np.linspace(1, 0, fo)
    return a, p["line"]
# every sound on its visible cause (film seconds): see film.tsx shot by shot
CUES = [("whoosh", 0.05, 0.9, 0.3),                                                               # s1 his arm flung at the town
        ("thud", 1.56, 1.2, 0.2), ("whoosh", 1.58, 0.6, 0.3),                                     # s2 the cannon runs out, its puff
        ("snap", 2.5, 0.8, 0.3), ("sniff", 2.62, 1.0, 0.1),                                        # s3 the cork pops; he sniffs
        ("tap", 4.14, 0.8, -0.3), ("tap", 4.42, 0.8, -0.1), ("tap", 4.7, 0.8, 0.1), ("tap", 4.98, 0.8, 0.3),   # s4 the four tokens set down
        ("whoosh", 7.02, 0.6, -0.4), ("whoosh", 7.62, 0.6, -0.4),                                 # s6 the sun crosses, twice
        ("scratch", 8.65, 1.0, 0.1),                                                               # s7 the chalk mark
        ("blast", 9.55, 1.0, -0.2), ("splash", 9.72, 0.5, -0.4),                                  # s8 the warning shot, its splash far off
        ("flap", 10.42, 0.7, -0.1), ("flap", 10.66, 0.6, -0.1),                                   # s9 the white flag runs up
        ("whoosh", 11.27, 0.7, -0.2), ("whoosh", 11.35, 0.7, 0.2), ("thunk", 11.57, 0.9, -0.2), ("thunk", 11.65, 0.9, 0.2), ("rope", 11.72, 0.7, 0.0),   # s10 the hooks thrown, they bite, the ropes taut
        ("whoosh", 11.9, 0.6, 0.0),                                                                # s11 the lad spins round
        ("thud", 14.32, 1.1, 0.0),                                                                 # s13 he sits down hard on the coil
        ("scratch", 15.5, 0.8, 0.0), ("thunk", 16.02, 1.0, 0.1), ("paper", 16.12, 0.9, 0.0),      # s14 the quill, the seal, the note rolled
        ("rope", 16.7, 0.6, 0.1),                                                                  # s15 the net lowered
        ("paper", 17.65, 1.0, 0.0),                                                                # s16 the note unrolled
        ("shing", 21.55, 1.0, 0.2),                                                                # s18 the cutlass half-drawn
        ("snap", 23.02, 0.7, -0.3), ("whoosh", 23.04, 0.5, -0.3),                                 # s19 the match flares
        ("thud", 24.1, 1.3, 0.1),                                                                  # s20 his fist on the desk
        ("rope", 25.05, 0.7, 0.0), ("thud", 25.75, 1.2, 0.0),                                     # s21 the chest hauled up, it lands
        ("rope", 26.3, 0.6, 0.1),                                                                  # s22 the net lowered
        ("sack", 27.95, 0.8, -0.3), ("sack", 28.3, 0.8, -0.1), ("sack", 28.65, 0.8, 0.1), ("sack", 29.0, 0.8, 0.3),   # s23 the sacks passed on
        ("thunk", 29.7, 0.9, 0.1), ("coin", 29.9, 1.0, 0.1), ("ting", 30.4, 0.6, 0.3),           # s24 the strongbox opened, coins, the glint
        ("whoosh", 31.15, 0.5, 0.0),                                                               # s25 the hat put on
        ("thunk", 32.7, 0.9, -0.1), ("rattle", 32.75, 0.5, -0.1),                                 # s26 the chest's lid, its bottles
        ("snap", 33.7, 0.8, 0.3), ("sniff", 33.82, 1.0, 0.1), ("whoosh", 34.15, 0.6, 0.0)]      # s27 the cork, the sniff, the matches puff
BEDS = [("sea", 0.0, 17.5, 0.8), ("sea", 21.4, 23.85, 0.8), ("sea", 25.0, DUR, 0.8), ("birds", 0.0, 3.8, 0.6), ("crowd", 5.5, 7.0, 0.6)]

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "governor", "young")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": v["id"], "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses)
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1718, "cues": [{"k": k, "f": int(round(t * FPS)), "g": g, "p": p} for k, t, g, p in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("shanty", DUR, lines)[:, :N]
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    mix = bus * dbg(-11) + m * dbg(-16 - integrated(m) - 18) + st(voice)
    for _ in range(3):
        cur = integrated(mix)
        if np.isfinite(cur): mix = mix * dbg(min(-14 - cur, 12))
        mix = np.tanh(mix / 0.82) * 0.82
    tp = true_peak(mix)
    if tp > -1: mix = mix * dbg(-1 - tp)
    mix = mix[:, : ns(DUR)]
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/blackbeard-emu.wav"; write_wav(out, mix); os.makedirs("out/bemu", exist_ok=True)
    json.dump({"voices": placed, "cues": spec["cues"], "beds": spec["beds"], "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/bemu/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
