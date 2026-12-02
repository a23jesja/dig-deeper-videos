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
box("a6 island top", RX - 26, RX + 60, -30, 40, -0.6, -0.31, pbr("rock_face_03", 0.2, "#6a6a62"), "floor")      # (the island's top round the cellhouse: the lighthouse stands on it, not in the water)
for (x0, x1, y0, y1) in ((RX - 26, RX + 60, -30.5, -30), (RX - 26, RX + 60, 40, 40.5), (RX - 26.5, RX - 26, -30.5, 40.5), (RX + 60, RX + 60.5, -30.5, 40.5)): box(f"a6 cliff {x0:.0f} {y0:.0f}", x0, x1, y0, y1, -40.0, -0.31, pbr("rock_face_03", 0.1, "#5a5a54"), "wall")
LX, LY = RX + 30, 18.0      # (the island's lighthouse: a white tapered tower, its lantern room lit)
bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=2.0, radius2=1.4, depth=18, location=(LX, LY, 9)); o = bpy.context.active_object; o.name = "a6 lighthouse"; o.data.materials.append(flat("a6 lighthouse white", "#e8e6de", 0.7)); OBJ[o.name] = "prop"
cyl("a6 lantern room", LX, LY, 18.0, 20.2, 1.3, flat("a6 lantern glass", "#fff2c0", 0.2, 0.0, "#ffe8a0", 12.0 if NIGHT else 2.0))
bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=1.6, depth=1.4, location=(LX, LY, 20.9)); o = bpy.context.active_object; o.name = "a6 lantern cap"; o.data.materials.append(BAR); OBJ[o.name] = "prop"
lamp("a6 lantern light", "POINT", (LX, LY, 19.0), 4000 if NIGHT else 0, "#ffe8a0", 0.6)
A_PLACES["roof"] = [RX, 0.0, 0.0]; A_PLACES["vent"] = [VX, VY, 0.55]; A_PLACES["lighthouse"] = [LX, LY, 19.0]
# ---- the water: one wide plane round the island and the bay, small waves; the far shore with the city's lights ----
WATER = bpy.data.materials.new("a6 water"); WATER.use_nodes = True; wn_ = WATER.node_tree.nodes; wb = wn_["Principled BSDF"]
wb.inputs["Base Color"].default_value = hexc("#0b1626" if NIGHT else "#5a6c7c"); wb.inputs["Roughness"].default_value = 0.12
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
for i in range(260):      # (the city across the water, 2.5-3.5 km off: low dark blocks rising up a hill, a few hundred windows lit)
    cx = BX - 3000 + i * 23.0 + ra.uniform(-8, 8); cy = 2600 + ra.uniform(0, 900); h = ra.uniform(8, 40) + max(0, 90 - abs(cx - BX - 300) * 0.06)
    abox("city", cx, cx + ra.uniform(12, 20), cy, cy + 14, WZ, WZ + h + (cy - 2600) * 0.06)
    for j in range(ra.randint(0, 4)): lz = WZ + ra.uniform(3, h); abox("lit", cx + ra.uniform(1, 10), cx + ra.uniform(11, 13), cy - 0.3, cy - 0.1, lz, lz + 1.6)
for key, mat in (("city", CITYD), ("lit", CLIT)):
    V, F = BUFA[key]; me = bpy.data.meshes.new("a6 " + key); me.from_pydata(V, [], F); me.update(); o = bpy.data.objects.new("a6 " + key, me); sc.collection.objects.link(o); o.data.materials.append(mat); OBJ[o.name] = "prop"
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(BX + 1800, 1900, WZ - 60)); o = bpy.context.active_object; o.name = "a6 angel island"; o.scale = (900, 500, 300); o.data.materials.append(flat("a6 hill", "#0c1016" if NIGHT else "#5a6450", 0.95)); OBJ[o.name] = "prop"
A_PLACES["bay"] = [BX, 0.0, WZ]
import json as _j; _j.dump({"places": A_PLACES}, open(os.path.join(ENGINE, SPEC_DIR, "places.json"), "w"), indent=1)
