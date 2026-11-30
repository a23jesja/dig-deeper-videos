# The Pig War (batch 2, Short 1; src/videos/pigWar): San Juan Island, 1859, run by set.py for --spec src/videos/pigWar only (exec'd in its
# globals: box, cyl, flat, pbr, imp, hexc, OBJ, sc, bpy, math, Vector). Our own boxes and Poly Haven CC0 textures, as the earlier sets.
# The world sits at x = 3000, far from every other set; only its own objects render in its shots (PW_OBJS, set.py).
#  - the island: a meadow (z = 0.5) falling to a gravel beach on the south (y = -40) into the sea (z = 0), firs to the north, the Olympic
#    mountains far across the strait to the south, Mount Baker's snow cone to the east;
#  - Lyman Cutlar's log cabin (door and window on its south face) with the potato patch in front; the fence (north-south) to the west of it
#    with the Hudson's Bay Company farm beyond (a farmhouse and a barn);
#  - the American camp on the shore to the east: the earth wall above the beach (an embrasure), tents behind it; the HBC wharf to the west;
#  - the British camp on a far headland to the north-west, white tents;
#  - three rooms far off: the admiral's great cabin (stern windows), the Kaiser's stone hall, a wooden table top for the map and the seal.
import random, bmesh
rp = random.Random(1859)
X0 = 3000.0

def into_base(m, make):
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; lk = [l for l in nt.links if l.to_socket == b.inputs["Base Color"]]
    if lk: src = lk[0].from_socket; nt.links.remove(lk[0])
    else: rgb = nt.nodes.new("ShaderNodeRGB"); rgb.outputs[0].default_value = tuple(b.inputs["Base Color"].default_value); src = rgb.outputs[0]
    nt.links.new(make(nt.nodes, nt.links, src), b.inputs["Base Color"]); return m
def vary(m, sc_, c1, c2):
    def mk(n, L, src):
        nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = sc_; nz.inputs["Detail"].default_value = 3.0; r = n.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color = hexc(c1); r.color_ramp.elements[1].color = hexc(c2)
        L.new(nz.outputs["Fac"], r.inputs["Fac"]); mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1.0; L.new(src, mx.inputs[6]); L.new(r.outputs["Color"], mx.inputs[7]); return mx.outputs[2]
    return into_base(m, mk)
def haze(m, near, far, amt, col):
    def mk(n, L, src):
        cd = n.new("ShaderNodeCameraData"); mr = n.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = near; mr.inputs["From Max"].default_value = far; mr.inputs["To Min"].default_value = 0.0; mr.inputs["To Max"].default_value = amt
        L.new(cd.outputs["View Z Depth"], mr.inputs["Value"]); mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; L.new(mr.outputs["Result"], mx.inputs["Factor"]); L.new(src, mx.inputs[6]); mx.inputs[7].default_value = hexc(col); return mx.outputs[2]
    return into_base(m, mk)
def quads(name, verts, faces, mat, kind="wall"):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.data.materials.append(mat); OBJ[name] = kind; return o
def gable(name, x0, x1, y0, y1, zb, zt, mat):      # (a pitched roof, its ridge along x, overhanging 0.3 m)
    ym = (y0 + y1) / 2; v = [(x0, y0, zb), (x1, y0, zb), (x1, ym, zt), (x0, ym, zt), (x0, y1, zb), (x1, y1, zb)]
    return quads(name, v, [(0, 1, 2, 3), (4, 5, 2, 3), (0, 3, 4), (1, 2, 5)], mat)
def ball(name, loc, sc3, mat, kind="prop", sub=2):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1.0, location=loc); o = bpy.context.active_object; o.name = name; o.scale = sc3; o.data.materials.append(mat); OBJ[name] = kind; return o
def cone(name, x, y, z0, z1, r, mat, kind="prop", verts=12):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=0.0, depth=z1 - z0, location=(x, y, (z0 + z1) / 2)); o = bpy.context.active_object; o.name = name; o.data.materials.append(mat); OBJ[name] = kind; return o

# ---- materials ----
GR = haze(vary(pbr("aerial_grass_rock", 0.08, "#cfe0a0"), 0.04, "#8a9a68", "#ffffff"), 60, 900, 0.4, "#b8cbd8")
GRAVEL = haze(pbr("rocky_trail", 0.4, "#c8bca4"), 60, 900, 0.4, "#b8cbd8")
EARTH = pbr("stony_dirt_path", 0.35, "#d4b48c"); EARTH_D = pbr("stony_dirt_path", 0.5, "#6a5240")
LOG = pbr("rough_wood", 0.7, "#9a7652"); PLANKW = pbr("dark_wooden_planks", 0.8, "#b8946c"); SHINGLE = flat("shingle", "#6a5644", 0.85)
PANE = flat("pw pane", "#20242a", 0.3); DOORM = flat("pw door", "#4a3426", 0.8); FRAMEW = flat("pw frame", "#d8ccb4", 0.7)
LEAFM = flat("potato leaf", "#4f8a3a", 0.8); LEAFD = flat("potato leaf dark", "#3c6e2e", 0.8)
FIR = haze(vary(flat("fir", "#2c4a2e", 0.9), 0.5, "#8a9a80", "#ffffff"), 60, 700, 0.55, "#a9bfcf"); TRUNK = flat("fir trunk", "#4a3628", 0.9)
MTN = haze(pbr("rock_face_03", 0.03, "#7c8288"), 600, 6000, 0.72, "#a8bccf"); SNOW = haze(flat("pw snow", "#f4f6f8", 0.6), 600, 6000, 0.35, "#dfe8f0")
CANVAS = flat("tent canvas", "#ece6d6", 0.85); WHITEW = flat("hbc white", "#ece6da", 0.8); RED = flat("barn red", "#8a3a2a", 0.85)
SEAM = bpy.data.materials.new("pw sea"); SEAM.use_nodes = True; sn = SEAM.node_tree.nodes; sb = sn["Principled BSDF"]; sb.inputs["Base Color"].default_value = hexc("#2a6585"); sb.inputs["Roughness"].default_value = 0.1
nz = sn.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.0; bmp = sn.new("ShaderNodeBump"); bmp.inputs["Strength"].default_value = 0.2; SEAM.node_tree.links.new(nz.outputs["Fac"], bmp.inputs["Height"]); SEAM.node_tree.links.new(bmp.outputs["Normal"], sb.inputs["Normal"])
haze(SEAM, 80, 3000, 0.55, "#b8cad8")

# ---- the sea, the island, the beach ----
bpy.ops.mesh.primitive_plane_add(size=9000, location=(X0, 0, 0)); s_ = bpy.context.active_object; s_.name = "pw sea"; s_.data.materials.append(SEAM); OBJ["pw sea"] = "floor"
box("pw meadow", X0 - 600, X0 + 600, -40, 900, -3.0, 0.5, GR, "floor")
quads("pw beach", [(X0 - 600, -40, 0.5), (X0 + 600, -40, 0.5), (X0 + 600, -62, -0.6), (X0 - 600, -62, -0.6)], [(0, 1, 2, 3)], GRAVEL, "floor")
# far coasts: the Olympic range across the strait (south), the low hills of Vancouver Island (west), Mount Baker (east)
def range_mesh(name, xa, xb, yc, depth, hmax, seed, snow_at, nx=160, ny=24, axis="x"):      # (a smooth mountain range: a heightfield of summed waves and ridges, highest along its middle, falling to the sea at both edges)
    rr = random.Random(seed); waves = [(rr.uniform(0.6, 3.5), rr.uniform(0, 6.3), rr.uniform(0.3, 1.0)) for _ in range(7)]; V = []; F = []
    for j in range(ny + 1):
        v = j / ny; fall = math.sin(math.pi * v) ** 0.8
        for i in range(nx + 1):
            u = i / nx; h = sum(a * (0.5 + 0.5 * math.sin(fq * u * 6.283 * 3 + ph)) for fq, ph, a in waves) / sum(a for _, _, a in waves)
            h = hmax * (0.25 + 0.75 * h ** 1.6) * fall - 40; x = xa + (xb - xa) * u; y = yc - depth / 2 + depth * v
            V.append((x, y, h) if axis == "x" else (yc - depth / 2 + depth * v, xa + (xb - xa) * u, h))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; F.append((a, a + 1, a + nx + 2, a + nx + 1))
    m = bpy.data.materials.new(name + " mat"); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; b = n["Principled BSDF"]; b.inputs["Roughness"].default_value = 0.9
    geo = n.new("ShaderNodeNewGeometry"); sep = n.new("ShaderNodeSeparateXYZ"); nt.links.new(geo.outputs["Position"], sep.inputs[0]); nzz = n.new("ShaderNodeTexNoise"); nzz.inputs["Scale"].default_value = 0.004; nt.links.new(geo.outputs["Position"], nzz.inputs["Vector"])
    ad = n.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; nt.links.new(nzz.outputs["Fac"], ad.inputs[0]); ad.inputs[1].default_value = 260.0; nt.links.new(sep.outputs["Z"], ad.inputs[2])
    mr = n.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = snow_at; mr.inputs["From Max"].default_value = snow_at + 60; nt.links.new(ad.outputs[0], mr.inputs["Value"])
    mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; nt.links.new(mr.outputs["Result"], mx.inputs["Factor"]); mx.inputs[6].default_value = hexc("#5c6a62"); mx.inputs[7].default_value = hexc("#f2f5f8"); nt.links.new(mx.outputs[2], b.inputs["Base Color"])
    haze(m, 800, 14000, 0.78, "#b4c6d6"); o = quads(name, V, F, m, "town"); bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth(); return o
range_mesh("pw olympics", X0 - 9000, X0 + 9000, -11000, 3000, 1500, 7, 980)
range_mesh("pw vancouver", -3000, 2600, X0 - 7000, 2400, 520, 11, 9999, axis="y")
range_mesh("pw baker", X0 + 7000, X0 + 9400, -3500, 2400, 1700, 23, 1050, nx=40)
# firs: a treeline north of the farm and the camp, woods on the island's rise
def fir(name, x, y, h):
    cyl(name + " trunk", x, y, 0.5, 0.5 + h * 0.25, 0.18 * h / 12, TRUNK); OBJ[name + " trunk"] = "prop"
    for j, (z0, r) in enumerate(((0.22, 0.34), (0.45, 0.27), (0.66, 0.19))): cone(f"{name} {j}", x, y, 0.5 + h * z0, 0.5 + h * (z0 + 0.42), r * h, FIR)
for k in range(110):
    x = X0 - 220 + rp.uniform(0, 440); y = rp.uniform(95, 420)
    if abs(x - X0) < 18 and y < 120: continue
    fir(f"pw fir{k}", x, y, rp.uniform(14, 26))
for k in range(16): fir(f"pw fir camp{k}", X0 + 80 + k * 6 + rp.uniform(-2, 2), 30 + rp.uniform(0, 18), rp.uniform(14, 22))

# ---- Cutlar's cabin (6 x 4.5 m, its south face at y = 58) and the potato patch in front of it ----
CX, CY = X0, 58.0
for j in range(9):      # (the log walls: round logs stacked, each a cylinder along the wall, their ends crossing at the corners)
    z = 0.5 + 0.15 + j * 0.28
    for nm, (a, b, yy, along_x) in {"s": (CX - 3.2, CX + 3.2, CY, True), "n": (CX - 3.2, CX + 3.2, CY + 4.5, True), "w": (CY - 0.2, CY + 4.7, CX - 3.0, False), "e": (CY - 0.2, CY + 4.7, CX + 3.0, False)}.items():
        if along_x: o = cyl(f"pw log {nm}{j}", (a + b) / 2, yy, z - (b - a) / 2, z + (b - a) / 2, 0.15, LOG, rot=(0, math.radians(90), 0))
        else: o = cyl(f"pw log {nm}{j}", yy, (a + b) / 2, z - (b - a) / 2, z + (b - a) / 2, 0.15, LOG, rot=(math.radians(90), 0, 0))
        OBJ[o.name] = "wall"
box("pw cabin core", CX - 2.95, CX + 2.95, CY + 0.05, CY + 4.45, 0.5, 3.05, LOG, "wall")
gable("pw cabin roof", CX - 3.6, CX + 3.6, CY - 0.6, CY + 5.1, 3.05, 4.7, SHINGLE)
box("pw chimney", CX + 2.2, CX + 2.9, CY + 3.4, CY + 4.1, 0.5, 5.4, pbr("castle_brick_02_white", 0.8, "#b8a890"), "wall")
box("pw door", CX - 1.6, CX - 0.6, CY - 0.18, CY - 0.1, 0.5, 2.55, DOORM, "wall"); box("pw door dark", CX - 1.52, CX - 0.68, CY - 0.2, CY - 0.17, 0.55, 2.5, flat("pw doorway", "#1a120c", 0.9), "wall")
box("pw step", CX - 1.8, CX - 0.4, CY - 0.7, CY - 0.1, 0.5, 0.62, PLANKW, "prop")
WINX0, WINX1, WINZ0, WINZ1 = CX + 0.7, CX + 1.9, 1.5, 2.4
box("pw window", WINX0, WINX1, CY - 0.18, CY - 0.12, WINZ0, WINZ1, PANE, "wall")
for nm, a in (("l", (WINX0 - 0.08, WINX0, WINZ0, WINZ1)), ("r", (WINX1, WINX1 + 0.08, WINZ0, WINZ1)), ("b", (WINX0 - 0.08, WINX1 + 0.08, WINZ0 - 0.08, WINZ0)), ("t", (WINX0 - 0.08, WINX1 + 0.08, WINZ1, WINZ1 + 0.08))):
    box("pw window frame " + nm, a[0], a[1], CY - 0.22, CY - 0.14, a[2], a[3], FRAMEW, "wall")
box("pw window mull", (WINX0 + WINX1) / 2 - 0.03, (WINX0 + WINX1) / 2 + 0.03, CY - 0.21, CY - 0.15, WINZ0, WINZ1, FRAMEW, "wall")
def plant(name, x, y, h):      # (a potato plant: a short stem and seven oval leaves fanning out and up, two greens; joined into one mesh)
    made = []
    for k in range(7):
        a = k * 2.4 + rp.uniform(-0.3, 0.3); rr = rp.uniform(0.08, 0.2); z = 0.55 + h * rp.uniform(0.35, 0.95)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=1.0, location=(x + math.cos(a) * rr, y + math.sin(a) * rr, z)); lf = bpy.context.active_object
        lf.scale = (0.12, 0.065, 0.02); lf.rotation_euler = (rp.uniform(-0.5, 0.5), rp.uniform(-0.6, -0.2), a); lf.data.materials.append(LEAFM if k % 3 else LEAFD); made.append(lf)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.015, depth=h * 0.9, location=(x, y, 0.5 + h * 0.45), vertices=6); st = bpy.context.active_object; st.data.materials.append(LEAFD); made.append(st)
    bpy.ops.object.select_all(action="DESELECT")
    for o in made: o.select_set(True)
    bpy.context.view_layer.objects.active = made[0]; bpy.ops.object.join(); made[0].name = name; OBJ[name] = "prop"
# the patch: a dark tilled bed, nine ridged rows along x, a potato plant every 0.55 m (two leafy lobes each)
PX0, PX1, PY0, PY1 = CX - 7.0, CX + 9.0, CY - 15.0, CY - 2.0
box("pw patch", PX0, PX1, PY0, PY1, 0.42, 0.52, EARTH_D, "floor")
for r in range(10):
    y = PY0 + 0.7 + r * 1.25
    bpy.ops.mesh.primitive_cylinder_add(radius=0.22, depth=PX1 - PX0 - 0.6, location=((PX0 + PX1) / 2, y, 0.5), rotation=(0, math.radians(90), 0), vertices=10); rr = bpy.context.active_object; rr.name = f"pw row{r}"; rr.scale = (1, 1, 1); rr.data.materials.append(EARTH); OBJ[rr.name] = "floor"
    x = PX0 + 0.6
    while x < PX1 - 0.6:
        if not (CX - 1.9 < x < CX + 1.9 and y > PY1 - 3.2):      # (a bare yard in front of the door and the window: nothing nearer than the pig in shot 4 stands over its feet)
            plant(f"pw plant{r}_{int(x * 10)}", x + rp.uniform(-0.08, 0.08), y + rp.uniform(-0.1, 0.1), rp.uniform(0.32, 0.5))
        x += 0.55
# a woodpile at the patch's edge (shot 6 only: it hides the pig; every other shot hides it): split logs stacked in three rows along x
for r, (n, z) in enumerate(((5, 0.62), (4, 0.9), (3, 1.18))):
    for k in range(n):
        o = cyl(f"pw woodpile {r}_{k}", CX + 0.95 + (k - (n - 1) / 2) * 0.3, 50.35, z - 0.8, z + 0.8, 0.15, LOG, rot=(0, math.radians(90), 0)); o.rotation_euler = (0, math.radians(90), math.radians(90)); o.location = (CX + 0.95 + (k - (n - 1) / 2) * 0.3, 50.35, z); OBJ[o.name] = "prop"
# ---- the fence between Cutlar's land and the company's (north-south at x = X0 - 12), a gate at y = 34 ----
FX = X0 - 12.0
for k in range(36):
    y = 6 + k * 2.4
    if 32.6 < y < 35.6: continue
    box(f"pw fence post{k}", FX - 0.07, FX + 0.07, y - 0.07, y + 0.07, 0.4, 1.75, LOG, "prop")
for z in (0.95, 1.5):
    for nm, (a, b) in (("s", (6, 33.0)), ("n", (35.2, 90))): box(f"pw fence rail {nm}{z}", FX - 0.04, FX + 0.04, a, b, z - 0.05, z + 0.05, LOG, "prop")
for z in (0.95, 1.45): box(f"pw gate rail{z}", FX - 0.04, FX + 0.04, 33.0, 35.2, z - 0.05, z + 0.05, PLANKW, "prop")
box("pw gate brace", FX - 0.04, FX + 0.04, 33.0, 35.2, 0.95, 1.45, flat("pw gate gap", "#000000", 1.0), "prop"); bpy.data.objects["pw gate brace"].hide_render = True
# ---- the Hudson's Bay Company farm (Belle Vue) beyond the fence: a white farmhouse and a red barn, a sheep pen ----
HX = X0 - 42.0
box("pw hbc house", HX - 5, HX + 5, 52, 59, 0.5, 4.2, WHITEW, "wall"); gable("pw hbc house roof", HX - 5.4, HX + 5.4, 51.5, 59.5, 4.2, 6.6, SHINGLE)
for k, xx in enumerate((-3.2, -0.6, 2.0)): box(f"pw hbc win{k}", HX + xx, HX + xx + 1.0, 51.9, 52.0, 1.6, 2.8, PANE, "wall")
box("pw hbc door", HX + 3.6, HX + 4.6, 51.9, 52.0, 0.5, 2.6, DOORM, "wall")
box("pw barn", HX - 26, HX - 14, 36, 46, 0.5, 5.0, RED, "wall"); gable("pw barn roof", HX - 26.4, HX - 13.6, 35.5, 46.5, 5.0, 8.4, SHINGLE)
box("pw barn door", HX - 22, HX - 18, 35.9, 36.0, 0.5, 3.6, flat("pw barn door", "#5a2a1e", 0.85), "wall")
for k in range(10): box(f"pw pen post{k}", HX - 30 + k * 3, HX - 29.9 + k * 3, 20, 20.1, 0.5, 1.4, LOG, "prop")
box("pw pen rail", HX - 30, HX - 3, 19.98, 20.12, 1.15, 1.25, LOG, "prop")
# ---- the American camp on the shore (x 3090-3160): the earth wall above the beach facing the bay, an embrasure, tents behind ----
EX0, EX1, EY = X0 + 95.0, X0 + 160.0, -30.0
def wall_seg(name, a, b):      # (a rampart: a trapezoid of earth, 1.4 m over the meadow, its front sloping down to the south)
    v = [(a, EY - 2.2, 0.5), (b, EY - 2.2, 0.5), (b, EY - 0.6, 1.9), (a, EY - 0.6, 1.9), (a, EY + 0.6, 1.9), (b, EY + 0.6, 1.9), (b, EY + 1.6, 0.5), (a, EY + 1.6, 0.5)]
    o = quads(name, v, [(0, 1, 2, 3), (3, 2, 5, 4), (4, 5, 6, 7), (0, 3, 4, 7), (1, 6, 5, 2)], EARTH, "wall")
    quads(name + " turf", [(a, EY - 0.75, 1.93), (b, EY - 0.75, 1.93), (b, EY + 0.75, 1.93), (a, EY + 0.75, 1.93)], [(0, 1, 2, 3)], GR, "wall"); return o      # (a turf cap: it reads as a rampart of earth, not a slab)
EMB = X0 + 128.0
wall_seg("pw wall w", EX0, EMB - 0.9); wall_seg("pw wall e", EMB + 0.9, EX1)
quads("pw wall emb floor", [(EMB - 0.9, EY - 2.2, 0.5), (EMB + 0.9, EY - 2.2, 0.5), (EMB + 0.9, EY + 1.6, 0.5), (EMB - 0.9, EY + 1.6, 0.5)], [(0, 1, 2, 3)], EARTH, "floor")
for k in range(5):      # (tents behind the wall in two rows: A-tents of canvas)
    for j, yy in enumerate((-14.0, -6.0)):
        tx = EX0 + 6 + k * 11 + j * 4; gable(f"pw tent{k}_{j}", tx - 1.4, tx + 1.4, yy - 1.6, yy + 1.6, 0.5, 2.6, CANVAS); OBJ[f"pw tent{k}_{j}"] = "prop"
box("pw camp path", EX0, EX1, -24.0, -20.0, 0.49, 0.51, EARTH, "floor")
# ---- the company's wharf on Griffin Bay (x = 2940), out over the water ----
WX = X0 - 60.0
box("pw wharf deck", WX - 2.5, WX + 2.5, -90, -40, 1.0, 1.2, PLANKW, "floor")
for k in range(14):
    for dx in (-2.3, 2.3): cyl(f"pw pile{k}{dx}", WX + dx, -42 - k * 3.6, -3.0, 1.3, 0.16, LOG); OBJ[f"pw pile{k}{dx}"] = "prop"
box("pw wharf shed", WX - 4, WX + 4, -38, -30, 0.5, 3.4, WHITEW, "wall"); gable("pw wharf shed roof", WX - 4.3, WX + 4.3, -38.4, -29.6, 3.4, 5.2, SHINGLE)
# ---- the British camp on a far headland across the water to the north-west (English Camp, Garrison Bay) ----
BX, BY = X0 - 120.0, 520.0      # (English Camp, on the island's north part beyond the woods, by its own cove)
cutter = box("pw cove cut", BX - 90, BX + 90, BY - 80, BY - 40, -0.6, 3.0, GRAVEL, "prop"); mo = bpy.data.objects["pw meadow"]; md = mo.modifiers.new("cove", "BOOLEAN"); md.operation = "DIFFERENCE"; md.object = cutter
bpy.context.view_layer.objects.active = mo; bpy.ops.object.modifier_apply(modifier="cove"); bpy.data.objects.remove(cutter, do_unlink=True); OBJ.pop("pw cove cut", None)      # (the cove: a bite out of the meadow; the sea shows in it)
box("pw cove bed", BX - 90, BX + 90, BY - 80, BY - 40, -3.0, -0.6, GRAVEL, "floor")
for k in range(6):
    for j in range(2): tx = BX - 30 + k * 10 + j * 4; gable(f"pw brit tent{k}_{j}", tx - 1.4, tx + 1.4, BY - 30 + j * 8 - 1.6, BY - 30 + j * 8 + 1.6, 0.6, 2.7, CANVAS); OBJ[f"pw brit tent{k}_{j}"] = "prop"
box("pw brit blockhouse", BX + 40, BX + 48, BY - 30, BY - 22, 0.6, 5.0, WHITEW, "wall"); gable("pw brit blockhouse roof", BX + 39.6, BX + 48.4, BY - 30.4, BY - 21.6, 5.0, 7.0, SHINGLE)
for k in range(30): fir(f"pw brit fir{k}", BX - 130 + rp.uniform(0, 260), BY + rp.uniform(30, 150), rp.uniform(16, 26))
# a long low wooded spit between the two (the island's west shore) so the water reads as a bay
box("pw spit", X0 - 900, X0 - 600, -40, 900, -3.0, 0.5, GR, "floor")
for k in range(50): fir(f"pw spit fir{k}", X0 - 880 + rp.uniform(0, 260), rp.uniform(-20, 880), rp.uniform(16, 26))

# ---- the rooms, far off on the sea's plane ----
def room(name, ox, oy, w, d, hgt, wall, floor):
    box(f"{name} floor", ox - w / 2, ox + w / 2, oy - d / 2, oy + d / 2, -0.12, 0.0, floor, "floor"); box(f"{name} ceiling", ox - w / 2, ox + w / 2, oy - d / 2, oy + d / 2, hgt, hgt + 0.1, wall, "wall")
    box(f"{name} left", ox - w / 2 - 0.1, ox - w / 2, oy - d / 2, oy + d / 2, 0.0, hgt, wall, "wall"); box(f"{name} right", ox + w / 2, ox + w / 2 + 0.1, oy - d / 2, oy + d / 2, 0.0, hgt, wall, "wall")
    box(f"{name} front", ox - w / 2, ox + w / 2, oy - d / 2 - 0.1, oy - d / 2, 0.0, hgt, wall, "wall")
def area(name, loc, e, size, col, rot=(0, 0, 0)):
    L = bpy.data.lights.new(name, "AREA"); L.energy = e; L.size = size; L.color = hexc(col)[:3]; o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; return o
# the admiral's great cabin (HMS Tribune's stern), at x = 4000: panelled wood, a row of stern windows in the back wall over the sea
AX, AY = X0 + 1000.0, 0.0; PAN = pbr("dark_wooden_planks", 1.0, "#c8a47a")
room("pw adm", AX, AY, 5.0, 4.0, 2.4, PAN, pbr("old_wooden_floor_02", 0.8, "#b89a7a"))
for k in range(5):      # (the stern windows: five tall panes between frames, the sea and sky through them)
    x0 = AX - 2.0 + k * 0.84
    box(f"pw adm frame{k}", x0 - 0.06, x0 + 0.06, AY + 2.0, AY + 2.1, 0.0, 2.4, PAN, "wall")
box("pw adm frame end", AX + 2.14, AX + 2.5, AY + 2.0, AY + 2.1, 0.0, 2.4, PAN, "wall"); box("pw adm frame start", AX - 2.5, AX - 2.06, AY + 2.0, AY + 2.1, 0.0, 2.4, PAN, "wall")
box("pw adm sill", AX - 2.5, AX + 2.5, AY + 2.0, AY + 2.1, 0.0, 1.0, PAN, "wall"); box("pw adm head", AX - 2.5, AX + 2.5, AY + 2.0, AY + 2.1, 2.05, 2.4, PAN, "wall")
for k in range(4): box(f"pw adm beam{k}", AX - 2.5, AX + 2.5, AY - 1.6 + k * 1.1, AY - 1.48 + k * 1.1, 2.22, 2.4, flat("pw beam", "#5a3e28", 0.8), "wall")
imp("vintage_oil_lamp", (AX - 1.9, AY + 1.85, 1.02), 0, 1.0); imp("wooden_bookshelf_worn", (AX + 2.0, AY - 0.2, 0), 90, 0.9)
area("pw adm sky", (AX, AY + 3.0, 1.6), 1300, 3.0, "#eef4ff", (math.radians(90), 0, math.radians(180))); area("pw adm fill", (AX, AY - 1.6, 2.2), 380, 3.0, "#ffe8cc")
# the Kaiser's stone hall (Berlin, 1872), at x = 4200: stone walls, a tall window, a dark panelled dado
KX, KY = X0 + 1200.0, 0.0; KST = pbr("castle_wall_slates", 0.5, "#d8d0c4")
room("pw hall", KX, KY, 6.0, 5.0, 4.2, KST, pbr("rock_tile_floor", 0.6, "#c8c0b0"))
box("pw hall back l", KX - 3.0, KX - 0.7, KY + 2.5, KY + 2.6, 0.0, 4.2, KST, "wall"); box("pw hall back r", KX + 0.7, KX + 3.0, KY + 2.5, KY + 2.6, 0.0, 4.2, KST, "wall")
box("pw hall back lo", KX - 0.7, KX + 0.7, KY + 2.5, KY + 2.6, 0.0, 1.0, KST, "wall"); box("pw hall back hi", KX - 0.7, KX + 0.7, KY + 2.5, KY + 2.6, 3.4, 4.2, KST, "wall")
box("pw hall dado", KX - 3.0, KX + 3.0, KY + 2.4, KY + 2.5, 0.0, 1.0, pbr("dark_wooden_planks", 1.0, "#7a5a40"), "wall")
box("pw hall banner", KX - 2.4, KX - 1.4, KY + 2.38, KY + 2.4, 1.6, 3.6, flat("pw banner", "#1c2a4a", 0.8), "wall"); box("pw hall banner2", KX + 1.4, KX + 2.4, KY + 2.38, KY + 2.4, 1.6, 3.6, flat("pw banner", "#1c2a4a", 0.8), "wall")
area("pw hall window", (KX, KY + 3.4, 2.2), 900, 1.6, "#f4f0ff", (math.radians(90), 0, math.radians(180))); area("pw hall fill", (KX, KY - 2.0, 3.0), 220, 4.0, "#ffe8d0")
# the table top (the map in shots 2 and 25, the seal in 24), at x = 4400: a broad board of old planks under a soft lamp
TX, TY = X0 + 1400.0, 0.0
box("pw table", TX - 1.6, TX + 1.6, TY - 2.2, TY + 2.2, 0.0, 0.76, pbr("old_wooden_floor_02", 1.2, "#c09a72"), "floor")
area("pw table key", (TX - 1.0, TY - 1.2, 3.0), 260, 1.6, "#fff0d8"); area("pw table fill", (TX + 1.5, TY + 1.0, 2.6), 90, 2.5, "#e0e8ff")
