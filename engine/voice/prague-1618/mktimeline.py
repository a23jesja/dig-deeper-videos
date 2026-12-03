# The Defenestration of Prague 1618: the voice's timeline (voice/prague-1618/timeline.json) from the picked takes. Each take is used from just
# before its first word to a little after its last; the captions carry the script's own words on the takes' word times. The pauses between
# lines are set here: a beat before the young noble's "...Wait. Are they moving?" (the film's suspense: do they move?), a beat before the
# older noble's "...So. Now what?", and room after "War, hunger and disease killed millions." Run from engine/.
import json
D = "voice/prague-1618"; L = json.load(open(f"{D}/lines.json", encoding="utf8"))
GAP = {"n1": 0.30, "n2": 0.30, "n3": 0.30, "n4": 0.30, "n5": 0.30, "n6": 0.75, "w7": 0.55, "n8": 0.35, "n9": 0.30, "n10": 0.40, "n11": 0.35, "n12": 0.65, "d13": 0.40, "n14": 0.30, "n15": 0.35, "n16": 0.60, "n17": 0.40}
def script_words(t): return t.replace("...", "").split()
t = 0.0; voices = []
for i, vf, text in L:
    p = json.load(open(f"{D}/{i}/pick.json")); ws = [dict(w) for w in p["words"]]; sw = script_words(text); on, off = ws[0]["a"], ws[-1]["b"]
    if len(sw) == len(ws) + 1 and i == "n2":      # ("sixteen eighteen." is heard as one token, "1618.": its span shared by the two written words)
        last = ws.pop(); m = last["a"] + (last["b"] - last["a"]) * 0.5; ws += [{"w": "sixteen", "a": last["a"], "b": m}, {"w": "eighteen.", "a": m, "b": last["b"]}]
    assert len(sw) == len(ws), (i, sw, [w["w"] for w in ws])
    o = on - 0.004
    voices.append({"id": i, "voice": vf.replace(".json", ""), "start": round(t, 3), "end": round(t + off - on + 0.124, 3), "take": p["take"], "on": on, "off": off, "text": text,
                   "words": [{"w": sw[k], "a": round(t + max(0, w["a"] - o), 3), "b": round(t + max(0, w["b"] - o), 3)} for k, w in enumerate(ws)]})
    t += off - on + 0.124 + GAP.get(i, 0.0)
end = round(voices[-1]["end"] + 1.3, 2)      # (after the last word: the hat tips off the sill, and the film loops)
json.dump({"end": end, "voices": voices}, open(f"{D}/timeline.json", "w", encoding="utf8"), indent=1, ensure_ascii=False)
print("end", end); print(" ".join(f"{v['id']}:{v['start']}" for v in voices))
