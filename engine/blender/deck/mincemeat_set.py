# Operation Mincemeat 1943 in the Emu look: the film's sets, run by set.py for --spec src/videos/mincemeat only (exec'd in its globals: box,
# cyl, flat, pbr, hexc, OBJ, sc, bpy, math, Vector, LOOK, RSPEC, A). Our own places from primitives and CC0 textures, far from the other films'
# sets (x = K0), a hundred metres or more apart:
#  - the sea off Huelva at (K0, 0): open water at dawn, a low far coast (the briefcase and the fishing boat are the film's);
#  - the map table at (K0 + 100, 0): a table under one hanging lamp, a blank paper sheet on it (the film draws the coasts and the tokens);
#  - the London office at (K0 + 200, 0): a desk, a blacked-out window, a filing cabinet, a wardrobe with a brass rail; the signals table at (K0 + 240, 0);
#  - a London street at night at (K0 + 300, 0): a brick front, a doorway with one step, wet flagstones, a hooded street lamp;
#  - the night sea at (K0 + 400, 0): dark water, a far dark coast with a few lights, a small moon (the submarine is the film's);
#  - the quay at Huelva at (K0 + 500, 0): a stone quay over the water, whitewashed houses, a church tower, crates, nets;
#  - a shuttered room at (K0 + 600, 0): ochre walls, a slatted shutter with the sun in its gaps, a desk and its lamp;
#  - a plain grey map room at (K0 + 700, 0): a bare wall, a map board (blank: the film draws the coasts), shelves of files, one bulb; no flags;
#  - a coast by day at (K0 + 900, 0): the sea, a stone railway viaduct, hills, a lighthouse (the ships and the train are the film's);
#  - a beach at dawn at (K0 + 1500, 0): sand, the sea beyond, a far headland with hills (the landing craft are the film's);
#  - a hilltop by day at (K0 + 2000, 0): dry grass, a low stone wall, a flagpole, the sea far below (the flag is the film's).
# Each place is built only in the look its own cameras are rendered in (the CAM table's fourth value), so no place's far scenery shows in
# another's picture. No body is ever part of a set. No flags or insignia anywhere.
# This far from the origin a position has only 2 mm of precision along x: every close surface takes its texture from its own Generated
# coordinates (tex(..., dims), grain, mottle, the water patches), never from the world position.
import random
rk = random.Random(1943)
K0 = 30000.0
K_PLACES = {}
NIGHT = LOOK == "night"; DAWN = LOOK == "dawn"; DAY = LOOK == "day"
def on(*ids): return any(q["id"] in ids and "plate" not in q and q.get("light", "night") == LOOK for q in RSPEC["shots"])
def lamp(name, kind, loc, energy, col, size=0.3, aim=None, spot=None, blend=0.6):
    L = bpy.data.lights.new(name, kind); L.energy = energy; L.color = hexc(col)[:3]
    if kind == "AREA": L.size = size
    else: L.shadow_soft_size = size
    if spot: L.spot_size = math.radians(spot); L.spot_blend = blend
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    if aim is not None: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
def smooth(o, caps=True):      # (round sides smooth, flat ends flat)
    for p in o.data.polygons: p.use_smooth = (len(p.vertices) <= 4) if caps else True
    return o
def named(name, mat, kind="prop"):
    o = bpy.context.active_object; o.name = name
    if mat is not None: o.data.materials.append(mat)
    OBJ[o.name] = kind; return o
def ball(name, x, y, z, sx, sy, sz, mat, kind="prop", sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1, location=(x, y, z)); o = named(name, mat, kind); o.scale = (sx, sy, sz); return smooth(o, False)
def rock(name, x, y, z, r, sq=0.6, mat=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=(x, y, z)); o = named(name, mat); o.scale = (1.0, rk.uniform(0.7, 1.2), sq)
    o.rotation_euler = (rk.uniform(-0.3, 0.3), rk.uniform(-0.3, 0.3), rk.uniform(0, 3)); return o
def tube(name, x, y, z0, z1, r, mat, verts=24, r2=None, kind="prop"):      # (an upright cylinder or cone frustum)
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r if r2 is None else r2, depth=z1 - z0, location=(x, y, (z0 + z1) / 2)); o = named(name, mat, kind); return smooth(o) if verts > 8 else o
def rod(name, a, b, r, mat, verts=12, r2=None):      # (a round bar from a to b)
    a = Vector(a); b = Vector(b); d = b - a; bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r if r2 is None else r2, depth=d.length, location=(a + b) / 2)
    o = named(name, mat); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); return smooth(o) if verts > 8 else o
def slab(name, c, size, mat, rot=(0, 0, 0), kind="prop"):      # (a box by its centre, size and turn)
    bpy.ops.mesh.primitive_cube_add(size=1, location=c); o = named(name, mat, kind); o.scale = size; o.rotation_euler = rot; return o
def ring(name, c, R, r, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=c, rotation=rot, major_segments=32, minor_segments=10); return smooth(named(name, mat), False)
def quads(name, verts, faces, mat, kind="prop"):      # (a mesh from points, its origin at their middle)
    c = sum((Vector(v) for v in verts), Vector()) / len(verts); me = bpy.data.meshes.new(name); me.from_pydata([tuple(Vector(v) - c) for v in verts], [], faces); me.update()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.location = c; me.materials.append(mat); OBJ[name] = kind; return o
def gable(name, x0, x1, y0, y1, zb, zt, mat, ridge_x=True, kind="prop"):      # (a pitched roof)
    if ridge_x: ym = (y0 + y1) / 2; v = [(x0, y0, zb), (x1, y0, zb), (x1, ym, zt), (x0, ym, zt), (x0, y1, zb), (x1, y1, zb)]
    else: xm = (x0 + x1) / 2; v = [(x0, y0, zb), (x0, y1, zb), (xm, y1, zt), (xm, y0, zt), (x1, y0, zb), (x1, y1, zb)]
    return quads(name, v, [(0, 1, 2, 3), (5, 4, 3, 2), (0, 3, 4), (1, 5, 2)], mat, kind)
def house(name, x, y, z, w, d, h, wall, roof, rot=0.0):      # (a far house: a box and a hipped roof)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + h / 2)); o = named(name, wall); o.scale = (w, d, h); o.rotation_euler = (0, 0, rot)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.71, depth=1, location=(x, y, z + h + 0.9)); r = named(name + " roof", roof); r.scale = (w * 1.06, d * 1.06, 1.8); r.rotation_euler = (0, 0, rot + math.pi / 4)
_MT = {}
def _key(*a): return tuple(tuple(round(v, 3) for v in x) if isinstance(x, (tuple, list)) else x for x in a)
def tex(name, scale=1.0, tint=None, dims=None, nstr=0.8, rough=None):      # (set.py's pbr with each image loaded once; dims: the object's own size, for Generated coordinates in metres)
    key = _key("tex", name, scale, tint, dims, nstr, rough)
    if key in _MT: return _MT[key]
    m = bpy.data.materials.new("mm " + name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links; bsdf = n["Principled BSDF"]
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, scale)
    if dims:
        m0 = n.new("ShaderNodeMapping"); m0.inputs["Scale"].default_value = tuple(dims); m0.inputs["Location"].default_value = tuple(-v / 2 for v in dims); L.new(tc.outputs["Generated"], m0.inputs["Vector"]); L.new(m0.outputs["Vector"], mp.inputs["Vector"])
    else: L.new(tc.outputs["Object"], mp.inputs["Vector"])
    def img(kind, nc):
        t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.join(A, name, f"{name}_{kind}_2k.jpg"), check_existing=True); t.projection = "BOX"; t.projection_blend = 0.25
        if nc: t.image.colorspace_settings.name = "Non-Color"
        L.new(mp.outputs["Vector"], t.inputs["Vector"]); return t
    d = img("diff", False)
    if tint: mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1.0; L.new(d.outputs["Color"], mx.inputs[6]); mx.inputs[7].default_value = hexc(tint); L.new(mx.outputs[2], bsdf.inputs["Base Color"])
    else: L.new(d.outputs["Color"], bsdf.inputs["Base Color"])
    if rough is None: L.new(img("rough", True).outputs["Color"], bsdf.inputs["Roughness"])
    else: bsdf.inputs["Roughness"].default_value = rough
    nm = n.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = nstr; L.new(img("nor_gl", True).outputs["Color"], nm.inputs["Color"]); L.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    _MT[key] = m; return m
def tbox(name, x0, x1, y0, y1, z0, z1, tname, scale=1.0, tint=None, kind="prop", **kw): return box(name, x0, x1, y0, y1, z0, z1, tex(tname, scale, tint, (x1 - x0, y1 - y0, z1 - z0), **kw), kind)
def twotone(name, c1, c2, scl, rough, p0=0.3, p1=0.7, detail=4.0, bump=0.0, bscale=None, metal=0.0):      # (a soft two-tone noise in the object's own coordinates; scl: the Mapping scale)
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links; b = n["Principled BSDF"]
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = tuple(scl); L.new(tc.outputs["Generated"], mp.inputs["Vector"])
    nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.0; nz.inputs["Detail"].default_value = detail; nz.inputs["Roughness"].default_value = 0.6; L.new(mp.outputs["Vector"], nz.inputs["Vector"])
    cr = n.new("ShaderNodeValToRGB"); e = cr.color_ramp.elements; e[0].position = p0; e[0].color = hexc(c1); e[1].position = p1; e[1].color = hexc(c2); L.new(nz.outputs["Fac"], cr.inputs["Fac"]); L.new(cr.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if bump:
        nb = n.new("ShaderNodeTexNoise"); nb.inputs["Scale"].default_value = bscale or 40.0; nb.inputs["Detail"].default_value = 3.0; L.new(mp.outputs["Vector"], nb.inputs["Vector"])
        bm = n.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 1.0; bm.inputs["Distance"].default_value = bump; L.new(nb.outputs["Fac"], bm.inputs["Height"]); L.new(bm.outputs["Normal"], b.inputs["Normal"])
    return m
def grain(c1, c2, dims, axis=0, rough=0.4, fine=24.0):      # (furniture wood: a streaky grain along one axis)
    key = _key("grain", c1, c2, dims, axis, rough, fine)
    if key not in _MT: _MT[key] = twotone("mm wood", c1, c2, [dims[i] * (1.4 if i == axis else fine) for i in range(3)], rough)
    return _MT[key]
def wbox(name, x0, x1, y0, y1, z0, z1, c1, c2, axis=0, kind="prop", rough=0.4): return box(name, x0, x1, y0, y1, z0, z1, grain(c1, c2, (x1 - x0, y1 - y0, z1 - z0), axis, rough), kind)
def mottle(c1, c2, dims, size=0.35, rough=0.9, bump=0.0, bscale=None, detail=4.0):      # (paper, plaster, leather, sand: soft clouds of two near tones, size metres across)
    key = _key("mottle", c1, c2, dims, size, rough, bump, bscale, detail)
    if key not in _MT: _MT[key] = twotone("mm mottle", c1, c2, [max(v, 0.01) / size for v in dims], rough, 0.25, 0.75, detail, bump, bscale)
    return _MT[key]
def mbox(name, x0, x1, y0, y1, z0, z1, c1, c2, kind="prop", **kw): return box(name, x0, x1, y0, y1, z0, z1, mottle(c1, c2, (x1 - x0, y1 - y0, z1 - z0), **kw), kind)
def water_mat(name, deep, lite, rough, dist, dims=None, sx=0.3, s1=1.3, s2=0.18, spec=0.5):      # (water: a dark body colour, two sizes of wave in the bump, long along x)
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links; b = n["Principled BSDF"]
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping")
    if dims: mp.inputs["Scale"].default_value = (dims[0] * sx, dims[1], 1.0); L.new(tc.outputs["Generated"], mp.inputs["Vector"])
    else: mp.inputs["Scale"].default_value = (sx, 1.0, 1.0); L.new(tc.outputs["Object"], mp.inputs["Vector"])
    n1 = n.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = s1; n1.inputs["Detail"].default_value = 5.0; n1.inputs["Roughness"].default_value = 0.6; L.new(mp.outputs["Vector"], n1.inputs["Vector"])
    n2 = n.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = s2; n2.inputs["Detail"].default_value = 2.0; L.new(mp.outputs["Vector"], n2.inputs["Vector"])
    ad = n.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; ad.inputs[1].default_value = 3.0; L.new(n2.outputs["Fac"], ad.inputs[0]); L.new(n1.outputs["Fac"], ad.inputs[2])
    bm = n.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 1.0; bm.inputs["Distance"].default_value = dist; L.new(ad.outputs[0], bm.inputs["Height"]); L.new(bm.outputs["Normal"], b.inputs["Normal"])
    cr = n.new("ShaderNodeValToRGB"); e = cr.color_ramp.elements; e[0].position = 0.35; e[0].color = hexc(deep); e[1].position = 0.72; e[1].color = hexc(lite); L.new(n1.outputs["Fac"], cr.inputs["Fac"]); L.new(cr.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough; b.inputs["IOR"].default_value = 1.33; b.inputs["Specular IOR Level"].default_value = spec
    return m
def wpatch(name, cx, cy, w, d, **kw):      # (the water near a camera: its own plane at z = 0, its waves in its own coordinates)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(cx, cy, 0.0)); o = bpy.context.active_object; o.name = name; o.scale = (w, d, 1); bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(water_mat(name, dims=(w, d, 1.0), **kw)); OBJ[o.name] = "floor"; return o
def frame(name, x0, x1, z0, z1, y0, y1, t, mat, nx=1, nz=1, kind="prop"):      # (a flat frame of bars in an x-z plane, between y0 and y1: its edge t wide, nx by nz openings)
    xs = [x0 + (x1 - x0 - t) * i / nx for i in range(nx + 1)]      # (the uprights run through; each cross bar is cut between them, so no two bars share a face)
    for i, xx in enumerate(xs): box(f"{name} v{i}", xx, xx + t, y0, y1, z0, z1, mat, kind)
    for j in range(nz + 1):
        zz = z0 + (z1 - z0 - t) * j / nz
        for i in range(nx): box(f"{name} h{j} {i}", xs[i] + t, xs[i + 1], y0, y1, zz, zz + t, mat, kind)
DARKM = flat("mm dark metal", "#2c2e34", 0.45, 0.6); BRASS = flat("mm brass", "#c8a24a", 0.3, 0.9); BLACKC = flat("mm blackout", "#121317", 0.95); BAKE = flat("mm bakelite", "#121214", 0.25)
CHROME = flat("mm chrome", "#c8ccd0", 0.2, 1.0); CREAMP = flat("mm cream paint", "#d8cfb4", 0.6); IRON = flat("mm iron", "#22242a", 0.6, 0.5)
MAHO = ("#4a2616", "#6e3a20"); OAK = ("#6a4a2a", "#8e6a40"); DOAK = ("#33241a", "#4c3626")

# ---- the water: one wide plane under every sea place (6 cm under z = 0), and over it a patch at z = 0 wherever a camera comes near ----
WCOL = {"night": ("#03070f", "#0b1830"), "dawn": ("#1d2e3a", "#3a5360"), "day": ("#0c4474", "#2274ad")}[LOOK]
bpy.ops.mesh.primitive_plane_add(size=1, location=(K0 + 700, 0, -0.06)); o = bpy.context.active_object; o.name = "mm sea"; o.scale = (30000, 30000, 1); bpy.ops.object.transform_apply(scale=True)
o.data.materials.append(water_mat("mm sea far", WCOL[0], WCOL[1], 0.22 if DAY else 0.1, 0.4 if DAY else 0.05, None, **({"s1": 0.22, "s2": 0.035} if DAY else {}))); OBJ[o.name] = "floor"

# ==== 1. the sea off Huelva at dawn, (K0, 0): the water at z = 0; the film's briefcase rides it at the origin ====
SEA = K0
if on("sea"):
    wpatch("mm sea near", SEA, 240.0, 600.0, 640.0, deep=WCOL[0], lite=WCOL[1], rough=0.07, dist=0.035)
    SANDF = flat("mm far sand", "#cdbb93", 0.95, 0.0, "#cdbb93", 0.12); PINEF = flat("mm far pine", "#2c3f33", 0.95, 0.0, "#2c3f33", 0.08)
    for k in range(11): ball(f"mm sea dune {k}", SEA - 600 + k * 120 + rk.uniform(-30, 30), 1250 + rk.uniform(-40, 40), -3, rk.uniform(90, 150), 70, rk.uniform(9, 15), SANDF, "prop", 2)      # (the low coast of Huelva, 1.3 km off: dunes, a dark line of pines over them, a few white houses)
    for k in range(34): ball(f"mm sea pines {k}", SEA - 640 + k * 39 + rk.uniform(-12, 12), 1350 + rk.uniform(-30, 30), 6, rk.uniform(22, 40), 26, rk.uniform(12, 19), PINEF, "prop", 2)
    for k in range(7): house(f"mm sea house {k}", SEA - 330 + k * 105 + rk.uniform(-25, 25), 1225 + rk.uniform(-10, 10), 5, rk.uniform(14, 22), 12, rk.uniform(7, 11), flat(f"mm sea white {k}", "#f0e8da", 0.9, 0.0, "#f0e8da", 0.25), flat(f"mm sea roof {k}", "#b8663c", 0.8, 0.0, "#b8663c", 0.15))
    g = ball("mm sea glint", SEA + 30, 8000, 520, 300, 300, 300, flat("mm sea glint mat", "#ff9a50", 0.5, 0.0, "#ff9a50", 3.5), "prop", 3); g.visible_camera = False; g.visible_diffuse = False      # (the sun about to rise behind the coast: seen only in the water, as the glitter path)
K_PLACES["sea"] = [SEA, 0.0, 0.0]

# ==== 2. the map table, (K0 + 100, 0): the table's top at z = 0.8, the paper sheet on it (x -0.62..0.62, y -0.95..0.95); one hanging lamp ====
MAP = K0 + 100
if on("map", "mapC"):
    tbox("mm map floor", MAP - 4, MAP + 4, -4, 4, -0.05, 0.0, "dark_wooden_planks", 1.0, "#e0ccae", "floor")
    for (x0, x1, y0, y1) in ((-4.1, -4, -4, 4), (4, 4.1, -4, 4), (-4, 4, -4.1, -4)): box(f"mm map wall {x0} {y0}", MAP + x0, MAP + x1, y0, y1, 0.0, 4.8, flat(f"mm map wall mat {x0} {y0}", "#5a5444", 0.9), "wall")
    mbox("mm map back wall", MAP - 4, MAP + 4, 3.0, 3.1, 0.0, 4.8, "#77714f", "#878060", "wall", size=0.5); wbox("mm map skirting", MAP - 4, MAP + 4, 2.965, 3.0, 0.0, 0.17, *OAK, 0, "wall")      # (the far wall and its skirting cross the top of the picture)
    mbox("mm map rug", MAP - 2.4, MAP + 2.4, -2.8, 2.96, 0.0, 0.012, "#5c2420", "#742e28", "floor", size=0.35)      # (a rug under the table, lit by the lamp's spill: no part of the picture is black)
    for k, (x0, x1, y0, y1) in enumerate(((-2.2, 2.2, 2.6, 2.74), (-2.2, 2.2, -2.6, -2.46), (-2.2, -2.06, -2.46, 2.6), (2.06, 2.2, -2.46, 2.6))): box(f"mm map rug band {k}", MAP + x0, MAP + x1, y0, y1, 0.012, 0.016, flat(f"mm map rug band mat {k}", "#a8854c", 0.95), "floor")
    for k, (x0, x1, y0, y1) in enumerate(((-1.95, 1.95, 2.42, 2.46), (-1.95, 1.95, -2.34, -2.3), (-1.95, -1.91, -2.3, 2.42), (1.91, 1.95, -2.3, 2.42))): box(f"mm map rug line {k}", MAP + x0, MAP + x1, y0, y1, 0.012, 0.016, flat(f"mm map rug line mat {k}", "#2e3a52", 0.95), "floor")
    box("mm map ceil", MAP - 4.1, MAP + 4.1, -4.1, 4.1, 4.8, 5.0, flat("mm map ceil mat", "#3a3632", 0.9), "wall")
    tbox("mm map table", MAP - 0.86, MAP + 0.86, -1.16, 1.16, 0.74, 0.8, "dark_wooden_planks", 1.3, "#c89a6c")
    wbox("mm map apron", MAP - 0.8, MAP + 0.8, -1.1, 1.1, 0.62, 0.74, *OAK, 1)
    for (lx, ly) in ((-0.74, -1.04), (0.74, -1.04), (-0.74, 1.04), (0.74, 1.04)): wbox(f"mm map leg {lx} {ly}", MAP + lx - 0.05, MAP + lx + 0.05, ly - 0.05, ly + 0.05, 0.0, 0.62, *OAK, 2)
    mbox("mm map sheet", MAP - 0.62, MAP + 0.62, -0.95, 0.95, 0.8, 0.803, "#e2d6b6", "#efe5c8", size=0.5)
    for k, (px, py) in enumerate(((-0.6, -0.93), (0.6, -0.93), (-0.6, 0.93), (0.6, 0.93))): tube(f"mm map pin {k}", MAP + px, py, 0.803, 0.807, 0.008, BRASS, 12)
    # (real things on the table's edges, off the sheet: books, a mug, a ruler, dividers, pencils, a magnifying glass, a tray of wooden tokens, an ink bottle)
    box("mm map book 0", MAP - 0.83, MAP - 0.67, 0.62, 0.86, 0.8, 0.845, flat("mm map book red", "#7a2e28", 0.7)); box("mm map book 1", MAP - 0.82, MAP - 0.68, 0.64, 0.84, 0.845, 0.88, flat("mm map book blue", "#2e4a6a", 0.7))
    box("mm map book pages", MAP - 0.826, MAP - 0.674, 0.615, 0.62, 0.806, 0.84, CREAMP)
    tube("mm map mug", MAP + 0.75, 0.88, 0.8, 0.89, 0.042, flat("mm map enamel", "#e8e4d6", 0.35)); tube("mm map tea", MAP + 0.75, 0.88, 0.882, 0.886, 0.037, flat("mm map tea mat", "#4a2c16", 0.2)); ring("mm map mug rim", (MAP + 0.75, 0.88, 0.89), 0.042, 0.004, flat("mm map rim blue", "#2a3e6a", 0.4))
    slab("mm map ruler", (MAP + 0.74, 0.18, 0.804), (0.034, 0.46, 0.004), flat("mm map boxwood", "#c9a86a", 0.5), (0, 0, math.radians(4)))
    rod("mm map divider a", (MAP + 0.70, -0.62, 0.807), (MAP + 0.745, -0.40, 0.807), 0.005, BRASS, 8, 0.001); rod("mm map divider b", (MAP + 0.79, -0.60, 0.807), (MAP + 0.745, -0.40, 0.807), 0.005, BRASS, 8, 0.001); tube("mm map divider hinge", MAP + 0.745, -0.40, 0.8, 0.818, 0.011, BRASS, 12)
    rod("mm map pencil 0", (MAP - 0.79, -0.30, 0.805), (MAP - 0.71, -0.13, 0.805), 0.004, flat("mm map pencil red", "#b0362a", 0.5), 6); rod("mm map pencil 1", (MAP - 0.76, -0.02, 0.805), (MAP - 0.72, 0.16, 0.805), 0.004, flat("mm map pencil yellow", "#d8a82a", 0.5), 6)
    ring("mm map glass rim", (MAP - 0.75, 0.36, 0.808), 0.055, 0.006, BRASS); tube("mm map glass", MAP - 0.75, 0.36, 0.803, 0.806, 0.052, flat("mm map lens", "#9fb0b4", 0.05)); rod("mm map glass handle", (MAP - 0.75, 0.30, 0.808), (MAP - 0.78, 0.18, 0.808), 0.009, flat("mm map handle", "#3a2618", 0.4), 10)
    wbox("mm map tray", MAP - 0.84, MAP - 0.68, -0.86, -0.56, 0.8, 0.812, *OAK, 1)
    for k, (tx, ty) in enumerate(((-0.81, -0.82), (-0.75, -0.80), (-0.71, -0.74), (-0.80, -0.70), (-0.74, -0.64), (-0.79, -0.61))): slab(f"mm map token {k}", (MAP + tx, ty, 0.826), (0.034, 0.034, 0.028), flat(f"mm map token mat {k}", ["#b03a2e", "#2e5a9a", "#b03a2e", "#d8c9a0", "#2e5a9a", "#b03a2e"][k], 0.6), (0, 0, rk.uniform(0, 1.5)))
    tube("mm map ink", MAP + 0.42, 1.06, 0.8, 0.85, 0.028, flat("mm map ink glass", "#141a2e", 0.1)); tube("mm map ink cork", MAP + 0.42, 1.06, 0.85, 0.866, 0.014, flat("mm map cork", "#a8845a", 0.8), 12)
    box("mm map pencil box", MAP - 0.5, MAP - 0.28, 1.01, 1.1, 0.8, 0.83, flat("mm map tin", "#4a5a4c", 0.4, 0.4))
    tube("mm map lamp shade", MAP, 0.1, 3.0, 3.16, 0.3, flat("mm map shade", "#2c4a3a", 0.5, 0.2), 24, 0.1); tube("mm map lamp cord", MAP, 0.1, 3.16, 4.8, 0.01, DARKM, 8)
    lamp("mm map lamp", "SPOT", (MAP, 0.1, 2.95), 98, "#ffdcae", 0.1, (MAP, 0.0, 0.8), 74, 0.9); lamp("mm map spill", "POINT", (MAP, 0.1, 2.9), 16, "#ffd9a8", 0.12); lamp("mm map fill", "AREA", (MAP - 1.5, -2.5, 3.6), 48, "#b4bccb", 2.5, (MAP, 0.6, 0.0)); lamp("mm map fill 2", "AREA", (MAP + 2.6, -1.2, 3.2), 60, "#c9c2b8", 2.0, (MAP + 1.2, 0.3, 0.0))      # (soft fills from both sides: the floor in the table's own shadow is not black)
K_PLACES["map"] = [MAP, 0.0, 0.8]

# ==== 3. the London office, (K0 + 200, 0): the desk's top at z = 0.78 (x -1..1, y 0.45..1.35); the officers stand behind it at y = 1.65 ====
OFF = K0 + 200
if on("office", "office2", "ward", "deskA", "deskB"):
    WALLP = tex("plastered_wall_02", 0.8, "#a7ae9c"); PANEL = flat("mm off panel", "#4a3424", 0.55)
    tbox("mm off floor", OFF - 3.2, OFF + 3.2, -4, 2.7, -0.05, 0.0, "old_wooden_floor_02", 0.5, "#a08a70", "floor"); box("mm off ceil", OFF - 3.2, OFF + 3.2, -4, 2.7, 3.0, 3.2, flat("mm off ceiling", "#b8b4a4", 0.9), "wall")
    box("mm off rug", OFF - 1.7, OFF + 1.7, -0.3, 2.3, 0.0, 0.012, flat("mm off rug mat", "#5a2a28", 0.95), "floor")
    box("mm off back", OFF - 3.2, OFF + 3.2, 2.6, 2.8, 0.0, 3.0, WALLP, "wall"); box("mm off wainscot", OFF - 3.2, OFF + 3.2, 2.56, 2.6, 0.0, 1.0, PANEL, "wall")
    wbox("mm off chair rail", OFF - 3.2, OFF + 3.2, 2.53, 2.6, 1.0, 1.06, *DOAK, 0, "wall"); wbox("mm off skirting", OFF - 3.2, OFF + 3.2, 2.535, 2.6, 0.0, 0.14, *DOAK, 0, "wall"); wbox("mm off picture rail", OFF - 3.2, OFF + 3.2, 2.565, 2.6, 2.36, 2.41, *DOAK, 0, "wall")
    for k in range(13): xx = OFF - 3.0 + k * 0.5; box(f"mm off stile {k}", xx - 0.04, xx + 0.04, 2.535, 2.56, 0.14, 1.0, flat("mm off stile mat", "#58402c", 0.5), "wall")      # (the panelling's uprights)
    for x in (OFF - 3.3, OFF + 3.2): box(f"mm off end {x:.0f}", x, x + 0.1, -4, 2.7, 0, 3.0, WALLP, "wall")
    box("mm off front", OFF - 3.2, OFF + 3.2, -4.1, -4.0, 0, 3.0, WALLP, "wall")
    # (the desk: a mahogany pedestal desk, its panelled front toward the lens, a deep green leather top with a gilt line)
    wbox("mm off desk top", OFF - 1.0, OFF + 1.0, 0.45, 1.35, 0.72, 0.78, *MAHO, 0, "prop", 0.3)
    box("mm off desk leather", OFF - 0.93, OFF + 0.93, 0.5, 1.3, 0.78, 0.783, mottle("#0f3a26", "#17523a", (1.86, 0.8, 0.003), 0.25, 0.5, 0.0005, 120.0))
    GILT = flat("mm gilt", "#b8963e", 0.35, 0.8)
    for (x0, x1, y0, y1) in ((-0.885, 0.885, 0.542, 0.547), (-0.885, 0.885, 1.253, 1.258), (-0.885, -0.88, 0.542, 1.258), (0.88, 0.885, 0.542, 1.258)): box(f"mm off gilt {x0} {y0}", OFF + x0, OFF + x1, y0, y1, 0.783, 0.7838, GILT)
    wbox("mm off desk body", OFF - 0.96, OFF + 0.96, 0.5, 1.31, 0.08, 0.72, *MAHO, 0); wbox("mm off desk plinth", OFF - 0.98, OFF + 0.98, 0.48, 1.33, 0.0, 0.08, *DOAK, 0)
    for (x0, x1) in ((-0.96, -0.88), (-0.36, -0.28), (0.28, 0.36), (0.88, 0.96)): wbox(f"mm off desk stile {x0}", OFF + x0, OFF + x1, 0.478, 0.5, 0.08, 0.72, *MAHO, 2)
    for (z0, z1) in ((0.08, 0.18), (0.62, 0.72)):
        for (x0, x1) in ((-0.88, -0.36), (-0.28, 0.28), (0.36, 0.88)): wbox(f"mm off desk frail {z0} {x0}", OFF + x0, OFF + x1, 0.478, 0.5, z0, z1, *MAHO, 0)
    # (on the desk, at its two ends, clear of the middle where the film lays its things: a telephone and an ashtray at the right, a tray and an inkstand at the left)
    PX, PY = OFF + 0.8, 1.09
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.135, radius2=0.085, depth=0.085, location=(PX, PY, 0.783 + 0.0425), rotation=(0, 0, math.pi / 4)); named("mm off phone", BAKE)
    for sx in (-1, 1): box(f"mm off cradle {sx}", PX + sx * 0.06 - 0.012, PX + sx * 0.06 + 0.012, PY - 0.03, PY + 0.03, 0.868, 0.9, BAKE)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.014, depth=0.2, vertices=12, location=(PX, PY, 0.912), rotation=(0, math.pi / 2, 0)); smooth(named("mm off handset", BAKE))
    for sx in (-1, 1): tube(f"mm off earpiece {sx}", PX + sx * 0.1, PY, 0.885, 0.925, 0.03, BAKE, 16)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.045, depth=0.012, vertices=24, location=(PX, PY - 0.082, 0.83), rotation=(math.radians(62), 0, 0)); named("mm off dial", flat("mm off dial mat", "#b8b4a8", 0.3, 0.6))
    rod("mm off phone cord", (PX + 0.06, PY + 0.09, 0.79), (OFF + 0.97, 1.33, 0.79), 0.004, BAKE, 6)
    tube("mm off ashtray", OFF + 0.8, 0.66, 0.783, 0.805, 0.06, flat("mm off ash glass", "#5a4a2a", 0.15), 20); rod("mm off pipe stem", (OFF + 0.79, 0.64, 0.812), (OFF + 0.9, 0.7, 0.812), 0.005, BAKE, 8); tube("mm off pipe bowl", OFF + 0.78, 0.635, 0.795, 0.83, 0.016, flat("mm off briar", "#4a2a1a", 0.4), 12)
    wbox("mm off tray", OFF - 0.92, OFF - 0.7, 0.88, 1.2, 0.783, 0.795, *OAK, 1)
    for k, (x0, x1, y0, y1) in enumerate(((-0.92, -0.7, 0.88, 0.89), (-0.92, -0.7, 1.19, 1.2), (-0.92, -0.91, 0.88, 1.2), (-0.71, -0.7, 0.88, 1.2))): wbox(f"mm off tray wall {k}", OFF + x0, OFF + x1, y0, y1, 0.795, 0.83, *OAK, 1)
    box("mm off tray paper", OFF - 0.9, OFF - 0.72, 0.9, 1.18, 0.795, 0.815, flat("mm off paper", "#ddd3b6", 0.9))
    wbox("mm off inkstand", OFF - 0.9, OFF - 0.72, 0.58, 0.72, 0.783, 0.8, *DOAK, 0)
    for sx in (-1, 1): tube(f"mm off ink {sx}", OFF - 0.81 + sx * 0.045, 0.67, 0.8, 0.84, 0.022, flat(f"mm off ink glass {sx}", "#16203a", 0.1), 12); tube(f"mm off ink cap {sx}", OFF - 0.81 + sx * 0.045, 0.67, 0.84, 0.852, 0.014, BRASS, 12)
    rod("mm off pen", (OFF - 0.88, 0.61, 0.806), (OFF - 0.74, 0.62, 0.806), 0.004, flat("mm off pen mat", "#1a1a1e", 0.3), 6)
    # (the back wall: a blacked-out window, its panes taped, heavy curtains; a wall chart; a filing cabinet with a tin hat and a gas-mask box on it)
    WX0, WX1, WZ0, WZ1 = OFF + 1.0, OFF + 2.2, 1.08, 2.42; WFR = grain(*DOAK, (0.06, 0.05, 1.4), 2)
    box("mm off window cloth", WX0, WX1, 2.555, 2.6, WZ0, WZ1, BLACKC); box("mm off window glass", WX0, WX1, 2.53, 2.535, WZ0, WZ1, flat("mm off glass", "#0c1016", 0.04))
    frame("mm off window frame", WX0 - 0.07, WX1 + 0.07, WZ0 - 0.07, WZ1 + 0.07, 2.5, 2.6, 0.07, WFR); frame("mm off window bars", WX0, WX1, WZ0, WZ1, 2.505, 2.555, 0.035, WFR, 2, 3)
    wbox("mm off sill", WX0 - 0.12, WX1 + 0.12, 2.44, 2.6, WZ0 - 0.12, WZ0 - 0.07, *DOAK, 0)
    TAPE = flat("mm off tape", "#cdbf96", 0.8); pw = (WX1 - WX0 - 0.035) / 2; ph = (WZ1 - WZ0 - 0.035) / 3
    for i in range(2):
        for j in range(3):
            cx = WX0 + 0.035 + pw * (i + 0.5) - 0.0175; cz = WZ0 + 0.035 + ph * (j + 0.5) - 0.0175; a = math.atan2(ph - 0.05, pw - 0.05); ln = math.hypot(pw - 0.05, ph - 0.05) - 0.03
            for s in (-1, 1): slab(f"mm off tape {i} {j} {s}", (cx, 2.524, cz), (ln, 0.004, 0.024), TAPE, (0, s * a, 0))
    CURT = flat("mm off curtain", "#4a2c2a", 0.95)
    for sx, x0 in ((-1, WX0 - 0.34), (1, WX1 + 0.08)):
        for k in range(5): tube(f"mm off curtain {sx} {k}", x0 + 0.03 + k * 0.05, 2.47, 0.95, 2.56, 0.034, CURT, 12)
    wbox("mm off pelmet", WX0 - 0.4, WX1 + 0.4, 2.4, 2.6, 2.54, 2.72, *DOAK, 0)
    box("mm off chart", OFF - 1.78, OFF - 0.8, 2.54, 2.56, 1.3, 2.24, flat("mm off chart paper", "#d6cdb0", 0.9))
    for (z0, z1) in ((2.24, 2.28), (1.26, 1.3)): wbox(f"mm off chart rail {z0}", OFF - 1.81, OFF - 0.77, 2.53, 2.57, z0, z1, *OAK, 0)
    for k in range(7):      # (rows of the chart: a thin rule and a coloured bar of its own length; no writing)
        zz = 2.16 - k * 0.12; box(f"mm off chart rule {k}", OFF - 1.72, OFF - 0.86, 2.536, 2.54, zz - 0.045, zz - 0.041, flat("mm off chart ink", "#5a564a", 0.9))
        box(f"mm off chart bar {k}", OFF - 1.55, OFF - 1.55 + rk.uniform(0.2, 0.66), 2.535, 2.54, zz - 0.025, zz + 0.02, flat(f"mm off chart bar mat {k}", ["#9a3a30", "#3a5a8a", "#9a3a30", "#6a7a4a", "#3a5a8a", "#9a3a30", "#6a7a4a"][k], 0.9))
    CAB = flat("mm cabinet", "#7f8c72", 0.45, 0.3); CX0, CX1 = OFF + 2.5, OFF + 3.05
    box("mm off cabinet", CX0, CX1, 2.0, 2.56, 0.0, 1.4, CAB)
    for k in range(4):
        z0 = 0.06 + k * 0.335; box(f"mm off drawer {k}", CX0 + 0.03, CX1 - 0.03, 1.98, 2.0, z0, z0 + 0.3, flat(f"mm drawer {k}", "#8c997e", 0.45, 0.3)); box(f"mm off pull {k}", CX0 + 0.2, CX1 - 0.2, 1.955, 1.98, z0 + 0.1, z0 + 0.125, BRASS)
        box(f"mm off label {k}", CX0 + 0.21, CX1 - 0.21, 1.972, 1.98, z0 + 0.19, z0 + 0.24, CREAMP)
    def tin_hat(nm, x, y, z):      # (a plain steel helmet: a low dome on a wide brim)
        tube(nm + " brim", x, y, z, z + 0.014, 0.165, flat(nm + " mat", "#4c5440", 0.5, 0.4), 28); o = ball(nm, x, y, z + 0.012, 0.125, 0.125, 0.105, flat(nm + " dome", "#4c5440", 0.5, 0.4), "prop", 3)
    tin_hat("mm off helmet", OFF + 2.67, 2.3, 1.4); box("mm off gas box", OFF + 2.84, OFF + 3.0, 2.2, 2.4, 1.4, 1.56, flat("mm off cardboard", "#9a8258", 0.9)); slab("mm off gas string", (OFF + 2.92, 2.3, 1.563), (0.012, 0.21, 0.006), flat("mm off string", "#d8cfa8", 0.9))
    # (the wardrobe at the left: two panelled doors over a drawer, a brass rail on brackets across its front (the film hangs the uniform on it), a tin hat, a hat box and a case on its top; hooks on the wall beside it)
    RX0, RX1, RY = OFF - 3.15, OFF - 2.05, 1.95
    wbox("mm off wardrobe", RX0, RX1, RY, 2.56, 0.1, 1.94, *OAK, 2); wbox("mm off wardrobe plinth", RX0 - 0.02, RX1 + 0.02, RY - 0.02, 2.56, 0.0, 0.1, *DOAK, 0); wbox("mm off wardrobe cornice", RX0 - 0.04, RX1 + 0.04, RY - 0.05, 2.56, 1.94, 2.0, *DOAK, 0)
    WRF = grain("#5a3e22", "#7c5a36", (0.09, 0.02, 1.3), 2)
    for d, (x0, x1) in enumerate(((RX0 + 0.03, OFF - 2.605), (OFF - 2.595, RX1 - 0.03))):      # (each door: a frame of stiles and rails standing 2 cm proud round two sunk panels)
        frame(f"mm off door {d}", x0, x1, 0.56, 1.9, RY - 0.022, RY, 0.09, WRF, 1, 2)
        tube(f"mm off door knob {d}", (x1 - 0.045) if d == 0 else (x0 + 0.045), RY - 0.04, 1.2, 1.24, 0.016, BRASS, 12)
    wbox("mm off drawer front", RX0 + 0.03, RX1 - 0.03, RY - 0.022, RY, 0.14, 0.5, "#5a3e22", "#7c5a36", 0)
    for sx in (-1, 1): box(f"mm off drawer pull {sx}", OFF - 2.6 + sx * 0.3 - 0.06, OFF - 2.6 + sx * 0.3 + 0.06, RY - 0.045, RY - 0.022, 0.31, 0.335, BRASS)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.011, depth=1.04, vertices=16, location=(OFF - 2.6, 1.9, 1.86), rotation=(0, math.pi / 2, 0)); smooth(named("mm off wardrobe rail", BRASS))
    for sx in (-1, 1): rod(f"mm off rail bracket {sx}", (OFF - 2.6 + sx * 0.5, RY, 1.86), (OFF - 2.6 + sx * 0.5, 1.9, 1.86), 0.008, BRASS, 10); ball(f"mm off rail end {sx}", OFF - 2.6 + sx * 0.53, 1.9, 1.86, 0.02, 0.02, 0.02, BRASS, "prop", 2)
    tin_hat("mm off hat", OFF - 2.86, 2.22, 2.0)
    tube("mm off hat box", OFF - 2.4, 2.24, 2.0, 2.2, 0.17, flat("mm off hat box mat", "#b8a888", 0.8), 28); tube("mm off hat box lid", OFF - 2.4, 2.24, 2.2, 2.235, 0.178, flat("mm off hat box lid mat", "#6a3e34", 0.8), 28)
    slab("mm off hooks board", (OFF - 1.8, 2.545, 1.68), (0.44, 0.03, 0.1), grain(*DOAK, (0.44, 0.03, 0.1), 0))
    for k, hx in enumerate((OFF - 1.95, OFF - 1.8, OFF - 1.65)): rod(f"mm off hook {k}", (hx, 2.53, 1.67), (hx, 2.46, 1.69), 0.007, BRASS, 8); ball(f"mm off hook end {k}", hx, 2.455, 1.695, 0.014, 0.014, 0.014, BRASS, "prop", 2)
    KHAKI = flat("mm off khaki", "#7a6e48", 0.95)      # (a gas-mask haversack on the first hook)
    box("mm off satchel", OFF - 2.05, OFF - 1.85, 2.44, 2.53, 1.12, 1.36, KHAKI); box("mm off satchel flap", OFF - 2.055, OFF - 1.845, 2.432, 2.44, 1.24, 1.365, flat("mm off khaki 2", "#6c6140", 0.95))
    for sx in (-1, 1): rod(f"mm off satchel strap {sx}", (OFF - 1.95 + sx * 0.085, 2.485, 1.36), (OFF - 1.95, 2.47, 1.685), 0.008, KHAKI, 6)
    lamp("mm off lamp", "SPOT", (OFF, 0.9, 1.95), 32, "#ffd8a0", 0.06, (OFF, 0.9, 0.78), 118, 0.5)      # (the hanging lamp over the desk: its shade, its cord and its swing are the film's)
    lamp("mm off fill", "AREA", (OFF - 1.2, -3.2, 2.2), 42, "#e6cfae", 3.0, (OFF, 1.6, 1.3)); lamp("mm off bounce", "AREA", (OFF, 0.9, 1.0), 11, "#ffd8a0", 1.6, (OFF, 0.9, 3.0))      # (a dim warm room, not a black one: a soft fill from the side of the lens and the warm bounce of the desk pool up the walls)
    lamp("mm off ward light", "SPOT", (OFF - 0.7, 0.5, 1.7), 85, "#ffcf98", 0.25, (OFF - 2.6, 1.95, 1.25), 62, 0.8)      # (the lamp's warm light reaching the wardrobe from the side)
K_PLACES["office"] = [OFF, 0.0, 0.0]; K_PLACES["desk"] = [OFF, 0.9, 0.78]
# ---- the signals table, (K0 + 240, 0): a table against a painted brick wall, the teleprinter on it (its tape is the film's) ----
TE = K0 + 240
if on("tele"):
    tbox("mm te floor", TE - 3, TE + 3, -3, 1.3, -0.05, 0.0, "dark_wooden_planks", 1.0, "#8a7a6a", "floor"); tbox("mm te wall", TE - 3, TE + 3, 1.2, 1.4, 0.0, 3.2, "castle_brick_02_white", 0.5, "#d2ccb6", "wall")
    for (x0, x1, y0, y1) in ((-3.1, -3, -3, 1.3), (3, 3.1, -3, 1.3), (-3, 3, -3.1, -3)): box(f"mm te side {x0} {y0}", TE + x0, TE + x1, y0, y1, 0.0, 3.2, flat(f"mm te side mat {x0} {y0}", "#6a6a60", 0.9), "wall")
    box("mm te ceil", TE - 3.1, TE + 3.1, -3.1, 1.4, 3.2, 3.4, flat("mm te ceil mat", "#6a6a60", 0.9), "wall")
    tbox("mm te table", TE - 0.95, TE + 0.95, -0.95, 1.15, 0.74, 0.8, "dark_wooden_planks", 1.4, "#c49a70")
    for (lx, ly) in ((-0.87, -0.87), (0.87, -0.87), (-0.87, 1.07), (0.87, 1.07)): wbox(f"mm te leg {lx} {ly}", TE + lx - 0.04, TE + lx + 0.04, ly - 0.04, ly + 0.04, 0.0, 0.74, *DOAK, 2)
    TGREEN = flat("mm te green", "#3d5a4a", 0.5, 0.3); TBLACK = flat("mm te black", "#1c1e20", 0.35, 0.4)
    box("mm te base", TE - 0.38, TE + 0.38, 0.4, 1.12, 0.8, 0.83, TBLACK); box("mm te body", TE - 0.34, TE + 0.34, 0.6, 1.1, 0.83, 1.0, TGREEN)
    box("mm te hood", TE - 0.27, TE + 0.27, 0.74, 1.06, 1.0, 1.13, TBLACK); box("mm te hood glass", TE - 0.2, TE + 0.2, 0.8, 1.0, 1.13, 1.134, flat("mm te glass", "#1a2a2e", 0.05))
    box("mm te slot", TE - 0.11, TE + 0.11, 0.588, 0.6, 0.93, 0.95, flat("mm te slot mat", "#050506", 0.9)); frame("mm te slot rim", TE - 0.125, TE + 0.125, 0.915, 0.965, 0.58, 0.6, 0.012, CHROME)
    slab("mm te slot lip", (TE, 0.565, 0.918), (0.24, 0.05, 0.006), CHROME, (math.radians(-20), 0, 0))
    bpy.ops.mesh.primitive_cylinder_add(radius=0.036, depth=0.5, vertices=24, location=(TE, 0.68, 1.055), rotation=(0, math.pi / 2, 0)); smooth(named("mm te platen", flat("mm te rubber", "#101012", 0.6)))
    for sx in (-1, 1):
        box(f"mm te cheek {sx}", TE + sx * 0.265 - 0.012, TE + sx * 0.265 + 0.012, 0.63, 0.74, 1.0, 1.1, TGREEN)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.04, depth=0.04, vertices=20, location=(TE + sx * 0.3, 0.68, 1.055), rotation=(0, math.pi / 2, 0)); smooth(named(f"mm te knob {sx}", CHROME))
        tube(f"mm te spool {sx}", TE + sx * 0.15, 0.93, 1.134, 1.155, 0.04, flat(f"mm te ribbon {sx}", "#5a1e1e", 0.6), 20)
    box("mm te plate", TE - 0.07, TE + 0.07, 0.734, 0.74, 1.03, 1.07, BRASS)
    box("mm te keyboard", TE - 0.31, TE + 0.31, 0.42, 0.6, 0.83, 0.87, TBLACK)
    KEY = flat("mm te key", "#d8d2c0", 0.4)
    for j in range(3):
        for i in range(10): tube(f"mm te key {j} {i}", TE - 0.27 + i * 0.058 + j * 0.014, 0.455 + j * 0.046, 0.87, 0.884 + j * 0.008, 0.017, KEY, 14)
    box("mm te space bar", TE - 0.13, TE + 0.13, 0.425, 0.44, 0.87, 0.882, KEY)
    tube("mm te reel stand", TE - 0.56, 0.9, 0.8, 0.812, 0.09, TBLACK, 24); tube("mm te reel", TE - 0.56, 0.9, 0.812, 0.832, 0.115, flat("mm te tape", "#e2d8ba", 0.9), 32); tube("mm te reel hub", TE - 0.56, 0.9, 0.832, 0.85, 0.025, BRASS, 16)
    slab("mm te tape run", (TE - 0.395, 0.9, 0.86), (0.13, 0.017, 0.002), flat("mm te tape 2", "#e2d8ba", 0.9), (0, math.radians(-28), 0))
    box("mm te junction", TE + 0.18, TE + 0.38, 1.17, 1.2, 1.25, 1.45, TBLACK, "wall"); rod("mm te conduit", (TE + 0.28, 1.185, 1.45), (TE + 0.28, 1.185, 3.2), 0.012, DARKM, 10); rod("mm te cable", (TE + 0.28, 1.17, 1.25), (TE + 0.2, 1.1, 0.95), 0.007, TBLACK, 8)
    # (a goose-neck lamp at the table's back right, lit: the one light)
    LB = Vector((TE + 0.6, 0.98, 0.8)); LS = Vector((TE + 0.44, 0.74, 1.42)); LAIM = Vector((TE + 0.02, 0.3, 0.8)); ld = (LAIM - LS).normalized()
    tube("mm te lamp base", LB.x, LB.y, 0.8, 0.825, 0.085, TBLACK, 24); rod("mm te lamp stem", LB + Vector((0, 0, 0.02)), LB + Vector((0, 0, 0.5)), 0.008, CHROME, 10); rod("mm te lamp neck", LB + Vector((0, 0, 0.5)), LS - ld * 0.1, 0.008, CHROME, 10)
    rod("mm te lamp shade", LS - ld * 0.11, LS + ld * 0.05, 0.035, TBLACK, 24, 0.1)
    lamp("mm te lamp", "SPOT", LS + ld * 0.075, 150, "#ffdcae", 0.03, LAIM, 112, 0.6); lamp("mm te fill", "AREA", (TE - 1.2, -2.0, 2.4), 26, "#93a6cc", 2.5, (TE, 0.4, 0.9))
K_PLACES["tele"] = [TE, 0.35, 0.8]

# ==== 4. a London street at night, (K0 + 300, 0): the front at y = 0.6, the doorway x -0.55..0.55 with one step (its top at z = 0.18) ====
STR = K0 + 300
if on("street"):
    box("mm st pave", STR - 12, STR + 12, -9, 0.6, -0.08, 0.0, tex("rock_tile_floor", 0.42, "#868c98", (24, 9.6, 0.08), 1.0, 0.14), "floor")      # (wet flagstones)
    BRK = dict(tname="medieval_red_brick", scale=0.45, tint="#a8705c")
    for (x0, x1, z0, z1) in ((-12, -0.55, 0, 7), (0.55, 12, 0, 7), (-0.55, 0.55, 2.25, 7)): tbox(f"mm st wall {x0} {z0}", STR + x0, STR + x1, 0.6, 0.9, z0, z1, kind="wall", **BRK)
    STONE1, STONE2 = "#8f8a7c", "#a9a496"
    for sx in (-1, 1):      # (the stone door case: a pilaster on a plinth block each side, the reveal lined in stone)
        mbox(f"mm st jamb {sx}", STR + sx * 0.635 - 0.085, STR + sx * 0.635 + 0.085, 0.54, 0.6, 0.0, 2.3, STONE1, STONE2, size=0.3, bump=0.003, bscale=60.0)
        mbox(f"mm st plinth {sx}", STR + sx * 0.635 - 0.11, STR + sx * 0.635 + 0.11, 0.515, 0.6, 0.0, 0.3, STONE1, STONE2, size=0.3, bump=0.003, bscale=60.0)
        mbox(f"mm st reveal {sx}", STR + sx * 0.535 - 0.015, STR + sx * 0.535 + 0.015, 0.6, 0.93, 0.18, 2.25, STONE1, STONE2, size=0.3)
    mbox("mm st lintel", STR - 0.8, STR + 0.8, 0.5, 0.6, 2.25, 2.48, STONE1, STONE2, size=0.3)
    mbox("mm st step", STR - 0.75, STR + 0.75, 0.22, 0.93, 0.0, 0.18, "#9a9588", "#b4af9f", "floor", size=0.25, bump=0.004, bscale=50.0, rough=0.55)
    DGREEN = flat("mm st door paint", "#1f4a3a", 0.22); DGREEN2 = flat("mm st door paint 2", "#255644", 0.22)
    box("mm st door", STR - 0.52, STR + 0.52, 0.93, 0.98, 0.18, 2.25, DGREEN, "wall")
    for (x0, x1) in ((-0.52, -0.4), (0.4, 0.52)): box(f"mm st stile {x0}", STR + x0, STR + x1, 0.905, 0.93, 0.18, 2.25, DGREEN2)      # (stiles, rails and a middle upright, 2.5 cm proud of the sunk panels)
    for (z0, z1) in ((0.18, 0.42), (0.84, 1.1), (1.56, 1.7), (2.12, 2.25)): box(f"mm st rail {z0}", STR - 0.4, STR + 0.4, 0.905, 0.93, z0, z1, DGREEN2)
    for (z0, z1) in ((0.42, 0.84), (1.1, 1.56), (1.7, 2.12)): box(f"mm st muntin {z0}", STR - 0.05, STR + 0.05, 0.905, 0.93, z0, z1, DGREEN2)
    box("mm st letter plate", STR - 0.13, STR + 0.13, 0.893, 0.905, 0.925, 1.0, BRASS); box("mm st letter slot", STR - 0.1, STR + 0.1, 0.889, 0.893, 0.952, 0.972, flat("mm st slot dark", "#0a0a0a", 0.6))
    rod("mm st knob rose", (STR - 0.29, 0.905, 1.0), (STR - 0.29, 0.893, 1.0), 0.045, BRASS, 20); rod("mm st knob stem", (STR - 0.29, 0.895, 1.0), (STR - 0.29, 0.86, 1.0), 0.012, BRASS, 10); ball("mm st knob", STR - 0.29, 0.845, 1.0, 0.04, 0.03, 0.04, BRASS, "prop", 3)
    box("mm st threshold", STR - 0.52, STR + 0.52, 0.9, 0.93, 0.18, 0.195, BRASS)
    for wx in (-2.9, 1.7):      # (a sash window each side, blacked out)
        box(f"mm st window {wx}", STR + wx, STR + wx + 1.1, 0.585, 0.62, 1.0, 2.3, flat(f"mm st glass {wx}", "#0c1016", 0.08)); frame(f"mm st wframe {wx}", STR + wx - 0.05, STR + wx + 1.15, 0.95, 2.35, 0.55, 0.6, 0.06, CREAMP, 2, 2)
        mbox(f"mm st sill {wx}", STR + wx - 0.1, STR + wx + 1.2, 0.5, 0.62, 0.88, 0.95, STONE1, STONE2, size=0.3)
    tube("mm st puddle", STR + 0.3, 0.0, 0.0, 0.003, 1.0, flat("mm st puddle mat", "#06080c", 0.01), 40).scale = (0.27, 0.11, 1.0)
    LPX, LPY = STR - 1.3, -1.15      # (the hooded street lamp, off the picture's left: its pool falls on the step)
    tube("mm st post", LPX, LPY, 0.0, 3.2, 0.05, IRON, 16); tube("mm st post foot", LPX, LPY, 0.0, 0.6, 0.1, IRON, 16, 0.06)
    box("mm st lantern", LPX - 0.15, LPX + 0.15, LPY - 0.15, LPY + 0.15, 3.2, 3.5, flat("mm st lantern glass", "#fff0c8", 0.3, 0.0, "#ffd89a", 4.0)); tube("mm st hood", LPX, LPY, 3.42, 3.62, 0.34, IRON, 4, 0.05)
    lamp("mm st lamp", "SPOT", (LPX, LPY, 3.12), 640, "#ffd29a", 0.08, (STR + 0.05, 0.45, 0.15), 34, 0.7); lamp("mm st moon", "AREA", (STR + 4, -6, 5), 180, "#7f96d8", 5.0, (STR, 0.5, 0.6))
K_PLACES["street"] = [STR, 0.42, 0.18]

# ==== 5. the night sea, (K0 + 400, 0): the film's submarine surfaces at the origin, its length along x; a dark far coast with a few lights ====
SUB = K0 + 400
def path_mat(name, col, estr, low, hcut=4.4):      # (a glow over clear: it lights only for a lens lower (low) or higher than hcut metres over the water, and is nothing to any other)
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links; n.remove(n["Principled BSDF"])
    ge = n.new("ShaderNodeNewGeometry"); cd = n.new("ShaderNodeCameraData"); sp = n.new("ShaderNodeSeparateXYZ"); L.new(ge.outputs["Incoming"], sp.inputs[0])
    hm = n.new("ShaderNodeMath"); hm.operation = "MULTIPLY"; L.new(sp.outputs["Z"], hm.inputs[0]); L.new(cd.outputs["View Distance"], hm.inputs[1])      # (the lens' height over this point)
    cp = n.new("ShaderNodeMath"); cp.operation = "LESS_THAN" if low else "GREATER_THAN"; cp.inputs[1].default_value = hcut; L.new(hm.outputs[0], cp.inputs[0])
    st = n.new("ShaderNodeMath"); st.operation = "MULTIPLY"; st.inputs[1].default_value = estr; L.new(cp.outputs[0], st.inputs[0])
    em = n.new("ShaderNodeEmission"); em.inputs["Color"].default_value = hexc(col); L.new(st.outputs[0], em.inputs["Strength"]); tr = n.new("ShaderNodeBsdfTransparent"); ad = n.new("ShaderNodeAddShader")
    L.new(tr.outputs[0], ad.inputs[0]); L.new(em.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], n["Material Output"].inputs["Surface"]); return m
if on("seaN", "tower"):
    wpatch("mm n near", SUB, 230.0, 640.0, 620.0, deep=WCOL[0], lite=WCOL[1], rough=0.06, dist=0.06, s1=0.9, s2=0.12)
    for k in range(12): ball(f"mm n coast {k}", SUB - 1100 + k * 200 + rk.uniform(-40, 40), 2150 + rk.uniform(-80, 80), -8, rk.uniform(150, 260), 120, rk.uniform(22, 50), flat(f"mm n coast mat {k}", "#070b14", 0.95), "prop", 2)
    for k, dx in enumerate((-560, -470, -395, -300, -255, 262, 330, 415, 500, 570)):      # (a few warm lights on the far shore, before the hills, none behind where the conning tower is drawn)
        lx = SUB + dx + rk.uniform(-12, 12); lz = 3 + rk.uniform(0, 12)
        o = box(f"mm n light {k}", lx, lx + 3.5, 1930, 1932, lz, lz + 3, flat(f"mm n light mat {k}", "#ffd89a", 0.4, 0.0, "#ffc878", 60.0)); o.visible_glossy = False      # (the dot the lens sees)
        for tag, cam0, fpx, low in (("a", Vector((SUB, -25.7, 3.85)), 2240.0, True), ("b", Vector((SUB - 1.08, -5.09, 4.91)), 4000.0, False)):
            # (its reflection, laid on the water along that lens' line of sight as a few short dashes, dimmer toward us, each a few px wide: the real mirror image ran a quarter of the picture down the water as a hard white pole.
            #  Set a is seen only from the night sea's lens (3.85 m over the water), set b only from the tower's (4.91 m))
            u = Vector((lx + 1.75 - cam0.x, 1931 - cam0.y, 0.0)).normalized(); nn = Vector((u.y, -u.x, 0.0)); c0 = Vector((cam0.x, cam0.y, 0.03)); sc_ = fpx / 2240.0
            for j, (p0, p1) in enumerate(((4, 10), (13, 20), (25, 33), (40, 48), (57, 64), (73, 79))):
                d0 = cam0.z * fpx / (p1 * sc_); d1 = cam0.z * fpx / (p0 * sc_); wpx = rk.uniform(2.2, 3.6) * sc_; jt = rk.uniform(-0.8, 0.8) * sc_; a0 = c0 + u * d0 + nn * (jt * d0 / fpx); a1 = c0 + u * d1 + nn * (jt * d1 / fpx); w0 = wpx * d0 / fpx / 2; w1 = wpx * d1 / fpx / 2
                o = quads(f"mm n light path {tag} {k} {j}", [a0 - nn * w0, a0 + nn * w0, a1 + nn * w1, a1 - nn * w1], [(0, 1, 2, 3)], path_mat(f"mm n light path mat {tag} {k} {j}", "#ffc070", 0.085 * (1.0 - j / 6.5) * rk.uniform(0.7, 1.0), low)); o.visible_glossy = False; o.visible_diffuse = False; o.visible_shadow = False
    ball("mm n moon", SUB + 1004, 6000, 1863, 52, 52, 52, flat("mm n moon mat", "#f4eed8", 0.5, 0.0, "#f1ecd8", 5.0), "prop", 3)      # (a small moon, 9.5 degrees right of the tower and 17 degrees up: its path lies on the water under it, clear of the tower)
K_PLACES["subsea"] = [SUB, 0.0, 0.0]

# ==== 6. the quay at Huelva, morning, (K0 + 500, 0): the water toward -y; the quay's face at y = 0, its top at z = 1.3 ====
QUAY = K0 + 500
if on("quay"):
    wpatch("mm q water", QUAY, -79.4, 240.0, 160.0, deep=WCOL[0], lite=WCOL[1], rough=0.06, dist=0.012, s1=2.2, s2=0.5)
    QS1, QS2 = "#a59c88", "#c4bca6"
    box("mm q quay", QUAY - 120, QUAY + 120, 0.54, 60, -3.0, 1.3, tex("cobblestone_square", 0.7, "#d8cdb6", (240, 59.46, 4.3)), "floor")
    for j in range(4):      # (the face: courses of big dressed blocks, each its own tone, a dark wet band at the waterline)
        z0 = -0.3 + j * 0.36; x = QUAY - 7.0 + (0.45 if j % 2 else 0.0)
        while x < QUAY + 7.0:
            w = rk.uniform(0.75, 1.25); t = rk.uniform(0.0, 1.0); c1 = "#6a6a58" if j == 0 else ["#7c7462", "#877e6a", "#928974"][int(t * 2.99)]; c2 = "#84826c" if j == 0 else ["#9c947e", "#a69d86", "#b2a992"][int(t * 2.99)]
            mbox(f"mm q block {j} {x:.2f}", x + 0.012, x + w - 0.012, -0.02 - rk.uniform(0.0, 0.02), 0.1, z0 + 0.012, z0 + 0.348, c1, c2, "floor", size=0.25, bump=0.004, bscale=45.0); x += w
    box("mm q joint", QUAY - 120, QUAY + 120, 0.0, 0.54, -3.0, 1.14, flat("mm q joint mat", "#4a4638", 0.95), "floor")
    box("mm q weed", QUAY - 7.2, QUAY + 7.2, -0.045, 0.0, -0.3, 0.07, flat("mm q weed mat", "#3a4630", 0.5), "floor")
    x = QUAY - 7.2
    while x < QUAY + 7.2: w = rk.uniform(1.0, 1.5); mbox(f"mm q cope {x:.2f}", x + 0.01, x + w - 0.01, -0.07, 0.52, 1.14, 1.3, "#a39b86", "#bdb59e", "floor", size=0.3, bump=0.003, bscale=45.0); x += w      # (the coping stones)
    ring("mm q ring", (QUAY + 0.76, -0.05, 0.78), 0.09, 0.014, IRON, (0, math.radians(90), math.radians(90))); box("mm q ring plate", QUAY + 0.71, QUAY + 0.81, -0.04, -0.02, 0.84, 0.94, IRON)
    for k, bx in enumerate((-6.4, -2.6, 2.5, 6.2)): tube(f"mm q bollard {k}", QUAY + bx, 0.26, 1.3, 1.68, 0.12, IRON, 20, 0.1); tube(f"mm q bollard cap {k}", QUAY + bx, 0.26, 1.68, 1.76, 0.17, IRON, 20, 0.13)
    WHITE = flat("mm q white", "#efe9dc", 0.9); TILE = tex("clay_roof_tiles_02", 0.3, "#d08a66")
    def qhouse(nm, x0, x1, yf, h, dado, doorc, shutc, two, dx=None):      # (a whitewashed house: a painted dado, a door, shuttered windows, a tiled roof with its ridge along the quay, a chimney)
        z = 1.3; dp = 6.5; box(nm, x0, x1, yf, yf + dp, 1.3, z + h, WHITE); box(nm + " dado", x0 - 0.01, x1 + 0.01, yf - 0.03, yf + 0.1, 1.3, z + 0.85, flat(nm + " dado mat", dado, 0.9))
        gable(nm + " roof", x0 - 0.2, x1 + 0.2, yf - 0.45, yf + dp + 0.45, z + h, z + h + 1.5, TILE); box(nm + " eaves", x0 - 0.1, x1 + 0.1, yf - 0.3, yf + 0.02, z + h - 0.12, z + h, flat(nm + " eaves mat", "#d8d0c0", 0.9))
        box(nm + " chimney", x0 + 0.5, x0 + 1.05, yf + 2.2, yf + 2.75, z + h + 0.6, z + h + 2.1, WHITE); box(nm + " chimney cap", x0 + 0.44, x0 + 1.11, yf + 2.14, yf + 2.81, z + h + 2.1, z + h + 2.2, flat(nm + " cap mat", "#b8663c", 0.8))
        dx = (x0 + x1) / 2 if dx is None else dx; DM = flat(nm + " door mat", doorc, 0.6); SM = flat(nm + " shutter mat", shutc, 0.7); DARK = flat(nm + " dark", "#1c1a18", 0.8)
        box(nm + " door", dx - 0.5, dx + 0.5, yf - 0.05, yf + 0.02, z, z + 2.1, DM); frame(nm + " door case", dx - 0.62, dx + 0.62, z - 0.02, z + 2.24, yf - 0.07, yf + 0.02, 0.12, flat(nm + " case mat", "#cfc6b2", 0.9))
        def win(wx, wz, ww=0.9, wh=1.25):
            box(f"{nm} win {wx:.1f} {wz:.1f}", wx - ww / 2, wx + ww / 2, yf - 0.03, yf + 0.02, wz, wz + wh, DARK)
            for s in (-1, 1): box(f"{nm} shut {wx:.1f} {wz:.1f} {s}", wx + s * (ww / 2 + 0.24) - 0.23, wx + s * (ww / 2 + 0.24) + 0.23, yf - 0.07, yf - 0.02, wz - 0.03, wz + wh + 0.03, SM)
            for s in (-1, 1):
                for q in range(5): box(f"{nm} slat {wx:.1f} {wz:.1f} {s} {q}", wx + s * (ww / 2 + 0.24) - 0.19, wx + s * (ww / 2 + 0.24) + 0.19, yf - 0.085, yf - 0.07, wz + 0.1 + q * 0.24, wz + 0.2 + q * 0.24, SM)
            box(f"{nm} sill {wx:.1f} {wz:.1f}", wx - ww / 2 - 0.08, wx + ww / 2 + 0.08, yf - 0.12, yf + 0.02, wz - 0.08, wz, flat(nm + " sill mat", "#cfc6b2", 0.9))
        for wx in ((x0 + dx - 0.5) / 2, (x1 + dx + 0.5) / 2):
            if abs(wx - dx) > 1.25: win(wx, z + 0.95)
        if two:
            for wx in (x0 + (x1 - x0) * 0.27, x0 + (x1 - x0) * 0.73): win(wx, z + 3.25)
            bx = x0 + (x1 - x0) * 0.73; box(nm + " balcony", bx - 0.75, bx + 0.75, yf - 0.5, yf, z + 3.1, z + 3.2, flat(nm + " balcony mat", "#bfb6a2", 0.9)); frame(nm + " rail", bx - 0.75, bx + 0.75, z + 3.2, z + 4.05, yf - 0.5, yf - 0.47, 0.035, IRON, 8, 1)
    qhouse("mm q house a", QUAY - 10.2, QUAY - 5.9, 15.4, 5.6, "#c9a45c", "#2f5a4a", "#2f6a4e", True)
    qhouse("mm q house b", QUAY - 5.9, QUAY - 1.9, 14.6, 5.2, "#5f86a8", "#3a4a6a", "#3a5a8a", True, QUAY - 4.9)
    qhouse("mm q house c", QUAY - 1.9, QUAY + 1.5, 15.2, 3.0, "#c9a45c", "#5a3a22", "#7a4a2e", False, QUAY - 0.9)
    qhouse("mm q house d", QUAY + 1.5, QUAY + 5.6, 14.4, 5.4, "#9a9a8c", "#2f5a4a", "#2f6a4e", True, QUAY + 2.6)
    qhouse("mm q house e", QUAY + 6.4, QUAY + 10.8, 15.0, 4.6, "#5f86a8", "#5a3a22", "#3a5a8a", True)
    for k in range(6): qx = QUAY - 16 + k * 6.6; box(f"mm q back {k}", qx, qx + 6.0, 27, 34, 1.3, 6.5 + (k % 3) * 1.2, WHITE); gable(f"mm q back roof {k}", qx - 0.2, qx + 6.2, 26.6, 34.4, 6.5 + (k % 3) * 1.2, 8.2 + (k % 3) * 1.2, TILE)      # (a second row of houses up the street behind)
    TX, TY = QUAY + 1.2, 24.0      # (the church tower: white, a belfry with dark arched openings, a tiled cap)
    TH = 10.6
    box("mm q tower", TX - 1.9, TX + 1.9, TY, TY + 3.8, 1.3, TH, WHITE); box("mm q tower band", TX - 2.0, TX + 2.0, TY - 0.1, TY + 3.9, TH - 3.5, TH - 3.2, flat("mm q band mat", "#d2c8b0", 0.9)); box("mm q tower cornice", TX - 2.05, TX + 2.05, TY - 0.15, TY + 3.95, TH, TH + 0.3, flat("mm q band mat 2", "#d2c8b0", 0.9))
    for sx in (-1, 1):
        box(f"mm q belfry {sx}", TX + sx * 0.8 - 0.42, TX + sx * 0.8 + 0.42, TY - 0.03, TY + 0.1, TH - 2.7, TH - 1.1, flat(f"mm q belfry dark {sx}", "#2a2622", 0.9))
        bpy.ops.mesh.primitive_cylinder_add(radius=0.42, depth=0.13, vertices=24, location=(TX + sx * 0.8, TY + 0.035, TH - 1.1), rotation=(math.pi / 2, 0, 0)); named(f"mm q belfry arch {sx}", flat(f"mm q belfry dark 2 {sx}", "#2a2622", 0.9))
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=2.95, radius2=0.0, depth=2.6, location=(TX, TY + 1.9, TH + 1.6), rotation=(0, 0, math.pi / 4)); named("mm q tower roof", TILE); ball("mm q tower finial", TX, TY + 1.9, TH + 3.0, 0.16, 0.16, 0.16, IRON, "prop", 2)
    # (on the quay behind where the three stand: crates, a heap of net with cork floats, barrels, baskets, a coil of rope)
    CRT = tex("rough_wood", 1.6, "#d8b488")
    for k, (cx, cy, s, cz) in enumerate(((-0.75, 4.4, 0.8, 1.3), (-0.05, 4.8, 0.62, 1.3), (-0.7, 4.45, 0.55, 2.1), (-2.6, 5.5, 0.7, 1.3), (3.3, 5.2, 0.75, 1.3))): slab(f"mm q crate {k}", (QUAY + cx, cy, cz + s / 2), (s, s, s), CRT, (0, 0, rk.uniform(-0.25, 0.25)))
    NETC = flat("mm q net", "#5a5236", 0.95); o = ball("mm q net heap", QUAY + 1.1, 4.3, 1.3, 0.75, 0.55, 0.42, NETC, "prop", 3); wf = ball("mm q net mesh", QUAY + 1.1, 4.3, 1.3, 0.78, 0.58, 0.45, flat("mm q net cord", "#8a7e56", 0.95), "prop", 3); md = wf.modifiers.new("net", "WIREFRAME"); md.thickness = 0.012
    for k in range(7): a = k * 0.9; ball(f"mm q float {k}", QUAY + 1.1 + 0.6 * math.cos(a), 4.3 - 0.38 + 0.1 * math.sin(a * 2), 1.4 + 0.2 * abs(math.sin(a * 1.7)), 0.06, 0.06, 0.045, flat(f"mm q cork {k}", "#b8733a", 0.8), "prop", 2)
    for k, (bx, by) in enumerate(((1.95, 5.0), (-1.75, 5.0))): tube(f"mm q barrel {k}", QUAY + bx, by, 1.3, 2.15, 0.3, tex("rough_wood", 1.4, "#b08a5c"), 20, 0.3); ring(f"mm q hoop a {k}", (QUAY + bx, by, 1.5), 0.305, 0.012, IRON); ring(f"mm q hoop b {k}", (QUAY + bx, by, 1.95), 0.305, 0.012, IRON)
    for k in range(3): ring(f"mm q rope {k}", (QUAY + 0.5, 2.9, 1.34 + k * 0.045), 0.2 - k * 0.012, 0.024, flat(f"mm q rope mat {k}", "#b8a070", 0.95))
    if DAWN: lamp("mm q sun", "SPOT", (QUAY - 70, -120, 34), 2.0e6, "#ffd9b0", 1.2, (QUAY, 12, 3), 16, 0.3)      # (the low morning sun on the fronts, from over the water behind the lens)
K_PLACES["quay"] = [QUAY, 1.2, 1.3]

# ==== 7. a shuttered room, (K0 + 600, 0): the desk's top at z = 0.78 (x -0.9..0.9, y 0.9..1.5); the man stands behind it at y = 1.85 ====
ROOM = K0 + 600
if on("room"):
    OCHRE = tex("plastered_wall_02", 0.9, "#c79c56"); SX0, SX1, SZ0, SZ1 = ROOM - 1.12, ROOM - 0.3, 0.9, 2.32
    tbox("mm r floor", ROOM - 3, ROOM + 3, -3.5, 2.5, -0.05, 0.0, "rock_tile_floor", 0.5, "#b06a48", "floor"); box("mm r ceil", ROOM - 3, ROOM + 3, -3.6, 2.6, 2.9, 3.1, flat("mm r ceiling", "#a89a80", 0.9), "wall")
    for (x0, x1, z0, z1) in ((ROOM - 3, SX0, 0, 2.9), (SX1, ROOM + 3, 0, 2.9), (SX0, SX1, 0, SZ0), (SX0, SX1, SZ1, 2.9)): box(f"mm r back {x0:.1f} {z0}", x0, x1, 2.4, 2.6, z0, z1, OCHRE, "wall")
    for x in (ROOM - 3.1, ROOM + 3.0): box(f"mm r end {x:.0f}", x, x + 0.1, -3.6, 2.6, 0, 2.9, OCHRE, "wall")
    box("mm r front", ROOM - 3, ROOM + 3, -3.6, -3.5, 0, 2.9, OCHRE, "wall"); box("mm r dado", ROOM - 3, ROOM + 3, 2.385, 2.4, 0.0, 0.85, flat("mm r dado mat", "#7a5a34", 0.85), "wall")
    box("mm r day", SX0 - 0.3, SX1 + 0.3, 2.72, 2.76, SZ0 - 0.3, SZ1 + 0.3, flat("mm r day mat", "#fff2d0", 0.5, 0.0, "#ffdc9a", 5.0)); box("mm r hood", SX0 - 0.4, SX1 + 0.4, 2.6, 2.9, SZ1 + 0.3, SZ1 + 0.4, BLACKC); box("mm r hood b", SX0 - 0.4, SX1 + 0.4, 2.76, 2.86, SZ0 - 0.4, SZ1 + 0.4, BLACKC)      # (the day outside, seen only through the shutter's gaps)
    for sx in (-1, 1): box(f"mm r hood side {sx}", (SX0 + SX1) / 2 + sx * 0.76 - 0.05, (SX0 + SX1) / 2 + sx * 0.76 + 0.05, 2.6, 2.86, SZ0 - 0.4, SZ1 + 0.4, BLACKC)
    box("mm r hood low", SX0 - 0.4, SX1 + 0.4, 2.6, 2.9, SZ0 - 0.4, SZ0 - 0.3, BLACKC)
    SHUT = flat("mm r shutter", "#3f6248", 0.6); xm = (SX0 + SX1) / 2
    for d, (x0, x1) in enumerate(((SX0 + 0.01, xm - 0.008), (xm + 0.008, SX1 - 0.01))):      # (two leaves of louvres, a hair apart in the middle)
        frame(f"mm r leaf {d}", x0, x1, SZ0 + 0.01, SZ1 - 0.01, 2.42, 2.47, 0.055, SHUT, 1, 2)
        for k in range(25): slab(f"mm r slat {d} {k}", ((x0 + x1) / 2, 2.445, SZ0 + 0.1 + k * 0.05), (x1 - x0 - 0.1, 0.055, 0.009), SHUT, (math.radians(41), 0, 0))
    frame("mm r window case", SX0 - 0.08, SX1 + 0.08, SZ0 - 0.08, SZ1 + 0.08, 2.36, 2.42, 0.09, flat("mm r case", "#5a4630", 0.7)); box("mm r window sill", SX0 - 0.14, SX1 + 0.14, 2.28, 2.42, SZ0 - 0.13, SZ0 - 0.08, flat("mm r sill", "#5a4630", 0.7))
    wbox("mm r desk top", ROOM - 0.9, ROOM + 0.9, 0.9, 1.5, 0.72, 0.78, *MAHO, 0, "prop", 0.3); wbox("mm r desk body", ROOM - 0.86, ROOM + 0.86, 0.95, 1.46, 0.06, 0.72, *MAHO, 0); wbox("mm r desk plinth", ROOM - 0.88, ROOM + 0.88, 0.93, 1.48, 0.0, 0.06, *DOAK, 0)
    for (x0, x1) in ((-0.86, -0.78), (-0.32, -0.24), (0.24, 0.32), (0.78, 0.86)): wbox(f"mm r desk stile {x0}", ROOM + x0, ROOM + x1, 0.928, 0.95, 0.06, 0.72, *MAHO, 2)
    for (z0, z1) in ((0.06, 0.16), (0.62, 0.72)):
        for (x0, x1) in ((-0.78, -0.32), (-0.24, 0.24), (0.32, 0.78)): wbox(f"mm r desk rail {z0} {x0}", ROOM + x0, ROOM + x1, 0.928, 0.95, z0, z1, *MAHO, 0)
    box("mm r blotter", ROOM - 0.45, ROOM + 0.25, 1.0, 1.4, 0.78, 0.786, flat("mm r blotter mat", "#5a2e2a", 0.8)); box("mm r papers", ROOM - 0.82, ROOM - 0.58, 1.08, 1.4, 0.78, 0.81, flat("mm r papers mat", "#d8cdb0", 0.9))
    tube("mm r stamp", ROOM - 0.62, 0.98, 0.78, 0.85, 0.022, grain(*OAK, (0.05, 0.05, 0.07), 2), 12); box("mm r stamp pad", ROOM - 0.78, ROOM - 0.68, 0.94, 1.02, 0.78, 0.795, flat("mm r pad", "#2a3a6a", 0.6, 0.3)); rod("mm r opener", (ROOM + 0.3, 0.97, 0.784), (ROOM + 0.5, 1.0, 0.784), 0.006, BRASS, 6, 0.002)
    tube("mm r lamp foot", ROOM + 0.6, 1.2, 0.78, 0.8, 0.09, BRASS, 24); tube("mm r lamp stem", ROOM + 0.6, 1.2, 0.8, 1.2, 0.012, BRASS, 10); tube("mm r lamp shade", ROOM + 0.6, 1.2, 1.17, 1.33, 0.17, flat("mm r shade mat", "#d8a860", 0.6, 0.0, "#ffb860", 1.6), 28, 0.07)
    lamp("mm r lamp", "POINT", (ROOM + 0.6, 1.2, 1.12), 170, "#ffca80", 0.05)
    wbox("mm r shelf", ROOM + 0.72, ROOM + 2.0, 2.08, 2.4, 0.0, 2.05, *DOAK, 2)
    for k in range(4):
        box(f"mm r shelf gap {k}", ROOM + 0.76, ROOM + 1.96, 2.06, 2.09, 0.12 + k * 0.48, 0.52 + k * 0.48, flat(f"mm r gap {k}", "#1a140e", 0.9)); x = ROOM + 0.78
        while x < ROOM + 1.9: bw = rk.uniform(0.05, 0.1); box(f"mm r ledger {k} {x:.2f}", x, x + bw - 0.006, 2.0, 2.07, 0.125 + k * 0.48, 0.125 + k * 0.48 + rk.uniform(0.28, 0.37), flat(f"mm r ledger mat {k} {x:.2f}", rk.choice(["#6a2e26", "#2e4a3a", "#3a3a5a", "#7a5a2e", "#4a2a3a", "#8a7a5a"]), 0.7)); x += bw
    # (the sun through another shutter off the picture's left, in stripes across the desk's front: a hidden grid of bars before a small lamp)
    GA = Vector((ROOM - 2.9, -0.9, 2.15)); GT = Vector((ROOM + 0.0, 0.93, 0.5)); gd = (GT - GA).normalized()
    lamp("mm r stripes", "SPOT", GA, 5200, "#ffd8a0", 0.012, GT, 34, 0.25)
    for k in range(15):
        o = slab(f"mm r gobo {k}", GA + gd * 0.5 + Vector((0, 0, -0.2 + k * 0.03)), (0.6, 0.004, 0.016), BLACKC, (0, 0, math.atan2(gd.y, gd.x) + math.pi / 2)); o.visible_camera = False; o.visible_diffuse = False; o.visible_glossy = False
    lamp("mm r fill", "AREA", (ROOM + 0.3, -3.0, 2.3), 55, "#e8c9a0", 3.0, (ROOM, 1.6, 1.2))
K_PLACES["room"] = [ROOM, 1.85, 0.0]

# ==== 8. a plain grey map room, (K0 + 700, 0): the wall at y = 2.0, the blank map board on it (x -1.35..-0.05, z 0.95..2.35); no flags ====
MR = K0 + 700
if on("maproom"):
    GREYW = tex("plastered_wall_02", 0.8, "#8f949a"); GREYD = flat("mm mr dado", "#5e646a", 0.8)
    box("mm mr floor", MR - 3, MR + 3, -3, 2.1, -0.05, 0.0, flat("mm mr floor mat", "#4c4e52", 0.6), "floor"); box("mm mr ceil", MR - 3, MR + 3, -3, 2.1, 2.9, 3.1, flat("mm mr ceil mat", "#8a8e92", 0.9), "wall")
    box("mm mr back", MR - 3, MR + 3, 2.0, 2.2, 0.0, 2.9, GREYW, "wall"); box("mm mr dado", MR - 3, MR + 3, 1.975, 2.0, 0.0, 0.88, GREYD, "wall"); box("mm mr dado line", MR - 3, MR + 3, 1.97, 2.0, 0.88, 0.9, flat("mm mr line", "#3e4348", 0.8), "wall")
    for x in (MR - 3.1, MR + 3.0): box(f"mm mr end {x:.0f}", x, x + 0.1, -3, 2.1, 0, 2.9, GREYW, "wall")
    box("mm mr front", MR - 3, MR + 3, -3.1, -3.0, 0, 2.9, GREYW, "wall")
    mbox("mm mr board", MR - 1.35, MR - 0.05, 1.93, 1.975, 0.95, 2.35, "#d9cfb2", "#e6dcc0", size=0.5)
    frame("mm mr board frame", MR - 1.41, MR + 0.01, 0.89, 2.41, 1.91, 1.98, 0.06, grain(*DOAK, (0.06, 0.07, 1.5), 2))
    wbox("mm mr ledge", MR - 1.41, MR + 0.01, 1.84, 1.93, 0.86, 0.89, *DOAK, 0); box("mm mr pin box", MR - 0.42, MR - 0.26, 1.86, 1.92, 0.89, 0.92, flat("mm mr tin", "#6a6e5a", 0.4, 0.4))
    for k in range(5): ball(f"mm mr pin {k}", MR - 0.4 + k * 0.03, 1.89, 0.925, 0.009, 0.009, 0.009, flat(f"mm mr pin mat {k}", ["#b0362a", "#2e5a9a", "#b0362a", "#d8c9a0", "#2e5a9a"][k], 0.4), "prop", 2)
    STEEL = flat("mm mr steel", "#565c62", 0.5, 0.5)      # (steel shelves of box files at the right)
    for sx in (0.5, 1.62): box(f"mm mr shelf post {sx}", MR + sx, MR + sx + 0.04, 1.6, 1.97, 0.0, 2.0, STEEL)
    for k in range(5):
        z = 0.1 + k * 0.45; box(f"mm mr shelf {k}", MR + 0.5, MR + 1.66, 1.6, 1.97, z, z + 0.03, STEEL); x = MR + 0.56
        while x < MR + 1.58 and k < 4: bw = rk.uniform(0.07, 0.1); bh = rk.uniform(0.3, 0.36); c = rk.choice(["#8a8468", "#6f7a70", "#9a8a66", "#5f6a72", "#a39878"]); box(f"mm mr file {k} {x:.2f}", x, x + bw - 0.008, 1.63, 1.93, z + 0.03, z + 0.03 + bh, flat(f"mm mr file mat {k} {x:.2f}", c, 0.8)); box(f"mm mr file label {k} {x:.2f}", x + 0.012, x + bw - 0.02, 1.622, 1.63, z + 0.1, z + 0.19, flat(f"mm mr label {k} {x:.2f}", "#cfc8b0", 0.9)); x += bw
    BX, BY, BZ = MR + 0.66, 1.25, 1.9      # (the one bare bulb on its cord)
    tube("mm mr bulb cord", BX, BY, BZ + 0.1, 2.9, 0.006, DARKM, 8); tube("mm mr bulb holder", BX, BY, BZ + 0.04, BZ + 0.1, 0.018, BRASS, 12); ball("mm mr bulb", BX, BY, BZ, 0.032, 0.032, 0.04, flat("mm mr bulb mat", "#fff6e0", 0.3, 0.0, "#f4f0e4", 14.0), "prop", 3)
    lamp("mm mr lamp", "POINT", (BX, BY, BZ - 0.06), 75, "#e6ebf4", 0.04); lamp("mm mr fill", "AREA", (MR + 1.4, -2.4, 1.7), 26, "#a9b6d0", 3.0, (MR, 1.5, 1.4))
K_PLACES["maproom"] = [MR, 1.45, 0.0]

# ==== 9. a coast by day, (K0 + 900, 0): the sea, a stone railway viaduct across an inlet (its deck at z = 24, y = 300), hills behind ====
CO = K0 + 900
if on("coast"):
    VIA = tex("castle_wall_slates", 0.1, "#d4c8ae"); VIA2 = flat("mm co ashlar", "#c9bfa6", 0.9)
    box("mm co deck", CO - 260, CO + 260, 296, 304, 22.5, 24.0, VIA); box("mm co parapet", CO - 260, CO + 260, 295.6, 296.2, 24.0, 25.1, VIA2); box("mm co course", CO - 260, CO + 260, 295.5, 304.5, 22.1, 22.6, VIA2)
    for k in range(15):      # (its piers, with a round arch between each pair, each arch ringed in lighter stone)
        px = CO - 252 + k * 36
        box(f"mm co pier {k}", px - 3.2, px + 3.2, 296.5, 303.5, -4.0, 22.5, VIA); box(f"mm co impost {k}", px - 3.6, px + 3.6, 296.1, 303.9, 7.4, 8.4, VIA2); box(f"mm co pier foot {k}", px - 4.2, px + 4.2, 295.6, 304.4, -4.0, 1.6, VIA2)
        if k < 14:
            bpy.ops.mesh.primitive_cylinder_add(radius=14.8, depth=9.0, vertices=48, location=(px + 18, 300, 8.0), rotation=(math.pi / 2, 0, 0)); cu = bpy.context.active_object; cu.name = f"mm co arch cut {k}"; cu.display_type = "WIRE"; cu.hide_render = True
            bpy.ops.mesh.primitive_cube_add(size=1, location=(px + 18, 300, 15.2)); sp = named(f"mm co spandrel {k}", VIA); sp.scale = (29.6, 6.2, 14.6); bpy.ops.object.transform_apply(scale=True); md = sp.modifiers.new("arch", "BOOLEAN"); md.operation = "DIFFERENCE"; md.object = cu
            v = []; f = []; n = 24
            for i in range(n + 1): a = math.pi * i / n; v += [(px + 18 + 14.8 * math.cos(a), 296.6, 8.0 + 14.8 * math.sin(a)), (px + 18 + 16.2 * math.cos(a), 296.6, 8.0 + 16.2 * math.sin(a))]
            for i in range(n): f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
            quads(f"mm co arch ring {k}", v, f, VIA2)
    ROCKK = tex("rock_face_03", 0.1, "#9a9484")
    for k in range(34): rock(f"mm co rock {k}", CO - 250 + k * 15 + rk.uniform(-5, 5), 291 + rk.uniform(-3, 4), rk.uniform(-1.5, 0.5), rk.uniform(3, 6), 0.6, ROCKK)
    # (the land behind the inlet: a shore, folded hills in several greens and browns, tree clumps, a few white farms; a white lighthouse on the right-hand headland)
    HG = [flat(f"mm co hill mat {k}", c, 0.95) for k, c in enumerate(("#7f9450", "#8f9a58", "#6f8a4c", "#a39a62", "#86904e", "#9aa560"))]
    box("mm co shore", CO - 700, CO + 700, 430, 2400, -2.0, 3.0, flat("mm co shore mat", "#b9a878", 0.95), "floor")
    for k, (hx, hy, rx, ry, rz) in enumerate(((-330, 620, 240, 200, 62), (-80, 760, 300, 220, 96), (230, 700, 260, 200, 70), (480, 820, 280, 220, 105), (-560, 900, 300, 240, 120), (60, 1150, 420, 260, 135), (-300, 1300, 380, 260, 150), (420, 1350, 400, 260, 125), (130, 470, 120, 60, 26), (-150, 500, 110, 50, 16))):
        ball(f"mm co hill {k}", CO + hx, hy, -6, rx, ry, rz, HG[k % 6], "prop", 4)
    for k in range(40):      # (tree clumps on the nearer slopes)
        tx = CO + rk.uniform(-420, 420); ty = rk.uniform(470, 640); ball(f"mm co trees {k}", tx, ty, rk.uniform(14, 44), rk.uniform(7, 15), rk.uniform(7, 12), rk.uniform(5, 9), flat(f"mm co tree mat {k}", rk.choice(["#3f6a3a", "#4a7440", "#35603a"]), 0.95), "prop", 2)
    for k, (fx, fy, fz) in enumerate(((-150, 520, 30), (-40, 560, 46), (250, 540, 38), (-290, 560, 44))): house(f"mm co farm {k}", CO + fx, fy, fz, 14, 10, 7, flat(f"mm co farm wall {k}", "#f2ece0", 0.9), flat(f"mm co farm roof {k}", "#b8663c", 0.8))
    ball("mm co head", CO + 64, 400, -4, 62, 44, 38, flat("mm co head mat", "#8a9458", 0.95), "prop", 4)      # (the lighthouse's headland, just behind the viaduct)
    LHX, LHY = CO + 64, 396
    tube("mm co lighthouse", LHX, LHY, 30, 56, 4.2, flat("mm co light white", "#f4f0e6", 0.7), 28, 2.9); tube("mm co light gallery", LHX, LHY, 56, 57, 4.0, flat("mm co light dark", "#3a3c40", 0.6), 28); tube("mm co light lantern", LHX, LHY, 57, 60.5, 2.3, flat("mm co light glass", "#2a3a44", 0.1, 0.4), 16)
    tube("mm co light cap", LHX, LHY, 60.5, 63.5, 2.9, flat("mm co light red", "#b0382c", 0.6), 28, 0.3); box("mm co light house", LHX - 16, LHX - 5, LHY - 4, LHY + 4, 30, 36, flat("mm co keeper", "#f2ece0", 0.9)); gable("mm co light house roof", LHX - 16.5, LHX - 4.5, LHY - 4.6, LHY + 4.6, 36, 39, flat("mm co keeper roof", "#b8663c", 0.8))
K_PLACES["coast"] = [CO, 300.0, 24.0]

# ==== 10. a beach at dawn, (K0 + 1500, 0): sand toward -y, the water's edge at y = 7, the sea beyond; a far headland with hills ====
BE = K0 + 1500
if on("beach"):
    wpatch("mm be water", BE + 60, 204.0, 560.0, 400.0, deep=WCOL[0], lite=WCOL[1], rough=0.07, dist=0.06, s1=1.0, s2=0.14)
    def sz(y): return 0.02095 * (7.0 - y)      # (the sand's height: it slopes 1.2 degrees down to the water's edge at y = 7)
    SAND = mottle("#dcc79a", "#eedcb2", (300.0, 126.0, 2.0), 1.6, 0.95, 0.012, 9.0)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(BE + 40, -53, sz(-53) - 1.0)); o = named("mm be sand", SAND, "floor"); o.scale = (300, 126, 2.0); o.rotation_euler = (math.radians(-1.2), 0, 0)
    slab("mm be wet", (BE + 40, 5.9, sz(5.9) + 0.004), (300, 3.4, 0.02), flat("mm be wet mat", "#a8946a", 0.42), (math.radians(-1.2), 0, 0), "floor")      # (the wet band at the water's edge)
    FOAM = flat("mm be foam", "#f4f1e8", 0.6)
    for k in range(60): fx = BE - 40 + k * 1.6; slab(f"mm be foam {k}", (fx, 7.15 + 0.22 * math.sin(k * 0.9) + rk.uniform(-0.06, 0.06), 0.012), (1.75, rk.uniform(0.08, 0.2), 0.02), FOAM, (0, 0, rk.uniform(-0.12, 0.12)), "floor")
    for k in range(46): fx = BE - 34 + k * 1.9; slab(f"mm be breaker {k}", (fx, 10.6 + 0.3 * math.sin(k * 0.6) + rk.uniform(-0.1, 0.1), 0.015), (2.0, rk.uniform(0.06, 0.14), 0.03), FOAM, (0, 0, rk.uniform(-0.1, 0.1)), "floor")
    DX, DY = BE - 9.5, -2.2      # (a low dune with marram grass at the left foreground)
    ball("mm be dune", DX, DY, sz(DY) - 0.25, 1.7, 1.9, 0.8, SAND, "floor", 4)
    for k in range(95):
        gx = DX + rk.uniform(-1.2, 1.3); gy = DY + rk.uniform(-1.4, 1.5); gz = sz(DY) - 0.25 + 0.8 * math.sqrt(max(0.0, 1 - ((gx - DX) / 1.7) ** 2 - ((gy - DY) / 1.9) ** 2)); h = rk.uniform(0.45, 0.95)
        t = Vector((rk.uniform(-0.35, 0.35), rk.uniform(-0.3, 0.3), 1.0)).normalized(); rod(f"mm be grass {k}", (gx, gy, gz - 0.03), Vector((gx, gy, gz - 0.03)) + t * h, 0.022, flat(f"mm be grass mat {k}", rk.choice(["#9aa05a", "#b0ac68", "#87904e", "#c2b878"]), 0.9), 5, 0.002)
    ROCKB = tex("rock_face_03", 0.5, "#8a8474")
    for k in range(9): ry = -2 + rk.uniform(0, 7); rock(f"mm be stone {k}", BE - 6 + rk.uniform(0, 12), ry, sz(ry), rk.uniform(0.07, 0.2), 0.6, ROCKB)
    for k in range(22): wy = 3.3 + rk.uniform(-0.7, 0.6); slab(f"mm be weed {k}", (BE - 10 + rk.uniform(0, 26), wy, sz(wy) + 0.008), (rk.uniform(0.15, 0.5), rk.uniform(0.1, 0.3), 0.03), flat(f"mm be weed mat {k}", rk.choice(["#4a4a2e", "#5a4a30", "#3e4630"]), 0.9), (0, 0, rk.uniform(0, 3.1)), "floor")      # (the tide line: scattered dark weed)
    HH = [flat(f"mm be hill mat {k}", c, 0.95, 0.0, c, 0.06) for k, c in enumerate(("#6f7462", "#7d7f68", "#646a5c", "#86866e"))]      # (the far headland, right: low hills running out to a point)
    for k, (hx, hy, rx, ry, rz) in enumerate(((1556, 1556, 500, 300, 122), (1354, 1733, 330, 240, 88), (1198, 1845, 200, 160, 52), (1083, 1915, 110, 90, 16), (2100, 1700, 600, 320, 150))): ball(f"mm be far hill {k}", BE + hx, hy, -8, rx, ry, rz, HH[k % 4], "prop", 4)
    SKYM = bpy.data.materials.new("mm be sky screen"); SKYM.use_nodes = True; _n = SKYM.node_tree.nodes; _L = SKYM.node_tree.links; _n.remove(_n["Principled BSDF"])      # (the dawn sky's own colours by the ray's height, as set.py's world has them)
    _g = _n.new("ShaderNodeNewGeometry"); _s = _n.new("ShaderNodeSeparateXYZ"); _L.new(_g.outputs["Incoming"], _s.inputs[0]); _m = _n.new("ShaderNodeMath"); _m.operation = "MULTIPLY"; _m.inputs[1].default_value = -1.0; _L.new(_s.outputs["Z"], _m.inputs[0])
    _r = _n.new("ShaderNodeValToRGB"); _e = _r.color_ramp.elements; _e[0].position = 0.0; _e[0].color = hexc("#e6b48a"); _e[1].position = 0.22; _e[1].color = hexc("#9aa3b0"); _e2 = _e.new(0.06); _e2.color = hexc("#d8b8a0"); _L.new(_m.outputs[0], _r.inputs["Fac"])
    _em = _n.new("ShaderNodeEmission"); _L.new(_r.outputs["Color"], _em.inputs["Color"]); _em.inputs["Strength"].default_value = 1.0; _L.new(_em.outputs[0], _n["Material Output"].inputs["Surface"])
    o = slab("mm be sun screen", (BE + 737, 2484, 300), (1300, 6, 600), SKYM, (0, 0, math.radians(-16.7))); o.visible_camera = False; o.visible_diffuse = False; o.visible_transmission = False
    # (far out to sea, across the sun's direction, unseen by the lens: it hides the dawn SUN lamp from this beach's water, whose mirror image of that lamp's wide disc is a hard white block, and shows the water the plain dawn sky in its place)
    g = ball("mm be glint", BE + 565, 1909, 142.5, 24.5, 24.5, 24.5, flat("mm be glint mat", "#ffb070", 0.5, 0.0, "#ffb070", 5.5), "prop", 3); g.visible_camera = False; g.visible_diffuse = False; g.visible_shadow = False      # (the sun about to rise, small and low, seen only in the water: a narrow broken glitter path that fades toward the sand)
    lamp("mm be fill", "AREA", (BE - 10, -30, 18), 22000, "#ffe0c4", 20.0, (BE, 8, 0))
K_PLACES["beach"] = [BE, 7.0, 0.0]

# ==== 11. a hilltop by day, (K0 + 2000, 0): the top at z = 60 over the sea, dry grass, a low stone wall, the flagpole at the origin ====
HI = K0 + 2000; HZ = 60.0
if on("hill"):
    def hh(x, y): u = max(0.0, x - 0.7 + 0.25 * max(0.0, y)); return -0.004 * (x * x + y * y) + 0.55 * math.exp(-((x + 3.4) ** 2 + (y - 1.4) ** 2) / 5.0) - min(0.11 * u * u, 30.0)
    def hz(x, y): return HZ + hh(x, y) - hh(0.0, 0.0)      # (the ground: a gentle crown at the pole, a knoll at its left, falling away to the right and behind)
    NX, NY, X0, Y0, ST = 100, 100, -26.0, -18.0, 0.5; v = [(HI + X0 + i * ST, Y0 + j * ST, hz(X0 + i * ST, Y0 + j * ST)) for j in range(NY + 1) for i in range(NX + 1)]
    f = [(j * (NX + 1) + i, j * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i) for j in range(NY) for i in range(NX)]
    DRY = mottle("#b9a660", "#d6c47c", (50.0, 50.0, 40.0), 0.9, 0.95, 0.02, 5.0); o = quads("mm hi top", v, f, DRY, "floor"); smooth(o, False)
    ball("mm hi body", HI - 14, 6, HZ - 49.5, 62, 66, 48, flat("mm hi body mat", "#a89a5a", 0.95), "floor", 4)      # (the hill under it, down to the sea)
    tube("mm hi pole", HI, 0.0, HZ - 0.3, HZ + 6.4, 0.055, flat("mm hi pole mat", "#ece8dc", 0.5), 16, 0.04); ball("mm hi truck", HI, 0.0, HZ + 6.45, 0.09, 0.09, 0.07, BRASS, "prop", 2)
    ROCKH = tex("rock_face_03", 0.6, "#b0a892"); WST = [mottle(a, b, (0.4, 0.3, 0.2), 0.12, 0.95, 0.004, 30.0) for a, b in (("#8f8a7a", "#aaa594"), ("#9a927e", "#b8b09a"), ("#7e7a6c", "#9c9888"))]
    for k in range(7): a = k * 0.9; rock(f"mm hi cairn {k}", HI + 0.2 * math.cos(a), 0.2 * math.sin(a), HZ + 0.02, rk.uniform(0.1, 0.17), 0.7, WST[k % 3])      # (stones packed round the pole's foot)
    for c in range(4):      # (a low dry-stone wall along the knoll, running away to the left of the pole)
        t = 0.0
        while t < 1.0:
            ln = rk.uniform(0.32, 0.56); wx = -7.4 + 6.5 * t + (0.18 if c % 2 else 0.0); wy = 0.3 + 1.9 * t; ang = math.atan2(1.9, 6.5)
            if wx < -0.75: slab(f"mm hi wall {c} {t:.3f}", (HI + wx, wy, hz(wx, wy) + 0.1 + c * 0.2 + rk.uniform(-0.01, 0.01)), (ln - 0.02, rk.uniform(0.34, 0.44), rk.uniform(0.18, 0.21)), WST[rk.randrange(3)], (rk.uniform(-0.05, 0.05), rk.uniform(-0.05, 0.05), ang + rk.uniform(-0.08, 0.08)))
            t += ln / 6.67
    for k in range(9): rx = rk.uniform(-6.5, 3.5); ry = rk.uniform(-7.0, 1.5); rock(f"mm hi stone {k}", HI + rx, ry, hz(rx, ry) + 0.02, rk.uniform(0.1, 0.3), 0.6, WST[k % 3])
    for k in range(150):      # (tufts of dry grass)
        gx = rk.uniform(-7.0, 5.0); gy = rk.uniform(-8.5, 3.0); gz = hz(gx, gy); t = Vector((rk.uniform(-0.4, 0.4), rk.uniform(-0.3, 0.3), 1.0)).normalized(); h = rk.uniform(0.18, 0.42)
        if abs(gx) > 0.3 or abs(gy) > 0.3: rod(f"mm hi grass {k}", (HI + gx, gy, gz - 0.02), Vector((HI + gx, gy, gz - 0.02)) + t * h, 0.014, flat(f"mm hi grass mat {k}", rk.choice(["#c9b76c", "#b8a65c", "#d8c884", "#a39850"]), 0.9), 5, 0.002)
    # (far below at the right: the sea and a coast, a headland with a white town)
    CL = [flat(f"mm hi coast mat {k}", c, 0.95) for k, c in enumerate(("#8f9a68", "#9aa070", "#7f8c62"))]
    box("mm hi coast flat", HI + 250, HI + 2600, 1900, 5200, -2.0, 4.0, flat("mm hi coast sand", "#cdbf96", 0.95), "floor")
    for k, (hx, hy, rx, ry, rz) in enumerate(((700, 2300, 420, 300, 130), (1150, 2500, 520, 320, 190), (420, 2150, 260, 200, 70), (1700, 2900, 700, 400, 240), (950, 3300, 800, 400, 210))): ball(f"mm hi far {k}", HI + hx, hy, -10, rx, ry, rz, CL[k % 3], "prop", 4)
    for k in range(34): tx = HI + 300 + rk.uniform(0, 420); ty = 1930 + rk.uniform(0, 120); house(f"mm hi town {k}", tx, ty, 4, rk.uniform(16, 26), 16, rk.uniform(10, 20), flat(f"mm hi town wall {k}", rk.choice(["#f2ece0", "#eedfc0", "#f6f0e2"]), 0.9), flat(f"mm hi town roof {k}", "#b8663c", 0.8))
    CLOUD = flat("mm hi cloud", "#f6f6f4", 0.95, 0.0, "#f2f4f8", 0.25)      # (a few simple clouds, low and to the sides)
    for k, (cx, cy, cz, s) in enumerate(((-900, 4200, 900, 1.0), (-420, 5200, 1500, 1.2), (1350, 4600, 1150, 1.1), (2100, 5600, 2300, 1.3), (300, 6500, 700, 1.3))):
        for j in range(5): ball(f"mm hi cloud {k} {j}", HI + cx + (j - 2) * 150 * s + rk.uniform(-30, 30), cy + rk.uniform(-60, 60), cz + (26 if j in (1, 2, 3) else 0) * s + rk.uniform(-8, 8), rk.uniform(150, 230) * s, 140 * s, rk.uniform(55, 85) * s * (1.25 if j == 2 else 1.0), CLOUD, "prop", 3)
K_PLACES["hill"] = [HI, 0.0, HZ]
import json as _j; _j.dump({"places": K_PLACES}, open(os.path.join(ENGINE, SPEC_DIR, "places.json"), "w"), indent=1)
