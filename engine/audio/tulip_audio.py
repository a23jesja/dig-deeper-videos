# The sound of the tulip mania 1637 in the Emu look (built from audio/mincemeat_audio.py, which stays as it is): the recorded voices
# (voice/tulip-mania: George narrates, Will the young tulip trader, Daniel the old merchant) on the timeline; our own sounds from craft_sfx on
# the frames where their causes happen in src/videos/tulipMania/film.tsx: the house set on the scale's pan (tap, ting), the bud opening (flap),
# the contract shaken (paper), the purse and its coins (thunk, coin), the chalk (scratch), the calendar's leaf (paper), the rope's strands
# (snap), the slate smashing behind the table (smash), the door (thud), the book set down, opened, tapped and slammed (thud, paper, tap,
# book), the ledger drawn out, opened, ticked and shut (scratch, book, tap), the watering can (pour), the coin on the fish stall (coin); beds:
# the canal's water, birds, the tavern's murmur and its fire, wind at the window, the harbour. No footsteps, no scuffs, no creaks. The "shanty"
# piece under the voice, lowered while the old merchant speaks. Voices at -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/tulip_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS = 30
TLJ = json.load(open("voice/tulip-mania/timeline.json", encoding="utf8")); TL = TLJ["voices"]; DUR = TLJ["end"]
WHO = {"n": "narrator", "d": "partner", "w": "young"}
SHOT = {i: a for i, a, b, p in json.load(open("src/videos/tulipMania/film.json"))}      # (each shot's start: the cues below are written from them)

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/tulip-mania/{name}/pick.json", encoding="utf8")); a = decode(f"voice/tulip-mania/{name}/take{p['take']}.mp3")
    a = a[: min(len(a), int((p["words"][-1]["b"] + 0.25) * SR))].copy(); fo = min(len(a), int(0.08 * SR)); a[-fo:] *= np.linspace(1, 0, fo)
    return a, p["line"]
S = SHOT
MADE = []
CUES = [("ting", 0.0, 0.5, 0.1), ("tap", S["s1"] + 0.3, 0.6, 0.2), ("ting", S["s1"] + 0.55, 0.35, 0.1),                                # s1 the brass scale (frame 1: the hook's hit); the house set on its pan; the beam swinging
        ("flap", S["s3"] + 0.98, 0.5, 0.0), ("ting", S["s3"] + 1.6, 0.4, 0.0),                                                          # s3 the bud opening; its flames coming in
        ("tap", S["s4"] + 0.55, 0.45, 0.4),                                                                                             # s4 the tag pushed into the soil
        ("paper", S["s5"] + 0.3, 0.5, -0.3), ("paper", S["s5"] + 0.8, 0.5, -0.3), ("thunk", S["s5"] + 1.0, 0.6, 0.3), ("coin", S["s5"] + 1.08, 0.6, 0.3),      # s5 the contract shaken; the purse on the table, its coins
        ("scratch", S["s7"] + 0.2, 0.55, 0.1, 0.4), ("scratch", S["s7"] + 0.75, 0.55, 0.1, 0.35), ("scratch", S["s7"] + 1.25, 0.5, -0.1, 0.13),                    # s7 the chalk: the bar raised twice; x10
        ("paper", S["s8"] + 0.62, 0.5, -0.3),                                                                                            # s8 the calendar's leaf turned
        ("snap", S["s8b"] + 0.1, 0.55, 0.0), ("snap", S["s8b"] + 0.3, 0.6, 0.0), ("snap", S["s8b"] + 0.5, 0.65, 0.0),                    # s8b the rope's strands going, one by one
        ("snap", S["s9"] + 0.0, 0.8, 0.0), ("smash", S["s9"] + 0.42, 0.9, 0.0), ("paper", S["s9"] + 0.5, 0.5, 0.0),                      # s9 the rope parts; the slate smashes; the papers fly
        ("paper", S["s10"] + 0.35, 0.45, -0.3), ("paper", S["s10"] + 0.7, 0.45, -0.3), ("thud", S["s10"] + 1.7, 0.8, 0.2),               # s10 his finger on the contract, twice; the door shut
        ("thud", S["s12"] + 0.26, 0.8, 0.0), ("paper", S["s12"] + 0.6, 0.5, 0.0), ("tap", S["s12"] + 1.12, 0.5, -0.1), ("tap", S["s12"] + 1.36, 0.5, -0.1),      # s12 the book set down; its cover turned; the finger on the woodcut, twice
        ("scratch", S["s13"] + 0.5, 0.5, 0.0, 0.7),                                                                                     # s13 the ledger drawn out of the shelf
        ("book", S["s13b"] + 0.2, 0.6, 0.0),                                                                                            # s13b the ledger opened
        *[("tap", S["s14"] + 0.08 + (i + 0.6) * 1.05 / 7, 0.3, -0.2) for i in range(7)],                                                  # s14 a tick by each name
        ("book", S["s14c"] + 0.6, 0.6, 0.0),                                                                                            # s14c the ledger shut
        ("pour", S["s14d"] + 0.5, 0.5, 0.3, 0.5),                                                                                       # s14d the watering can
        ("coin", S["s15"] + 0.62, 0.55, 0.3), ("scratch", S["s15"] + 0.9, 0.3, -0.1, 0.35),                                             # s15 the coin on the counter; the fish slid across
        ("book", S["s16"] + 0.48, 0.8, 0.0), ("thud", S["s16"] + 0.5, 0.8, 0.0),                                                        # s16 the book slammed shut
        ("ting", S["s17"] + 0.98, 0.4, 0.1)]                                                                                            # s17 the house lifted off the pan: the beam swings
BEDS = [("lap", S["s2"], S["s3"], 0.6), ("birds", S["s2"], S["s4"], 0.4), ("crowd", S["s5"], S["s7"], 0.3), ("fire", S["s5"], S["s7"], 0.3), ("crowd", S["s7b"], S["s8"], 0.3), ("wind", S["s8"], S["s8b"], 0.5),
        ("crowd", S["s9"], S["s9"] + 0.4, 0.3), ("crowd", S["s13c"], S["s13b"], 0.25), ("crowd", S["s14b"], S["s14c"], 0.25), ("lap", S["s15"], S["s16"], 0.5), ("birds", S["s15"], S["s16"], 0.3), ("crowd", S["s15"], S["s16"], 0.2)]
QUIET = [(S["s11"], S["s12"])]      # (the old merchant's line: the music at a third)

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "partner", "young")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": f"{v['id']}/take{v['take']}", "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses)
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1637, "cues": [dict({"k": c[0], "f": int(round(c[1] * FPS)), "g": c[2], "p": c[3]}, **({"dur": c[4]} if len(c) > 4 else {})) for c in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    for c in spec["cues"] + spec["beds"]:
        if c["k"] in ("step", "scuff", "creak"): raise SystemExit("no footsteps, scuffs or creaks")
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    made = np.zeros(N); made_list = []
    for t0, mk, gdb in MADE:
        y = mk() * dbg(gdb); i0 = ns(t0); made[i0:i0 + len(y)] += y[: max(0, N - i0)]; made_list.append({"start": round(t0, 3), "len": round(len(y) / SR, 2), "gain_db": gdb})
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("shanty", DUR, lines)[:, :N]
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
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/tulip-mania.wav"; write_wav(out, mix); os.makedirs("out/tulipMania", exist_ok=True)
    json.dump({"voices": placed, "cues": [dict(c, t=round(c["f"] / FPS, 3)) for c in spec["cues"]], "beds": spec["beds"], "made": made_list, "music": {"piece": "shanty", "quiet": QUIET}, "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/tulipMania/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
