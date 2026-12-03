# Operation Mincemeat: the picked takes on the film's timeline (timeline.json) and the film's shots on their plates (src/videos/mincemeat/film.json).
# Each line's start is set by hand against the shot list; the script refuses a start that would overlap the line before. Run from engine/.
import json
D = "voice/mincemeat"
STARTS = {"n1": 0.05, "n2": 1.80, "n3": 5.25, "n4": 7.15, "n5": 10.15, "n6": 12.90, "d7": 16.85, "n8": 19.15, "n9": 22.35, "n10": 25.00, "n11": 28.50,
          "n12": 32.35, "w13": 34.80, "n14": 36.25, "n15": 39.65, "n16": 42.75, "n17": 44.80}
END = 46.2
voices = []; prev = 0.0
for i, vf, text in json.load(open(f"{D}/lines.json", encoding="utf8")):
    p = json.load(open(f"{D}/{i}/pick.json", encoding="utf8")); dur = round(p["words"][-1]["b"] + 0.25, 2); s = STARTS[i]
    assert s >= prev - 0.02, (i, s, prev); prev = s + dur - 0.2
    voices.append({"id": i, "start": s, "dur": dur, "take": p["take"]})
assert voices[-1]["start"] + voices[-1]["dur"] <= END + 0.05
json.dump({"voices": voices, "end": END}, open(f"{D}/timeline.json", "w"), indent=1)
# the shots: id, start, end, plate (25 shots; the cuts on the frame grid)
CUTS = [("s1", 0.0, "sea"), ("s2", 1.75, "map"), ("s3", 4.15, "mapC"), ("s4", 5.2, "office"), ("s5", 7.1, "street"), ("s6", 9.6, "ward"), ("s6b", 11.2, "deskA"),
        ("s7", 12.85, "deskA"), ("s8", 16.3, "office2"), ("s9", 19.1, "deskB"), ("s10", 22.3, "deskA"), ("s11", 24.9, "seaN"), ("s11b", 25.9, "tower"), ("s12", 26.75, "seaN"),
        ("s13", 28.45, "quay"), ("s14", 29.8, "room"), ("s15", 32.3, "tele"), ("s16", 34.7, "maproom"), ("s17", 36.2, "map"), ("s18", 38.2, "coast"), ("s19", 39.6, "beach"),
        ("s20", 40.9, "hill"), ("s21", 42.3, "deskA"), ("s22", 44.75, "sea")]
import math
fr = lambda t: math.floor(round(t * 30) / 30 * 1e4) / 1e4      # (never after its frame's own time)
film = [[i, fr(a), fr(CUTS[k + 1][1]) if k + 1 < len(CUTS) else END, p] for k, (i, a, p) in enumerate(CUTS)]
json.dump(film, open("src/videos/mincemeat/film.json", "w"))
for i, a, b, p in film: print(f"{i:5s} {a:6.2f}-{b:6.2f} ({b - a:4.2f} s) {p}")
print(len(film), "shots, end", END)
