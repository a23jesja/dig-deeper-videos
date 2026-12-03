# The sound of the Defenestration of Prague 1618 in the Emu look (built from audio/moon_hoax_audio.py, which stays as it is): the picked takes
# of 3 Dec (voice/prague-1618: George the narrator, Will the young noble, Daniel the older noble) on voice/prague-1618/timeline.json (each
# take from just before its first word to a little after its last); our own sounds on the frames where their causes happen in
# src/videos/prague1618/film.tsx. Made here: the bell in the courtyard's tower (s18, one stroke at each end of its swing). From craft_sfx:
# a rush of air for each falling man and nothing where he would land (whoosh), his cloak (flap), the shutters against the wall (thunk), papers
# (paper), the ledger (book), the pigeons (flap), the decree shaken (paper) and the steam from the reader's ears (spray), the banner hauled up
# (rope, flap), the door breaking (smash, crack) and its pieces on the floor (thunk), the press (thunk), copies slapped on their stacks (book),
# the tokens on the map (tap, thunk), the field guns (blast), the milestone's years (tap), the castle under fire at night (blast, far off). Beds: wind, birds, a murmur of people, a low rumble, a fire far off. No footsteps, no scuffs, no creaks,
# and no thud anywhere: the film has no landing. The "roman" piece under the voice, lower through the two suspense shots and the empty village.
# Each voice at -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/prague_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS = 30
TLJ = json.load(open("voice/prague-1618/timeline.json", encoding="utf8")); TL = TLJ["voices"]; DUR = TLJ["end"]
SH = {q["id"]: q["t0"] for q in json.load(open("src/videos/prague1618/shots.json", encoding="utf8"))["shots"] if q["t0"] < 90}      # (each shot's start: the cues below are written as shot + seconds into it)
at = lambda s, t: round(SH[s] + t, 3)

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(v):
    a = decode(f"voice/prague-1618/{v['id']}/take{v['take']}.mp3"); a0 = max(0, int((v["on"] - 0.004) * SR)); a1 = min(len(a), int((v["off"] + 0.12) * SR)); a = a[a0:a1].copy()
    fi = min(len(a), int(0.01 * SR)); a[:fi] *= np.linspace(0, 1, fi); fo = min(len(a), int(0.06 * SR)); a[-fo:] *= np.linspace(1, 0, fo); return a

def bell(f0=330.0, dur=1.5):
    """one stroke of a tower bell: a hum, a strike tone and the partials above it, each dying at its own rate"""
    n = ns(dur); t = np.arange(n) / SR; y = np.zeros(n)
    for k, a, d in ((0.5, 0.5, 1.2), (1.0, 1.0, 1.6), (1.19, 0.6, 2.2), (1.5, 0.45, 2.8), (2.0, 0.5, 3.4), (2.51, 0.25, 4.5), (3.01, 0.18, 6.0)):
        y += a * np.sin(2 * np.pi * f0 * k * t) * np.exp(-d * t)
    return np.tanh(0.4 * y * np.minimum(1, t / 0.004)) * 0.5
# (start s, the made sound, gain dB) on the frames of their causes in film.tsx: the bell swings at 5.2 rad/s, a stroke at each end of the swing
MADE = [(at("s18", 0.3 + 0.604 * k), lambda: bell(), -9) for k in range(4)]

# (kind, when, gain, pan[, dur])
CUES = [("whoosh", at("s1", 0.0), 0.9, 0.0, 0.4), ("flap", at("s1", 0.0), 0.6, 0.0), ("thunk", at("s1", 0.06), 0.4, 0.2), ("paper", at("s1", 0.14), 0.6, -0.1), ("paper", at("s1", 0.34), 0.5, 0.1), ("paper", at("s1", 0.56), 0.4, 0.0),      # s1 frame 1: the man already falling, his cloak, a shutter, his papers after him
        ("whoosh", at("s2", 0.02), 0.5, -0.3, 0.3), ("paper", at("s2", 0.08), 0.6, 0.0), ("paper", at("s2", 0.2), 0.5, 0.1), ("paper", at("s2", 0.34), 0.4, 0.2),                                   # s2 the arm flung, the ledger and the papers through the room
        ("flap", at("s3", 0.08), 0.6, 0.1), ("flap", at("s3", 0.16), 0.5, -0.1), ("flap", at("s3", 0.26), 0.5, 0.2), ("flap", at("s3", 1.22), 0.5, -0.2), ("flap", at("s3", 1.32), 0.4, 0.0),                                                                             # s3 the pigeons off the roofs
        ("paper", at("s4", 0.04), 0.5, 0.0), ("paper", at("s4", 0.96), 0.5, 0.0), ("paper", at("s4", 1.14), 0.5, 0.0), ("spray", at("s4", 1.12), 0.5, -0.3), ("spray", at("s4", 1.2), 0.5, 0.3), ("spray", at("s4", 1.42), 0.45, -0.3), ("spray", at("s4", 1.5), 0.45, 0.3),      # s4 the decree, shaken; steam from his ears
        ("rope", at("s5", 0.15), 0.6, 0.3), ("flap", at("s5", 0.5), 0.6, 0.3), ("flap", at("s5", 0.95), 0.5, 0.3),                                                                                                                  # s5 the banner hauled up, snapping in the wind
        ("smash", at("s6", 0.14), 0.9, -0.4), ("crack", at("s6", 0.14), 0.8, -0.4), ("thunk", at("s6", 0.56), 0.5, -0.3), ("thunk", at("s6", 0.64), 0.45, -0.2), ("thunk", at("s6", 0.74), 0.4, -0.4),                               # s6 the door breaks; its pieces come down on the floor
        ("whoosh", at("s7", 0.95), 0.4, 0.2, 0.3),                                                                                                                                                                                 # s7 his arm swung on toward the window
        ("whoosh", at("s8", 0.08), 0.9, 0.0, 0.4), ("flap", at("s8", 0.1), 0.6, 0.0), ("thunk", at("s8", 0.16), 0.5, -0.2), ("whoosh", at("s8", 0.62), 0.9, 0.0, 0.4), ("flap", at("s8", 0.64), 0.6, 0.0), ("thunk", at("s8", 0.7), 0.5, 0.2),      # s8 two men fall; the shutters bang against the wall
        ("paper", at("s9", 0.26), 0.4, -0.2), ("flap", at("s9", 0.86), 0.6, -0.1), ("paper", at("s9", 0.88), 0.6, 0.0), ("paper", at("s9", 0.96), 0.5, 0.1), ("paper", at("s9", 1.04), 0.4, 0.2),                                   # s9 the papers clutched, then bursting out of his arms
        ("whoosh", at("s10", 0.12), 0.9, 0.0, 0.4), ("flap", at("s10", 0.14), 0.6, 0.0), ("thunk", at("s10", 0.2), 0.45, 0.2), ("paper", at("s10", 0.3), 0.5, -0.1), ("paper", at("s10", 0.48), 0.45, 0.1), ("paper", at("s10", 0.7), 0.4, 0.0),      # s10 the secretary falls; his papers after him
        ("flap", at("s12", 0.14), 0.35, -0.3), ("flap", at("s12", 0.44), 0.35, 0.0), ("flap", at("s12", 0.74), 0.35, 0.3),                                                                                                          # s12 each head comes up: a rustle of cloth
        ("paper", at("s13", 0.04), 0.6, 0.0), ("thunk", at("s14", 0.14), 0.8, 0.3), ("paper", at("s14", 0.36), 0.4, -0.1), ("thunk", at("s14", 0.58), 0.8, 0.3), ("paper", at("s14", 0.8), 0.4, -0.1), ("paper", at("s15", 0.04), 0.6, 0.0),      # s13-15 a pamphlet thrust up; the press comes down twice; the rival pamphlet
        ("book", at("s16", 0.14), 0.7, -0.3), ("book", at("s16", 0.4), 0.7, 0.3), ("book", at("s16", 0.66), 0.7, -0.3), ("book", at("s16", 0.86), 0.7, 0.3), ("book", at("s16", 1.06), 0.7, -0.3), ("book", at("s16", 1.22), 0.7, 0.3),      # s16 copy after copy slapped onto the two stacks
        ("paper", at("s17", 0.96), 0.5, 0.0), ("paper", at("s17", 1.1), 0.4, 0.0),                                                                                                                                                 # s17 the two pamphlets flutter on their nails
        ("flap", at("s18", 0.34), 0.5, -0.3), ("flap", at("s18", 0.8), 0.5, 0.0), ("flap", at("s18", 1.58), 0.4, -0.3), ("flap", at("s18", 1.68), 0.35, -0.2),                                                                                                               # s18 two long banners unrolled from the windows; the flag on its pole
        ("tap", at("s20", 0.44), 0.7, 0.0), ("tap", at("s20", 0.66), 0.7, -0.3), ("tap", at("s20", 0.88), 0.7, 0.3), ("tap", at("s20", 1.14), 0.7, 0.3), ("thunk", at("s20", 1.36), 0.6, 0.3), ("tap", at("s20", 1.5), 0.6, 0.3), ("tap", at("s20", 1.58), 0.7, -0.3),      # s20 each token set down; one bumps another, which tips over
        ("blast", at("s21", 0.36), 0.7, -0.4), ("blast", at("s21", 0.52), 0.65, 0.0), ("blast", at("s21", 0.68), 0.6, 0.4), ("flap", at("s21", 0.7), 0.4, 0.5),                                                                     # s21 the three guns, one after another; banners going down
        ("tap", at("s22", 0.44), 0.4, -0.3), ("tap", at("s22", 0.68), 0.4, -0.3), ("tap", at("s22", 0.92), 0.4, -0.3), ("tap", at("s22", 1.17), 0.4, -0.3), ("tap", at("s22", 1.41), 0.4, -0.3), ("tap", at("s22", 1.65), 0.5, -0.3),      # s22 the milestone's year, a chisel tap every five years
        ("blast", at("s24", 0.12), 0.3, -0.4), ("blast", at("s24", 0.42), 0.3, -0.1), ("blast", at("s24", 0.68), 0.3, 0.2), ("blast", at("s24", 1.0), 0.3, 0.4), ("blast", at("s24", 1.28), 0.3, -0.3), ("blast", at("s24", 1.56), 0.3, 0.0), ("blast", at("s24", 1.86), 0.3, 0.3), ("blast", at("s24", 2.14), 0.3, -0.4), ("blast", at("s24", 2.42), 0.3, 0.1),      # s24 guns far off along the castle's walls, hit after hit
        ("thunk", at("s25", 0.55), 0.6, 0.3), ("whoosh", at("s25", 1.2), 0.3, 0.2, 0.3)]                                                                                                                                             # s25 the shutter bangs; the hat tips out
# (bed, from, to, gain)
BEDS = [("wind", at("s1", 0.0), at("s2", 0.0), 0.5), ("wind", at("s3", 0.0), at("s4", 0.0), 0.45), ("birds", at("s3", 0.0), at("s4", 0.0), 0.5), ("crowd", at("s4", 0.0), at("s6", 0.0), 0.5),
        ("crowd", at("s7", 0.0), at("s8", 0.0), 0.4), ("wind", at("s8", 0.0), at("s9", 0.0), 0.5), ("wind", at("s10", 0.0), at("s13", 0.0), 0.45), ("birds", at("s12", 0.0), at("s13", 0.0), 0.4),
        ("wind", at("s17", 0.0), at("s18", 0.0), 0.4), ("crowd", at("s18", 0.0), at("s19", 0.0), 0.65), ("fire", at("s18", 0.0), at("s19", 0.0), 0.3), ("rumble", at("s21", 0.0), at("s22", 0.0), 0.5),
        ("wind", at("s22", 0.0), at("s24", 0.0), 0.5), ("rumble", at("s24", 0.0), at("s25", 0.0), 0.5), ("fire", at("s24", 0.0), at("s25", 0.0), 0.3), ("wind", at("s25", 0.0), DUR, 0.35)]

def main():
    N = ns(DUR + 0.3); buses = {}; placed = []
    for v in TL:
        a = take(v); i0 = int(v["start"] * SR); b = buses.setdefault(v["voice"], np.zeros(N)); b[i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": v["voice"], "take": v["id"], "text": v["text"], "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses)
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1618, "cues": [dict({"k": c[0], "f": int(round(c[1] * FPS)), "g": c[2], "p": c[3]}, **({"dur": c[4]} if len(c) > 4 else {})) for c in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    for c in spec["cues"] + spec["beds"]:
        if c["k"] in ("step", "scuff", "creak"): raise SystemExit("no footsteps, scuffs or creaks")
        if c["k"] in ("thud", "sack", "fall", "squelch", "splash"): raise SystemExit("no thud and no landing: " + c["k"])
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    made = np.zeros(N); made_list = []
    for t0, mk, gdb in MADE:
        y = mk() * dbg(gdb); i0 = ns(t0); made[i0:i0 + len(y)] += y[: max(0, N - i0)]; made_list.append({"start": t0, "len": round(len(y) / SR, 2), "gain_db": gdb})
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("roman", DUR, lines)[:, :N]
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    mg = dbg(-16 - integrated(m) - 19)
    # (the music steps back for the two suspense shots, s11 and s12, and for the empty village, s23: 9 dB lower)
    duck = np.ones(N); ramp = ns(0.25)
    for a, b in ((at("s11", 0.0), at("s12", 1.0)), (at("s23", 0.0), at("s24", 0.0))):
        a0, a1 = ns(a), ns(b); duck[a0:a1] = dbg(-9); duck[a0 - ramp:a0] = np.minimum(duck[a0 - ramp:a0], np.linspace(1, dbg(-9), ramp)); duck[a1:a1 + ramp] = np.minimum(duck[a1:a1 + ramp], np.linspace(dbg(-9), 1, ramp))
    eng = st(made) * dbg(-16 - integrated(st(made)) - 8)
    x = bus * dbg(-11) + m * mg * duck + eng + st(voice)
    for _ in range(3):
        cur = integrated(x); x = x * (dbg(min(-14 - cur, 12)) if np.isfinite(cur) else 1.0); x = np.tanh(x / 0.82) * 0.82
    tp = true_peak(x); x = x * (dbg(-1 - tp) if tp > -1 else 1.0)
    mix = x[:, : ns(round(DUR * FPS) / FPS)]      # (as long as the picture: a whole number of frames)
    mix[:, -ns(0.08):] *= np.linspace(1, 0, ns(0.08))      # (the last frames fall silent: the loop meets frame 1's first sound)
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/prague-1618.wav"; write_wav(out, mix); os.makedirs("out/p1", exist_ok=True)
    json.dump({"voices": placed, "cues": spec["cues"], "beds": spec["beds"], "made": made_list, "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/p1/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
