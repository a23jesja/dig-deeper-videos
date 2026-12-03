# The Toledo War 1835 in the Emu look: the film's sets, run by set.py for --spec src/videos/toledoWar only (exec'd in its globals: box, cyl,
# flat, pbr, hexc, OBJ, sc, bpy, math, Vector, LOOK, RSPEC, A, SHOTS_MODE, WHICH; nothing here may take the names W, H, A, T, X0..Y1 that set.py reads later). Our own places from primitives and CC0 textures, far from
# the other films' sets (x = W0), two hundred metres apart, each built only in the look its own cameras are rendered in and only when one of
# its plates is asked for in the run (each place has its own random numbers, so a place is the same whatever else is built):
#  - a meadow by a river at (W0, 0), look "day": flat grass, a boundary stake with a scrap of red cloth, a wagon road, split-rail fences,
#    a slow river 40 m wide, woods and a few roofs on its far bank (the men, the flags, the poles and the signpost are the film's);
#  - the map table at (W0 + 300, 0), look "night": a table under a lamp, a blank paper sheet, a candle, a quill and an inkwell, a ruler;
#  - an office of the 1830s at (W0 + 500, 0), look "night" (a closed room, its own daylight): wainscot, a bookcase, a blank wall map on
#    rollers, a window at the right, a candle sconce; the bare table is redrawn by the film;
#  - a woodland clearing at (W0 + 700, 0), look "day": grass and ferns, a treeline 24-28 m behind with dark gaps between its trunks, a
#    surveyor's striped rod, a slate nailed to a tree;
#  - a street in Toledo at (W0 + 900, 0), look "day": a plank house front, a doorway with one step (dark inside), a four-paned window, a
#    boardwalk, a barrel, a bench, a lean-to porch at the left;
#  - the President's office at (W0 + 1100, 0), look "night" (a closed room, its own daylight): pale walls over white wainscot, a tall
#    window with red drapes, a mahogany bookcase, a globe, a landscape in a gilt frame (no likeness, no seal, no lettering);
#  - the Upper Peninsula in snow at (W0 + 1300, 0), look "day" under its own white sky: drifts, far snow-laden pines;
#  - a rock face in summer at (W0 + 1500, 0), look "day": a grey cliff with a plain flat face, ferns at its foot, pines above, a lake beyond.
# No people in any set. No flags, no lettering.
# This far from the origin a position has only 4 mm of precision along x: every mesh here is merged per place and material with its points
# kept relative to the place's own origin (OX), and every texture runs on the mesh's own UVs (in metres), never on the world position.
import random
from mathutils import Euler
W0 = 48000.0
W_PLACES = {}
DAY = LOOK == "day"; NIGHT = LOOK == "night"
OX = [W0]
CAMS = {q["id"]: q["cam"] for q in RSPEC["shots"] if "plate" not in q}
_ASK = None if (not SHOTS_MODE or WHICH == "all") else set(WHICH.split(","))
SUNV = Vector((0.45, -0.35, 0.82)).normalized()      # (toward set.py's day sun)
def want(*ids):
    """a place is built in its own look, when one of its plates is asked for in this run"""
    return any(q["id"] in ids and "plate" not in q and q.get("light", "night") == LOOK and (_ASK is None or q["id"] in _ASK) for q in RSPEC["shots"])
def gpt(cid, px, py, z=0.0):
    """the world point where a plate camera's ray through the picture point (px, py) meets the height z"""
    C = CAMS[cid]; o = Vector(C["from"][0]); fw = (Vector(C["at"]) - o).normalized(); r = fw.cross(Vector((0, 0, 1))).normalized(); u = r.cross(fw); f = C["lens"] / 24 * 1920
    d = fw + r * ((px - 540) / f) - u * ((py - 960) / f); t = (z - o.z) / d.z; return o + d * t
def lamp(name, kind, loc, energy, col, size=0.3, aim=None, spot=None, blend=0.6):
    L = bpy.data.lights.new(name, kind); L.energy = energy; L.color = hexc(col)[:3]
    if kind == "AREA": L.size = size
    else: L.shadow_soft_size = size
    if spot: L.spot_size = math.radians(spot); L.spot_blend = blend
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    if aim is not None: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o

# ---- merged meshes: one per place, material and kind; each face carries its own UVs in metres ----
BUF = {}; NOSHADOW = set(); NOCAM = set(); NODIFF = set()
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
            bf[3] += [(0.5 + 0.5 * math.cos(6.2832 * k / n), 0.5 + 0.5 * math.sin(6.2832 * k / n)) for k in range(n)]; bf[4].append(False)
def mcyl(mat, x, y, z0, z1, r0, r1=None, n=16, kind="prop"): mrod(mat, (x, y, z0), (x, y, z1), r0, r1, n, kind)
def mlathe(mat, x, y, z, prof, n=20, kind="prop", vs=1.0):
    """a turned shape: prof = [(radius, height), ...] from its foot up, about the upright axis through (x, y, z)"""
    bf = _b(mat, kind); V = bf[1]; s = len(V); m = len(prof); ax = x - OX[0]; rm = max(p[0] for p in prof) * 6.2832
    for (r, h) in prof: V += [(ax + max(r, 1e-4) * math.cos(6.2832 * k / n), y + max(r, 1e-4) * math.sin(6.2832 * k / n), z + h) for k in range(n)]
    for i in range(m - 1):
        for k in range(n):
            a = s + i * n + k; b2 = s + i * n + (k + 1) % n; bf[2].append((a, b2, b2 + n, a + n)); bf[3] += [(rm * k / n, prof[i][1] * vs), (rm * (k + 1) / n, prof[i][1] * vs), (rm * (k + 1) / n, prof[i + 1][1] * vs), (rm * k / n, prof[i + 1][1] * vs)]; bf[4].append(True)
    for (i, rev) in ((0, True), (m - 1, False)):
        if prof[i][0] > 1e-3:
            s2 = len(V); V += [(ax + prof[i][0] * math.cos(6.2832 * k / n), y + prof[i][0] * math.sin(6.2832 * k / n), z + prof[i][1]) for k in range(n)]; bf[2].append(tuple(range(s2 + n - 1, s2 - 1, -1)) if rev else tuple(range(s2, s2 + n))); bf[3] += [(0.5, 0.5)] * n; bf[4].append(False)
def mball(mat, x, y, z, rx, ry, rz, nu=14, nv=8, kind="prop", zb=1.0, sm=True):
    """a ball; zb: its lower half's own height (a cloud's flat base, a drift)"""
    bf = _b(mat, kind); V = bf[1]; s = len(V); ax = x - OX[0]
    for j in range(nv + 1):
        p = math.pi * j / nv; r = max(math.sin(p), 1e-4); h = -math.cos(p) * (zb if j < nv / 2 else 1.0); V += [(ax + rx * r * math.cos(6.2832 * k / nu), y + ry * r * math.sin(6.2832 * k / nu), z + rz * h) for k in range(nu)]
    for j in range(nv):
        for k in range(nu):
            a = s + j * nu + k; b2 = s + j * nu + (k + 1) % nu; u0, u1, v0, v1 = 6.2832 * rx * k / nu, 6.2832 * rx * (k + 1) / nu, 3.1416 * rz * j / nv, 3.1416 * rz * (j + 1) / nv
            bf[2].append((a, b2, b2 + nu, a + nu)); bf[3] += [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]; bf[4].append(sm)
def mquad(mat, pts, kind="prop", smooth=False):
    """one flat face from its corners (seen from both sides)"""
    bf = _b(mat, kind); s = len(bf[1]); bf[1] += [(p[0] - OX[0], p[1], p[2]) for p in pts]; bf[2].append(tuple(range(s, s + len(pts))))
    p0 = Vector(pts[0]); e1 = (Vector(pts[1]) - p0).normalized(); nr = e1.cross(Vector(pts[-1]) - p0).normalized(); e2 = nr.cross(e1); bf[3] += [((Vector(p) - p0).dot(e1), (Vector(p) - p0).dot(e2)) for p in pts]; bf[4].append(smooth)
def mprism(mat, pts, z0, z1, kind="wall", top=True):
    """an upright solid over a ground outline [(x, y), ...]"""
    for i in range(len(pts)):
        (xa, ya), (xb, yb) = pts[i], pts[(i + 1) % len(pts)]; mquad(mat, [(xa, ya, z0), (xb, yb, z0), (xb, yb, z1), (xa, ya, z1)], kind)
    if top: mquad(mat, [(x, y, z1) for (x, y) in pts], kind)
def mgrid(mat, x0, y0, nx, ny, st, zf, kind="floor", uo=0.0):
    """a height field: (nx + 1) by (ny + 1) points st metres apart from its corner (x0, y0); zf(x - OX, y) is the height"""
    bf = _b(mat, kind); V = bf[1]; s = len(V); ax = x0 - OX[0]
    for j in range(ny + 1): V += [(ax + i * st, y0 + j * st, zf(ax + i * st, y0 + j * st)) for i in range(nx + 1)]
    for j in range(ny):
        for i in range(nx):
            a = s + j * (nx + 1) + i; u0, v0 = ax + i * st + uo, y0 + j * st + uo; bf[2].append((a, a + 1, a + nx + 2, a + nx + 1)); bf[3] += [(u0, v0), (u0 + st, v0), (u0 + st, v0 + st), (u0, v0 + st)]; bf[4].append(True)
def flush(tag):
    for (mn, kind), (mat, V, F, UV, SM) in list(BUF.items()):
        me = bpy.data.meshes.new(f"{tag} {mn}"[:60]); me.from_pydata(V, [], F); me.uv_layers.new(name="UVMap").data.foreach_set("uv", [q for p in UV for q in p])
        if any(SM): me.polygons.foreach_set("use_smooth", SM)
        me.update(); o = bpy.data.objects.new(me.name, me); sc.collection.objects.link(o); o.location = (OX[0], 0.0, 0.0); me.materials.append(mat); OBJ[o.name] = kind
        if mn in NOSHADOW: o.visible_shadow = False
        if mn in NOCAM: o.visible_camera = False
        if mn in NODIFF: o.visible_diffuse = False
    BUF.clear()

# ---- materials: flat colours, the CC0 textures and soft two-tone noise on the meshes' own UVs ----
_MAT = {}; _MN = [0]
def _new(name):
    _MN[0] += 1; m = bpy.data.materials.new(f"tw m{_MN[0]} {name}"[:58]); m.use_nodes = True; return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes["Principled BSDF"]
def fm(col, rough=0.7, metal=0.0, emit=None, estr=0.0, spec=None):
    k = ("fm", col, rough, metal, emit, estr, spec)
    if k not in _MAT:
        m, n, L, b = _new("flat"); b.inputs["Base Color"].default_value = hexc(col); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
        if emit: b.inputs["Emission Color"].default_value = hexc(emit); b.inputs["Emission Strength"].default_value = estr
        if spec is not None: b.inputs["Specular IOR Level"].default_value = spec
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
def mottle(c1, c2, size=0.3, **kw): return unoise(c1, c2, 1.0 / size, 1.0 / size, **kw)      # (plaster, cloth, earth, rock: clouds of two near tones, size metres across)
def grain(c1, c2, along="u", fine=26.0, **kw): return unoise(c1, c2, 1.4 if along == "u" else fine, fine if along == "u" else 1.4, **kw)      # (wood: streaks along the face's u (x or y) or v (up))
def water(x0, x1, y0, y1, z, deep, lite, rough=0.1, dist=0.03, s1=0.5, s2=3.0, spec=0.5):
    """water: a dark body colour, two sizes of ripple in its bump (in metres, on the slab's own UVs)"""
    m, n, L, b = _new("water"); tc = n.new("ShaderNodeTexCoord")
    n1 = n.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = s1; n1.inputs["Detail"].default_value = 3.0; L.new(tc.outputs["UV"], n1.inputs["Vector"])
    n2 = n.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = s2; n2.inputs["Detail"].default_value = 3.0; L.new(tc.outputs["UV"], n2.inputs["Vector"])
    ad = n.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; ad.inputs[1].default_value = 3.0; L.new(n1.outputs["Fac"], ad.inputs[0]); L.new(n2.outputs["Fac"], ad.inputs[2])
    bm = n.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 1.0; bm.inputs["Distance"].default_value = dist; L.new(ad.outputs[0], bm.inputs["Height"]); L.new(bm.outputs["Normal"], b.inputs["Normal"])
    cr = n.new("ShaderNodeValToRGB"); e = cr.color_ramp.elements; e[0].position = 0.35; e[0].color = hexc(deep); e[1].position = 0.72; e[1].color = hexc(lite); L.new(n1.outputs["Fac"], cr.inputs["Fac"]); L.new(cr.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough; b.inputs["IOR"].default_value = 1.33; b.inputs["Specular IOR Level"].default_value = spec; mbox(m, x0, x1, y0, y1, z - 0.5, z, "floor"); return m

# ---- growing things, clouds, small buildings ----
def leafy(x, y, z0, th, r, rr, tones, lod=1, bark="#4a3a2c", tr=None, n=None):
    """a broadleaf tree: a trunk and a crown of soft balls, lighter toward the sun"""
    cz = z0 + th + r * 0.7; nu, nv = (14, 9) if lod else (9, 6); t0 = tr or r * 0.085
    mrod(fm(bark, 0.9), (x, y, z0 - 0.2), (x, y, cz), t0, t0 * 0.6, 8 if lod else 6); mball(fm(tones[1], 0.9), x, y, cz, r, r, r * 0.86, nu, nv)
    for k in range(n or (9 if lod else 5)):
        a = rr.uniform(0, 6.283); el = rr.uniform(-0.5, 1.1); d = Vector((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el))); s = rr.uniform(0.42, 0.6) * r; lit = d.dot(SUNV)
        mball(fm(tones[2] if lit > 0.35 else tones[0] if lit < -0.2 else tones[1], 0.9), x + d.x * r * 0.62, y + d.y * r * 0.62, cz + d.z * r * 0.55, s, s, s * 0.88, 12 if lod else 8, 7 if lod else 5)
def pine(x, y, z0, h, r, rr, snow=None, lod=1, tones=("#28482f", "#345a38")):
    """a pine: a trunk and tiers of cones; snow: a white cone riding each tier, the green showing as its drooping edge"""
    n = 11 if lod else 7; mrod(fm("#4a3626", 0.9), (x, y, z0 - 0.2), (x, y, z0 + h * 0.9), r * 0.085, r * 0.03, 6); tiers = 6 if lod else 4
    for k in range(tiers):
        t = k / tiers; zb = z0 + h * (0.16 + 0.7 * t); rt = r * (1.0 - 0.74 * t) * rr.uniform(0.92, 1.08); ht = h * (0.3 if lod else 0.36)
        mrod(fm(tones[k % 2], 0.9), (x, y, zb), (x, y, zb + ht), rt, 0.02, n, "prop", True, False)
        if snow: mrod(snow, (x, y, zb + ht * 0.1), (x, y, zb + ht * 1.03), rt * 0.9, 0.02, n, "prop", False, False)
def cloud(c, w, rr):
    """a small flat-based cloud, w metres wide, its middle at c"""
    CLD = fm("#f2f2ee", 0.95, 0.0, "#dfe6ee", 0.55); NOSHADOW.add(CLD.name)
    for k in range(6):
        t = (k + 0.5) / 6 - 0.5; s = w * (0.13 + 0.1 * math.cos(t * 3.0)) * rr.uniform(0.85, 1.2)
        mball(CLD, c[0] + t * w * 0.8, c[1] + rr.uniform(-0.08, 0.08) * w, c[2] + rr.uniform(0.0, 0.03) * w, s, s * 0.8, s * 0.7, 18, 10, "prop", 0.22)
def tuft(x, y, z, h, rr, mats, n=6, spread=0.09):
    """a tuft of grass: a few thin blades leaning apart"""
    for k in range(n):
        a = rr.uniform(0, 6.2832); d = rr.uniform(0.0, spread); ca, sa = math.cos(a), math.sin(a); bx, by = x + d * ca, y + d * sa; ln = rr.uniform(0.05, 0.5) * h; hh = h * rr.uniform(0.6, 1.0); w = 0.012 + 0.014 * h
        mquad(rr.choice(mats), [(bx - sa * w, by + ca * w, z - 0.01), (bx + sa * w, by - ca * w, z - 0.01), (bx + ca * ln, by + sa * ln, z + hh)])
def fern(x, y, z, r, rr, mats):
    """a fern: a rosette of arching, tapering fronds"""
    n = rr.randint(7, 10)
    for k in range(n):
        a = 6.2832 * k / n + rr.uniform(-0.3, 0.3); Ln = r * rr.uniform(0.75, 1.1); w = Ln * 0.17; ca, sa = math.cos(a), math.sin(a); m = rr.choice(mats)
        P = [(Ln * t, Ln * 1.6 * (0.75 * t - 0.62 * t * t)) for t in (0.0, 0.3, 0.6, 0.85, 1.0)]; Wd = [w * 0.45, w, w * 0.8, w * 0.45, 0.012]
        for i in range(4):
            (d0, h0), (d1, h1) = P[i], P[i + 1]; d1 += (d1 - d0) * 0.07; h1 += (h1 - h0) * 0.07      # (each length runs a little past its joint: no hairline between two lengths)
            mquad(m, [(x + ca * d0 - sa * Wd[i], y + sa * d0 + ca * Wd[i], z + h0), (x + ca * d0 + sa * Wd[i], y + sa * d0 - ca * Wd[i], z + h0), (x + ca * d1 + sa * Wd[i + 1], y + sa * d1 - ca * Wd[i + 1], z + h1), (x + ca * d1 - sa * Wd[i + 1], y + sa * d1 + ca * Wd[i + 1], z + h1)])
def worm_fence(p0, p1, rr, mats, seg=3.0, zig=0.5, rails=5):
    """a split-rail fence: rails stacked in a zigzag, crossing at each corner"""
    a = Vector((p0[0], p0[1], 0.0)); b = Vector((p1[0], p1[1], 0.0)); d = b - a; n = max(2, int(d.length / seg)); u = d.normalized(); pr = Vector((-u.y, u.x, 0.0)); pts = [a + d * (i / n) + pr * (zig if i % 2 else -zig) for i in range(n + 1)]
    for i in range(n):
        e = (pts[i + 1] - pts[i]).normalized() * 0.28
        for k in range(rails):
            z = 0.1 + k * 0.25 + (0.125 if i % 2 else 0.0); mrod(rr.choice(mats), tuple(pts[i] - e + Vector((0, 0, z + rr.uniform(-0.02, 0.02)))), tuple(pts[i + 1] + e + Vector((0, 0, z + rr.uniform(-0.02, 0.02)))), 0.055, 0.045, 6)
def barrel(x, y, z, r, h, wood, hoop, lid):
    P = [(r * 0.8, 0.0), (r * 0.93, h * 0.2), (r, h * 0.5), (r * 0.93, h * 0.8), (r * 0.8, h)]; mlathe(wood, x, y, z, P, 22); mcyl(lid, x, y, z + h - 0.04, z + h - 0.025, r * 0.78, None, 22)
    for (q, rq) in ((0.08, 0.86), (0.3, 0.965), (0.7, 0.965), (0.92, 0.86)): mlathe(hoop, x, y, z, [(r * rq - 0.02, h * q - 0.024), (r * rq + 0.016, h * q - 0.024), (r * rq + 0.016, h * q + 0.024), (r * rq - 0.02, h * q + 0.024)], 22)      # (each hoop stands 1.6 cm clear of the staves: nearer, the 4 mm steps along x cut its edge ragged)
def cabin(x, y, z0, w, d, h, wall, roof, stone, dark, door=True):
    """a small far house, its ridge along x: a box, a pitched roof, a chimney at one end, a dark door and a window toward the lens"""
    zt = z0 + h + d * 0.4; mbox(wall, x - w / 2, x + w / 2, y - d / 2, y + d / 2, z0 - 0.5, z0 + h)
    for s in (-1, 1):
        mquad(roof, [(x - w / 2 - 0.4, y + s * (d / 2 + 0.4), z0 + h - 0.2), (x + w / 2 + 0.4, y + s * (d / 2 + 0.4), z0 + h - 0.2), (x + w / 2 + 0.4, y, zt), (x - w / 2 - 0.4, y, zt)])
        mquad(wall, [(x + s * w / 2, y - d / 2, z0 + h), (x + s * w / 2, y + d / 2, z0 + h), (x + s * w / 2, y, zt - 0.1)])
    mbox(stone, x + w / 2 - 0.2, x + w / 2 + 0.9, y - 0.6, y + 0.6, z0 - 0.5, zt + 0.8)
    if door: mbox(dark, x - w * 0.12 - 0.5, x - w * 0.12 + 0.5, y - d / 2 - 0.06, y - d / 2, z0, z0 + 2.0); mbox(dark, x + w * 0.22 - 0.45, x + w * 0.22 + 0.45, y - d / 2 - 0.06, y - d / 2, z0 + 1.0, z0 + 1.9)
def mframe(mat, x0, x1, z0, z1, y0, y1, t, nx=1, nz=1, kind="prop"):
    """a flat frame of bars in an x-z plane, between y0 and y1: its edge t wide, nx by nz openings (the uprights run through)"""
    xs = [x0 + (x1 - x0 - t) * i / nx for i in range(nx + 1)]
    for xx in xs: mbox(mat, xx, xx + t, y0, y1, z0, z1, kind)
    for j in range(nz + 1):
        zz = z0 + (z1 - z0 - t) * j / nz
        for i in range(nx): mbox(mat, xs[i] + t, xs[i + 1], y0, y1, zz, zz + t, kind)
def books(x0, x1, y0, y1, z, hmax, rr, cols, gilt):
    """a shelf's row of books: upright spines of their own widths, heights and colours, some with a gilt band, now and then a leaning one"""
    x = x0 + 0.01
    while x < x1 - 0.05:
        bw = rr.uniform(0.032, 0.07); bh = hmax * rr.uniform(0.7, 0.98); c = rr.choice(cols); yy = y0 + rr.uniform(0.0, 0.03)
        if rr.random() < 0.1 and x + 0.16 < x1: mobox(fm(c, 0.7), (x + 0.07, (yy + y1) / 2, z + bh * 0.48), (bw, y1 - yy, bh), 0.0, 0.0, 14.0); x += 0.15; continue
        mbox(fm(c, 0.7), x, x + bw - 0.008, yy, y1, z, z + bh)
        if rr.random() < 0.45: mbox(gilt, x + 0.004, x + bw - 0.012, yy - 0.003, yy, z + bh * 0.72, z + bh * 0.78)
        x += bw
def drape(x0, x1, y, z0, z1, mat, rr, tie=None):
    """a hanging curtain: a row of upright folds, gathered by a tie-back at tie's height"""
    n = max(3, int((x1 - x0) / 0.07)); st = (x1 - x0) / n
    for k in range(n):
        xc = x0 + (k + 0.5) * st; rad = st * rr.uniform(0.55, 0.7)
        mrod(mat, (xc, y + rr.uniform(-0.012, 0.012), z0), (xc, y, z1), rad, rad * 0.9, 10, "prop", False)
def picture(x0, x1, z0, z1, yw, base, parts, frame_mat, slip_mat, fw=0.06):
    """a framed landscape on a wall whose face is at y = yw: parts: (u0, u1, v0, v1, colour) boxes or ("d", u, v, radius, colour) discs in the canvas's own 0..1, each 2 mm over the last"""
    mbox(fm(base, 0.8), x0, x1, yw - 0.015, yw, z0, z1); w = x1 - x0; h = z1 - z0
    for i, p in enumerate(parts):
        yf = yw - 0.017 - 0.002 * i
        if p[0] == "d": mrod(fm(p[4], 0.8), (x0 + w * p[1], yw - 0.015, z0 + h * p[2]), (x0 + w * p[1], yf, z0 + h * p[2]), p[3], None, 20)
        else: mbox(fm(p[4], 0.8), x0 + w * p[0], x0 + w * p[1], yf, yw - 0.015, z0 + h * p[2], z0 + h * p[3])
    for (a0, a1, b0, b1) in ((x0 - fw, x1 + fw, z1, z1 + fw), (x0 - fw, x1 + fw, z0 - fw, z0), (x0 - fw, x0, z0, z1), (x1, x1 + fw, z0, z1)): mbox(frame_mat, a0, a1, yw - 0.06, yw, b0, b1)
    for (a0, a1, b0, b1) in ((x0, x1, z1 - 0.014, z1), (x0, x1, z0, z0 + 0.014), (x0, x0 + 0.014, z0 + 0.014, z1 - 0.014), (x1 - 0.014, x1, z0 + 0.014, z1 - 0.014)): mbox(slip_mat, a0, a1, yw - 0.045, yw - 0.015, b0, b1)
def candle(x, y, z, brass, wax, h=0.16, lit=True):
    """a candle in a brass chamberstick: a dish, a socket, the wax, its flame"""
    mlathe(brass, x, y, z, [(0.0, 0.0), (0.06, 0.0), (0.068, 0.012), (0.06, 0.016), (0.02, 0.014), (0.017, 0.045), (0.02, 0.05)], 20); mcyl(wax, x, y, z + 0.03, z + 0.05 + h, 0.011, None, 12); mcyl(fm("#201810", 0.8), x, y, z + 0.05 + h, z + 0.062 + h, 0.0015, None, 5)
    if lit: mlathe(fm("#ffd070", 0.4, 0.0, "#ffb040", 30.0), x, y, z + 0.058 + h, [(0.0, 0.0), (0.007, 0.008), (0.006, 0.02), (0.0, 0.04)], 10)

BRASS = fm("#b8923c", 0.3, 0.7); GILT = fm("#b08c3a", 0.35, 0.6); IRON = fm("#2a2c30", 0.55, 0.5); WAX = fm("#e8dfc4", 0.6); BLACK = fm("#000000", 1.0, 0.0, None, 0.0, 0.0); EBONY = fm("#1c1712", 0.35)
GREENS = ("#3f6a34", "#52823e", "#6f9f4c")

# ==== 1. the meadow by the river, (W0, 0): flat grass at z = 0; the two men face each other at (-0.45, 1.6) and (0.45, 1.6), the stake between and behind them at (0, 2.6) ====
FL = W0
if want("field", "fieldW", "fieldC"):
    OX[0] = FL; rf = random.Random(18351)
    GRASS = unoise("#6d9838", "#8db64c", 0.3, 0.3, rough=0.95, bump=0.015, bsc=40.0); GRASS2 = unoise("#5f8a3c", "#7aa348", 0.12, 0.12, rough=0.95); EARTH = mottle("#8a6e4a", "#a5875e", 0.8, rough=0.95, bump=0.02, bsc=20.0); RUTM = fm("#6f5638", 0.95)
    BL = [fm(c, 0.9) for c in ("#5c8a30", "#78a63e", "#93bb50", "#a4c25c")]; RAILS = [grain(a, b, "v", 30.0, rough=0.9) for a, b in (("#7a6a56", "#93826a"), ("#6c5e4c", "#857460"), ("#84745e", "#9c8a70"))]
    mbox(GRASS, FL - 260, FL + 260, -60.0, 38.6, -1.0, 0.0, "floor")
    mquad(EARTH, [(FL - 260, 38.6, 0.0), (FL + 260, 38.6, 0.0), (FL + 260, 40.6, -0.8), (FL - 260, 40.6, -0.8)], "floor")      # (the near bank)
    water(FL - 260, FL + 260, 39.6, 80.8, -0.55, "#2f6fa6", "#4f92c8", 0.3, 0.02, 0.22, 1.5, 0.12)
    mquad(EARTH, [(FL - 320, 81.4, 0.1), (FL + 320, 81.4, 0.1), (FL + 320, 80.2, -0.8), (FL - 320, 80.2, -0.8)], "floor"); mbox(GRASS2, FL - 320, FL + 320, 81.4, 460.0, -1.0, 0.1, "floor")      # (the far bank)
    # (a wagon road across the meadow behind the signpost's place, two ruts in it; a foot path from it to a plank landing on the river)
    mobox(EARTH, (FL, 14.3, 0.008), (520.0, 2.3, 0.016), 1.6, 0.0, 0.0, "floor")
    for s in (-1, 1): mobox(RUTM, (FL, 14.3 + s * 0.6, 0.014), (520.0, 0.24, 0.012), 1.6, 0.0, 0.0, "floor")
    mbox(EARTH, FL - 0.55, FL + 0.55, 15.4, 38.7, 0.0, 0.01, "floor", 7.0)
    PLK = grain("#8a7458", "#a38c6c", "u", 30.0, rough=0.85); PLKD = fm("#5a4a38", 0.9)
    for k in range(18): mbox(PLK, FL - 1.2, FL + 1.2, 38.2 + k * 0.3 + 0.012, 38.2 + k * 0.3 + 0.288, 0.1, 0.16, "prop", rf.uniform(0, 9))
    for (px, py) in ((-1.05, 39.4), (1.05, 39.4), (-1.05, 41.4), (1.05, 41.4), (-1.05, 43.4), (1.05, 43.4)): mcyl(PLKD, FL + px, py, -1.2, 0.5, 0.09, None, 8)
    # (the boundary stake: a squared post, a scrap of red cloth tied round it under its top, its two ends hanging)
    mbox(grain("#8a6a44", "#ab8a5e", "v", 30.0, rough=0.8), FL - 0.036, FL + 0.036, 2.564, 2.636, -0.2, 1.2); RED = fm("#c0281e", 0.85)
    mbox(RED, FL - 0.052, FL + 0.052, 2.548, 2.652, 0.98, 1.05); mobox(RED, (FL + 0.085, 2.555, 0.9), (0.055, 0.014, 0.24), 0.0, 0.0, -20.0); mobox(RED, (FL + 0.062, 2.545, 0.93), (0.045, 0.014, 0.15), 0.0, 0.0, -8.0)
    # (grass: thick tufts near the lenses, thinner toward the river; meadow flowers)
    for k in range(2600):
        gx = rf.uniform(-7.0, 7.0); gy = rf.uniform(-2.2, 11.5); tuft(FL + gx, gy, 0.0, rf.uniform(0.1, 0.26), rf, BL, 5)
    for k in range(2200):
        gx = rf.uniform(-34.0, 34.0); gy = rf.uniform(9.0, 38.0)
        if abs(gy - 14.3 - gx * 0.028) > 1.4 and abs(gx) > 0.8: tuft(FL + gx, gy, 0.0, rf.uniform(0.25, 0.55), rf, BL, 5, 0.2)
    FLW = [fm("#f2d23c", 0.8), fm("#f4f1e6", 0.8), fm("#e9b830", 0.8)]
    for k in range(320):
        gx = rf.uniform(-7.5, 7.5); gy = rf.uniform(-1.5, 13.0); hh = rf.uniform(0.12, 0.3); mrod(BL[0], (FL + gx, gy, 0.0), (FL + gx, gy, hh), 0.005, None, 4, "prop", False); mball(rf.choice(FLW), FL + gx, gy, hh, 0.03, 0.03, 0.018, 7, 4)
    for k in range(700):      # (reeds along the near bank)
        gx = rf.uniform(-70.0, 70.0)
        if abs(gx) > 1.6: tuft(FL + gx, rf.uniform(38.4, 39.9), -0.3, rf.uniform(0.9, 1.5), rf, [fm("#55782e", 0.9), fm("#6a8a38", 0.9), fm("#7d9a48", 0.9)], 5, 0.18)
    STUMP = fm("#6a5642", 0.9); STUMPT = fm("#c9ae80", 0.85)
    for (sx, sy, sr) in ((-4.6, 10.4, 0.26), (5.1, 13.0, 0.3), (-2.5, 20.5, 0.28), (3.1, 24.5, 0.24), (-9.5, 16.0, 0.3), (10.5, 19.0, 0.27)): mcyl(STUMP, FL + sx, sy, -0.1, 0.42, sr * 1.15, sr, 10); mcyl(STUMPT, FL + sx, sy, 0.42, 0.435, sr * 0.94, None, 10)
    worm_fence((FL - 82.0, 32.0), (FL - 5.0, 27.0), rf, RAILS); worm_fence((FL + 5.0, 27.0), (FL + 82.0, 32.5), rf, RAILS)
    # (the far bank: a few plank and log houses at the water, woods behind them in three rows)
    WALLS = [fm(c, 0.9) for c in ("#a08a6c", "#d9d0b8", "#8a7458", "#b39a74", "#9a8468")]; ROOFS = [fm(c, 0.9) for c in ("#5a4a3c", "#6a5646", "#4e4640")]; STONE = fm("#8a857a", 0.9); DK = fm("#2a221a", 0.9)
    for k, (hx, hy, w, d, h) in enumerate(((-33.0, 87.0, 7.0, 5.5, 2.8), (-19.5, 89.5, 8.5, 6.0, 4.6), (14.0, 87.5, 7.5, 5.5, 2.9), (25.5, 90.0, 6.5, 5.0, 2.7), (38.0, 87.0, 9.0, 6.0, 3.2), (-48.0, 88.5, 7.0, 5.5, 2.8), (52.0, 89.5, 7.5, 5.5, 4.2))): cabin(FL + hx, hy, 0.1, w, d, h, WALLS[k % 5], ROOFS[k % 3], STONE, DK)
    FAR = ("#4c7746", "#5f8d50", "#77a45e")
    for row, (ry, hb) in enumerate(((95.0, 7.4), (107.0, 8.6), (122.0, 10.0))):
        x = -190.0 + row * 2.0
        while x < 190.0:
            ht = hb + rf.uniform(0.0, 1.3); th = ht * 0.34; leafy(FL + x + rf.uniform(-1.2, 1.2), ry + rf.uniform(-2.5, 2.5), 0.1, th, (ht - th) / 1.56, rf, FAR, 0); x += rf.uniform(4.6, 6.4)
    for (cx, cy, cz, w) in ((-175.0, 1500.0, 220.0, 250.0), (130.0, 1650.0, 262.0, 300.0), (345.0, 1500.0, 205.0, 230.0), (-430.0, 1500.0, 430.0, 300.0), (70.0, 1500.0, 520.0, 340.0), (570.0, 1600.0, 470.0, 300.0), (-640.0, 1700.0, 250.0, 280.0)): cloud((FL + cx, cy, cz), w, rf)
    flush("tw fl")
W_PLACES["field"] = [FL, 1.6, 0.0]

# ==== 2. the map table, (W0 + 300, 0): the table's top at z = 0.8, the paper sheet on it (x -0.62..0.62, y -0.95..0.95); a candle and a hanging lamp's pool ====
MP = W0 + 300
if want("map"):
    OX[0] = MP; rm = random.Random(18352)
    OAKU = grain("#6a4a2a", "#8e6a40", "u"); OAKV = grain("#6a4a2a", "#8e6a40", "v")
    mbox(utex("dark_wooden_planks", 1.0, "#e0ccae"), MP - 4, MP + 4, -4, 4, -0.05, 0.0, "floor")
    for (x0, x1, y0, y1) in ((-4.1, -4, -4, 4), (4, 4.1, -4, 4), (-4, 4, -4.1, -4)): mbox(fm("#5a5444", 0.9), MP + x0, MP + x1, y0, y1, 0.0, 4.8, "wall")
    mbox(mottle("#6f6a4c", "#7f795a", 0.5, rough=0.9), MP - 4, MP + 4, 3.0, 3.1, 0.0, 4.8, "wall"); mbox(OAKU, MP - 4, MP + 4, 2.965, 3.0, 0.0, 0.17, "wall")
    mbox(mottle("#27402e", "#34523a", 0.35, rough=0.95), MP - 2.4, MP + 2.4, -2.8, 2.96, 0.0, 0.012, "floor")      # (a green rug under the table, lit by the lamp's spill: no part of the picture is black)
    for (x0, x1, y0, y1) in ((-2.2, 2.2, 2.6, 2.74), (-2.2, 2.2, -2.6, -2.46), (-2.2, -2.06, -2.46, 2.6), (2.06, 2.2, -2.46, 2.6)): mbox(fm("#a8854c", 0.95), MP + x0, MP + x1, y0, y1, 0.012, 0.016, "floor")
    for (x0, x1, y0, y1) in ((-1.95, 1.95, 2.42, 2.46), (-1.95, 1.95, -2.34, -2.3), (-1.95, -1.91, -2.3, 2.42), (1.91, 1.95, -2.3, 2.42)): mbox(fm("#6a2a22", 0.95), MP + x0, MP + x1, y0, y1, 0.012, 0.016, "floor")
    mbox(fm("#3a3632", 0.9), MP - 4.1, MP + 4.1, -4.1, 4.1, 4.8, 5.0, "wall")
    mbox(utex("dark_wooden_planks", 1.3, "#c89a6c"), MP - 0.86, MP + 0.86, -1.16, 1.16, 0.74, 0.8); mbox(OAKV, MP - 0.8, MP + 0.8, -1.1, 1.1, 0.62, 0.74)
    for (lx, ly) in ((-0.74, -1.04), (0.74, -1.04), (-0.74, 1.04), (0.74, 1.04)): mbox(OAKV, MP + lx - 0.05, MP + lx + 0.05, ly - 0.05, ly + 0.05, 0.0, 0.62)
    mbox(mottle("#e2d6b6", "#efe5c8", 0.5, rough=0.9), MP - 0.62, MP + 0.62, -0.95, 0.95, 0.8, 0.803)
    # (things of 1835 on the table's edges, off the sheet: a candle in its brass stick, an inkwell with a quill, a ruler, a stick of red wax, a pounce pot, two ledgers, a folded letter, a penknife)
    candle(MP + 0.75, 0.86, 0.8, BRASS, WAX)
    mlathe(fm("#141a2e", 0.1), MP - 0.75, 0.9, 0.8, [(0.0, 0.0), (0.04, 0.0), (0.042, 0.03), (0.03, 0.045), (0.016, 0.05), (0.016, 0.062)], 16)      # (the inkwell)
    QA = Vector((MP - 0.75, 0.9, 0.85)); QB = Vector((MP - 0.83, 0.62, 1.06)); qd = (QB - QA).normalized(); qs = qd.cross(Vector((0, 0, 1))).normalized(); QW = fm("#ece6d6", 0.7)
    mrod(fm("#d8ceb4", 0.5), tuple(QA), tuple(QB), 0.0035, 0.0015, 6)      # (the quill: its shaft, a vane each side)
    for s in (-1, 1): mquad(QW, [tuple(QA + qd * 0.1), tuple(QA + qd * 0.16 + qs * s * 0.022 + Vector((0, 0, 0.004))), tuple(QA + qd * 0.3 + qs * s * 0.026 + Vector((0, 0, 0.004))), tuple(QB)])
    mobox(fm("#c9a86a", 0.5), (MP + 0.74, 0.18, 0.804), (0.036, 0.46, 0.006), 4.0)
    mobox(fm("#a8281e", 0.4), (MP + 0.745, -0.52, 0.807), (0.016, 0.11, 0.014), -18.0)
    mlathe(fm("#8a8e92", 0.35, 0.8), MP + 0.42, 1.06, 0.8, [(0.0, 0.0), (0.028, 0.0), (0.022, 0.03), (0.03, 0.055), (0.03, 0.06)], 14)
    mbox(fm("#6a3026", 0.7), MP - 0.84, MP - 0.66, -0.86, -0.6, 0.8, 0.838); mbox(fm("#d8ceb4", 0.9), MP - 0.834, MP - 0.666, -0.866, -0.86, 0.806, 0.832); mobox(fm("#2e4a3a", 0.7), (MP - 0.75, -0.72, 0.856), (0.15, 0.22, 0.03), 9.0)
    mobox(fm("#e6dcc0", 0.9), (MP - 0.76, 0.28, 0.804), (0.13, 0.2, 0.004), -12.0); mrod(fm("#a8281e", 0.4), (MP - 0.76, 0.28, 0.806), (MP - 0.76, 0.28, 0.81), 0.012, None, 10)
    mobox(fm("#3a2a1c", 0.4), (MP + 0.745, -0.86, 0.806), (0.016, 0.09, 0.012), 30.0); mobox(fm("#b8bcc0", 0.25, 0.9), (MP + 0.772, -0.79, 0.805), (0.012, 0.07, 0.003), 30.0)
    mcyl(fm("#2c4a3a", 0.5, 0.2), MP, 0.1, 3.0, 3.16, 0.3, 0.1, 24); mcyl(IRON, MP, 0.1, 3.16, 4.8, 0.01, None, 8)
    flush("tw mp")
    lamp("tw mp lamp", "SPOT", (MP, 0.1, 2.95), 98, "#ffdcae", 0.1, (MP, 0.0, 0.8), 74, 0.9); lamp("tw mp spill", "POINT", (MP, 0.1, 2.9), 16, "#ffd9a8", 0.12); lamp("tw mp candle", "POINT", (MP + 0.75, 0.86, 1.07), 1.6, "#ffb860", 0.02)
    lamp("tw mp fill", "AREA", (MP - 1.5, -2.5, 3.6), 48, "#b4bccb", 2.5, (MP, 0.6, 0.0)); lamp("tw mp fill 2", "AREA", (MP + 2.6, -1.2, 3.2), 60, "#c9c2b8", 2.0, (MP + 1.2, 0.3, 0.0))
W_PLACES["map"] = [MP, 0.0, 0.8]

# ==== 3. an office of the 1830s, (W0 + 500, 0): the bare table's top at z = 0.78 (x -1.2..1.2, y 0.5..1.2), the back wall at y = 2.6; the two officials stand at (-0.5, 1.7) and (0.5, 1.7) ====
OF = W0 + 500
def room(X, rr, x0, x1, y0, yb, zc, wall, floor_m, ceil_m, win, sky, tag):
    """a closed room: its back wall at y = yb with one window opening win = (wx0, wx1, wz0, wz1), a lit sky behind it in a closed box"""
    mbox(floor_m, X + x0, X + x1, y0, yb + 0.2, -0.06, 0.0, "floor"); mbox(ceil_m, X + x0 - 0.2, X + x1 + 0.2, y0 - 0.2, yb + 0.2, zc, zc + 0.2, "wall")
    wx0, wx1, wz0, wz1 = win
    for (a0, a1, b0, b1) in ((x0, wx0, 0.0, zc), (wx1, x1, 0.0, zc), (wx0, wx1, 0.0, wz0), (wx0, wx1, wz1, zc)): mbox(wall, X + a0, X + a1, yb, yb + 0.2, b0, b1, "wall")
    mbox(wall, X + x0 - 0.2, X + x0, y0, yb + 0.2, 0.0, zc, "wall"); mbox(wall, X + x1, X + x1 + 0.2, y0, yb + 0.2, 0.0, zc, "wall"); mbox(wall, X + x0 - 0.2, X + x1 + 0.2, y0 - 0.2, y0, 0.0, zc, "wall")
    DKB = fm("#14161a", 0.9)      # (the day outside: a pale bright sheet in a closed box behind the opening, lit only by the room's own window lamp)
    mbox(sky, X + wx0 - 0.5, X + wx1 + 0.5, yb + 0.95, yb + 1.0, wz0 - 0.5, wz1 + 0.5, "wall")
    for (a0, a1, b0, b1) in ((wx0 - 0.5, wx0 - 0.45, wz0 - 0.5, wz1 + 0.5), (wx1 + 0.45, wx1 + 0.5, wz0 - 0.5, wz1 + 0.5), (wx0 - 0.5, wx1 + 0.5, wz0 - 0.5, wz0 - 0.45), (wx0 - 0.5, wx1 + 0.5, wz1 + 0.45, wz1 + 0.5)): mbox(DKB, X + a0, X + a1, yb + 0.2, yb + 1.0, b0, b1, "wall")
def window(X, win, yb, trim, nx, nz, sill=True):
    """a sash window in the back wall's opening: its casing round the opening, glazing bars (nx by nz panes), a sill"""
    wx0, wx1, wz0, wz1 = win
    mframe(trim, X + wx0 - 0.09, X + wx1 + 0.09, wz0 - 0.09, wz1 + 0.09, yb - 0.035, yb, 0.09); mframe(trim, X + wx0, X + wx1, wz0, wz1, yb + 0.05, yb + 0.09, 0.03, nx, nz)
    if sill: mbox(trim, X + wx0 - 0.14, X + wx1 + 0.14, yb - 0.12, yb, wz0 - 0.14, wz0 - 0.09)
if want("office", "officeC"):
    OX[0] = OF; ro = random.Random(18353)
    WAL = mottle("#8d9a84", "#9ba892", 0.6, rough=0.9); WAIN = grain("#4a3222", "#63442c", "v", 22.0, rough=0.5); WAINU = grain("#4a3222", "#63442c", "u", 22.0, rough=0.5); WAIND = fm("#38261a", 0.5); TRIM = fm("#cfc8b4", 0.6)
    WIN = (0.97, 1.87, 0.95, 2.5); SKY = fm("#000000", 1.0, 0.0, "#dfeaf6", 0.6, 0.0)
    room(OF, ro, -2.7, 2.7, -3.2, 2.6, 3.0, WAL, utex("old_wooden_floor_02", 0.5, "#8a7458"), fm("#c2bba8", 0.9), WIN, SKY, "of")
    # (the wainscot: sunk panels between stiles and rails, a chair rail; a skirting; a cornice under the ceiling)
    mbox(WAIND, OF - 2.7, OF + 2.7, 2.575, 2.6, 0.0, 1.02, "wall")
    for k in range(11):
        xx = OF - 2.7 + k * 0.54
        mbox(WAIN, xx - 0.05, xx + 0.05, 2.55, 2.575, 0.24, 0.84, "wall")      # (each stile stands between the two rails: no two faces share a plane)
    mbox(WAINU, OF - 2.7, OF + 2.7, 2.55, 2.575, 0.84, 0.94, "wall"); mbox(WAINU, OF - 2.7, OF + 2.7, 2.55, 2.575, 0.12, 0.24, "wall"); mbox(WAINU, OF - 2.7, OF + 2.7, 2.52, 2.575, 0.94, 1.02, "wall"); mbox(WAINU, OF - 2.7, OF + 2.7, 2.535, 2.575, 0.0, 0.12, "wall")
    mbox(TRIM, OF - 2.7, OF + 2.7, 2.5, 2.6, 2.88, 3.0, "wall"); mbox(TRIM, OF - 2.7, OF + 2.7, 2.55, 2.6, 2.82, 2.86, "wall")
    window(OF, WIN, 2.6, TRIM, 3, 4)
    CUR = fm("#3e4a34", 0.95)      # (the window's drapes: dark green wool, the left one hanging by the frame, a rod over them)
    drape(OF + 0.66, OF + 0.95, 2.5, 0.2, 2.62, CUR, ro); drape(OF + 1.9, OF + 2.2, 2.5, 0.2, 2.62, CUR, ro); mrod(BRASS, (OF + 0.58, 2.5, 2.66), (OF + 2.28, 2.5, 2.66), 0.014, None, 10)
    for sx in (0.58, 2.28): mball(BRASS, OF + sx, 2.5, 2.66, 0.03, 0.03, 0.03, 10, 6)
    # (the bookcase at the left: a walnut carcass, five shelves of books, a cornice)
    BX0, BX1, BY = OF - 1.74, OF - 0.64, 2.24
    mbox(WAIND, BX0, BX1, 2.55, 2.575, 0.0, 2.4); mbox(WAIN, BX0, BX0 + 0.04, BY, 2.55, 0.0, 2.4); mbox(WAIN, BX1 - 0.04, BX1, BY, 2.55, 0.0, 2.4); mbox(WAINU, BX0 - 0.04, BX1 + 0.04, BY - 0.04, 2.6, 2.4, 2.5); mbox(WAINU, BX0, BX1, BY - 0.01, 2.55, 0.0, 0.1)
    BCOL = ["#5a2e26", "#2e4a3a", "#3a3a5a", "#7a5a2e", "#4a2a3a", "#6a5a44", "#2f3f4a", "#7a3a2a", "#8a7a5a"]
    for k in range(5):
        z = 0.1 + k * 0.46; mbox(WAINU, BX0 + 0.04, BX1 - 0.04, BY, 2.55, z + 0.4, z + 0.43); books(BX0 + 0.045, BX1 - 0.045, BY + 0.04, 2.5, z if k == 0 else z - 0.03, 0.36, ro, BCOL, GILT)
    # (a wall map on rollers between the bookcase and the window, blank: the film may draw on it)
    MX0, MX1, MZ0, MZ1 = OF - 0.36, OF + 0.46, 1.9, 2.42
    mbox(mottle("#d8ccaa", "#e6dcbe", 0.4, rough=0.9), MX0, MX1, 2.585, 2.6, MZ0, MZ1); mrod(EBONY, (MX0 - 0.05, 2.575, MZ1 + 0.012), (MX1 + 0.05, 2.575, MZ1 + 0.012), 0.016, None, 10); mrod(EBONY, (MX0 - 0.05, 2.575, MZ0 - 0.012), (MX1 + 0.05, 2.575, MZ0 - 0.012), 0.02, None, 10)
    mrod(fm("#8a7a5a", 0.9), (MX0 + 0.1, 2.59, MZ1 + 0.02), (OF + 0.05, 2.595, MZ1 + 0.2), 0.003, None, 4); mrod(fm("#8a7a5a", 0.9), (MX1 - 0.1, 2.59, MZ1 + 0.02), (OF + 0.05, 2.595, MZ1 + 0.2), 0.003, None, 4); mcyl(IRON, OF + 0.05, 2.59, MZ1 + 0.19, MZ1 + 0.215, 0.008, None, 6)
    # (a brass sconce with a lit candle between the bookcase and the map)
    SXc = OF - 0.5; mbox(BRASS, SXc - 0.035, SXc + 0.035, 2.59, 2.6, 1.86, 2.06); mrod(BRASS, (SXc, 2.59, 1.92), (SXc, 2.47, 1.9), 0.006, None, 8); candle(SXc, 2.46, 1.9, BRASS, WAX, 0.12)
    # (the table, bare: the film redraws it in these colours)
    mbox(fm("#6a4a32", 0.5), OF - 1.2, OF + 1.2, 0.5, 1.2, 0.72, 0.78); mbox(fm("#4a3222", 0.6), OF - 1.2, OF + 1.2, 0.5, 1.2, 0.0, 0.72)
    flush("tw of")
    lamp("tw of window", "AREA", (OF + 1.42, 3.3, 1.8), 150, "#eef3fb", 0.8, (OF - 0.6, 0.6, 1.0)).visible_camera = False; lamp("tw of sconce", "POINT", (SXc, 2.44, 2.1), 5.0, "#ffbe6a", 0.02)
    lamp("tw of fill", "AREA", (OF - 1.0, -3.0, 2.3), 22, "#f0e2c8", 3.0, (OF, 1.8, 1.4)); lamp("tw of wall", "AREA", (OF + 0.2, 0.2, 2.9), 14, "#e8eef6", 1.6, (OF, 2.6, 1.9))
W_PLACES["office"] = [OF, 1.7, 0.0]; W_PLACES["table"] = [OF, 0.85, 0.78]

# ==== 4. a woodland clearing, (W0 + 700, 0): grass; the surveyors at (-0.45, 1.6) and (0.4, 1.8), their striped rod at (1.15, 2.1); the treeline 24-28 m behind ====
CL = W0 + 700
if want("clearing", "clearingW", "clearingC"):
    OX[0] = CL; rc = random.Random(18354)
    GRC = unoise("#5d8a36", "#7ca846", 0.3, 0.3, rough=0.95, bump=0.015, bsc=40.0); LIT = mottle("#4a5230", "#5e6238", 1.2, rough=0.95); BLC = [fm(c, 0.9) for c in ("#4f7f2e", "#6a9a3a", "#86b24a")]; FRN = [fm(c, 0.85) for c in ("#3f7a34", "#56933e", "#6aa648")]
    BARKS = ["#6e5a48", "#7c6854", "#655344", "#74624e"]; WD = ("#2f5a2c", "#44763a", "#5f964a")
    mbox(GRC, CL - 130, CL + 130, -50.0, 22.5, -1.0, 0.0, "floor"); mbox(LIT, CL - 130, CL + 130, 22.5, 60.0, -1.0, 0.012, "floor")
    mbox(fm("#141e12", 1.0, 0.0, None, 0.0, 0.0), CL - 130, CL + 130, 43.0, 44.0, 0.0, 30.0, "wall")      # (the dark of the wood behind the trunks)
    for row in range(4):      # (the wood: straight trunks in four ranks, dark between them, their crowns one canopy above; now and then a pale birch)
        x = -62.0 + row * 1.1
        while x < 62.0:
            tx = x + rc.uniform(-0.7, 0.7); ty = 24.6 + row * 4.6 + rc.uniform(-1.1, 1.1); tr = rc.uniform(0.17, 0.33); th = rc.uniform(7.0, 9.6) + row * 0.7; birch = rc.random() < 0.14
            if birch: tr *= 0.62
            mrod(fm("#cdc8b6" if birch else rc.choice(BARKS), 0.9), (CL + tx, ty, -0.2), (CL + tx, ty, th + 2.0), tr, tr * 0.7, 8)
            if birch:      # (a birch's dark rings)
                for q in range(7): zq = rc.uniform(0.3, th); mcyl(fm("#3a362e", 0.9), CL + tx, ty, zq, zq + rc.uniform(0.04, 0.1), tr * 1.02, None, 8)
            for k in range(5):
                a = rc.uniform(0, 6.283); rr_ = rc.uniform(2.0, 3.3); dz = rc.uniform(-0.6, 4.2 + row * 1.2); cx = tx + math.cos(a) * 1.7; cy = ty + math.sin(a) * 1.5 - 0.4; lit = Vector((math.cos(a), math.sin(a) - 0.3, 0.2 + dz * 0.2)).normalized().dot(SUNV)
                mball(fm(WD[2] if lit > 0.45 else WD[0] if lit < 0.05 else WD[1], 0.9), CL + cx, cy, th + 1.6 + dz, rr_, rr_, rr_ * 0.8, 9, 6)
            x += rc.uniform(1.9, 2.9)
    for k in range(44):      # (low brush and ferns at the wood's foot, with gaps left dark between)
        bx = rc.uniform(-40.0, 40.0); mball(fm(rc.choice(("#2c4f28", "#3a6230", "#335a2c")), 0.9), CL + bx, rc.uniform(23.6, 26.5), 0.15, rc.uniform(0.5, 1.0), 0.6, rc.uniform(0.45, 0.8), 9, 5)
    for k in range(120): fern(CL + rc.uniform(-30.0, 30.0), rc.uniform(19.0, 24.0), 0.0, rc.uniform(0.45, 0.8), rc, FRN)
    for k in range(60):      # (saplings deeper in the wood: mid greens in the dark between the trunks)
        sx = rc.uniform(-45.0, 45.0); sy = rc.uniform(28.0, 40.0); sh = rc.uniform(1.2, 3.2); mrod(fm("#4a3e30", 0.9), (CL + sx, sy, 0.0), (CL + sx, sy, sh), 0.03, 0.015, 5); mball(fm(rc.choice(("#2e5228", "#37602e", "#28482a")), 0.9), CL + sx, sy, sh, rc.uniform(0.5, 0.9), 0.7, rc.uniform(0.5, 0.9), 8, 5)
    # (two near trees: the one the slate is nailed to, at (-2.3, 3.0), 0.5 m thick; a thick trunk further back at the left)
    for (tx, ty, tr, col) in ((-2.3, 3.0, 0.25, "#54432f"), (-2.05, 9.0, 0.4, "#4a3b2e")):
        mrod(fm(col, 0.95), (CL + tx, ty, -0.2), (CL + tx, ty, 11.0), tr, tr * 0.8, 14); mlathe(fm(col, 0.95), CL + tx, ty, -0.05, [(tr * 1.55, 0.0), (tr * 1.2, 0.18), (tr * 1.02, 0.5)], 14)
        for k in range(7):
            a = rc.uniform(0, 6.283); rr_ = rc.uniform(2.2, 3.4); mball(fm(WD[rc.randrange(3)], 0.9), CL + tx + math.cos(a) * 2.0, ty + math.sin(a) * 2.0, 11.5 + rc.uniform(-0.8, 3.5), rr_, rr_, rr_ * 0.8, 10, 6)
    SLF = grain("#8a6a44", "#a8875c", "u", 30.0, rough=0.8)      # (the slate: a dark slate in a wooden frame, hung on a nail, its middle at z = 1.7)
    mbox(fm("#2e3438", 0.75), CL - 2.49, CL - 2.11, 2.722, 2.742, 1.56, 1.84); mframe(SLF, CL - 2.52, CL - 2.08, 1.53, 1.87, 2.712, 2.746, 0.035); mcyl(IRON, CL - 2.3, 2.725, 1.875, 1.9, 0.006, None, 6)
    # (the surveyor's rod: red and white bands, an iron shoe, standing in the ground at (1.15, 2.1))
    for k in range(6): mcyl(fm("#c0281e" if k % 2 == 0 else "#ece6d8", 0.6), CL + 1.15, 2.1, k * 0.3, k * 0.3 + 0.3, 0.016, None, 10)
    mcyl(IRON, CL + 1.15, 2.1, -0.15, 0.0, 0.004, 0.016, 8)
    # (grass and ferns: tufts all over the near ground, ferns at the pictures' lower corners, round the near trunks and here and there)
    for k in range(3200):
        gx = rc.uniform(-8.0, 8.0); gy = rc.uniform(-2.2, 12.0); tuft(CL + gx, gy, 0.0, rc.uniform(0.1, 0.25), rc, BLC, 5)
    for k in range(900): tuft(CL + rc.uniform(-30.0, 30.0), rc.uniform(10.0, 23.0), 0.0, rc.uniform(0.25, 0.5), rc, BLC, 5, 0.2)
    for (cid, px, py, r) in (("clearing", 40, 1560, 0.3), ("clearing", 130, 1790, 0.24), ("clearing", 1030, 1560, 0.3), ("clearing", 940, 1800, 0.24), ("clearing", 1050, 1400, 0.3),
                             ("clearingW", 50, 1420, 0.4), ("clearingW", 150, 1640, 0.32), ("clearingW", 1010, 1460, 0.4), ("clearingW", 900, 1680, 0.32), ("clearingW", 1040, 1250, 0.4), ("clearingW", 30, 1250, 0.4)):
        g = gpt(cid, px, py); fern(g.x, g.y, 0.0, r, rc, FRN)
    for (fx, fy, r) in ((-2.75, 2.7, 0.5), (-1.85, 3.25, 0.45), (-2.5, 8.6, 0.6), (-1.5, 9.2, 0.55), (-2.9, 9.6, 0.6), (2.6, 6.5, 0.55), (3.4, 4.2, 0.5), (4.6, 8.0, 0.6), (-4.4, 6.0, 0.55), (0.9, 7.5, 0.5), (-0.6, 11.0, 0.55), (5.5, 12.5, 0.6), (-5.2, 13.0, 0.6), (2.0, 15.0, 0.6), (-2.6, 16.5, 0.6)): fern(CL + fx, fy, 0.0, r, rc, FRN)
    LOGM = fm("#5a4836", 0.9)      # (a fallen log and two stumps toward the wood)
    mrod(LOGM, (CL + 3.2, 10.2, 0.2), (CL + 6.4, 11.3, 0.22), 0.22, 0.19, 10)
    for (sx, sy, sr) in ((-5.0, 9.5, 0.28), (6.5, 16.0, 0.3)): mcyl(fm("#6a5642", 0.9), CL + sx, sy, -0.1, 0.4, sr * 1.15, sr, 10); mcyl(fm("#c9ae80", 0.85), CL + sx, sy, 0.4, 0.415, sr * 0.94, None, 10)
    cloud((CL + 60.0, 1500.0, 700.0), 320.0, rc); cloud((CL - 320.0, 1500.0, 620.0), 280.0, rc)
    flush("tw cl")
W_PLACES["clearing"] = [CL, 1.6, 0.0]

# ==== 5. a street in Toledo, (W0 + 900, 0): a plank house front along y = 3.0; its door x -0.5..0.5 (sill z = 0.3, lintel z = 2.4, one step y 2.5..3.0), its window x 1.6..2.6, z 1.2..2.2 ====
ST = W0 + 900
if want("street", "doorC", "windowC", "step", "deputyC"):
    OX[0] = ST; rs = random.Random(18355)
    DIRT = unoise("#96785a", "#b0926c", 0.45, 0.45, rough=0.95, bump=0.02, bsc=22.0); BDS = [grain(a, b, "u", 30.0, rough=0.85) for a, b in (("#8a7860", "#9e8c72"), ("#96846c", "#aa987e"), ("#80705a", "#94826a"))]
    BWK = [grain(a, b, "v", 30.0, rough=0.85) for a, b in (("#7c6a52", "#927e64"), ("#8a785e", "#a08c70"), ("#72624c", "#88765e"))]; TRIM = fm("#d8d2c0", 0.6); TRIMD = fm("#b9b29e", 0.7); DKW = fm("#4a3e30", 0.9); POSTM = grain("#6c5a44", "#84705a", "v", 30.0, rough=0.85)
    mbox(DIRT, ST - 70, ST + 70, -50.0, 3.0, -1.0, 0.0, "floor")
    for sy in (-0.35, 1.02): mbox(fm("#7e6448", 0.95), ST - 70, ST + 70, sy, sy + 0.2, 0.0, 0.006, "floor")      # (wheel ruts along the street)
    for k in range(160):
        gx = rs.uniform(-4.0, 5.0); gy = rs.uniform(0.6, 1.9)
        if k % 2: mball(fm(rs.choice(("#8a8478", "#a39c8c", "#6f6a60")), 0.9), ST + gx, gy, 0.0, rs.uniform(0.012, 0.035), rs.uniform(0.012, 0.03), 0.012, 6, 4)
        else: mobox(fm("#d2bc7a", 0.9), (ST + gx, gy, 0.004), (rs.uniform(0.06, 0.16), 0.006, 0.004), rs.uniform(0, 180))
    # (the boardwalk along the front: planks across two bearers, its top at z = 0.12; the door's step on it, two thick planks, its top at z = 0.3)
    for k in range(-34, 38): x0 = ST + k * 0.2; mbox(BWK[rs.randrange(3)], x0 + 0.008, x0 + 0.192, 1.95 + rs.uniform(-0.025, 0.025), 2.998, 0.07, 0.12, "floor", rs.uniform(0, 9))
    for by in (2.02, 2.8): mbox(DKW, ST - 6.9, ST + 7.7, by, by + 0.12, 0.0, 0.066, "floor")
    mbox(fm("#2a231c", 0.95), ST - 6.9, ST + 7.7, 2.14, 2.8, 0.0, 0.05, "floor"); mbox(fm("#2a231c", 0.95), ST - 6.9, ST + 7.7, 2.92, 2.998, 0.0, 0.05, "floor")      # (dark earth under the boards: no sunlit ground shows through the gaps)
    STEPM = grain("#8c7a60", "#a8947a", "u", 30.0, rough=0.8)
    mbox(DKW, ST - 0.7, ST + 0.7, 2.52, 2.998, 0.12, 0.25, "floor"); mbox(STEPM, ST - 0.72, ST + 0.72, 2.5, 2.745, 0.25, 0.3, "floor", 1.3); mbox(STEPM, ST - 0.72, ST + 0.72, 2.755, 2.998, 0.25, 0.3, "floor", 4.1)
    # (the wall behind its boards, open at the door and the window; the room behind them black)
    for (a0, a1, b0, b1) in ((-6.2, -0.52, 0.12, 2.95), (0.52, 1.6, 0.12, 2.95), (2.6, 7.2, 0.12, 2.95), (-0.52, 0.52, 2.4, 2.95), (1.6, 2.6, 0.12, 1.2), (1.6, 2.6, 2.2, 2.95)): mbox(DKW, ST + a0, ST + a1, 3.0, 3.2, b0, b1, "wall")
    for sx in (-1, 1): mbox(TRIMD, ST + sx * 0.51 - 0.01, ST + sx * 0.51 + 0.01, 3.0, 3.2, 0.3, 2.4, "wall")      # (the door's jambs: their inner faces at x = -0.5 and 0.5)
    mbox(STEPM, ST - 0.5, ST + 0.5, 3.0, 3.2, 0.2, 0.3, "floor", 6.0)      # (the threshold: the sill at z = 0.3)
    # (the room behind the door and the window: dark, lit by what day falls in and one dim lamp of its own, but a room: board walls over a dado, a shelf of crocks, a chair, a coat on its peg, a small table with a jug, two frames, a wall clock's case)
    RW = fm("#6a5b48", 0.9); RWD = fm("#4e4234", 0.9); RCL = fm("#40362c", 0.9); RWO = grain("#5a4632", "#72593e", "u", 30.0, rough=0.8); RWV = grain("#5a4632", "#72593e", "v", 30.0, rough=0.8)
    for (a0, a1, b0, b1, c0, c1, m_) in ((-1.6, 3.7, 3.2, 6.2, 0.2, 0.28, RCL), (-1.6, 3.7, 6.2, 6.3, 0.2, 3.0, RW), (-1.7, -1.6, 3.2, 6.3, 0.2, 3.0, RW), (3.7, 3.8, 3.2, 6.3, 0.2, 3.0, RW), (-1.7, 3.8, 3.2, 6.3, 2.95, 3.05, RCL), (-1.6, 3.7, 6.17, 6.2, 0.3, 1.1, RWD), (-1.6, 3.7, 6.15, 6.2, 1.1, 1.16, RWO)): mbox(m_, ST + a0, ST + a1, b0, b1, c0, c1, "wall")
    mbox(RWO, ST - 1.3, ST + 3.2, 6.0, 6.2, 2.3, 2.33); CRK = [fm(c, 0.6) for c in ("#8a5a3a", "#b8ab8e", "#5a6a70", "#9a8a5a", "#6a3a2a")]
    for k, sx in enumerate((-1.1, -0.82, -0.3, 0.1, 0.72, 1.0, 1.42, 1.7, 2.5, 2.74, 3.0)): mlathe(CRK[k % 5], ST + sx, 6.1, 2.33, [(0.05, 0.0), (0.075, 0.06), (0.07, 0.14), (0.045, 0.19), (0.05, 0.22)] if k % 2 else [(0.07, 0.0), (0.09, 0.03), (0.09, 0.1), (0.07, 0.12)], 12)
    for lx in (-0.92, -0.56):      # (the chair: two back posts with slats, two front legs, a rush seat)
        mbox(RWV, ST + lx - 0.02, ST + lx + 0.02, 6.1, 6.14, 0.3, 1.38); mbox(RWV, ST + lx - 0.02, ST + lx + 0.02, 5.74, 5.78, 0.3, 0.76)
    mbox(fm("#a8935e", 0.9), ST - 0.94, ST - 0.54, 5.74, 6.14, 0.74, 0.78)
    for zz in (0.95, 1.12, 1.29): mbox(RWO, ST - 0.9, ST - 0.58, 6.11, 6.13, zz, zz + 0.06)
    mbox(RWO, ST - 0.45, ST - 0.1, 6.13, 6.16, 1.9, 1.96); mrod(RWO, (ST - 0.28, 6.15, 1.93), (ST - 0.28, 6.07, 1.95), 0.012, None, 6)      # (the peg rail and the coat hanging from it)
    mobox(fm("#4a5568", 0.95), (ST - 0.28, 6.07, 1.52), (0.34, 0.1, 0.8), 0.0, 0.0, 0.0); mobox(fm("#414b5c", 0.95), (ST - 0.28, 6.04, 1.84), (0.26, 0.12, 0.14), 0.0, 0.0, 0.0)
    mbox(RWO, ST + 0.52, ST + 1.1, 5.76, 6.14, 1.0, 1.04)      # (the table and its jug)
    for (lx, ly) in ((0.55, 5.79), (1.07, 5.79), (0.55, 6.11), (1.07, 6.11)): mbox(RWV, ST + lx - 0.02, ST + lx + 0.02, ly - 0.02, ly + 0.02, 0.3, 1.0)
    mlathe(fm("#b8ab8e", 0.5), ST + 0.8, 5.95, 1.04, [(0.05, 0.0), (0.085, 0.07), (0.08, 0.15), (0.04, 0.21), (0.05, 0.25)], 14)
    for (a0, a1, b0, b1, c) in ((0.6, 0.98, 1.5, 1.92, "#8a8f7e"), (1.28, 1.6, 1.5, 1.9, "#a39a7c")):      # (two small frames: a plain print in each)
        mbox(fm(c, 0.9), ST + a0, ST + a1, 6.18, 6.2, b0, b1); mframe(EBONY, ST + a0 - 0.03, ST + a1 + 0.03, b0 - 0.03, b1 + 0.03, 6.165, 6.2, 0.03)
    mbox(RWV, ST + 2.62, ST + 2.86, 6.08, 6.2, 1.46, 2.0); mrod(fm("#cfc6a8", 0.7), (ST + 2.74, 6.08, 1.82), (ST + 2.74, 6.07, 1.82), 0.085, None, 20); mbox(RWO, ST + 2.6, ST + 2.88, 6.06, 6.2, 2.0, 2.04)
    FLR = [fm(c, 0.9) for c in ("#2e241b", "#281f17", "#342920")]
    for k in range(-8, 19): x0 = ST + k * 0.2; mbox(FLR[rs.randrange(3)], x0 + 0.006, x0 + 0.194, 3.2, 6.2, 0.28, 0.3, "floor", rs.uniform(0, 9))      # (the floor inside, its top at z = 0.3: dark boards running back from the door)
    # (clapboards: each course in lengths of its own tone, lapped, cut round the door's and the window's casings)
    z = 0.13
    while z < 2.86:
        gaps = [(-0.62, 0.62)] if z < 2.53 else []
        if z + 0.15 > 1.12 and z < 2.31: gaps.append((1.5, 2.7))
        x = -6.2
        while x < 7.2:
            x1 = min(7.2, x + rs.uniform(1.6, 3.8))
            for (g0, g1) in gaps:
                if x < g0 < x1: x1 = g0
            inside = [g1 for (g0, g1) in gaps if g0 <= x < g1]
            if inside: x = inside[0]; continue
            if x1 - x > 0.03: mobox(BDS[rs.randrange(3)], (ST + (x + x1) / 2, 2.985, z + 0.078), (x1 - x - 0.008, 0.02, 0.162), 0.0, -5.0, 0.0, "wall", rs.uniform(0, 9))
            x = x1
        z += 0.146
    for cx in (-6.2, 7.2): mbox(TRIM, ST + cx - 0.07, ST + cx + 0.07, 2.95, 3.0, 0.12, 2.9, "wall")      # (corner boards)
    # (the door's casing and cap; the window's casing and sill; the window stands open)
    for sx in (-1, 1): mbox(TRIM, ST + sx * 0.56 - 0.06, ST + sx * 0.56 + 0.06, 2.955, 3.0, 0.3, 2.4, "wall")
    mbox(TRIM, ST - 0.66, ST + 0.66, 2.95, 3.0, 2.4, 2.54, "wall"); mbox(TRIM, ST - 0.7, ST + 0.7, 2.925, 3.0, 2.54, 2.58, "wall")
    for (a0, a1, b0, b1, y0) in ((1.5, 1.6, 1.2, 2.2, 2.955), (2.6, 2.7, 1.2, 2.2, 2.955), (1.46, 2.74, 2.2, 2.32, 2.95), (1.44, 2.76, 1.12, 1.2, 2.9)): mbox(TRIM, ST + a0, ST + a1, y0, 3.0, b0, b1, "wall")
    for (a0, a1, b0, b1) in ((1.6, 1.63, 1.2, 2.2), (2.57, 2.6, 1.2, 2.2), (1.63, 2.57, 2.16, 2.2), (1.63, 2.57, 1.96, 2.0), (2.085, 2.115, 2.0, 2.16)): mbox(TRIM, ST + a0, ST + a1, 3.03, 3.07, b0, b1, "wall")      # (the sash pushed up: its rail at z 1.96..2.0, one upright over it; a thin stile down each side; nothing across the opening below z = 1.96)
    # (the eave: a fascia, a soffit, shingles in courses up the roof)
    mbox(TRIMD, ST - 6.5, ST + 7.5, 2.55, 2.6, 2.86, 3.0, "wall"); mbox(DKW, ST - 6.5, ST + 7.5, 2.6, 3.0, 2.93, 2.95, "wall")
    SHG = [fm(c, 0.9) for c in ("#6a5a4a", "#77665a", "#5e5044", "#807060")]
    for k in range(17):
        t = 0.12 + k * 0.26; x = -6.6
        while x < 7.6:
            x1 = min(7.6, x + rs.uniform(0.5, 1.4)); mobox(SHG[rs.randrange(4)], (ST + (x + x1) / 2, 2.5 + t * 0.86, 2.99 + t * 0.51 + 0.012), (x1 - x - 0.01, 0.3, 0.03), 0.0, 28.0, 0.0, "wall"); x = x1
    # (a lean-to porch along the front's left part: three posts on the boardwalk, a beam, a boarded roof under the eave)
    for px in (-1.4, -3.4, -5.4): mbox(POSTM, ST + px - 0.05, ST + px + 0.05, 2.0, 2.1, 0.12, 2.36, "prop", rs.uniform(0, 9))
    mbox(POSTM, ST - 5.6, ST - 1.3, 1.97, 2.13, 2.36, 2.5); mobox(SHG[1], (ST - 3.45, 2.46, 2.66), (4.5, 1.2, 0.04), 0.0, 15.5, 0.0)
    # (a barrel by the wall left of the door; a bench with a pail on it under the window)
    barrel(ST - 1.22, 2.6, 0.12, 0.29, 0.84, grain("#7a5c3a", "#96744c", "v", 14.0, rough=0.8), IRON, fm("#5a452c", 0.8))
    BN = grain("#7a6448", "#927a5c", "u", 30.0, rough=0.8)
    mbox(BN, ST + 1.52, ST + 2.68, 2.5, 2.86, 0.5, 0.55)
    for bx in (1.6, 2.6): mbox(BN, ST + bx - 0.03, ST + bx + 0.03, 2.54, 2.82, 0.12, 0.5)
    mbox(BN, ST + 1.63, ST + 2.57, 2.66, 2.7, 0.24, 0.32)
    mlathe(grain("#8a6e48", "#a68858", "v", 14.0, rough=0.8), ST + 2.42, 2.68, 0.55, [(0.1, 0.0), (0.125, 0.24)], 16); mlathe(IRON, ST + 2.42, 2.68, 0.55, [(0.09, 0.036), (0.118, 0.036), (0.118, 0.066), (0.09, 0.066)], 16); mlathe(IRON, ST + 2.42, 2.68, 0.55, [(0.11, 0.186), (0.136, 0.186), (0.136, 0.216), (0.11, 0.216)], 16); mcyl(fm("#20282c", 0.1), ST + 2.42, 2.68, 0.74, 0.75, 0.118, None, 16)
    cloud((ST - 60.0, 1500.0, 640.0), 320.0, rs)
    flush("tw st")
    lamp("tw st room", "AREA", (ST + 1.0, 4.7, 2.85), 6.0, "#f2e6d0", 1.6, (ST + 1.0, 5.9, 1.4))
W_PLACES["street"] = [ST, 1.6, 0.0]; W_PLACES["door"] = [ST + 0.05, 2.75, 0.3]; W_PLACES["window"] = [ST + 2.1, 3.5, 0.3]; W_PLACES["step"] = [ST - 0.1, 2.75, 0.3]

# ==== 6. the President's office, (W0 + 1100, 0): the bare desk's top at z = 0.78 (x -1.0..1.0, y 0.6..1.3), the back wall at y = 2.8; he stands at (0, 1.8) ====
PR = W0 + 1100
if want("president"):
    OX[0] = PR; rp = random.Random(18356)
    WALP = mottle("#cdb878", "#d9c688", 0.7, rough=0.9); WHT = fm("#dcd6c6", 0.55); WHT2 = fm("#c9c2b0", 0.6); MAHV = grain("#4a2416", "#6e3a20", "v", 22.0, rough=0.4); MAHU = grain("#4a2416", "#6e3a20", "u", 22.0, rough=0.4); MAHD = fm("#2e160e", 0.45)
    WIN = (0.74, 1.74, 0.5, 2.85); SKY = fm("#000000", 1.0, 0.0, "#dfeaf6", 0.6, 0.0)      # (the day outside: a sheet that only glows, so the window lamp behind the wall cannot bleach it)
    room(PR, rp, -3.0, 3.0, -3.2, 2.8, 3.4, WALP, utex("old_wooden_floor_02", 0.5, "#7a6248"), fm("#d2ccba", 0.9), WIN, SKY, "pr")
    mbox(mottle("#6a2a26", "#7c3430", 0.3, rough=0.95), PR - 2.6, PR + 2.6, -2.6, 2.6, 0.0, 0.012, "floor")
    # (white wainscot: sunk panels, a chair rail, a skirting; a white cornice)
    mbox(WHT2, PR - 3.0, PR + 3.0, 2.775, 2.8, 0.0, 0.96, "wall")
    for k in range(11): xx = PR - 3.0 + k * 0.6; mbox(WHT, xx - 0.06, xx + 0.06, 2.75, 2.775, 0.26, 0.78, "wall")
    for (z0, z1, y0) in ((0.78, 0.88, 2.75), (0.14, 0.26, 2.75), (0.88, 0.96, 2.72), (0.0, 0.14, 2.735)): mbox(WHT, PR - 3.0, PR + 3.0, y0, 2.775, z0, z1, "wall")
    mbox(WHT, PR - 3.0, PR + 3.0, 2.68, 2.8, 3.26, 3.4, "wall"); mbox(WHT, PR - 3.0, PR + 3.0, 2.74, 2.8, 3.18, 3.23, "wall")
    window(PR, WIN, 2.8, WHT, 3, 5, False)
    DRP = fm("#7a1e22", 0.95); DRP2 = fm("#641a1e", 0.95)      # (heavy red drapes from a gilt pole, the left one gathered by a gold cord)
    drape(PR + 0.44, PR + 0.76, 2.69, 0.03, 3.0, DRP, rp); drape(PR + 1.76, PR + 2.1, 2.69, 0.03, 3.0, DRP, rp); mbox(DRP2, PR + 0.4, PR + 2.14, 2.6, 2.74, 2.86, 3.08); mrod(GILT, (PR + 0.34, 2.67, 3.1), (PR + 2.2, 2.67, 3.1), 0.02, None, 10)
    for k in range(13): mcyl(GILT, PR + 0.44 + k * 0.14, 2.6, 2.83, 2.86, 0.012, 0.004, 6)
    mlathe(GILT, PR + 0.6, 2.69, 1.18, [(0.115, 0.0), (0.118, 0.015), (0.115, 0.03)], 14); mrod(GILT, (PR + 0.5, 2.62, 1.16), (PR + 0.48, 2.6, 0.98), 0.008, 0.02, 6)
    # (a mahogany bookcase at the left; a globe on its stand before it; a landscape in a gilt frame on the wall above where he stands)
    BX0, BX1, BY = PR - 1.92, PR - 0.6, 2.4
    mbox(MAHD, BX0, BX1, 2.75, 2.775, 0.0, 2.5); mbox(MAHV, BX0, BX0 + 0.05, BY, 2.75, 0.0, 2.5); mbox(MAHV, BX1 - 0.05, BX1, BY, 2.75, 0.0, 2.5); mbox(MAHU, BX0 - 0.05, BX1 + 0.05, BY - 0.05, 2.8, 2.5, 2.62); mbox(MAHU, BX0 - 0.02, BX1 + 0.02, BY - 0.02, 2.75, 0.0, 0.12)
    BCOL = ["#5a2e26", "#2e4a3a", "#3a3a5a", "#7a5a2e", "#4a2a3a", "#6a5a44", "#2f3f4a", "#7a3a2a", "#8a7a5a", "#3c4a2e"]
    for k in range(5):
        z = 0.12 + k * 0.47; mbox(MAHU, BX0 + 0.05, BX1 - 0.05, BY, 2.75, z + 0.41, z + 0.44); books(BX0 + 0.055, BX1 - 0.055, BY + 0.04, 2.7, z if k == 0 else z - 0.03, 0.37, rp, BCOL, GILT)
    GX, GY = PR - 0.66, 2.1      # (the globe: sea and land in soft patches, no line or letter on it; a brass meridian, a turned stand)
    mball(unoise("#3f6e7a", "#b89a62", 4.0, 4.0, rough=0.4, p0=0.45, p1=0.55), GX, GY, 1.08, 0.2, 0.2, 0.2, 24, 14)
    for k in range(24):
        a0 = 6.2832 * k / 24; a1 = 6.2832 * (k + 1) / 24; mrod(BRASS, (GX, GY + 0.215 * math.cos(a0), 1.08 + 0.215 * math.sin(a0)), (GX, GY + 0.215 * math.cos(a1), 1.08 + 0.215 * math.sin(a1)), 0.007, None, 6)
    mlathe(MAHV, GX, GY, 0.012, [(0.16, 0.0), (0.17, 0.03), (0.06, 0.06), (0.03, 0.2), (0.05, 0.36), (0.03, 0.52), (0.035, 0.7), (0.07, 0.78), (0.02, 0.8), (0.012, 0.86)], 16); mrod(MAHV, (GX - 0.26, GY, 1.08), (GX + 0.26, GY, 1.08), 0.012, None, 8)
    picture(PR - 0.42, PR + 0.42, 2.1, 2.68, 2.8, "#8e9fa2", [(0.0, 1.0, 0.34, 0.46, "#c8c2a6"), ("d", 0.26, 0.74, 0.1, "#c9c8ba"), ("d", 0.44, 0.8, 0.085, "#d4d1c0"), ("d", 0.62, 0.72, 0.07, "#c0c2b8"),
        (0.0, 1.0, 0.0, 0.34, "#4b5a33"), (0.25, 1.0, 0.07, 0.21, "#6f8286"), (0.25, 1.0, 0.21, 0.225, "#3a4226"), ("d", 0.14, 0.42, 0.09, "#2f3a1f"), ("d", 0.08, 0.3, 0.06, "#35402a"), ("d", 0.86, 0.4, 0.07, "#33401f")], GILT, EBONY, 0.07)
    # (the desk, bare: the film redraws it in these colours)
    mbox(fm("#5a3a2a", 0.45), PR - 1.0, PR + 1.0, 0.6, 1.3, 0.72, 0.78); mbox(fm("#3e2a1e", 0.55), PR - 1.0, PR + 1.0, 0.6, 1.3, 0.0, 0.72)
    flush("tw pr")
    lamp("tw pr window", "AREA", (PR + 1.3, 3.5, 2.0), 260, "#f2f5fb", 0.95, (PR - 0.8, 0.4, 0.9)).visible_camera = False; lamp("tw pr fill", "AREA", (PR - 1.2, -3.0, 2.4), 30, "#f4e8d2", 3.0, (PR, 1.8, 1.5)); lamp("tw pr wall", "AREA", (PR, 0.2, 3.2), 20, "#f2f0e6", 1.8, (PR - 0.2, 2.8, 2.0))
W_PLACES["president"] = [PR, 1.8, 0.0]; W_PLACES["desk"] = [PR, 0.95, 0.78]

# ==== 7. the Upper Peninsula in snow, (W0 + 1300, 0): deep snow at about z = 0 where the man stands, at (0, 1.8); drifts, far pines, a white sky of its own ====
SN = W0 + 1300
if want("snow"):
    OX[0] = SN; rn = random.Random(18357)
    SNOW = unoise("#dfe6ee", "#f1f4f7", 0.5, 0.5, rough=0.85, bump=0.012, bsc=14.0); SNOWC = fm("#f4f6f9", 0.85)
    def sz(x, y):      # (the snow's surface: level for a metre round where he stands, long wind drifts across the view, a low rise far off)
        m = 1.0 - math.exp(-((x * x) + (y - 1.8) ** 2) / 7.0); d = 0.26 * math.sin(0.42 * y + 0.55 * math.sin(0.23 * x) + 0.8) + 0.16 * math.sin(0.9 * x + 1.3) * math.sin(0.55 * y + 0.4) + 0.1 * math.sin(1.7 * x - 0.6 * y)
        return m * (d + 0.16) + 0.0009 * max(0.0, y - 6.0) ** 2 + 0.55 * math.exp(-((x + 2.1) ** 2 + (y - 0.2) ** 2) / 1.3) + 0.5 * math.exp(-((x - 2.3) ** 2 + (y - 3.6) ** 2) / 2.2)
    # (the snow in two layers. At x = 48000 a ray now and then slips between two faces of one mesh along their shared edge, and under this even light that is a thin dark line across the snow.
    #  So the snow near the lens lies over the wide snow, 2.5 cm higher, on a mesh of its own cell size, and is unseen by shadow and bounce rays: the wide snow under it is lit as if it were not there,
    #  and looks the same through any slit)
    SNOWN = unoise("#dfe6ee", "#f1f4f7", 0.5, 0.5, rough=0.85, bump=0.012, bsc=14.0, p0=0.3001); NOSHADOW.add(SNOWN.name); NODIFF.add(SNOWN.name)
    mgrid(SNOW, SN - 60.13, -8.13, 300, 270, 0.4, lambda x, y: sz(x, y) - 0.025, "floor", 137.3); mgrid(SNOWN, SN - 14.0, -6.0, 112, 104, 0.25, sz, "floor", 137.3)
    # (the sky: a white dome over this place alone, a shade greyer toward the horizon; it gives the light and keeps set.py's sun and blue sky out. Seen from outside it is dark and lights nothing)
    m, n, L, b = _new("snow sky"); n.remove(b); tc = n.new("ShaderNodeTexCoord"); sp = n.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["UV"], sp.inputs[0]); cr = n.new("ShaderNodeValToRGB"); e = cr.color_ramp.elements
    e[0].position = 0.0; e[0].color = hexc("#dde1e7"); e[1].position = 0.5; e[1].color = hexc("#f4f6f9"); mr = n.new("ShaderNodeMath"); mr.operation = "MULTIPLY"; mr.inputs[1].default_value = 1.0 / 90.0; L.new(sp.outputs["Y"], mr.inputs[0]); L.new(mr.outputs[0], cr.inputs["Fac"])
    ge = n.new("ShaderNodeNewGeometry"); st_ = n.new("ShaderNodeMath"); st_.operation = "MULTIPLY"; st_.inputs[1].default_value = 0.84; L.new(ge.outputs["Backfacing"], st_.inputs[0])
    em = n.new("ShaderNodeEmission"); L.new(cr.outputs["Color"], em.inputs["Color"]); L.new(st_.outputs[0], em.inputs["Strength"]); L.new(em.outputs[0], n["Material Output"].inputs["Surface"])
    mlathe(m, SN, 20.0, -2.0, [(90.0 * math.cos(math.radians(a)), 90.0 * math.sin(math.radians(a))) for a in range(0, 91, 5)], 48, "wall")
    PT = ("#2a4a34", "#38583c")      # (far pines, heavy with snow, none behind where his head is; two smaller ones nearer at the sides)
    for (px, py, h) in ((-11.5, 46.0, 8.5), (-8.2, 58.0, 10.0), (-14.5, 62.0, 9.0), (-18.0, 50.0, 7.5), (4.8, 52.0, 9.5), (7.6, 44.0, 7.5), (10.2, 60.0, 10.5), (13.5, 49.0, 8.0), (17.0, 64.0, 9.5), (-23.0, 66.0, 10.0), (21.5, 55.0, 8.5), (-6.9, 70.0, 9.0), (3.4, 72.0, 9.0), (-9.6, 27.0, 4.2), (9.4, 30.0, 4.8)):
        pine(SN + px, py, sz(px, py) - 0.2, h, h * 0.3, rn, SNOWC, 1, PT)
    DRY = [fm(c, 0.9) for c in ("#8a7a52", "#a08e60", "#6f6244")]      # (dry grass stalks through the snow; a snowed-over stump at the right)
    for (gx, gy) in ((-1.9, 0.6), (-2.3, 0.2), (2.4, 3.3), (2.0, 3.9), (-3.4, 4.6), (3.9, 1.2), (-0.9, 6.5), (1.6, 7.5), (-4.5, 8.5), (5.2, 6.4), (0.9, -0.2), (-2.8, 2.6)):
        for k in range(3): tuft(SN + gx + rn.uniform(-0.2, 0.2), gy + rn.uniform(-0.2, 0.2), sz(gx, gy), rn.uniform(0.25, 0.5), rn, DRY, 4, 0.06)
    mcyl(fm("#4a3a2c", 0.9), SN + 3.1, 5.0, sz(3.1, 5.0) - 0.3, sz(3.1, 5.0) + 0.45, 0.24, 0.2, 10); mball(SNOWC, SN + 3.1, 5.0, sz(3.1, 5.0) + 0.45, 0.27, 0.27, 0.13, 12, 6, "prop", 0.3)
    flush("tw sn")
    lamp("tw sn key", "AREA", (SN - 38.0, -22.0, 40.0), 2.6e4, "#f6f8fc", 26.0, (SN, 6.0, 0.0))      # (a brighter patch of cloud at the left: the drifts take soft shadows)
W_PLACES["snow"] = [SN, 1.8, 0.0]

# ==== 8. a rock face in summer, (W0 + 1500, 0): a grey cliff's flat face along y = 3.0, x -2.2..0.3, plain between x -1.7..-0.2 and z 0.5..2.5; the man stands at (0.95, 1.9) ====
RK = W0 + 1500
if want("rock"):
    OX[0] = RK; rr = random.Random(18358)
    GRR = unoise("#5d8a36", "#7ca846", 0.3, 0.3, rough=0.95, bump=0.015, bsc=40.0); ROCK = fm("#8f8f88", 0.9); RKS = [mottle(a, b_, 0.5, rough=0.9, bump=0.006, bsc=24.0) for a, b_ in (("#7c7c76", "#90908a"), ("#8c8b84", "#a09f97"), ("#72736f", "#868782"), ("#94928a", "#a8a69c"))]
    BLR = [fm(c, 0.9) for c in ("#4f7f2e", "#6a9a3a", "#86b24a")]; FRN = [fm(c, 0.85) for c in ("#3f8a34", "#56a03e", "#6ab248")]; CRK = fm("#4a4a46", 0.95); PNT = ("#2f5a36", "#3f7042")
    mbox(GRR, RK - 90, RK + 90, -40.0, 46.0, -1.0, 0.0, "floor")
    # (the cliff: one flat face at y = 3.0 from x = -2.2 to 0.3, a smooth plane of one tone, plain in its middle (the film draws a crack on it); its right side runs back to the left, out of the lens's sight; to the left the rock steps forward)
    mprism(ROCK, [(RK - 9.0, 2.7), (RK - 2.2, 2.7), (RK - 2.2, 3.0), (RK + 0.3, 3.0), (RK - 1.7, 8.5), (RK - 9.0, 8.5)], -0.5, 3.3)
    def slabs(z0, z1, x0, x1, d0, d1, w0, w1):
        """a bed of rock across the face: lengths of their own tone, each standing a little further out or less"""
        x = x0
        while x < x1 - 0.05:
            xe = min(x1, x + rr.uniform(w0, w1)); dp = rr.uniform(d0, d1); mobox(RKS[rr.randrange(4)], (RK + (x + xe) / 2, 3.0 - dp / 2 + 0.15, (z0 + z1) / 2 + rr.uniform(-0.012, 0.012)), (xe - x - 0.012, dp + 0.3, z1 - z0 - rr.uniform(0.012, 0.03)), 0.0, 0.0, rr.uniform(-1.2, 1.2), "wall"); x = xe
    slabs(2.56, 2.8, -2.2, 0.3, 0.04, 0.09, 1.0, 1.9); slabs(2.8, 3.08, -2.2, 0.3, 0.08, 0.16, 0.8, 1.6); slabs(3.08, 3.32, -2.2, 0.3, 0.03, 0.12, 0.9, 1.7)      # (the beds over the plain part)
    slabs(0.0, 0.2, -2.2, 0.3, 0.14, 0.3, 0.7, 1.3); slabs(0.2, 0.44, -2.2, 0.3, 0.05, 0.14, 0.9, 1.6)      # (the ledge under it)
    for (xc, xr) in ((-2.04, 0.27), (0.1, 0.29)):      # (broken rock up both sides of it: rough lumps, cut flat-sided, one over another; the right-hand ones make the cliff's uneven edge)
        z = 0.5
        while z < 2.6:
            rz_ = rr.uniform(0.3, 0.62); mball(RKS[rr.randrange(4)], RK + xc + rr.uniform(-0.05, 0.07), 3.14 + rr.uniform(-0.05, 0.03), z + rz_ * 0.7, xr * rr.uniform(0.7, 1.0), 0.3, rz_, 7, 5, "wall", 1.0, False); z += rz_ * rr.uniform(0.6, 1.05)
    for k in range(11):      # (the cliff's broken top: lumps of rock along its edge)
        bx = -2.35 + k * 0.27 + rr.uniform(-0.06, 0.06); r = rr.uniform(0.2, 0.34); mball(RKS[rr.randrange(4)], RK + bx, 3.3 + rr.uniform(-0.03, 0.05), 3.34 + rr.uniform(0.0, 0.1), r, 0.34, r * rr.uniform(0.55, 0.9), 7, 4, "wall", 1.0, False)
    for (bx, by, r) in ((-2.0, 2.5, 0.3), (-1.15, 2.7, 0.18), (0.42, 2.72, 0.27), (-0.45, 2.76, 0.15), (-2.8, 2.3, 0.4), (1.5, 4.4, 0.34), (2.3, 3.5, 0.22), (0.2, 2.45, 0.14)): mball(RKS[rr.randrange(4)], RK + bx, by, r * 0.22, r, r * 0.8, r * 0.6, 7, 4, "prop", 1.0, False)      # (fallen stones at its foot, cut flat-sided)
    # (on its top: a fringe of grass and ferns over the edge, low brush, pines behind)
    for k in range(60): tuft(RK + rr.uniform(-2.4, 0.3), rr.uniform(3.05, 3.5), 3.3 + rr.uniform(0.0, 0.3), rr.uniform(0.2, 0.42), rr, BLR, 5, 0.12)
    for (fx, fy, r) in ((-2.25, 3.2, 0.4), (-1.55, 3.3, 0.36), (-0.75, 3.25, 0.34), (-0.05, 3.3, 0.36), (-1.1, 3.6, 0.4), (-0.4, 3.7, 0.4), (-1.9, 3.7, 0.4)): fern(RK + fx, fy, 3.5, r, rr, FRN)
    for (bx, by, r) in ((-1.9, 4.1, 0.45), (-0.9, 4.3, 0.4), (-2.9, 4.2, 0.5)): mball(fm(rr.choice(("#3a6a2e", "#4a7c36", "#44742f")), 0.9), RK + bx, by, 3.5, r, r, r * 0.7, 10, 6)
    for (px, py, h) in ((-2.7, 6.6, 7.0), (-4.4, 5.8, 8.5), (-6.2, 5.2, 8.0), (-3.6, 7.8, 8.0), (-7.4, 7.0, 9.0)): pine(RK + px, py, 3.3, h, h * 0.24, rr, None, 1, PNT)
    for k in range(32): fx = -2.35 + k * 0.088 + rr.uniform(-0.04, 0.04); fern(RK + fx, rr.uniform(2.5, 2.74), 0.0, rr.uniform(0.3, 0.44), rr, FRN)      # (ferns in a thick row at its foot, and round the stones)
    for (fx, fy, r) in ((0.5, 2.3, 0.4), (0.15, 2.05, 0.36), (0.8, 3.2, 0.42), (1.5, 3.7, 0.5), (2.1, 5.0, 0.5), (1.2, 5.6, 0.5), (3.0, 3.6, 0.5), (2.7, 7.2, 0.55), (4.2, 5.5, 0.55), (-2.9, 1.9, 0.45), (1.9, 2.6, 0.38), (0.4, 4.4, 0.45), (0.9, 7.0, 0.5)): fern(RK + fx, fy, 0.0, r, rr, FRN)
    for k in range(3200):
        gx = rr.uniform(-5.0, 7.0); gy = rr.uniform(-0.6, 12.0)
        if gy < 2.45 or gx > 0.5 - (gy - 3.0) * 0.36: tuft(RK + gx, gy, 0.0, rr.uniform(0.1, 0.25), rr, BLR, 5)
    # (behind the man: open grass, then a pine wood, its tops over his head; beyond it the ground runs down to a wide lake and a far wooded shore)
    for (px, py, h) in ((-3.6, 24.0, 12.0), (-1.4, 21.0, 11.0), (0.6, 25.0, 13.0), (2.6, 22.0, 11.5), (-2.4, 29.0, 13.0), (1.6, 30.0, 12.5), (4.4, 27.0, 12.0), (-5.6, 31.0, 12.5), (-0.4, 34.0, 13.5), (3.6, 35.0, 13.0), (6.4, 32.0, 12.5), (-3.4, 38.0, 13.0), (5.2, 19.0, 10.0), (8.6, 26.0, 12.0), (7.4, 38.0, 13.0), (-7.2, 36.0, 12.0), (10.5, 33.0, 12.0)): pine(RK + px, py, 0.0, h, h * 0.25, rr, None, 1, PNT)
    mquad(mottle("#8a8068", "#a39a80", 0.8, rough=0.95), [(RK - 90, 46.0, 0.0), (RK + 90, 46.0, 0.0), (RK + 90, 52.0, -1.4), (RK - 90, 52.0, -1.4)], "floor")
    water(RK - 900, RK + 900, 50.0, 2400.0, -1.1, "#1f5a96", "#3f86c8", 0.25, 0.03, 0.12, 0.9, 0.15)
    FARG = [fm(c, 0.95) for c in ("#5f8662", "#6c9270", "#557a5a")]
    for k, (hx, hy, rx, ry, rz) in enumerate(((-260.0, 1500.0, 420.0, 200.0, 46.0), (220.0, 1700.0, 520.0, 240.0, 62.0), (700.0, 1600.0, 420.0, 200.0, 40.0), (-720.0, 1750.0, 480.0, 220.0, 70.0), (1150.0, 1800.0, 500.0, 220.0, 55.0))): mball(FARG[k % 3], RK + hx, hy, -4.0, rx, ry, rz, 20, 8)
    cloud((RK + 30.0, 1500.0, 330.0), 300.0, rr); cloud((RK - 420.0, 1600.0, 520.0), 330.0, rr); cloud((RK + 420.0, 1500.0, 610.0), 300.0, rr)
    flush("tw rk")
W_PLACES["rock"] = [RK + 0.95, 1.9, 0.0]
import json as _j; _j.dump({"places": W_PLACES}, open(os.path.join(ENGINE, SPEC_DIR, "places.json"), "w"), indent=1)
