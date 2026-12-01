# The Ghost Army (batch 2, Short 2; src/videos/ghostArmy): Normandy to the Rhine, 1944-45, run by set.py for --spec src/videos/ghostArmy
# only (exec'd in its globals: box, cyl, flat, pbr, imp, hexc, OBJ, sc, bpy, math, Vector). Our own boxes and Poly Haven CC0 textures.
# The world sits at x = 7000, far from every other set; only its own objects render in its shots (GA_OBJS, set.py). The tanks, trucks,
# planes, the loudspeaker truck, the radio and the props are drawn by the film itself (flat Emu style), so they can wobble, swell and sag.
#  - the fields: a broad meadow (z = 0.5) with hedgerows, a row of poplars, a stone farmhouse with shutters and a red-tiled roof;
#  - the farm lane (shots 7-9): a dirt lane along y = 40 with a post-and-rail fence on its north side;
#  - the valley view (shot 11): a lower meadow falling away to the north, a far farmhouse and a lone tree on the opposite rise;
#  - the camp (shot 2): olive tents in a row;
#  - the riverbank (shots 17-19): a broad river crossing the world at y = 300, the far bank low and wooded;
#  - three rooms far off: a cafe (a wooden counter, shelves), an office (panelled), a table top for the map.
import random
rg = random.Random(1944)
X0 = 7000.0

def ga_quads(name, verts, faces, mat, kind="wall"):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.data.materials.append(mat); OBJ[name] = kind; return o
def ga_gable(name, x0, x1, y0, y1, zb, zt, mat):      # (a pitched roof, its ridge along x)
    ym = (y0 + y1) / 2; v = [(x0, y0, zb), (x1, y0, zb), (x1, ym, zt), (x0, ym, zt), (x0, y1, zb), (x1, y1, zb)]
    return ga_quads(name, v, [(0, 1, 2, 3), (4, 5, 2, 3), (0, 3, 4), (1, 2, 5)], mat)
def ga_ball(name, loc, sc3, mat, kind="prop"):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.0, location=loc); o = bpy.context.active_object; o.name = name; o.scale = sc3; o.data.materials.append(mat); OBJ[name] = kind; return o
def ga_haze(m, near, far, amt, col):
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; lk = [l for l in nt.links if l.to_socket == b.inputs["Base Color"]]
    if lk: src = lk[0].from_socket; nt.links.remove(lk[0])
    else: rgb = nt.nodes.new("ShaderNodeRGB"); rgb.outputs[0].default_value = tuple(b.inputs["Base Color"].default_value); src = rgb.outputs[0]
    n = nt.nodes; cd = n.new("ShaderNodeCameraData"); mr = n.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = near; mr.inputs["From Max"].default_value = far; mr.inputs["To Max"].default_value = amt
    nt.links.new(cd.outputs["View Z Depth"], mr.inputs["Value"]); mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; nt.links.new(mr.outputs["Result"], mx.inputs["Factor"]); nt.links.new(src, mx.inputs[6]); mx.inputs[7].default_value = hexc(col); nt.links.new(mx.outputs[2], b.inputs["Base Color"]); return m

# ---- materials ----
GA_GRASS = ga_haze(pbr("aerial_grass_rock", 0.08, "#c8dc98"), 60, 1500, 0.45, "#b8c8d4")
GA_GRASS2 = ga_haze(pbr("aerial_grass_rock", 0.08, "#b4cc84"), 60, 1500, 0.45, "#b8c8d4")
GA_DIRT = pbr("stony_dirt_path", 0.35, "#c8a884"); GA_STONE = pbr("castle_wall_slates", 0.6, "#d8ccb8"); GA_TILE = pbr("clay_roof_tiles_02", 0.6, "#c8805a")
GA_SHUT = flat("ga shutter", "#4a6a5a", 0.8); GA_PANE = flat("ga pane", "#1e2228", 0.3); GA_DOOR = flat("ga door", "#4a3426", 0.8); GA_WOOD = pbr("rough_wood", 0.7, "#9a7652")
GA_HEDGE = ga_haze(flat("ga hedge", "#3a5a30", 0.9), 40, 1500, 0.5, "#a8bccb"); GA_POPLAR = ga_haze(flat("ga poplar", "#4a6a38", 0.9), 40, 1500, 0.5, "#a8bccb"); GA_TRUNK = flat("ga trunk", "#4a3a2a", 0.9)
GA_TENT = flat("ga tent", "#7a7a52", 0.85); GA_HILL = ga_haze(flat("ga hill", "#6a8250", 0.9), 300, 4000, 0.7, "#b0c0d0")
GA_RIVER = bpy.data.materials.new("ga river"); GA_RIVER.use_nodes = True; rn = GA_RIVER.node_tree.nodes; rb = rn["Principled BSDF"]; rb.inputs["Base Color"].default_value = hexc("#3a5a6a"); rb.inputs["Roughness"].default_value = 0.08
rz = rn.new("ShaderNodeTexNoise"); rz.inputs["Scale"].default_value = 4.0; rbm = rn.new("ShaderNodeBump"); rbm.inputs["Strength"].default_value = 0.15; GA_RIVER.node_tree.links.new(rz.outputs["Fac"], rbm.inputs["Height"]); GA_RIVER.node_tree.links.new(rbm.outputs["Normal"], rb.inputs["Normal"])

# ---- the ground: the fields, falling north into the valley (y 120-250), the river at y 290-330, the far bank beyond ----
box("ga meadow", X0 - 900, X0 + 900, -200, 120, -3.0, 0.5, GA_GRASS, "floor")
ga_quads("ga valley slope", [(X0 - 900, 120, 0.5), (X0 + 900, 120, 0.5), (X0 + 900, 250, -12.0), (X0 - 900, 250, -12.0)], [(0, 1, 2, 3)], GA_GRASS2, "floor")
box("ga valley floor", X0 - 900, X0 + 900, 250, 290, -15.0, -12.0, GA_GRASS2, "floor")
box("ga river", X0 - 900, X0 + 900, 290, 330, -14.0, -12.6, GA_RIVER, "floor")
box("ga far bank", X0 - 900, X0 + 900, 330, 900, -15.0, -11.8, GA_GRASS2, "floor")
ga_quads("ga far rise", [(X0 - 900, 420, -11.8), (X0 + 900, 420, -11.8), (X0 + 900, 700, 30.0), (X0 - 900, 700, 30.0)], [(0, 1, 2, 3)], GA_HILL, "town")
for k in range(9):      # (low far hills on the horizon)
    ga_ball(f"ga hill{k}", (X0 - 1600 + k * 420 + rg.uniform(-80, 80), 1500 + rg.uniform(-200, 200), -20), (rg.uniform(260, 420), 160, rg.uniform(60, 120)), GA_HILL, "town")

# ---- hedgerows and poplars ----
def hedge(name, x0, x1, y0, y1):
    box(name, x0, x1, y0, y1, 0.5, 2.2, GA_HEDGE, "prop")
hedge("ga hedge s", X0 - 300, X0 + 300, 95, 98); hedge("ga hedge w", X0 - 302, X0 - 299, -120, 98); hedge("ga hedge e", X0 + 299, X0 + 302, -120, 98)
hedge("ga hedge far", X0 - 600, X0 + 600, 600, 604)
def poplar(name, x, y, z, h):
    cyl(name + " trunk", x, y, z, z + h * 0.3, 0.2, GA_TRUNK); OBJ[name + " trunk"] = "prop"; ga_ball(name, (x, y, z + h * 0.62), (h * 0.12, h * 0.12, h * 0.4), GA_POPLAR)
for k in range(14): poplar(f"ga poplar{k}", X0 - 160 + k * 24 + rg.uniform(-2, 2), 108 + rg.uniform(-1, 1), 0.5, rg.uniform(16, 20))
for k in range(12): poplar(f"ga far poplar{k}", X0 - 400 + k * 70 + rg.uniform(-10, 10), 560 + rg.uniform(-20, 20), 12.0, rg.uniform(14, 18))

# ---- the stone farmhouse by the lane (its front, with shutters, facing south at y = 52) ----
def farmhouse(name, cx, cy, w, d, hgt):
    box(name, cx - w / 2, cx + w / 2, cy, cy + d, 0.5, hgt, GA_STONE, "wall"); ga_gable(name + " roof", cx - w / 2 - 0.4, cx + w / 2 + 0.4, cy - 0.5, cy + d + 0.5, hgt, hgt + 3.0, GA_TILE)
    for k, dx in enumerate((-w / 2 + 1.6, -0.6, w / 2 - 2.6)):
        box(f"{name} win{k}", cx + dx, cx + dx + 1.0, cy - 0.06, cy, 1.8, 3.0, GA_PANE, "wall")
        box(f"{name} shutL{k}", cx + dx - 0.55, cx + dx - 0.02, cy - 0.1, cy - 0.04, 1.75, 3.05, GA_SHUT, "wall"); box(f"{name} shutR{k}", cx + dx + 1.02, cx + dx + 1.55, cy - 0.1, cy - 0.04, 1.75, 3.05, GA_SHUT, "wall")
    box(name + " door", cx + 1.0, cx + 2.0, cy - 0.06, cy, 0.5, 2.6, GA_DOOR, "wall")
farmhouse("ga farm", X0 - 20, 52, 10, 7, 4.6)
box("ga barn", X0 - 44, X0 - 32, 50, 60, 0.5, 5.2, GA_WOOD, "wall"); ga_gable("ga barn roof", X0 - 44.4, X0 - 31.6, 49.5, 60.5, 5.2, 8.4, GA_TILE)
# the far farmhouse and its lone tree across the valley (shot 11): the shutter and the birds are drawn by the film over this place
farmhouse("ga far farm", X0 + 30, 470, 9, 6, 4.2 - 11.8 + 11.8)
bpy.data.objects["ga far farm"].location.z = -12.3; bpy.data.objects["ga far farm roof"].location.z = -12.3
for k in range(3):
    for nm in (f"ga far farm win{k}", f"ga far farm shutL{k}", f"ga far farm shutR{k}"): bpy.data.objects[nm].location.z = -12.3
bpy.data.objects["ga far farm door"].location.z = -12.3
cyl("ga lone tree trunk", X0 + 48, 466, -11.8, -6.0, 0.4, GA_TRUNK); OBJ["ga lone tree trunk"] = "prop"; ga_ball("ga lone tree", (X0 + 48, 466, -2.5), (4.5, 4.5, 4.2), GA_HEDGE)

# ---- the farm lane (shots 7-9): along x at y = 40, a fence on its north side ----
box("ga lane", X0 - 120, X0 + 120, 36, 44, 0.49, 0.53, GA_DIRT, "floor")
for k in range(50):
    x = X0 - 60 + k * 2.4; box(f"ga fence post{k}", x - 0.07, x + 0.07, 45.2, 45.34, 0.45, 1.6, GA_WOOD, "prop")
for z in (0.9, 1.4): box(f"ga fence rail{z}", X0 - 60, X0 + 60, 45.22, 45.32, z - 0.05, z + 0.05, GA_WOOD, "prop")

# ---- the camp (shot 2): olive tents in a row south of the field ----
for k in range(6): tx = X0 - 30 + k * 8; ga_gable(f"ga tent{k}", tx - 1.6, tx + 1.6, -60, -55, 0.5, 2.8, GA_TENT); OBJ[f"ga tent{k}"] = "prop"

# ---- the rooms, far off ----
def ga_room(name, ox, oy, w, d, hgt, wall, floor):
    box(f"{name} floor", ox - w / 2, ox + w / 2, oy - d / 2, oy + d / 2, -0.12, 0.0, floor, "floor"); box(f"{name} ceiling", ox - w / 2, ox + w / 2, oy - d / 2, oy + d / 2, hgt, hgt + 0.1, wall, "wall")
    box(f"{name} left", ox - w / 2 - 0.1, ox - w / 2, oy - d / 2, oy + d / 2, 0.0, hgt, wall, "wall"); box(f"{name} right", ox + w / 2, ox + w / 2 + 0.1, oy - d / 2, oy + d / 2, 0.0, hgt, wall, "wall")
    box(f"{name} back", ox - w / 2, ox + w / 2, oy + d / 2, oy + d / 2 + 0.1, 0.0, hgt, wall, "wall")
def ga_area(name, loc, e, size, col, rot=(0, 0, 0)):
    L = bpy.data.lights.new(name, "AREA"); L.energy = e; L.size = size; L.color = hexc(col)[:3]; o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; return o
# the cafe (shot 13), at x = 8000: plastered walls, a wooden counter across the room, shelves of bottles behind it, a warm lamp
CFX, CFY = X0 + 1000.0, 0.0; PLASTER = pbr("plastered_wall_02", 1.0, "#e8d8b8")
ga_room("ga cafe", CFX, CFY, 6.0, 5.0, 3.0, PLASTER, pbr("old_wooden_floor_02", 0.8, "#b08e6a"))
box("ga cafe counter", CFX - 2.6, CFX + 2.6, CFY + 0.6, CFY + 1.2, 0.0, 1.05, pbr("dark_wooden_planks", 1.0, "#8a6444"), "wall")
box("ga cafe counter top", CFX - 2.7, CFX + 2.7, CFY + 0.55, CFY + 1.25, 1.05, 1.1, flat("ga zinc", "#9aa0a4", 0.35), "wall")
for k, z in enumerate((1.5, 2.1)): box(f"ga cafe shelf{k}", CFX - 2.4, CFX + 2.4, CFY + 2.25, CFY + 2.5, z, z + 0.04, GA_WOOD, "wall")
for k in range(16):      # (bottles on the shelves)
    cyl(f"ga cafe bottle{k}", CFX - 2.2 + (k % 8) * 0.6 + rg.uniform(-0.05, 0.05), CFY + 2.38, 1.54 + 0.6 * (k // 8), 1.84 + 0.6 * (k // 8), 0.05, flat(f"ga bottle{k % 3}", ("#2a5a3a", "#6a3a2a", "#c8b070")[k % 3], 0.3)); OBJ[f"ga cafe bottle{k}"] = "prop"
ga_area("ga cafe lamp", (CFX, CFY - 0.5, 2.8), 520, 2.0, "#ffd8a8"); ga_area("ga cafe fill", (CFX, CFY - 2.4, 1.8), 160, 3.0, "#e0e8ff", (math.radians(-70), 0, 0))
# the office (shots 21-22), at x = 8200: panelled walls, a filing cabinet against the back wall (its drawer is the film's)
OFX, OFY = X0 + 1200.0, 0.0; OPAN = pbr("dark_wooden_planks", 1.0, "#b89670")
ga_room("ga office", OFX, OFY, 5.0, 4.0, 2.8, OPAN, pbr("old_wooden_floor_02", 0.8, "#a88a6a"))
box("ga office cabinet", OFX - 0.5, OFX + 0.5, OFY + 1.3, OFY + 1.95, 0.0, 1.35, flat("ga cabinet", "#5a6a5a", 0.5), "wall")
ga_area("ga office key", (OFX - 1.2, OFY - 1.0, 2.6), 300, 1.6, "#fff0d8"); ga_area("ga office fill", (OFX + 1.5, OFY - 0.5, 2.2), 110, 2.5, "#e0e8ff")
# the table top (the maps, shots 14 and 20), at x = 8400
TBX, TBY = X0 + 1400.0, 0.0
box("ga table", TBX - 1.6, TBX + 1.6, TBY - 2.2, TBY + 2.2, 0.0, 0.76, pbr("old_wooden_floor_02", 1.2, "#b8946c"), "floor")
ga_area("ga table key", (TBX - 1.0, TBY - 1.2, 3.0), 260, 1.6, "#fff0d8"); ga_area("ga table fill", (TBX + 1.5, TBY + 1.0, 2.6), 90, 2.5, "#e0e8ff")
