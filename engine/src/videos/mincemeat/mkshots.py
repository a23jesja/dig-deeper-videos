# Operation Mincemeat 1943 (Emu look): writes shots.json. The plates (one camera each, rendered by set.py --spec src/videos/mincemeat, each in
# its own look) and the film's shots, each on a plate (its "plate" key: set.py writes its camera only), on the recorded lines' starts
# (voice/mincemeat/timeline.json). Run from engine/.
import json, os
K0 = 30000.0; MAP, OFF, TE, STR, SUB, QUAY, ROOM, MR, CO, BE, HI, HZ = K0 + 100, K0 + 200, K0 + 240, K0 + 300, K0 + 400, K0 + 500, K0 + 600, K0 + 700, K0 + 900, K0 + 1500, K0 + 2000, 60.0
CAM = {
 "sea":     ([K0, -1.58, 0.375], [K0, 8.366, -0.666], 28, "dawn"),                       # (the dawn sea, low and close: the briefcase rides it at the origin; the far coast of Huelva)
 "map":     ([MAP + 0.25, -2.0, 4.1], [MAP - 0.42, 3.36, -4.316], 28, "night"),          # (the map table from above, the whole sheet, slightly tilted)
 "mapC":    ([MAP + 0.14, -0.78, 2.47], [MAP, -0.05, 0.8], 50, "night"),                 # (close on the sheet's middle: Sicily)
 "office":  ([OFF + 0.015, -2.41, 1.3], [OFF + 0.015, 7.575, 0.745], 35, "night"),       # (the London office: the desk, the two officers behind it)
 "office2": ([OFF, -1.46, 1.55], [OFF, 8.516, 0.859], 35, "night"),                      # (closer on the two)
 "ward":    ([OFF - 2.38, -0.75, 1.27], [OFF - 2.832, 9.24, 1.21], 30, "night"),         # (the wardrobe's rail: the uniform is hung on it)
 "deskA":   ([OFF - 0.1, 0.9, 2.64], [OFF, 0.9, 0.78], 35, "night"),                     # (the desk's top from straight above; the picture's top is the desk's right end, +x)
 "deskB":   ([OFF - 1.25, -0.25, 1.065], [OFF + 6.222, 6.36, 0.375], 26, "night"),       # (low across the desk from its near left corner: the briefcase stands on it)
 "tele":    ([TE, -1.35, 2.75], [TE, 4.88, -5.073], 32, "night"),                        # (the signals table from above and in front: the teleprinter)
 "street":  ([STR + 0.54, -0.8, 0.5], [STR - 4.126, 7.991, -0.508], 22, "night"),        # (the doorway's step, low and close, from its right)
 "seaN":    ([SUB, -25.7, 3.85], [SUB, -15.709, 3.422], 28, "night"),                    # (the night sea: the submarine surfaces across the frame)
 "tower":   ([SUB - 1.08, -5.09, 4.91], [SUB + 0.981, 4.623, 6.095], 50, "night"),       # (the conning tower's rim, close: the captain above it)
 "quay":    ([QUAY + 0.2, -4.56, 2.2], [QUAY + 0.2, 5.412, 1.447], 28, "dawn"),          # (the quay from the water)
 "room":    ([ROOM + 0.1, -2.35, 1.72], [ROOM + 0.1, 7.49, -0.063], 35, "day"),          # (the shuttered room: the man in grey behind his desk)
 "maproom": ([MR + 1.32, -0.78, 1.3], [MR - 3.126, 8.167, 0.767], 28, "night"),          # (the plain map room, from the clerk's right: the board behind him)
 "coast":   ([CO, -200.0, 20.0], [CO, -190.038, 19.123], 35, "day"),                     # (the coast: the sea, the viaduct)
 "beach":   ([BE - 9.5, -7.0, 2.6], [BE - 5.752, 2.27, 2.445], 22, "dawn"),              # (the beach at dawn, toward the sea and a little to the right: all three craft)
 "hill":    ([HI - 1.1, -10.1, 60.75], [HI - 0.038, -0.35, 62.702], 26, "day"),          # (the hilltop: the flagpole against the sky)
}
HIDE = {}
FILM = json.load(open(__file__.replace("mkshots.py", "film.json"))) if os.path.exists(__file__.replace("mkshots.py", "film.json")) else []      # ([id, t0, t1, plate], written from the voice timeline)
cam = lambda c: {"from": [c[0], c[0]], "at": c[1], "lens": c[2]}
out = [{"id": i, "t0": a, "t1": b, "light": CAM[p][3], "plate": p, "cam": cam(CAM[p])} for i, a, b, p in FILM]
out += [{"id": k, "t0": 100.0 + j, "t1": 100.5 + j, "light": c[3], "cam": cam(c), **({"hide": HIDE[k]} if k in HIDE else {})} for j, (k, c) in enumerate(CAM.items())]      # (the plates themselves, outside the film's time)
json.dump({"fps": 30, "shots": out}, open(__file__.replace("mkshots.py", "shots.json"), "w"), indent=1); print(len(out), "shots")
