# The Great Moon Hoax: the voice's timeline (voice/moon-hoax/timeline.json) from the picked takes. Each take is used from just before its first
# word to a little after its last (as the mix trims it); the captions carry the script's own words on the takes' word times. The pauses
# between lines are set here: short ones through the list of creatures, a beat before "None of it was true." and a longer one after the line
# on Locke (the door and the spilled ink: the film's suspense and comedy), before the old reader's deadpan. Run from engine/.
import json
D = "voice/moon-hoax"; L = json.load(open(f"{D}/lines.json", encoding="utf8"))
GAP = {"n1": 0.30, "n2": 0.30, "n3": 0.30, "n4": 0.35, "n5": 0.25, "n6": 0.25, "n7": 0.25, "n8": 0.35, "w9": 0.30, "n10": 0.55, "n11": 0.35, "n12": 0.35, "n13": 0.90, "d14": 0.35, "n15": 0.30, "n16": 0.30, "n17": 0.45}
def script_words(t): return t.replace("...", "").split()
t = 0.0; voices = []
for i, vf, text in L:
    p = json.load(open(f"{D}/{i}/pick.json")); ws = [dict(w) for w in p["words"]]; sw = script_words(text); on, off = ws[0]["a"], ws[-1]["b"]
    if len(sw) == len(ws) + 1 and i == "n2":      # ("Eighteen thirty-five." is heard as one token, "1835.": its span shared by the two written words)
        last = ws.pop(); m = last["a"] + (last["b"] - last["a"]) * 0.47; ws += [{"w": "Eighteen", "a": last["a"], "b": m}, {"w": "thirty-five.", "a": m, "b": last["b"]}]
    assert len(sw) == len(ws), (i, sw, [w["w"] for w in ws])
    o = on - 0.004
    voices.append({"id": i, "voice": vf.replace(".json", ""), "start": round(t, 3), "end": round(t + off - on + 0.124, 3), "take": p["take"], "on": on, "off": off, "text": text,
                   "words": [{"w": sw[k], "a": 0.0 if t == 0 and k == 0 else round(t + max(0, w["a"] - o), 3), "b": round(t + max(0, w["b"] - o), 3)} for k, w in enumerate(ws)]})      # (the film's first word is on frame 0)
    t += off - on + 0.124 + GAP.get(i, 0.0)
end = 46.6      # (after the last word (45.31 s): Herschel's sigh, then the bat-man of frame 1 blinks for 1.25 s and the film loops)
json.dump({"end": end, "voices": voices}, open(f"{D}/timeline.json", "w", encoding="utf8"), indent=1, ensure_ascii=False)
print("end", end); [print(v["id"], v["start"], v["end"]) for v in voices]
