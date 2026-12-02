# Eiffel 1925 (Emu look): writes shots.json; for now the sheet's three plates (the tower in the suite's window by day, the tower whole at
# dusk, the street for the car). Run from engine/.
import json
E0, TY = 80000.0, 1150.0; SZ = 15.0
SH = [
 {"id": "win", "t0": 0.0, "t1": 2.0, "light": "day", "cam": {"from": [[E0 - 0.6, -2.6, SZ + 1.2], [E0 - 0.6, -2.6, SZ + 1.2]], "at": [E0 - 0.3, 4.0, SZ + 1.95], "lens": 30}},
 {"id": "dusk", "t0": 2.0, "t1": 4.0, "light": "dawn", "cam": {"from": [[E0 + 40, TY - 560, 3.0], [E0 + 40, TY - 560, 3.0]], "at": [E0, TY, 135.0], "lens": 35}},
 {"id": "street", "t0": 4.0, "t1": 7.0, "light": "day", "cam": {"from": [[E0 + 500, -15.0, 1.6], [E0 + 500, -15.0, 1.6]], "at": [E0 + 500, 9.0, 3.6], "lens": 30}},
]
json.dump({"fps": 30, "shots": SH}, open(__file__.replace("mkshots.py", "shots.json"), "w"), indent=1); print(len(SH), "shots")
