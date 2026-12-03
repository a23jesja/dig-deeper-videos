# The sound of the Great Moon Hoax 1835 in the Emu look (built from audio/alcatraz_emu_audio.py, which stays as it is): the picked takes of
# 3 Dec (voice/moon-hoax: George the narrator, Will the newsboy, Daniel the old reader) on voice/moon-hoax/timeline.json (each take from just
# before its first word to a little after its last); our own sounds on the frames where their causes happen in src/videos/moonHoax/film.tsx.
# Made here: the bat-men's squeaks (s7, one at each jab of a finger) and the goat's bleat (s9). From craft_sfx: the wing snapped open (flap),
# the paper thrust up (paper), a finger on the page (tap), the crystals (shing, ting), the goat's snort (sniff), the pennies (coin), the
# penny's glint (ting), the page creasing and dropping (paper, whoosh), the quill (scratch), the door's handle (tap, rattle), a heartbeat
# while the door opens (thud, small), the ink bottle knocked over (thunk, pour, drip), the press coming down (thunk), the letters landing
# (paper, thud), the sigh (whoosh, soft); beds: the street, a murmur of people, the wind at the Cape, birds by day, a low rumble under the
# crystals. No footsteps, no scuffs, no creaks: the door opens without a sound of its own. The "roman" piece under the voice. Each voice at
# -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/moon_hoax_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS = 30
TLJ = json.load(open("voice/moon-hoax/timeline.json", encoding="utf8")); TL = TLJ["voices"]; DUR = TLJ["end"]
SH = {q["id"]: q["t0"] for q in json.load(open("src/videos/moonHoax/shots.json", encoding="utf8"))["shots"] if q["t0"] < 90}      # (each shot's start: the cues below are written as shot + seconds into it)
at = lambda s, t: round(SH[s] + t, 3)

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(v):
    a = decode(f"voice/moon-hoax/{v['id']}/take{v['take']}.mp3"); a0 = max(0, int((v["on"] - 0.004) * SR)); a1 = min(len(a), int((v["off"] + 0.12) * SR)); a = a[a0:a1].copy()
    fi = min(len(a), int(0.01 * SR)); a[:fi] *= np.linspace(0, 1, fi); fo = min(len(a), int(0.06 * SR)); a[-fo:] *= np.linspace(1, 0, fo); return a

def squeak(f0, seed):
    """a bat-man's squeak: three quick chirps, each a tone sliding up, thin and nasal"""
    r = np.random.default_rng(seed); out = np.zeros(ns(0.36))
    for k in range(3):
        n = ns(0.075); t = np.arange(n) / SR; f = f0 * (1 + 0.5 * t / t[-1]) * (1 + 0.04 * r.standard_normal()); ph = 2 * np.pi * np.cumsum(f) / SR
        y = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.sin(np.pi * t / t[-1]) ** 0.7; i0 = ns(0.105 * k); out[i0:i0 + n] += y * (1.0 - 0.15 * k)
    return np.tanh(out) * 0.32
def bleat(dur=0.42, f0=310.0):
    """the goat's bleat: a nasal tone with a fast wobble, falling a little"""
    n = ns(dur); t = np.arange(n) / SR; f = f0 * (1 - 0.12 * t / dur) * (1 + 0.06 * np.sin(2 * np.pi * 17 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 9)) * (0.75 + 0.25 * np.sin(2 * np.pi * 17 * t)); env = np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.12)
    return np.tanh(0.5 * y) * env * 0.4
# (start s, the made sound, gain dB) on the frames of their causes in film.tsx
MADE = [(at("s7", 0.06), lambda: squeak(1500, 1), -6), (at("s7", 0.51), lambda: squeak(1150, 2), -6), (at("s7", 0.96), lambda: squeak(1500, 3), -6), (at("s7", 1.41), lambda: squeak(1150, 4), -6),      # s7 the two bat-men, turn about
        (at("s9", 0.24), lambda: bleat(), -4)]                                                                                    # s9 the goat, as its head goes up
CUES = [("flap", at("s1", 0.0), 0.7, 0.2),                                                                                       # s1 frame 1: the wing snaps open
        ("paper", at("s2", 0.1), 0.6, 0.0), ("paper", at("s2", 0.65), 0.5, 0.0), ("paper", at("s2", 1.2), 0.5, 0.0),             # s2 the paper thrust up, three times
        ("paper", at("s4", 0.05), 0.6, 0.0),                                                                                     # s4 the page lifted into view
        ("tap", at("s5", 0.6), 0.4, 0.2), ("tap", at("s5", 0.95), 0.4, 0.2),                                                    # s5 her finger on the engraving, twice
        ("shing", at("s8", 0.1), 0.6, 0.2), ("ting", at("s8", 0.32), 0.5, 0.3), ("shing", at("s8", 0.52), 0.45, -0.3),           # s8 the crystals: the near ones, then the far
        ("sniff", at("s9", 0.52), 0.7, 0.3),                                                                                     # s9 the snort
        ("flap", at("s11", 0.3), 0.7, 0.1), ("flap", at("s11", 0.98), 0.35, 0.1), ("flap", at("s11", 1.63), 0.35, 0.1),          # s11 both wings open; he shakes them out twice
        ("coin", at("s12", 0.75), 0.6, -0.6), ("coin", at("s12", 1.15), 0.6, 0.6), ("coin", at("s12", 1.6), 0.6, -0.6),          # s12 each penny held in at the edge
        ("ting", at("s13", 0.55), 0.6, 0.3),                                                                                     # s13 the penny's glint
        ("paper", at("s14", 0.2), 0.7, -0.2), ("paper", at("s14", 0.36), 0.7, 0.2), ("paper", at("s14", 0.5), 0.6, 0.0), ("whoosh", at("s14", 0.62), 0.5, 0.0, 0.5),      # s14 the page creases, then drops
        ("scratch", at("s15", 0.05), 0.5, 0.2, 0.2), ("scratch", at("s15", 0.5), 0.5, 0.2, 0.2), ("scratch", at("s15", 0.98), 0.5, 0.2, 0.2), ("scratch", at("s15", 2.9), 0.45, 0.2, 0.2),      # s15 the quill marking the chart
        ("tap", at("s16", 0.25), 0.5, 0.1), ("tap", at("s16", 0.55), 0.5, 0.1), ("tap", at("s16", 0.85), 0.5, 0.1),              # s16 his finger on the chart, three times
        ("scratch", at("s17", 0.05), 0.5, -0.2, 0.25), ("scratch", at("s17", 0.4), 0.5, -0.2, 0.25), ("scratch", at("s17", 0.75), 0.5, -0.2, 0.25),      # s17 the quill scratching
        ("tap", at("s17", 0.87), 0.7, 0.5), ("rattle", at("s17", 1.0), 0.4, 0.5, 0.3),                                           # s17 the handle goes down
        ("thud", at("s17", 1.6), 0.3, 0.0), ("thud", at("s17", 1.83), 0.22, 0.0), ("thud", at("s17", 2.25), 0.34, 0.0), ("thud", at("s17", 2.48), 0.25, 0.0),      # s17 a heartbeat as the door opens (no creak)
        ("paper", at("s18", 0.03), 0.7, 0.5), ("thunk", at("s18", 0.33), 0.6, -0.3), ("pour", at("s18", 0.42), 0.5, -0.2, 0.5), ("drip", at("s18", 1.1), 0.5, -0.1), ("drip", at("s18", 1.4), 0.4, -0.1),      # s18 the newsboy thrusts the paper up; the ink knocked over, running, dripping
        ("paper", at("s19", 0.1), 0.5, 0.0),                                                                                     # s19 the paper lowered
        ("thunk", at("s21", 0.3), 0.8, 0.3), ("thunk", at("s21", 1.06), 0.8, 0.3),                                              # s21 the press comes down, twice
        ("paper", at("s22", 0.37), 0.6, 0.3), ("thud", at("s22", 0.42), 0.35, 0.3), ("paper", at("s22", 0.51), 0.6, 0.3), ("paper", at("s22", 0.65), 0.5, 0.3),      # s22 the letters land
        ("whoosh", at("s24", 1.84), 0.3, 0.2, 0.5),                                                                              # s24 his sigh
        ("flap", at("s25", 0.1), 0.3, 0.2), ("flap", at("s25", 0.82), 0.3, 0.2)]                                                                                      # s25 the wing folds down and opens again
CUES += [("scratch", round(w["a"], 3), 0.5, 0.2, 0.22) for w in [v for v in TL if v["id"] == "n17"][0]["words"][4:]]             # s23 the quill, a stroke on each word it writes
BEDS = [("street", at("s2", 0.0), at("s6", 0.0), 0.6), ("crowd", at("s3", 0.0), at("s4", 0.0), 0.5), ("wind", at("s6", 0.0), at("s7", 0.0), 0.5), ("rumble", at("s8", 0.05), at("s8", 0.9), 0.5),
        ("crowd", at("s12", 0.0), at("s14", 0.0), 0.55), ("street", at("s12", 0.0), at("s14", 0.0), 0.5), ("wind", at("s15", 0.0), at("s17", 0.0), 0.35), ("birds", at("s15", 0.0), at("s17", 0.0), 0.5),
        ("street", at("s19", 0.0), at("s21", 0.0), 0.6), ("crowd", at("s20", 0.0), at("s21", 0.0), 0.4)]

def main():
    N = ns(DUR + 0.3); buses = {}; placed = []
    for v in TL:
        a = take(v); i0 = int(v["start"] * SR); b = buses.setdefault(v["voice"], np.zeros(N)); b[i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": v["voice"], "take": v["id"], "text": v["text"], "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses)
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1835, "cues": [dict({"k": c[0], "f": int(round(c[1] * FPS)), "g": c[2], "p": c[3]}, **({"dur": c[4]} if len(c) > 4 else {})) for c in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    for c in spec["cues"] + spec["beds"]:
        if c["k"] in ("step", "scuff", "creak"): raise SystemExit("no footsteps, scuffs or creaks")
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    made = np.zeros(N); made_list = []
    for t0, mk, gdb in MADE:
        y = mk() * dbg(gdb); i0 = ns(t0); made[i0:i0 + len(y)] += y[: max(0, N - i0)]; made_list.append({"start": t0, "len": round(len(y) / SR, 2), "gain_db": gdb})
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("roman", DUR, lines)[:, :N]
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    mg = dbg(-16 - integrated(m) - 19)
    # (the music steps back for the door: from the handle to the end of shot 17, 8 dB lower, so the heartbeat is heard)
    duck = np.ones(N); a0, a1 = ns(at("s17", 0.85)), ns(at("s18", 0.05)); ramp = ns(0.25); duck[a0:a1] = dbg(-8); duck[a0 - ramp:a0] = np.linspace(1, dbg(-8), ramp); duck[a1:a1 + ramp] = np.linspace(dbg(-8), 1, ramp)
    eng = st(made) * dbg(-16 - integrated(st(made)) - 6)
    x = bus * dbg(-11) + m * mg * duck + eng + st(voice)
    for _ in range(3):
        cur = integrated(x); x = x * (dbg(min(-14 - cur, 12)) if np.isfinite(cur) else 1.0); x = np.tanh(x / 0.82) * 0.82
    tp = true_peak(x); x = x * (dbg(-1 - tp) if tp > -1 else 1.0)
    mix = x[:, : ns(DUR)]
    mix[:, -ns(0.08):] *= np.linspace(1, 0, ns(0.08))      # (the last frames fall silent: the loop meets frame 1's first sound)
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/moon-hoax.wav"; write_wav(out, mix); os.makedirs("out/m7", exist_ok=True)
    json.dump({"voices": placed, "cues": spec["cues"], "beds": spec["beds"], "made": made_list, "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/m7/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
