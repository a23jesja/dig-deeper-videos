# Alcatraz 1962 (Emu look): writes shots.json. The plates (one camera each, rendered by set.py --spec src/videos/alcatrazEmu, each in its own
# look) and the film's 24 shots, each on a plate (its "plate" key: set.py writes its camera only), on the approved line starts
# (voice/alcatraz/timeline-emu.json). Run from engine/.
import json
A0 = 120000.0; X0 = A0 + 2 * 1.62; RX = A0 + 400; VX, VY = RX - 4.0, -1.2; BX, WZ = A0 + 3000, -40.0
UX, WX, PX6, SX6, OX6 = A0 + 100, A0 + 150, A0 + 200, A0 + 700, A0 + 250
CAM = {
 "gallery":  ([X0 + 1.5, -4.6, 2.5], [X0 + 0.22, 0.9, 0.95], 32, "night"),        # (plate 1: the hero cell's barred front from the corridor, its bed and pillow)
 "pillow":   ([X0 + 1.46, 0.5, 0.9], [X0 + 0.42, 0.5, 0.72], 16, "night"),       # (the hero bed from its side, inside the cell: the head on its pillow at the left, the bars out of the frame)
 "galleryW": ([X0 + 0.76, -6.7, 1.6], [X0 + 0.76, 0.5, 1.15], 18, "night"),      # (three cells wide: the guard walks past them; the last track past the three beds)
 "island":   ([RX + 14.0, -300.0, WZ + 2.5], [RX + 14.0, 0.0, -14.0], 40, "night"),   # (the island from the bay: the cellhouse on its rock, the lighthouse)
 "cellwall": ([X0 + 1.17, 1.85, 0.5], [X0 + 1.17, 2.74, 0.34], 30, "night"),     # (the cell's back wall, close: the vent grille under the sink)
 "cellin":   ([X0 + 0.5, 0.2, 1.4], [X0 + 0.95, 2.7, 1.05], 14, "night"),        # (inside the cell from the bars: the back wall, the sink, the bed at the left)
 "corridor": ([UX + 0.3, -2.4, 0.62], [UX, 0.0, 0.52], 24, "night"),             # (the utility corridor: the wall's hole low, the pipes)
 "workshop": ([WX, -2.7, 1.45], [WX, 0.85, 1.05], 26, "night"),                  # (the workshop on top of the cell block: the bench, the bulb)
 "bench":    ([WX + 0.25, -1.7, 1.4], [WX + 0.3, 0.85, 0.95], 30, "night"),      # (closer on the bench)
 "roof":     ([VX - 6.0, VY - 6.0, 1.6], [VX + 8.0, VY + 5.0, 3.0], 24, "night"),   # (plate 5: the roof, the ventilator near, the lighthouse beyond)
 "roofV":    ([VX - 0.4, VY - 2.7, 1.25], [VX, VY, 0.8], 28, "night"),           # (the ventilator close)
 "pipe":     ([PX6 - 0.7, -2.3, 6.0], [PX6, -0.22, 6.0], 35, "night"),           # (the pipe down the wall, close)
 "shore":    ([SX6 + 0.6, -10.8, WZ + 1.5], [SX6 + 0.2, -2.5, WZ + 0.75], 20, "night"),   # (the shore from the water: the raft at the water's edge)
 "bay":      ([BX, -40.0, WZ + 14.0], [BX + 200.0, 2600.0, WZ + 20.0], 30, "night"),   # (plate 8: the dark bay, the city's lights across it)
 "pillowD":  ([X0 + 1.46, 0.5, 0.9], [X0 + 0.42, 0.5, 0.72], 16, "dawn"),        # (the hero bed at sunrise)
 "guardD":   ([X0 + 0.9, -3.0, 1.5], [X0 - 0.2, -0.42, 1.4], 50, "dawn"),         # (close on the morning guard at the bars)
 "shoreD":   ([SX6 + 12.0, -6.0, WZ + 1.5], [SX6 + 12.0, 1.0, WZ + 0.35], 32, "dawn"),   # (the shore at dawn: the guards at the water's edge)
 "bayD":     ([BX, -40.0, WZ + 14.0], [BX - 500.0, 2600.0, WZ + 20.0], 30, "dawn"),    # (the bay in the morning)
 "board":    ([OX6 - 0.3, 0.55, 1.7], [OX6 - 0.3, 1.95, 1.7], 22, "dawn"),       # (the notice board, close)
 "office":   ([OX6 + 0.15, -2.5, 1.5], [OX6 + 0.25, 1.95, 1.45], 26, "dawn"),    # (the office: the board and the window onto the bay)
}
HIDE = {"pillow": ["a6 pillow 0 2", "a6 sink 0 2", "a6 shelf 0 2"], "pillowD": ["a6 pillow 0 2", "a6 sink 0 2", "a6 shelf 0 2"], "cellin": ["a6 bar 0 2*", "a6 band 0 2*"]}
FILM = [("s1", 0.0, 2.01, "gallery"), ("s2", 2.01, 3.57, "pillow"), ("s3", 3.57, 4.70, "galleryW"), ("s4", 4.70, 5.99, "island"), ("s5", 5.99, 7.20, "cellwall"),
        ("s6", 7.20, 8.50, "cellin"), ("s7", 8.50, 10.00, "cellwall"), ("s8", 10.00, 11.00, "cellwall"), ("s9", 11.00, 12.06, "corridor"), ("s10", 12.06, 13.40, "workshop"),
        ("s11", 13.40, 15.13, "bench"), ("s12", 15.13, 16.60, "roofV"), ("s13", 16.60, 18.13, "roof"), ("s14", 18.13, 19.50, "pipe"), ("s15", 19.50, 20.76, "shore"),
        ("s16", 20.76, 22.65, "bay"), ("s17", 22.65, 24.00, "pillowD"), ("s18", 24.00, 25.00, "guardD"), ("s19", 25.00, 25.90, "shoreD"), ("s20", 25.90, 27.21, "bayD"),
        ("s21", 27.21, 28.30, "board"), ("s22", 28.30, 29.22, "office"), ("s23", 29.22, 31.40, "galleryW"), ("s24", 31.40, 32.00, "gallery")]
cam = lambda c: {"from": [c[0], c[0]], "at": c[1], "lens": c[2]}
out = [{"id": i, "t0": a, "t1": b, "light": CAM[p][3], "plate": p, "cam": cam(CAM[p])} for i, a, b, p in FILM]
out += [{"id": k, "t0": 100.0 + j, "t1": 100.5 + j, "light": c[3], "cam": cam(c), **({"hide": HIDE[k]} if k in HIDE else {})} for j, (k, c) in enumerate(CAM.items())]      # (the plates themselves, outside the film's time)
json.dump({"fps": 30, "shots": out}, open(__file__.replace("mkshots.py", "shots.json"), "w"), indent=1); print(len(out), "shots")
