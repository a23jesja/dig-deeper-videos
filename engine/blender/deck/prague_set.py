# The Defenestration of Prague 1618 in the Emu look: the film's sets, run by set.py for --spec src/videos/prague1618 only (exec'd in its
# globals: box, cyl, flat, pbr, hexc, OBJ, sc, bpy, math, LOOK). Our own places from primitives and CC0 textures, far from the other films'
# sets (x = PR0). So far, for the sheet of the fall (the reviewer's picture condition):
#  - the castle's wall at (PR0, 0): a sheer face of pale stone 34 m tall seen from the ditch at its foot, a row of windows on its third floor
#    (the middle one open and dark; its shutters are the film's, they swing), string courses, a red-tiled eave; the ground of the ditch is
#    never in the wall's views (nothing is shown in the air over ground, and no landing).
import random
rp = random.Random(1618)
PR0 = 160000.0
PG_PLACES = {}
STONE = flat("pg plaster", "#e8dfc8", 0.95); STONE2 = flat("pg light stone", "#d2c8ae", 0.95);      # (light plaster and light stone: Prague Castle's walls are plastered and pale)
PROOF = pbr("clay_roof_tiles_02", 0.3, "#c8553a"); PTRIM = flat("pg trim", "#e4dcc6", 0.85); PDARK = flat("pg dark", "#141118", 0.95); PSHUT = flat("pg shutter", "#5a3a26", 0.7); PTILE = flat("pg tile", "#a8442e", 0.8)
box("pg wall", PR0 - 35, PR0 + 35, 0.0, 3.0, 0.0, 34.0, STONE, "wall")
box("pg wall foot", PR0 - 35, PR0 + 35, -0.7, 0.0, 0.0, 5.0, STONE2, "wall")
box("pg ground", PR0 - 90, PR0 + 90, -70, 0.0, -0.4, 0.0, flat("pg earth", "#6a6048", 0.95), "floor")
for z in (17.6, 26.4): box(f"pg course {z}", PR0 - 35, PR0 + 35, -0.2, 0.0, z, z + 0.32, PTRIM, "prop")
box("pg eave", PR0 - 36, PR0 + 36, -1.1, 3.2, 34.0, 34.5, PTRIM, "prop")
bpy.ops.mesh.primitive_cube_add(size=1, location=(PR0, 2.4, 37.2)); o = bpy.context.active_object; o.name = "pg roof"; o.scale = (72, 9.0, 0.4); o.rotation_euler = (math.radians(-52), 0, 0); o.data.materials.append(PROOF); OBJ[o.name] = "prop"      # (a steep tiled roof over the eave)
for (tx, r) in ((PR0 + 13.5, 4.2), (PR0 - 19.0, 3.4)):      # (two round towers standing out from the wall, each with a pointed tiled roof: a castle, not a house)
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=42, vertices=28, location=(tx, 0.6, 21)); o = bpy.context.active_object; o.name = f"pg tower {tx:.0f}"; o.data.materials.append(STONE2); OBJ[o.name] = "wall"
    bpy.ops.mesh.primitive_cone_add(radius1=r + 0.7, radius2=0.1, depth=9, vertices=28, location=(tx, 0.6, 46.5)); o = bpy.context.active_object; o.name = f"pg tower roof {tx:.0f}"; o.data.materials.append(PROOF); OBJ[o.name] = "prop"
    for z in (14.0, 24.0, 32.0): box(f"pg tower slit {tx:.0f} {z}", tx - 0.22, tx + 0.22, 0.6 - r - 0.04, 0.6 - r + 0.2, z, z + 1.6, PDARK, "prop")
for bx in (PR0 - 7.8, PR0 + 5.6):      # (stone buttresses beside the open window's bay)
    box(f"pg buttress {bx:.1f}", bx - 0.55, bx + 0.55, -0.9, 0.0, 0.0, 27.0, STONE2, "wall"); box(f"pg buttress cap {bx:.1f}", bx - 0.7, bx + 0.7, -1.05, 0.0, 27.0, 27.5, PTRIM, "prop")
WZ0, WZ1, WW = 20.0, 22.6, 0.75      # (the third floor's windows: 1.5 m wide, 2.6 m tall, their sills 20 m up: "the approximately 70 foot fall")
for k in range(-5, 6):
    cx = PR0 + k * 5.2
    box(f"pg win dark {k}", cx - WW, cx + WW, -0.02, 0.5, WZ0, WZ1, PDARK, "prop")
    for (a0, a1, b0, b1) in ((cx - WW - 0.22, cx - WW, WZ0 - 0.2, WZ1 + 0.26), (cx + WW, cx + WW + 0.22, WZ0 - 0.2, WZ1 + 0.26), (cx - WW - 0.22, cx + WW + 0.22, WZ1, WZ1 + 0.26)): box(f"pg win frame {k} {a0:.2f} {b0}", a0, a1, -0.14, 0.0, b0, b1, PTRIM, "prop")
    box(f"pg sill {k}", cx - WW - 0.3, cx + WW + 0.3, -0.36, 0.0, WZ0 - 0.24, WZ0, PTRIM, "prop")
    if k == 0:
        box("pg open mullion", cx - 0.06, cx + 0.06, -0.1, 0.0, WZ1 - 0.8, WZ1, PTRIM, "prop"); box("pg open transom", cx - WW, cx + WW, -0.1, 0.0, WZ1 - 0.86, WZ1 - 0.74, PTRIM, "prop")      # (a stone cross in its top light only: the lower opening is clear)
    if k != 0:      # (the others closed: two leaves over the opening)
        for sx in (-1, 0): box(f"pg leaf {k} {sx}", cx + sx * WW + 0.02, cx + (sx + 1) * WW - 0.02, -0.07, -0.02, WZ0, WZ1, PSHUT, "prop")
    for (z0, z1) in ((11.2, 13.4), (28.4, 30.4)):      # (the floors below and above: smaller windows, closed; none below the open window, where the men fall past)
        if k == 0 and z0 < 15: continue
        box(f"pg small {k} {z0}", cx - 0.55, cx + 0.55, -0.06, 0.0, z0, z1, PSHUT, "prop"); box(f"pg small sill {k} {z0}", cx - 0.8, cx + 0.8, -0.26, 0.0, z0 - 0.18, z0, PTRIM, "prop")
for k in range(40):      # (worn patches of darker stone on the face)
    x = PR0 + rp.uniform(-30, 30); z = rp.uniform(6, 33); w = rp.uniform(0.6, 2.2); h = rp.uniform(0.4, 1.4)
    if abs(x - PR0) < 2.2 and 18.5 < z < 24: continue
    box(f"pg patch {k}", x, x + w, -0.012, 0.0, z, z + h, flat(f"pg patch mat {k}", rp.choice(["#e0d6be", "#dbd1b8", "#ece4ce"]), 0.95), "prop")
PG_PLACES["window"] = [PR0, 0.0, WZ0]

# ==== the film's other places (each far from the next along x) ====
NIGHT = LOOK == "night"
def plamp(name, kind, loc, energy, col, size=0.3, aim=None):
    L = bpy.data.lights.new(name, kind); L.energy = energy; L.color = hexc(col)[:3]
    if kind == "AREA": L.size = size
    else: L.shadow_soft_size = size
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    if aim is not None: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
def house(name, x, y, w, d, h, wall, roof, rh=None):      # (a small house: a box with a pyramid roof)
    box(name, x - w / 2, x + w / 2, y - d / 2, y + d / 2, 0.0, h, wall, "prop"); rh = rh or w * 0.6
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=max(w, d) * 0.78, radius2=0.0, depth=rh, location=(x, y, h + rh / 2), rotation=(0, 0, math.radians(45))); o = bpy.context.active_object; o.name = name + " roof"; o.scale = (w / max(w, d), d / max(w, d), 1); o.data.materials.append(roof); OBJ[o.name] = "prop"
def ptower(name, x, y, r, h, wall, roof, rh=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=20, location=(x, y, h / 2)); o = bpy.context.active_object; o.name = name; o.data.materials.append(wall); OBJ[o.name] = "prop"
    rh = rh or r * 2.4; bpy.ops.mesh.primitive_cone_add(radius1=r * 1.15, radius2=0.05, depth=rh, vertices=20, location=(x, y, h + rh / 2)); o = bpy.context.active_object; o.name = name + " roof"; o.data.materials.append(roof); OBJ[o.name] = "prop"
PWOOD = flat("pg wood", "#7a5a3c", 0.75); PPLAST = flat("pg chamber plaster", "#e4dac6", 0.95); PFLOORT = pbr("rock_tile_floor", 0.5, "#b8ac98"); PCOB = pbr("cobblestone_square", 0.25, "#a8a294")
# ---- the ditch at the wall's foot (shot 12): a grassy bank across the view; what lies in the ditch behind it is never seen ----
PEARTH = flat("pg bank", "#8a9a58", 0.95)
bpy.ops.mesh.primitive_cylinder_add(radius=1.5, depth=44, vertices=24, location=(PR0, -6.4, -0.25), rotation=(0, math.radians(90), 0)); o = bpy.context.active_object; o.name = "pg ditch bank"; o.scale = (1, 1.0, 1); o.data.materials.append(PEARTH); OBJ[o.name] = "floor"
box("pg ditch near ground", PR0 - 90, PR0 + 90, -70, -7.2, -0.39, 0.02, flat("pg near grass", "#7f8a54", 0.95), "floor")
for k in range(140):
    x = PR0 + rp.uniform(-9, 9); y = -6.4 + rp.uniform(-0.9, 0.5); zt = -0.25 + math.sqrt(max(0.0, 1.5 * 1.5 - (y + 6.4) ** 2)); h = rp.uniform(0.12, 0.42)
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.035, radius2=0.0, depth=h, location=(x, y, zt + h / 2 - 0.03), rotation=(rp.uniform(-0.25, 0.25), rp.uniform(-0.25, 0.25), rp.uniform(0, 3))); o = bpy.context.active_object; o.name = f"pg tuft {k}"; o.data.materials.append(flat(f"pg tuft mat {k}", rp.choice(["#5e6a3a", "#6c7a42", "#7a8a4a"]), 0.95)); OBJ[o.name] = "prop"
for k in range(9): x = PR0 + rp.uniform(-8, 8); rr = rp.uniform(0.12, 0.3); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=rr, location=(x, -7.6 + rp.uniform(-0.2, 0.3), 0.05)); o = bpy.context.active_object; o.name = f"pg bank stone {k}"; o.scale = (1, 0.8, 0.6); o.data.materials.append(STONE2); OBJ[o.name] = "prop"
PG_PLACES["ditch"] = [PR0, -5.0, 0.0]
# ---- the stone chamber (CH0): a tall open window and a door in its back wall (y = 3), a table, beams ----
CH0 = PR0 + 300.0; CWX0, CWX1, CWZ0, CWZ1 = CH0 + 0.9, CH0 + 2.3, 0.9, 3.3; CDX0, CDX1 = CH0 - 3.5, CH0 - 2.3
box("pg ch floor", CH0 - 5, CH0 + 5, -7, 3.3, -0.05, 0.0, PFLOORT, "floor"); box("pg ch ceil", CH0 - 5, CH0 + 5, -7, 3.3, 4.2, 4.4, flat("pg ch ceil mat", "#cfc6b0", 0.9), "wall")
for x in (CH0 - 5.1, CH0 + 5.0): box(f"pg ch end {x:.0f}", x, x + 0.1, -7, 3.3, 0, 4.2, PPLAST, "wall")
box("pg ch front", CH0 - 5, CH0 + 5, -7.1, -7.0, 0, 4.2, PPLAST, "wall")
for (x0, x1, z0, z1) in ((CH0 - 5, CDX0, 0, 4.2), (CDX1, CWX0, 0, 4.2), (CWX1, CH0 + 5, 0, 4.2), (CDX0, CDX1, 2.3, 4.2), (CWX0, CWX1, 0, CWZ0), (CWX0, CWX1, CWZ1, 4.2)): box(f"pg ch back {x0:.1f} {z0}", x0, x1, 3.0, 3.5, z0, z1, PPLAST, "wall")
for (x0, x1, z0, z1) in ((CWX0 - 0.16, CWX0, CWZ0 - 0.16, CWZ1 + 0.16), (CWX1, CWX1 + 0.16, CWZ0 - 0.16, CWZ1 + 0.16), (CWX0 - 0.16, CWX1 + 0.16, CWZ1, CWZ1 + 0.16)): box(f"pg ch win frame {x0:.2f} {z0}", x0, x1, 2.9, 3.0, z0, z1, PTRIM, "prop")
box("pg ch sill", CWX0 - 0.2, CWX1 + 0.2, 2.72, 3.5, CWZ0 - 0.14, CWZ0, PTRIM, "prop")
box("pg ch transom", CWX0, CWX1, 3.2, 3.32, 2.5, 2.62, PTRIM, "prop"); box("pg ch mullion", CH0 + 1.54, CH0 + 1.66, 3.2, 3.32, 2.62, CWZ1, PTRIM, "prop")      # (the stone cross in the window's top light, as it is seen from outside)
for (x0, x1) in ((CDX0 - 0.14, CDX0), (CDX1, CDX1 + 0.14)): box(f"pg ch door post {x0:.2f}", x0, x1, 2.9, 3.0, 0, 2.44, PTRIM, "prop")
box("pg ch door lintel", CDX0 - 0.14, CDX1 + 0.14, 2.9, 3.0, 2.3, 2.44, PTRIM, "prop"); box("pg ch door dark", CDX0, CDX1, 3.4, 3.5, 0, 2.3, PDARK, "prop")      # (the doorway: dark beyond; the door itself is the film's, it bursts)
for k in range(5): box(f"pg ch beam {k}", CH0 - 5, CH0 + 5, -6.2 + k * 2.2, -5.95 + k * 2.2, 3.95, 4.2, PWOOD, "prop")
box("pg ch table top", CH0 - 2.1, CH0 - 0.5, 0.9, 1.6, 0.75, 0.8, PWOOD, "prop")
for (lx, ly) in ((CH0 - 2.02, 0.97), (CH0 - 0.58, 0.97), (CH0 - 2.02, 1.53), (CH0 - 0.58, 1.53)): box(f"pg ch leg {lx:.2f} {ly:.2f}", lx - 0.04, lx + 0.04, ly - 0.04, ly + 0.04, 0.0, 0.75, PWOOD, "prop")
box("pg ch tapestry", CH0 - 1.9, CH0 + 0.3, 2.95, 3.0, 1.5, 3.4, flat("pg tapestry", "#6a2f36", 0.9), "prop"); box("pg ch tapestry band", CH0 - 1.9, CH0 + 0.3, 2.94, 2.95, 3.2, 3.32, flat("pg tapestry gold", "#c8a250", 0.6), "prop")
box("pg ch base", CH0 - 5, CH0 + 5, 2.94, 3.0, 0.0, 0.32, flat("pg ch base mat", "#b9ad96", 0.9), "prop")
box("pg ch far land", CH0 - 400, CH0 + 400, 300, 302, -60, -8, flat("pg far land", "#8a9a86", 0.95), "prop")      # (far land outside the window, low: the chamber is high up)
plamp("pg ch fill", "AREA", (CH0, -5.5, 3.2), 900, "#ffe8cc", 4.0, (CH0, 1.5, 1.2)); plamp("pg ch window light", "AREA", (CH0 + 1.6, 3.4, 2.2), 700, "#f4f8ff", 1.6, (CH0 + 1.2, 0.0, 0.6))
PG_PLACES["chamber"] = [CH0, 0.0, 0.0]; PG_PLACES["chamber table"] = [CH0 - 1.3, 1.25, 0.8]
# ---- Prague from across the river (PV0): the castle on its ridge, the roofs below, the river ----
PV0 = PR0 + 8000.0; PROOFS = flat("pg roofs", "#b4553a", 0.85) if not NIGHT else flat("pg roofs n", "#3a2a30", 0.9); PHOUSE = flat("pg house", "#e0d4b8", 0.9) if not NIGHT else flat("pg house n", "#3c4054", 0.9); PCAST = flat("pg castle", "#d8ccb0", 0.9) if not NIGHT else flat("pg castle n", "#4a5068", 0.9)
box("pg city ground", PV0 - 900, PV0 + 900, -200, 1400, -1.0, 0.0, flat("pg city grass", "#7c8a5a" if not NIGHT else "#2a3038", 0.95), "floor")
box("pg river", PV0 - 900, PV0 + 900, -30, 110, -0.2, 0.05, flat("pg river mat", "#6a8fb8" if not NIGHT else "#1c2a44", 0.35), "floor")
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(PV0, 520, 0), segments=48, ring_count=24); o = bpy.context.active_object; o.name = "pg ridge"; o.scale = (420, 150, 78); o.data.materials.append(flat("pg ridge mat", "#6f8050" if not NIGHT else "#262c34", 0.95)); OBJ[o.name] = "prop"
box("pg castle wall", PV0 - 150, PV0 + 150, 500, 512, 70, 92, PCAST, "prop"); box("pg castle roof", PV0 - 152, PV0 + 152, 498, 514, 92, 98, PROOFS, "prop")
for k, tx in enumerate((-150, -80, 20, 150)): ptower(f"pg castle tower {k}", PV0 + tx, 505, 9, 104, PCAST, PROOFS, 26)
box("pg cathedral", PV0 - 40, PV0 + 10, 520, 545, 78, 112, PCAST, "prop"); box("pg cathedral roof", PV0 - 41, PV0 + 11, 519, 546, 112, 122, flat("pg cath roof", "#5a7a72" if not NIGHT else "#2a3640", 0.8), "prop")
for k, tx in enumerate((-34, -18)): ptower(f"pg spire {k}", PV0 + tx, 518, 5, 128, PCAST, flat(f"pg spire roof {k}", "#4a6a62" if not NIGHT else "#28343c", 0.8), 42)
for k in range(90):      # (the town's houses between the river and the ridge)
    hx = PV0 + rp.uniform(-330, 330); hy = rp.uniform(150, 400); w = rp.uniform(10, 18); house(f"pg town {k}", hx, hy, w, rp.uniform(9, 14), rp.uniform(8, 15) + 0.05 * (hy - 150), PHOUSE, PROOFS)
for k in range(40):      # (houses climbing the ridge toward the castle)
    hx = PV0 + rp.uniform(-260, 260); hy = rp.uniform(400, 470); w = rp.uniform(9, 15); o_h = 78 * math.sqrt(max(0.0, 1 - (hx - PV0) ** 2 / 420 ** 2 - (hy - 520) ** 2 / 150 ** 2)); house(f"pg slope {k}", hx, hy, w, rp.uniform(8, 12), o_h + rp.uniform(8, 13), PHOUSE, PROOFS)
PG_PLACES["city"] = [PV0, 0.0, 0.0]
# ---- a castle courtyard and the square (CY0): cobbles, stone walls, a pole for a banner, a bell tower, roofs behind ----
CY0 = PR0 + 900.0
box("pg yard", CY0 - 40, CY0 + 40, -30, 12, -0.3, 0.0, PCOB, "floor")
box("pg yard back", CY0 - 40, CY0 + 40, 12.0, 14.0, 0, 9.0, STONE, "wall"); box("pg yard back cap", CY0 - 40, CY0 + 40, 11.8, 14.2, 9.0, 9.4, PTRIM, "prop")
for x in (CY0 - 16.0, CY0 + 16.0): box(f"pg yard side {x:.0f}", x - 1, x + 1, -30, 12, 0, 9.0, STONE, "wall")
for k in range(-3, 4):
    wx = CY0 + k * 4.4; box(f"pg yard win {k}", wx - 0.6, wx + 0.6, 11.94, 12.0, 4.6, 6.6, PDARK, "prop"); box(f"pg yard win sill {k}", wx - 0.8, wx + 0.8, 11.8, 12.0, 4.42, 4.6, PTRIM, "prop")
    if k % 2: box(f"pg yard arch {k}", wx - 1.1, wx + 1.1, 11.94, 12.0, 0.0, 2.8, PDARK, "prop")
cyl("pg yard pole", CY0 + 3.0, 6.0, 0.0, 10.5, 0.07, PWOOD)      # (one pole: a second stood at the wide view's very edge and showed as a brown strip)
box("pg bell tower", CY0 - 6.2, CY0 - 2.2, 14.0, 18.0, 0, 19.0, STONE2, "wall"); box("pg bell opening", CY0 - 5.2, CY0 - 3.2, 13.9, 14.0, 13.6, 17.2, PDARK, "prop"); house("pg bell cap", CY0 - 4.2, 16.0, 4.8, 4.8, 0.01, PTRIM, PROOF, 5.5)
bpy.data.objects["pg bell cap"].location.z += 19.0; bpy.data.objects["pg bell cap roof"].location.z += 19.0
for k in range(9): house(f"pg yard roof {k}", CY0 - 34 + k * 8.5, 19 + (k % 3) * 2.5, 8.0, 8.0, 10.5 + (k % 2) * 2.0, PPLAST, PROOF, 5.0)
PG_PLACES["yard"] = [CY0, 0.0, 0.0]
# ---- the print shop (PS0): a wooden press, a counter for the stacks, sheets on a line ----
PS0 = PR0 + 1200.0; PSW = flat("pg print wall", "#cdbf9f", 0.9)
box("pg ps floor", PS0 - 5, PS0 + 5, -6, 3.2, -0.05, 0.0, pbr("old_wooden_floor_02", 0.5), "floor"); box("pg ps ceil", PS0 - 5, PS0 + 5, -6, 3.2, 3.2, 3.4, flat("pg ps ceil mat", "#d8d0bc", 0.9), "wall")
for x in (PS0 - 5.1, PS0 + 5.0): box(f"pg ps end {x:.0f}", x, x + 0.1, -6, 3.2, 0, 3.2, PSW, "wall")
box("pg ps back", PS0 - 5, PS0 + 5, 3.0, 3.2, 0, 3.2, PSW, "wall"); box("pg ps front", PS0 - 5, PS0 + 5, -6.1, -6.0, 0, 3.2, PSW, "wall")
for sx in (-0.75, 0.75): box(f"pg ps post {sx}", PS0 + 1.4 + sx - 0.09, PS0 + 1.4 + sx + 0.09, 1.9, 2.1, 0.0, 2.5, PWOOD, "prop")
box("pg ps head", PS0 + 0.5, PS0 + 2.3, 1.85, 2.15, 2.3, 2.55, PWOOD, "prop"); box("pg ps bed", PS0 + 0.6, PS0 + 2.2, 1.55, 2.45, 0.85, 1.0, PWOOD, "prop")
for sx in (0.75, 2.05): box(f"pg ps bedleg {sx}", PS0 + sx - 0.07, PS0 + sx + 0.07, 1.6, 2.4, 0.0, 0.85, PWOOD, "prop")
cyl("pg ps screw", PS0 + 1.4, 2.0, 1.75, 2.3, 0.07, flat("pg ps iron", "#2a2c30", 0.5, 0.6))
box("pg ps counter top", PS0 - 1.6, PS0 + 0.0, 0.9, 1.6, 0.75, 0.8, PWOOD, "prop")
for (lx, ly) in ((PS0 - 1.52, 0.97), (PS0 - 0.08, 0.97), (PS0 - 1.52, 1.53), (PS0 - 0.08, 1.53)): box(f"pg ps leg {lx:.2f} {ly:.2f}", lx - 0.04, lx + 0.04, ly - 0.04, ly + 0.04, 0.0, 0.75, PWOOD, "prop")
box("pg ps line", PS0 - 4.6, PS0 + 4.6, 2.745, 2.755, 2.84, 2.85, flat("pg ps rope", "#8a7858", 0.9), "prop")
for k in range(13):
    sx = PS0 - 3.6 + k * 0.6 + rp.uniform(-0.05, 0.05)
    if abs(sx - (PS0 + 1.4)) < 1.0: continue
    box(f"pg ps sheet {k}", sx - 0.2, sx + 0.2, 2.74, 2.76, 2.25, 2.84, flat(f"pg ps sheet mat {k}", "#f1ead4", 0.9), "prop")
plamp("pg ps window", "AREA", (PS0 - 3.5, -4.0, 2.6), 900, "#fff0d8", 3.0, (PS0 + 0.5, 1.5, 1.0)); plamp("pg ps fill", "AREA", (PS0 + 3.0, -3.0, 2.4), 240, "#e8eeff", 3.0, (PS0, 1.5, 1.0))
PG_PLACES["print"] = [PS0, 0.0, 0.0]; PG_PLACES["print counter"] = [PS0 - 0.8, 1.25, 0.8]
# ---- the map table (MT0): a table's top seen from above (the map and its tokens are the film's) ----
MT0 = PR0 + 1500.0
box("pg map table", MT0 - 1.6, MT0 + 1.6, -2.6, 2.6, 0.72, 0.8, PWOOD, "floor"); box("pg map floor", MT0 - 8, MT0 + 8, -8, 8, -0.05, 0.0, PFLOORT, "floor")
plamp("pg map light", "AREA", (MT0 - 1.5, -1.0, 3.0), 600, "#ffe2b8", 2.0, (MT0, 0, 0.8))
PG_PLACES["map"] = [MT0, 0.0, 0.8]
# ---- an open field (FD0) and a village in snow (VL0) ----
FD0 = PR0 + 4200.0
box("pg field", FD0 - 500, FD0 + 500, -80, 900, -0.5, 0.0, flat("pg field grass", "#8a9a5a", 0.95), "floor")
for k in range(7): bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(FD0 - 420 + k * 140 + rp.uniform(-30, 30), 760, 0), segments=32, ring_count=16); o = bpy.context.active_object; o.name = f"pg field hill {k}"; o.scale = (rp.uniform(90, 150), 60, rp.uniform(22, 40)); o.data.materials.append(flat(f"pg field hill mat {k}", "#7a8c64", 0.95)); OBJ[o.name] = "prop"
PG_PLACES["field"] = [FD0, 0.0, 0.0]
VL0 = PR0 + 5400.0; PSNOW = flat("pg snow", "#eef2f6", 0.9); PBURNT = flat("pg burnt", "#2a2422", 0.95)
box("pg snow ground", VL0 - 300, VL0 + 300, -80, 600, -0.5, 0.0, PSNOW, "floor")
box("pg vl house a", VL0 - 6.0, VL0 + 0.1, 1.5, 6.5, 0.0, 3.1, flat("pg vl wall a", "#b8a890", 0.9), "prop")      # (the near house: its wall runs out of the frame's left; its door, with the snow on its step)
bpy.ops.mesh.primitive_cube_add(size=1, location=(VL0 - 2.95, 2.6, 4.0)); o = bpy.context.active_object; o.name = "pg vl roof a"; o.scale = (6.7, 3.4, 0.25); o.rotation_euler = (math.radians(32.7), 0, 0); o.data.materials.append(PSNOW); OBJ[o.name] = "prop"
box("pg vl door a", VL0 - 1.2, VL0 - 0.3, 1.44, 1.5, 0, 1.9, flat("pg vl door", "#4a3626", 0.8), "prop"); box("pg vl door frame", VL0 - 1.3, VL0 - 0.2, 1.42, 1.5, 1.9, 2.02, flat("pg vl lintel", "#6a5a48", 0.9), "prop"); box("pg vl step", VL0 - 1.35, VL0 - 0.15, 1.05, 1.5, 0.0, 0.12, flat("pg vl step mat", "#9a9488", 0.9), "prop")
box("pg vl window a", VL0 - 3.2, VL0 - 2.4, 1.44, 1.5, 1.1, 1.9, flat("pg vl window", "#2a2422", 0.9), "prop")
box("pg vl house b", VL0 + 0.6, VL0 + 3.8, 11.0, 15.0, 0.0, 2.8, flat("pg vl wall b", "#8a7c6a", 0.9), "prop")      # (the burnt one beyond: its walls and bare black rafters)
for k in range(6): bx = VL0 + 0.9 + k * 0.54; bpy.ops.mesh.primitive_cube_add(size=1, location=(bx, 13.0, 3.8)); o = bpy.context.active_object; o.name = f"pg vl rafter {k}"; o.scale = (0.14, 3.2, 0.14); o.rotation_euler = (math.radians(36 if k % 2 else -36), 0, 0); o.data.materials.append(PBURNT); OBJ[o.name] = "prop"
box("pg vl burnt door", VL0 + 1.8, VL0 + 2.6, 10.94, 11.0, 0, 1.9, PBURNT, "prop")
# (the broken cart: its bed tipped down at one end, one wheel still on, the other lying in the snow)
bpy.ops.mesh.primitive_cube_add(size=1, location=(VL0 + 1.5, 6.6, 0.5)); o = bpy.context.active_object; o.name = "pg vl cart bed"; o.scale = (2.2, 1.1, 0.14); o.rotation_euler = (0, math.radians(13), 0); o.data.materials.append(PWOOD); OBJ[o.name] = "prop"
for sy in (6.05, 7.15): bpy.ops.mesh.primitive_cube_add(size=1, location=(VL0 + 1.5, sy, 0.72)); o = bpy.context.active_object; o.name = f"pg vl cart side {sy}"; o.scale = (2.2, 0.06, 0.34); o.rotation_euler = (0, math.radians(13), 0); o.data.materials.append(PWOOD); OBJ[o.name] = "prop"
bpy.ops.mesh.primitive_torus_add(major_radius=0.5, minor_radius=0.06, location=(VL0 + 0.75, 5.9, 0.5), rotation=(math.radians(90), 0, 0)); o = bpy.context.active_object; o.name = "pg vl wheel on"; o.data.materials.append(PWOOD); OBJ[o.name] = "prop"
for a in range(4): bpy.ops.mesh.primitive_cube_add(size=1, location=(VL0 + 0.75, 5.9, 0.5)); o = bpy.context.active_object; o.name = f"pg vl spoke {a}"; o.scale = (0.95, 0.05, 0.05); o.rotation_euler = (0, math.radians(45 * a), 0); o.data.materials.append(PWOOD); OBJ[o.name] = "prop"
bpy.ops.mesh.primitive_torus_add(major_radius=0.5, minor_radius=0.06, location=(VL0 + 2.3, 4.6, 0.07)); o = bpy.context.active_object; o.name = "pg vl wheel off"; o.data.materials.append(PWOOD); OBJ[o.name] = "prop"
for a in range(4): bpy.ops.mesh.primitive_cube_add(size=1, location=(VL0 + 2.3, 4.6, 0.07)); o = bpy.context.active_object; o.name = f"pg vl spoke off {a}"; o.scale = (0.95, 0.05, 0.05); o.rotation_euler = (0, 0, math.radians(45 * a)); o.data.materials.append(PWOOD); OBJ[o.name] = "prop"
for k in range(5): bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(VL0 - 220 + k * 110, 520, 0), segments=32, ring_count=16); o = bpy.context.active_object; o.name = f"pg vl hill {k}"; o.scale = (110, 60, rp.uniform(24, 40)); o.data.materials.append(PSNOW); OBJ[o.name] = "prop"
PG_PLACES["village"] = [VL0, 0.0, 0.0]
import json as _j; _j.dump({"places": PG_PLACES}, open(os.path.join(ENGINE, SPEC_DIR, "places.json"), "w"), indent=1)
