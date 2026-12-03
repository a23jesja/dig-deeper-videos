# The sound of the War of Jenkins' Ear 1739 in the Emu look (built from audio/tulip_audio.py, which stays as it is): the recorded voices
# (voice/jenkins-ear: George narrates, Daniel the old Member of Parliament, Will the young sailor) on the timeline; our own sounds from
# craft_sfx on the frames where their causes happen in src/videos/jenkinsEar/film.tsx: the salute's guns (blast), the news sheet in the gust
# (flap, paper), the brig's sails falling slack (flap), the tag (paper), the sword leaving its scabbard (shing), the gull lifting off (flap),
# the newspaper shaken (paper), the jar set on the table (ting), bubbles in its brine (bubble), the draught (flap), the guns along the river
# and at the two forts (blast), the stone breaking from the wall (smash), shot falling in the water (splash), the tokens pushed over the map
# (scratch), the mallet on the die (tap, ting), the medal (ting, coin); beds: the river, the sea, the coffeehouse's murmur and fire, the
# committee room's murmur, the crowd on the quay, the flag, wind. No footsteps, no scuffs, no creaks: the hammocks sway in silence. The
# "shanty" piece under the voice, lowered while the sea is empty after the sword and over the quiet anchorage. Voices at -16 LUFS, the whole
# at -14 LUFS, true peak under -1 dB.
#   python audio/jenkins_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS = 30
TLJ = json.load(open("voice/jenkins-ear/timeline.json", encoding="utf8")); TL = TLJ["voices"]; DUR = TLJ["end"]
WHO = {"n": "narrator", "d": "partner", "w": "young"}
SHOT = {i: a for i, a, b, p in json.load(open("src/videos/jenkinsEar/film.json"))}      # (each shot's start: the cues below are written from them)

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(name):
    p = json.load(open(f"voice/jenkins-ear/{name}/pick.json", encoding="utf8")); a = decode(f"voice/jenkins-ear/{name}/take{p['take']}.mp3")
    a = a[: min(len(a), int((p["words"][-1]["b"] + 0.25) * SR))].copy(); fo = min(len(a), int(0.08 * SR)); a[-fo:] *= np.linspace(1, 0, fo)
    return a, p["line"]
S = SHOT
MADE = []
CUES = [*[("blast", S["s1"] + 0.02 + i * 0.14, 0.34, 0.45) for i in range(8)], ("flap", S["s1"] + 0.5, 0.45, -0.2), ("paper", S["s1"] + 0.62, 0.4, -0.2),          # s1 the salute, gun after gun (frame 1: the hook's hit); the gust in the sheet
        ("flap", S["s2"] + 0.8, 0.5, -0.2), ("flap", S["s2"] + 1.25, 0.45, -0.1),                                                       # s2 the brig's sails fall slack
        ("thud", S["s3"] + 0.3, 0.4, -0.5), ("thud", S["s3"] + 0.75, 0.4, 0.1), ("thud", S["s3"] + 1.15, 0.4, 0.5),                      # s3 the boarders' hands come down on the rail, one after another
        ("paper", S["s4"] + 0.35, 0.4, -0.3),                                                                                           # s4 the tag shaken
        ("shing", S["s5"] + 0.28, 0.7, 0.2),                                                                                            # s5 the sword leaving its scabbard
        ("flap", S["s5b"] + 0.5, 0.45, 0.2), ("flap", S["s5b"] + 0.72, 0.35, 0.3),                                                      # s5b the gull lifts off the yard
        ("paper", S["s6"] + 0.2, 0.45, -0.3), ("paper", S["s6"] + 0.9, 0.45, -0.3), ("paper", S["s6"] + 1.7, 0.45, -0.3),               # s6 the newspaper shaken
        ("ting", S["s7"] + 0.95, 0.5, -0.1), ("thunk", S["s7"] + 0.95, 0.35, -0.1),                                                     # s7 the jar set down on the table
        ("bubble", S["s7b"] + 0.3, 0.4, -0.1), ("bubble", S["s7b"] + 0.95, 0.35, -0.1),                                                 # s7b bubbles in the brine
        ("flap", S["s9"] + 0.14, 0.35, 0.3),                                                                                            # s9 the draught
        *[("blast", S["s10"] + 0.15 + i * 0.36, 0.38, -0.6 + 0.24 * i) for i in range(6)],                                              # s10 the saluting guns along the far bank
        *[("blast", S["s11"] + 0.05 + i * 0.25, 0.42, -0.5 + 0.12 * i) for i in range(8)], ("smash", S["s11"] + 1.0, 0.7, 0.4), ("rope", S["s11"] + 1.4, 0.45, 0.4),      # s11 the six ships' broadsides; the stone breaks from the wall; the flag run down
        ("blast", S["s12"] + 0.25, 0.2, 0.5),                                                                                           # s12 a far gun
        ("scratch", S["s13"] + 0.25, 0.5, 0.0, 0.85),                                                                                   # s13 the tokens pushed along the coast
        ("tap", S["s14"] + 0.3, 0.7, -0.2), ("ting", S["s14"] + 0.3, 0.45, -0.2), ("tap", S["s14"] + 0.62, 0.7, -0.2), ("ting", S["s14"] + 0.62, 0.45, -0.2),          # s14 the mallet on the die, twice
        ("scratch", S["s14b"] + 0.08, 0.45, 0.2, 0.4), ("ting", S["s14b"] + 0.6, 0.4, 0.0),                                             # s14b the die drawn away; the medal's gleam
        ("coin", S["s14c"] + 0.15, 0.5, 0.2),                                                                                           # s14c the medal held up
        *[("blast", S["s15"] + 0.1 + i * 0.22, 0.5, 0.5 - 0.15 * i) for i in range(6)], ("splash", S["s15"] + 0.45, 0.6, -0.2), ("splash", S["s15"] + 0.95, 0.6, 0.1), ("splash", S["s15"] + 1.15, 0.5, -0.4),      # s15 the fort's guns answer; their shot falls among the ships
        ("splash", S["s15b"] + 0.22, 0.55, 0.3),                                                                                        # s15b a shot falls close
        *[("scratch", S["s17"] + 0.15 + i * 0.26, 0.35, -0.3 + 0.1 * i, 0.3) for i in range(7)],                                        # s17 tokens sliding in from every side
        ("scratch", S["s18"] + 0.1, 0.45, 0.0, 0.6),                                                                                    # s18 every token sliding back
        ("flap", S["s19"] + 0.7, 0.45, -0.2), ("paper", S["s19"] + 0.82, 0.4, -0.2)]                                                    # s19 the gust in the sheet again
BEDS = [("lap", S["s1"], S["s2"], 0.5), ("street", S["s1"], S["s2"], 0.25), ("sea", S["s2"], S["s6"], 0.5), ("wind", S["s5b"], S["s6"], 0.3), ("crowd", S["s6"], S["s7"], 0.35), ("fire", S["s6"], S["s7"], 0.3),
        ("court", S["s7"], S["s9"], 0.25), ("wind", S["s9"], S["s10"], 0.25), ("crowd", S["s10"], S["s11"], 0.5), ("flap", S["s10"], S["s11"], 0.35), ("lap", S["s10"], S["s11"], 0.3), ("sea", S["s11"], S["s13"], 0.45),
        ("fire", S["s14"], S["s14b"], 0.2), ("fire", S["s14c"], S["s15"], 0.2), ("sea", S["s15"], S["s16"], 0.5), ("lap", S["s16"], S["s17"], 0.5), ("wind", S["s16"], S["s17"], 0.2), ("lap", S["s19"], DUR, 0.5), ("street", S["s19"], DUR, 0.25)]
QUIET = [(S["s5b"], S["s6"]), (S["s16"], S["s17"])]      # (the empty sea after the sword; the quiet anchorage: the music at a third)

def main():
    N = ns(DUR + 0.3); buses = {k: np.zeros(N) for k in ("narrator", "partner", "young")}; placed = []
    for v in TL:
        a, line = take(v["id"]); i0 = int(v["start"] * SR); who = WHO[v["id"][0]]; buses[who][i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": who, "take": f"{v['id']}/take{v['take']}", "text": line, "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = sum(buses[k] * dbg(-16 - integrated(st(buses[k]))) for k in buses)
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1739, "cues": [dict({"k": c[0], "f": int(round(c[1] * FPS)), "g": c[2], "p": c[3]}, **({"dur": c[4]} if len(c) > 4 else {})) for c in CUES],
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
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/jenkins-ear.wav"; write_wav(out, mix); os.makedirs("out/jenkinsEar", exist_ok=True)
    json.dump({"voices": placed, "cues": [dict(c, t=round(c["f"] / FPS, 3)) for c in spec["cues"]], "beds": spec["beds"], "made": made_list, "music": {"piece": "shanty", "quiet": QUIET}, "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/jenkinsEar/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
