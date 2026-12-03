# The sound of Operation Mincemeat 1943 in the Emu look (built from audio/alcatraz_emu_audio.py, which stays as it is): the recorded voices
# (voice/mincemeat: George narrates, Daniel the older intelligence officer, Will the young clerk) on the timeline; our own sounds on the frames
# where their causes happen in src/videos/mincemeat/film.tsx. Made here: the rain on the London street (s5) and the teleprinter's chatter (s15).
# From craft_sfx: the wave on the case (splash), the tokens on the map (tap, scratch), the file flicked open (paper), the hanger on the rail
# (ting), the rubber stamps (thunk), the things slapped on the desk (paper, tap), the case shut and its locks (thunk, snap), the chain (rattle,
# ting), the pencil (scratch), the submarine breaking the surface and the splash beside it (splash), the boat touching the quay (thunk), the
# letter into its envelope (paper), the landing craft grounding and their ramps (thunk, splash), the far guns (blast, faint), the halyard
# (rope), the card and the flowers laid down (paper); beds: the sea, the water at the quay, the surf, the flag in the wind, the train's rumble.
# No footsteps, no scuffs, no creaks. The "roman" piece under the voice, lowered in the two quiet shots (the doorway, the name card). Voices at
# -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/mincemeat_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS = 30
TLJ = json.load(open("voice/mincemeat/timeline.json", encoding="utf8")); TL = TLJ["voices"]; DUR = TLJ["end"]
WHO = {"n": "narrator", "d": "partner", "w": "young"}
SHOT = {i: a for i, a, b, p in json.load(open("src/videos/mincemeat/film.json"))}      # (each shot's start: the cues below are written from them)

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/mincemeat/{name}/pick.json", encoding="utf8")); a = decode(f"voice/mincemeat/{name}/take{p['take']}.mp3")
    a = a[: min(len(a), int((p["words"][-1]["b"] + 0.25) * SR))].copy(); fo = min(len(a), int(0.08 * SR)); a[-fo:] *= np.linspace(1, 0, fo)
    return a, p["line"]
def lowpass(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")
def rain(dur, seed=11):
    """rain on stone: a soft even hiss (noise with its lows taken out), with a few louder drops"""
    n = ns(dur); r = np.random.default_rng(seed); w = r.standard_normal(n); y = lowpass(w, 3) - lowpass(w, 40); t = np.arange(n) / SR
    for _ in range(int(dur * 9)):
        i0 = int(r.random() * (n - ns(0.03))); m = ns(0.02); tt = np.arange(m) / SR; y[i0:i0 + m] += 2.2 * r.standard_normal(m) * np.exp(-tt / 0.004) * (0.4 + 0.6 * r.random())
    env = np.minimum(1, np.minimum(t / 0.25, (dur - t) / 0.3)); return np.tanh(0.5 * y) * np.clip(env, 0, 1) * 0.35
def teleprinter(dur, seed=15):
    """a teleprinter typing: sharp dry clicks at an even quick rate, a few missed, a soft whirr under them"""
    n = ns(dur); r = np.random.default_rng(seed); y = np.zeros(n); t = 0.02
    while t < dur - 0.05:
        if r.random() > 0.12:
            i0 = ns(t); m = ns(0.018); tt = np.arange(m) / SR; c = (r.standard_normal(m) * np.exp(-tt / 0.0022) + 0.5 * np.sin(2 * np.pi * (2300 + 500 * r.random()) * tt) * np.exp(-tt / 0.004)) * (0.7 + 0.5 * r.random()); y[i0:i0 + m] += c[: max(0, n - i0)]
        t += 1 / 13.0
    tt = np.arange(n) / SR; y += 0.05 * lowpass(r.standard_normal(n), 30) ; env = np.minimum(1, np.minimum(tt / 0.05, (dur - tt) / 0.1)); return np.tanh(y) * np.clip(env, 0, 1) * 0.3
S = SHOT
# (start s, the made sound, gain dB) on the frames of their causes in film.tsx
MADE = [(S["s5"], lambda: rain(2.5), -3),                                               # s5 the rain on the street
        (S["s15"], lambda: teleprinter(2.4), -7)]                                       # s15 the teleprinter running
CUES = [("splash", 0.0, 0.45, 0.15), ("splash", S["s1"] + 0.72, 0.5, 0.2),                                                              # s1 the swell on the case (frame 1: the hook's hit); the wave that slaps over it
        ("tap", S["s2"] + 0.27, 0.6, -0.1), ("scratch", S["s2"] + 1.32, 0.45, 0.0, 0.95),                                               # s2 the arrow set down on the map; slid toward Sicily
        ("tap", S["s3"] + 0.25, 0.5, 0.1), ("scratch", S["s3"] + 0.3, 0.45, 0.2, 0.45), ("tap", S["s3"] + 0.76, 0.5, 0.2),              # s3 the arrow's tip arrives; the grey blocks slid down, set
        ("paper", S["s4"] + 0.64, 0.6, -0.2),                                                                                           # s4 the file flicked open
        ("drip", S["s5"] + 0.95, 0.5, 0.3), ("drip", S["s5"] + 2.05, 0.5, 0.3),                                                         # s5 the drip from the lintel landing
        ("ting", S["s6"] + 0.36, 0.5, 0.0), ("flap", S["s6"] + 0.4, 0.35, 0.0),                                                         # s6 the hanger's hook on the rail; the jacket swinging
        ("thunk", S["s6b"] + 0.78, 0.8, 0.1),                                                                                           # s6b the stamp on the card
        ("paper", S["s7"] + 0.3, 0.6, -0.3), ("tap", S["s7"] + 0.3, 0.5, -0.3), ("paper", S["s7"] + 1.32, 0.6, 0.3), ("tap", S["s7"] + 1.32, 0.5, 0.3), ("paper", S["s7"] + 2.86, 0.6, -0.2), ("tap", S["s7"] + 2.86, 0.5, -0.2),      # s7 the letters, the snapshot, the stubs slapped down
        ("paper", S["s9"] + 0.62, 0.5, 0.1), ("thunk", S["s9"] + 1.3, 0.7, 0.0), ("snap", S["s9"] + 1.38, 0.5, -0.2), ("snap", S["s9"] + 1.45, 0.5, 0.2),      # s9 the paper laid in; the lid shut; the two locks
        ("rattle", S["s9"] + 1.72, 0.35, -0.4, 0.4), ("ting", S["s9"] + 2.1, 0.5, -0.1), ("rattle", S["s9"] + 2.14, 0.3, -0.1, 0.5),                            #    the chain carried in, clipped on, swinging
        ("scratch", S["s10"] + 0.42, 0.5, -0.1, 0.36), ("scratch", S["s10"] + 0.95, 0.5, 0.1, 0.42), ("scratch", S["s10"] + 1.82, 0.55, 0.0, 0.24), ("scratch", S["s10"] + 2.08, 0.55, 0.0, 0.14),      # s10 the pencil: two rings, two strokes
        ("splash", S["s11"] + 0.05, 0.9, 0.0), ("splash", S["s11"] + 0.4, 0.6, 0.2),                                                    # s11 the submarine breaking the surface
        ("splash", S["s12"] + 0.07, 0.8, -0.2), ("splash", S["s12"] + 0.85, 0.6, 0.3),                                                  # s12 the splash beside the hull; the submarine dives in white water
        ("drip", S["s13"] + 0.25, 0.45, 0.0), ("drip", S["s13"] + 0.75, 0.45, 0.1),                                                     # s13 sea water dripping from the briefcase onto the quay
        ("paper", S["s14"] + 2.14, 0.5, 0.0),                                                                                           # s14 the letter into its envelope
        ("thunk", S["s15"] + 0.6, 0.7, 0.2), ("paper", S["s15"] + 1.28, 0.5, -0.2), ("thunk", S["s15"] + 1.68, 0.7, 0.2),               # s15 URGENT stamped; the second telegram laid on; stamped
        ("tap", S["s16"] + 0.72, 0.45, 0.1), ("tap", S["s16"] + 0.98, 0.45, 0.1),                                                       # s16 his finger on the sheet, twice
        ("scratch", S["s17"] + 0.62, 0.5, 0.2, 0.36), ("scratch", S["s17"] + 1.28, 0.5, -0.2, 0.36), ("tap", S["s17"] + 1.44, 0.5, 0.0),      # s17 the blocks swept to Greece; raked to Sardinia; the last one knocked over
        ("blast", S["s19"] + 0.2, 0.16, 0.5), ("blast", S["s19"] + 0.52, 0.16, 0.6), ("blast", S["s19"] + 0.86, 0.16, 0.7), ("blast", S["s19"] + 1.08, 0.16, 0.5),      # s19 the far guns, faint
        ("thunk", S["s19"] + 0.42, 0.5, -0.3), ("thunk", S["s19"] + 0.56, 0.45, 0.0), ("thunk", S["s19"] + 0.7, 0.4, 0.3),                                            #     each craft grounding
        ("splash", S["s19"] + 0.74, 0.55, -0.3), ("splash", S["s19"] + 0.88, 0.5, 0.0), ("splash", S["s19"] + 1.02, 0.45, 0.3),                                       #     each ramp's splash
        ("rope", S["s20"] + 0.05, 0.5, 0.0), ("rope", S["s20"] + 0.32, 0.5, 0.0),                                                       # s20 the halyard hauled
        ("paper", S["s21"] + 0.35, 0.4, 0.0), ("paper", S["s21"] + 1.8, 0.3, -0.1)]                                                     # s21 the card slid over; the flowers laid down
BEDS = [("lap", S["s1"], S["s2"], 0.7), ("sea", S["s1"], S["s2"], 0.35), ("sea", S["s11"], S["s13"], 0.55), ("lap", S["s13"], S["s14"], 0.6), ("birds", S["s13"], S["s14"], 0.25),
        ("sea", S["s18"], S["s19"], 0.4), ("rumble", S["s18"], S["s19"], 0.3), ("surf", S["s19"], S["s20"], 0.55), ("flap", S["s20"] + 0.3, S["s21"], 0.6), ("wind", S["s20"], S["s21"], 0.3),
        ("lap", S["s22"], DUR + 0.3, 0.7), ("sea", S["s22"], DUR + 0.3, 0.35)]      # (the last shot's bed runs on past the end: no dip at the loop's seam)
QUIET = [(S["s5"], S["s6"]), (S["s21"], S["s22"])]      # (the two quiet shots: the music at a third)

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "partner", "young")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": f"{v['id']}/take{v['take']}", "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses)
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1943, "cues": [dict({"k": c[0], "f": int(round(c[1] * FPS)), "g": c[2], "p": c[3]}, **({"dur": c[4]} if len(c) > 4 else {})) for c in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    for c in spec["cues"] + spec["beds"]:
        if c["k"] in ("step", "scuff", "creak"): raise SystemExit("no footsteps, scuffs or creaks")
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    made = np.zeros(N); made_list = []
    for t0, mk, gdb in MADE:
        y = mk() * dbg(gdb); i0 = ns(t0); made[i0:i0 + len(y)] += y[: max(0, N - i0)]; made_list.append({"start": round(t0, 3), "len": round(len(y) / SR, 2), "gain_db": gdb})
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("roman", DUR, lines)[:, :N]
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    tt = np.arange(N) / SR; soft = np.ones(N)
    for a, b in QUIET: soft = np.minimum(soft, 1 - 0.66 * np.clip(np.minimum((tt - a) / 0.3, (b - tt) / 0.3), 0, 1))
    mg = dbg(-16 - integrated(m) - 19)
    eng = st(made) * dbg(-16 - integrated(st(made)) - 8)
    x = bus * dbg(-11) + m * mg * soft + eng + st(voice)
    for _ in range(3):
        cur = integrated(x); x = x * (dbg(min(-14 - cur, 12)) if np.isfinite(cur) else 1.0); x = np.tanh(x / 0.82) * 0.82
    tp = true_peak(x); x = x * (dbg(-1 - tp) if tp > -1 else 1.0)
    mix = x[:, : ns(DUR)]
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/mincemeat.wav"; write_wav(out, mix); os.makedirs("out/mincemeat", exist_ok=True)
    json.dump({"voices": placed, "cues": [dict(c, t=round(c["f"] / FPS, 3)) for c in spec["cues"]], "beds": spec["beds"], "made": made_list, "music": {"piece": "roman", "quiet": QUIET}, "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/mincemeat/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
