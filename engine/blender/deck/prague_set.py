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
STONE = pbr("castle_brick_02_white", 0.1, "#e4dac2"); STONE2 = pbr("castle_wall_slates", 0.2, "#b8ac96"); PROOF = pbr("clay_roof_tiles_02", 0.3, "#c8553a"); PTRIM = flat("pg trim", "#e4dcc6", 0.85); PDARK = flat("pg dark", "#141118", 0.95); PSHUT = flat("pg shutter", "#5a3a26", 0.7); PTILE = flat("pg tile", "#a8442e", 0.8)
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
    box(f"pg patch {k}", x, x + w, -0.012, 0.0, z, z + h, flat(f"pg patch mat {k}", rp.choice(["#c4b89e", "#cabfa6", "#bdb198"]), 0.95), "prop")
PG_PLACES["window"] = [PR0, 0.0, WZ0]
import json as _j; _j.dump({"places": PG_PLACES}, open(os.path.join(ENGINE, SPEC_DIR, "places.json"), "w"), indent=1)
