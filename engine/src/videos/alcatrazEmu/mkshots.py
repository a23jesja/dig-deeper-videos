# Alcatraz 1962 (Emu look): writes shots.json. The plates (one camera each, rendered by set.py --spec src/videos/alcatrazEmu); the sheet's
# plates first (the reviewer's script decision: plates 1, 5 and 8, the dummy head and the raft), the film's shots added after the sheet.
import json
A0 = 120000.0; X0 = A0 + 2 * 1.62; RX = A0 + 400; VX, VY = RX - 4.0, -1.2; BX, WZ = A0 + 3000, -40.0
CAM = {
 "gallery": ([X0 + 1.5, -4.6, 2.5], [X0 + 0.22, 0.9, 0.95], 32, "night"),      # (plate 1: the hero cell's barred front from the corridor, its bed and pillow)
 "pillow":  ([X0 + 1.46, 0.5, 0.9], [X0 + 0.42, 0.5, 0.72], 16, "night"),      # (the hero bed from its side, inside the cell: the head on its pillow at the left, the bars out of the frame)
 "roof":    ([VX - 6.0, VY - 6.0, 1.6], [VX + 8.0, VY + 5.0, 3.0], 24, "night"),   # (plate 5: the roof, the ventilator near, the lighthouse and the moon beyond)
 "bay":     ([BX, -40.0, WZ + 14.0], [BX + 200.0, 2600.0, WZ + 20.0], 30, "night"),  # (plate 8: the dark bay, the city's lights across it)
}
FILM = []
cam = lambda c: {"from": [c[0], c[0]], "at": c[1], "lens": c[2]}
out = [{"id": i, "t0": a, "t1": b, "light": CAM[p][3], "plate": p, "cam": cam(CAM[p])} for i, a, b, p in FILM]
out += [{"id": k, "t0": 100.0 + j, "t1": 100.5 + j, "light": c[3], "cam": cam(c)} for j, (k, c) in enumerate(CAM.items())]
for q in out:
    if q["id"] == "pillow": q["hide"] = ["a6 pillow 0 2", "a6 sink 0 2", "a6 shelf 0 2"]      # (the hero cell's pillow is drawn by the film with the dummy head and the blanket)
json.dump({"fps": 30, "shots": out}, open(__file__.replace("mkshots.py", "shots.json"), "w"), indent=1); print(len(out), "shots")
