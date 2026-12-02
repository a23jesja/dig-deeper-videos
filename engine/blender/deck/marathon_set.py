# The 1904 Olympic marathon (Emu look; src/videos/marathon1904), run by set.py for --spec src/videos/marathon1904 only (exec'd in its globals:
# box, cyl, flat, pbr, imp, OBJ, sc, bpy, math, Vector, LOOK). Our own places, built from boxes, cylinders and spheres with CC0 textures:
#  - the dusty country road (shots 1, 3-7, 11-15, 23): a long straight dirt road along x at y = 0, dry fields, a rail fence behind it, far
#    low hills; the mile posts and the car are drawn by the film;
#  - the orchard (shots 16-18): apple trees in rows by the road at x = M0 + 300 (the green apples are drawn by the film);
#  - the start (shot 2) at x = M0 - 300 (its banner, pistol and runners drawn by the film);
#  - the stadium finish (shots 8-10, 19-21) at x = M0 + 600: a wooden grandstand of tiers under a roof, the finish posts (the tape drawn);
#  - Boston 1905 (shot 22) at x = M0 + 900: spring grass, leafy trees, a brick facade (its banner and tape drawn).
import random
rm = random.Random(1904)
M0 = 50000.0
M4_PLACES = {}
DRY = flat("m4 dry field", "#cdbb80", 0.95); ROAD = flat("m4 dusty road", "#e2cfa4", 0.95); WOOD = pbr("rough_wood", 0.6, "#9a7a52"); PAINT = flat("m4 stand paint", "#e8e0cc", 0.7)
GREEN = flat("m4 spring grass", "#8fbf5e", 0.95); BRICK = pbr("medieval_red_brick", 0.4, "#b06a4a"); HILL = flat("m4 hill", "#a8a070", 0.95)
LEAF = flat("m4 leaves", "#5e7a36", 0.8); LEAF2 = flat("m4 spring leaves", "#7aa048", 0.8); BARK = flat("m4 bark", "#5a4632", 0.9); DARK = flat("m4 window", "#2a2a30", 0.4)
box("m4 land", M0 - 3000, M0 + 4000, -3000, 4000, -1.0, 0.0, DRY, "floor")      # (the dry fields)
box("m4 road", M0 - 1000, M0 + 1500, -3.0, 3.0, 0.0, 0.02, ROAD, "floor")      # (the dirt road: its top at z = 0.02)
for k in range(9):      # (low hills far behind)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1.0, location=(M0 - 1200 + k * 400 + rm.uniform(-80, 80), 700 + rm.uniform(0, 400), -40))
    o = bpy.context.active_object; o.name = f"m4 hill {k}"; o.scale = (rm.uniform(220, 380), rm.uniform(120, 200), rm.uniform(70, 130)); o.data.materials.append(HILL); OBJ[o.name] = "floor"
    for p in o.data.polygons: p.use_smooth = True
def fence(x0, x1, y):      # (a rail fence: posts every 3 m, two rails)
    n = int((x1 - x0) / 3)
    for i in range(n + 1): x = x0 + i * 3; box(f"m4 post {x:.0f} {y:.0f}", x - 0.06, x + 0.06, y - 0.06, y + 0.06, 0.0, 1.2, WOOD, "prop")
    for z in (0.5, 1.0): box(f"m4 rail {x0:.0f} {y:.0f} {z}", x0, x1, y - 0.03, y + 0.03, z - 0.04, z + 0.04, WOOD, "prop")
def tree(name, x, y, h, r, leaf):      # (a round tree: a trunk and a crown of three spheres)
    cyl(name + " trunk", x, y, 0.0, h, 0.12 + 0.03 * h, BARK)
    for j in range(3):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0, location=(x + rm.uniform(-0.4, 0.4) * r, y + rm.uniform(-0.3, 0.3) * r, h + r * (0.6 + 0.25 * j)))
        o = bpy.context.active_object; o.name = f"{name} crown {j}"; o.scale = (r * rm.uniform(0.8, 1.0), r * rm.uniform(0.8, 1.0), r * rm.uniform(0.65, 0.8)); o.data.materials.append(leaf); OBJ[o.name] = "prop"
        for p in o.data.polygons: p.use_smooth = True
# ---- the road stretches the cameras see (shots 1, 3-7, 11-15, 23): a fence behind the road and a few roadside trees ----
for xc in (M0, M0 + 100, M0 + 180):
    fence(xc - 60, xc + 60, 8.0)
    for k in range(5): tree(f"m4 road tree {xc:.0f} {k}", xc - 50 + k * 25 + rm.uniform(-5, 5), 22 + rm.uniform(0, 30), rm.uniform(2.0, 3.0), rm.uniform(2.2, 3.2), LEAF)
M4_PLACES["road"] = (M0, 0.0, 0.02)
# ---- the orchard (shots 16-18) ----
OX = M0 + 300
for row in range(3):
    for k in range(7):
        tree(f"m4 apple {row} {k}", OX - 18 + k * 6 + rm.uniform(-0.5, 0.5), 6.5 + row * 5, 1.3, 1.05, LEAF)      # (low apple trees: their lowest leaves at shoulder height)
fence(OX - 40, OX + 40, 3.6)
M4_PLACES["orchard"] = (OX, 4.0, 0.0)
# ---- the start (shot 2) ----
SX = M0 - 300
fence(SX - 60, SX + 60, 8.0)
for k in range(6): tree(f"m4 start tree {k}", SX - 50 + k * 20, 30 + rm.uniform(0, 20), 2.6, 3.0, LEAF)
M4_PLACES["start"] = (SX, 0.0, 0.02)
# ---- the stadium finish (shots 8-10, 19-21): a wooden grandstand of eight tiers behind the track, under a roof on posts ----
FX = M0 + 600
for i in range(8):
    box(f"m4 tier {i}", FX - 30, FX + 30, 9.0 + i * 0.9, 9.0 + (i + 1) * 0.9, 0.0, 0.45 * (i + 1), PAINT if i % 2 else WOOD, "prop")
box("m4 stand back", FX - 30, FX + 30, 16.2, 16.5, 0.0, 7.5, WOOD, "wall")
box("m4 stand roof", FX - 31, FX + 31, 8.5, 16.6, 7.5, 7.7, PAINT, "prop")
for k in range(7): cyl(f"m4 stand pillar {k}", FX - 30 + k * 10, 8.7, 0.0, 7.5, 0.12, PAINT)
box("m4 track edge", FX - 60, FX + 60, 4.0, 4.2, 0.0, 0.35, PAINT, "prop")      # (a low white kerb between the track and the stand)
M4_PLACES["finish"] = (FX, 0.0, 0.02)
# ---- Boston 1905 (shot 22): spring ----
BX = M0 + 900
box("m4 boston grass", BX - 60, BX + 60, 3.2, 60, 0.0, 0.03, GREEN, "floor")
box("m4 boston front", BX - 40, BX + 40, 24, 26, 0.0, 12.0, BRICK, "wall")
for k in range(8):
    for z in (3.0, 7.5): box(f"m4 boston win {k} {z}", BX - 34 + k * 9.5, BX - 32 + k * 9.5, 23.8, 24.0, z, z + 2.2, DARK, "prop")
for k in range(5): tree(f"m4 boston tree {k}", BX - 36 + k * 18, 12 + rm.uniform(0, 4), 2.4, 2.6, LEAF2)
M4_PLACES["boston"] = (BX, 0.0, 0.02)
import json as _j; _j.dump({"places": M4_PLACES}, open(os.path.join(ENGINE, SPEC_DIR, "places.json"), "w"), indent=1)
