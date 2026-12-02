# Eiffel 1925 (Lustig) in the Emu look: the film's sets, run by set.py for --spec src/videos/eiffelEmu only (exec'd in its globals: box, cyl,
# flat, pbr, OBJ, sc, bpy, math, Vector). Our own places from primitives and CC0 textures, far from the other films' sets (x = E0):
#  - our own lattice tower (1:1, 300 m) at (E0, TY): four tapered legs that meet at the second platform, one tapering shaft to the top, the
#    four great arches between the legs at the base, three platforms and the mast; every girder from a triangulated wireframe, so the lattice
#    reads as crossed iron at any distance; bronze-brown paint;
#  - Paris roofs between (slate roofs, cream walls, a few windows lit warm: they light the dusk shot, the tower itself never lit);
#  - the hotel suite at (E0, 0): cream panelled walls, a tall window looking at the tower 1.6 km away, a parquet floor;
#  - a Paris street at (E0 + 500, 0): five-storey facades with windows and balconies, cobbles, a lamp post (shot 13).
import random
re_ = random.Random(1925)
E0, TY = 80000.0, 1150.0
SZ = 15.0      # (the suite on the fourth floor: its floor 15 m up, so the window looks over the roofs to the whole tower)
E_PLACES = {}
IRON = flat("e5 iron", "#6b4a33", 0.75, 0.3); SLATE = flat("e5 slate", "#5f6672", 0.8); CREAM = pbr("plastered_wall_02", 1.0, "#efe2c6"); STONE = flat("e5 stone", "#d9cdb2", 0.9)
WINLIT = flat("e5 window lit", "#ffcf7a", 0.5, 0.0, "#ffbf60", 6.0); WINDARK = flat("e5 window", "#2c3038", 0.3); PARQ = pbr("dark_wooden_planks", 0.6, "#8a5a36")
COBBLE = flat("e5 cobbles", "#b9ae9a", 0.9); PANEL = flat("e5 panel", "#e8dcc0", 0.7); GILT = flat("e5 gilt", "#c8a250", 0.4, 0.6); GROUND = flat("e5 ground", "#9a9480", 0.95)
box("e5 land", E0 - 3000, E0 + 3000, -800, TY + 2500, -1.0, 0.0, GROUND, "floor")
def mesh(name, verts, faces, mat, wire=0.0):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.data.materials.append(mat); OBJ[name] = "prop"
    if wire > 0:
        o.modifiers.new("tri", "TRIANGULATE"); w = o.modifiers.new("wire", "WIREFRAME"); w.thickness = wire; w.use_replace = True
    return o
def rings(name, levels, wire):      # (a square tube through rings [(cx, cy, half, z)]: its faces become crossed girders)
    V, F = [], []
    for (cx, cy, h, z) in levels: V += [(cx - h, cy - h, z), (cx + h, cy - h, z), (cx + h, cy + h, z), (cx - h, cy + h, z)]
    for i in range(len(levels) - 1):
        for k in range(4): a, b = i * 4 + k, i * 4 + (k + 1) % 4; F.append((a, b, b + 4, a + 4))
    return mesh(name, V, F, IRON, wire)
# ---- the tower ----
Z2 = 115.0
legc = lambda z: 12.0 + 38.0 * (1 - z / Z2) ** 1.6; legh = lambda z: 6.0 + 7.0 * (1 - z / Z2)
for sx in (-1, 1):
    for sy in (-1, 1):
        lv = [(E0 + sx * legc(z), TY + sy * legc(z), legh(z), z) for z in [0, 8, 16, 25, 34, 44, 52, 57, 62, 72, 82, 92, 102, 110, Z2]]
        rings(f"e5 leg {sx} {sy}", lv, 0.7)
shaft = lambda z: 18.0 * (1 - (z - Z2) / 185.0) ** 1.5 + 1.4
rings("e5 shaft", [(E0, TY, shaft(z), z) for z in [Z2, 125, 137, 150, 164, 179, 195, 212, 230, 248, 265, 276, 282]], 0.55)
for (z0, z1, h, nm) in ((57, 62, legc(57) + legh(57) + 1, "first"), (Z2, Z2 + 4, legc(Z2) + legh(Z2) + 1.5, "second"), (276, 279, 6.5, "third")):
    box(f"e5 platform {nm}", E0 - h, E0 + h, TY - h, TY + h, z0, z1, IRON, "prop")
cyl("e5 mast", E0, TY, 279, 300, 0.9, IRON); cyl("e5 lantern", E0, TY, 279, 284, 3.2, IRON)
for rot in (0, 1):      # (the four great arches between the legs: half rings rising 39 m, their lower halves below the ground)
    for s in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.02, major_segments=64, minor_segments=8, location=(E0, TY, 0))
        o = bpy.context.active_object; o.name = f"e5 arch {rot} {s}"; o.rotation_euler = (math.pi / 2, 0, math.pi / 2 * rot)
        o.scale = (36, 39, 36); o.data.materials.append(IRON); OBJ[o.name] = "prop"
        if rot == 0: o.location = (E0, TY + s * 37, 0)
        else: o.location = (E0 + s * 37, TY, 0)
E_PLACES["tower"] = (E0, TY, 0.0)
# ---- Paris roofs between the suite and the tower, and round the tower ----
for k in range(140):
    x = E0 + re_.uniform(-900, 900); y = re_.uniform(250, TY + 900)
    if abs(x - E0) < 120 and abs(y - TY) < 120: continue      # (the Champ de Mars round the tower kept clear)
    if abs(x - E0) < 160 and y < TY - 250: continue      # (the view from the suite to the tower kept clear: only the roofs near the tower hide its very feet)
    w, d, h = re_.uniform(20, 45), re_.uniform(14, 30), re_.uniform(16, 24)
    box(f"e5 house {k}", x - w / 2, x + w / 2, y - d / 2, y + d / 2, 0.0, h, CREAM, "wall"); box(f"e5 roof {k}", x - w / 2 - 0.5, x + w / 2 + 0.5, y - d / 2 - 0.5, y + d / 2 + 0.5, h, h + 4.5, SLATE, "prop")
    for j in range(re_.randint(0, 3)):      # (a few windows on the side facing the suite; some lit warm, for dusk)
        wx = x - w / 2 + 3 + j * 6; box(f"e5 hwin {k} {j}", wx, wx + 1.6, y - d / 2 - 0.12, y - d / 2 - 0.02, h - 8, h - 5.5, WINLIT if re_.random() < 0.6 else WINDARK, "prop")
def sbox(name, x0, x1, y0, y1, z0, z1, mat, kind="prop"): return box(name, x0, x1, y0, y1, z0 + SZ, z1 + SZ, mat, kind)
# ---- the hotel suite at (E0, 0): the window wall at y = 4 (its opening x -1..1, z 0.9..3.2), side walls, floor, ceiling ----
sbox("e5 suite floor", E0 - 4, E0 + 4, -6, 4, -0.05, 0.0, PARQ, "floor")
sbox("e5 suite ceil", E0 - 4, E0 + 4, -6, 4.3, 4.0, 4.1, PANEL, "prop")
for (x0, x1, z0, z1) in ((E0 - 4, E0 - 1.0, 0, 4), (E0 + 1.0, E0 + 4, 0, 4), (E0 - 1.0, E0 + 1.0, 0, 0.9), (E0 - 1.0, E0 + 1.0, 3.2, 4)):
    sbox(f"e5 wall {x0:.0f} {z0}", x0, x1, 4.0, 4.3, z0, z1, CREAM, "wall")
for x in (E0 - 4.0, E0 + 4.0): sbox(f"e5 side {x:.0f}", x - 0.15, x + 0.15, -6, 4.3, 0, 4, CREAM, "wall")
for (x0, x1, z0, z1) in ((E0 - 1.06, E0 - 0.94, 0.85, 3.25), (E0 + 0.94, E0 + 1.06, 0.85, 3.25), (E0 - 1.06, E0 + 1.06, 3.2, 3.3), (E0 - 1.06, E0 + 1.06, 0.82, 0.92), (E0 - 0.03, E0 + 0.03, 0.9, 3.2)):      # (a tall two-pane window: one upright bar, no cross bar, so the tower stands whole in a pane)
    sbox(f"e5 frame {x0:.1f} {z0}", x0, x1, 3.98, 4.06, z0, z1, PANEL, "prop")      # (the window's frame and its cross bars)
for (x0, x1) in ((E0 - 3.6, E0 - 1.4), (E0 + 1.4, E0 + 3.6)):
    for (z0, z1) in ((0.3, 1.0), (1.3, 3.4)): sbox(f"e5 panel {x0:.0f} {z0}", x0, x1, 3.96, 4.0, z0, z1, PANEL, "prop"); sbox(f"e5 gilt {x0:.0f} {z0}", x0 + 0.05, x1 - 0.05, 3.95, 3.96, z1 - 0.04, z1 - 0.02, GILT, "prop")
E_PLACES["suite"] = (E0, 0.0, SZ)
# ---- a Paris street at (E0 + 500, 0): facades at y = 9 to 11, cobbles, a pavement, a lamp post ----
SXs = E0 + 500
box("e5 street", SXs - 60, SXs + 60, -8, 8.6, 0.0, 0.012, COBBLE, "floor"); box("e5 pavement", SXs - 60, SXs + 60, 8.6, 9.2, 0.0, 0.15, STONE, "floor")
for k in range(6):
    x0 = SXs - 30 + k * 10.5; h = re_.uniform(17, 20)
    box(f"e5 facade {k}", x0, x0 + 10.2, 9.2, 11.0, 0.0, h, STONE if k % 2 else CREAM, "wall"); box(f"e5 mansard {k}", x0 - 0.2, x0 + 10.4, 9.4, 11.2, h, h + 3.0, SLATE, "prop")
    for fl in range(5):
        for j in range(3):
            wx = x0 + 1.4 + j * 3.0; z = 1.0 + fl * 3.4
            box(f"e5 swin {k} {fl} {j}", wx, wx + 1.4, 9.1, 9.2, z, z + 2.2, WINDARK, "prop")
            if fl in (1, 4): box(f"e5 balc {k} {fl} {j}", wx - 0.2, wx + 1.6, 8.6, 9.2, z - 0.1, z + 0.02, IRON, "prop")
cyl("e5 lamp post", SXs + 6, 8.3, 0.0, 4.2, 0.08, IRON); box("e5 lamp", SXs + 5.8, SXs + 6.2, 8.1, 8.5, 4.2, 4.7, IRON, "prop")
E_PLACES["street"] = (SXs, 0.0, 0.0)
import json as _j; _j.dump({"places": E_PLACES}, open(os.path.join(ENGINE, SPEC_DIR, "places.json"), "w"), indent=1)
