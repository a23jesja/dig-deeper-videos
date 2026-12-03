# The Great Moon Hoax 1835 (Emu look): writes shots.json. The plates (one camera each, rendered by set.py --spec src/videos/moonHoax, each in
# its own look) and the film's 25 shots, each on a plate (its "plate" key: set.py writes its camera only). The cuts sit on the voice
# (voice/moon-hoax/timeline.json): at a line's first word, or inside a line at a word's start. Run from engine/.
import json
M0 = 140000.0; NX, CX, SX_, OXm, PXm = M0 + 300, M0 + 600, M0 + 800, M0 + 900, M0 + 1000
TL = json.load(open("voice/moon-hoax/timeline.json", encoding="utf8")); V = {v["id"]: v for v in TL["voices"]}
st = lambda i: V[i]["start"]
wd = lambda i, k: V[i]["words"][k]["a"]      # (the start of line i's word k)
CAM = {
 "moonA":   ([M0 + 0.2, -5.4, 1.5], [M0, 0.2, 1.25], 30, "night"),              # (the story-world Moon: the flat rock, the plain, the lake, the far peaks)
 "ridge":   ([M0 + 40.0, -3.9, 1.6], [M0 + 40.0, 2.9, 1.35], 30, "night"),       # (the ridge the row of bat-men stand on)
 "streetC": ([NX + 3.3, -2.6, 1.15], [NX + 3.1, 3.0, 0.95], 32, "day"),           # (close before the newspaper's office: the newsboy)
 "streetW": ([NX + 1.0, -9.5, 2.3], [NX + 1.6, 4.0, 1.7], 22, "day"),           # (the street wide: the crowd, the fronts)
 "streetM": ([NX - 2.5, -2.2, 1.5], [NX - 2.5, 3.0, 1.35], 35, "day"),          # (a two-shot before the brick fronts)
 "streetD": ([NX - 4.0, -1.6, 1.25], [NX + 10.0, 4.0, 4.6], 26, "day"),          # (along the street from low down: the roofs fall away to the right, the sky and the pale Moon over them)
 "capeN":   ([CX + 0.5, -4.2, 1.6], [CX + 1.3, 2.2, 1.9], 36, "night"),         # (the Cape at night: the great telescope in its frame)
 "capeD":   ([CX - 1.25, -2.7, 1.5], [CX - 1.25, 1.4, 1.2], 40, "day"),          # (the Cape by day: the work table under the telescope)
 "office":  ([OXm + 0.25, -2.9, 1.4], [OXm + 0.25, 2.0, 1.25], 30, "night"),      # (Locke at his desk on the left, the door behind him on the right)
 "officeM": ([OXm + 0.0, -1.9, 1.4], [OXm + 0.0, 1.6, 1.15], 32, "night"),      # (nearer: Locke behind the desk and whoever stands at its end)      # (the Sun's office: the standing desk, the door behind)
 "officeC": ([OXm - 0.3, -1.4, 1.4], [OXm - 0.3, 1.75, 1.22], 46, "night"),       # (close on the desk)
 "press":   ([PXm - 0.2, -3.3, 1.3], [PXm + 0.25, 2.0, 1.05], 32, "day"),        # (the press room: the hand press, the stacks)
 "study":   ([SX_ + 0.3, -2.8, 1.5], [SX_ + 0.3, 1.8, 1.3], 40, "night"),       # (Herschel's study: the table, the window with the Moon)
 "studyT":  ([SX_ - 0.15, 0.75, 1.75], [SX_ - 0.15, 1.38, 0.82], 30, "night"),       # (the table's top, close, from above)
}
FILM = [("s1", 0.0, "moonA"), ("s2", st("n2"), "streetC"), ("s3", wd("n2", 6), "streetW"), ("s4", st("n3"), "streetC"), ("s5", wd("n3", 5), "streetM"),
        ("s6", st("n4"), "capeN"), ("s7", wd("n4", 5), "moonA"), ("s8", st("n5"), "moonA"), ("s9", st("n6"), "moonA"), ("s10", st("n7"), "moonA"), ("s11", st("n8"), "ridge"),
        ("s12", st("w9"), "streetC"), ("s13", st("n10"), "streetC"), ("s14", st("n11"), "moonA"), ("s15", st("n12"), "capeD"), ("s16", wd("n12", 8), "capeD"),
        ("s17", st("n13"), "office"), ("s18", wd("n13", 8), "officeM"), ("s19", st("d14"), "streetC"), ("s20", st("n15"), "streetD"), ("s21", st("n16"), "press"),
        ("s22", st("n17"), "study"), ("s23", wd("n17", 4), "studyT"), ("s24", 42.9, "study"), ("s25", 45.35, "moonA")]
END = TL["end"]
cam = lambda c: {"from": [c[0], c[0]], "at": c[1], "lens": c[2]}
out = [{"id": i, "t0": round(a, 3), "t1": round(FILM[k + 1][1] if k + 1 < len(FILM) else END, 3), "light": CAM[p][3], "plate": p, "cam": cam(CAM[p])} for k, (i, a, p) in enumerate(FILM)]
out += [{"id": k, "t0": 100.0 + j, "t1": 100.5 + j, "light": c[3], "cam": cam(c)} for j, (k, c) in enumerate(CAM.items())]      # (the plates themselves, outside the film's time)
json.dump({"fps": 30, "shots": out}, open(__file__.replace("mkshots.py", "shots.json"), "w"), indent=1); print(len(out), "shots"); print([(q["id"], q["t0"]) for q in out[:25]])
