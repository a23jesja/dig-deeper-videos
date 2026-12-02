# Alcatraz 1962 in the Emu look: the film's sets, run by set.py for --spec src/videos/alcatrazEmu only (exec'd in its globals: box, cyl,
# flat, pbr, hexc, OBJ, sc, bpy, math, Vector, LOOK). Our own places from primitives and CC0 textures, far from the other films' sets (x = A0):
#  - cell block B at (A0, 0): a gallery of barred cells (1.52 m wide, 2.74 m deep, 2.13 m high, as the real cells: 5 x 9 x 7 ft) on three
#    tiers, the corridor before them, each cell with a bed along its left wall (the pillow at the bars' end), a sink and the vent grille low
#    in its back wall; night: cold moonlight from high windows behind the camera and a few dim caged bulbs; sunrise (look "dawn"): warm low
#    light through the same windows;
#  - the cellhouse roof at (A0 + 400, 0): flat tar, a parapet, rows of skylights, the ventilator housing over the shaft, the island's
#    lighthouse beyond, the bay far below, the city lights across it;
#  - the bay at (A0 + 3000, 0): dark water with small waves, the city's lights low on the far shore, a dark hill (Angel Island) to one side.
# The dummy heads, the blanket, the torch beam, the raft and every figure are drawn by the film over these plates.
import random
ra = random.Random(1962)
A0 = 120000.0
A_PLACES = {}
CONC = pbr("plastered_wall_02", 1.0, "#b8b4aa"); FLOORC = flat("a6 floor", "#8e8a80", 0.85); BAR = flat("a6 bar", "#3c3e44", 0.45, 0.6)
PAINT = flat("a6 cell paint", "#c9c6b4", 0.8); MATT = flat("a6 mattress", "#7c8088", 0.9); PILLOW = flat("a6 pillow", "#e6e2d6", 0.95)
PORC = flat("a6 porcelain", "#eeeee8", 0.3); GRILLE = flat("a6 grille", "#4a4c50", 0.5, 0.4); DARKV = flat("a6 vent dark", "#141416", 0.9)
NIGHT = LOOK == "night"
# ---- cell block B: cells along x (cell k from x = A0 + k * 1.62), fronts at y = 0, backs at y = 2.74; the corridor at y < 0 ----
CW, CD, CH, TIER = 1.52, 2.74, 2.13, 2.6
box("a6 floor", A0 - 6, A0 + 14, -7, 3.2, -0.05, 0.0, FLOORC, "floor")
for tier in range(3):
    z = tier * TIER
    if tier: box(f"a6 walkway {tier}", A0 - 6, A0 + 14, -1.0, 0.0, z - 0.15, z, FLOORC, "prop")      # (the upper tiers' walkways)
    if tier: box(f"a6 rail {tier}", A0 - 6, A0 + 14, -1.03, -0.97, z + 0.95, z + 1.0, BAR, "prop")
    for k in range(-3, 8):
        x0 = A0 + k * 1.62; x1 = x0 + CW
        box(f"a6 wall {tier} {k}", x1, x1 + 0.1, 0.0, CD, z, z + CH, PAINT, "wall")      # (the wall between this cell and the next)
        box(f"a6 back {tier} {k}", x0 - 0.1, x1 + 0.1, CD, CD + 0.12, z, z + CH, PAINT, "wall")
        box(f"a6 ceil {tier} {k}", x0 - 0.1, x1 + 0.1, 0.0, CD, z + CH, z + TIER - 0.15, CONC, "wall")
        for j in range(13):      # (the cell's front: round bars every 0.12 m, flat bands across)
            bx = x0 + 0.04 + j * 0.12; cyl(f"a6 bar {tier} {k} {j}", bx, 0.0, z, z + CH, 0.012, BAR)
        for bz in (0.12, 1.05, 2.05): box(f"a6 band {tier} {k} {bz}", x0, x1, -0.02, 0.02, z + bz, z + bz + 0.05, BAR, "prop")
        box(f"a6 bed {tier} {k}", x0 + 0.06, x0 + 0.78, 0.12, 2.0, z + 0.38, z + 0.45, MATT, "prop")      # (the bed along the left wall, the pillow at the bars' end: the guard can reach it)
        box(f"a6 bedframe {tier} {k}", x0 + 0.04, x0 + 0.8, 0.1, 2.02, z + 0.3, z + 0.38, BAR, "prop")
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x0 + 0.42, 0.36, z + 0.5)); o = bpy.context.active_object; o.name = f"a6 pillow {tier} {k}"; o.scale = (0.5, 0.38, 0.1); bpy.ops.object.transform_apply(scale=True)
        o.scale = (1.0, 1.0, 1.6); bpy.ops.object.transform_apply(scale=True); s0 = o.modifiers.new("grid", "SUBSURF"); s0.subdivision_type = "SIMPLE"; s0.levels = 2; s0.render_levels = 2; ss = o.modifiers.new("soft", "SUBSURF"); ss.levels = 2; ss.render_levels = 2; bpy.ops.object.shade_smooth(); o.data.materials.append(PILLOW); OBJ[o.name] = "prop"; o.shadow_terminator_geometry_offset = 0.6; o.shadow_terminator_normal_offset = 0.3      # (no black specks where the smooth shading meets its shadow)
        bpy.context.view_layer.update(); _ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); _mz = min((o.matrix_world @ v.co).z for v in _ev.to_mesh().vertices); _ev.to_mesh_clear(); o.location.z += (z + 0.45 - 0.01) - _mz      # (the subdivided pillow rests on the mattress: its lowest point 1 cm into it)
        box(f"a6 sink {tier} {k}", x0 + 0.95, x0 + 1.4, CD - 0.4, CD, z + 0.75, z + 0.9, PORC, "prop")
        box(f"a6 grille {tier} {k}", x0 + 1.05, x0 + 1.3, CD - 0.01, CD + 0.005, z + 0.2, z + 0.45, GRILLE, "prop")      # (the vent grille low in the back wall, under the sink)
        for gz in range(4): box(f"a6 slot {tier} {k} {gz}", x0 + 1.07, x0 + 1.28, CD - 0.015, CD - 0.005, z + 0.23 + gz * 0.055, z + 0.255 + gz * 0.055, DARKV, "prop")
        box(f"a6 shelf {tier} {k}", x0 + 0.9, x1 - 0.02, CD - 0.3, CD, z + 1.5, z + 1.54, PAINT, "prop")
box("a6 hall roof", A0 - 6, A0 + 14, -7.2, 3.2, 8.0, 8.3, CONC, "wall")      # (the cellhouse roof over the gallery: no moonlight from straight above)
box("a6 far wall", A0 - 6, A0 + 14, -7.2, -7.0, 0.0, 9.0, CONC, "wall")      # (the outer wall behind the corridor, with its high windows)
for k in range(5):
    wx = A0 - 4 + k * 4.0
    box(f"a6 window {k}", wx, wx + 1.8, -7.25, -6.95, 4.0, 7.6, flat(f"a6 window glass {k}", "#1a2232" if NIGHT else "#f0c890", 0.2, 0.0, "#9fb8e8" if NIGHT else "#ffc880", 1.2 if NIGHT else 5.0), "prop")
def lamp(name, kind, loc, energy, col, size=0.3, aim=None, spot=None):
    L = bpy.data.lights.new(name, kind); L.energy = energy; L.color = hexc(col)[:3]
    if kind == "AREA": L.size = size
    else: L.shadow_soft_size = size
    if spot: L.spot_size = math.radians(spot); L.spot_blend = 0.6
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    if aim is not None: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
for k in range(5):      # (the light through the high windows: night, cold moonlight falling across the corridor onto the cell fronts; sunrise, warm)
    wx = A0 - 3.1 + k * 4.0
    lamp(f"a6 window light {k}", "AREA", (wx, -6.6, 5.8), 55 if NIGHT else 900, "#7f9ae0" if NIGHT else "#ffc27a", 2.0, (wx + 0.6, 1.2, 0.6))
for k in range(3):      # (dim caged bulbs over the corridor)
    bx = A0 - 1.5 + k * 5.0; lamp(f"a6 bulb {k}", "POINT", (bx, -2.0, 4.6), 22 if NIGHT else 30, "#ffd8a0", 0.15)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.07, location=(bx, -2.0, 4.65)); o = bpy.context.active_object; o.name = f"a6 bulb glass {k}"; o.data.materials.append(flat(f"a6 bulb glow {k}", "#ffe0b0", 0.3, 0.0, "#ffd8a0", 8.0)); OBJ[o.name] = "prop"
lamp("a6 corridor fill", "AREA", (A0 + 3.0, -4.5, 2.2), 12 if NIGHT else 120, "#9aaed8" if NIGHT else "#ffe0c0", 4.0, (A0 + 3.0, 1.0, 1.0))
A_PLACES["cell"] = [A0 + 2 * 1.62, 0.0, 0.0]      # (the hero cell: k = 2, its left edge x; the pillow at (x + 0.42, 0.36, 0.5))
# ---- the cellhouse roof at (A0 + 400, 0): the roof at z = 0 here (the cellhouse stands 40 m over the water) ----
RX = A0 + 400; TAR = flat("a6 tar", "#3e3e44", 0.85)
box("a6 roof", RX - 20, RX + 20, -8, 8, -0.3, 0.0, TAR, "floor")
for (x0, x1, y0, y1) in ((RX - 20, RX + 20, -8.3, -8.0), (RX - 20, RX + 20, 8.0, 8.3), (RX - 20.3, RX - 20, -8.3, 8.3), (RX + 20, RX + 20.3, -8.3, 8.3)):
    box(f"a6 parapet {x0:.0f} {y0:.0f}", x0, x1, y0, y1, -0.3, 0.55, CONC, "wall")
for k in range(6):      # (rows of skylights: low hipped frames with dark glass)
    for s in (-1, 1):
        sx = RX - 15 + k * 6.0; box(f"a6 skylight {k} {s}", sx, sx + 3.6, s * 4.5 - 0.9, s * 4.5 + 0.9, 0.0, 0.5, flat(f"a6 skyglass {k} {s}", "#22283a", 0.2, 0.3), "prop")
        box(f"a6 skyframe {k} {s}", sx - 0.08, sx + 3.68, s * 4.5 - 0.98, s * 4.5 + 0.98, 0.0, 0.12, BAR, "prop")
VX, VY = RX - 4.0, -1.2      # (the ventilator over the shaft the three climbed: a round housing; its cover is the film's (it lifts in shot 12))
cyl("a6 vent housing", VX, VY, 0.0, 0.55, 0.42, flat("a6 vent metal", "#6a6c70", 0.5, 0.5))
cyl("a6 vent rim", VX, VY, 0.55, 0.6, 0.46, BAR)
box("a6 island top", RX - 26, RX + 60, -30, 40, -12.6, -12.0, pbr("rock_face_03", 0.2, "#6a6a62"), "floor")      # (the island's top round the cellhouse: the lighthouse stands on it, not in the water)
for (x0, x1, y0, y1) in ((RX - 26, RX + 60, -30.5, -30), (RX - 26, RX + 60, 40, 40.5), (RX - 26.5, RX - 26, -30.5, 40.5), (RX + 60, RX + 60.5, -30.5, 40.5)): box(f"a6 cliff {x0:.0f} {y0:.0f}", x0, x1, y0, y1, -40.0, -12.0, pbr("rock_face_03", 0.1, "#5a5a54"), "wall")
LX, LY = RX + 30, 18.0      # (the island's lighthouse: a white tapered tower, its lantern room lit)
bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=2.4, radius2=1.4, depth=30, location=(LX, LY, 3)); o = bpy.context.active_object; o.name = "a6 lighthouse"; o.data.materials.append(flat("a6 lighthouse white", "#e8e6de", 0.7)); OBJ[o.name] = "prop"
cyl("a6 lantern room", LX, LY, 18.0, 20.2, 1.3, flat("a6 lantern glass", "#fff2c0", 0.2, 0.0, "#ffe8a0", 12.0 if NIGHT else 2.0))
bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=1.6, depth=1.4, location=(LX, LY, 20.9)); o = bpy.context.active_object; o.name = "a6 lantern cap"; o.data.materials.append(BAR); OBJ[o.name] = "prop"
lamp("a6 lantern light", "POINT", (LX, LY, 19.0), 4000 if NIGHT else 0, "#ffe8a0", 0.6)
A_PLACES["roof"] = [RX, 0.0, 0.0]; A_PLACES["vent"] = [VX, VY, 0.55]; A_PLACES["lighthouse"] = [LX, LY, 19.0]
# ---- the water: one wide plane round the island and the bay, small waves; the far shore with the city's lights ----
WATER = bpy.data.materials.new("a6 water"); WATER.use_nodes = True; wn_ = WATER.node_tree.nodes; wb = wn_["Principled BSDF"]
wb.inputs["Base Color"].default_value = hexc("#0b1626" if NIGHT else "#5a6c7c"); wb.inputs["Roughness"].default_value = 0.12 if NIGHT else 0.42      # (by day a rougher surface: the low sun spreads to a soft sheen, no hard white glare)
wz = wn_.new("ShaderNodeTexNoise"); wz.inputs["Scale"].default_value = 0.6; wz.inputs["Detail"].default_value = 6.0; wtc = wn_.new("ShaderNodeTexCoord"); WATER.node_tree.links.new(wtc.outputs["Object"], wz.inputs["Vector"])
wbm = wn_.new("ShaderNodeBump"); wbm.inputs["Strength"].default_value = 0.35; WATER.node_tree.links.new(wz.outputs["Fac"], wbm.inputs["Height"]); WATER.node_tree.links.new(wbm.outputs["Normal"], wb.inputs["Normal"])
bpy.ops.mesh.primitive_plane_add(size=1, location=(A0 + 2000, 0, -40.0)); o = bpy.context.active_object; o.name = "a6 water"; o.scale = (20000, 20000, 1); o.data.materials.append(WATER); OBJ[o.name] = "floor"
BX = A0 + 3000; WZ = -40.0      # (the bay place: the water's level)
CITYD = flat("a6 city dark", "#10141c" if NIGHT else "#6a7078", 0.9); CLIT = flat("a6 city lit", "#ffd89a", 0.4, 0.0, "#ffd08a", 25.0 if NIGHT else 0.5)
BUFA = {}
def abox(key, x0, x1, y0, y1, z0, z1):
    V, F = BUFA.setdefault(key, ([], [])); n = len(V)
    V += [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    F += [(n, n + 1, n + 5, n + 4), (n + 1, n + 2, n + 6, n + 5), (n + 2, n + 3, n + 7, n + 6), (n + 3, n, n + 4, n + 7), (n + 4, n + 5, n + 6, n + 7)]
for i in range(78):      # (the city across the water, 2.5-3.5 km off: blocks of different widths and heights, a taller downtown in the middle, a few hundred windows lit; the reviewer's sheet note: not a row of equal slabs)
    cx = BX - 3000 + i * 77.0 + ra.uniform(-20, 20); cy = 2600 + ra.uniform(0, 500); w = ra.choice([40, 55, 70, 90, 120]) * ra.uniform(0.8, 1.2)
    down = max(0.0, 1 - abs(cx - BX - 250) / 900.0); h = ra.uniform(10, 26) + down * ra.choice([0, 20, 45, 80, 110]) * ra.uniform(0.6, 1.0)
    abox("city", cx, cx + w, cy, cy + 30, WZ, WZ + h)
    if ra.random() < 0.45: abox("city", cx + w * 0.25, cx + w * 0.75, cy, cy + 30, WZ + h, WZ + h + ra.uniform(4, 12))      # (a stepped top or a roof block)
    for j in range(int(w / 9)):
        for fl in range(int(h / 7)):
            if ra.random() < 0.3: lz = WZ + 3 + fl * 7.0; lx = cx + 3 + j * 9.0; abox("lit", lx, lx + 4.0, cy - 0.4, cy - 0.1, lz, lz + 3.0)
for (hx, hy, hr, hz) in ((BX - 1500, 4300, 1300, 150), (BX + 300, 4700, 1700, 230), (BX + 2300, 4400, 1400, 170)):      # (hills behind the city)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(hx, hy, WZ - 20)); o = bpy.context.active_object; o.name = f"a6 hill {hx:.0f}"; o.scale = (hr, 500, hz); o.data.materials.append(flat(f"a6 hill mat {hx:.0f}", "#0e131c" if NIGHT else "#727a70", 0.95)); OBJ[o.name] = "prop"
for key, mat in (("city", CITYD), ("lit", CLIT)):
    V, F = BUFA[key]; me = bpy.data.meshes.new("a6 " + key); me.from_pydata(V, [], F); me.update(); o = bpy.data.objects.new("a6 " + key, me); sc.collection.objects.link(o); o.data.materials.append(mat); OBJ[o.name] = "prop"
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(BX + 1800, 1900, WZ - 60)); o = bpy.context.active_object; o.name = "a6 angel island"; o.scale = (900, 500, 300); o.data.materials.append(flat("a6 hill", "#0c1016" if NIGHT else "#5a6450", 0.95)); OBJ[o.name] = "prop"
A_PLACES["bay"] = [BX, 0.0, WZ]
# ==== the film's further places (added after the sheet) ====
def rock(name, x, y, z, r, sq=0.6, mat=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=(x, y, z)); o = bpy.context.active_object; o.name = name; o.scale = (1.0, ra.uniform(0.7, 1.2), sq)
    o.rotation_euler = (ra.uniform(-0.3, 0.3), ra.uniform(-0.3, 0.3), ra.uniform(0, 3)); o.data.materials.append(mat or ROCKM); OBJ[o.name] = "prop"; return o
ROCKM = pbr("rock_face_03", 0.15, "#5c5c56")
# ---- the cellhouse under its roof, the island's rock round it (shot 4: the island from the bay) ----
box("a6 cellhouse", RX - 20, RX + 20, -8, 8, -12.0, -0.3, CONC, "wall")
for k in range(9):      # (a row of tall barred windows along the wall toward the bay, a few faintly lit)
    wx = RX - 17 + k * 4.0; box(f"a6 house window {k}", wx, wx + 1.6, -8.06, -7.98, -9.0, -3.5, flat(f"a6 house glass {k}", "#1a2232", 0.3, 0.0, "#c8b070", 1.6 if (NIGHT and k % 3 == 1) else 0.0), "prop")
for k in range(26):      # (boulders along the cliff's foot and its edge: the island reads as a rock, not a box)
    a = k / 26 * 2 * math.pi; rock(f"a6 island rock {k}", RX + 17 + 46 * math.cos(a) + ra.uniform(-3, 3), 5 + 38 * math.sin(a) + ra.uniform(-3, 3), ra.choice([-38.0, -30.0, -22.0, -14.0]), ra.uniform(6, 11), 0.8)
A_PLACES["island"] = [RX, 0.0, -12.0]
# ---- inside the hero cell: nothing new (cameras only); the utility corridor behind the cells, at (A0 + 100, 0): the cells' back wall at y = 0
#      with the hole where a vent panel was (x -0.42..0.42, z 0.06..0.8), pipes along it, a floor; a dim bulb ----
UX = A0 + 100; PIPE = flat("a6 pipe", "#5a5046", 0.5, 0.5); PIPE2 = flat("a6 pipe green", "#3e4a44", 0.6, 0.3)
box("a6 u floor", UX - 5, UX + 5, -5, 0.3, -0.05, 0.0, FLOORC, "floor"); box("a6 u ceil", UX - 5, UX + 5, -5, 0.3, 3.2, 3.4, CONC, "wall")
for (x0, x1, z0, z1) in ((UX - 5, UX - 0.42, 0, 3.2), (UX + 0.42, UX + 5, 0, 3.2), (UX - 0.42, UX + 0.42, 0.8, 3.2), (UX - 0.42, UX + 0.42, 0.0, 0.06)):      # (the hole at the cast's own scale: a toon head and shoulders pass through it)
    box(f"a6 u wall {x0:.1f} {z0}", x0, x1, 0.0, 0.2, z0, z1, CONC, "wall")
box("a6 u hole dark", UX - 0.7, UX + 0.7, 0.2, 1.4, 0.0, 1.2, DARKV, "prop")      # (the dark cell behind the hole)
for (z, r, m) in ((1.15, 0.05, PIPE), (1.4, 0.035, PIPE2), (2.3, 0.08, PIPE), (2.55, 0.04, PIPE2)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=10, location=(UX, -0.12, z), rotation=(0, math.pi / 2, 0)); o = bpy.context.active_object; o.name = f"a6 u pipe {z}"; o.data.materials.append(m); OBJ[o.name] = "prop"
for x in (UX - 1.7, UX + 1.4, UX + 2.9): cyl(f"a6 u riser {x:.1f}", x, -0.14, 0.0, 3.2, 0.06, PIPE)
for x in (UX - 5.1, UX + 5.0): box(f"a6 u end {x:.0f}", x, x + 0.1, -5, 0.3, 0, 3.2, CONC, "wall")
box("a6 u back", UX - 5, UX + 5, -5.1, -5.0, 0, 3.2, CONC, "wall")
lamp("a6 u bulb", "POINT", (UX + 1.0, -1.2, 2.7), 55, "#ffd8a0", 0.1); lamp("a6 u fill", "AREA", (UX - 0.5, -3.5, 1.2), 16, "#8fa8e0", 2.0, (UX, 0.0, 0.6))
A_PLACES["corridor"] = [UX, 0.0, 0.0]
# ---- the workshop on top of the cell block, at (A0 + 150, 0): a high workbench (0.8 m), pipes, a hung blanket as a screen, one bare bulb ----
WX = A0 + 150; BENCH = flat("a6 bench", "#6a5238", 0.7)
box("a6 w floor", WX - 5, WX + 5, -5, 2.6, -0.05, 0.0, FLOORC, "floor"); box("a6 w back", WX - 5, WX + 5, 2.4, 2.6, 0, 3.4, CONC, "wall"); box("a6 w ceil", WX - 5, WX + 5, -5, 2.6, 3.4, 3.6, CONC, "wall")
for x in (WX - 5.1, WX + 5.0): box(f"a6 w end {x:.0f}", x, x + 0.1, -5, 2.6, 0, 3.4, CONC, "wall")
box("a6 w front", WX - 5, WX + 5, -5.1, -5.0, 0, 3.4, CONC, "wall")
BW0, BW1, BY0, BY1, BH = WX - 1.0, WX + 1.0, 0.55, 1.15, 0.8
box("a6 w bench top", BW0, BW1, BY0, BY1, BH - 0.05, BH, BENCH, "prop")
for (lx, ly) in ((BW0 + 0.06, BY0 + 0.06), (BW1 - 0.06, BY0 + 0.06), (BW0 + 0.06, BY1 - 0.06), (BW1 - 0.06, BY1 - 0.06)): box(f"a6 w leg {lx:.1f} {ly:.1f}", lx - 0.04, lx + 0.04, ly - 0.04, ly + 0.04, 0.0, BH - 0.05, BENCH, "prop")
for (z, r) in ((2.7, 0.07), (2.95, 0.04)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=10, location=(WX, 2.25, z), rotation=(0, math.pi / 2, 0)); o = bpy.context.active_object; o.name = f"a6 w pipe {z}"; o.data.materials.append(PIPE); OBJ[o.name] = "prop"
box("a6 w blanket", WX - 3.6, WX - 1.6, 2.3, 2.34, 0.5, 2.6, flat("a6 hung blanket", "#565a52", 0.95), "prop"); box("a6 w line", WX - 4.0, WX - 1.2, 2.3, 2.33, 2.6, 2.63, PIPE2, "prop")      # (a blanket hung on a line as a screen)
lamp("a6 w bulb", "POINT", (WX + 0.1, 0.4, 2.5), 130, "#ffd29a", 0.1)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.06, location=(WX + 0.1, 0.4, 2.56)); o = bpy.context.active_object; o.name = "a6 w bulb glass"; o.data.materials.append(flat("a6 w bulb glow", "#ffe0b0", 0.3, 0.0, "#ffd8a0", 10.0)); OBJ[o.name] = "prop"
cyl("a6 w bulb cord", WX + 0.1, 0.4, 2.6, 3.4, 0.008, BAR)
A_PLACES["workshop"] = [WX, 0.0, 0.0]; A_PLACES["bench"] = [WX, (BY0 + BY1) / 2, BH]
# ---- the pipe down the cellhouse wall, close (shot 14), at (A0 + 200, 0): the wall at y = 0, the pipe before it ----
PX6 = A0 + 200
box("a6 p wall", PX6 - 6, PX6 + 6, 0.0, 0.3, 0.0, 14.0, CONC, "wall")
cyl("a6 p pipe", PX6, -0.22, 0.0, 14.0, 0.11, PIPE)
for z in (2.0, 5.0, 8.0, 11.0): box(f"a6 p bracket {z}", PX6 - 0.16, PX6 + 0.16, -0.24, 0.0, z, z + 0.06, BAR, "prop")
for k in range(3): box(f"a6 p window {k}", PX6 + 1.6, PX6 + 3.0, -0.03, 0.02, 2.5 + k * 4.0, 5.0 + k * 4.0, flat(f"a6 p glass {k}", "#1a2232", 0.3), "prop")
lamp("a6 p moon", "AREA", (PX6 - 2.5, -5.0, 8.5), 900, "#8fa8e0", 4.0, (PX6, 0.0, 6.0))      # (moonlight on the wall and the pipe)
A_PLACES["pipe"] = [PX6, -0.22, 0.0]
# ---- the north-east shore, at (A0 + 700, 0), at the water's level WZ: rock running down into the water (the water's edge at y = 0, the
#      land toward +y), boulders, the dark cliff behind ----
SX6 = A0 + 700
bpy.ops.mesh.primitive_cube_add(size=1, location=(SX6, 24.0, WZ - 0.042)); o = bpy.context.active_object; o.name = "a6 shore slab"; o.scale = (160, 60, 2.6); o.rotation_euler = (math.radians(3.0), 0, 0);      # (a rock slab sloping 3 degrees: its top meets the water at y = 0 and runs under it toward the bay)
bpy.ops.object.transform_apply(scale=True); o.data.materials.append(ROCKM); OBJ[o.name] = "floor"
for k in range(30): rock(f"a6 shore rock {k}", SX6 - 45 + k * 3.1 + ra.uniform(-1, 1), ra.uniform(3.5, 9.0), WZ + ra.uniform(0.0, 0.5), ra.uniform(0.5, 1.5), 0.6)
for k in range(14): rock(f"a6 shore cliff {k}", SX6 - 60 + k * 9.0, 30 + ra.uniform(-3, 3), WZ + ra.uniform(4, 10), ra.uniform(9, 14), 1.1)
lamp("a6 s moon", "AREA", (SX6 + 4.0, -10.0, WZ + 12.0), 9000 if NIGHT else 0, "#8fa8e0", 12.0, (SX6, 4.0, WZ))      # (moonlight on the shore's rocks)
lamp("a6 s dawn", "AREA", (SX6 + 12.0, -9.0, WZ + 7.0), 0 if NIGHT else 5000, "#ffe2c0", 10.0, (SX6 + 12.0, 3.0, WZ + 1.0))      # (the low morning light on the shore, from the bay)
A_PLACES["shore"] = [SX6, 0.0, WZ]
# ---- the guards' office wall with its notice board, at (A0 + 250, 0): the wall at y = 2, a cork board, a window onto the bay beside it ----
OX6 = A0 + 250; CORK = flat("a6 cork", "#b88a58", 0.9)
box("a6 o floor", OX6 - 4, OX6 + 4, -5, 2.2, -0.05, 0.0, flat("a6 o lino", "#6e7468", 0.6), "floor"); box("a6 o ceil", OX6 - 4, OX6 + 4, -5, 2.2, 3.0, 3.2, CONC, "wall")
for (x0, x1, z0, z1) in ((OX6 - 4, OX6 + 1.3, 0, 3.0), (OX6 + 2.5, OX6 + 4, 0, 3.0), (OX6 + 1.3, OX6 + 2.5, 0, 1.0), (OX6 + 1.3, OX6 + 2.5, 2.4, 3.0)):
    box(f"a6 o wall {x0:.1f} {z0}", x0, x1, 2.0, 2.2, z0, z1, flat("a6 o paint", "#a8b0a0", 0.85), "wall")
for (x0, x1, z0, z1) in ((OX6 + 1.26, OX6 + 1.34, 0.96, 2.44), (OX6 + 2.46, OX6 + 2.54, 0.96, 2.44), (OX6 + 1.26, OX6 + 2.54, 2.36, 2.44), (OX6 + 1.26, OX6 + 2.54, 0.96, 1.04), (OX6 + 1.87, OX6 + 1.93, 1.0, 2.4)):
    box(f"a6 o frame {x0:.2f} {z0}", x0, x1, 1.96, 2.04, z0, z1, flat("a6 o frame paint", "#e4e0d2", 0.6), "prop")
box("a6 o board", OX6 - 1.2, OX6 + 0.6, 1.95, 2.0, 1.15, 2.25, CORK, "prop")
for (x0, x1, z0, z1) in ((OX6 - 1.25, OX6 + 0.65, 1.1, 1.15), (OX6 - 1.25, OX6 + 0.65, 2.25, 2.3), (OX6 - 1.25, OX6 - 1.2, 1.1, 2.3), (OX6 + 0.6, OX6 + 0.65, 1.1, 2.3)): box(f"a6 o board frame {x0:.2f} {z0}", x0, x1, 1.94, 2.0, z0, z1, BENCH, "prop")
for x in (OX6 - 4.1, OX6 + 4.0): box(f"a6 o end {x:.0f}", x, x + 0.1, -5, 2.2, 0, 3.0, CONC, "wall")
box("a6 o back", OX6 - 4, OX6 + 4, -5.1, -5.0, 0, 3.0, CONC, "wall")
lamp("a6 o lamp", "AREA", (OX6 - 0.3, -0.5, 2.8), 260, "#fff0d8", 1.5, (OX6 - 0.3, 1.5, 1.4)); lamp("a6 o window light", "AREA", (OX6 + 1.9, 2.6, 1.8), 500, "#ffd9a8", 1.2, (OX6 + 0.5, -1.5, 0.8))
A_PLACES["office"] = [OX6, 0.0, 0.0]; A_PLACES["board"] = [OX6 - 0.3, 1.95, 1.7]
import json as _j; _j.dump({"places": A_PLACES}, open(os.path.join(ENGINE, SPEC_DIR, "places.json"), "w"), indent=1)
