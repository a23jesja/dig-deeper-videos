# The Defenestration of Prague 1618 (Emu look): writes shots.json. So far the plates of the sheet of the fall (one camera each, rendered by
# set.py --spec src/videos/prague1618, each in its own look). Run from engine/.
import json
PR0 = 160000.0
CAM = {
 "wall":  ([PR0 + 3.0, -22.0, 1.5], [PR0 + 0.4, 0.0, 22.5], 40, "day"),      # (the castle's wall from across the ditch, looking up at the high window; no ground in the frame)
 "wallC": ([PR0 + 3.0, -22.0, 1.5], [PR0, 0.0, 21.4], 150, "day"),     # (the window alone, from the same place: the young noble at the sill, shot 11)
}
cam = lambda c: {"from": [c[0], c[0]], "at": c[1], "lens": c[2]}
out = [{"id": k, "t0": 100.0 + j, "t1": 100.5 + j, "light": c[3], "cam": cam(c)} for j, (k, c) in enumerate(CAM.items())]
json.dump({"fps": 30, "shots": out}, open(__file__.replace("mkshots.py", "shots.json"), "w"), indent=1); print(len(out), "shots")
