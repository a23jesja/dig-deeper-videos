# The War of Jenkins' Ear: the picked takes on the film's timeline (timeline.json) and the film's shots on their plates
# (src/videos/jenkinsEar/film.json). Each line's start is set by hand against the shot list; the script refuses a start that would overlap
# the line before. Run from engine/.
import json, math
D = "voice/jenkins-ear"
STARTS = {"n1": 0.05, "n2": 2.50, "n3": 4.50, "n4": 7.15, "n5": 9.70, "n6": 12.20, "n7": 15.55, "d8": 19.95, "n9": 21.35, "n10": 23.05, "n11": 25.65,
          "w12": 28.40, "n13": 29.20, "n14": 30.95, "n15": 33.65, "n16": 35.95, "n17": 38.60, "n18": 41.50, "n19": 42.55}
END = 44.6
voices = []; prev = 0.0
for i, vf, text in json.load(open(f"{D}/lines.json", encoding="utf8")):
    p = json.load(open(f"{D}/{i}/pick.json", encoding="utf8")); dur = round(p["words"][-1]["b"] + 0.25, 2); s = STARTS[i]
    assert s >= prev - 0.02, (i, s, prev); prev = s + dur      # (the sound script's own rule: no take starts before the one before it has ended)
    voices.append({"id": i, "start": s, "dur": dur, "take": p["take"]})
assert voices[-1]["start"] + voices[-1]["dur"] <= END + 0.05
json.dump({"voices": voices, "end": END}, open(f"{D}/timeline.json", "w"), indent=1)
# the shots: id, start, plate (24 shots; the cuts on the frame grid, never after their frame's own time)
CUTS = [("s1", 0.0, "river"), ("s2", 2.4, "sea"), ("s3", 4.35, "deck"), ("s4", 7.0, "deck2"), ("s5", 9.55, "deckC"), ("s5b", 10.45, "seaG"), ("s6", 12.15, "coffee"),
        ("s7", 15.5, "committee"), ("s7b", 18.4, "jar"), ("s8", 19.9, "committeeC"), ("s9", 21.2, "jar"), ("s10", 23.0, "riverW"), ("s11", 25.6, "fort"), ("s12", 27.9, "deckC"),
        ("s13", 29.15, "map"), ("s14", 30.6, "maker"), ("s14b", 31.5, "bench"), ("s14c", 32.7, "maker"), ("s15", 33.6, "fort"), ("s15b", 35.0, "deckC"), ("s16", 35.9, "fortD"),
        ("s17", 38.4, "mapMP"), ("s18", 41.3, "map"), ("s19", 42.4, "river")]
fr = lambda t: math.floor(round(t * 30) / 30 * 1e4) / 1e4
film = [[i, fr(a), fr(CUTS[k + 1][1]) if k + 1 < len(CUTS) else END, p] for k, (i, a, p) in enumerate(CUTS)]
json.dump(film, open("src/videos/jenkinsEar/film.json", "w"))
for i, a, b, p in film: print(f"{i:5s} {a:6.2f}-{b:6.2f} ({b - a:4.2f} s) {p}")
print(len(film), "shots, end", END)
