# The tulip mania 1637 (Emu look): writes shots.json. The plates (one camera each, rendered by set.py --spec src/videos/tulipMania, each in its
# own look) and the film's shots, each on a plate (its "plate" key: set.py writes its camera only), on the recorded lines' starts
# (voice/tulip-mania/timeline.json). Run from engine/.
import json, os
U0 = 36000.0; RM, CT, HB, GD, TV, SD, ST, AR = U0, U0 + 200, U0 + 600, U0 + 800, U0 + 1000, U0 + 1200, U0 + 1400, U0 + 1600
CAM = {
 "scale": ([RM - 0.03, -1.1, 1.4], [RM - 0.03, 0.9, 1.1], 26, "night"),                  # (the merchant's table, close: the film's scale, the trader's face behind it)
 "roomM": ([RM + 1.85, -1.0, 1.3], [RM + 1.85, 1.6, 1.15], 30, "night"),      # (the merchant's room by the sideboard: the old merchant and his pot)
 "town":    ([CT + 1.5, -8.0, 3.4], [CT, 32.0, 6.4], 30, "day"),                # (along the canal: the gables, the bridge, the windmill)
 "stall": ([HB, -1.1, 1.5], [HB, 1.8, 1.32], 24, "day"),                      # (from behind the fish stall's counter: the two buyers, the harbour behind them)
 "garden":  ([GD, -1.7, 1.05], [GD, 2.3, 1.1], 28, "day"),                      # (the walled garden: the film's flower in front, the two collectors behind its bed)
 "petal":   ([GD + 0.3, -0.3, 0.6], [GD, 3.0, 0.75], 50, "day"),                # (the garden out of focus behind the flower, close)
 "tavern": ([TV, -1.2, 1.5], [TV, 1.75, 1.35], 20, "night"),                   # (the tavern: two traders behind the table, the slate on the wall between and above them)
 "tavernC": ([TV - 0.9, -0.4, 1.4], [TV - 0.9, 1.75, 1.25], 30, "night"),       # (close on the young trader)
 "slateC":  ([TV, 0.6, 2.0], [TV, 2.6, 2.02], 32, "night"),                     # (the slate on the wall, close)
 "window": ([TV + 1.3, -0.6, 1.7], [TV + 1.5, 2.6, 1.72], 30, "night"),        # (the tavern's window: snow outside; the calendar beside it)
 "door": ([SD - 0.3, -3.8, 1.4], [SD - 0.3, 0.4, 1.35], 26, "day"),        # (the street door: the seller in the street, the buyer in the doorway)
 "bookT":   ([ST - 0.1, 1.05, 2.3], [ST - 0.1, 1.22, 0.78], 35, "night"),       # (the study's desk from above: the 1841 book)
 "study": ([ST, -0.2, 1.5], [ST, 1.9, 1.32], 28, "night"),                     # (the study: the reader behind his desk)
 "shelf":   ([AR - 0.2, 0.2, 1.5], [AR - 0.2, 1.93, 1.5], 30, "night"),         # (the archive's shelves, close: a ledger is drawn out)
 "ledgerT": ([AR, 0.55, 2.25], [AR, 0.7, 0.78], 35, "night"),                   # (the reading desk from above: the ledger's page)
}
HIDE = {}
FILM = json.load(open(__file__.replace("mkshots.py", "film.json"))) if os.path.exists(__file__.replace("mkshots.py", "film.json")) else []
cam = lambda c: {"from": [c[0], c[0]], "at": c[1], "lens": c[2]}
out = [{"id": i, "t0": a, "t1": b, "light": CAM[p][3], "plate": p, "cam": cam(CAM[p])} for i, a, b, p in FILM]
out += [{"id": k, "t0": 100.0 + j, "t1": 100.5 + j, "light": c[3], "cam": cam(c), **({"hide": HIDE[k]} if k in HIDE else {})} for j, (k, c) in enumerate(CAM.items())]
json.dump({"fps": 30, "shots": out}, open(__file__.replace("mkshots.py", "shots.json"), "w"), indent=1); print(len(out), "shots")
