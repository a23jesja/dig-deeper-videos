# The tulip mania 1637 in the Emu look: the film's sets, run by set.py for --spec src/videos/tulipMania only (exec'd in its globals: box, cyl,
# flat, pbr, hexc, OBJ, sc, bpy, math, Vector, LOOK, RSPEC, A). Our own places from primitives and CC0 textures, far from the other films' sets
# (x = U0), each built only in the look its own cameras are rendered in:
#  - the merchant's room at (U0, 0), look "night" (a closed room, its own daylight): a plain plastered wall with a patch of sun from a leaded
#    window at the left, a table under a red table rug (the film's scale stands on it), black and white floor tiles, an oak sideboard with
#    blue-and-white jars, two framed landscapes, a brass chandelier;
#  - a canal town at (U0 + 200, 0), look "day": a canal between two quays, tall houses with stepped gables, a bridge, a windmill's tower beyond
#    (its sails are the film's), a church tower;
#  - the harbour's fish stall at (U0 + 600, 0), look "day": a counter under a striped awning, barrels, sacks and bollards on the quay, the
#    water (the film moors its ships there), a far row of gables;
#  - a walled garden at (U0 + 800, 0), look "day": an old brick wall with an arched gate and espaliers, beds of plain tulips edged with box,
#    a gravel path, round trees and a gabled house beyond the wall;
#  - the tavern at (U0 + 1000, 0), look "night": plaster over oak panelling, a beamed ceiling, a high shelf of pewter and stoneware, a hanging
#    brass lantern, a hearth, a barrel on a stand, a leaded window with a snow-capped stepped gable outside; the slate (the film's) hangs on the back wall;
#  - a street door at (U0 + 1200, 0), look "day": a brick house front, two stone steps, a stone door frame (the door is the film's), a carved
#    stone over the lintel, a shuttered window, a boot scraper;
#  - a study of the 1840s at (U0 + 1400, 0), look "night": striped green wallpaper, shelves of books, a globe, a framed print, a desk with a
#    brown leather top, an oil lamp;
#  - an archive's reading room at (U0 + 1600, 0), look "night": steel shelves of boxes and tied bundles, a pale reading desk, a green lamp.
# No people in any set. No sum of money is written anywhere; nothing in any set can be read.
# This far from the origin a position has only 4 mm of precision along x: every mesh here is merged per place and material with its points
# kept relative to the place's own origin (OX), every texture runs on the mesh's own UVs (in metres), never on the world position, and each
# mesh has a second, tiny user 3 km under its place (flush), so that Cycles traces it in its own coordinates and round things stay round.
# Shadows from things only 2-3 mm proud still come ragged in the close plates: such things are in NOSHADOW.
import random
from mathutils import Euler
ru = random.Random(1637)
U0 = 36000.0
U_PLACES = {}
DAY = LOOK == "day"; NIGHT = LOOK == "night"
OX = [U0]
CAMS = {q["id"]: q["cam"] for q in RSPEC["shots"] if "plate" not in q}
SUNV = Vector((0.45, -0.35, 0.82)).normalized()      # (toward set.py's day sun)
def ray_pt(cid, px, py, dist):
    """the world point dist metres along a plate camera's ray through the picture point (px, py)"""
    C = CAMS[cid]; o = Vector(C["from"][0]); fw = (Vector(C["at"]) - o).normalized(); r = fw.cross(Vector((0, 0, 1))).normalized(); u = r.cross(fw); f = C["lens"] / 24 * 1920
    return o + (fw + r * ((px - 540) / f) - u * ((py - 960) / f)).normalized() * dist
def lamp(name, kind, loc, energy, col, size=0.3, aim=None, spot=None, blend=0.6):
    L = bpy.data.lights.new(name, kind); L.energy = energy; L.color = hexc(col)[:3]
    if kind == "AREA": L.size = size
    else: L.shadow_soft_size = size
    if spot: L.spot_size = math.radians(spot); L.spot_blend = blend
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    if aim is not None: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o

# ---- merged meshes: one per place, material and kind; each face carries its own UVs in metres ----
BUF = {}; NOSHADOW = set()
def _b(mat, kind): return BUF.setdefault((mat.name, kind), [mat, [], [], [], []])
def _hexa(bf, C, Lc, uo=0.0):      # (a six-sided solid from its eight corners (bottom ring, top ring); Lc: their flat coordinates, for the UVs)
    V = bf[1]; n = len(V); V += C
    for (i, j, k, l), (a, b) in (((0, 1, 5, 4), (0, 2)), ((1, 2, 6, 5), (1, 2)), ((2, 3, 7, 6), (0, 2)), ((3, 0, 4, 7), (1, 2)), ((4, 5, 6, 7), (0, 1)), ((3, 2, 1, 0), (0, 1))):
        bf[2].append((n + i, n + j, n + k, n + l)); bf[3] += [(Lc[q][a] + uo, Lc[q][b] + uo) for q in (i, j, k, l)]; bf[4].append(False)
def mbox(mat, x0, x1, y0, y1, z0, z1, kind="prop", uo=0.0):
    a0 = x0 - OX[0]; a1 = x1 - OX[0]; C = [(a0, y0, z0), (a1, y0, z0), (a1, y1, z0), (a0, y1, z0), (a0, y0, z1), (a1, y0, z1), (a1, y1, z1), (a0, y1, z1)]; _hexa(_b(mat, kind), C, C, uo)
def mobox(mat, c, s, rz=0.0, rx=0.0, ry=0.0, kind="prop", uo=0.0):
    """a box by its centre and size, turned rx, then ry, then rz (degrees)"""
    R = Euler((math.radians(rx), math.radians(ry), math.radians(rz)), "XYZ").to_matrix(); hx, hy, hz = s[0] / 2, s[1] / 2, s[2] / 2; o = Vector((c[0] - OX[0], c[1], c[2]))
    Lc = [(-hx, -hy, -hz), (hx, -hy, -hz), (hx, hy, -hz), (-hx, hy, -hz), (-hx, -hy, hz), (hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz)]; _hexa(_b(mat, kind), [tuple(o + R @ Vector(p)) for p in Lc], Lc, uo)
def mrod(mat, a, b, r0, r1=None, n=12, kind="prop", caps=True, smooth=True):
    """a round bar or a cone's frustum from a to b"""
    r1 = r0 if r1 is None else r1; P = Vector((a[0] - OX[0], a[1], a[2])); Q = Vector((b[0] - OX[0], b[1], b[2])); d = Q - P; Ln = d.length; d = d / Ln; u = d.orthogonal().normalized(); v = d.cross(u)
    bf = _b(mat, kind); V = bf[1]; s = len(V); E = [u * math.cos(6.2832 * k / n) + v * math.sin(6.2832 * k / n) for k in range(n)]
    for e in E: V.append(tuple(P + e * r0)); V.append(tuple(Q + e * r1))
    for k in range(n):
        i = s + 2 * k; j = s + 2 * ((k + 1) % n); bf[2].append((i, j, j + 1, i + 1)); bf[3] += [(k / n, 0.0), ((k + 1) / n, 0.0), ((k + 1) / n, Ln), (k / n, Ln)]; bf[4].append(smooth)
    if caps:
        for (C, r, rev) in ((P, r0, True), (Q, r1, False)):
            if r <= 1e-4: continue
            s2 = len(V); V += [tuple(C + e * r) for e in E]; bf[2].append(tuple(range(s2 + n - 1, s2 - 1, -1)) if rev else tuple(range(s2, s2 + n)))
            bf[3] += ([(0.5 + 0.5 * math.cos(6.2832 * k / n), 0.5 + 0.5 * math.sin(6.2832 * k / n)) for k in range(n)][::-1] if rev else [(0.5 + 0.5 * math.cos(6.2832 * k / n), 0.5 + 0.5 * math.sin(6.2832 * k / n)) for k in range(n)]); bf[4].append(False)
def mcyl(mat, x, y, z0, z1, r0, r1=None, n=16, kind="prop"): mrod(mat, (x, y, z0), (x, y, z1), r0, r1, n, kind)
def mlathe(mat, x, y, z, prof, n=20, axis="z", kind="prop"):
    """a turned shape: prof = [(radius, height), ...] from its foot up, about the upright axis through (x, y, z); axis "y": lying, its heights along +y; "x": along +x"""
    bf = _b(mat, kind); V = bf[1]; s = len(V); m = len(prof); ax = x - OX[0]; rm = max(p[0] for p in prof) * 6.2832
    def pt(r, h, k): c = r * math.cos(6.2832 * k / n); sn = r * math.sin(6.2832 * k / n); return (ax + c, y + sn, z + h) if axis == "z" else (ax + c, y + h, z - sn) if axis == "y" else (ax + h, y + c, z + sn)
    for (r, h) in prof: V += [pt(max(r, 1e-4), h, k) for k in range(n)]
    for i in range(m - 1):
        for k in range(n):
            a = s + i * n + k; b2 = s + i * n + (k + 1) % n; bf[2].append((a, b2, b2 + n, a + n)); bf[3] += [(rm * k / n, prof[i][1]), (rm * (k + 1) / n, prof[i][1]), (rm * (k + 1) / n, prof[i + 1][1]), (rm * k / n, prof[i + 1][1])]; bf[4].append(True)
    for (i, rev) in ((0, True), (m - 1, False)):
        if prof[i][0] > 1e-3:
            s2 = len(V); V += [pt(prof[i][0], prof[i][1], k) for k in range(n)]; bf[2].append(tuple(range(s2 + n - 1, s2 - 1, -1)) if rev else tuple(range(s2, s2 + n))); bf[3] += [(0.5, 0.5)] * n; bf[4].append(False)
def mball(mat, x, y, z, rx, ry, rz, nu=14, nv=8, kind="prop", zb=1.0, half=False):
    """a ball; zb: its lower half's own height (a cloud's flat base); half: the lower half only (a boat's hull, a bowl)"""
    bf = _b(mat, kind); V = bf[1]; s = len(V); ax = x - OX[0]; nr = nv // 2 if half else nv
    for j in range(nr + 1):
        p = math.pi * j / nv; r = max(math.sin(p), 1e-4); h = -math.cos(p) * (zb if j < nv / 2 else 1.0); V += [(ax + rx * r * math.cos(6.2832 * k / nu), y + ry * r * math.sin(6.2832 * k / nu), z + rz * h) for k in range(nu)]
    for j in range(nr):
        for k in range(nu):
            a = s + j * nu + k; b2 = s + j * nu + (k + 1) % nu; u0, u1, v0, v1 = 6.2832 * rx * k / nu, 6.2832 * rx * (k + 1) / nu, 3.1416 * rz * j / nv, 3.1416 * rz * (j + 1) / nv
            bf[2].append((a, b2, b2 + nu, a + nu)); bf[3] += [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]; bf[4].append(True)
def mquad(mat, pts, kind="prop", smooth=False):
    """one flat face from its corners (seen from both sides)"""
    bf = _b(mat, kind); s = len(bf[1]); bf[1] += [(p[0] - OX[0], p[1], p[2]) for p in pts]; bf[2].append(tuple(range(s, s + len(pts))))
    p0 = Vector(pts[0]); e1 = (Vector(pts[1]) - p0).normalized(); nr = e1.cross(Vector(pts[-1]) - p0).normalized(); e2 = nr.cross(e1); bf[3] += [((Vector(p) - p0).dot(e1), (Vector(p) - p0).dot(e2)) for p in pts]; bf[4].append(smooth)
def flush(tag):
    for (mn, kind), (mat, V, F, UV, SM) in list(BUF.items()):
        me = bpy.data.meshes.new(f"{tag} {mn}"[:60]); me.from_pydata(V, [], F); me.uv_layers.new(name="UVMap").data.foreach_set("uv", [q for p in UV for q in p])
        if any(SM): me.polygons.foreach_set("use_smooth", SM)
        me.update(); o = bpy.data.objects.new(me.name, me); sc.collection.objects.link(o); o.location = (OX[0], 0.0, 0.0); me.materials.append(mat); OBJ[o.name] = kind
        if mn in NOSHADOW: o.visible_shadow = False
        # (a second, tiny user of the same mesh, 3 km under the place: Cycles then keeps the mesh in its own coordinates and takes each ray into
        #  them, instead of moving the points out to x = 36000, where they would snap to a 4 mm grid and every round thing would come out ragged)
        tw = bpy.data.objects.new(me.name + " twin", me); sc.collection.objects.link(tw); tw.location = (OX[0], 0.0, -3000.0); tw.scale = (0.001, 0.001, 0.001)
    BUF.clear()

# ---- materials: flat colours, the CC0 textures and soft two-tone noise on the meshes' own UVs ----
_MAT = {}; _MN = [0]
def _new(name):
    _MN[0] += 1; m = bpy.data.materials.new(f"tu m{_MN[0]} {name}"[:58]); m.use_nodes = True; return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes["Principled BSDF"]
def fm(col, rough=0.7, metal=0.0, emit=None, estr=0.0):
    k = ("fm", col, rough, metal, emit, estr)
    if k not in _MAT:
        m, n, L, b = _new("flat"); b.inputs["Base Color"].default_value = hexc(col); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
        if emit: b.inputs["Emission Color"].default_value = hexc(emit); b.inputs["Emission Strength"].default_value = estr
        _MAT[k] = m
    return _MAT[k]
def utex(name, scale=1.0, tint=None, nstr=0.8, rough=None, rot=0.0):
    k = ("utex", name, scale, tint, nstr, rough, rot)
    if k in _MAT: return _MAT[k]
    m, n, L, b = _new(name); tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, scale); mp.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(rot)); L.new(tc.outputs["UV"], mp.inputs["Vector"])
    def img(kind, nc):
        t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.join(A, name, f"{name}_{kind}_2k.jpg"), check_existing=True)
        if nc: t.image.colorspace_settings.name = "Non-Color"
        L.new(mp.outputs["Vector"], t.inputs["Vector"]); return t
    d = img("diff", False)
    if tint: mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1.0; L.new(d.outputs["Color"], mx.inputs[6]); mx.inputs[7].default_value = hexc(tint); L.new(mx.outputs[2], b.inputs["Base Color"])
    else: L.new(d.outputs["Color"], b.inputs["Base Color"])
    if rough is None: L.new(img("rough", True).outputs["Color"], b.inputs["Roughness"])
    else: b.inputs["Roughness"].default_value = rough
    nm = n.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = nstr; L.new(img("nor_gl", True).outputs["Color"], nm.inputs["Color"]); L.new(nm.outputs["Normal"], b.inputs["Normal"])
    _MAT[k] = m; return m
def unoise(c1, c2, sx, sy, rough=0.8, p0=0.3, p1=0.7, detail=4.0, bump=0.0, bsc=60.0, metal=0.0, emit=0.0):
    """a soft two-tone noise, sx by sy cells to the metre"""
    k = ("unoise", c1, c2, sx, sy, rough, p0, p1, detail, bump, bsc, metal, emit)
    if k in _MAT: return _MAT[k]
    m, n, L, b = _new("noise"); tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (sx, sy, 1.0); L.new(tc.outputs["UV"], mp.inputs["Vector"])
    nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.0; nz.inputs["Detail"].default_value = detail; nz.inputs["Roughness"].default_value = 0.6; L.new(mp.outputs["Vector"], nz.inputs["Vector"])
    cr = n.new("ShaderNodeValToRGB"); e = cr.color_ramp.elements; e[0].position = p0; e[0].color = hexc(c1); e[1].position = p1; e[1].color = hexc(c2); L.new(nz.outputs["Fac"], cr.inputs["Fac"]); L.new(cr.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if bump:
        nb = n.new("ShaderNodeTexNoise"); nb.inputs["Scale"].default_value = bsc; nb.inputs["Detail"].default_value = 3.0; L.new(tc.outputs["UV"], nb.inputs["Vector"])
        bm = n.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 1.0; bm.inputs["Distance"].default_value = bump; L.new(nb.outputs["Fac"], bm.inputs["Height"]); L.new(bm.outputs["Normal"], b.inputs["Normal"])
    if emit: L.new(cr.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emit
    _MAT[k] = m; return m
def mottle(c1, c2, size=0.3, **kw): return unoise(c1, c2, 1.0 / size, 1.0 / size, **kw)      # (plaster, cloth, leather, soil: clouds of two near tones, size metres across)
def grain(c1, c2, along="u", fine=26.0, **kw): return unoise(c1, c2, 1.4 if along == "u" else fine, fine if along == "u" else 1.4, **kw)      # (furniture wood: streaks along the face's u (x or y) or v (up))
def ucheck(c1, c2, tile, rough=0.3, rot=0.0):
    m, n, L, b = _new("check"); tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.0 / tile, 1.0 / tile, 1.0); mp.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(rot)); mp.inputs["Location"].default_value = (0.0, 0.0, 0.5); L.new(tc.outputs["UV"], mp.inputs["Vector"])
    ck = n.new("ShaderNodeTexChecker"); ck.inputs["Color1"].default_value = hexc(c1); ck.inputs["Color2"].default_value = hexc(c2); ck.inputs["Scale"].default_value = 1.0; L.new(mp.outputs["Vector"], ck.inputs["Vector"])
    nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 2.5; nz.inputs["Detail"].default_value = 4.0; L.new(mp.outputs["Vector"], nz.inputs["Vector"])
    cr = n.new("ShaderNodeValToRGB"); e = cr.color_ramp.elements; e[0].position = 0.3; e[0].color = (0.72, 0.72, 0.72, 1); e[1].position = 0.7; e[1].color = (1, 1, 1, 1); L.new(nz.outputs["Fac"], cr.inputs["Fac"])
    mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1.0; L.new(ck.outputs["Color"], mx.inputs[6]); L.new(cr.outputs["Color"], mx.inputs[7]); L.new(mx.outputs[2], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough; return m
def ustripe(c1, c2, w, rough=0.85):
    """upright stripes, each w metres wide"""
    m, n, L, b = _new("stripe"); tc = n.new("ShaderNodeTexCoord"); sp = n.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["UV"], sp.inputs[0])
    a = n.new("ShaderNodeMath"); a.operation = "MULTIPLY"; a.inputs[1].default_value = 0.5 / w; L.new(sp.outputs["X"], a.inputs[0]); f = n.new("ShaderNodeMath"); f.operation = "FRACT"; L.new(a.outputs[0], f.inputs[0])
    g = n.new("ShaderNodeMath"); g.operation = "GREATER_THAN"; g.inputs[1].default_value = 0.5; L.new(f.outputs[0], g.inputs[0])
    mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; L.new(g.outputs[0], mx.inputs["Factor"]); mx.inputs[6].default_value = hexc(c1); mx.inputs[7].default_value = hexc(c2); L.new(mx.outputs[2], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough; return m
def water(x0, x1, y0, y1, z, deep, lite, rough=0.1, dist=0.03, s1=0.5, s2=3.0):
    """water: a dark body colour, two sizes of ripple in its bump (in metres, on the slab's own UVs)"""
    m, n, L, b = _new("water"); tc = n.new("ShaderNodeTexCoord")
    n1 = n.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = s1; n1.inputs["Detail"].default_value = 3.0; L.new(tc.outputs["UV"], n1.inputs["Vector"])
    n2 = n.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = s2; n2.inputs["Detail"].default_value = 3.0; L.new(tc.outputs["UV"], n2.inputs["Vector"])
    ad = n.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; ad.inputs[1].default_value = 3.0; L.new(n1.outputs["Fac"], ad.inputs[0]); L.new(n2.outputs["Fac"], ad.inputs[2])
    bm = n.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 1.0; bm.inputs["Distance"].default_value = dist; L.new(ad.outputs[0], bm.inputs["Height"]); L.new(bm.outputs["Normal"], b.inputs["Normal"])
    cr = n.new("ShaderNodeValToRGB"); e = cr.color_ramp.elements; e[0].position = 0.35; e[0].color = hexc(deep); e[1].position = 0.72; e[1].color = hexc(lite); L.new(n1.outputs["Fac"], cr.inputs["Fac"]); L.new(cr.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough; b.inputs["IOR"].default_value = 1.33; mbox(m, x0, x1, y0, y1, z - 0.5, z, "floor"); return m
def tree(x, y, z0, th, r, seed, tones=("#497a39", "#55883f", "#649a48"), n=9):
    """a round tree: a trunk and a crown of soft balls, lighter toward the sun"""
    rr = random.Random(seed); cz = z0 + th + r * 0.7; mrod(fm("#4a3a2c", 0.9), (x, y, z0), (x, y, cz), r * 0.085, r * 0.05, 8); mball(fm(tones[1], 0.9), x, y, cz, r, r, r * 0.86, 20, 12)
    for k in range(n):
        a = rr.uniform(0, 6.283); el = rr.uniform(-0.5, 1.1); d = Vector((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el))); s = rr.uniform(0.42, 0.6) * r; lit = d.dot(SUNV)
        mball(fm(tones[2] if lit > 0.35 else tones[0] if lit < -0.2 else tones[1], 0.9), x + d.x * r * 0.62, y + d.y * r * 0.62, cz + d.z * r * 0.55, s, s, s * 0.88, 16, 10)
def cloud(c, w, seed):
    """a small flat-based cloud, w metres wide, its middle at c"""
    rr = random.Random(seed); CL = fm("#f2f2ee", 0.95, 0.0, "#dfe6ee", 0.55); NOSHADOW.add(CL.name)
    for k in range(6):
        t = (k + 0.5) / 6 - 0.5; s = w * (0.13 + 0.1 * math.cos(t * 3.0)) * rr.uniform(0.85, 1.2)
        mball(CL, c[0] + t * w * 0.8, c[1] + rr.uniform(-0.08, 0.08) * w, c[2] + rr.uniform(0.0, 0.03) * w, s, s * 0.8, s * 0.7, 18, 10, "prop", 0.22)

# ==== 1. the merchant's room, (U0, 0): the table's top (the rug) at z = 0.795 (x -0.86..0.86, y 0.46..1.29); the scale stands at (U0 - 0.06, 0.85) ====
RM = U0
if NIGHT:
    OX[0] = RM
    PLA = mottle("#ddd3b8", "#eae0c6", 0.7, rough=0.9, bump=0.0015, bsc=25.0); OAKU = grain("#4a3320", "#70502e", "u"); OAKV = grain("#4a3320", "#70502e", "v"); OAKD = fm("#2c2018", 0.5); EBONY = fm("#17130f", 0.3)
    GILT = fm("#b08c3a", 0.35, 0.6); BRASS = fm("#b8923c", 0.3, 0.7); WAX = fm("#e8dfc4", 0.6); LEADM = fm("#3a3e44", 0.5, 0.4)
    # (the room: a closed box; its left wall open at a leaded window, through which a low sun throws a patch of light on the back wall)
    mbox(ucheck("#ddd6c4", "#222226", 0.42, 0.2, 45.0), RM - 3.4, RM + 3.4, -3.8, 2.8, -0.06, 0.0, "floor")
    mbox(PLA, RM - 3.4, RM + 3.4, 2.6, 2.8, 0.0, 3.1, "wall"); mbox(PLA, RM - 3.4, RM + 3.4, -3.8, -3.6, 0.0, 3.1, "wall"); mbox(PLA, RM + 3.2, RM + 3.4, -3.6, 2.6, 0.0, 3.1, "wall")
    WY0, WY1, WZ0, WZ1 = -0.15, 0.75, 1.5, 2.65
    for (y0, y1, z0, z1) in ((-3.6, WY0, 0.0, 3.1), (WY1, 2.6, 0.0, 3.1), (WY0, WY1, 0.0, WZ0), (WY0, WY1, WZ1, 3.1)): mbox(PLA, RM - 3.4, RM - 3.2, y0, y1, z0, z1, "wall")
    mbox(OAKU, RM - 3.4, RM + 3.4, -3.8, 2.8, 3.1, 3.3, "wall")
    for k in range(6): mbox(OAKU, RM - 3.2, RM + 3.2, -3.2 + k * 1.1, -3.02 + k * 1.1, 2.9, 3.1)
    mbox(OAKD, RM - 3.2, RM + 3.2, 2.57, 2.6, 0.0, 0.12)
    for yy in (WY0, 0.27, WY1 - 0.06): mbox(OAKD, RM - 3.36, RM - 3.24, yy, yy + 0.06, WZ0, WZ1)
    for zz in (WZ0, 2.12, WZ1 - 0.06): mbox(OAKD, RM - 3.36, RM - 3.24, WY0, WY1, zz, zz + 0.06)
    for k in range(1, 9): mbox(LEADM, RM - 3.31, RM - 3.29, WY0 + k * 0.1 - 0.008, WY0 + k * 0.1 + 0.008, WZ0, WZ1)
    for k in range(1, 8): mbox(LEADM, RM - 3.31, RM - 3.29, WY0, WY1, WZ0 + k * 0.144 - 0.008, WZ0 + k * 0.144 + 0.008)
    # (the table under its rug: a deep red field with small gold and blue figures, a patterned border along the hanging edge, a fringe)
    mbox(OAKU, RM - 0.8, RM + 0.8, 0.5, 1.25, 0.72, 0.78)
    for (lx, ly) in ((-0.7, 0.6), (0.7, 0.6), (-0.7, 1.15), (0.7, 1.15)): mlathe(OAKV, RM + lx, ly, 0.0, [(0.05, 0.0), (0.05, 0.1), (0.03, 0.14), (0.06, 0.3), (0.075, 0.42), (0.06, 0.54), (0.03, 0.62), (0.05, 0.66), (0.05, 0.72)], 14)
    RUG = mottle("#5a0f15", "#7a1a1d", 0.06, rough=0.95); RGOLD = fm("#c9a455", 0.9); RBLUE = fm("#1c2a4a", 0.9); RCREAM = fm("#d8ccaa", 0.9); RRED = fm("#8a1c1c", 0.9)
    mbox(RUG, RM - 0.86, RM + 0.86, 0.46, 1.29, 0.78, 0.795)
    for (x0, x1, y0, y1) in ((-0.86, 0.86, 0.44, 0.46), (-0.86, 0.86, 1.29, 1.31), (-0.88, -0.86, 0.44, 1.31), (0.86, 0.88, 0.44, 1.31)): mbox(RUG, RM + x0, RM + x1, y0, y1, 0.445, 0.795)
    mbox(RGOLD, RM - 0.86, RM + 0.86, 0.436, 0.44, 0.47, 0.59); mbox(RBLUE, RM - 0.86, RM + 0.86, 0.434, 0.44, 0.455, 0.47); mbox(RBLUE, RM - 0.86, RM + 0.86, 0.434, 0.44, 0.59, 0.605); mbox(RCREAM, RM - 0.86, RM + 0.86, 0.444, 0.456, 0.41, 0.447)
    for k in range(-7, 8):
        mobox(RRED if k % 2 == 0 else RBLUE, (RM + k * 0.11, 0.433, 0.53), (0.062, 0.006, 0.062), 0.0, 0.0, 45.0); mbox(RCREAM, RM + k * 0.11 + 0.043, RM + k * 0.11 + 0.067, 0.4335, 0.436, 0.518, 0.542)
    for k in range(-5, 5):
        x = RM + k * 0.16 + 0.08; mbox(RGOLD if k % 2 else RBLUE, x - 0.03, x + 0.03, 0.4365, 0.44, 0.693, 0.707); mbox(RGOLD if k % 2 else RBLUE, x - 0.007, x + 0.007, 0.4361, 0.44, 0.67, 0.73)
    for i in range(-5, 6):
        for j in range(5):
            x = RM + i * 0.16 + (0.08 if j % 2 else 0.0); y = 0.58 + j * 0.15; col = RGOLD if (i + j) % 2 else RBLUE
            mbox(col, x - 0.03, x + 0.03, y - 0.007, y + 0.007, 0.795, 0.7975); mbox(col, x - 0.007, x + 0.007, y - 0.03, y + 0.03, 0.795, 0.7979)
    for (y0, y1, col) in ((0.475, 0.49, RBLUE), (0.5, 0.508, RGOLD), (1.26, 1.275, RBLUE), (1.242, 1.25, RGOLD)): mbox(col, RM - 0.86, RM + 0.86, y0, y1, 0.795, 0.7975)
    def picture(x0, x1, z0, z1, base, parts, fw=0.05):
        """a framed picture on the back wall: an ebony frame with a gilt slip; parts: (u0, u1, v0, v1, colour) boxes or ("d", u, v, radius, colour) discs in the canvas's own 0..1, each 2 mm over the last"""
        mbox(fm(base, 0.8), RM + x0, RM + x1, 2.585, 2.6, z0, z1); w = x1 - x0; h = z1 - z0
        for i, p in enumerate(parts):
            yf = 2.583 - 0.002 * i
            if p[0] == "d": mrod(fm(p[4], 0.8), (RM + x0 + w * p[1], 2.585, z0 + h * p[2]), (RM + x0 + w * p[1], yf, z0 + h * p[2]), p[3], None, 20)
            else: mbox(fm(p[4], 0.8), RM + x0 + w * p[0], RM + x0 + w * p[1], yf, 2.585, z0 + h * p[2], z0 + h * p[3])
        for (a0, a1, b0, b1) in ((x0 - fw, x1 + fw, z1, z1 + fw), (x0 - fw, x1 + fw, z0 - fw, z0), (x0 - fw, x0, z0, z1), (x1, x1 + fw, z0, z1)): mbox(EBONY, RM + a0, RM + a1, 2.54, 2.6, b0, b1)
        for (a0, a1, b0, b1) in ((x0, x1, z1 - 0.012, z1), (x0, x1, z0, z0 + 0.012), (x0, x0 + 0.012, z0 + 0.012, z1 - 0.012), (x1 - 0.012, x1, z0 + 0.012, z1 - 0.012)): mbox(GILT, RM + a0, RM + a1, 2.555, 2.585, b0, b1)
    # (a river landscape over the sideboard, hung high enough to clear the film's flower on its stand; a small one beside the table's wall: low horizons, big skies, a windmill; nothing behind the trader's face)
    picture(1.88, 2.56, 1.72, 2.26, "#71858a", [("d", 0.26, 0.74, 0.07, "#a9aa9c"), ("d", 0.38, 0.8, 0.075, "#b8b6a4"), ("d", 0.5, 0.75, 0.06, "#a2a69c"), ("d", 0.8, 0.84, 0.05, "#959c98"), ("d", 0.88, 0.82, 0.04, "#a2a69c"), (0.0, 1.0, 0.44, 0.72, "#71858a"), (0.62, 1.0, 0.72, 0.8, "#71858a"),
        (0.0, 1.0, 0.34, 0.44, "#b3ad92"), (0.0, 1.0, 0.0, 0.34, "#44432a"), (0.3, 1.0, 0.06, 0.2, "#5f7378"), (0.3, 1.0, 0.2, 0.215, "#3a3a26"), ("d", 0.16, 0.4, 0.075, "#2f331d"), ("d", 0.1, 0.3, 0.045, "#353a20"), (0.47, 0.49, 0.34, 0.47, "#5a5c4c"),
        (0.7, 0.76, 0.34, 0.52, "#2a2620"), (0.63, 0.83, 0.5, 0.515, "#2a2620"), (0.722, 0.738, 0.4, 0.62, "#2a2620")])
    picture(0.56, 0.94, 1.56, 1.86, "#6f8388", [("d", 0.3, 0.74, 0.04, "#a8a99c"), ("d", 0.45, 0.8, 0.035, "#b4b3a4"), ("d", 0.6, 0.76, 0.03, "#9da29a"), (0.0, 1.0, 0.42, 0.72, "#6f8388"), (0.0, 1.0, 0.3, 0.42, "#b0aa90"), (0.0, 1.0, 0.0, 0.3, "#48472e"), (0.0, 0.7, 0.05, 0.18, "#5d7176"),
        ("d", 0.84, 0.4, 0.04, "#30341e"), (0.3, 0.34, 0.18, 0.42, "#b8ae90"), (0.24, 0.42, 0.14, 0.19, "#3a2e22")], 0.04)
    # (a brass chandelier, hanging low: a ball, a turned stem, six arms with their candles, unlit by day)
    CX, CY = RM + 1.5, 1.95
    mrod(BRASS, (CX, CY, 2.46), (CX, CY, 3.1), 0.008, None, 8)
    mlathe(BRASS, CX, CY, 0.0, [(0.0, 1.94), (0.05, 1.955), (0.085, 2.0), (0.09, 2.04), (0.07, 2.09), (0.03, 2.12), (0.022, 2.16), (0.04, 2.2), (0.045, 2.24), (0.02, 2.29), (0.03, 2.33), (0.036, 2.38), (0.012, 2.46)], 20)
    for k in range(6):
        a = math.radians(30 + 60 * k); ca, sa = math.cos(a), math.sin(a); Pt = lambda r, z: (CX + r * ca, CY + r * sa, z)
        mrod(BRASS, Pt(0.03, 2.21), Pt(0.14, 2.09), 0.009, None, 8); mrod(BRASS, Pt(0.14, 2.09), Pt(0.26, 2.07), 0.009, None, 8); mrod(BRASS, Pt(0.26, 2.07), Pt(0.3, 2.13), 0.009, None, 8)
        mlathe(BRASS, CX + 0.3 * ca, CY + 0.3 * sa, 0.0, [(0.012, 2.12), (0.042, 2.14), (0.044, 2.15), (0.015, 2.155), (0.015, 2.17)], 12); mcyl(WAX, CX + 0.3 * ca, CY + 0.3 * sa, 2.17, 2.27, 0.011, None, 10)
    # (the oak sideboard: two panelled doors with ebony hearts, bun feet; on it three blue-and-white jars)
    SX0, SX1, SY0 = RM + 1.1, RM + 2.5, 2.05
    mbox(OAKU, SX0, SX1, SY0, 2.6, 0.12, 1.0); mbox(OAKD, SX0 - 0.04, SX1 + 0.04, SY0 - 0.04, 2.6, 1.0, 1.05); mbox(OAKD, SX0 - 0.02, SX1 + 0.02, SY0 - 0.02, 2.6, 0.12, 0.2); mbox(OAKD, SX0 - 0.02, SX1 + 0.02, SY0 - 0.02, 2.6, 0.92, 1.0)
    for fx in (SX0 + 0.08, SX1 - 0.08): mlathe(OAKD, fx, SY0 + 0.08, 0.0, [(0.05, 0.0), (0.075, 0.03), (0.08, 0.07), (0.06, 0.12)], 14)
    for d, (a0, a1) in enumerate(((SX0 + 0.05, RM + 1.78), (RM + 1.82, SX1 - 0.05))):
        for (b0, b1, c0, c1) in ((a0, a1, 0.84, 0.9), (a0, a1, 0.22, 0.28), (a0, a0 + 0.06, 0.28, 0.84), (a1 - 0.06, a1, 0.28, 0.84)): mbox(OAKV if c1 - c0 > 0.2 else OAKU, b0, b1, SY0 - 0.02, SY0, c0, c1)
        mbox(OAKV, a0 + 0.13, a1 - 0.13, SY0 - 0.035, SY0, 0.36, 0.76); mbox(EBONY, a0 + 0.2, a1 - 0.2, SY0 - 0.045, SY0, 0.44, 0.68)
        mlathe(EBONY, (a1 - 0.03) if d == 0 else (a0 + 0.03), SY0 - 0.055, 0.56, [(0.0, 0.0), (0.018, 0.012), (0.012, 0.035)], 10, "y")
    DW = fm("#e8ecf0", 0.22); DB = fm("#2f4f9a", 0.3)
    def jar(x, y, z, prof, lid, bands, dots, body=DW, paint=DB):
        mlathe(body, x, y, z, prof, 22)
        if lid: mlathe(paint, x, y, z, lid, 18)
        for (r, h0, h1) in bands: mlathe(paint, x, y, z, [(r, h0), (r, h1)], 22)
        for (R, h, nd, s) in dots:
            for q in range(nd): mball(paint, x + (R - s * 0.55) * math.cos(6.2832 * q / nd), y + (R - s * 0.55) * math.sin(6.2832 * q / nd), z + h, s, s, s * 1.35, 10, 6)
    GINGER = [(0.05, 0.0), (0.07, 0.015), (0.105, 0.09), (0.115, 0.16), (0.1, 0.235), (0.065, 0.28), (0.05, 0.295), (0.05, 0.31)]; GLID = [(0.058, 0.31), (0.058, 0.335), (0.03, 0.36), (0.012, 0.366), (0.016, 0.38), (0.0, 0.39)]
    # (the jars stand clear of the film's plant stand: nothing behind x RM + 1.95..RM + 2.4; at the right end only a small low one)
    jar(RM + 1.26, 2.3, 1.05, [(0.055, 0.0), (0.062, 0.02), (0.08, 0.14), (0.1, 0.27), (0.085, 0.39), (0.05, 0.47), (0.042, 0.52), (0.06, 0.56)], None, [(0.066, 0.02, 0.04), (0.054, 0.465, 0.485), (0.062, 0.545, 0.56)], [(0.1, 0.27, 8, 0.024), (0.085, 0.39, 7, 0.016)])
    jar(RM + 1.78, 2.3, 1.05, GINGER, GLID, [(0.074, 0.012, 0.03), (0.103, 0.228, 0.243)], [(0.115, 0.16, 9, 0.02)], DB, DW)
    jar(RM + 2.48, 2.32, 1.05, [(r * 0.62, h * 0.62) for (r, h) in GINGER], [(r * 0.62, h * 0.62) for (r, h) in GLID], [(0.046, 0.008, 0.019), (0.064, 0.141, 0.151)], [(0.0713, 0.099, 8, 0.013)])
    flush("tu rm")
    lamp("tu rm sun", "SPOT", (RM - 9.63, -6.03, 3.02), 9000, "#fff0d6", 0.02, (RM - 1.0, 2.6, 1.73), 12, 0.2)
    lamp("tu rm window", "AREA", (RM - 3.12, 0.3, 2.05), 85, "#fff3de", 1.0, (RM + 0.6, 1.6, 1.0)); lamp("tu rm fill", "AREA", (RM + 0.6, -3.0, 2.3), 8, "#ffe6c8", 3.0, (RM + 0.6, 1.6, 1.2))
U_PLACES["room"] = [RM, 0.85, 0.78]

# ---- the towns' houses (day): brick tones, a canal house with a stepped gable, a far row of gables ----
if DAY:
    WALLS = [utex("medieval_red_brick", 0.5, c) for c in ("#a8604a", "#8a4a3a", "#b87a52", "#c8a878", "#7a4a3a")]; GLASS = fm("#22303c", 0.15); CREAM = fm("#ece4cc", 0.7)
def gabled(x, y, w, d, h, wallm, face):
    """a canal house: its front (w wide, along y) at x, d deep away from the canal (face +1: the front looks toward +x), a stepped gable, rows of windows, a door"""
    x0, x1 = (x - d, x) if face > 0 else (x, x + d); mbox(wallm, x0, x1, y - w / 2, y + w / 2, 0.0, h); fx = x + face * 0.03; ST3 = ((0.76, 1.3), (0.5, 1.3), (0.26, 1.1))
    for k, (kw, kh) in enumerate(ST3): mbox(wallm, x0, x1, y - w * kw / 2, y + w * kw / 2, h + sum(q[1] for q in ST3[:k]), h + sum(q[1] for q in ST3[:k + 1]))
    xa = lambda t: (min(fx, fx + face * t), max(fx, fx + face * t))
    for fl in range(int((h - 3.4) / 2.6) + 1):
        for j in (-1, 0, 1):
            if fl == 0 and j == 0: continue
            wy = y + j * w * 0.28; z0 = 3.6 + (fl - 1) * 2.6 if fl else 1.1; z1 = z0 + (1.7 if fl else 1.9)
            mbox(GLASS, *xa(0.04), wy - w * 0.085, wy + w * 0.085, z0, z1); mbox(CREAM, *xa(0.09), wy - w * 0.105, wy + w * 0.105, z0 - 0.12, z0); mbox(CREAM, *xa(0.07), wy - w * 0.105, wy + w * 0.105, z1, z1 + 0.14); mbox(CREAM, *xa(0.06), wy - 0.03, wy + 0.03, z0, z1); mbox(CREAM, *xa(0.06), wy - w * 0.085, wy + w * 0.085, z0 + (z1 - z0) * 0.6, z0 + (z1 - z0) * 0.6 + 0.06)
    mbox(fm(ru.choice(["#2f5a44", "#3a2a1e", "#22304e", "#7a2a22"]), 0.6), *xa(0.05), y - 0.55, y + 0.55, 0.0, 2.3); mbox(CREAM, x0 - 0.02, x1 + 0.02, y - w * 0.14, y + w * 0.14, h + 3.7, h + 3.82)
def gable_row(x0, x1, y, hmin, hmax, k0=0):
    """houses side by side from x0 to x1, their stepped gables toward -y (toward the camera), on a low quay"""
    mbox(fm("#9a968c", 0.9), x0 - 6, x1 + 6, y - 9, y + 30, -3.0, 1.0); x = x0; k = k0
    while x < x1:
        w = ru.uniform(0.55, 0.8) * (hmax + hmin) / 2 * 0.62; h = ru.uniform(hmin, hmax); wm = WALLS[k % 5]; mbox(wm, x, x + w, y, y + 16, 1.0, 1.0 + h); cxm = x + w / 2; z = 1.0 + h
        for kw, kh in ((0.76, 0.13), (0.5, 0.13), (0.26, 0.11)): mbox(wm, cxm - w * kw / 2, cxm + w * kw / 2, y, y + 16, z, z + h * kh); z += h * kh
        mbox(CREAM, cxm - w * 0.14, cxm + w * 0.14, y - 0.05, y + 0.2, z, z + h * 0.012)
        for fl in range(3):
            for j in (-1, 0, 1):
                if fl == 0 and j == 0: mbox(fm("#2f3a34", 0.6), cxm - w * 0.08, cxm + w * 0.08, y - 0.1, y, 1.0, 1.0 + h * 0.2); continue
                wx = cxm + j * w * 0.28; z0 = 1.0 + h * (0.12 + fl * 0.3); mbox(GLASS, wx - w * 0.085, wx + w * 0.085, y - 0.1, y, z0, z0 + h * 0.18); mbox(CREAM, wx - w * 0.105, wx + w * 0.105, y - 0.2, y, z0 - h * 0.012, z0)
        x += w + 0.2; k += 1

# ==== 2. the canal town, (U0 + 200, 0): the canal x -5..5 (its water at z = 0), the quays' tops at z = 1.0, house fronts at x = -9 and 9; the bridge at y = 32; the windmill beyond ====
CT = U0 + 200; BRY = 32.0; MILL = (CT + 0.5, 240.0)
if DAY:
    OX[0] = CT
    STONE = utex("castle_wall_slates", 0.5, "#b0aa9c"); COBBLE = utex("cobblestone_square", 0.5, "#9a968c"); COPE = fm("#c9c4b4", 0.8)
    water(CT - 5, CT + 5, -40, 222, 0.0, "#23474c", "#3f7272", 0.08, 0.035, 0.45, 2.6); mbox(fm("#6a8a4a", 0.95), CT - 300, CT + 300, 220, 900, -3.0, 0.6, "floor")
    for sx in (-1, 1):
        a, b = (CT + 5, CT + 60) if sx > 0 else (CT - 60, CT - 5); mbox(STONE, a, b, -40, 220, -3.0, 1.0, "floor")
        a, b = (CT + 5.4, CT + 9) if sx > 0 else (CT - 9, CT - 5.4); mbox(COBBLE, a, b, -40, 220, 1.0, 1.03, "floor")
        a, b = (CT + 5.0, CT + 5.4) if sx > 0 else (CT - 5.4, CT - 5.0); mbox(COPE, a, b, -40, 220, 1.0, 1.07, "floor")
        y = -30.0
        for k in range(34):
            w = ru.uniform(5.4, 7.2); gabled(CT + sx * 9, y + w / 2, w, 9.0, ru.uniform(8.5, 12.5), WALLS[(k + (sx > 0)) % 5], -sx); y += w + 0.1
    # (trees along both quays: none between y = 9 and 31 on the right, where the film's carved stone sits on the bridge's near face; small ones beyond the bridge, under the windmill's cap)
    for k, (ty, r) in enumerate(((27, 2.1), (52, 1.9), (80, 1.8), (112, 1.8), (150, 1.8))): tree(CT - 6.0, ty, 1.03, 2.6, r, 100 + k)
    for k, (ty, r, th) in enumerate(((7.5, 2.1, 3.4), (48, 1.5, 2.2), (72, 1.5, 2.2), (100, 1.5, 2.2), (132, 1.5, 2.2), (168, 1.5, 2.2))): tree(CT + 6.0, ty, 1.03, th, r, 110 + k)
    for (px, py, top) in ((4.6, 12.0, 1.6), (4.55, 21.0, 1.3), (-4.6, 21.0, 1.6)): mrod(fm("#3a3028", 0.9), (CT + px, py, -0.5), (CT + px, py, top), 0.09, 0.08, 8)
    # (the bridge: its deck 3.6 m over the water, an arch under it, parapets with a coping; the film's carved stone sits on its near face)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(CT, BRY, 1.9)); br = bpy.context.active_object; br.name = "tu ct bridge"; br.scale = (16.0, 3.0, 3.4); bpy.ops.object.transform_apply(scale=True)
    bpy.ops.mesh.primitive_cylinder_add(radius=4.2, depth=4.0, vertices=48, location=(CT, BRY, 0.2), rotation=(math.pi / 2, 0, 0)); cu = bpy.context.active_object; cu.name = "tu ct arch cut"; cu.hide_render = True; cu.display_type = "WIRE"
    md = br.modifiers.new("arch", "BOOLEAN"); md.operation = "DIFFERENCE"; md.object = cu; br.data.materials.append(pbr("castle_wall_slates", 0.5, "#b0aa9c")); OBJ[br.name] = "prop"
    for yy in (BRY - 1.6, BRY + 1.4): mbox(STONE, CT - 8, CT + 8, yy, yy + 0.2, 3.6, 4.3); mbox(COPE, CT - 8.05, CT + 8.05, yy - 0.05, yy + 0.25, 4.3, 4.4)
    mbox(COPE, CT - 8, CT + 8, BRY - 1.56, BRY - 1.5, 3.48, 3.6)
    # (the windmill at the canal's far end: a brick foot, a dark thatched body over a white-railed stage, a cap; the hub at z = 19, 3.2 m toward us; the sails are the film's)
    WHITE = fm("#ece6d6", 0.7); mlathe(utex("medieval_red_brick", 0.3, "#b0785a"), MILL[0], MILL[1], 0.0, [(6.8, 0.0), (5.6, 9.5)], 16); mlathe(fm("#5a4a3a", 0.95), MILL[0], MILL[1], 0.0, [(5.6, 9.5), (3.3, 16.0)], 16)
    mlathe(fm("#6a5038", 0.8), MILL[0], MILL[1], 0.0, [(7.6, 9.3), (7.6, 9.6)], 20); mlathe(WHITE, MILL[0], MILL[1], 0.0, [(7.5, 10.5), (7.5, 10.7)], 20); mlathe(WHITE, MILL[0], MILL[1], 0.0, [(3.3, 16.0), (3.3, 16.3)], 16)
    for k in range(20): mcyl(WHITE, MILL[0] + 7.45 * math.cos(0.31416 * k), MILL[1] + 7.45 * math.sin(0.31416 * k), 9.6, 10.6, 0.1, None, 6)
    mlathe(fm("#3e3228", 0.9), MILL[0], MILL[1], 0.0, [(3.5, 16.3), (3.6, 16.7), (3.0, 18.5), (1.8, 19.9), (0.3, 20.5)], 16); mrod(fm("#3a2e24", 0.8), (MILL[0], MILL[1] - 2.4, 19.0), (MILL[0], MILL[1] - 3.3, 19.0), 0.32, None, 8)
    mbox(STONE, CT - 22, CT - 14, 190, 198, 0, 34); mlathe(fm("#4a5a5a", 0.6), CT - 18, 194, 34.0, [(4.6, 0.0), (0.2, 18.0)], 8)
    for k in range(10):
        fx = CT - 70 + k * 15.5
        if abs(fx - MILL[0]) > 12: tree(fx, 236 + (k % 3) * 9, 0.6, 3.0, 5.0, 130 + k, ("#4a6f3c", "#5c8044", "#74984f"), 6)
    cloud(ray_pt("town", 320, 330, 700), 150, 1); cloud(ray_pt("town", 730, 560, 900), 170, 2); cloud(ray_pt("town", 560, 130, 1100), 200, 3)
    flush("tu ct")
U_PLACES["town"] = [CT, BRY, 3.6]; U_PLACES["mill hub"] = [MILL[0], MILL[1] - 3.2, 19.0]; U_PLACES["bridge stone"] = [CT + 5.6, BRY - 1.52, 2.2]

# ==== 3. the fish stall on the harbour quay, (U0 + 600, 0): the counter's top at z = 0.85 (x -1.2..1.2, y 0.55..1.3); the buyers stand beyond it; the quay's edge at y = 9, the water 1.2 m below ====
HB = U0 + 600
if DAY:
    OX[0] = HB
    HOAKU = grain("#5a4028", "#7e5c3a", "u"); HOAKV = grain("#5a4028", "#7e5c3a", "v"); HIRON = fm("#2c2e34", 0.5, 0.5); ROPE = fm("#b8a47a", 0.95); BURLAP = mottle("#b0946a", "#c4a87c", 0.05, rough=0.95)
    mbox(utex("cobblestone_square", 0.6, "#a09a8e"), HB - 60, HB + 60, -20, 8.55, -3.0, 0.0, "floor"); mbox(mottle("#b9b3a4", "#c8c2b2", 0.4, rough=0.85), HB - 60, HB + 60, 8.55, 9.0, -3.0, 0.03, "floor")
    water(HB - 400, HB + 400, 9.0, 900, -1.2, "#1f4f66", "#3f7f96", 0.1, 0.05, 0.25, 1.6)
    mbox(HOAKU, HB - 1.2, HB + 1.2, 0.55, 1.3, 0.78, 0.85); mbox(HOAKU, HB - 1.16, HB + 1.16, 0.59, 0.63, 0.0, 0.78)
    for sx in (-1, 1): mcyl(HOAKV, HB + sx * 1.3, 1.5, 0.0, 2.52, 0.045, None, 10); mcyl(HOAKV, HB + sx * 1.3, 0.3, 0.0, 2.76, 0.045, None, 10)
    # (the awning: red and cream stripes sloping down toward the buyers, its scalloped edge hanging across the top of the picture)
    AWN = [fm("#f0e8d4", 0.9, 0.0, "#f0e8d4", 0.35), fm("#b8322a", 0.9, 0.0, "#b8322a", 0.3)]
    for k in range(8):
        ax0 = HB - 1.4 + k * 0.35; mobox(AWN[k % 2], (ax0 + 0.175, 0.9, 2.645), (0.35, 1.426, 0.02), 0.0, -10.9); mbox(AWN[k % 2], ax0, ax0 + 0.35, 1.6, 1.616, 2.36, 2.515)
        for q in (0, 1): mrod(AWN[k % 2], (ax0 + 0.0875 + q * 0.175, 1.602, 2.36), (ax0 + 0.0875 + q * 0.175, 1.614, 2.36), 0.0875, None, 16)
    # (life on the quay, low enough to stay under the film's ships: bollards with ropes at the edge, a fish basket, barrels at the left, sacks and a crate at the right)
    def bollard(x, y): mlathe(HIRON, x, y, 0.03, [(0.16, 0.0), (0.17, 0.04), (0.13, 0.1), (0.12, 0.42), (0.17, 0.48), (0.18, 0.55), (0.12, 0.6), (0.0, 0.62)], 16)
    def barrel(x, y, z=0.0):
        mlathe(grain("#6e4a2a", "#94683c", "v", 18.0), x, y, z, [(0.27, 0.0), (0.31, 0.2), (0.33, 0.47), (0.31, 0.75), (0.27, 0.95)], 18)
        for (r0, h0, r1, h1) in ((0.275, 0.04, 0.287, 0.09), (0.315, 0.25, 0.322, 0.3), (0.322, 0.64, 0.315, 0.69), (0.287, 0.86, 0.275, 0.91)): mlathe(HIRON, x, y, z, [(r0 + 0.006, h0), (r1 + 0.006, h1)], 18)
    bollard(HB + 0.03, 8.75)
    for sx in (-1, 1): bollard(HB + sx * 2.3, 8.75); mrod(ROPE, (HB + sx * 2.3, 8.75, 0.42), (HB + sx * 3.6, 9.15, -0.4), 0.025, None, 6); mlathe(ROPE, HB + sx * 2.3, 8.75, 0.03, [(0.145, 0.34), (0.16, 0.37), (0.145, 0.4), (0.16, 0.43), (0.145, 0.46)], 12)
    mlathe(fm("#a8824a", 0.9), HB + 0.02, 5.2, 0.0, [(0.2, 0.0), (0.24, 0.1), (0.26, 0.28), (0.275, 0.3), (0.26, 0.31)], 16); mball(fm("#a9b8c4", 0.4), HB + 0.02, 5.2, 0.29, 0.23, 0.23, 0.07, 12, 6)
    barrel(HB - 1.85, 6.3); barrel(HB - 2.55, 6.0); barrel(HB - 2.2, 7.0)
    for (sx_, sy_, sz_) in ((1.75, 6.0, 0.0), (2.3, 6.1, 0.0), (2.02, 6.05, 0.22)):
        mball(BURLAP, HB + sx_, sy_, sz_ + 0.13, 0.36, 0.22, 0.13, 14, 8)
        for e in (-1, 1): mrod(BURLAP, (HB + sx_ - 0.33, sy_ + e * 0.12, sz_ + 0.15), (HB + sx_ - 0.43, sy_ + e * 0.17, sz_ + 0.2), 0.035, 0.012, 6)
    mball(BURLAP, HB + 1.42, 6.6, 0.33, 0.2, 0.2, 0.34, 12, 8); mrod(BURLAP, (HB + 1.42, 6.6, 0.62), (HB + 1.42, 6.6, 0.76), 0.05, 0.09, 8); mrod(ROPE, (HB + 1.42, 6.6, 0.64), (HB + 1.42, 6.6, 0.67), 0.058, None, 8)
    # (the far side of the harbour: two rows of gables, a windmill; clouds low over them)
    gable_row(HB - 260, HB + 260, 230, 16, 26); gable_row(HB - 380, HB + 380, 300, 22, 34, 2)
    mlathe(utex("medieval_red_brick", 0.2, "#b89a78"), HB + 62, 285, 0.0, [(10.0, 0.0), (6.0, 44.0)], 14); mlathe(fm("#4a3a2e", 0.8), HB + 62, 285, 0.0, [(7.0, 44.0), (7.2, 45.0), (5.0, 50.0), (1.2, 52.0)], 14)
    cloud(ray_pt("stall", 540, 470, 900), 220, 11); cloud(ray_pt("stall", 150, 380, 1200), 260, 12); cloud(ray_pt("stall", 930, 430, 1000), 200, 13)
    flush("tu hb")
U_PLACES["stall"] = [HB, 0.92, 0.85]

# ==== 4. a walled garden, (U0 + 800, 0): beds of plain tulips; the film's own flower grows at (U0 + 800, 0.9); the collectors stand behind its bed at y = 2.3; the wall at y = 9 ====
GD = U0 + 800
if DAY:
    OX[0] = GD
    GRAVEL = mottle("#b9ac8c", "#a39672", 0.035, rough=0.95, detail=6.0, bump=0.004, bsc=220.0); SOIL = mottle("#4a3426", "#5e4432", 0.08, rough=0.95, bump=0.01, bsc=90.0); HEDGE = mottle("#2f5a2c", "#3f6f36", 0.05, rough=0.9, bump=0.012, bsc=110.0)
    GBRICK = utex("medieval_red_brick", 0.7, "#b06e54"); GSTONE = mottle("#c4bca8", "#d2cbb8", 0.25, rough=0.85); STEM = fm("#4f8a4a", 0.8); GIRON = fm("#26272b", 0.5, 0.5); BARKG = fm("#5a4634", 0.9); GOAK = grain("#5a4028", "#7e5c3a", "u")
    mbox(GRAVEL, GD - 30, GD + 30, -12, 9.0, -0.3, 0.0, "floor")
    # (the old brick wall, 3.1 m high so that the collectors' faces stand against plain brick: a stone coping, piers with stone balls, an arched gate with a green door, espaliered fruit trees)
    mbox(GBRICK, GD - 30, GD + 30, 9.0, 9.4, 0.0, 3.1, "wall"); mbox(GSTONE, GD - 30, GD + 30, 8.93, 9.47, 3.1, 3.2); mbox(GSTONE, GD - 30, GD + 30, 8.96, 9.0, 0.0, 0.28)
    for px in (-7.0, -2.2, 2.2, 7.0):
        mbox(GBRICK, GD + px - 0.24, GD + px + 0.24, 8.9, 9.0, 0.0, 3.1, "wall", 3.0); mbox(GSTONE, GD + px - 0.3, GD + px + 0.3, 8.84, 9.5, 3.2, 3.3); mball(GSTONE, GD + px, 9.17, 3.45, 0.16, 0.16, 0.16, 16, 10)
    for sx in (-1, 1): mbox(GSTONE, GD + sx * 0.65 - 0.1, GD + sx * 0.65 + 0.1, 8.9, 9.0, 0.0, 1.65)
    for k in range(9):
        a = math.radians(10 + 20 * k); mobox(GSTONE if k % 2 else fm("#b8b09c", 0.85), (GD + 0.65 * math.cos(a), 8.95, 1.65 + 0.65 * math.sin(a)), (0.26 if k == 4 else 0.2, 0.12 if k == 4 else 0.1, 0.22), 0.0, 0.0, -math.degrees(a))
    GDOOR = grain("#2c4636", "#3a5a46", "v"); mbox(GDOOR, GD - 0.55, GD + 0.55, 8.93, 8.96, 0.0, 1.65); mrod(GDOOR, (GD, 8.935, 1.65), (GD, 8.955, 1.65), 0.55, None, 28)
    for k in range(-2, 3): mbox(fm("#1c2e24", 0.8), GD + k * 0.19 - 0.008, GD + k * 0.19 + 0.008, 8.926, 8.93, 0.0, 1.65 + math.sqrt(0.55 ** 2 - (k * 0.19) ** 2) - 0.02)
    for hz in (0.42, 1.3): mbox(GIRON, GD - 0.55, GD - 0.12, 8.92, 8.93, hz, hz + 0.06)
    mrod(GIRON, (GD + 0.38, 8.915, 0.95), (GD + 0.38, 8.93, 0.95), 0.05, None, 14)
    def espalier(xc):
        mrod(BARKG, (xc, 8.93, 0.0), (xc, 8.93, 2.0), 0.035, 0.02, 8)
        for q, tz in enumerate((0.5, 0.95, 1.4, 1.85)):
            mrod(BARKG, (xc - 0.52, 8.94, tz), (xc + 0.52, 8.94, tz), 0.013, None, 6)
            for k in range(15):
                lx = xc - 0.5 + k * 0.071 + ru.uniform(-0.015, 0.015); mball(fm("#4a7a38" if (k + q) % 2 else "#5e9044", 0.9), lx, 8.9, tz + 0.03 + ru.uniform(-0.02, 0.03), 0.05, 0.03, 0.04, 8, 5)
                if k % 5 == 2: mball(fm("#c8b03a" if q % 2 else "#b8552a", 0.6), lx + 0.02, 8.88, tz - 0.035, 0.024, 0.024, 0.03, 8, 5)
    espalier(GD - 1.47); espalier(GD + 1.47)
    # (the beds: plain tulips in rows, one colour to a row, edged with clipped box; the film's own bed in front is bare soil)
    def tulip(x, y, col, h):
        mrod(STEM, (x, y, 0.1), (x, y, 0.1 + h), 0.009, 0.007, 5, "prop", False); mlathe(fm(col, 0.55), x, y, 0.1 + h - 0.01, [(0.012, 0.0), (0.034, 0.02), (0.04, 0.06), (0.033, 0.1), (0.014, 0.115)], 6)
        for sd in (-1, 1): mquad(STEM, [(x, y, 0.1), (x + sd * 0.05, y + 0.02, 0.24), (x + sd * 0.085, y, 0.2 + 0.4 * h), (x + sd * 0.03, y - 0.02, 0.22)])
    for (bx0, bx1, by0, by1) in ((-4.2, -0.9, 3.6, 7.6), (0.9, 4.2, 3.6, 7.6), (-1.2, 1.2, 0.55, 1.35), (-5.0, -2.2, 0.2, 2.2), (2.2, 5.0, 0.2, 2.2)):
        mbox(SOIL, GD + bx0, GD + bx1, by0, by1, 0.0, 0.1, "floor")
        if bx0 == -1.2:
            for (x0, x1, y0, y1) in ((-1.25, 1.25, 1.35, 1.4), (-1.25, 1.25, 0.5, 0.55), (-1.25, -1.2, 0.55, 1.35), (1.2, 1.25, 0.55, 1.35)): mbox(GOAK, GD + x0, GD + x1, y0, y1, 0.0, 0.14)
            continue
        nx = int((bx1 - bx0) / 0.36); ny = int((by1 - by0) / 0.42)
        for i in range(nx):
            for j in range(ny): tulip(GD + bx0 + 0.2 + i * 0.36 + ru.uniform(-0.04, 0.04), by0 + 0.2 + j * 0.42 + ru.uniform(-0.04, 0.04), ["#c8322a", "#e2b02a", "#f0e8dc", "#c8322a", "#b8286a"][(j + (bx0 > 0)) % 5], ru.uniform(0.42, 0.56))
        if by0 > 3:
            hx0, hx1 = (GD + bx1, GD + bx1 + 0.22) if bx0 < 0 else (GD + bx0 - 0.22, GD + bx0)
            mbox(HEDGE, GD + bx0 - 0.22, GD + bx1 + 0.22, by0 - 0.22, by0, 0.0, 0.3); mrod(HEDGE, (GD + bx0 - 0.22, by0 - 0.11, 0.3), (GD + bx1 + 0.22, by0 - 0.11, 0.3), 0.11, None, 10)
            mbox(HEDGE, hx0, hx1, by0, by1, 0.0, 0.3); mrod(HEDGE, ((hx0 + hx1) / 2, by0 - 0.11, 0.3), ((hx0 + hx1) / 2, by1, 0.3), 0.11, None, 10); mball(HEDGE, (hx0 + hx1) / 2, by0 - 0.11, 0.3, 0.112, 0.112, 0.112, 12, 8)
    # (beyond the wall: round trees, a gabled house's upper floor and stepped gable at the right, a cloud)
    tree(GD - 4.4, 16.0, 0.0, 3.0, 2.3, 21); tree(GD - 0.9, 18.0, 0.0, 3.2, 2.6, 22); tree(GD - 9.5, 15.0, 0.0, 3.0, 2.4, 23)
    HW = WALLS[1]; mbox(HW, GD + 1.5, GD + 7.0, 22.0, 30.0, 0.0, 7.5)
    for k, (kw, z0, z1) in enumerate(((4.2, 7.5, 8.5), (2.9, 8.5, 9.5), (1.6, 9.5, 10.4))): mbox(HW, GD + 4.25 - kw / 2, GD + 4.25 + kw / 2, 22.0, 30.0, z0, z1); mbox(CREAM, GD + 4.25 - kw / 2 - 0.05, GD + 4.25 + kw / 2 + 0.05, 21.9, 22.1, z1, z1 + 0.1)
    for wx in (2.9, 5.6): mbox(GLASS, GD + wx - 0.45, GD + wx + 0.45, 21.93, 22.0, 5.6, 7.0); mbox(CREAM, GD + wx - 0.52, GD + wx + 0.52, 21.9, 22.0, 5.48, 5.6); mbox(CREAM, GD + wx - 0.03, GD + wx + 0.03, 21.9, 21.93, 5.6, 7.0)
    mbox(GLASS, GD + 3.95, GD + 4.55, 21.93, 22.0, 7.9, 8.8); mbox(CREAM, GD + 3.9, GD + 4.6, 21.9, 22.0, 7.8, 7.9)
    cloud(ray_pt("garden", 300, 150, 600), 130, 31)
    flush("tu gd")
U_PLACES["garden"] = [GD, 0.9, 0.1]

# ==== 5. the tavern, (U0 + 1000, 0): the long table's top at z = 0.78 (x -1.7..1.7, y 0.35..1.1); the traders stand behind it at y = 1.75; the slate (the film's) hangs on the back wall (y = 2.6) at x = 0, from a nail at z = 2.78 ====
TV = U0 + 1000
if NIGHT:
    OX[0] = TV
    PLT = mottle("#bca67c", "#d4c39c", 0.9, rough=0.9, bump=0.003, bsc=18.0); TOAKU = grain("#33241a", "#54392a", "u"); TOAKV = grain("#33241a", "#54392a", "v"); TPAN = grain("#3e2c20", "#604432", "v"); TDARK = fm("#241a12", 0.6)
    PEWTER = fm("#8f9499", 0.35, 0.8); STONEW = fm("#8a6a44", 0.35); STGREY = fm("#8d9296", 0.4); TBRASS = fm("#b8923c", 0.3, 0.7); IRON = fm("#26272b", 0.5, 0.5)
    # (the room: a closed box, open only at the window; plaster over an oak dado on the back wall, joists under a dark ceiling)
    mbox(utex("old_wooden_floor_02", 0.6, "#8c7458"), TV - 3.8, TV + 3.8, -3.6, 2.8, -0.06, 0.0, "floor")
    for (x0, x1, z0, z1) in ((-3.8, 1.6, 0.0, 3.0), (2.8, 3.8, 0.0, 3.0), (1.6, 2.8, 0.0, 1.15), (1.6, 2.8, 2.3, 3.0)): mbox(PLT, TV + x0, TV + x1, 2.6, 2.8, z0, z1, "wall")
    mbox(PLT, TV - 3.8, TV - 3.6, -3.6, 2.6, 0.0, 3.0, "wall"); mbox(PLT, TV + 3.6, TV + 3.8, -3.6, 2.6, 0.0, 3.0, "wall"); mbox(PLT, TV - 3.8, TV + 3.8, -3.6, -3.4, 0.0, 3.0, "wall")
    mbox(TDARK, TV - 3.8, TV + 3.8, -3.6, 2.8, 3.0, 3.2, "wall"); mbox(TOAKU, TV - 3.6, TV + 3.6, 2.44, 2.6, 2.86, 3.0)
    for k in range(12): mbox(TOAKV, TV - 3.36 + k * 0.6, TV - 3.24 + k * 0.6, -3.4, 2.44, 2.84, 3.0)
    for (x0, x1, top) in ((-3.6, 1.53, 1.42), (2.87, 3.6, 1.42), (1.53, 2.87, 1.05)):
        mbox(TPAN, TV + x0, TV + x1, 2.585, 2.6, 0.0, top); mbox(TOAKU, TV + x0, TV + x1, 2.56, 2.6, 0.0, 0.16); mbox(TOAKU, TV + x0, TV + x1, 2.56, 2.6, top - 0.12, top)
        if top > 1.2: mbox(TOAKU, TV + x0, TV + x1, 2.535, 2.6, top, top + 0.04)
    for k in range(12):
        xx = -3.3 + k * 0.6; top = 1.05 if 1.5 < xx < 2.9 else 1.42; mbox(TOAKV, TV + xx - 0.045, TV + xx + 0.045, 2.56, 2.6, 0.16, top - 0.12)
    # (a high shelf at the left of the slate: pewter plates, stoneware jugs, tankards)
    mbox(TOAKU, TV - 1.95, TV - 0.58, 2.38, 2.6, 2.26, 2.3)
    for bx in (-1.86, -1.26, -0.66): mbox(TOAKV, TV + bx - 0.02, TV + bx + 0.02, 2.5, 2.6, 2.04, 2.26); mobox(TOAKV, (TV + bx, 2.47, 2.17), (0.04, 0.22, 0.04), 0.0, -45.0)
    def plate(x, z, r=0.13, y=2.555):      # (a pewter plate on its edge, its top leaning back against the wall)
        c = Vector((x, y, z + r * 0.97)); ax = Vector((0, 1, -0.26)).normalized(); mrod(PEWTER, tuple(c - ax * 0.008), tuple(c + ax * 0.008), r, None, 24); mrod(fm("#a9aeb2", 0.3, 0.8), tuple(c - ax * 0.011), tuple(c - ax * 0.008), r * 0.66, None, 20)
    def jug(x, y, z, col, s=1.0):
        mlathe(col, x, y, z, [(0.05 * s, 0.0), (0.062 * s, 0.01 * s), (0.085 * s, 0.07 * s), (0.09 * s, 0.12 * s), (0.07 * s, 0.19 * s), (0.04 * s, 0.23 * s), (0.038 * s, 0.27 * s), (0.046 * s, 0.285 * s)], 18)
        mrod(col, (x + 0.04 * s, y, z + 0.26 * s), (x + 0.105 * s, y, z + 0.2 * s), 0.009 * s, None, 8); mrod(col, (x + 0.105 * s, y, z + 0.2 * s), (x + 0.088 * s, y, z + 0.1 * s), 0.009 * s, None, 8)
    def tankard(x, y, z):
        mlathe(PEWTER, x, y, z, [(0.052, 0.0), (0.05, 0.02), (0.046, 0.15), (0.05, 0.16), (0.03, 0.185), (0.008, 0.19), (0.011, 0.2), (0.0, 0.206)], 18)
        mrod(PEWTER, (x + 0.046, y, z + 0.14), (x + 0.09, y, z + 0.11), 0.008, None, 8); mrod(PEWTER, (x + 0.09, y, z + 0.11), (x + 0.05, y, z + 0.035), 0.008, None, 8)
    plate(TV - 1.82, 2.3); jug(TV - 1.6, 2.49, 2.3, STONEW); tankard(TV - 1.38, 2.49, 2.3); plate(TV - 1.17, 2.3); jug(TV - 0.97, 2.49, 2.3, STGREY, 0.9); tankard(TV - 0.81, 2.49, 2.3); jug(TV - 0.66, 2.49, 2.3, STONEW, 0.7)
    # (a brass lantern hanging from a joist at the right of the slate, lit)
    LX, LY = TV + 0.74, 1.95; LGLOW = fm("#ffcf80", 0.4, 0.0, "#ffb050", 2.6); NOSHADOW.add(LGLOW.name)
    mrod(IRON, (LX, LY, 2.66), (LX, LY, 3.0), 0.006, None, 6); mlathe(TBRASS, LX, LY, 0.0, [(0.0, 2.67), (0.03, 2.655), (0.1, 2.6), (0.105, 2.588), (0.085, 2.585)], 18)
    mcyl(LGLOW, LX, LY, 2.4, 2.585, 0.075, None, 18); mlathe(TBRASS, LX, LY, 0.0, [(0.0, 2.32), (0.02, 2.33), (0.02, 2.35), (0.06, 2.36), (0.1, 2.39), (0.09, 2.4)], 18)
    for k in range(6): mcyl(TBRASS, LX + 0.082 * math.cos(1.0472 * k), LY + 0.082 * math.sin(1.0472 * k), 2.4, 2.585, 0.007, None, 6)
    # (a barrel on a stand by the back wall at the right, its tap toward the room)
    BXc = TV + 1.15; BWOOD = grain("#6a4628", "#8e623a", "v", 20.0)
    mlathe(BWOOD, BXc, 1.85, 0.97, [(0.24, 0.0), (0.28, 0.12), (0.3, 0.35), (0.28, 0.58), (0.24, 0.7)], 24, "y")
    for (r0, h0, r1, h1) in ((0.258, 0.03, 0.27, 0.07), (0.289, 0.2, 0.296, 0.25), (0.296, 0.45, 0.289, 0.5), (0.27, 0.63, 0.258, 0.67)): mlathe(IRON, BXc, 1.85, 0.97, [(r0 + 0.006, h0), (r1 + 0.006, h1)], 24, "y")
    mrod(TBRASS, (BXc, 1.85, 0.78), (BXc, 1.75, 0.78), 0.014, None, 10); mrod(TBRASS, (BXc, 1.77, 0.78), (BXc, 1.77, 0.84), 0.008, None, 8); mrod(TOAKU, (BXc, 1.85, 1.1), (BXc, 1.83, 1.1), 0.025, None, 10)
    for yy in (1.95, 2.39): mbox(TOAKU, BXc - 0.3, BXc + 0.3, yy, yy + 0.06, 0.0, 0.76)
    for sx in (-1, 1): mbox(TOAKU, BXc + sx * 0.27 - 0.03, BXc + sx * 0.27 + 0.03, 2.01, 2.39, 0.1, 0.18)
    # (the hearth at the left of the back wall: brick piers, an oak mantel beam, a plastered hood; a fire of logs)
    HBR = utex("medieval_red_brick", 0.9, "#9a5a44"); FLAME = fm("#000000", 1.0, 0.0, "#ff8a20", 1.3); EMBER = fm("#000000", 1.0, 0.0, "#ff5a18", 0.8); NOSHADOW.add(FLAME.name); NOSHADOW.add(EMBER.name)
    for (x0, x1) in ((-2.76, -2.6), (-1.3, -1.14)): mbox(HBR, TV + x0, TV + x1, 2.0, 2.6, 0.0, 1.6)
    mbox(TOAKU, TV - 2.84, TV - 1.06, 1.9, 2.6, 1.6, 1.75); mbox(PLT, TV - 2.76, TV - 1.14, 2.0, 2.6, 1.75, 3.0); mbox(fm("#2a1c14", 0.9), TV - 2.6, TV - 1.3, 2.585, 2.6, 0.0, 1.6); mbox(fm("#3a261c", 0.9), TV - 2.6, TV - 2.58, 2.0, 2.585, 0.0, 1.6); mbox(fm("#3a261c", 0.9), TV - 1.32, TV - 1.3, 2.0, 2.585, 0.0, 1.6); mbox(fm("#4a4640", 0.8), TV - 2.76, TV - 1.14, 1.8, 2.6, 0.0, 0.04)
    for k, (ly, lz) in enumerate(((2.26, 0.1), (2.4, 0.1), (2.33, 0.21))): mrod(fm("#3a2416", 0.9), (TV - 2.35, ly, lz), (TV - 1.42, ly + 0.03 * (k - 1), lz), 0.06, None, 8)
    mbox(EMBER, TV - 2.3, TV - 1.45, 2.22, 2.44, 0.04, 0.07)
    for k in range(7): fx = TV - 2.25 + k * 0.125; fh = 0.26 + 0.16 * ((k * 7) % 5) / 4; mrod(FLAME, (fx, 2.33 + 0.03 * (k % 2), 0.16), (fx + 0.02, 2.33, 0.16 + fh), 0.06, 0.004, 8)
    plate(TV - 1.32, 1.75, 0.1, 1.96); tankard(TV - 1.19, 1.95, 1.75)
    # (the long table: the film draws its own over the figures; this one is what stands there)
    mbox(TOAKU, TV - 1.7, TV + 1.7, 0.35, 1.1, 0.72, 0.78)
    for lx in (-1.5, 1.5): mbox(TOAKV, TV + lx - 0.05, TV + lx + 0.05, 0.42, 1.03, 0.0, 0.72)
    mbox(TOAKU, TV - 1.5, TV + 1.5, 0.69, 0.76, 0.2, 0.3)
    # (the window: an oak frame with a mullion and a transom, leaded panes; outside a snow-capped wall, a shed's snowy roof with its chimney, a bare tree, a grey winter sky)
    for (x0, x1, z0, z1) in ((1.53, 1.6, 1.08, 2.37), (2.8, 2.87, 1.08, 2.37), (1.6, 2.8, 2.3, 2.37), (1.6, 2.8, 1.08, 1.15), (2.17, 2.23, 1.15, 2.3), (1.6, 2.17, 1.7, 1.75), (2.23, 2.8, 1.7, 1.75)): mbox(TOAKV if z1 - z0 > 0.5 else TOAKU, TV + x0, TV + x1, 2.5, 2.64, z0, z1)
    mbox(TOAKU, TV + 1.48, TV + 2.92, 2.42, 2.6, 1.045, 1.085)
    TLEAD = fm("#4a4e54", 0.5, 0.3)
    for (a0, a1) in ((1.6, 2.17), (2.23, 2.8)):
        for k in range(1, 4): mbox(TLEAD, TV + a0 + k * 0.1425 - 0.007, TV + a0 + k * 0.1425 + 0.007, 2.66, 2.675, 1.15, 2.3)
        for (c0, c1) in ((1.15, 1.7), (1.75, 2.3)):
            for k in range(1, 4): mbox(TLEAD, TV + a0, TV + a1, 2.663, 2.675, c0 + k * 0.1375 - 0.007, c0 + k * 0.1375 + 0.007)
    # (outside, in its own closed box lit like an overcast sky: a snow-capped garden wall, a house's stepped gable with snow on every step, shutters, a bare tree, a grey winter sky)
    SNOW = mottle("#e4eaf2", "#f4f7fb", 0.5, rough=0.9); OBRICK = utex("medieval_red_brick", 0.9, "#8a5444"); SKYB = fm("#000000", 1.0, 0.0, "#8195b0", 0.11); SKYC = fm("#000000", 1.0, 0.0, "#dfe8f5", 0.42)
    mbox(SKYB, TV - 9, TV + 15, 24.0, 24.2, -1.0, 12.0); mbox(SKYB, TV - 9.2, TV - 9, 2.8, 24.2, -1.0, 12.0); mbox(SKYB, TV + 15, TV + 15.2, 2.8, 24.2, -1.0, 12.0); mbox(SKYC, TV - 9.2, TV + 15.2, 2.8, 24.2, 12.0, 12.2)
    for (x0, x1, z0, z1) in ((-9.0, 1.6, -1.0, 12.0), (2.8, 15.0, -1.0, 12.0), (1.6, 2.8, -1.0, 1.15), (1.6, 2.8, 2.3, 12.0)): mbox(SKYC, TV + x0, TV + x1, 2.8, 2.86, z0, z1)
    mbox(SNOW, TV - 9, TV + 15, 2.86, 24.0, -0.5, -0.3, "floor")
    mbox(OBRICK, TV - 3, TV + 12, 7.0, 7.3, -0.3, 0.95); mbox(SNOW, TV - 3, TV + 12, 6.96, 7.34, 0.95, 1.0); mrod(SNOW, (TV - 3, 7.15, 0.99), (TV + 12, 7.15, 0.99), 0.17, None, 12)
    GCX = TV + 3.6; mbox(OBRICK, GCX - 1.7, GCX + 1.7, 11.4, 12.0, -0.3, 2.2); GW = (3.0, 2.4, 1.8, 1.2, 0.6, 0.3)
    for k, wd in enumerate(GW):
        z0 = 2.2 + k * 0.26; mbox(OBRICK, GCX - wd / 2, GCX + wd / 2, 11.4, 12.0, z0, z0 + 0.26, "prop", k * 0.3); wn = GW[k + 1] if k < 5 else 0.0
        for sx in ((-1, 1) if k < 5 else (0,)): mbox(SNOW, GCX + sx * (wd + wn) / 4 - (wd - wn) / 4 - 0.03, GCX + sx * (wd + wn) / 4 + (wd - wn) / 4 + 0.03, 11.34, 12.0, z0 + 0.26, z0 + 0.34)
    for sx in (-1, 1): mbox(SNOW, GCX + sx * 1.6 - 0.13, GCX + sx * 1.6 + 0.13, 11.34, 12.0, 2.2, 2.28)
    mbox(fm("#2a3a30", 0.8), GCX - 0.5, GCX + 0.5, 11.37, 11.4, 0.95, 1.95); mbox(fm("#1c2a22", 0.8), GCX - 0.012, GCX + 0.012, 11.36, 11.37, 0.95, 1.95); mbox(SNOW, GCX - 0.58, GCX + 0.58, 11.3, 11.4, 0.88, 0.95)
    mbox(fm("#241c18", 0.8), GCX - 0.22, GCX + 0.22, 11.37, 11.4, 2.5, 2.95); mbox(SNOW, GCX - 0.28, GCX + 0.28, 11.32, 11.4, 2.44, 2.5)
    BARK = fm("#3a3028", 0.9); TRX = TV + 5.5
    for (a, b, r) in (((0.0, 2.0), (0.1, 4.0), 0.1), ((0.1, 4.0), (-0.7, 5.3), 0.06), ((0.1, 4.0), (0.8, 5.2), 0.06), ((0.1, 4.0), (0.2, 5.6), 0.05), ((-0.3, 4.6), (-1.1, 4.8), 0.035), ((0.45, 4.6), (1.3, 4.7), 0.035), ((-0.45, 4.9), (-0.4, 5.7), 0.03)): mrod(BARK, (TRX + a[0], 15.4, a[1]), (TRX + b[0], 15.4, b[1]), r, r * 0.6, 6)
    flush("tu tv")
    lamp("tu tv fire", "POINT", (TV - 1.9, 2.2, 0.45), 140, "#ff8a3a", 0.12); lamp("tu tv glow", "AREA", (TV - 3.3, 0.4, 1.2), 80, "#ff9a50", 1.4, (TV - 0.3, 2.6, 1.6))
    lamp("tu tv lantern", "POINT", (LX, LY, 2.49), 55, "#ffc070", 0.05); lamp("tu tv fill", "AREA", (TV + 0.3, -3.0, 2.2), 26, "#ffd9b0", 3.0, (TV, 2.0, 1.4)); lamp("tu tv snow", "AREA", (TV + 2.2, 2.45, 1.75), 35, "#cfe0ff", 0.9, (TV + 1.2, 0.2, 1.0))
U_PLACES["tavern"] = [TV, 1.75, 0.0]; U_PLACES["slate"] = [TV, 2.52, 2.35]

# ==== 6. a street door, (U0 + 1200, 0): the house front at y = 0.6; the doorway x -0.55..0.55, its sill two steps up (z = 0.36), its lintel at z = 2.72; the seller stands in the street ====
SD = U0 + 1200
if DAY:
    OX[0] = SD
    DBRICK = utex("medieval_red_brick", 0.8, "#b0705a"); BLUEST = mottle("#565e66", "#6a737b", 0.15, rough=0.7, bump=0.0015, bsc=60.0); DSTONE = mottle("#d9d2bc", "#e6dfca", 0.2, rough=0.8); DIRON = fm("#26272b", 0.5, 0.5); DGLASS = fm("#1c2a36", 0.1); DGREEN = grain("#1f3a2a", "#2a4a36", "v")
    mbox(utex("cobblestone_square", 0.5, "#9a968c"), SD - 20, SD + 20, -12, -0.6, -0.1, -0.015, "floor")
    for k in range(-12, 12): mbox(BLUEST, SD + k * 0.7 + 0.006, SD + (k + 1) * 0.7 - 0.006, -0.6, 0.6, -0.1, 0.0, "floor", k * 0.37)
    for (x0, x1, z0, z1) in ((-20, -0.62, 0, 9), (0.62, 20, 0, 9), (-0.62, 0.62, 2.72, 9)): mbox(DBRICK, SD + x0, SD + x1, 0.6, 1.0, z0, z1, "wall")
    for (x0, x1) in ((-20, -0.85), (0.85, 20)): mbox(BLUEST, SD + x0, SD + x1, 0.56, 0.6, 0.0, 0.46)
    # (the hall behind the doorway: a dark closed box; the film paints the doorway and its door itself)
    DARKH = fm("#1c1814", 0.9); mbox(utex("old_wooden_floor_02", 0.6, "#8c7458"), SD - 1.4, SD + 1.4, 1.0, 3.0, 0.3, 0.36, "floor"); mbox(DARKH, SD - 1.6, SD + 1.6, 3.0, 3.2, 0.0, 3.2, "wall"); mbox(DARKH, SD - 1.6, SD + 1.6, 1.0, 3.2, 3.0, 3.2, "wall")
    for sx in (-1, 1): mbox(DARKH, SD + sx * 1.5 - 0.1, SD + sx * 1.5 + 0.1, 1.0, 3.0, 0.0, 3.0, "wall")
    for (y0, z1) in ((0.05, 0.18), (0.32, 0.36)): mbox(BLUEST, SD - 0.85, SD + 0.85, y0, 1.0, 0.0, z1 - 0.045, "floor"); mbox(BLUEST, SD - 0.87, SD + 0.87, y0 - 0.025, 1.0, z1 - 0.045, z1, "floor", 0.7)
    for sx in (-1, 1): mbox(DSTONE, SD + sx * 0.69 - 0.07, SD + sx * 0.69 + 0.07, 0.54, 0.62, 0.36, 2.72)
    mbox(DSTONE, SD - 0.78, SD + 0.78, 0.54, 0.62, 2.72, 2.92); mbox(DSTONE, SD - 0.84, SD + 0.84, 0.5, 0.62, 2.92, 2.97); mbox(DSTONE, SD - 0.09, SD + 0.09, 0.52, 0.62, 2.7, 2.94)
    # (a carved stone over the lintel: a tablet with a raised border and a rose; iron wall anchors)
    mbox(DSTONE, SD - 0.3, SD + 0.3, 0.55, 0.62, 3.0, 3.26)
    for (x0, x1, z0, z1) in ((-0.3, 0.3, 3.23, 3.26), (-0.3, 0.3, 3.0, 3.03), (-0.3, -0.27, 3.03, 3.23), (0.27, 0.3, 3.03, 3.23)): mbox(fm("#c2baa2", 0.8), SD + x0, SD + x1, 0.535, 0.55, z0, z1)
    mrod(fm("#a8553c", 0.7), (SD, 0.55, 3.13), (SD, 0.535, 3.13), 0.07, None, 16); mrod(fm("#c8a04a", 0.6), (SD, 0.535, 3.13), (SD, 0.528, 3.13), 0.028, None, 12)
    for k in range(6): mrod(fm("#a8553c", 0.7), (SD + 0.062 * math.cos(1.0472 * k), 0.55, 3.13 + 0.062 * math.sin(1.0472 * k)), (SD + 0.062 * math.cos(1.0472 * k), 0.538, 3.13 + 0.062 * math.sin(1.0472 * k)), 0.03, None, 10)
    for ax in (-1.05,): mbox(DIRON, SD + ax - 0.02, SD + ax + 0.02, 0.57, 0.6, 2.96, 3.3); mobox(DIRON, (SD + ax, 0.585, 3.13), (0.16, 0.03, 0.035), 0.0, 0.0, 35.0)
    # (a tall window at the left: leaded glass above, a closed green shutter below; a boot scraper by the wall)
    for (x0, x1, z0, z1) in ((-1.96, -1.9, 0.9, 2.9), (-1.12, -1.06, 0.9, 2.9), (-1.9, -1.12, 2.84, 2.9), (-1.9, -1.12, 0.9, 0.96), (-1.9, -1.12, 1.9, 1.96), (-1.54, -1.48, 0.96, 1.9), (-1.54, -1.48, 1.96, 2.84)): mbox(DSTONE, SD + x0, SD + x1, 0.54, 0.62, z0, z1)
    mbox(DSTONE, SD - 2.02, SD - 1.0, 0.5, 0.62, 0.82, 0.9); mbox(DGLASS, SD - 1.9, SD - 1.12, 0.585, 0.6, 1.96, 2.84)
    for k in range(1, 8): mbox(fm("#8a8e94", 0.5, 0.3), SD - 1.9, SD - 1.12, 0.578, 0.585, 1.96 + k * 0.11 - 0.007, 1.96 + k * 0.11 + 0.007)
    for k in range(1, 8):
        if k != 4: mbox(fm("#8a8e94", 0.5, 0.3), SD - 1.9 + k * 0.0975 - 0.007, SD - 1.9 + k * 0.0975 + 0.007, 0.576, 0.585, 1.96, 2.84)
    for (x0, x1) in ((-1.9, -1.54), (-1.48, -1.12)):
        mbox(DGREEN, SD + x0 + 0.01, SD + x1 - 0.01, 0.56, 0.59, 0.97, 1.89)
        for hz in (1.1, 1.7): mbox(fm("#22382c", 0.8), SD + x0 + 0.01, SD + x1 - 0.01, 0.55, 0.56, hz, hz + 0.07); mbox(DIRON, SD + x1 - 0.2, SD + x1 - 0.01, 0.545, 0.55, hz + 0.02, hz + 0.05)
    for sx in (-1.33, -1.07): mbox(DIRON, SD + sx - 0.012, SD + sx + 0.012, 0.3, 0.34, 0.0, 0.22); mball(DIRON, SD + sx, 0.32, 0.235, 0.022, 0.022, 0.022, 8, 6)
    mbox(DIRON, SD - 1.33, SD - 1.07, 0.314, 0.326, 0.12, 0.16)
    flush("tu sd")
    lamp("tu sd fill", "AREA", (SD - 2, -7, 5), 1100, "#fff0dc", 6.0, (SD, 0.6, 1.5)).visible_glossy = False
U_PLACES["door"] = [SD, 0.62, 0.36]

# ==== 7. a study of the 1840s, (U0 + 1400, 0): the desk's top at z = 0.78 (x -0.9..0.9, y 0.9..1.55); the reader stands behind it at y = 1.9 ====
ST = U0 + 1400
if NIGHT:
    OX[0] = ST
    WPAP = ustripe("#2f4a3a", "#39584a", 0.07); MAHU = grain("#3a1c12", "#5e2e1c", "u"); MAHV = grain("#3a1c12", "#5e2e1c", "v"); SBRASS = fm("#b8923c", 0.3, 0.7); SGILT = fm("#b8963e", 0.35, 0.7)
    mbox(utex("old_wooden_floor_02", 0.6, "#5e4232"), ST - 3.2, ST + 3.2, -3.6, 2.8, -0.06, 0.0, "floor"); mbox(fm("#b8b2a0", 0.9), ST - 3.2, ST + 3.2, -3.6, 2.8, 3.0, 3.2, "wall")
    mbox(WPAP, ST - 3.2, ST + 3.2, 2.6, 2.8, 0.0, 3.0, "wall"); mbox(WPAP, ST - 3.2, ST + 3.2, -3.6, -3.4, 0.0, 3.0, "wall"); mbox(WPAP, ST - 3.2, ST - 3.0, -3.4, 2.6, 0.0, 3.0, "wall"); mbox(WPAP, ST + 3.0, ST + 3.2, -3.4, 2.6, 0.0, 3.0, "wall")
    mbox(MAHU, ST - 3.0, ST + 3.0, 2.575, 2.6, 0.0, 0.95); mbox(MAHU, ST - 3.0, ST + 3.0, 2.55, 2.6, 0.95, 1.0); mbox(MAHU, ST - 3.0, ST + 3.0, 2.57, 2.6, 2.5, 2.55)
    for k in range(11): mbox(MAHV, ST - 2.75 + k * 0.55 - 0.04, ST - 2.75 + k * 0.55 + 0.04, 2.56, 2.6, 0.14, 0.95)
    # (the bookcase at the left: a mahogany cupboard below, four shelves of calf and cloth spines above, some with gilt bands and labels; nothing stands on the floor between it and the desk)
    BX0, BX1 = ST - 2.9, ST - 0.22
    mbox(MAHU, BX0, BX1, 2.16, 2.6, 0.0, 0.95); mbox(MAHU, BX0 - 0.03, BX1 + 0.03, 2.13, 2.6, 0.95, 0.98); mbox(fm("#20140e", 0.8), BX0, BX1, 2.56, 2.6, 0.98, 2.56); mbox(MAHU, BX0 - 0.04, BX1 + 0.04, 2.24, 2.6, 2.56, 2.66)
    for (x0, x1) in ((BX0, BX0 + 0.05), (BX1 - 0.05, BX1)): mbox(MAHV, x0, x1, 2.28, 2.6, 0.98, 2.56)
    for k in range(1, 5): mbox(MAHU, BX0 + 0.05, BX1 - 0.05, 2.3, 2.56, 0.95 + k * 0.395, 0.98 + k * 0.395)
    for k in range(4):
        dx0 = BX0 + k * 0.67
        for (a0, a1, c0, c1) in ((dx0 + 0.03, dx0 + 0.64, 0.82, 0.9), (dx0 + 0.03, dx0 + 0.64, 0.1, 0.18), (dx0 + 0.03, dx0 + 0.11, 0.18, 0.82), (dx0 + 0.56, dx0 + 0.64, 0.18, 0.82)): mbox(MAHV if c1 - c0 > 0.2 else MAHU, a0, a1, 2.14, 2.16, c0, c1)
        mbox(MAHV, dx0 + 0.19, dx0 + 0.48, 2.13, 2.16, 0.27, 0.73); mlathe(SBRASS, dx0 + (0.6 if k % 2 == 0 else 0.07), 2.105, 0.7, [(0.0, 0.0), (0.016, 0.012), (0.01, 0.035)], 10, "y")
    for k in range(4):
        z0 = 0.98 + k * 0.395; x = BX0 + 0.06
        while x < BX1 - 0.11:
            w = ru.uniform(0.035, 0.07); h = ru.uniform(0.24, 0.33); y0 = 2.34 + ru.uniform(0.0, 0.03); mbox(fm(ru.choice(["#5e241c", "#2a4234", "#27304a", "#7a5a30", "#3e2430", "#8a7448", "#1e1c1c", "#6a3a22"]), 0.55), x, x + w, y0, 2.55, z0, z0 + h)
            if ru.random() < 0.6:
                for q in (0.2, 0.8): mbox(SGILT, x + 0.004, x + w - 0.004, y0 - 0.002, y0, z0 + h * q, z0 + h * q + 0.01)
            if ru.random() < 0.35: mbox(fm(ru.choice(["#7a2a22", "#1a1a1a", "#c8b888"]), 0.6), x + 0.006, x + w - 0.006, y0 - 0.002, y0, z0 + h * 0.5, z0 + h * 0.64)
            x += w + 0.004
    # (a globe on the cupboard's top; a framed print on the wall at the right; an oil lamp, lit, on a small round table by the wall behind the desk's right end)
    GX, GY = ST - 0.42, 2.25
    mlathe(MAHV, GX, GY, 0.98, [(0.09, 0.0), (0.095, 0.015), (0.03, 0.03), (0.02, 0.075), (0.03, 0.095)], 16); mball(unoise("#3c6a70", "#b99a5c", 9.0, 9.0, 0.35, 0.5, 0.56, 3.0), GX, GY, 1.215, 0.13, 0.13, 0.13, 24, 14)
    for k in range(20): mrod(SBRASS, (GX + 0.139 * math.cos(0.31416 * k), GY, 1.215 + 0.139 * math.sin(0.31416 * k)), (GX + 0.139 * math.cos(0.31416 * (k + 1)), GY, 1.215 + 0.139 * math.sin(0.31416 * (k + 1))), 0.007, None, 6)
    mbox(fm("#d8cfb6", 0.8), ST + 0.28, ST + 0.56, 2.588, 2.6, 1.5, 2.06)
    for (x0, x1, z0, z1, col, yf) in ((0.33, 0.51, 1.6, 1.98, "#a8a89c", 2.577), (0.33, 0.51, 1.82, 1.98, "#c2c2b6", 2.575), (0.33, 0.51, 1.6, 1.69, "#6e6e66", 2.575), (0.33, 0.44, 1.69, 1.79, "#4c4c46", 2.573), (0.44, 0.47, 1.69, 1.88, "#56564e", 2.573), (0.38, 0.41, 1.79, 1.84, "#4c4c46", 2.571)): mbox(fm(col, 0.8), ST + x0, ST + x1, yf + 0.008, 2.588, z0, z1)
    for (x0, x1, z0, z1) in ((0.24, 0.6, 2.06, 2.1), (0.24, 0.6, 1.46, 1.5), (0.24, 0.28, 1.5, 2.06), (0.56, 0.6, 1.5, 2.06)): mbox(MAHU if z1 - z0 < 0.1 else MAHV, ST + x0, ST + x1, 2.572, 2.6, z0, z1)
    TX, TY = ST + 0.36, 2.28; SGLOBE = fm("#fff0cc", 0.4, 0.0, "#ffbe6a", 0.6); SCHIM = fm("#e8e4d4", 0.2, 0.0, "#ffd890", 0.18); NOSHADOW.add(SGLOBE.name); NOSHADOW.add(SCHIM.name)
    mlathe(MAHV, TX, TY, 0.0, [(0.12, 0.0), (0.125, 0.02), (0.05, 0.05), (0.028, 0.3), (0.04, 0.5), (0.028, 0.66), (0.06, 0.7), (0.2, 0.715), (0.2, 0.74)], 20)
    mlathe(SBRASS, TX, TY, 0.74, [(0.075, 0.0), (0.08, 0.012), (0.04, 0.03), (0.022, 0.08), (0.03, 0.14), (0.05, 0.17), (0.055, 0.2), (0.03, 0.215), (0.03, 0.24)], 18)
    mball(SGLOBE, TX, TY, 1.065, 0.085, 0.085, 0.085, 20, 12); mcyl(SCHIM, TX, TY, 1.13, 1.3, 0.024, 0.018, 12)
    # (a dark red carpet under the desk, small figures in its field: what the desk's shot from above shows round the desk)
    mbox(mottle("#4a1818", "#5e2020", 0.12, rough=0.95), ST - 1.7, ST + 1.7, 0.3, 2.12, 0.0, 0.012, "floor")
    for (x0, x1, y0, y1) in ((-1.6, 1.6, 0.4, 0.44), (-1.6, 1.6, 1.98, 2.02), (-1.6, -1.56, 0.44, 1.98), (1.56, 1.6, 0.44, 1.98)): mbox(fm("#8a6a3a", 0.9), ST + x0, ST + x1, y0, y1, 0.012, 0.014, "floor")
    for i in range(-5, 6):
        for j in range(6):
            mobox(fm("#22304a" if (i + j) % 2 else "#8a6a3a", 0.9), (ST + i * 0.28 + (0.14 if j % 2 else 0.0), 0.58 + j * 0.27, 0.013), (0.07, 0.07, 0.003), 45.0, 0.0, 0.0, "floor")
    # (the desk: mahogany, a deep brown leather top with a gilt line; a low inkstand, a pen and a sealed letter at its far side, clear of the film's book)
    mbox(MAHU, ST - 0.9, ST + 0.9, 0.9, 1.55, 0.72, 0.78); mbox(MAHU, ST - 0.86, ST + 0.86, 0.94, 0.98, 0.05, 0.72)
    for sx in (-1, 1): mbox(MAHV, ST + sx * 0.86 - 0.03, ST + sx * 0.86 + 0.03, 0.94, 1.51, 0.0, 0.72)
    mbox(mottle("#34120a", "#4e1e10", 0.09, rough=0.7, bump=0.0006, bsc=140.0), ST - 0.76, ST + 0.76, 0.98, 1.47, 0.78, 0.784)
    for (x0, x1, y0, y1) in ((-0.738, 0.738, 1.002, 1.01), (-0.738, 0.738, 1.44, 1.448), (-0.738, -0.73, 1.01, 1.44), (0.73, 0.738, 1.01, 1.44)): mbox(SGILT, ST + x0, ST + x1, y0, y1, 0.784, 0.7848)
    mbox(fm("#17130f", 0.3), ST - 0.37, ST - 0.19, 1.345, 1.425, 0.784, 0.796)
    for sx in (-1, 1): mcyl(fm("#16203a", 0.4), ST - 0.28 + sx * 0.05, 1.4, 0.796, 0.818, 0.022, None, 20); mcyl(SBRASS, ST - 0.28 + sx * 0.05, 1.4, 0.818, 0.826, 0.015, None, 16)
    mrod(fm("#2a1a12", 0.4), (ST - 0.36, 1.362, 0.801), (ST - 0.2, 1.362, 0.801), 0.005, 0.003, 6)
    mbox(fm("#e2d8be", 0.85), ST + 0.03, ST + 0.16, 1.345, 1.435, 0.784, 0.789); mbox(fm("#d6ccb0", 0.85), ST + 0.03, ST + 0.16, 1.345, 1.39, 0.789, 0.791); mcyl(fm("#9a2218", 0.4), ST + 0.095, 1.39, 0.791, 0.795, 0.012, None, 12)
    flush("tu st")
    lamp("tu st lamp", "POINT", (TX, TY, 1.065), 45, "#ffd08a", 0.06); lamp("tu st pool", "SPOT", (ST + 0.3, 1.5, 2.2), 20, "#ffd8a0", 0.15, (ST - 0.05, 1.22, 0.78), 52, 1.0); lamp("tu st fill", "AREA", (ST - 1.5, -2.8, 2.0), 30, "#b8bcd0", 3.0, (ST - 0.8, 2.2, 1.2))
U_PLACES["study"] = [ST, 1.2, 0.784]

# ==== 8. an archive's reading room, about 2000, (U0 + 1600, 0): steel shelves along the back (y = 1.9..2.42), a reading desk in front (its top at z = 0.78, x -0.9..0.9, y 0.3..1.1) ====
AR = U0 + 1600
if NIGHT:
    OX[0] = AR
    STEEL = fm("#9aa2a8", 0.4, 0.5); STEELD = fm("#6e767c", 0.45, 0.5); AWALL = mottle("#a7b0ac", "#b3bbb6", 0.5, rough=0.9); LABEL = fm("#f0eee6", 0.8); TAPE = fm("#ece8dc", 0.9); PAPER = unoise("#d9cfb4", "#efe6cc", 0.5, 220.0, 0.9)
    mbox(mottle("#6f776e", "#7b837a", 0.2, rough=0.5), AR - 3.4, AR + 3.4, -3.6, 2.8, -0.06, 0.0, "floor"); mbox(fm("#d8dad6", 0.9), AR - 3.4, AR + 3.4, -3.6, 2.8, 2.8, 3.0, "wall")
    mbox(AWALL, AR - 3.4, AR + 3.4, 2.6, 2.8, 0.0, 2.8, "wall"); mbox(AWALL, AR - 3.4, AR + 3.4, -3.6, -3.4, 0.0, 2.8, "wall"); mbox(AWALL, AR - 3.4, AR - 3.2, -3.4, 2.6, 0.0, 2.8, "wall"); mbox(AWALL, AR + 3.2, AR + 3.4, -3.4, 2.6, 0.0, 2.8, "wall")
    # (grey steel shelving: perforated uprights, five shelves, a steel back)
    mbox(STEELD, AR - 3.05, AR + 3.05, 2.44, 2.46, 0.0, 2.6)
    for k in range(5): mbox(STEEL, AR - 3.05, AR + 3.05, 1.9, 2.44, 0.3 + k * 0.5, 0.33 + k * 0.5)
    for k in range(-3, 4):
        ux = AR + 0.02 + k * 0.9; mbox(STEELD, ux - 0.02, ux + 0.02, 1.88, 1.9, 0.0, 2.6)
        for q in range(52): mbox(fm("#20242a", 0.6), ux - 0.006, ux + 0.006, 1.878, 1.88, 0.03 + q * 0.05, 0.044 + q * 0.05)
    for m_ in (LABEL, fm("#3a362e", 0.8), fm("#26262a", 0.6)): NOSHADOW.add(m_.name)      # (labels, lid lines and finger holes lie 2-3 mm proud: no shadows from them, which this far out would come ragged)
    def boxfile(x, w, z0, h, col):      # (a standing archive box: a lid line, a blank white label, a finger hole)
        y0 = 1.93 + ru.uniform(0.0, 0.012); mbox(fm(col, 0.85), x, x + w, y0, 2.36, z0, z0 + h); mbox(fm("#3a362e", 0.8), x, x + w, y0 - 0.002, y0, z0 + h - 0.05, z0 + h - 0.044)
        mbox(LABEL, x + w * 0.16, x + w * 0.84, y0 - 0.003, y0, z0 + h * 0.5, z0 + h * 0.5 + 0.055); mrod(fm("#26262a", 0.6), (x + w / 2, y0 - 0.002, z0 + h * 0.24), (x + w / 2, y0, z0 + h * 0.24), 0.012, None, 20)
    def bundle(x0, x1, z0, h, col):      # (a tied bundle lying flat: paper between two boards, a white tape round its middle, a knot)
        xm = (x0 + x1) / 2 + ru.uniform(-0.03, 0.03); mbox(fm(col, 0.9), x0, x1, 1.94, 2.36, z0, z0 + 0.008); mbox(PAPER, x0 + 0.006, x1 - 0.006, 1.948, 2.35, z0 + 0.008, z0 + h - 0.008); mbox(fm(col, 0.9), x0, x1, 1.94, 2.36, z0 + h - 0.008, z0 + h)
        mbox(TAPE, xm - 0.011, xm + 0.011, 1.936, 1.94, z0, z0 + h); mball(TAPE, xm, 1.933, z0 + h * 0.62, 0.014, 0.008, 0.011, 8, 6)
        mrod(TAPE, (xm, 1.934, z0 + h * 0.62), (xm - 0.03, 1.934, z0 + h * 0.62 - 0.035), 0.004, None, 5); mrod(TAPE, (xm, 1.934, z0 + h * 0.62), (xm + 0.028, 1.934, z0 + h * 0.62 - 0.04), 0.004, None, 5)
    def flatbox(x0, x1, z0, h, col):      # (an archive box lying flat: its label on the short side)
        mbox(fm(col, 0.85), x0, x1, 1.94, 2.36, z0, z0 + h); mbox(fm("#3a362e", 0.8), x0, x1, 1.938, 1.94, z0 + h - 0.03, z0 + h - 0.025); mbox(LABEL, (x0 + x1) / 2 - 0.045, (x0 + x1) / 2 + 0.045, 1.937, 1.94, z0 + h * 0.3, z0 + h * 0.3 + 0.035)
    BUFF, GREY, BROWN, GREEN, SAND = "#b0905a", "#7f8388", "#6e4e36", "#5e7460", "#c2ad80"
    for (x, w, h, col) in ((-0.84, 0.1, 0.34, BUFF), (-0.73, 0.1, 0.36, GREEN), (-0.62, 0.1, 0.35, GREY), (-0.515, 0.105, 0.33, BUFF), (-0.405, 0.1, 0.36, BROWN), (-0.1, 0.085, 0.34, SAND), (0.05, 0.1, 0.35, GREEN), (0.155, 0.1, 0.33, BUFF), (0.26, 0.1, 0.36, GREY), (0.37, 0.1, 0.34, BROWN)): boxfile(AR + x, w, 1.33, h, col)
    for (x, w, h, col) in ((-0.84, 0.1, 0.35, GREY), (-0.73, 0.1, 0.33, BROWN), (-0.62, 0.1, 0.34, BROWN), (-0.51, 0.1, 0.36, BUFF), (-0.4, 0.105, 0.34, GREY), (-0.285, 0.1, 0.35, SAND), (-0.175, 0.1, 0.33, GREEN), (0.05, 0.1, 0.36, BUFF), (0.16, 0.1, 0.34, GREY), (0.27, 0.1, 0.35, BROWN)): boxfile(AR + x, w, 1.83, h, col)
    for (x0, x1, hs) in ((-0.93, -0.66, ((0.1, GREY), (0.09, BUFF), (0.11, BROWN))), (-0.62, -0.34, ((0.09, BUFF), (0.11, GREY), (0.08, BROWN), (0.1, SAND))), (-0.31, -0.05, ((0.12, BROWN), (0.09, SAND), (0.1, GREY)))):
        z = 0.83
        for (h, col) in hs: bundle(AR + x0 + ru.uniform(0.0, 0.015), AR + x1 - ru.uniform(0.0, 0.015), z, h, col); z += h
    for k, col in enumerate((GREY, BUFF, GREEN)): flatbox(AR + 0.06, AR + 0.34, 0.83 + k * 0.105, 0.1, col)
    for k, col in enumerate((BUFF, GREY)): flatbox(AR + 0.38, AR + 0.66, 0.83 + k * 0.105, 0.1, col)
    # (the reading desk: plain pale wood on steel legs; a green-shaded lamp, a grey box and a pencil at its edges, clear of the film's ledger)
    mbox(grain("#c9b38a", "#b89e72", "u", 30.0, rough=0.5), AR - 0.9, AR + 0.9, 0.3, 1.1, 0.74, 0.78)
    for (lx, ly) in ((-0.82, 0.38), (0.82, 0.38), (-0.82, 1.02), (0.82, 1.02)): mcyl(STEELD, AR + lx, ly, 0.0, 0.74, 0.02, None, 10)
    ABRASS = fm("#b8923c", 0.3, 0.7); GREENG = fm("#14553a", 0.25, 0.0, "#1f7a50", 0.12); NOSHADOW.add(GREENG.name)
    mlathe(ABRASS, AR + 0.11, 1.04, 0.78, [(0.07, 0.0), (0.072, 0.012), (0.03, 0.025), (0.012, 0.04), (0.012, 0.3)], 18); mrod(ABRASS, (AR + 0.11, 1.04, 1.08), (AR + 0.11, 0.95, 1.1), 0.008, None, 8)
    mrod(GREENG, (AR + 0.0, 0.95, 1.1), (AR + 0.22, 0.95, 1.1), 0.05, None, 18)
    for (a0, a1) in ((-0.006, 0.0), (0.22, 0.226)): mrod(ABRASS, (AR + a0, 0.95, 1.1), (AR + a1, 0.95, 1.1), 0.053, None, 18)
    mbox(fm(GREY, 0.85), AR - 0.33, AR - 0.05, 0.95, 1.09, 0.78, 0.87); mbox(fm("#3a362e", 0.8), AR - 0.332, AR - 0.048, 0.948, 1.092, 0.84, 0.845); mbox(LABEL, AR - 0.24, AR - 0.14, 0.99, 1.05, 0.87, 0.8715)
    mrod(fm("#d8a82a", 0.5), (AR + 0.2, 0.38, 0.7845), (AR + 0.2, 0.53, 0.7845), 0.0042, None, 6); mrod(fm("#d8b88a", 0.6), (AR + 0.2, 0.38, 0.7845), (AR + 0.2, 0.366, 0.7845), 0.0042, 0.0006, 6); mrod(fm("#c85a5a", 0.6), (AR + 0.2, 0.53, 0.7845), (AR + 0.2, 0.542, 0.7845), 0.0044, None, 6)
    flush("tu ar")
    lamp("tu ar lamp", "SPOT", (AR + 0.1, 0.9, 1.7), 8, "#ffe9c4", 0.08, (AR, 0.72, 0.78), 75, 0.9); lamp("tu ar shelves", "SPOT", (AR - 0.2, 0.3, 2.6), 150, "#e4eeff", 0.4, (AR - 0.2, 2.0, 1.45), 72, 0.7); lamp("tu ar room", "AREA", (AR, -1.5, 2.7), 6, "#e4eeff", 2.0, (AR, 0.7, 0.8))
U_PLACES["archive"] = [AR, 0.7, 0.78]; U_PLACES["ledger gap"] = [AR - 0.2, 1.93, 1.5]

import json as _j; _j.dump({"places": U_PLACES}, open(os.path.join(ENGINE, SPEC_DIR, "places.json"), "w"), indent=1)
