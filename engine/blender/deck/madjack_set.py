# Mad Jack Churchill (batch 2, Short 4; src/videos/madJack), run by set.py for --spec src/videos/madJack only, after pigwar_set.py and
# ghostarmy_set.py (exec'd in the same globals: box, cyl, flat, pbr, imp, hexc, OBJ, sc, bpy, math, Vector, and the Pig War's fir()).
# The film reuses two approved worlds and adds three places of its own:
#  - Norway, Vaagso, December 1941 (shots 1-3, 9-13, 24): the Pig War island's east shore (x 3260-3500) under snow, firs behind it, the
#    snowy range across the water; the landing craft, the sea's splash, the flashes are drawn by the film;
#  - France 1940 (the hedgerow), the camp, Italy's farmyard and the office: the Ghost Army world (x 7000, 8200) as it is;
#  - Brac, June 1944 (shots 17-20): a rocky hilltop at x = 11000 over a dark sea far below, boulders along its rim (Poly Haven CC0);
#  - the prison camp (shots 21-22): wooden huts, a double wire fence and a guard tower at x = 13000, firs beyond the wire.
import random
rj = random.Random(1941)

def mj_quads(name, verts, faces, mat, kind="floor"):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.data.materials.append(mat); OBJ[name] = kind; return o
def mj_gable(name, x0, x1, y0, y1, zb, zt, mat):      # (a pitched roof, its ridge along x)
    ym = (y0 + y1) / 2; v = [(x0, y0, zb), (x1, y0, zb), (x1, ym, zt), (x0, ym, zt), (x0, y1, zb), (x1, y1, zb)]
    return mj_quads(name, v, [(0, 1, 2, 3), (4, 5, 2, 3), (0, 3, 4), (1, 2, 5)], mat, "wall")
def mj_drift(name, loc, sc3, mat):      # (a low snow drift: a flattened ball, half sunk)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0, location=loc); o = bpy.context.active_object; o.name = name; o.scale = sc3; o.data.materials.append(mat); OBJ[name] = "floor"; return o

# ---- materials ----
MJ_SNOW = pbr("snow_02", 0.25, "#f2f5f8"); MJ_ROCK = pbr("rocky_trail", 0.3, "#b8b0a4"); MJ_CLIFF = pbr("rock_face_03", 0.06, "#8a8680")
MJ_DIRT = pbr("stony_dirt_path", 0.35, "#9a8a74"); MJ_HUT = pbr("rough_wood", 0.6, "#7a6248"); MJ_ROOF = flat("mj tarpaper", "#2e2c2a", 0.9)
MJ_POST = flat("mj post", "#5a4632", 0.9); MJ_WIRE = flat("mj wire", "#3a3a3a", 0.5, 0.6); MJ_DARK = flat("mj door", "#2a2018", 0.85); MJ_PANE = flat("mj pane", "#14181e", 0.3)
MJ_SEA = bpy.data.materials.new("mj sea"); MJ_SEA.use_nodes = True; _sb = MJ_SEA.node_tree.nodes["Principled BSDF"]; _sb.inputs["Base Color"].default_value = hexc("#0c1a2a"); _sb.inputs["Roughness"].default_value = 0.15

# ---- Norway: snow on the Pig War island's east shore ----
NX0, NX1 = 3260.0, 3520.0
box("mj snow field", NX0, NX1, -40, 90, 0.5, 0.53, MJ_SNOW, "floor")      # (over the meadow)
mj_quads("mj snow beach", [(NX0, -40, 0.53), (NX1, -40, 0.53), (NX1, -55, -0.12), (NX0, -55, -0.12)], [(0, 1, 2, 3)], MJ_SNOW)      # (down the beach; a dark wet strip of gravel is left at the waterline)
for k in range(40):      # (drifts along the top of the beach and on the field)
    x = rj.uniform(NX0 + 4, NX1 - 4); y = rj.uniform(-38, 60); mj_drift(f"mj drift{k}", (x, y, 0.45), (rj.uniform(1.2, 3.2), rj.uniform(0.8, 2.0), rj.uniform(0.18, 0.4)), MJ_SNOW)
for k in range(30):      # (firs behind the shore, the treeline the commandos face; Pig War's own fir())
    fir(f"mj fir{k}", NX0 + 8 + k * 8.5 + rj.uniform(-3, 3), 34 + rj.uniform(0, 26), rj.uniform(12, 20))

# ---- Brac: a rocky hilltop at x = 11000, the sea far below ----
HX = 11000.0
box("mj hilltop", HX - 40, HX + 40, -40, 40, -6.0, 0.5, MJ_ROCK, "floor")
for (a, b, c, d) in (((HX - 40, -40), (HX + 40, -40), (HX + 160, -160), (HX - 160, -160)), ((HX + 40, -40), (HX + 40, 40), (HX + 160, 160), (HX + 160, -160)),
                     ((HX + 40, 40), (HX - 40, 40), (HX - 160, 160), (HX + 160, 160)), ((HX - 40, 40), (HX - 40, -40), (HX - 160, -160), (HX - 160, 160))):
    mj_quads(f"mj slope{a[0]:.0f}_{a[1]:.0f}", [(a[0], a[1], 0.5), (b[0], b[1], 0.5), (c[0], c[1], -70.0), (d[0], d[1], -70.0)], [(0, 1, 2, 3)], MJ_CLIFF)
mj_quads("mj sea far", [(HX - 1500, -1500, -70), (HX + 1500, -1500, -70), (HX + 1500, 1500, -70), (HX - 1500, 1500, -70)], [(0, 1, 2, 3)], MJ_SEA)
for k in range(18):      # (boulders around the rim and a few on the top, Poly Haven CC0)
    ang = k / 18 * 2 * math.pi + rj.uniform(-0.12, 0.12); r = rj.uniform(9, 16) if k % 3 else rj.uniform(9.5, 12)      # (all on the rim: the top stays clear for the cameras)
    imp("boulder_01" if k % 2 else "rock_09", (HX + r * math.cos(ang), r * math.sin(ang), 0.4), rj.uniform(0, 360), rj.uniform(0.8, 2.4))
for k in range(30):      # (loose stones)
    x = HX + rj.uniform(-14, 14); y = rj.uniform(-14, 14); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1.0, location=(x, y, 0.5)); o = bpy.context.active_object; o.name = f"mj stone{k}"; o.scale = (rj.uniform(0.1, 0.35),) * 2 + (rj.uniform(0.06, 0.18),); o.data.materials.append(MJ_CLIFF); OBJ[o.name] = "prop"

# ---- the prison camp at x = 13000 ----
CX = 13000.0
box("mj camp ground", CX - 300, CX + 300, -300, 300, -3.0, 0.5, MJ_DIRT, "floor")
for k in range(4):      # (huts in a row north of the wire, their doors on the south side)
    hx = CX - 30 + k * 16
    box(f"mj hut{k}", hx - 5, hx + 5, 6, 12, 0.5, 3.0, MJ_HUT, "wall"); mj_gable(f"mj hut{k} roof", hx - 5.3, hx + 5.3, 5.7, 12.3, 3.0, 4.4, MJ_ROOF)
    box(f"mj hut{k} door", hx - 0.55, hx + 0.55, 5.95, 6.0, 0.5, 2.5, MJ_DARK, "wall")
    for wx in (-3.0, 3.0): box(f"mj hut{k} win{wx:+.0f}", hx + wx - 0.6, hx + wx + 0.6, 5.95, 6.0, 1.5, 2.3, MJ_PANE, "wall")
for row, yy in enumerate((-12.0, -14.5)):      # (the double wire fence along y = -12 and -14.5: posts every 3 m, six strands)
    for k in range(41):
        px = CX - 60 + k * 3; cyl(f"mj post{row}_{k}", px, yy, 0.5, 3.0, 0.07, MJ_POST); OBJ[f"mj post{row}_{k}"] = "wall"
    for j in range(6):
        z = 0.8 + j * 0.42; box(f"mj wire{row}_{j}", CX - 60, CX + 60, yy - 0.012, yy + 0.012, z - 0.012, z + 0.012, MJ_WIRE, "wall")
TX, TY = CX + 34, -16.5      # (the guard tower outside the wire: four legs, a platform, a hut on top)
for dx in (-1.3, 1.3):
    for dy in (-1.3, 1.3): cyl(f"mj tower leg{dx:+.1f}{dy:+.1f}", TX + dx, TY + dy, 0.5, 6.0, 0.12, MJ_POST)
box("mj tower deck", TX - 1.7, TX + 1.7, TY - 1.7, TY + 1.7, 6.0, 6.2, MJ_HUT, "wall"); box("mj tower rail", TX - 1.7, TX + 1.7, TY - 1.7, TY + 1.7, 6.2, 7.2, MJ_HUT, "wall")
box("mj tower roof", TX - 2.0, TX + 2.0, TY - 2.0, TY + 2.0, 8.6, 8.8, MJ_ROOF, "wall")
for dx in (-1.6, 1.6):
    for dy in (-1.6, 1.6): cyl(f"mj tower post{dx:+.1f}{dy:+.1f}", TX + dx, TY + dy, 7.2, 8.6, 0.06, MJ_POST)
for k in range(24):      # (firs beyond the wire)
    fir(f"mj camp fir{k}", CX - 90 + k * 8 + rj.uniform(-3, 3), -40 - rj.uniform(0, 20), rj.uniform(12, 18))
