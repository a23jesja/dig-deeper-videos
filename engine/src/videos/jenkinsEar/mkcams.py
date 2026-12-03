# The War of Jenkins' Ear (Emu look): cams.json from the plates' cameras (cam/<plate>.json, written by set.py) and each film shot on its plate's
# camera. Run from engine/ after mkshots.py and a plate render.
import json, glob, os
D = os.path.dirname(os.path.abspath(__file__))
c = {os.path.basename(f)[:-5]: json.load(open(f))["frames"][0] for f in glob.glob(os.path.join(D, "cam", "*.json"))}
for q in json.load(open(os.path.join(D, "shots.json")))["shots"]:
    if "plate" in q and q["plate"] in c: c[q["id"]] = c[q["plate"]]
json.dump(c, open(os.path.join(D, "cams.json"), "w")); print(len(c), "cams")
