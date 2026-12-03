# The Defenestration of Prague 1618 (Emu look): writes shots.json. The plates (one camera each, rendered by set.py --spec src/videos/prague1618,
# each in its own look) and the film's 25 shots, each on a plate (its "plate" key: set.py writes its camera only). The cuts sit on the voice
# (voice/prague-1618/timeline.json): at a line's first word, or inside a line at a word's start. Run from engine/.
import json
PR0 = 160000.0; CH0, CY0, PS0, MT0, PV0, FD0, VL0 = PR0 + 300, PR0 + 900, PR0 + 1200, PR0 + 1500, PR0 + 8000, PR0 + 4200, PR0 + 5400
TL = json.load(open("voice/prague-1618/timeline.json", encoding="utf8")); V = {v["id"]: v for v in TL["voices"]}
st = lambda i: V[i]["start"]
wd = lambda i, k: V[i]["words"][k]["a"]      # (the start of line i's word k)
CAM = {
 "wall":     ([PR0 + 3.0, -22.0, 1.5], [PR0 + 0.4, 0.0, 22.5], 40, "day"),      # (the castle's wall from across the ditch, looking up at the high window; no ground in the frame)
 "wallN":    ([PR0 + 3.0, -22.0, 1.5], [PR0 + 0.25, 0.0, 18.2], 58, "day"),         # (the same wall, nearer: the window in the frame's upper third, the bare wall under it for the falls; no ground in the frame)
 "wallC":    ([PR0 + 3.0, -22.0, 1.5], [PR0, 0.0, 21.4], 150, "day"),            # (the window alone, from the same place: the young noble at the sill, shot 11)
 "ditch":    ([PR0 + 0.5, -14.5, 1.5], [PR0, -6.4, 1.45], 40, "day"),            # (the grassy bank at the wall's foot: heads rise behind it, shot 12)
 "chWin":    ([CH0 + 1.0, -3.6, 1.5], [CH0 + 1.6, 3.0, 1.9], 30, "day"),         # (the chamber toward its tall open window)
 "chWide":   ([CH0 - 1.9, -3.4, 1.5], [CH0 - 2.0, 2.5, 1.35], 28, "day"),         # (the chamber wide: the door on the left, the table before the tapestry)
 "chDoor":   ([CH0 - 2.2, -3.6, 1.5], [CH0 - 3.6, 3.0, 1.35], 30, "day"),        # (toward the door, the door right of the middle: the front noble stands left of it)
 "chC":      ([CH0 + 1.6, -1.6, 1.6], [CH0 + 1.6, 3.0, 1.08], 40, "day"),        # (close before the window, looking a little down: a big face against the sky)
 "city":     ([PV0, -120.0, 16.0], [PV0 - 10.0, 500.0, 62.0], 42, "day"),        # (Prague from across the river: the castle on its ridge, the roofs below)
 "cityN":    ([PV0, -120.0, 16.0], [PV0 - 10.0, 500.0, 62.0], 42, "night"),      # (the same by night)
 "yard":     ([CY0 - 0.5, -13.0, 2.2], [CY0 - 0.5, 6.0, 4.6], 22, "day"),        # (the courtyard wide: walls, the poles, the bell tower)
 "yardM":    ([CY0 + 0.6, -3.5, 1.5], [CY0 + 0.6, 6.0, 1.7], 35, "day"),         # (one man in the courtyard, the wall behind him)
 "yardWall": ([CY0 + 1.9, 6.5, 1.6], [CY0 + 1.9, 12.0, 1.7], 30, "day"),         # (a stretch of the courtyard's wall, close: the two pamphlets pinned side by side)
 "print":    ([PS0 + 0.9, -2.2, 1.4], [PS0 + 1.0, 2.0, 1.3], 26, "day"),          # (the press, near: the printer stands before its left post)
 "printC":   ([PS0 - 0.8, -1.9, 1.4], [PS0 - 0.8, 1.3, 1.0], 35, "day"),         # (the counter close: the stacks)
 "map":      ([MT0, -0.02, 4.6], [MT0, 0.0, 0.8], 30, "day"),                    # (the map table from straight above)
 "field":    ([FD0, -16.0, 1.8], [FD0, 30.0, 3.0], 24, "day"),                   # (an open field, low hills far off)
 "village":  ([VL0, -4.0, 1.3], [VL0 + 0.3, 8.0, 1.8], 26, "day"),               # (a village in snow: a house's door near on the left, the broken cart, the burnt house beyond)
}
FILM = [("s1", 0.0, "wallN"), ("s2", wd("n1", 4), "chWin"), ("s3", st("n2"), "city"), ("s4", st("n3"), "yardM"), ("s5", wd("n3", 5), "yard"),
        ("s6", st("n4"), "chWide"), ("s7", wd("n4", 4), "chDoor"), ("s8", st("n5"), "wallN"), ("s9", st("n5") + 1.15, "chWin"), ("s10", st("n6") + 0.63, "wallN"),
        ("s11", st("n6") + 1.63, "wallC"), ("s12", st("n8") - 0.29, "ditch"), ("s13", st("n9"), "printC"), ("s14", wd("n9", 3), "print"), ("s15", st("n10"), "printC"),
        ("s16", wd("n10", 3), "printC"), ("s17", st("n11") - 0.2, "yardWall"), ("s18", st("n12"), "yard"), ("s19", st("d13") - 0.66, "chC"), ("s20", st("n14"), "map"),
        ("s21", wd("n14", 6), "field"), ("s22", st("n15"), "field"), ("s23", st("n16"), "village"), ("s24", st("n17"), "cityN"), ("s25", st("n18") - 0.15, "chWin")]
END = TL["end"]
cam = lambda c: {"from": [c[0], c[0]], "at": c[1], "lens": c[2]}
out = [{"id": i, "t0": round(a, 3), "t1": round(FILM[k + 1][1] if k + 1 < len(FILM) else END, 3), "light": CAM[p][3], "plate": p, "cam": cam(CAM[p])} for k, (i, a, p) in enumerate(FILM)]
out += [{"id": k, "t0": 100.0 + j, "t1": 100.5 + j, "light": c[3], "cam": cam(c)} for j, (k, c) in enumerate(CAM.items())]      # (the plates themselves, outside the film's time)
json.dump({"fps": 30, "shots": out}, open(__file__.replace("mkshots.py", "shots.json"), "w"), indent=1); print(len(out), "shots"); print([(q["id"], q["t0"]) for q in out[:25]])
