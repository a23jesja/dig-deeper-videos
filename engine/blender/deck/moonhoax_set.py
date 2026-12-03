# The Great Moon Hoax 1835 in the Emu look: the film's sets, run by set.py for --spec src/videos/moonHoax only (exec'd in its globals: box,
# cyl, flat, pbr, hexc, imp, OBJ, sc, bpy, math, Vector, LOOK). Our own places from primitives and CC0 textures, far from the other films' sets
# (x = M0):
#  - the story-world Moon at (M0, 0), the Moon as the Sun's articles told it: a grey-lilac plain of rock, boulders and crater rims, a lake, a
#    low ridge to stand on (shot 11), far peaks; lit hard from one side under a dark starry sky (look "night"); the film frames it in a
#    printed page's torn edge, so it never reads as real; the crystals, the creatures and the page are the film's;
#  - a New York street of the 1830s at (M0 + 300, 0): brick fronts, shuttered windows, a shop front with a blank sign board (the newspaper's
#    office: no name), cobbles, a lamp post; look "day";
#  - the Cape observatory at (M0 + 600, 0): a hill of dry grass, a huge wooden reflecting telescope in its timber frame (rigid), a work table
#    beside it, a flat-topped mountain far off; looks "night" (shot 6) and "day" (shots 15-16);
#  - Herschel's study at (M0 + 800, 0): a wall with a window (the full Moon in it), a table, books, a candle; look "night";
#  - the Sun's office at (M0 + 900, 0): a wall with a door, a standing desk, an oil lamp; look "night";
#  - the press room at (M0 + 1000, 0): a wooden hand press (its bed and frame; the platen is the film's, it moves), stacks of paper; look "day".
import random
rm = random.Random(1835)
M0 = 140000.0
M_PLACES = {}
NIGHT = LOOK == "night"
def lamp(name, kind, loc, energy, col, size=0.3, aim=None, spot=None):
    L = bpy.data.lights.new(name, kind); L.energy = energy; L.color = hexc(col)[:3]
    if kind == "AREA": L.size = size
    else: L.shadow_soft_size = size
    if spot: L.spot_size = math.radians(spot); L.spot_blend = 0.6
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    if aim is not None: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
def rock(name, x, y, z, r, sq=0.6, mat=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=(x, y, z)); o = bpy.context.active_object; o.name = name; o.scale = (1.0, rm.uniform(0.7, 1.2), sq)
    o.rotation_euler = (rm.uniform(-0.3, 0.3), rm.uniform(-0.3, 0.3), rm.uniform(0, 3)); o.data.materials.append(mat); OBJ[o.name] = "prop"; return o
# ---- the story-world Moon ----
MOONR = pbr("rock_face_03", 0.12, "#8f8aa8"); MOONR2 = pbr("rock_face_03", 0.3, "#77739a"); PEAK = flat("mh peak", "#4c4878", 0.95); LAKE = flat("mh lake", "#322c5c", 0.7)
box("mh moon ground", M0 - 300, M0 + 250, -60, 500, -0.6, 0.0, MOONR, "floor")      # (it ends well before the street at M0 + 300)
box("mh lake", M0 - 120, M0 + 160, 38, 120, -0.02, 0.012, LAKE, "floor")
for k in range(46):      # (boulders scattered on the plain, none where the creatures stand (|x| < 5, y < 9))
    x = M0 + rm.uniform(-70, 70); y = rm.uniform(-4, 36)
    if abs(x - M0) < 6.5 and y < 10: continue
    rock(f"mh boulder {k}", x, y, rm.uniform(0.0, 0.25), rm.uniform(0.4, 1.8), 0.6, MOONR2)
for k in range(9):      # (crater rims: low rings)
    cx = M0 + rm.uniform(-60, 60); cy = rm.uniform(14, 34)
    if abs(cx - M0) < 9 and cy < 16: continue
    bpy.ops.mesh.primitive_torus_add(major_radius=rm.uniform(2.5, 6.0), minor_radius=0.5, major_segments=32, minor_segments=8, location=(cx, cy, 0.0)); o = bpy.context.active_object; o.name = f"mh crater {k}"; o.scale = (1, 1, 0.5); o.data.materials.append(MOONR2); OBJ[o.name] = "prop"
for (cx, cy, r) in ((M0 - 7.5, 9.0, 2.6), (M0 + 8.5, 12.0, 3.4), (M0 - 2.0, 19.0, 4.2), (M0 + 33.0, 13.0, 3.0), (M0 + 47.5, 12.0, 2.6), (M0 + 40.0, 21.0, 4.0)):      # (crater rims in the middle ground behind where the creatures stand: the Moon's own mark)
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.34, major_segments=40, minor_segments=8, location=(cx, cy, 0.0)); o = bpy.context.active_object; o.name = f"mh near crater {cx:.0f}"; o.scale = (1, 1, 0.6); o.data.materials.append(MOONR2); OBJ[o.name] = "prop"
    bpy.ops.mesh.primitive_cylinder_add(radius=r - 0.3, depth=0.02, vertices=40, location=(cx, cy, 0.012)); o = bpy.context.active_object; o.name = f"mh near crater floor {cx:.0f}"; o.data.materials.append(flat(f"mh crater floor {cx:.0f}", "#5c5880", 0.95)); OBJ[o.name] = "prop"
for k in range(26):      # (far peaks beyond the lake: slim smooth spires of different heights, two rows, low enough to leave a dark sky over them)
    px = M0 - 330 + k * 27 + rm.uniform(-10, 10); py = 230 + (k % 2) * 70 + rm.uniform(-15, 15); h = rm.uniform(26, 62) * (1.0 if k % 2 else 0.72)
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=h * rm.uniform(0.2, 0.36), depth=h, location=(px, py, h / 2 - 1)); o = bpy.context.active_object; o.name = f"mh peak {k}"; o.rotation_euler = (0, 0, rm.uniform(0, 1)); o.data.materials.append(PEAK); OBJ[o.name] = "prop"
    for f in o.data.polygons: f.use_smooth = True
# (a dark sky behind the Moon's own views, and stars on it: the Moon has no blue day sky; only in the night look, and no shadow from it)
if NIGHT:
    box("mh moon sky", M0 - 280, M0 + 300, 560, 561, -60, 460, flat("mh moon sky mat", "#04050c", 1.0, 0.0, "#070a1c", 1.0), "prop"); bpy.context.active_object.visible_shadow = False
    STARM = flat("mh star", "#ffffff", 0.5, 0.0, "#f4f6ff", 6.0)
    for k in range(110):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=rm.uniform(0.35, 1.0) * (1.6 if k % 11 == 0 else 1.0), location=(M0 + rm.uniform(-250, 280), 540, rm.uniform(12, 430))); o = bpy.context.active_object; o.name = f"mh star {k}"; o.data.materials.append(STARM); o.visible_shadow = False; OBJ[o.name] = "prop"
box("mh hero rock", M0 - 1.1, M0 + 1.1, -0.7, 0.9, 0.0, 0.42, MOONR2, "floor")      # (the flat rock the bat-man of frame 1 stands on)
bpy.context.active_object.modifiers.new("bev", "BEVEL").width = 0.12
box("mh ridge", M0 + 40 - 7, M0 + 40 + 7, 2.2, 3.6, 0.0, 0.7, MOONR2, "floor")      # (a low ridge at (M0 + 40, 3): the row of bat-men stand on it, shot 11)
bpy.context.active_object.modifiers.new("bev", "BEVEL").width = 0.2
lamp("mh moon key", "AREA", (M0 - 60, -40, 70), 260000 if NIGHT else 0, "#eef0ff", 30.0, (M0 + 10, 12, 0))      # (a hard key from the left under the dark sky: the Moon's own day)
lamp("mh moon fill", "AREA", (M0 + 50, -30, 30), 26000 if NIGHT else 0, "#a89ce8", 40.0, (M0, 8, 0))
lamp("mh peak light", "AREA", (M0 - 200, 60, 260), 1500000 if NIGHT else 0, "#c8c4f4", 120.0, (M0, 260, 30))      # (the far peaks lit from the same side)
M_PLACES["moon"] = [M0, 0.0, 0.42]; M_PLACES["ridge"] = [M0 + 40, 2.9, 0.7]
# ---- a New York street of the 1830s at (M0 + 300, 0): fronts at y = 6, the street before them ----
NX = M0 + 300; BRICK = pbr("medieval_red_brick", 0.35, "#b8765e"); BRICK2 = pbr("stacked_brick_wall", 0.35, "#a8684e"); COB = pbr("cobblestone_square", 0.25, "#a8a294")
SHUT = flat("mh shutter", "#3e5a48", 0.7); GLASS = flat("mh glass", "#2c3440", 0.25); TRIM = flat("mh trim", "#e8e0cc", 0.7); DOORW = flat("mh door", "#5a3a26", 0.6)
box("mh street", NX - 60, NX + 90, -14, 5.2, -0.3, 0.0, COB, "floor"); box("mh street end", NX + 56, NX + 62, -14, 9.0, 0.0, 11.0, BRICK2, "wall"); box("mh pavement", NX - 60, NX + 90, 5.2, 6.0, 0.0, 0.14, flat("mh flagstone", "#b4ae9e", 0.9), "floor")
for k in range(12):      # (twelve fronts, x from NX - 28 to NX + 56: the diagonal view along the street, shot 20, sees them to its right edge)
    x0 = NX - 28 + k * 7.0; h = rm.choice([9.5, 10.5, 12.0]); mat = BRICK if k % 2 else BRICK2
    box(f"mh front {k}", x0, x0 + 6.9, 6.0, 9.0, 0.0, h, mat, "wall"); box(f"mh cornice {k}", x0 - 0.1, x0 + 7.0, 5.85, 9.1, h, h + 0.35, TRIM, "prop")
    for fl in range(3):
        for j in range(3):
            wx = x0 + 0.8 + j * 2.1; z = 3.6 + fl * 2.6
            if z + 1.7 > h: continue
            box(f"mh win {k} {fl} {j}", wx, wx + 1.0, 5.93, 6.0, z, z + 1.7, GLASS, "prop"); box(f"mh sill {k} {fl} {j}", wx - 0.1, wx + 1.1, 5.86, 6.0, z - 0.1, z, TRIM, "prop")
            for sx in (wx - 0.5, wx + 1.0): box(f"mh shut {k} {fl} {j} {sx:.1f}", sx, sx + 0.5, 5.9, 5.96, z, z + 1.7, SHUT, "prop")
    if k == 4:      # (the newspaper's office: a shop front with a blank sign board over its door and window)
        box("mh shop sign", x0 + 0.5, x0 + 6.4, 5.8, 5.95, 2.75, 3.35, flat("mh sign board", "#e6dcc0", 0.7), "prop"); box("mh shop sign frame", x0 + 0.4, x0 + 6.5, 5.84, 5.9, 2.68, 3.42, DOORW, "prop")
        box("mh shop window", x0 + 0.6, x0 + 3.6, 5.9, 6.0, 0.8, 2.5, flat("mh shop glass", "#4a5868", 0.2), "prop"); box("mh shop door", x0 + 4.4, x0 + 5.6, 5.9, 6.0, 0.14, 2.45, DOORW, "prop")
        for (a0, a1, b0, b1) in ((0.5, 3.7, 2.5, 2.62), (0.5, 3.7, 0.68, 0.8), (0.5, 0.62, 0.68, 2.62), (3.58, 3.7, 0.68, 2.62), (1.57, 1.63, 0.8, 2.5), (2.57, 2.63, 0.8, 2.5), (0.6, 3.6, 1.62, 1.68)): box(f"mh shop bar {a0} {b0}", x0 + a0, x0 + a1, 5.84, 5.92, b0, b1, TRIM, "prop")
        for j in range(5): box(f"mh shop bundle {j}", x0 + 0.8 + j * 0.55, x0 + 1.22 + j * 0.55, 5.86, 5.9, 0.82, 1.0 + 0.12 * (j % 3), flat(f"mh bundle {j}", "#efe6cc", 0.9), "prop")
        for (a0, a1) in ((4.3, 4.4), (5.6, 5.7)): box(f"mh shop door post {a0}", x0 + a0, x0 + a1, 5.84, 5.95, 0.14, 2.55, TRIM, "prop")
        box("mh shop door panel", x0 + 4.6, x0 + 5.4, 5.86, 5.9, 1.3, 2.2, flat("mh door panel", "#6a4630", 0.6), "prop")
    else:
        box(f"mh door {k}", x0 + 2.8, x0 + 3.9, 5.92, 6.0, 0.14, 2.4, DOORW, "prop"); box(f"mh lintel {k}", x0 + 2.6, x0 + 4.1, 5.86, 6.0, 2.4, 2.6, TRIM, "prop")
        for wx in (x0 + 0.7, x0 + 4.8): box(f"mh gwin {k} {wx:.1f}", wx, wx + 1.3, 5.93, 6.0, 1.0, 2.5, GLASS, "prop")
cyl("mh lamp post", NX - 5.5, 4.9, 0.0, 3.2, 0.06, flat("mh iron", "#2a2c30", 0.5, 0.6)); box("mh lamp head", NX - 5.72, NX - 5.28, 4.68, 5.12, 3.2, 3.7, flat("mh lamp glass", "#e8dcae", 0.3), "prop")
M_PLACES["street"] = [NX, 0.0, 0.0]
# ---- the Cape observatory at (M0 + 600, 0): the hill, the great telescope in its frame, a table, a far flat mountain ----
CX = M0 + 600; GRASS = pbr("sparse_grass", 0.4, "#6a7088") if NIGHT else flat("mh cape veld", "#c2ad76", 0.95); TIMBER = pbr("rough_wood", 0.6, "#8a6a48"); TUBE = flat("mh tube", "#34423a", 0.55)
box("mh cape ground", CX - 200, CX + 200, -60, 300, -0.5, 0.0, GRASS, "floor")
bpy.ops.mesh.primitive_cylinder_add(radius=0.42, depth=6.4, vertices=20, location=(CX + 1.9, 4.2, 3.3), rotation=(math.radians(-42), 0, 0)); o = bpy.context.active_object; o.name = "mh telescope tube"; o.data.materials.append(TUBE); OBJ[o.name] = "prop"
for z in (-2.6, 0.0, 2.6):      # (its iron bands)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.44, minor_radius=0.03, location=(CX + 1.9, 4.2 + z * math.sin(math.radians(42)), 3.3 + z * math.cos(math.radians(42))), rotation=(math.radians(-42), 0, 0)); o = bpy.context.active_object; o.name = f"mh tube band {z}"; o.data.materials.append(flat(f"mh band {z}", "#c8a250", 0.35, 0.8)); OBJ[o.name] = "prop"
_ax = (0.0, math.sin(math.radians(42)), math.cos(math.radians(42)))
bpy.ops.mesh.primitive_cylinder_add(radius=0.47, depth=0.1, vertices=24, location=(CX + 1.9, 4.2 - 3.2 * _ax[1], 3.3 - 3.2 * _ax[2]), rotation=(math.radians(-42), 0, 0)); o = bpy.context.active_object; o.name = "mh tube cap"; o.data.materials.append(flat("mh tube cap mat", "#c8a250", 0.35, 0.8)); OBJ[o.name] = "prop"
bpy.ops.mesh.primitive_cylinder_add(radius=0.36, depth=0.12, vertices=24, location=(CX + 1.9, 4.2 - 3.22 * _ax[1], 3.3 - 3.22 * _ax[2]), rotation=(math.radians(-42), 0, 0)); o = bpy.context.active_object; o.name = "mh tube cap in"; o.data.materials.append(flat("mh tube cap in mat", "#1e2622", 0.6)); OBJ[o.name] = "prop"
for sx in (-1.0, 1.0):      # (the timber frame: two A-frames, a cross beam, braces)
    for (y0, z0, y1, z1) in ((1.6, 0.0, 4.4, 6.6), (7.2, 0.0, 4.4, 6.6)):
        L_ = math.hypot(y1 - y0, z1 - z0); bpy.ops.mesh.primitive_cube_add(size=1, location=(CX + 1.9 + sx * 1.0, (y0 + y1) / 2, (z0 + z1) / 2)); o = bpy.context.active_object; o.name = f"mh frame {sx} {y0}"; o.scale = (0.16, 0.16, L_)
        o.rotation_euler = (-math.atan2(y1 - y0, z1 - z0), 0, 0); o.data.materials.append(TIMBER); OBJ[o.name] = "prop"
box("mh frame beam", CX + 0.7, CX + 3.1, 4.3, 4.5, 6.5, 6.7, TIMBER, "prop"); box("mh frame sill", CX + 0.7, CX + 3.1, 1.5, 7.3, 0.0, 0.16, TIMBER, "prop")
TBX, TBY, TBH = CX - 1.2, 1.2, 0.8      # (the work table beside the telescope, 0.8 m: the chart and the quill are the film's)
box("mh cape table top", TBX - 0.7, TBX + 0.7, TBY - 0.35, TBY + 0.35, TBH - 0.05, TBH, TIMBER, "prop")
for (lx, ly) in ((TBX - 0.62, TBY - 0.28), (TBX + 0.62, TBY - 0.28), (TBX - 0.62, TBY + 0.28), (TBX + 0.62, TBY + 0.28)): box(f"mh cape leg {lx:.1f} {ly:.1f}", lx - 0.04, lx + 0.04, ly - 0.04, ly + 0.04, 0.0, TBH - 0.05, TIMBER, "prop")
MESA = flat("mh mesa", "#8793ab" if not NIGHT else "#1c2030", 0.95)      # (the flat-topped mountain far off, with a pointed hill beside it)
bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=170, radius2=120, depth=85, location=(CX - 85, 1000, 42)); o = bpy.context.active_object; o.name = "mh table mountain"; o.scale = (1, 0.4, 1); o.data.materials.append(MESA); OBJ[o.name] = "prop"
bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=45, radius2=4, depth=70, location=(CX + 110, 960, 35)); o = bpy.context.active_object; o.name = "mh lions head"; o.data.materials.append(MESA); OBJ[o.name] = "prop"
for k in range(24):
    o = rock(f"mh bush {k}", CX + rm.uniform(-40, 40), rm.uniform(10, 60), 0.3, rm.uniform(0.5, 1.4), 0.7, flat(f"mh bush mat {k}", "#6a7448" if not NIGHT else "#2a3038", 0.95)); o.modifiers.new("sub", "SUBSURF").levels = 2; o.modifiers["sub"].render_levels = 2
    for f in o.data.polygons: f.use_smooth = True
if NIGHT: lamp("mh cape lantern", "POINT", (CX - 0.2, 0.2, 1.9), 260, "#ffcf8a", 0.2); lamp("mh cape moonlight", "AREA", (CX - 14, -12, 16), 9000, "#9fb4ea", 12.0, (CX + 1, 3, 2))
M_PLACES["cape"] = [CX, 0.0, 0.0]; M_PLACES["cape table"] = [TBX, TBY, TBH]
# ---- interiors: a room shell at x0 with a back wall at y = 3 ----
def room(tag, x0, wall, floor_tex, ceil=3.2, w=5.0):
    box(f"mh {tag} floor", x0 - w, x0 + w, -6, 3.2, -0.05, 0.0, pbr(floor_tex, 0.5), "floor"); box(f"mh {tag} ceil", x0 - w, x0 + w, -6, 3.2, ceil, ceil + 0.2, flat(f"mh {tag} ceil mat", "#d8d0bc", 0.9), "wall")
    for x in (x0 - w - 0.1, x0 + w): box(f"mh {tag} end {x:.0f}", x, x + 0.1, -6, 3.2, 0, ceil, wall, "wall")
    box(f"mh {tag} front", x0 - w, x0 + w, -6.1, -6.0, 0, ceil, wall, "wall")
def table(tag, x, y, h, wx=0.7, wy=0.35):
    box(f"mh {tag} top", x - wx, x + wx, y - wy, y + wy, h - 0.05, h, TIMBER, "prop")
    for (lx, ly) in ((x - wx + 0.08, y - wy + 0.07), (x + wx - 0.08, y - wy + 0.07), (x - wx + 0.08, y + wy - 0.07), (x + wx - 0.08, y + wy - 0.07)): box(f"mh {tag} leg {lx:.2f} {ly:.2f}", lx - 0.04, lx + 0.04, ly - 0.04, ly + 0.04, 0.0, h - 0.05, TIMBER, "prop")
# the study at (M0 + 800, 0): the window at x 0.5..1.9, z 1.0..2.5, the full Moon far outside it
SX_ = M0 + 800; WALLS = flat("mh study wall", "#8a9a8a", 0.85)
room("study", SX_, WALLS, "dark_wooden_planks")
for (x0, x1, z0, z1) in ((SX_ - 5, SX_ + 0.5, 0, 3.2), (SX_ + 1.9, SX_ + 5, 0, 3.2), (SX_ + 0.5, SX_ + 1.9, 0, 1.0), (SX_ + 0.5, SX_ + 1.9, 2.5, 3.2)): box(f"mh study back {x0:.1f} {z0}", x0, x1, 3.0, 3.2, z0, z1, WALLS, "wall")
for (x0, x1, z0, z1) in ((SX_ + 0.46, SX_ + 0.54, 0.96, 2.54), (SX_ + 1.86, SX_ + 1.94, 0.96, 2.54), (SX_ + 0.46, SX_ + 1.94, 2.46, 2.54), (SX_ + 0.46, SX_ + 1.94, 0.96, 1.04), (SX_ + 1.17, SX_ + 1.23, 1.0, 2.5), (SX_ + 0.5, SX_ + 1.9, 1.72, 1.78)):
    box(f"mh study frame {x0:.2f} {z0}", x0, x1, 2.96, 3.04, z0, z1, TRIM, "prop")
bpy.ops.mesh.primitive_uv_sphere_add(radius=6.4, location=(SX_ + 18.4, 160, 18.9)); o = bpy.context.active_object; o.name = "mh study moon"; o.data.materials.append(flat("mh moon disc", "#f4f0dc", 0.6, 0.0, "#f4f0dc", 4.0)); OBJ[o.name] = "prop"
if NIGHT:
    box("mh study night", SX_ - 400, SX_ + 400, 400, 401, -50, 300, flat("mh night sky", "#04050c", 1.0, 0.0, "#0a1024", 1.0), "prop"); bpy.context.active_object.visible_shadow = False
    STARN = flat("mh star n", "#ffffff", 0.5, 0.0, "#f4f6ff", 6.0)
    for k in range(120):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=rm.uniform(0.3, 0.8), location=(SX_ + rm.uniform(-390, 390), 392, rm.uniform(8, 290))); o = bpy.context.active_object; o.name = f"mh star n {k}"; o.data.materials.append(STARN); o.visible_shadow = False; OBJ[o.name] = "prop"
table("study table", SX_ - 0.15, 1.4, 0.8, 0.8, 0.4)
for k in range(3): box(f"mh shelf {k}", SX_ - 2.75, SX_ - 1.15, 2.7, 3.0, 1.0 + k * 0.62, 1.05 + k * 0.62, TIMBER, "prop")
for k in range(21): bx = SX_ - 2.7 + (k % 7) * 0.22; bz = 1.05 + (k // 7) * 0.62; box(f"mh book {k}", bx, bx + 0.17, 2.74, 2.98, bz, bz + rm.uniform(0.34, 0.5), flat(f"mh book mat {k}", rm.choice(["#7a2c24", "#2c4a6a", "#4a5a2c", "#6a4a2c", "#3a3a52"]), 0.8), "prop")
lamp("mh study candle", "POINT", (SX_ - 0.8, 1.3, 1.25), 90, "#ffc27a", 0.08); lamp("mh study moonlight", "AREA", (SX_ + 1.2, 3.6, 1.9), 420, "#a8bcf0", 1.2, (SX_ - 0.3, 0.0, 0.9)); lamp("mh study fill", "AREA", (SX_ + 0.2, -3.6, 2.5), 170, "#b8c4e8", 3.0, (SX_, 1.2, 0.6))
M_PLACES["study"] = [SX_, 0.0, 0.0]; M_PLACES["study table"] = [SX_ - 0.15, 1.4, 0.8]; M_PLACES["study window"] = [SX_ + 1.2, 3.0, 1.75]
# the Sun's office at (M0 + 900, 0): a writing desk (0.8 m), a door in the back wall, an oil lamp
OXm = M0 + 900; WALLO = flat("mh office wall", "#9a8468", 0.85)
room("office", OXm, WALLO, "old_wooden_floor_02")
for (x0, x1, z0, z1) in ((OXm - 5, OXm + 1.0, 0, 3.2), (OXm + 2.0, OXm + 5, 0, 3.2), (OXm + 1.0, OXm + 2.0, 2.2, 3.2)): box(f"mh office back {x0:.1f} {z0}", x0, x1, 3.0, 3.2, z0, z1, WALLO, "wall")
box("mh office door", OXm + 1.0, OXm + 2.0, 3.05, 3.12, 0.0, 2.2, DOORW, "prop"); box("mh office door panel a", OXm + 1.15, OXm + 1.85, 3.03, 3.05, 1.2, 2.0, flat("mh odoor panel", "#6a4630", 0.6), "prop"); box("mh office door panel b", OXm + 1.15, OXm + 1.85, 3.03, 3.05, 0.2, 0.95, flat("mh odoor panel b", "#6a4630", 0.6), "prop")      # (its handle is the film's: it turns in shot 17)
table("office desk", OXm - 0.4, 1.3, 0.8, 0.6, 0.32)
for k in range(5): box(f"mh office paper {k}", OXm - 1.55 + k * 0.52, OXm - 1.2 + k * 0.52, 2.94, 2.99, 1.72 + (k % 2) * 0.22, 2.2 + (k % 2) * 0.22, flat(f"mh pinned {k}", "#efe8d2", 0.9), "prop")
for k in range(3): box(f"mh office stack {k}", OXm - 1.9 + k * 0.42, OXm - 1.55 + k * 0.42, 2.3, 2.8, 0.0, 0.3 + 0.16 * ((k + 1) % 2), flat(f"mh ostack {k}", "#efe8d2", 0.9), "prop")
cyl("mh lamp base", OXm - 0.86, 1.42, 0.8, 0.88, 0.06, flat("mh lamp brass", "#c8a250", 0.35, 0.8)); cyl("mh lamp glass", OXm - 0.86, 1.42, 0.88, 1.05, 0.035, flat("mh lamp flame", "#ffe2a0", 0.4, 0.0, "#ffd890", 9.0))
lamp("mh office lamp", "POINT", (OXm - 0.86, 1.2, 1.25), 120, "#ffc880", 0.08); lamp("mh office fill", "AREA", (OXm, -3.5, 2.2), 60, "#c8b8e0", 3.0, (OXm, 1.0, 1.0))
M_PLACES["office"] = [OXm, 0.0, 0.0]; M_PLACES["office desk"] = [OXm - 0.4, 1.3, 0.8]
# the press room at (M0 + 1000, 0): a wooden hand press against the back wall (its frame and bed; the platen that comes down is the film's)
PXm = M0 + 1000; WALLP = flat("mh press wall", "#b8a888", 0.9)
room("press", PXm, WALLP, "old_wooden_floor_02")
box("mh press back", PXm - 5, PXm + 5, 3.0, 3.2, 0, 3.2, WALLP, "wall")
for sx in (-0.75, 0.75): box(f"mh press post {sx}", PXm + 0.9 + sx - 0.09, PXm + 0.9 + sx + 0.09, 1.9, 2.1, 0.0, 2.5, TIMBER, "prop")
box("mh press head", PXm + 0.0, PXm + 1.8, 1.85, 2.15, 2.3, 2.55, TIMBER, "prop"); box("mh press bed", PXm + 0.1, PXm + 1.7, 1.55, 2.45, 0.85, 1.0, TIMBER, "prop")
for sx in (0.25, 1.55): box(f"mh press bedleg {sx}", PXm + sx - 0.07, PXm + sx + 0.07, 1.6, 2.4, 0.0, 0.85, TIMBER, "prop")
cyl("mh press screw", PXm + 0.9, 2.0, 1.75, 2.3, 0.07, flat("mh press iron", "#2a2c30", 0.5, 0.6))
cyl("mh dry line post a", PXm - 4.6, 2.75, 0.0, 2.9, 0.03, TIMBER); cyl("mh dry line post b", PXm + 4.6, 2.75, 0.0, 2.9, 0.03, TIMBER); box("mh dry line", PXm - 4.6, PXm + 4.6, 2.745, 2.755, 2.84, 2.85, flat("mh rope", "#8a7858", 0.9), "prop")
for k in range(13):
    sx = PXm - 3.0 + k * 0.6 + rm.uniform(-0.05, 0.05)
    if abs(sx - (PXm + 0.9)) < 0.7: continue      # (none behind the press's opening)
    box(f"mh dry sheet {k}", sx - 0.22, sx + 0.22, 2.74, 2.76, 2.2, 2.84, flat(f"mh dry mat {k}", "#f1ead4", 0.9), "prop"); box(f"mh dry head {k}", sx - 0.18, sx + 0.18, 2.735, 2.74, 2.7, 2.76, flat(f"mh dry ink {k}", "#3a342c", 0.9), "prop")
    for j in range(4): box(f"mh dry rule {k} {j}", sx - 0.18, sx + 0.18, 2.735, 2.74, 2.3 + j * 0.09, 2.32 + j * 0.09, flat(f"mh dry grey {k} {j}", "#9a9284", 0.9), "prop")
for k in range(3): box(f"mh paper stack {k}", PXm - 2.6 + k * 0.75, PXm - 2.05 + k * 0.75, 2.2, 2.9, 0.0, 0.35 + 0.18 * (k % 2), flat(f"mh stack {k}", "#efe8d2", 0.9), "prop")
lamp("mh press window", "AREA", (PXm - 3.5, -4.0, 2.6), 900, "#fff0d8", 3.0, (PXm + 0.5, 1.5, 1.0)); lamp("mh press fill", "AREA", (PXm + 3.0, -3.0, 2.4), 240, "#e8eeff", 3.0, (PXm, 1.5, 1.0))
M_PLACES["press"] = [PXm, 0.0, 0.0]; M_PLACES["press bed"] = [PXm + 0.9, 2.0, 1.0]
import json as _j; _j.dump({"places": M_PLACES}, open(os.path.join(ENGINE, SPEC_DIR, "places.json"), "w"), indent=1)
