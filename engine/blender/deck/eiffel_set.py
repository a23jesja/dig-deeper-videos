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
SZ = 22.0      # (the suite on the sixth floor: its floor 22 m up, over the roofs (14-17 m and their mansards), so the window shows the whole tower)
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
# ---- Paris: blocks of five-storey houses with mansard roofs and chimneys, street by street, from the suite right up to the tower's feet; built as
#      a few big meshes (one per material) so thousands of houses stay quick; a few windows lit warm at dusk (the dusk shot's only light besides
#      the sky: the tower is never lit) ----
CHIM = flat("e5 chimney", "#a8836a", 0.85); LITWIN = WINLIT if LOOK == "dawn" else WINDARK
BUF = {}
def addbox(key, x0, x1, y0, y1, z0, z1):
    V, F = BUF.setdefault(key, ([], [])); n = len(V)
    V += [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    F += [(n, n + 1, n + 5, n + 4), (n + 1, n + 2, n + 6, n + 5), (n + 2, n + 3, n + 7, n + 6), (n + 3, n, n + 4, n + 7), (n + 4, n + 5, n + 6, n + 7)]
def addmansard(key, x0, x1, y0, y1, z0, hz, inset):
    V, F = BUF.setdefault(key, ([], [])); n = len(V)
    V += [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0 + inset, y0 + inset, z0 + hz), (x1 - inset, y0 + inset, z0 + hz), (x1 - inset, y1 - inset, z0 + hz), (x0 + inset, y1 - inset, z0 + hz)]
    F += [(n, n + 1, n + 5, n + 4), (n + 1, n + 2, n + 6, n + 5), (n + 2, n + 3, n + 7, n + 6), (n + 3, n, n + 4, n + 7), (n + 4, n + 5, n + 6, n + 7)]
for bx in range(-11, 12):
    for by in range(0, 26):
        x0 = E0 + bx * 66 - 26 + re_.uniform(-4, 4); y0 = 230 + by * 52 + re_.uniform(-3, 3); w, d = re_.uniform(44, 54), re_.uniform(32, 40)
        cx, cy = x0 + w / 2, y0 + d / 2
        if math.hypot(cx - E0, cy - TY) < 95: continue      # (the open ground under the tower's four legs)
        if y0 > TY + 380: continue
        h = re_.uniform(14.0, 17.0); addbox("walls", x0, x0 + w, y0, y0 + d, 0.0, h); addmansard("roofs", x0 - 0.4, x0 + w + 0.4, y0 - 0.4, y0 + d + 0.4, h, 3.6, 2.2)
        for c in range(re_.randint(2, 5)): chx = x0 + 3 + re_.uniform(0, w - 6); chy = y0 + re_.choice([3.0, d - 3.0]); addbox("chimneys", chx - 0.7, chx + 0.7, chy - 0.5, chy + 0.5, h + 1.5, h + 5.2)
        for fl in range(4):
            for j in range(int(w // 5)):
                if re_.random() < (0.12 if LOOK == "dawn" else 0.0): addbox("lit", x0 + 2 + j * 5, x0 + 3.4 + j * 5, y0 - 0.15, y0 - 0.02, 2.5 + fl * 3.0, 4.3 + fl * 3.0)      # (a few windows lit warm, on the faces toward the suite)
for key, mat in (("walls", CREAM), ("roofs", SLATE), ("chimneys", CHIM), ("lit", LITWIN)):
    if key in BUF: mesh("e5 city " + key, BUF[key][0], BUF[key][1], mat)
def sbox(name, x0, x1, y0, y1, z0, z1, mat, kind="prop"): return box(name, x0, x1, y0, y1, z0 + SZ, z1 + SZ, mat, kind)      # (a box in the suite: raised SZ)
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
for (x0, x1, z0, z1) in ((E0 - 4, E0 + 1.2, 0, 4), (E0 + 2.4, E0 + 4, 0, 4), (E0 + 1.2, E0 + 2.4, 2.5, 4)):
    sbox(f"e5 back {x0:.0f} {z0}", x0, x1, -6.3, -6.0, z0, z1, CREAM, "wall")
sbox("e5 door", E0 + 1.2, E0 + 2.4, -6.25, -6.15, 0, 2.5, flat("e5 door wood", "#6a4430", 0.6), "prop"); sbox("e5 door knob", E0 + 2.15, E0 + 2.25, -6.12, -6.06, 1.0, 1.1, GILT, "prop")
for (x0, x1) in ((E0 - 3.6, E0 + 0.8), (E0 + 2.8, E0 + 3.6)): sbox(f"e5 bpanel {x0:.0f}", x0, x1, -6.02, -5.98, 0.3, 1.0, PANEL, "prop"); sbox(f"e5 bpanel2 {x0:.0f}", x0, x1, -6.02, -5.98, 1.3, 3.4, PANEL, "prop")
TBL = (E0 + 0.35, 1.45); TH = 0.8      # (the standing table: a round top 0.8 m up on a pedestal: at the chest-to-waist of the toon figures, so hands on it stay well below their chins)
cyl("e5 table top", TBL[0], TBL[1], SZ + TH - 0.04, SZ + TH, 0.3, flat("e5 walnut", "#6a4630", 0.45)); cyl("e5 table post", TBL[0], TBL[1], SZ, SZ + TH - 0.04, 0.05, GILT); cyl("e5 table foot", TBL[0], TBL[1], SZ, SZ + 0.04, 0.2, GILT)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.28, location=(E0 + 0.2, 0.0, SZ + 3.55)); o = bpy.context.active_object; o.name = "e5 chandelier"; o.scale = (1, 1, 0.7); o.data.materials.append(flat("e5 crystal", "#f4ecd0", 0.2, 0.0, "#ffe6b0", 2.0)); OBJ[o.name] = "prop"
def lamp(name, kind, loc, energy, col="#ffe2b8", size=0.3, aim=None):
    L = bpy.data.lights.new(name, kind); L.energy = energy; L.color = hexc(col)[:3]
    if kind == "AREA": L.size = size
    else: L.shadow_soft_size = size
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    if aim is not None: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
lamp("e5 chandelier light", "POINT", (E0 + 0.2, 0.0, SZ + 3.3), 520, "#ffdcae", 0.4)      # (the suite lit warm from its chandelier, and softly from the door side, as a lit hotel room by day)
lamp("e5 suite fill", "AREA", (E0 + 0.3, -4.5, SZ + 2.4), 300, "#fff0dc", 3.0, (E0 + 0.3, 2.0, SZ + 1.2))
lamp("e5 suite fill2", "AREA", (E0 + 0.3, 3.2, SZ + 2.6), 150, "#e8f0ff", 2.0, (E0 + 0.3, -4.0, SZ + 1.2))
E_PLACES["suite"] = (E0, 0.0, SZ); E_PLACES["table"] = (TBL[0], TBL[1], SZ + TH)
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
# ---- the police station at (E0 + 300, 0): a high counter across the room, a back wall with a notice board ----
PX = E0 + 300; WALLB = flat("e5 police wall", "#b9b49a", 0.9)
box("e5 pfloor", PX - 5, PX + 5, -5, 4, 0.0, 0.012, flat("e5 boards", "#8a6a4a", 0.8), "floor"); box("e5 pback", PX - 5, PX + 5, 3.0, 3.3, 0.0, 3.6, WALLB, "wall")
box("e5 counter", PX - 1.0, PX + 2.6, 0.7, 1.3, 0.0, 0.89, flat("e5 counter wood", "#6e4a2e", 0.6), "prop"); box("e5 counter top", PX - 1.1, PX + 2.7, 0.65, 1.35, 0.89, 0.95, flat("e5 counter top", "#5a3a24", 0.5), "prop")      # (the counter 0.95 m high, its left end open: the dealer stands at it)
box("e5 notice", PX - 1.6, PX - 0.2, 2.95, 3.0, 1.4, 2.5, flat("e5 cork", "#b88a58", 0.9), "prop")
for k in range(5): box(f"e5 notice {k}", PX - 1.5 + k * 0.27, PX - 1.3 + k * 0.27, 2.94, 2.95, 1.6 + (k % 2) * 0.35, 1.95 + (k % 2) * 0.35, flat("e5 paper", "#f2ecd8", 0.9), "prop")
E_PLACES["police"] = (PX, 0.0, 0.0)
# ---- the steamer at sea, out beyond the land at (E0, QY): the camera on the sea side looks back at the con man standing behind the solid bulwark
#      (y = QY), with the deck, a deckhouse and the funnel behind him and open sea beyond; the land is behind the camera ----
QX, QY = E0, -2000.0; SEAM = flat("e5 sea", "#3f6f8f", 0.25)
box("e5 sea", QX - 3000, QX + 3000, QY - 3000, QY + 1150, -3.2, -3.0, SEAM, "floor")
box("e5 hull", QX - 40, QX + 40, QY, QY + 0.3, -3.0, 1.05, flat("e5 hull black", "#24262c", 0.6), "wall"); box("e5 rail cap", QX - 40, QX + 40, QY - 0.06, QY + 0.36, 1.05, 1.12, flat("e5 teak", "#8a5a32", 0.5), "prop")
box("e5 deck", QX - 40, QX + 40, QY - 12.0, QY, -0.05, 0.0, flat("e5 deck planks", "#b8946a", 0.8), "floor")
box("e5 deckhouse", QX - 9, QX - 1.2, QY - 8.0, QY - 3.5, 0.0, 2.6, flat("e5 deckhouse", "#ece6d6", 0.7), "wall")
cyl("e5 funnel", QX + 1.3, QY - 8.0, 0.0, 4.6, 0.7, flat("e5 funnel black", "#1e1e22", 0.6)); cyl("e5 funnel band", QX + 1.3, QY - 8.0, 3.5, 4.1, 0.72, flat("e5 funnel red", "#b8322a", 0.6))
box("e5 far hull", QX - 40, QX + 40, QY - 12.3, QY - 12.0, -3.0, 1.05, flat("e5 hull black2", "#24262c", 0.6), "wall")
E_PLACES["steamer"] = (QX, QY - 0.6, 0.0)
import json as _j; _j.dump({"places": E_PLACES}, open(os.path.join(ENGINE, SPEC_DIR, "places.json"), "w"), indent=1)
