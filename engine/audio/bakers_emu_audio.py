# The sound of Short 3, the bakers' trapdoor table (London 1327, Emu look; a copy of audio/blackbeard_emu_audio.py, which stays as it is): the
# recorded voices (voice/bakers-1327: George narrates and is Sir Digsworth, Daniel the baker, Will the servant boy) on the timeline; our own
# sounds (craft_sfx.py) on the frames where their causes happen in src/videos/bakersEmu/film.tsx; the oven's fire under the bakehouse, the
# street under the street; a whistle only while the baker's lips are pursed (s4); the Vespers bell at the end of the whole day (s20); the
# "shanty" piece under the voice. No footsteps, no creaks. Voices at -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/bakers_emu_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, place, pan, integrated, true_peak, write_wav, st  # noqa: E402

FPS, DUR = 30, 45.45
TL = json.load(open("voice/bakers-1327/timeline.json"))["voices"]
WHO = {"n": "narrator", "s": "narrator", "d": "baker", "w": "young"}

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/bakers-1327/{name}/pick.json")); a = decode(f"voice/bakers-1327/{name}/take{p['take']}.mp3")
    a = a[: min(len(a), int((p["words"][-1]["b"] + 0.25) * SR))].copy(); fo = min(len(a), int(0.08 * SR)); a[-fo:] *= np.linspace(1, 0, fo)
    return a, p["line"]
# every sound on its visible cause (film seconds): see film.tsx shot by shot
CUES = [("scratch", 0.03, 0.5, 0.2), ("tap", 1.6, 0.6, -0.2),                                      # s1 the little door slid open; the piece dropped in the basket
        ("thunk", 3.05, 0.9, -0.4),                                                                  # s2 the door swung open against the wall
        ("scratch", 5.2, 0.6, -0.3),                                                                 # s3 the peel drawn out of the oven
        ("squelch", 8.8, 0.8, 0.0),                                                                  # s4 the dough lands on the table
        ("squelch", 10.66, 1.1, 0.0), ("whoosh", 10.68, 0.4, 0.0),                                  # s5 the slap; the flour puffs
        ("whoosh", 13.05, 0.5, 0.2),                                                                 # s7 the cloth lifted
        ("scratch", 15.98, 0.5, 0.2), ("tap", 17.33, 0.6, -0.2), ("tap", 18.23, 0.6, -0.2),        # s8 the door slid; the two pieces dropped in the basket
        ("tap", 18.47, 0.7, 0.0), ("tap", 19.13, 0.7, 0.0),                                         # s9 the pats
        ("scratch", 20.32, 0.4, 0.2),                                                                # s10 the door slid a crack
        ("ting", 21.72, 0.7, 0.2),                                                                   # s11 the monocle drops on its chain
        ("thunk", 23.16, 1.2, -0.4),                                                                 # s12 the door flung open against the wall
        ("whoosh", 24.1, 0.7, 0.3),                                                                  # s13 the cloth whipped up
        ("thud", 26.5, 1.1, 0.2),                                                                    # s14 the ninth table on the cart
        ("flap", 31.0, 0.8, 0.3), ("flap", 31.95, 0.8, -0.2),                                       # s16 the pigeon lands; it flies off
        ("tap", 36.8, 0.6, 0.1), ("tap", 37.0, 0.6, 0.1),                                           # s19 the finger taps the entry
        ("thud", 40.72, 1.3, 0.0)]                                                                   # s21 the gate shut
BEDS = [("fire", 0.0, 20.95, 0.6), ("fire", 22.85, 25.0, 0.6), ("fire", 41.3, DUR, 0.6), ("street", 20.95, 22.85, 0.7), ("street", 25.0, 35.15, 0.7), ("street", 37.0, 41.3, 0.7), ("crowd", 27.45, 30.95, 0.35)]
WHISTLES = [(8.85, 10.12), (22.85, 23.14)]      # (the baker's lips pursed, expr "whistle": s4 from 1.4 s; s12 until he freezes at 0.3 s)
BELL = 39.05              # (s20: the Vespers bell from St Paul's, in the picture, at the day's end)

def whistle(a, b):
    t = np.arange(int((b - a) * SR)) / SR; notes = [784, 880, 988, 880, 784, 659]; seg = len(t) // len(notes); f = np.concatenate([np.full(seg, n, float) for n in notes] + [np.full(len(t) - seg * len(notes), notes[-1], float)])
    f = f * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * t)); ph = 2 * np.pi * np.cumsum(f) / SR; env = np.minimum(1, t / 0.05) * np.minimum(1, (len(t) / SR - t) / 0.1)
    return 0.25 * np.sin(ph) * env + 0.01 * np.random.default_rng(1327).standard_normal(len(t)) * env
def bell(dur=2.4):
    t = np.arange(int(dur * SR)) / SR; out = np.zeros(len(t))
    for fr, amp, dec in ((392, 1.0, 1.6), (784, 0.5, 1.0), (933, 0.35, 0.8), (1176, 0.25, 0.6), (196, 0.4, 2.0)): out += amp * np.sin(2 * np.pi * fr * t) * np.exp(-t / dec)
    return 0.2 * out * np.minimum(1, t / 0.005)

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "baker", "young")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": v["id"], "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses)
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1327, "cues": [{"k": k, "f": int(round(t * FPS)), "g": g, "p": p} for k, t, g, p in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("shanty", DUR, lines)[:, :N]
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    extra = np.zeros(N)
    for wa, wb in WHISTLES: w = whistle(wa, wb); i0 = int(wa * SR); extra[i0:i0 + len(w)] += w[: max(0, N - i0)]
    bl = bell(); j0 = int(BELL * SR); extra[j0:j0 + len(bl)] += bl[: max(0, N - j0)]
    mix = bus * dbg(-11) + m * dbg(-16 - integrated(m) - 18) + st(voice) + st(extra) * dbg(-6)
    for _ in range(3):
        cur = integrated(mix)
        if np.isfinite(cur): mix = mix * dbg(min(-14 - cur, 12))
        mix = np.tanh(mix / 0.82) * 0.82
    tp = true_peak(mix)
    if tp > -1: mix = mix * dbg(-1 - tp)
    mix = mix[:, : ns(DUR)]
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/bakers-emu.wav"; write_wav(out, mix); os.makedirs("out/bkr", exist_ok=True)
    json.dump({"voices": placed, "cues": spec["cues"], "beds": spec["beds"], "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/bkr/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
