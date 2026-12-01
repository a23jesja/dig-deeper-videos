# The Night Witches (batch 2, Short 5; src/videos/nightWitches), run by set.py for --spec src/videos/nightWitches only (exec'd in its globals:
# box, cyl, flat, pbr, imp, hexc, OBJ, sc, bpy, math, Vector, MOON, LOOK). Three places of its own, all our own boxes, Poly Haven CC0 textures
# and models (licence rows in granskning/3d/licenser.md) and our own biplane (po2.py):
#  - the grass airfield at x = 15000 (shots 3-9, 18): a grass strip, three wooden huts with lit windows, a row of five biplanes, the hero
#    biplane by itself (the crew's), a windsock pole, crates of small bombs, a dark treeline round the field;
#  - the German trench at x = 17000 (shots 2, 13-16): a sandbag parapet facing north, a small fire of logs south of it (its own warm light at
#    night), the fuel dump of drums north of the parapet, firs beyond;
#  - the hut inside at x = 15200, y = -200 (shots 19, 20): three plank walls and a ceiling, open toward the camera; a window in the back wall;
#    a shelf at waist height along it; an oil lamp on a small table.
# The moon: a disc 30 km off in the sky glow's own direction (MOON), so every place sees it where the glow is.
import random
rn = random.Random(588)
exec(open(os.path.join(HERE, "po2.py"), encoding="utf8").read(), globals())

def nw_quads(name, verts, faces, mat, kind="wall"):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.data.materials.append(mat); OBJ[name] = kind; return o
def nw_gable(name, x0, x1, y0, y1, zb, zt, mat):      # (a pitched roof, its ridge along x)
    ym = (y0 + y1) / 2; v = [(x0, y0, zb), (x1, y0, zb), (x1, ym, zt), (x0, ym, zt), (x0, y1, zb), (x1, y1, zb)]
    return nw_quads(name, v, [(0, 1, 2, 3), (4, 5, 2, 3), (0, 3, 4), (1, 2, 5)], mat)
def nw_tree(name, x, y, h, mat_t, mat_l):      # (a dark fir: a trunk and three stacked cones)
    cyl(name + " trunk", x, y, 0.5, 0.5 + h * 0.25, h * 0.03, mat_t); OBJ[name + " trunk"] = "wall"
    for j, (z, r) in enumerate(((0.2, 0.32), (0.45, 0.25), (0.68, 0.16))):
        bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=h * r, depth=h * 0.42, location=(x, y, 0.5 + h * z + h * 0.21)); o = bpy.context.active_object; o.name = f"{name} cone{j}"; o.data.materials.append(mat_l); OBJ[o.name] = "wall"
def nw_plane(name, loc, rotz):
    made, keys = make_po2(name, loc, rotz)
    for o in made: OBJ[o.name] = "prop"
    return made

NIGHT = LOOK == "night"
NW_GRASS = pbr("sparse_grass", 0.35, "#a8c47a"); NW_DIRT = pbr("stony_dirt_path", 0.35, "#8a7a64"); NW_HUT = pbr("rough_wood", 0.6, "#7a6248"); NW_FLOOR = pbr("old_wooden_floor_02", 0.5)
NW_PLANK = pbr("dark_wooden_planks", 0.5, "#a08870"); NW_ROOF = flat("nw tarpaper", "#2e2c2a", 0.9); NW_POST = flat("nw post", "#4e3c2a", 0.9); NW_DARK = flat("nw door", "#241c14", 0.85)
NW_PANE = flat("nw pane", "#ffb868", 0.4, emit="#ffa850", estr=6.0) if NIGHT else flat("nw pane", "#1a2028", 0.3)      # (the huts' windows: lit at night)
NW_SKYPANE = flat("nw sky pane", "#0e1830" if NIGHT else "#c8b8a8", 0.3, emit="#1a2a50" if NIGHT else "#e8d0b8", estr=1.0 if NIGHT else 2.0)      # (the hut's own window: the sky outside)
NW_BAG = flat("nw sandbag", "#8a7c5c", 0.95); NW_TRUNK = flat("nw trunk", "#2a2018", 0.9); NW_LEAF = flat("nw fir", "#18261a", 0.9); NW_DRUM = flat("nw drum", "#3c4630", 0.55, 0.3)
NW_LOG = flat("nw log", "#4a3424", 0.9); NW_EMBER = flat("nw ember", "#ff7a2a", 0.5, emit="#ff6a1a", estr=12.0); NW_SOCK = flat("nw sock pole", "#d8d4cc", 0.6)

# ---- the moon: a disc 30 km off in MOON's direction from the airfield ----
_md = MOON.normalized(); bpy.ops.mesh.primitive_uv_sphere_add(radius=520, location=(15000 + _md.x * 30000, _md.y * 30000, _md.z * 30000))
_mo = bpy.context.active_object; _mo.name = "nw moon"; _mo.data.materials.append(flat("nw moonlight", "#f4eed8", emit="#f4eed8", estr=3.0)); _mo.visible_shadow = False; OBJ["nw moon"] = "sky"
_mo.hide_render = not NIGHT

# ---- the airfield at x = 15000 ----
AX = 15000.0
box("nw field", AX - 600, AX + 600, -600, 600, -3.0, 0.5, NW_GRASS, "floor")
box("nw land", AX - 20000, AX + 22000, -20000, 20000, -3.0, 0.48, flat("nw land", "#202a1c", 0.95), "floor")      # (the land far round both places, just under them: no edge at the horizon from the air)
for k in range(3):      # (three huts north of the field, doors and lit windows on the south side)
    hx = AX - 40 + k * 22
    box(f"nw hut{k}", hx - 6, hx + 6, 40, 47, 0.5, 3.2, NW_HUT, "wall"); nw_gable(f"nw hut{k} roof", hx - 6.3, hx + 6.3, 39.7, 47.3, 3.2, 4.8, NW_ROOF)
    box(f"nw hut{k} door", hx - 0.6, hx + 0.6, 39.95, 40.0, 0.5, 2.6, NW_DARK, "wall")
    for wx in (-3.5, 3.5): box(f"nw hut{k} win{wx:+.0f}", hx + wx - 0.7, hx + wx + 0.7, 39.95, 40.0, 1.6, 2.4, NW_PANE, "wall")
ROW = [(AX - 50 + k * 14, 22.0) for k in range(5)]      # (the row of five biplanes, noses south toward the strip)
for k, (x, y) in enumerate(ROW): nw_plane(f"nw row{k}", (x, y, 0.5), -math.pi / 2)
HERO = (AX + 40.0, 0.0, 0.5); HERO_ROT = math.pi      # (the crew's biplane, nose west; its left side (pilot's left) faces south, toward the cameras)
nw_plane("nw hero", HERO, HERO_ROT)
cyl("nw sock pole", AX - 43, 26, 0.5, 6.5, 0.06, NW_SOCK)      # (behind the parked row, in the gap between two wings: seen down the row in shot 4); OBJ["nw sock pole"] = "wall"      # (the windsock itself is drawn by the film, so it can swing)
SOCK_TOP = (AX - 43, 26, 6.5)
LANTERN = (HERO[0] - 1.4, -3.3)      # (a work lantern on a crate by the crew's biplane: it lights the bomb loading at night, shot 18)
imp("wooden_crate_01", (LANTERN[0], LANTERN[1], 0.5), 10, 1.0); imp("wooden_lantern_01", (LANTERN[0], LANTERN[1], 0.5 + 0.62), 0, 0.9)
if NIGHT:
    _wl = bpy.data.lights.new("nw work lantern", "POINT"); _wl.energy = 140; _wl.color = (1.0, 0.62, 0.3); _wl.shadow_soft_size = 0.08
    _wo = bpy.data.objects.new("nw work lantern", _wl); sc.collection.objects.link(_wo); _wo.location = (LANTERN[0], LANTERN[1], 0.5 + 0.95)
for k in range(4):      # (crates of small bombs by the hero plane)
    imp("wooden_crate_01", (HERO[0] + 2.6 + (k % 2) * 0.75, -3.6 - (k // 2) * 0.75, 0.5), rn.uniform(-8, 8), 1.0)      # (behind the lower wing: never in front of the women in shot 3)
for k in range(60):      # (the treeline round the field: north behind the huts, west and east at the field's ends)
    if k < 34: x, y = AX - 170 + k * 10 + rn.uniform(-3, 3), 75 + rn.uniform(0, 30)
    elif k < 47: x, y = AX - 190 - rn.uniform(0, 20), -120 + (k - 34) * 15
    else: x, y = AX + 190 + rn.uniform(0, 20), -120 + (k - 47) * 15
    nw_tree(f"nw tree{k}", x, y, rn.uniform(12, 19), NW_TRUNK, NW_LEAF)

# ---- the German trench at x = 17000 ----
TX = 17000.0
box("nw trench ground", TX - 400, TX + 400, -400, 400, -3.0, 0.5, NW_DIRT, "floor")
for row, (z, dy) in enumerate(((0.5, 0.0), (0.82, 0.08), (1.14, 0.16))):      # (the parapet: three courses of sandbags along y = 0, facing north)
    for k in range(34):
        x = TX - 12 + k * 0.72 + (0.36 if row % 2 else 0) + rn.uniform(-0.04, 0.04)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=6, radius=1.0, location=(x, dy + rn.uniform(-0.03, 0.03), z + 0.16)); o = bpy.context.active_object; o.name = f"nw bag{row}_{k}"
        o.scale = (0.38, 0.27, 0.17); o.rotation_euler = (0, 0, rn.uniform(-0.08, 0.08)); o.data.materials.append(NW_BAG); OBJ[o.name] = "wall"
FIRE = (TX + 1.6, -2.6, 0.5)      # (the small fire south of the parapet, between the two soldiers' places)
for k in range(4):
    a = k * math.pi / 4; c = Vector((FIRE[0], FIRE[1], 0.58)); d = Vector((math.cos(a), math.sin(a), 0)) * 0.32
    bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=0.64, location=c); o = bpy.context.active_object; o.name = f"nw log{k}"; o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); o.data.materials.append(NW_LOG); OBJ[o.name] = "prop"
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.14, location=(FIRE[0], FIRE[1], 0.58)); _e = bpy.context.active_object; _e.name = "nw embers"; _e.scale = (1, 1, 0.45); _e.data.materials.append(NW_EMBER); OBJ["nw embers"] = "prop"
if NIGHT:
    _fl = bpy.data.lights.new("nw fire", "POINT"); _fl.energy = 80; _fl.color = (1.0, 0.55, 0.22); _fl.shadow_soft_size = 0.2
    _fo = bpy.data.objects.new("nw fire", _fl); sc.collection.objects.link(_fo); _fo.location = (FIRE[0], FIRE[1], 0.9)
DUMP = (TX + 6.0, 16.0)      # (the fuel dump north of the parapet: drums in a cluster, a few on their sides)
for k in range(14):
    x = DUMP[0] + (k % 5) * 0.75 + rn.uniform(-0.1, 0.1); y = DUMP[1] + (k // 5) * 0.8 + rn.uniform(-0.1, 0.1)
    cyl(f"nw drum{k}", x, y, 0.5, 1.38, 0.29, NW_DRUM); OBJ[f"nw drum{k}"] = "prop"
for k in range(3):
    o = cyl(f"nw drum lying{k}", DUMP[0] - 1.6, DUMP[1] + k * 0.75, 0.79, 1.67, 0.29, NW_DRUM, rot=(0, math.pi / 2, 0)); o.location = (DUMP[0] - 1.6, DUMP[1] + k * 0.75, 0.79); OBJ[f"nw drum lying{k}"] = "prop"
for k in range(40):      # (firs beyond the dump and along the line)
    nw_tree(f"nw tfir{k}", TX - 120 + k * 6 + rn.uniform(-2, 2), 45 + rn.uniform(0, 40), rn.uniform(11, 18), NW_TRUNK, NW_LEAF)

# ---- the hut inside at x = 15200, y = -200 (open toward -y, where the camera stands) ----
IX, IY = AX + 200.0, -200.0
box("nw room floor", IX - 4, IX + 4, IY - 3, IY + 3, 0.3, 0.5, NW_FLOOR, "floor")
box("nw room back", IX - 4, IX + 4, IY + 3, IY + 3.15, 0.5, 3.2, NW_PLANK, "wall")
box("nw room left", IX - 4.15, IX - 4, IY - 3, IY + 3.15, 0.5, 3.2, NW_PLANK, "wall"); box("nw room right", IX + 4, IX + 4.15, IY - 3, IY + 3.15, 0.5, 3.2, NW_PLANK, "wall")
box("nw room ceiling", IX - 4.15, IX + 4.15, IY - 3, IY + 3.15, 3.2, 3.35, NW_PLANK, "wall")
for b in (("nw room beam0", -2.0), ("nw room beam1", 0.0), ("nw room beam2", 2.0)): box(b[0], IX + b[1] - 0.09, IX + b[1] + 0.09, IY - 3, IY + 3, 3.0, 3.2, NW_POST, "wall")
WIN = (IX + 1.9, IY + 2.98)      # (the window in the back wall, right of centre: a pane of sky in a frame; the film draws the planes passing it)
box("nw room window", WIN[0] - 0.75, WIN[0] + 0.75, WIN[1], WIN[1] + 0.02, 1.4, 2.5, NW_SKYPANE, "wall")
for (x0, x1, z0, z1) in ((-0.82, -0.75, 1.33, 2.57), (0.75, 0.82, 1.33, 2.57), (-0.82, 0.82, 1.33, 1.4), (-0.82, 0.82, 2.5, 2.57), (-0.03, 0.03, 1.4, 2.5)):
    box(f"nw room wframe{x0:+.2f}{z0:.2f}", WIN[0] + x0, WIN[0] + x1, WIN[1] - 0.05, WIN[1], z0, z1, NW_POST, "wall")
SHELF = (IX - 1.4, IY + 2.7, 0.5 + 0.92)      # (the shelf at waist height along the back wall, left of the window; the helmets are drawn by the film)
box("nw room shelf", SHELF[0] - 2.0, SHELF[0] + 2.0, SHELF[1] - 0.25, SHELF[1] + 0.25, SHELF[2] - 0.05, SHELF[2], NW_HUT, "prop")
for dx in (-1.9, 1.9): box(f"nw room shelf leg{dx:+.1f}", SHELF[0] + dx - 0.04, SHELF[0] + dx + 0.04, SHELF[1] - 0.04, SHELF[1] + 0.04, 0.5, SHELF[2] - 0.05, NW_POST, "prop")
box("nw room table", IX + 3.0, IX + 3.7, IY - 0.5, IY + 0.3, 1.2, 1.26, NW_HUT, "prop")
for dx in (0.05, 0.65):
    for dy in (0.05, 0.75): box(f"nw room tleg{dx}{dy}", IX + 3.0 + dx - 0.03, IX + 3.0 + dx + 0.03, IY - 0.5 + dy - 0.03, IY - 0.5 + dy + 0.03, 0.5, 1.2, NW_POST, "prop")
imp("vintage_oil_lamp", (IX + 3.35, IY - 0.1, 1.26), 20, 1.0)
_ll = bpy.data.lights.new("nw lamp", "POINT"); _ll.energy = 120 if NIGHT else 90; _ll.color = (1.0, 0.62, 0.32); _ll.shadow_soft_size = 0.08
_lo = bpy.data.objects.new("nw lamp", _ll); sc.collection.objects.link(_lo); _lo.location = (IX + 3.35, IY - 0.1, 1.55)
_rl = bpy.data.lights.new("nw room fill", "AREA"); _rl.energy = 300 if NIGHT else 1400; _rl.color = (0.75, 0.8, 1.0) if NIGHT else (1.0, 0.85, 0.7); _rl.size = 1.4      # (the window's light falling into the room)
_ro = bpy.data.objects.new("nw room fill", _rl); sc.collection.objects.link(_ro); _ro.location = (WIN[0], WIN[1] - 0.2, 1.95); _ro.rotation_euler = (math.radians(-90), 0, 0)      # (pointing -y: from the window into the room)
_cl = bpy.data.lights.new("nw room ceiling light", "AREA"); _cl.energy = 120 if NIGHT else 500; _cl.color = (0.8, 0.82, 0.95) if NIGHT else (1.0, 0.9, 0.8); _cl.size = 3.0      # (a soft fill from above: the room is read, not black)
_co = bpy.data.objects.new("nw room ceiling light", _cl); sc.collection.objects.link(_co); _co.location = (IX, IY - 0.5, 3.0)
NW_PLACES = {"airfield": (AX, 0.0), "trench": (TX, 0.0), "hut": (IX, IY), "hero": HERO, "fire": FIRE, "dump": DUMP, "shelf": SHELF, "window": WIN}
