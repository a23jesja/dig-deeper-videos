# The sound of the Toledo War 1835 in the Emu look (built from audio/tulip_audio.py, which stays as it is): the recorded voices
# (voice/toledo-war: George narrates, Will the young Michigan militiaman, Daniel the older Ohio surveyor) on the timeline; our own sounds
# from craft_sfx on the frames where their causes happen in src/videos/toledoWar/film.tsx: the two flags (flap), the token set on the map
# (tap), fingers brought down on the map (tap), the proclamation (paper), the flags hauled up (rope), the shots from the far trees (blast),
# the surveyors' chain (rattle), the warrant (paper), the door's bang and the hat on the step (thud, tap), the President's stamp (thunk), the
# letter (paper), the token slid and the star set down (scratch, ting), the rock cracking (crack, fall), the second board on the signpost
# (thunk); beds: the meadow's birds and wind, the woods, the street, the snowfield's wind. No footsteps, no scuffs, no creaks. No sound of a
# blow anywhere. The "roman" piece under the voice, lowered from the door's bang to the end of the casualty line. Voices at -16 LUFS, the
# whole at -14 LUFS, true peak under -1 dB.
#   python audio/toledo_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS = 30
TLJ = json.load(open("voice/toledo-war/timeline.json", encoding="utf8")); TL = TLJ["voices"]; DUR = TLJ["end"]
WHO = {"n": "narrator", "d": "partner", "w": "young"}
SHOT = {i: a for i, a, b, p in json.load(open("src/videos/toledoWar/film.json"))}      # (each shot's start: the cues below are written from them)

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/toledo-war/{name}/pick.json", encoding="utf8")); a = decode(f"voice/toledo-war/{name}/take{p['take']}.mp3")
    a = a[: min(len(a), int((p["words"][-1]["b"] + 0.25) * SR))].copy(); fo = min(len(a), int(0.08 * SR)); a[-fo:] *= np.linspace(1, 0, fo)
    return a, p["line"]
S = SHOT
MADE = []
CUES = [("flap", 0.0, 0.5, -0.4), ("flap", S["s1"] + 0.4, 0.4, 0.4),                                                                      # s1 the two flags (frame 1: the hook's hit)
        ("flap", S["s1b"] + 0.3, 0.4, -0.3), ("flap", S["s1b"] + 0.9, 0.4, 0.3),                                                         # s1b the flags
        ("tap", S["s2"] + 0.62, 0.7, 0.1),                                                                                              # s2 the town's token set down
        ("tap", S["s3"] + 0.4, 0.55, -0.3), ("tap", S["s3"] + 0.55, 0.55, 0.3),                                                         # s3 a finger down on each line
        ("paper", S["s4"] + 0.4, 0.45, 0.2),                                                                                            # s4 the proclamation
        ("rope", S["s6"] + 0.2, 0.45, -0.4), ("rope", S["s6"] + 0.5, 0.45, 0.4), ("rope", S["s6"] + 0.8, 0.45, -0.4), ("flap", S["s6"] + 1.1, 0.45, 0.0),      # s6 the flags hauled up
        ("blast", S["s7"] + 0.26, 0.4, -0.5), ("blast", S["s7"] + 0.44, 0.4, 0.2), ("blast", S["s7"] + 0.62, 0.4, 0.6), ("rattle", S["s7"] + 0.4, 0.4, 0.3, 0.4),      # s7 shots from the far trees; the chain jerks
        ("paper", S["s9"] + 0.35, 0.45, -0.2),                                                                                          # s9 the warrant held up
        ("thud", S["s11"] + 0.08, 0.8, 0.0), ("tap", S["s11"] + 0.4, 0.5, 0.0),                                                         # s11 the door's bang; the hat lands on the step
        ("thunk", S["s13"] + 1.15, 0.8, 0.2),                                                                                           # s13 the stamp
        ("paper", S["s14"] + 0.75, 0.4, 0.2),                                                                                           # s14 the letter lowered
        ("scratch", S["s15"] + 0.1, 0.5, 0.1, 0.5), ("ting", S["s15"] + 1.0, 0.5, -0.2),                                                # s15 the token slid south; the star set down
        ("crack", S["s17"] + 0.2, 0.8, -0.3), ("fall", S["s17"] + 0.5, 0.5, -0.3), ("ting", S["s17"] + 0.9, 0.4, -0.3), ("tap", S["s17"] + 1.45, 0.4, -0.2),       # s17 the rock cracks; chips fall; the seam glints; he pats the rock
        ("thunk", S["s18"] + 0.8, 0.7, 0.0),                                                                                            # s18 the second board lands on the post
        ("flap", S["s19"] + 0.5, 0.4, -0.4)]                                                                                            # s19 the flags
BEDS = [("birds", S["s1"], S["s2"], 0.35), ("wind", S["s1"], S["s2"], 0.25), ("birds", S["s5"], S["s7"], 0.35), ("wind", S["s5"], S["s7"], 0.25), ("birds", S["s7"], S["s9"], 0.4), ("street", S["s9"], S["s11"], 0.3),
        ("wind", S["s11"], S["s13"], 0.2), ("fire", S["s13"], S["s14"], 0.2), ("wind", S["s16"], S["s17"], 0.6), ("birds", S["s17"], S["s18"], 0.4), ("birds", S["s18"], DUR, 0.35), ("wind", S["s18"], DUR, 0.25)]
QUIET = [(S["s11"], S["s13"])]      # (the door's bang and the casualty line: the music at a third)

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "partner", "young")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": f"{v['id']}/take{v['take']}", "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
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
        y = mk() * dbg(gdb); i0 = ns(t0); made[i0:i0 + len(y)] += y[: max(0, N - i0)]; made_list.append({"start": round(t0, 3), "len": round(len(y) / SR, 2), "gain_db": gdb})
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("roman", DUR, lines)[:, :N]
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    tt = np.arange(N) / SR; soft = np.ones(N)
    for a, b in QUIET: soft = np.minimum(soft, 1 - 0.66 * np.clip(np.minimum((tt - a) / 0.3, (b - tt) / 0.3), 0, 1))
    mg = dbg(-16 - integrated(m) - 19)
    eng = st(made) * 0.0
    x = bus * dbg(-11) + m * mg * soft + eng + st(voice)
    for _ in range(3):
        cur = integrated(x); x = x * (dbg(min(-14 - cur, 12)) if np.isfinite(cur) else 1.0); x = np.tanh(x / 0.82) * 0.82
    tp = true_peak(x); x = x * (dbg(-1 - tp) if tp > -1 else 1.0)
    mix = x[:, : ns(DUR)]
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/toledo-war.wav"; write_wav(out, mix); os.makedirs("out/toledoWar", exist_ok=True)
    json.dump({"voices": placed, "cues": [dict(c, t=round(c["f"] / FPS, 3)) for c in spec["cues"]], "beds": spec["beds"], "made": made_list, "music": {"piece": "roman", "quiet": QUIET}, "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/toledoWar/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
