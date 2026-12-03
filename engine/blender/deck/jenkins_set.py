# The War of Jenkins' Ear (1731-1739) in the Emu look: the film's sets, run by set.py for --spec src/videos/jenkinsEar only (exec'd in its
# globals: box, cyl, flat, pbr, hexc, OBJ, sc, bpy, math, Vector, LOOK, RSPEC, A). Our own places from primitives and CC0 textures, far from the
# other films' sets (x = J0), two hundred metres or more apart; every object's name starts with "jk " and its place's two letters:
#  - "jk lr": the London riverside of the 1730s at (J0, 0): a stone quay (top z = 1.4, river edge y = 6), the Thames, the far bank's low skyline;
#  - "jk cs": the open Caribbean sea at (J0 + 400, 0), and a ship's yard against the sky for the gull's plate;
#  - "jk dk": the brig's deck at (J0 + 600, 0): planks at z = 0, the far bulwark (inner face y = 2.6, cap top z = 1.0), the sea 2.5 m below;
#  - "jk cf": a London coffeehouse at (J0 + 800, 0): the table, the window in the back wall (y = 2.6), shelves of pots, a pipe rack, a hearth;
#  - "jk cr": a Commons committee room at (J0 + 1000, 0): dark oak panelling, a tall arched window, sconces, the long green table;
#  - "jk hf": a Caribbean harbour at (J0 + 1400, 0): the stone fort on its headland at (+35, 170), a shore town, hills, palms;
#  - "jk mt": a map table at (J0 + 1700, 0): the blank sheet at z = 0.8 (the film draws on it), a candle, a divider, an inkwell;
#  - "jk ws": a medal maker's bench at (J0 + 1900, 0): the bench top at z = 0.85, a screw press, punches, a hammer, tool racks.
# A place is built only in the look its own cameras are rendered in, and each plate hides every other place (mkshots.py HIDE, by the names'
# first five letters), so no place shows in another's picture. No body, no flag, no arms, no likeness is part of a set.
# This far from the origin a position has only 4 mm of precision along x: every close surface takes its texture from its own Generated
# coordinates (tex(..., dims), grain, mottle, the water), never from the world position. Many small things go into one mesh (mb, flush).
import random
rk = random.Random(1739)
J0 = 42000.0
J_PLACES = {}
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
    m = bpy.data.materials.new("jk " + name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links; bsdf = n["Principled BSDF"]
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
    if key not in _MT: _MT[key] = twotone("jk wood", c1, c2, [dims[i] * (1.4 if i == axis else fine) for i in range(3)], rough)
    return _MT[key]
def wbox(name, x0, x1, y0, y1, z0, z1, c1, c2, axis=0, kind="prop", rough=0.4): return box(name, x0, x1, y0, y1, z0, z1, grain(c1, c2, (x1 - x0, y1 - y0, z1 - z0), axis, rough), kind)
def mottle(c1, c2, dims, size=0.35, rough=0.9, bump=0.0, bscale=None, detail=4.0):      # (paper, plaster, leather, sand: soft clouds of two near tones, size metres across)
    key = _key("mottle", c1, c2, dims, size, rough, bump, bscale, detail)
    if key not in _MT: _MT[key] = twotone("jk mottle", c1, c2, [max(v, 0.01) / size for v in dims], rough, 0.25, 0.75, detail, bump, bscale)
    return _MT[key]
def mbox(name, x0, x1, y0, y1, z0, z1, c1, c2, kind="prop", **kw): return box(name, x0, x1, y0, y1, z0, z1, mottle(c1, c2, (x1 - x0, y1 - y0, z1 - z0), **kw), kind)
def frame(name, x0, x1, z0, z1, y0, y1, t, mat, nx=1, nz=1, kind="prop"):      # (a flat frame of bars in an x-z plane, between y0 and y1: its edge t wide, nx by nz openings)
    xs = [x0 + (x1 - x0 - t) * i / nx for i in range(nx + 1)]      # (the uprights run through; each cross bar is cut between them, so no two bars share a face)
    for i, xx in enumerate(xs): box(f"{name} v{i}", xx, xx + t, y0, y1, z0, z1, mat, kind)
    for j in range(nz + 1):
        zz = z0 + (z1 - z0 - t) * j / nz
        for i in range(nx): box(f"{name} h{j} {i}", xs[i] + t, xs[i + 1], y0, y1, zz, zz + t, mat, kind)
DARKM = flat("jk dark metal", "#2c2e34", 0.45, 0.6); BRASS = flat("jk brass", "#c8a24a", 0.3, 0.9); BLACKC = flat("jk blackout", "#121317", 0.95); BAKE = flat("jk bakelite", "#121214", 0.25)
CHROME = flat("jk chrome", "#c8ccd0", 0.2, 1.0); CREAMP = flat("jk cream paint", "#d8cfb4", 0.6); IRON = flat("jk iron", "#22242a", 0.6, 0.5)
MAHO = ("#4a2616", "#6e3a20"); OAK = ("#6a4a2a", "#8e6a40"); DOAK = ("#33241a", "#4c3626")

BUF = {}
def mb(mat, x0, x1, y0, y1, z0, z1):      # (a box into the buffer of its material: many small things become one mesh)
    _, V, F = BUF.setdefault(mat.name, (mat, [], [])); n = len(V)
    V += [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    F += [(n, n + 1, n + 5, n + 4), (n + 1, n + 2, n + 6, n + 5), (n + 2, n + 3, n + 7, n + 6), (n + 3, n, n + 4, n + 7), (n + 4, n + 5, n + 6, n + 7), (n + 3, n + 2, n + 1, n)]
def flush(tag, kind="prop"):
    for k, (mat, V, F) in enumerate(list(BUF.values())): quads(f"jk {tag} merged {k}", V, F, mat, kind)
    BUF.clear()
def fc(col, rough=0.85, metal=0.0, emit=0.0):      # (a flat colour, one material per colour)
    key = _key("fc", col, rough, metal, emit)
    if key not in _MT: _MT[key] = flat("jk c " + col, col, rough, metal, col if emit else None, emit)
    return _MT[key]
def water(name, cx, cy, w, d, z, deep, lite, rough, dist, sx=0.3, s1=1.3, s2=0.18, caps=0.0):      # (water: a body colour, two sizes of wave in the bump, long along x, white caps where a finer noise peaks; all in the plane's own coordinates, in metres)
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links; b = n["Principled BSDF"]
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (w * sx, d, 1.0); L.new(tc.outputs["Generated"], mp.inputs["Vector"])
    n1 = n.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = s1; n1.inputs["Detail"].default_value = 5.0; n1.inputs["Roughness"].default_value = 0.6; L.new(mp.outputs["Vector"], n1.inputs["Vector"])
    n2 = n.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = s2; n2.inputs["Detail"].default_value = 2.0; L.new(mp.outputs["Vector"], n2.inputs["Vector"])
    ad = n.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; ad.inputs[1].default_value = 3.0; L.new(n2.outputs["Fac"], ad.inputs[0]); L.new(n1.outputs["Fac"], ad.inputs[2])
    bm = n.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 1.0; bm.inputs["Distance"].default_value = dist; L.new(ad.outputs[0], bm.inputs["Height"]); L.new(bm.outputs["Normal"], b.inputs["Normal"])
    cr = n.new("ShaderNodeValToRGB"); e = cr.color_ramp.elements; e[0].position = 0.35; e[0].color = hexc(deep); e[1].position = 0.72; e[1].color = hexc(lite); L.new(n1.outputs["Fac"], cr.inputs["Fac"])
    if caps:
        n3 = n.new("ShaderNodeTexNoise"); n3.inputs["Scale"].default_value = s1 * 1.3; n3.inputs["Detail"].default_value = 3.0; n3.inputs["Roughness"].default_value = 0.6; L.new(mp.outputs["Vector"], n3.inputs["Vector"])
        c2 = n.new("ShaderNodeValToRGB"); e2 = c2.color_ramp.elements; e2[0].position = caps; e2[0].color = (0, 0, 0, 1); e2[1].position = caps + 0.035; e2[1].color = (1, 1, 1, 1); L.new(n3.outputs["Fac"], c2.inputs["Fac"])
        mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; L.new(c2.outputs["Color"], mx.inputs["Factor"]); L.new(cr.outputs["Color"], mx.inputs[6]); mx.inputs[7].default_value = hexc("#f2f8f8"); L.new(mx.outputs[2], b.inputs["Base Color"])
    else: L.new(cr.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough; b.inputs["IOR"].default_value = 1.33
    bpy.ops.mesh.primitive_plane_add(size=1, location=(cx, cy, z)); o = bpy.context.active_object; o.name = name; o.scale = (w, d, 1); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m); OBJ[o.name] = "floor"; return o
def matte(m):      # (a pane that only glows: no lamp shows in it and no shadow falls on it)
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Specular IOR Level"].default_value = 0.0; b.inputs["Roughness"].default_value = 1.0; b.inputs["Base Color"].default_value = (0, 0, 0, 1); return m
def clouds(tag, items, col="#f4f4f2", glow=0.22):      # (simple clouds: rows of soft flattened balls)
    CL = flat(f"jk {tag} cloud mat", col, 0.95, 0.0, col, glow)
    for k, (cx, cy, cz, s) in enumerate(items):
        for j in range(5): ball(f"jk {tag} cloud {k} {j}", cx + (j - 2) * 150 * s + rk.uniform(-30, 30), cy + rk.uniform(-60, 60), cz + (26 if j in (1, 2, 3) else 0) * s + rk.uniform(-8, 8), rk.uniform(150, 230) * s, 140 * s, rk.uniform(55, 85) * s * (1.25 if j == 2 else 1.0), CL, "prop", 3)
def panels(x0, x1, y, z0, z1, nx, nz, back, bar, t=0.09, proud=0.02):      # (wall panelling facing -y, its face at y: a field and proud stiles and rails, into the buffer)
    mb(back, x0, x1, y, y + 0.03, z0, z1); xs = [x0 + (x1 - x0 - t) * i / nx for i in range(nx + 1)]
    for xx in xs: mb(bar, xx, xx + t, y - proud, y, z0, z1)
    for j in range(nz + 1):
        zz = z0 + (z1 - z0 - t) * j / nz
        for i in range(nx): mb(bar, xs[i] + t, xs[i + 1], y - proud, y, zz, zz + t)
def room(tag, cx, x0, x1, y0, y1, h, wall, floor, ceil):      # (a closed box of a room: side walls, front wall, floor, ceiling; the back wall's face at y1 is each place's own)
    box(f"jk {tag} floor", cx + x0, cx + x1, y0, y1 + 0.2, -0.05, 0.0, floor, "floor"); box(f"jk {tag} ceiling", cx + x0 - 0.1, cx + x1 + 0.1, y0 - 0.1, y1 + 0.3, h, h + 0.2, ceil, "wall")
    box(f"jk {tag} wall l", cx + x0 - 0.1, cx + x0, y0, y1 + 0.2, 0.0, h, wall, "wall"); box(f"jk {tag} wall r", cx + x1, cx + x1 + 0.1, y0, y1 + 0.2, 0.0, h, wall, "wall")
    box(f"jk {tag} wall f", cx + x0, cx + x1, y0 - 0.1, y0, 0.0, h, wall, "wall"); box(f"jk {tag} wall b", cx + x0, cx + x1, y1 + 0.03, y1 + 0.2, 0.0, h, wall, "wall")
def candle(tag, x, y, z, watts, h=0.16):      # (a lit candle: wax, a small flame, its light)
    tube(f"jk {tag} wax", x, y, z, z + h, 0.012, fc("#e8dfc4", 0.6), 10); o = ball(f"jk {tag} flame", x, y, z + h + 0.03, 0.009, 0.009, 0.026, flat(f"jk {tag} flame mat", "#ffd890", 0.4, 0.0, "#ffc060", 14.0), "prop", 2); o.visible_shadow = False
    lamp(f"jk {tag} light", "POINT", (x, y, z + h + 0.05), watts, "#ffb868", 0.02)
LR, CS, DK, CF, CR, HF, MT, WS = (J0 + v for v in (0, 400, 600, 800, 1000, 1400, 1700, 1900))

# ==== 1. the London riverside, (J0, 0): the quay's top at z = 1.4, its river edge at y = 6, the Thames beyond, the far bank 260 m off ====
if on("river", "riverW"):
    T = "jk lr "
    box(T + "quay", LR - 90, LR + 90, -40, 5.5, -3.0, 1.4, tex("rock_tile_floor", 0.45, "#c6beac", (180, 45.5, 4.4)), "floor")
    ST = [fc(c, 0.9) for c in ("#a8a294", "#b6b0a0", "#9c9688")]; x = LR - 90
    while x < LR + 90: w = rk.uniform(0.9, 1.5); mb(ST[rk.randrange(3)], x + 0.008, x + w - 0.008, 5.5, 6.06, 1.2, 1.4); x += w      # (the coping stones along the river edge, their tops flush with the quay)
    mb(fc("#6f6a5e", 0.9), LR - 90, LR + 90, 5.5, 6.0, -3.0, 1.2); flush("lr quay", "floor")
    for k, bx in enumerate((-4.3, 0.78, 4.4, 9.2)): tube(T + f"bollard {k}", LR + bx, 5.62, 1.4, 1.96, 0.13, IRON, 20, 0.11); tube(T + f"bollard cap {k}", LR + bx, 5.62, 1.96, 2.04, 0.17, IRON, 20, 0.13)
    ring(T + "mooring ring", (LR + 0.12, 5.72, 1.425), 0.11, 0.016, IRON); box(T + "ring staple", LR + 0.1, LR + 0.14, 5.82, 5.9, 1.4, 1.46, IRON)
    BARW = tex("rough_wood", 1.4, "#b08a5c"); CRT = tex("rough_wood", 1.6, "#d8b488")
    for k, (bx, by) in enumerate(((-1.75, 4.5), (-1.2, 4.95), (4.3, 5.0), (3.7, 4.6))): tube(T + f"barrel {k}", LR + bx, by, 1.4, 2.25, 0.3, BARW, 20, 0.3); ring(T + f"hoop a {k}", (LR + bx, by, 1.6), 0.305, 0.012, IRON); ring(T + f"hoop b {k}", (LR + bx, by, 2.05), 0.305, 0.012, IRON)
    for k, (cx, cy, s) in enumerate(((-2.45, 4.9, 0.7), (3.1, 5.15, 0.6), (5.2, 3.2, 0.75))): slab(T + f"crate {k}", (LR + cx, cy, 1.4 + s / 2), (s, s, s), CRT, (0, 0, rk.uniform(-0.3, 0.3)))
    for k in range(3): ring(T + f"rope {k}", (LR + 2.3, 5.25, 1.44 + k * 0.045), 0.2 - k * 0.012, 0.024, fc("#b8a070", 0.95))
    tube(T + "flagpole", LR + 6.0, 4.5, 1.4, 9.4, 0.075, fc("#ece8dc", 0.5), 16, 0.045); ball(T + "flagpole truck", LR + 6.0, 4.5, 9.44, 0.09, 0.09, 0.07, BRASS, "prop", 2); box(T + "flagpole foot", LR + 5.75, LR + 6.25, 4.25, 4.75, 1.4, 1.62, fc("#a8a294", 0.9))
    water(T + "river", LR, 306.0, 2400.0, 600.0, 0.0, "#34503f", "#62806a", 0.2, 0.1, s1=0.8, s2=0.1)
    # (the far bank: an embankment, a low row of houses and warehouses of many tones with dark roofs and windows, church spires, one dome, moored barges; nothing over 15 m)
    mb(fc("#77705e", 0.9), LR - 900, LR + 900, 264, 330, -1.0, 1.8)
    WALLC = ["#a0624a", "#b08a5c", "#8a7a6a", "#c2a878", "#96705a", "#a89880", "#7e6a5a"]; ROOFC = ["#5a4a44", "#6a4a3a", "#4a4a52", "#7a4a34"]; x = LR - 700; WIN = fc("#2a2c30", 0.4)
    while x < LR + 700:
        plain = LR + 140 < x < LR + 325; big = rk.random() < 0.14 and not plain; w = rk.uniform(16, 24) if big else rk.uniform(6, 12); h = rk.uniform(8.5, 10.0) if big else rk.uniform(5.0, 6.0) if plain else rk.uniform(5.5, 9.0); y0 = 268 + rk.uniform(0, 3); wm = fc(rk.choice(WALLC[:3] if big else WALLC), 0.9); rm = fc(rk.choice(ROOFC), 0.85)
        mb(wm, x, x + w, y0, y0 + 10, 1.8, 1.8 + h); mb(rm, x - 0.3, x + w + 0.3, y0 - 0.3, y0 + 10.3, 1.8 + h, 1.8 + h + 0.5); mb(rm, x + w * 0.15, x + w * 0.85, y0 + 2, y0 + 8, 1.8 + h + 0.5, 1.8 + h + 1.6)
        mb(wm, x + w * 0.2, x + w * 0.2 + 0.8, y0 + 4, y0 + 4.8, 1.8 + h + 0.5, 1.8 + h + 2.4); nw = max(2, int(w / 2.2))
        for fl in range(int(h // 2.8)):
            for i in range(nw): wx = x + (i + 0.5) * w / nw; mb(WIN, wx - 0.4, wx + 0.4, y0 - 0.12, y0, 3.0 + fl * 2.8, 4.3 + fl * 2.8)
        x += w + (rk.uniform(1.5, 5) if rk.random() < 0.15 else 0.0)
    flush("lr bank")
    for k, sx in enumerate((-190, -75, 38, 120, 345)): box(T + f"church {k}", LR + sx - 2.5, LR + sx + 2.5, 280, 285, 1.8, 10.5, fc("#d8d2c2", 0.9)); tube(T + f"spire {k}", LR + sx, 282.5, 10.5, 14.6, 2.6, fc("#5a5e64", 0.7), 8, 0.05)
    DX = LR - 20
    box(T + "dome base", DX - 9, DX + 9, 282, 296, 1.8, 7.5, fc("#d2ccbc", 0.9)); tube(T + "dome drum", DX, 289, 7.5, 9.6, 5.2, fc("#c8c2b2", 0.9), 24); ball(T + "dome", DX, 289, 9.6, 5.0, 5.0, 4.0, fc("#7e868c", 0.6), "prop", 3); tube(T + "dome lantern", DX, 289, 13.3, 14.6, 0.7, fc("#c8c2b2", 0.9), 12)
    for k, bx in enumerate((-250, -150, -60, 40, 110, 350, 440)): box(T + f"barge {k}", LR + bx, LR + bx + 14, 254, 258, 0.0, 1.1, fc("#3a2e24", 0.8)); tube(T + f"barge mast {k}", LR + bx + 5, 256, 1.1, 9.0, 0.12, fc("#4a3a2a", 0.8), 8)
    clouds("lr", [(LR - 1500, 4200, 700, 1.2), (LR - 300, 5200, 1300, 1.4), (LR + 900, 3800, 520, 1.0), (LR + 2200, 4600, 1500, 1.3), (LR + 3600, 3600, 900, 1.2), (LR + 3000, 5200, 2100, 1.5), (LR - 2600, 3600, 480, 1.1), (LR + 700, 6000, 2600, 1.6), (LR + 4800, 4200, 1300, 1.3)], "#eceef0", 0.18)
J_PLACES["river"] = [LR, 6.0, 1.4]

# ==== 2. the open Caribbean sea, (J0 + 400, 0): bright water with white caps, a low green island far off; and a ship's yard against the sky ====
SEAB = ("#065f80", "#17a2b4")
if on("sea", "seaG"):
    T = "jk cs "
    water(T + "sea", CS, 4200.0, 9000.0, 9600.0, 0.0, *SEAB, 0.22, 0.75, s1=0.24, s2=0.04, caps=0.63)
    for k, (ix, iy, rx, ry, rz) in enumerate(((560, 3300, 420, 200, 46), (760, 3400, 300, 180, 62), (380, 3250, 220, 120, 26))): ball(T + f"island {k}", CS + ix, iy, -6, rx, ry, rz, fc(("#5f8a4e", "#6f9a58", "#55804a")[k], 0.95), "prop", 4)
    box(T + "island sand", CS + 180, CS + 1020, 3090, 3240, -1.0, 2.5, fc("#e6d6a8", 0.95))
    clouds("cs", [(CS - 1400, 5200, 900, 1.2), (CS + 300, 6000, 1700, 1.4), (CS + 1800, 5000, 800, 1.1), (CS - 600, 4800, 2300, 1.5), (CS + 2600, 5600, 1900, 1.3), (CS - 2600, 5400, 1500, 1.2)])
    # (the yard for the gull's plate: a bare spar across the sky 7 m before that lens, its sail furled under its fore side and tied with gaskets, a footrope under it, a lift going up)
    YX, YY, YZ = CS - 150.0, 7.0, 7.27; SPAR = grain("#7a5a3a", "#9a7850", (5.5, 0.26, 0.26), 0, 0.6)
    for sx in (-1, 1): rod(T + f"yard {sx}", (YX, YY, YZ), (YX + sx * 5.6, YY, YZ), 0.13, SPAR, 20, 0.075)
    CANV = fc("#d8cdb0", 0.95)
    for k in range(12): ball(T + f"sail {k}", YX - 5.2 + k * 0.95, YY - 0.17, YZ - 0.1, 0.62, 0.15, 0.16, CANV, "prop", 2)
    for k in range(11): ring(T + f"gasket {k}", (YX - 4.7 + k * 0.95, YY - 0.09, YZ - 0.03), 0.215, 0.014, fc("#4a3a2a", 0.9), (0, math.pi / 2, 0))
    FR = [Vector((YX - 5.0 + k * 1.25, YY + 0.06, YZ - 0.62 - 0.12 * math.sin(k * math.pi / 2 + 0.6) ** 2)) for k in range(9)]
    for k in range(8): rod(T + f"footrope {k}", FR[k], FR[k + 1], 0.012, fc("#3a2e22", 0.9), 6)
    for k in range(0, 9, 2): rod(T + f"stirrup {k}", FR[k], (FR[k].x, YY + 0.02, YZ - 0.1), 0.008, fc("#3a2e22", 0.9), 6)
    rod(T + "lift", (YX - 1.3, YY + 0.1, YZ + 0.12), (YX - 6.5, YY + 0.6, YZ + 5.2), 0.012, fc("#3a2e22", 0.9), 6); box(T + "lift block", YX - 1.38, YX - 1.22, YY + 0.04, YY + 0.16, YZ + 0.1, YZ + 0.26, fc("#5a4630", 0.7))
J_PLACES["sea"] = [CS, 0.0, 0.0]; J_PLACES["yard"] = [CS - 149.64, 7.0, 7.4]

# ==== 3. the brig's deck, (J0 + 600, 0): the planks at z = 0, the far bulwark's inner face at y = 2.6, its cap y 2.6..2.72 with its top at z = 1.0, the sea 2.5 m below ====
if on("deck", "deck2", "deckC"):
    T = "jk dk "
    water(T + "sea", DK, 4200.0, 9000.0, 9600.0, -2.5, *SEAB, 0.22, 0.75, s1=0.24, s2=0.04, caps=0.63)
    box(T + "caulk", DK - 9, DK + 9, -3.6, 2.6, -0.12, -0.03, fc("#2a2219", 0.9), "floor"); PL = [("#c9b088", "#d8c098"), ("#bfa57c", "#cfb68c"), ("#d0b890", "#dec8a0")]; y = -3.6; k = 0
    while y < 2.58: wbox(T + f"plank {k}", DK - 9, DK + 9, y, min(y + 0.194, 2.6), -0.05, 0.0, *PL[(k * 7) % 3], 0, "floor", 0.7); y += 0.2; k += 1
    for j in range(4): wbox(T + f"strake {j}", DK - 9, DK + 9, 2.6, 2.68, 0.02 + j * 0.225, 0.239 + j * 0.225, "#7a5a3a", "#96744c", 0, "wall", 0.7)      # (the bulwark's planking)
    wbox(T + "waterway", DK - 9, DK + 9, 2.5, 2.6, 0.0, 0.06, "#6a4e32", "#86663f", 0, "floor", 0.7); STAN = fc("#6a4c30", 0.7)
    for k in range(-7, 8): mb(STAN, DK + k * 1.2 - 0.06, DK + k * 1.2 + 0.06, 2.52, 2.6, 0.06, 0.92)      # (its timbers, on the inner face)
    flush("dk bulwark", "wall")
    wbox(T + "rail cap", DK - 9, DK + 9, 2.6, 2.72, 0.92, 1.0, "#5a3e26", "#74522f", 0, "wall", 0.5); box(T + "hull side", DK - 9, DK + 9, 2.68, 2.72, -2.6, 0.92, fc("#3a2e24", 0.8), "wall")
    # (the mainmast and its shrouds, all abaft x = +1.6: nothing stands over the rail where the boarders rise)
    MASTM = grain("#8a6a44", "#a8875a", (0.4, 0.4, 16.0), 2, 0.6); tube(T + "mast", DK + 1.9, 1.5, 0.0, 16.0, 0.2, MASTM, 20, 0.15); tube(T + "mast coat", DK + 1.9, 1.5, 0.0, 0.12, 0.3, fc("#3a2e24", 0.8), 20, 0.22)
    ROPE = fc("#3a2e22", 0.9); SH = [(Vector((DK + 1.78 + k * 0.38, 2.66, 1.0)), Vector((DK + 1.9, 1.55, 15.0))) for k in range(4)]
    for k, (a, b) in enumerate(SH): rod(T + f"shroud {k}", a, b, 0.014, ROPE, 6); ball(T + f"deadeye {k}", a.x, a.y, a.z + 0.06, 0.05, 0.03, 0.05, fc("#2a2219", 0.7), "prop", 2)
    for j in range(1, 16):
        t = j * 0.035; rod(T + f"ratline {j}", SH[0][0].lerp(SH[0][1], t) , SH[3][0].lerp(SH[3][1], t), 0.007, ROPE, 6)
    # (a hatch with its grating at the right, bales and a crate against the bulwark and a coil of rope at the left: all under the rail's height)
    HX0, HX1, HY0, HY1 = DK + 0.82, DK + 1.78, 0.95, 2.0; COAM = ("#7a5a3a", "#96744c")
    for nm, (x0, x1, y0, y1) in (("a", (HX0, HX1, HY0, HY0 + 0.08)), ("b", (HX0, HX1, HY1 - 0.08, HY1)), ("c", (HX0, HX0 + 0.08, HY0 + 0.08, HY1 - 0.08)), ("d", (HX1 - 0.08, HX1, HY0 + 0.08, HY1 - 0.08))): wbox(T + f"coaming {nm}", x0, x1, y0, y1, 0.0, 0.18, *COAM, 0)
    box(T + "hatch dark", HX0 + 0.08, HX1 - 0.08, HY0 + 0.08, HY1 - 0.08, 0.0, 0.1, fc("#14100c", 0.9)); GR = fc("#a88a5e", 0.7)
    for i in range(9): mb(GR, HX0 + 0.12 + i * 0.09, HX0 + 0.155 + i * 0.09, HY0 + 0.08, HY1 - 0.08, 0.13, 0.16)
    for i in range(10): mb(GR, HX0 + 0.08, HX1 - 0.08, HY0 + 0.12 + i * 0.09, HY0 + 0.155 + i * 0.09, 0.115, 0.13)
    flush("dk grating")
    BURL = mottle("#a8905e", "#bca46e", (0.5, 0.46, 0.42), 0.08, 0.95, 0.004, 30.0)
    slab(T + "bale 0", (DK - 1.1, 2.27, 0.21), (0.5, 0.46, 0.42), BURL); slab(T + "bale 1", (DK - 1.13, 2.25, 0.62), (0.48, 0.44, 0.4), BURL, (0, 0, 0.12))
    for k, bz in enumerate((0.21, 0.62)): box(T + f"bale tie {k}", DK - 1.37 if k == 0 else DK - 1.39, DK - 0.84 if k == 0 else DK - 0.87, 2.2, 2.24, bz - 0.215, bz + 0.215, fc("#5a4a30", 0.9))
    slab(T + "crate", (DK - 1.12, 1.66, 0.2), (0.44, 0.4, 0.4), tex("rough_wood", 1.8, "#d8b488"), (0, 0, -0.1))
    for k in range(4): ring(T + f"coil {k}", (DK - 0.98, 1.02, 0.03 + k * 0.04), 0.24 - k * 0.012, 0.022, fc("#b8a070", 0.95))
    clouds("dk", [(DK - 1500, 5200, 1100, 1.2), (DK + 500, 6000, 2000, 1.4), (DK + 2100, 5000, 1200, 1.1), (DK - 3000, 5600, 1700, 1.3)])
J_PLACES["deck"] = [DK, 0.0, 0.0]

# ==== 4. a London coffeehouse, (J0 + 800, 0): the table's top at z = 0.78 (x -1.5..1.5, y 0.5..1.2); the back wall's face at y = 2.6, its window x 0.9..2.1, z 1.1..2.3 ====
if on("coffee"):
    T = "jk cf "; PLAST = mottle("#c9b48a", "#d6c298", (5.6, 0.03, 1.8), 0.5); OAKD = fc("#5a3e26", 0.6); OAKB = fc("#6e4e30", 0.6)
    room("cf", CF, -2.8, 2.8, -2.6, 2.6, 2.9, fc("#b09a74", 0.9), tex("old_wooden_floor_02", 0.5, "#b89a78", (5.6, 5.4, 0.05)), fc("#c9b99a", 0.9))
    for k in range(7): wbox(T + f"beam {k}", CF - 2.7 + k * 0.9 - 0.08, CF - 2.7 + k * 0.9 + 0.08, -2.6, 2.6, 2.72, 2.9, *DOAK, 1, "wall", 0.7)
    panels(CF - 2.8, CF + 2.8, 2.6, 0.0, 1.1, 8, 1, OAKD, OAKB)      # (the back wall: oak panelling to the dado, plain warm plaster over it, the window cut in at the right)
    for nm, (x0, x1, z0, z1) in (("l", (-2.8, 0.9, 1.1, 2.9)), ("r", (2.1, 2.8, 1.1, 2.9)), ("t", (0.9, 2.1, 2.3, 2.9))): box(T + f"plaster {nm}", CF + x0, CF + x1, 2.6, 2.63, z0, z1, PLAST, "wall")
    mb(OAKB, CF - 2.8, CF + 2.8, 2.57, 2.6, 1.1, 1.16); flush("cf wall", "wall")
    box(T + "window glass", CF + 0.9, CF + 2.1, 2.62, 2.64, 1.1, 2.3, matte(flat(T + "glass", "#e8eee8", 0.4, 0.0, "#e4ece6", 1.1))); WFR = fc("#4a3424", 0.6)      # (the glass plain and pale: the film draws the sun crossing it)
    for nm, (x0, x1, z0, z1) in (("l", (0.8, 0.9, 1.0, 2.4)), ("r", (2.1, 2.2, 1.0, 2.4)), ("b", (0.9, 2.1, 1.0, 1.1)), ("t", (0.9, 2.1, 2.3, 2.4))): mb(WFR, CF + x0, CF + x1, 2.55, 2.63, z0, z1)
    mb(WFR, CF + 0.74, CF + 2.26, 2.48, 2.63, 0.95, 1.0); mb(OAKB, CF + 0.56, CF + 0.8, 2.575, 2.6, 1.1, 2.3); mb(OAKB, CF + 2.2, CF + 2.44, 2.575, 2.6, 1.1, 2.3); flush("cf window", "wall")      # (its sill and its folded shutters)
    for k, sz in enumerate((1.88, 2.24)):      # (two shelves of coffee pots, cups and dishes over the men's heads, right of the almanac's bare wall)
        wbox(T + f"shelf {k}", CF - 0.5, CF + 0.74, 2.4, 2.6, sz, sz + 0.03, *OAK, 0)
        for sx in (-0.44, 0.68): box(T + f"bracket {k} {sx}", CF + sx - 0.015, CF + sx + 0.015, 2.42, 2.6, sz - 0.12, sz, OAKD)
    def pot(nm, x, z, m, s=1.0):      # (a tall coffee pot: a tapered body, a lid, a spout, a handle)
        tube(nm, x, 2.5, z, z + 0.2 * s, 0.07 * s, m, 16, 0.045 * s); tube(nm + " lid", x, 2.5, z + 0.2 * s, z + 0.25 * s, 0.047 * s, m, 16, 0.008); rod(nm + " spout", (x + 0.05 * s, 2.5, z + 0.07 * s), (x + 0.13 * s, 2.5, z + 0.17 * s), 0.012 * s, m, 8, 0.007 * s); ring(nm + " handle", (x - 0.075 * s, 2.5, z + 0.11 * s), 0.045 * s, 0.008 * s, fc("#2a1e16", 0.6), (math.pi / 2, 0, 0))
    COPPER = flat(T + "copper", "#b0623a", 0.3, 0.9); PEWTER = flat(T + "pewter", "#8e9296", 0.35, 0.9); CHINA = fc("#ece6d8", 0.3)
    pot(T + "pot 0", CF - 0.3, 1.91, COPPER); pot(T + "pot 1", CF + 0.42, 1.91, PEWTER, 0.9); pot(T + "pot 2", CF - 0.02, 2.27, PEWTER, 1.05); pot(T + "pot 3", CF + 0.54, 2.27, COPPER, 0.85)
    for k, (cx, sz) in enumerate(((-0.1, 1.91), (0.0, 1.91), (0.1, 1.91), (0.62, 1.91), (-0.36, 2.27), (-0.25, 2.27), (0.2, 2.27), (0.31, 2.27))): tube(T + f"cup {k}", CF + cx, 2.5, sz, sz + 0.05, 0.032, CHINA, 12, 0.022)
    tube(T + "sugar loaf", CF + 0.24, 2.5, 1.91, 2.12, 0.05, fc("#f2efe6", 0.8), 16, 0.006)
    wbox(T + "pipe rack", CF - 0.22, CF + 0.22, 2.56, 2.6, 1.62, 1.7, *OAK, 0); CLAY = fc("#efe9da", 0.7)      # (a rack of long clay pipes between the two men)
    for k in range(8): px = CF - 0.175 + k * 0.05; rod(T + f"pipe {k}", (px, 2.55, 1.66), (px + rk.uniform(-0.01, 0.01), 2.56, 1.27), 0.004, CLAY, 6); tube(T + f"pipe bowl {k}", px, 2.545, 1.25, 1.285, 0.011, CLAY, 8)
    # (the hearth off the picture's left: its fire's glow reaches the left wall and the floor)
    HSTONE = fc("#8a8478", 0.9); box(T + "hearth l", CF - 2.7, CF - 2.5, 2.3, 2.6, 0.0, 1.25, HSTONE); box(T + "hearth r", CF - 1.7, CF - 1.5, 2.3, 2.6, 0.0, 1.25, HSTONE); box(T + "hearth top", CF - 2.74, CF - 1.46, 2.26, 2.6, 1.25, 1.42, HSTONE)
    box(T + "hearth back", CF - 2.5, CF - 1.7, 2.56, 2.6, 0.0, 1.25, fc("#1a1410", 0.9)); box(T + "fire", CF - 2.4, CF - 1.8, 2.36, 2.54, 0.02, 0.3, flat(T + "fire mat", "#ff9a3a", 0.6, 0.0, "#ff7a20", 9.0))
    lamp(T + "fire light", "POINT", (CF - 2.1, 2.1, 0.5), 44, "#ff8a3a", 0.2)
    box(T + "table top", CF - 1.5, CF + 1.5, 0.5, 1.2, 0.72, 0.78, fc("#7a5636", 0.5)); box(T + "table front", CF - 1.5, CF + 1.5, 0.5, 0.53, 0.0, 0.72, fc("#5e4028", 0.6))      # (the table in the film's own colours, its top bare: the film redraws it over the figures)
    for sx in (-1, 1): box(T + f"table end {sx}", CF + sx * 1.485 - 0.015, CF + sx * 1.485 + 0.015, 0.53, 1.2, 0.0, 0.72, fc("#5e4028", 0.6))
    lamp(T + "window light", "AREA", (CF + 1.5, 2.45, 1.7), 30, "#eef2f4", 1.1, (CF - 0.2, 0.2, 0.9)); lamp(T + "fill", "AREA", (CF - 0.8, -2.2, 2.3), 64, "#ffdcb0", 2.5, (CF, 1.8, 1.3))
J_PLACES["coffee"] = [CF, 1.7, 0.0]

# ==== 5. a Commons committee room, (J0 + 1000, 0): the long green table's top at z = 0.78 (x -1.6..1.6, y 0.5..1.3); the back wall's face at y = 2.6 ====
if on("committee", "committeeC", "jar"):
    T = "jk cr "; OF = fc("#3e2c1d", 0.55); OB = fc("#523a26", 0.5)
    room("cr", CR, -3.2, 3.2, -3.4, 2.6, 3.5, fc("#3a2a1c", 0.7), tex("dark_wooden_planks", 1.0, "#a08a70", (6.4, 6.2, 0.05)), fc("#4a4034", 0.9))
    panels(CR - 3.2, CR + 3.2, 2.6, 0.0, 1.0, 10, 1, OF, OB); panels(CR - 3.2, CR + 3.2, 2.6, 1.0, 3.2, 10, 1, OF, OB); mb(OB, CR - 3.2, CR + 3.2, 2.54, 2.6, 3.2, 3.5); mb(OB, CR - 3.2, CR + 3.2, 2.56, 2.6, 0.98, 1.06)      # (dark oak panelling: a dado, tall panels, a cornice)
    for sx in (-3.2, 3.17): mb(OF, CR + sx, CR + sx + 0.03, -3.4, 2.6, 0.0, 3.5)
    flush("cr panelling", "wall")
    # (a tall arched window between the two men, the night in it; a sconce over each man's head)
    WX0, WX1, WZ0, WZ1 = CR - 0.32, CR + 0.42, 1.25, 2.6; NIGHTG = matte(flat(T + "night glass", "#16233f", 0.15, 0.0, "#22386a", 0.3)); LEAD = fc("#1a1c20", 0.6); WST = fc("#6a563e", 0.6)
    box(T + "window glass", WX0, WX1, 2.566, 2.6, WZ0, WZ1, NIGHTG); bpy.ops.mesh.primitive_cylinder_add(radius=0.37, depth=0.036, vertices=40, location=(CR + 0.05, 2.582, WZ1), rotation=(math.pi / 2, 0, 0)); named(T + "window arch glass", NIGHTG)
    for k in range(1, 4): mb(LEAD, WX0, WX1, 2.555, 2.566, WZ0 + k * 0.34 - 0.008, WZ0 + k * 0.34 + 0.008)
    mb(LEAD, CR + 0.042, CR + 0.058, 2.555, 2.566, WZ0, WZ1 + 0.36); mb(WST, WX0 - 0.09, WX0, 2.54, 2.6, WZ0 - 0.09, WZ1); mb(WST, WX1, WX1 + 0.09, 2.54, 2.6, WZ0 - 0.09, WZ1); mb(WST, WX0 - 0.13, WX1 + 0.13, 2.5, 2.6, WZ0 - 0.14, WZ0 - 0.09); flush("cr window", "wall")
    v = []; f = []; n_ = 20
    for i in range(n_ + 1): a = math.pi * i / n_; v += [(CR + 0.05 + 0.37 * math.cos(a), 2.54, WZ1 + 0.37 * math.sin(a)), (CR + 0.05 + 0.46 * math.cos(a), 2.54, WZ1 + 0.46 * math.sin(a))]
    for i in range(n_): f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    quads(T + "window arch", v, f, WST, "wall")
    for k, sx in enumerate((-0.78, 0.88)):
        box(T + f"sconce plate {k}", CR + sx - 0.05, CR + sx + 0.05, 2.56, 2.58, 2.3, 2.52, BRASS); rod(T + f"sconce arm {k}", (CR + sx, 2.57, 2.36), (CR + sx, 2.44, 2.38), 0.007, BRASS, 8); tube(T + f"sconce cup {k}", CR + sx, 2.44, 2.37, 2.395, 0.022, BRASS, 12); candle(f"cr sconce {k}", CR + sx, 2.44, 2.395, 2.2, 0.12)
    box(T + "table top", CR - 1.6, CR + 1.6, 0.5, 1.3, 0.72, 0.78, fc("#2e5a44", 0.95)); box(T + "table front", CR - 1.6, CR + 1.6, 0.5, 0.53, 0.0, 0.72, fc("#4a3222", 0.6))      # (the long table in the film's own colours, its green top bare: the film draws the jar and the candle and redraws the table)
    for sx in (-1, 1): box(T + f"table end {sx}", CR + sx * 1.585 - 0.015, CR + sx * 1.585 + 0.015, 0.53, 1.3, 0.0, 0.72, fc("#4a3222", 0.6))
    lamp(T + "table candle light", "POINT", (CR + 0.1, 1.05, 1.27), 5.0, "#ffb868", 0.02)      # (the light of the film's own candle on the table)
    lamp(T + "fill", "AREA", (CR - 1.4, -2.9, 2.4), 44, "#ffd2a0", 3.0, (CR, 1.9, 1.4)); lamp(T + "fill r", "AREA", (CR + 2.6, -1.0, 2.2), 15, "#e0c8a8", 2.0, (CR + 1.5, 2.2, 1.2))
J_PLACES["committee"] = [CR, 1.75, 0.0]

# ==== 6. a Caribbean harbour, (J0 + 1400, 0): the stone fort on its rocky headland at (+35, 170), its seaward wall face at y = 166, its flagpole's top at (+35, 170, 34) ====
if on("fort", "fortD"):
    T = "jk hf "; SEAC = SEAB if DAY else ("#1d2e3a", "#3a5360")
    water(T + "sea", HF, 4200.0, 9000.0, 9600.0, 0.0, *SEAC, 0.22 if DAY else 0.08, 0.4 if DAY else 0.06, s1=0.3 if DAY else 0.9, s2=0.05 if DAY else 0.14)
    ROCKM = tex("rock_face_03", 0.12, "#b0a48a" if DAY else "#5a5448"); ball(T + "headland", HF + 36, 184, -3, 36, 31, 13, ROCKM, "floor", 4)
    for k in range(16): rock(T + f"rock {k}", HF + 6 + k * 4.2 + rk.uniform(-1.5, 1.5), 154 + rk.uniform(0, 7), rk.uniform(-0.6, 1.2), rk.uniform(2.2, 4.2), 0.6, ROCKM)
    FS = fc("#cbbb90" if DAY else "#5e5646", 0.9); FS2 = fc("#b3a47a" if DAY else "#50493b", 0.9); FD = fc("#2a241c" if DAY else "#16130f", 0.9)
    box(T + "fort mass", HF + 14.5, HF + 55.5, 168.5, 191.5, 3.0, 13.0, FS2); box(T + "fort wall", HF + 12, HF + 58, 166, 168.5, 3.0, 20.0, FS)      # (the seaward wall: its face at y = 166, x 12..58, z up to 20)
    for nm, (x0, x1, y0, y1) in (("l", (12, 14.5, 168.5, 194)), ("r", (55.5, 58, 168.5, 194)), ("b", (12, 58, 191.5, 194))): box(T + f"fort wall {nm}", HF + x0, HF + x1, y0, y1, 3.0, 20.0, FS)
    for k in range(14): mb(FS, HF + 12.4 + k * 3.3, HF + 14.2 + k * 3.3, 166, 167.2, 20.0, 21.4)      # (merlons, a string course, gun ports)
    mb(FS2, HF + 12, HF + 58, 165.8, 166, 12.5, 13.0)
    for gx in (17.5, 22.5, 43.5, 49.5): mb(FD, HF + gx - 0.7, HF + gx + 0.7, 165.94, 166.1, 14.2, 15.4)
    flush("hf fort", "wall")
    tube(T + "tower a", HF + 13, 167.5, 2.0, 24.0, 5.2, FS, 28, 5.0); tube(T + "tower a cap", HF + 13, 167.5, 24.0, 25.3, 5.6, FS2, 28)
    tube(T + "tower b", HF + 35, 170, 2.0, 26.0, 5.8, FS, 28, 5.5); tube(T + "tower b cap", HF + 35, 170, 26.0, 27.2, 6.1, FS2, 28)      # (the highest tower, the flagpole on it: no flag)
    tube(T + "flagpole", HF + 35, 170, 27.2, 34.0, 0.14, fc("#e8e2d2", 0.6), 10, 0.08); ball(T + "flagpole truck", HF + 35, 170, 34.0, 0.2, 0.2, 0.14, fc("#c8a24a", 0.5), "prop", 2)
    box(T + "barracks", HF + 22, HF + 50, 176, 189, 13.0, 21.0, fc("#e6dcc2" if DAY else "#6a6456", 0.9)); gable(T + "barracks roof", HF + 21.4, HF + 50.6, 175.2, 189.8, 21.0, 24.4, fc("#b8553a" if DAY else "#5a3428", 0.8))
    # (the shore behind and to the left: sand, green land, a few white houses with red roofs, a jetty, palms; green hills behind and a far coast to the right)
    box(T + "shore sand", HF - 800, HF + 1600, 214, 236, -1.0, 1.6, fc("#e6d6a8", 0.95), "floor"); box(T + "shore land", HF - 800, HF + 1600, 232, 2600, -1.0, 2.4, fc("#6f9a58", 0.95), "floor")
    ball(T + "neck", HF + 44, 214, -4, 40, 26, 12, fc("#7a9a5a", 0.95), "floor", 3)
    WH = fc("#f2ece0", 0.9); RR = fc("#b8553a", 0.8)
    for k, (hx, hy, w, d, h) in enumerate(((-56, 246, 11, 9, 6), (-42, 260, 9, 8, 5), (-30, 244, 12, 9, 7), (-14, 254, 10, 8, 5.5), (-2, 246, 9, 8, 6), (-70, 262, 11, 9, 5), (-92, 250, 10, 8, 5.5), (-120, 256, 8, 7, 5), (-24, 274, 12, 9, 6))): house(T + f"house {k}", HF + hx, hy, 2.4, w, d, h, WH, RR)
    box(T + "church", HF - 49, HF - 43, 272, 278, 2.4, 15.0, WH); tube(T + "church cap", HF - 46, 275, 15.0, 18.5, 3.6, RR, 4, 0.1)
    for k in range(8): mb(fc("#6a5238", 0.8), HF - 40 + (k % 2) * 3.2, HF - 39.6 + (k % 2) * 3.2, 192 + (k // 2) * 6, 192.4 + (k // 2) * 6, -1.0, 1.5)
    mb(fc("#8a6c48", 0.8), HF - 40.4, HF - 36, 190, 216, 1.5, 1.8); flush("hf jetty")
    def palm(nm, x, y, z, h):      # (a palm: a leaning trunk and a crown of drooping fronds)
        lean = Vector((rk.uniform(-0.12, 0.12), rk.uniform(-0.1, 0.1), 1.0)).normalized(); top = Vector((x, y, z)) + lean * h; rod(nm + " trunk", (x, y, z - 0.5), top, 0.3, fc("#8a7458", 0.9), 8, 0.17)
        v = []; f = []
        for i in range(9):
            a = i * 0.698 + rk.uniform(-0.15, 0.15); u = Vector((math.cos(a), math.sin(a), 0.0)); p = Vector((-u.y, u.x, 0.0)); mid = top + u * 1.9 + Vector((0, 0, 0.55)); tip = top + u * 3.9 + Vector((0, 0, -1.1 + rk.uniform(-0.4, 0.3))); n0 = len(v)
            v += [tuple(top), tuple(mid - p * 0.55), tuple(mid + p * 0.55), tuple(tip)]; f += [(n0, n0 + 1, n0 + 2), (n0 + 1, n0 + 3, n0 + 2)]
        quads(nm + " crown", v, f, fc(rk.choice(["#3f7a3a", "#4a8a40", "#35703a"]), 0.9))
    for k, (px, py) in enumerate(((-140, 238), (-118, 236), (-100, 240), (-78, 238), (-62, 237), (-48, 240), (-22, 238), (-8, 236), (-160, 244), (74, 236), (88, 240), (110, 238), (134, 242), (160, 238), (-36, 266), (-84, 268), (8, 240), (-64, 252))): palm(T + f"palm {k}", HF + px, py, 2.2, rk.uniform(8, 11.5))
    HG = [fc(c, 0.95) for c in (("#5f8f4c", "#6f9a56", "#55844a", "#7aa25e", "#648e50") if DAY else ("#3a4e38", "#44583e", "#344a36", "#4a5e42", "#3e523a"))]
    HILLS = ((-480, 560, 300, 220, 60), (-270, 640, 250, 240, 78), (330, 640, 230, 200, 60), (640, 720, 320, 240, 95), (-760, 760, 380, 260, 100), (-330, 980, 430, 300, 115), (120, 1150, 500, 300, 30), (1050, 820, 420, 260, 110), (-110, 380, 130, 90, 26), (300, 400, 170, 90, 28), (640, 420, 220, 110, 44), (980, 480, 260, 130, 60))
    for k, (hx, hy, rx, ry, rz) in enumerate(HILLS): ball(T + f"hill {k}", HF + hx, hy, -6, rx, ry, rz, HG[k % 5], "prop", 4)
    def ground(x, y): return max([2.4] + [-6 + rz * math.sqrt(1 - ((x - hx) / rx) ** 2 - ((y - hy) / ry) ** 2) for (hx, hy, rx, ry, rz) in HILLS if ((x - hx) / rx) ** 2 + ((y - hy) / ry) ** 2 < 1])
    TREE = [fc(c, 0.95) for c in (("#3f6a3a", "#4a7440", "#35603a") if DAY else ("#28382a", "#2e4030", "#243426"))]
    for k in range(60): tx = rk.uniform(-520, 420); ty = rk.uniform(300, 620); r = rk.uniform(7, 14); ball(T + f"trees {k}", HF + tx, ty, ground(tx, ty) + r * 0.2, r * 1.3, r, r * 0.75, TREE[k % 3], "prop", 2)      # (tree clumps on the slopes behind the shore)
    if DAY: clouds("hf", [(HF - 1300, 5200, 1500, 1.2), (HF + 400, 6000, 2400, 1.4), (HF + 2000, 5000, 1700, 1.1), (HF - 2800, 5600, 2200, 1.3), (HF + 3400, 5800, 2600, 1.4)])
    else:      # (dusk: a few lit windows in the town, and the low sun behind the fort seen only in the water as a soft path)
        for k, (hx, hy) in enumerate(((-128, 241.4), (-92, 239.4), (-70, 247.9), (-52, 241.9), (-18, 244.4))): box(T + f"lit window {k}", HF + hx - 0.6, HF + hx + 0.6, hy - 0.2, hy, 4.2, 5.6, flat(T + f"lit {k}", "#ffd08a", 0.4, 0.0, "#ffc070", 6.0))
        g = ball(T + "glint", HF + 77, 200, 27, 3.8, 3.8, 3.8, flat(T + "glint mat", "#ffb070", 0.5, 0.0, "#ffa060", 5.0), "prop", 3); g.visible_camera = False; g.visible_diffuse = False; g.visible_shadow = False
J_PLACES["fort"] = [HF + 35, 170.0, 34.0]; J_PLACES["stone"] = [HF + 27, 166.0, 15.0]

# ==== 7. a map table, (J0 + 1700, 0): the table's top at z = 0.8, the blank sheet on it (x -0.62..0.62, y -0.95..0.95; the film draws on it at z = 0.806) ====
if on("map", "mapMP"):
    T = "jk mt "; OF = fc("#4a3524", 0.55); OB = fc("#5e4630", 0.5)
    room("mt", MT, -3.2, 3.2, -4.0, 2.6, 4.8, fc("#5a5040", 0.9), tex("dark_wooden_planks", 1.0, "#e0ccae", (6.4, 6.8, 0.05)), fc("#4a4236", 0.9))
    panels(MT - 3.2, MT + 3.2, 2.6, 0.0, 1.0, 9, 1, OF, OB); panels(MT - 3.2, MT + 3.2, 2.6, 1.0, 3.0, 9, 1, OF, OB); mb(OB, MT - 3.2, MT + 3.2, 2.56, 2.6, 0.98, 1.06); flush("mt panelling", "wall")
    NG = matte(flat(T + "night glass", "#1a2a4a", 0.15, 0.0, "#2a4478", 0.34)); WFR = fc("#6a563e", 0.6)      # (one window behind the old man's left shoulder, the night in it)
    box(T + "window glass", MT + 0.55, MT + 1.45, 2.566, 2.6, 1.15, 2.45, NG); frame(T + "window frame", MT + 0.47, MT + 1.53, 1.07, 2.53, 2.54, 2.6, 0.08, WFR); frame(T + "window bars", MT + 0.55, MT + 1.45, 1.15, 2.45, 2.552, 2.566, 0.022, fc("#1a1c20", 0.6), 3, 4)
    mbox(T + "rug", MT - 2.4, MT + 2.4, -2.8, 2.56, 0.0, 0.012, "#3e4a34", "#4c5a3e", "floor", size=0.35)
    for k, (x0, x1, y0, y1) in enumerate(((-2.2, 2.2, 2.2, 2.34), (-2.2, 2.2, -2.6, -2.46), (-2.2, -2.06, -2.46, 2.2), (2.06, 2.2, -2.46, 2.2))): box(T + f"rug band {k}", MT + x0, MT + x1, y0, y1, 0.012, 0.016, fc("#a8854c", 0.95), "floor")
    tbox(T + "table", MT - 0.86, MT + 0.86, -1.16, 1.16, 0.74, 0.8, "dark_wooden_planks", 1.3, "#c89a6c"); wbox(T + "apron", MT - 0.8, MT + 0.8, -1.1, 1.1, 0.62, 0.74, *OAK, 1)
    for (lx, ly) in ((-0.74, -1.04), (0.74, -1.04), (-0.74, 1.04), (0.74, 1.04)): wbox(T + f"leg {lx} {ly}", MT + lx - 0.05, MT + lx + 0.05, ly - 0.05, ly + 0.05, 0.0, 0.62, *OAK, 2)
    mbox(T + "sheet", MT - 0.62, MT + 0.62, -0.95, 0.95, 0.8, 0.805, "#e2d6b6", "#efe5c8", size=0.5)
    # (on the table's edges, off the sheet: a brass divider, a candle in its stick, an inkwell and a quill, books, a ruler, a stick of sealing wax)
    rod(T + "divider a", (MT + 0.70, -0.62, 0.807), (MT + 0.745, -0.40, 0.807), 0.005, BRASS, 8, 0.001); rod(T + "divider b", (MT + 0.79, -0.60, 0.807), (MT + 0.745, -0.40, 0.807), 0.005, BRASS, 8, 0.001); tube(T + "divider hinge", MT + 0.745, -0.40, 0.8, 0.818, 0.011, BRASS, 12)
    tube(T + "stick foot", MT + 0.74, 0.98, 0.8, 0.815, 0.06, BRASS, 20); tube(T + "stick stem", MT + 0.74, 0.98, 0.815, 0.93, 0.012, BRASS, 10); tube(T + "stick cup", MT + 0.74, 0.98, 0.93, 0.95, 0.022, BRASS, 12); candle("mt candle", MT + 0.74, 0.98, 0.95, 2.6, 0.15)
    tube(T + "inkwell", MT - 0.74, 1.0, 0.8, 0.85, 0.035, flat(T + "pewter", "#8e9296", 0.35, 0.9), 16); rod(T + "quill", (MT - 0.74, 1.0, 0.84), (MT - 0.66, 1.07, 1.06), 0.004, fc("#efe9da", 0.7), 6, 0.012)
    box(T + "book 0", MT - 0.83, MT - 0.67, 0.42, 0.66, 0.8, 0.845, fc("#6a2e26", 0.7)); box(T + "book 1", MT - 0.82, MT - 0.68, 0.44, 0.64, 0.845, 0.88, fc("#3a4a34", 0.7))
    slab(T + "ruler", (MT + 0.74, 0.2, 0.804), (0.034, 0.46, 0.004), fc("#c9a86a", 0.5), (0, 0, math.radians(4))); rod(T + "wax", (MT - 0.76, -0.3, 0.806), (MT - 0.72, -0.16, 0.806), 0.006, fc("#a82a22", 0.5), 8)
    lamp(T + "lamp", "SPOT", (MT, 0.1, 2.95), 64, "#ffdcae", 0.1, (MT, 0.0, 0.8), 74, 0.9); lamp(T + "spill", "POINT", (MT, 0.1, 2.9), 14, "#ffd9a8", 0.12)      # (a hanging light over the table, out of the picture)
    lamp(T + "fill", "AREA", (MT - 1.5, -2.5, 3.6), 48, "#b4bccb", 2.5, (MT, 0.6, 0.0)); lamp(T + "fill 2", "AREA", (MT + 2.6, -1.2, 3.2), 60, "#c9c2b8", 2.0, (MT + 1.2, 0.3, 0.0)); lamp(T + "wall fill", "AREA", (MT - 0.6, -1.0, 2.2), 22, "#ffd2a0", 2.0, (MT, 2.6, 1.6))
J_PLACES["map"] = [MT, 0.0, 0.8]

# ==== 8. a medal maker's bench, (J0 + 1900, 0): the bench top at z = 0.85 (x -0.9..0.9, y 0.3..1.1); the maker stands behind it at (+0.1, 1.5) ====
if on("bench", "maker"):
    T = "jk ws "
    room("ws", WS, -2.6, 2.6, -3.0, 2.4, 2.8, fc("#b8aa90", 0.9), tex("rock_tile_floor", 0.5, "#b8a890", (5.2, 5.6, 0.05)), fc("#a89a80", 0.9))
    box(T + "back plaster", WS - 2.6, WS + 2.6, 2.4, 2.43, 0.0, 2.8, mottle("#b9aa8c", "#c8b99a", (5.2, 0.03, 2.8), 0.5), "wall")
    box(T + "window glass", WS + 0.55, WS + 1.15, 2.385, 2.4, 1.45, 2.15, matte(flat(T + "glass", "#e8eee8", 0.4, 0.0, "#e4ece6", 0.9))); frame(T + "window frame", WS + 0.48, WS + 1.22, 1.38, 2.22, 2.35, 2.4, 0.07, fc("#4a3424", 0.6)); frame(T + "window leads", WS + 0.55, WS + 1.15, 1.45, 2.15, 2.375, 2.385, 0.014, fc("#2a2c30", 0.6), 3, 4)
    wbox(T + "tool board", WS - 1.5, WS - 0.3, 2.36, 2.4, 1.56, 1.66, *OAK, 0); wbox(T + "shelf", WS - 1.5, WS - 0.3, 2.2, 2.4, 1.98, 2.01, *OAK, 0); STEEL = flat(T + "steel", "#7a7e84", 0.35, 0.9); HANDLE = fc("#7a5a3a", 0.7)      # (a rack of files, hammers and tongs, a shelf of boxes and jars, at the left)
    for k in range(9):
        tx = WS - 1.42 + k * 0.13; ln = rk.uniform(0.18, 0.3); rod(T + f"tool {k}", (tx, 2.35, 1.58), (tx, 2.35, 1.58 - ln), 0.007, STEEL, 6); rod(T + f"tool handle {k}", (tx, 2.35, 1.66), (tx, 2.35, 1.56), 0.013, HANDLE, 8)
    for k, (bx, bw, bh, col) in enumerate(((-1.42, 0.18, 0.12, "#7a5a3a"), (-1.2, 0.12, 0.16, "#5a6a5a"), (-1.02, 0.2, 0.1, "#8a7a5a"), (-0.76, 0.1, 0.18, "#6a4a3a"), (-0.6, 0.16, 0.12, "#7a6a4a"))): box(T + f"shelf box {k}", WS + bx, WS + bx + bw, 2.24, 2.38, 2.01, 2.01 + bh, fc(col, 0.8))
    BT = grain("#77583a", "#96744e", (1.8, 0.8, 0.06), 0, 0.6, 30.0); box(T + "bench top", WS - 0.9, WS + 0.9, 0.3, 1.1, 0.79, 0.85, BT); box(T + "bench front", WS - 0.9, WS + 0.9, 0.3, 0.33, 0.0, 0.79, fc("#5e4028", 0.6))      # (the bench, its top scarred; the film redraws it in its own colours in the maker's plate)
    for sx in (-1, 1): box(T + f"bench end {sx}", WS + sx * 0.885 - 0.015, WS + sx * 0.885 + 0.015, 0.33, 1.1, 0.0, 0.79, fc("#5e4028", 0.6))
    SCAR = fc("#5e4428", 0.8)
    for k in range(34): a = rk.uniform(-0.1, 0.1); sx = rk.uniform(-0.8, 0.8); sy = rk.uniform(0.36, 1.04); ln = rk.uniform(0.05, 0.22); slab(T + f"scar {k}", (WS + sx, sy, 0.8508), (ln, rk.uniform(0.0015, 0.003), 0.002), SCAR, (0, 0, a))      # (knife scars along the grain: this far from the origin a thin thing can only lie along x without breaking into steps)
    IRONP = flat(T + "press iron", "#34363c", 0.5, 0.7)      # (a screw press at the bench's back left: its long iron foot reaches the bench plate's top left corner)
    box(T + "press foot", WS - 0.86, WS - 0.2, 0.92, 1.09, 0.85, 0.9, IRONP)
    for bx in (-0.8, -0.26): tube(T + f"press bolt {bx}", WS + bx, 1.0, 0.9, 0.915, 0.018, STEEL, 6)
    for bx in (-0.72, -0.44): tube(T + f"press pillar {bx}", WS + bx, 1.0, 0.9, 1.5, 0.028, IRONP, 16)
    box(T + "press yoke", WS - 0.78, WS - 0.38, 0.95, 1.05, 1.5, 1.58, IRONP); tube(T + "press screw", WS - 0.58, 1.0, 1.12, 1.76, 0.024, STEEL, 16); box(T + "press ram", WS - 0.63, WS - 0.53, 0.96, 1.04, 1.0, 1.12, IRONP); box(T + "press bed", WS - 0.66, WS - 0.5, 0.94, 1.06, 0.9, 0.95, STEEL)
    rod(T + "press arm", (WS - 0.93, 0.93, 1.76), (WS - 0.23, 1.07, 1.76), 0.014, IRONP, 10)
    for (bx, by) in ((-0.93, 0.93), (-0.23, 1.07)): ball(T + f"press weight {bx}", WS + bx, by, 1.76, 0.05, 0.05, 0.05, IRONP, "prop", 2)
    for k in range(6): px = WS + 0.13 + k * 0.026; rod(T + f"punch {k}", (px, 0.5 + k * 0.012, 0.857), (px + rk.uniform(-0.006, 0.006), 0.6 + k * 0.012, 0.857), 0.0065, STEEL, 8, 0.004)      # (punches, a small hammer, blanks, a loupe: round the clear middle)
    rod(T + "hammer handle", (WS - 0.25, 0.42, 0.862), (WS - 0.11, 0.6, 0.862), 0.009, HANDLE, 8); slab(T + "hammer head", (WS - 0.1, 0.612, 0.868), (0.07, 0.025, 0.028), STEEL, (0, 0, math.radians(-38)))
    for k, (dx, dy) in enumerate(((0.2, 0.86), (0.235, 0.9), (0.17, 0.93), (0.25, 0.98), (-0.2, 0.9))): tube(T + f"blank {k}", WS + dx, dy, 0.85, 0.853, 0.012, flat(T + f"blank mat {k}", "#c8a24a", 0.35, 0.9), 16)
    ring(T + "loupe", (WS - 0.17, 0.82, 0.858), 0.03, 0.006, BRASS)
    lamp(T + "window light", "AREA", (WS + 0.85, 2.25, 1.8), 30, "#eef2f4", 0.6, (WS, 0.7, 0.85)); lamp(T + "fill", "AREA", (WS - 0.8, -2.4, 2.3), 46, "#ffdcb0", 2.5, (WS, 1.6, 1.2))
J_PLACES["bench"] = [WS, 0.7, 0.85]
import json as _j; _j.dump({"places": J_PLACES}, open(os.path.join(ENGINE, SPEC_DIR, "places.json"), "w"), indent=1)
