# The Toledo War: the picked takes on the film's timeline (timeline.json) and the film's shots on their plates
# (src/videos/toledoWar/film.json). Each line's start is set by hand against the shot list; the script refuses a start that would overlap
# the line before. Run from engine/.
import json, math
D = "voice/toledo-war"
STARTS = {"n1": 0.05, "n2": 3.70, "n3": 7.15, "w4": 9.40, "n5": 10.50, "n6": 12.10, "d7": 16.10, "n8": 17.60, "n9": 20.45, "n10": 23.65, "n11": 25.25,
          "n12": 28.40, "n13": 30.65, "n14": 33.10, "n15": 35.45, "n16": 37.35}
END = 40.2
voices = []; prev = 0.0
for i, vf, text in json.load(open(f"{D}/lines.json", encoding="utf8")):
    p = json.load(open(f"{D}/{i}/pick.json", encoding="utf8")); dur = round(p["words"][-1]["b"] + 0.25, 2); s = STARTS[i]
    assert s >= prev - 0.02, (i, s, prev); prev = s + dur      # (the sound script's own rule: no take starts before the one before it has ended)
    voices.append({"id": i, "start": s, "dur": dur, "take": p["take"]})
assert voices[-1]["start"] + voices[-1]["dur"] <= END + 0.05
json.dump({"voices": voices, "end": END}, open(f"{D}/timeline.json", "w"), indent=1)
# the shots: id, start, plate (22 shots; the cuts on the frame grid, never after their frame's own time)
CUTS = [("s1", 0.0, "field"), ("s1b", 2.1, "fieldW"), ("s2", 3.7, "map"), ("s3", 5.6, "office"), ("s4", 7.1, "officeC"), ("s5", 9.3, "fieldC"), ("s6", 10.4, "fieldW"),
        ("s7", 12.0, "clearing"), ("s7b", 13.6, "clearingW"), ("s8", 16.0, "clearingC"), ("s9", 17.5, "street"), ("s10", 20.3, "doorC"), ("s10b", 22.0, "windowC"),
        ("s11", 23.5, "step"), ("s12", 25.1, "deputyC"), ("s13", 28.2, "president"), ("s14", 30.5, "officeC"), ("s15", 31.7, "map"), ("s16", 33.0, "snow"),
        ("s17", 35.3, "rock"), ("s18", 37.2, "fieldW"), ("s19", 38.7, "field")]
fr = lambda t: math.floor(round(t * 30) / 30 * 1e4) / 1e4
film = [[i, fr(a), fr(CUTS[k + 1][1]) if k + 1 < len(CUTS) else END, p] for k, (i, a, p) in enumerate(CUTS)]
json.dump(film, open("src/videos/toledoWar/film.json", "w"))
for i, a, b, p in film: print(f"{i:5s} {a:6.2f}-{b:6.2f} ({b - a:4.2f} s) {p}")
print(len(film), "shots, end", END)
