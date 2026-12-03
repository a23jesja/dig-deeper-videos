# The tulip mania: the picked takes on the film's timeline (timeline.json) and the film's shots on their plates (src/videos/tulipMania/film.json).
# Each line's start is set by hand against the shot list; the script refuses a start that would overlap the line before. Run from engine/.
import json, math
D = "voice/tulip-mania"
STARTS = {"n1": 0.05, "n2": 2.40, "n3": 4.40, "n4": 7.50, "n5": 9.70, "w6": 12.66, "n7": 14.40, "n8": 17.15, "n9": 21.10, "d10": 23.90, "n11": 25.50, "n12": 28.40, "n13": 31.33, "n14": 33.92, "n15": 36.35, "n16": 39.70}
END = 41.5
voices = []; prev = 0.0
for i, vf, text in json.load(open(f"{D}/lines.json", encoding="utf8")):
    p = json.load(open(f"{D}/{i}/pick.json", encoding="utf8")); dur = round(p["words"][-1]["b"] + 0.25, 2); s = STARTS[i]
    assert s >= prev - 0.02, (i, s, prev); prev = s + dur      # (the sound script's own rule: no take starts before the one before it has ended)
    voices.append({"id": i, "start": s, "dur": dur, "take": p["take"]})
assert voices[-1]["start"] + voices[-1]["dur"] <= END + 0.05
json.dump({"voices": voices, "end": END}, open(f"{D}/timeline.json", "w"), indent=1)
# the shots: id, start, plate (24 shots; the cuts on the frame grid, never after their frame's own time)
CUTS = [("s1", 0.0, "scale"), ("s2", 2.3, "town"), ("s3", 4.3, "garden"), ("s4", 7.3, "petal"), ("s5", 9.6, "tavern"), ("s6", 12.5, "tavernC"), ("s7", 14.3, "slateC"),
        ("s7b", 15.9, "tavernC"), ("s8", 17.0, "window"), ("s8b", 18.6, "slateC"), ("s9", 19.3, "tavern"), ("s10", 21.0, "door"), ("s11", 23.6, "roomM"), ("s12", 25.4, "bookT"),
        ("s12b", 27.0, "study"), ("s13", 28.3, "shelf"), ("s13c", 898 / 30, "tavernC"), ("s13b", 919 / 30, "ledgerT"), ("s14", 949 / 30, "ledgerT"), ("s14b", 985 / 30, "tavernC"), ("s14c", 33.8, "ledgerT"),      # (v2: frames 849, 898, 919, 949, 985, 1014: no stretch without a face over 2.2 s)
        ("s14d", 34.9, "roomM"),
        ("s15", 36.2, "stall"), ("s16", 38.0, "bookT"), ("s17", 39.5, "scale")]
fr = lambda t: math.floor(round(t * 30) / 30 * 1e4) / 1e4
film = [[i, fr(a), fr(CUTS[k + 1][1]) if k + 1 < len(CUTS) else END, p] for k, (i, a, p) in enumerate(CUTS)]
json.dump(film, open("src/videos/tulipMania/film.json", "w"))
for i, a, b, p in film: print(f"{i:5s} {a:6.2f}-{b:6.2f} ({b - a:4.2f} s) {p}")
print(len(film), "shots, end", END)
