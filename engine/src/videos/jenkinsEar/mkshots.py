# The War of Jenkins' Ear (Emu look): writes shots.json. The plates (one camera each, rendered by set.py --spec src/videos/jenkinsEar, each in
# its own look, each hiding every place but its own) and the film's shots, each on a plate (its "plate" key: set.py writes its camera only),
# on the recorded lines' starts (film.json). Run from engine/.
import json, os
J0 = 42000.0; LR, CS, DK, CF, CR, HF, MT, WS = J0, J0 + 400, J0 + 600, J0 + 800, J0 + 1000, J0 + 1400, J0 + 1700, J0 + 1900
CAM = {
 "river":      ([LR + 0.35, -2.75, 2.95], [LR - 0.791, 7.091, 1.589], 35, "day"),          # (the London riverside from the land side: the news seller, the Thames, the far bank)
 "riverW":     ([LR - 3.246, -1.616, 3.3], [LR + 3.446, 5.816, 3.3], 20, "day"),           # (wide along the quay, from just above head height: the crowd of three whole, the flagpole at the right)
 "sea":        ([CS - 8.0, -51.0, 7.0], [CS - 8.0, -41.023, 6.316], 35, "day"),            # (the open Caribbean sea: the brig and the sloop)
 "seaG":       ([CS - 150.0, 0.0, 5.0], [CS - 150.0, 9.963, 5.854], 28, "day"),            # (sea and sky under a ship's yard: the gull)
 "deck":       ([DK - 0.075, -0.95, 1.5], [DK - 0.075, 8.91, -0.165], 16, "day"),         # (the brig's deck: Jenkins, the far rail, all three boarders behind it)
 "deck2":      ([DK + 0.005, -3.177, 1.5], [DK - 0.004, 6.809, 0.98], 35, "day"),         # (the two-shot, both whole)
 "deckC":      ([DK, -1.6, 1.55], [DK, 8.367, 0.735], 50, "day"),                          # (close on one figure, the rail and the sea behind)
 "coffee":     ([CF + 0.1, -0.45, 1.55], [CF + 0.1, 9.433, 0.022], 14, "day"),             # (the coffeehouse: the two men behind the table, the almanac's wall at the left, the window at the right)
 "committee":  ([CR - 0.05, -2.6, 1.5], [CR - 0.05, 7.379, 0.848], 35, "night"),           # (the committee room: the two men behind the long green table)
 "committeeC": ([CR + 0.5, -1.583, 1.5], [CR + 0.5, 8.398, 0.89], 50, "night"),            # (close on the old Member)
 "jar":        ([CR - 2.02, -0.427, 1.02], [CR + 5.765, 5.843, 0.737], 50, "night"),       # (low and close across the green table from its near left: the jar, the candle to its right)
 "fort":       ([HF + 12.0, -299.0, 30.0], [HF + 11.945, -289.067, 28.844], 50, "day"),    # (the harbour from far off with a long lens: the fort on its headland at the upper right, its pole against the sky)
 "fortD":      ([HF - 150.0, -40.0, 6.0], [HF - 142.694, -33.271, 4.84], 20, "dawn"),      # (the same bay at dusk from the west: the fort small and dark)
 "map":        ([MT + 0.25, -2.0, 4.1], [MT - 0.42, 3.36, -4.316], 28, "night"),           # (the map table from above, the whole sheet)
 "mapMP":      ([MT, -1.75, 1.6], [MT, 8.029, -0.489], 28, "night"),                       # (from the table's near side: the sheet in perspective, the old man behind its far edge)
 "bench":      ([WS, 0.64, 2.32], [WS, 0.7, 0.85], 35, "day"),                             # (the medal maker's bench from straight above; the picture's top is the bench's back, +y)
 "maker":      ([WS + 0.1, -1.7, 1.55], [WS + 0.1, 8.142, -0.221], 28, "day"),             # (the medal maker behind his bench)
}
PLACE = {"river": "lr", "riverW": "lr", "sea": "cs", "seaG": "cs", "deck": "dk", "deck2": "dk", "deckC": "dk", "coffee": "cf", "committee": "cr", "committeeC": "cr", "jar": "cr", "fort": "hf", "fortD": "hf", "map": "mt", "mapMP": "mt", "bench": "ws", "maker": "ws"}
HIDE = {k: [f"jk {p}*" for p in ("lr", "cs", "dk", "cf", "cr", "hf", "mt", "ws") if p != PLACE[k]] for k in CAM}      # (each plate shows its own place only)
FILM = json.load(open(__file__.replace("mkshots.py", "film.json"))) if os.path.exists(__file__.replace("mkshots.py", "film.json")) else []      # ([id, t0, t1, plate], written from the voice timeline)
cam = lambda c: {"from": [c[0], c[0]], "at": c[1], "lens": c[2]}
out = [{"id": i, "t0": a, "t1": b, "light": CAM[p][3], "plate": p, "cam": cam(CAM[p])} for i, a, b, p in FILM]
out += [{"id": k, "t0": 100.0 + j, "t1": 100.5 + j, "light": c[3], "cam": cam(c), **({"hide": HIDE[k]} if k in HIDE else {})} for j, (k, c) in enumerate(CAM.items())]      # (the plates themselves, outside the film's time)
json.dump({"fps": 30, "shots": out}, open(__file__.replace("mkshots.py", "shots.json"), "w"), indent=1); print(len(out), "shots")
