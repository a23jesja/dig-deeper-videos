# The Toledo War 1835 (Emu look): writes shots.json. The plates (one camera each, rendered by set.py --spec src/videos/toledoWar, each in its
# own look) and the film's shots, each on a plate (its "plate" key: set.py writes its camera only), on the recorded lines' starts
# (film.json). Run from engine/.
import json, os
W0 = 48000.0; FL, MP, OF, CL, ST, PR, SN, RK = W0, W0 + 300, W0 + 500, W0 + 700, W0 + 900, W0 + 1100, W0 + 1300, W0 + 1500
CAM = {
 "field":     ([FL, -3.5, 1.6], [FL, 6.465, 0.763], 40, "day"),                            # (the two men face to face, whole with their arms; the stake between them, the river and the far woods behind)
 "fieldW":    ([FL, -2.6, 2.5], [FL, 7.103, 0.081], 14, "day"),                           # (higher and further back on the same axis: both files, both flag poles, the signpost's place, the river)
 "fieldC":    ([FL - 0.45, -1.15, 1.5], [FL - 0.45, 8.773, 0.264], 40, "day"),            # (close on the left man)
 "map":       ([MP + 0.25, -2.0, 4.1], [MP - 0.42, 3.36, -4.316], 28, "night"),           # (the map table from above, the whole sheet, slightly tilted)
 "office":    ([OF, -2.2, 1.2], [OF, 7.799, 1.087], 32, "night"),                         # (the office: the two officials behind the bare table)
 "officeC":   ([OF, -1.1, 1.45], [OF, 8.843, 0.387], 40, "night"),                        # (close on the young governor)
 "clearing":  ([CL - 0.3, -1.3, 1.5], [CL + 1.061, 8.386, -0.579], 22, "day"),            # (the two surveyors, their rod at the right, the treeline behind)
 "clearingW": ([CL - 0.2, -2.5, 1.8], [CL - 0.2, 7.348, 0.064], 14, "day"),               # (wider: the four men round them, the tree with the slate at the left)
 "clearingC": ([CL - 0.45, -1.15, 1.5], [CL - 0.45, 8.773, 0.264], 40, "day"),            # (close on the left surveyor)
 "street":    ([ST - 0.53, -1.33, 1.45], [ST - 0.53, 8.646, 0.752], 24, "day"),           # (the deputy in the street, the young man in the doorway)
 "doorC":     ([ST + 0.05, -0.15, 1.4], [ST + 0.05, 9.85, 1.4], 30, "day"),               # (the doorway, close: its uprights inside the frame)
 "windowC":   ([ST + 2.1, -1.15, 1.6], [ST + 2.1, 8.845, 1.277], 35, "day"),              # (the window from outside: the brother inside)
 "step":      ([ST + 0.2, 1.45, 0.78], [ST - 1.505, 11.117, -1.128], 22, "day"),          # (low and close on the door's step: the hat)
 "deputyC":   ([ST - 0.9, -1.15, 1.5], [ST - 0.9, 8.773, 0.264], 40, "day"),              # (close on the deputy)
 "president": ([PR, -2.1, 1.2], [PR, 7.899, 1.087], 32, "night"),                         # (the President behind his bare desk)
 "snow":      ([SN + 0.11, -1.8, 1.5], [SN + 0.11, 8.114, 0.195], 28, "day"),             # (the lone man in the snow)
 "rock":      ([RK + 1.18, -0.09, 1.3], [RK - 2.355, 9.264, 1.3], 16, "day"),             # (the rock face at the left, the man beside it)
}
HIDE = {}
FILM = json.load(open(__file__.replace("mkshots.py", "film.json"))) if os.path.exists(__file__.replace("mkshots.py", "film.json")) else []      # ([id, t0, t1, plate], written from the voice timeline)
cam = lambda c: {"from": [c[0], c[0]], "at": c[1], "lens": c[2]}
out = [{"id": i, "t0": a, "t1": b, "light": CAM[p][3], "plate": p, "cam": cam(CAM[p])} for i, a, b, p in FILM]
out += [{"id": k, "t0": 100.0 + j, "t1": 100.5 + j, "light": c[3], "cam": cam(c), **({"hide": HIDE[k]} if k in HIDE else {})} for j, (k, c) in enumerate(CAM.items())]      # (the plates themselves, outside the film's time)
json.dump({"fps": 30, "shots": out}, open(__file__.replace("mkshots.py", "shots.json"), "w"), indent=1); print(len(out), "shots")
