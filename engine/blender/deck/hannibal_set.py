# Hannibal (batch 2, Short 6; src/videos/hannibal), run by set.py for --spec src/videos/hannibal only (exec'd in its globals: box, cyl, flat,
# pbr, imp, hexc, OBJ, sc, bpy, math, Vector, LOOK). Our own Alps: one procedural mountain terrain at x = 30000 (ridged peaks, a deep valley
# winding through it that opens onto green plains in the south, a narrow gorge), coloured by height and slope (snow high and on gentle
# slopes, bare rock on steep faces, grass low in the valley and on the plains), plus the places the shots need, our own boxes and CC0 rocks:
#  - the snowy ridge (shots 1, 23): a knife-edge of snow against the sky;
#  - the cliff path (5-7): a narrow ledge cut along a rock face, a drop below it;
#  - the gorge (8-11): two rock walls, a stony floor;
#  - the summit (12-15): a snowy saddle with a rock to stand on, the green plains far below to the south;
#  - the icy path (16-19): a steep icy slope, a narrow path along it; the boulder is drawn by the film (it splits);
#  - the plain (21, 22): green, open, the mountains behind.
import random
rh = random.Random(218)
HX, HY = 30000.0, 0.0      # (the terrain's centre)
SIZE, RES = 6000.0, 300

def hh(x, y):
    """the terrain's height (m) at (x, y) relative to its centre: ridged peaks, a valley along y = 0.35 * x running north to south, plains south"""
    def ridged(u, v, f):
        s = 0.0; a = 1.0
        for o in range(4):
            n = math.sin(u * f * 1.7 + o * 3.1) * math.cos(v * f * 1.3 - o * 1.7) + 0.5 * math.sin((u + v) * f * 2.3 + o)
            s += a * max(0.0, 1 - abs(n)) ** 1.3; a *= 0.45; f *= 2.03
        return s
    m = 950 * ridged(x, y, 0.00055) - 250      # (broad, rounded massifs, not needles)
    vx = x - 0.35 * y + 220 * math.sin(y / 700)      # (the valley's line)
    valley = math.exp(-(vx / 520) ** 2)
    m = m * (1 - 0.85 * valley) + 180 * valley
    south = 1 / (1 + math.exp((y + 1600) / 260))      # (the plains in the south: low and flat)
    calm = 1 - math.exp(-((x / 520) ** 2 + ((y + 2600) / 520) ** 2))      # (the plain dead flat round the valley stage at y -2600)
    m = m * (1 - south) + 60 * south + 15 * math.sin(x / 90) * south * calm
    w = math.exp(-((x / 450) ** 2 + ((y + 2600) / 450) ** 2)); m = m * (1 - w) + 60 * w      # (and the valley stage's ground exactly at 60 m)
    return m

# ---- the terrain mesh ----
verts = []; faces = []; st = SIZE / RES
for j in range(RES + 1):
    for i in range(RES + 1):
        x = -SIZE / 2 + i * st; y = -SIZE / 2 + j * st; verts.append((HX + x, HY + y, hh(x, y)))
for j in range(RES):
    for i in range(RES):
        a = j * (RES + 1) + i; faces.append((a, a + 1, a + RES + 2, a + RES + 1))
me = bpy.data.meshes.new("hn terrain"); me.from_pydata(verts, [], faces); me.update()
for p in me.polygons: p.use_smooth = True
TER = bpy.data.objects.new("hn terrain", me); sc.collection.objects.link(TER); OBJ["hn terrain"] = "floor"
# its material: snow / rock / grass from height and slope, a little noise for variety
mt = bpy.data.materials.new("hn ground"); mt.use_nodes = True; nt = mt.node_tree; n = nt.nodes; L = nt.links; bs = n["Principled BSDF"]; bs.inputs["Roughness"].default_value = 0.9
geo = n.new("ShaderNodeNewGeometry"); sep = n.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Position"], sep.inputs[0]); sepn = n.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Normal"], sepn.inputs[0])
nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 0.02; L.new(geo.outputs["Position"], nz.inputs["Vector"])
def math_(op, a, b=None, val=None):
    m_ = n.new("ShaderNodeMath"); m_.operation = op
    if isinstance(a, float): m_.inputs[0].default_value = a
    else: L.new(a, m_.inputs[0])
    if b is not None:
        if isinstance(b, float): m_.inputs[1].default_value = b
        else: L.new(b, m_.inputs[1])
    return m_.outputs[0]
hz = math_("ADD", sep.outputs["Z"], math_("MULTIPLY", nz.outputs["Fac"], 160.0))
snowH = math_("MINIMUM", 1.0, math_("MAXIMUM", 0.0, math_("DIVIDE", math_("SUBTRACT", hz, 430.0), 160.0)))      # (snow from about 430 m up)
flatk = math_("MINIMUM", 1.0, math_("MAXIMUM", 0.0, math_("DIVIDE", math_("SUBTRACT", sepn.outputs["Z"], 0.55), 0.15)))      # (gentle enough to hold snow)
snow = math_("MULTIPLY", snowH, flatk)
grass = math_("MINIMUM", 1.0, math_("MAXIMUM", 0.0, math_("DIVIDE", math_("SUBTRACT", 330.0, hz), 120.0)))
grass = math_("MULTIPLY", grass, math_("MINIMUM", 1.0, math_("MAXIMUM", 0.0, math_("DIVIDE", math_("SUBTRACT", sepn.outputs["Z"], 0.6), 0.15))))
vor = n.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 0.004; L.new(geo.outputs["Position"], vor.inputs["Vector"])      # (fields: a patchwork of greens and gold on the low land)
spc = n.new("ShaderNodeSeparateColor"); L.new(vor.outputs["Color"], spc.inputs[0]); ramp = n.new("ShaderNodeValToRGB"); L.new(spc.outputs[0], ramp.inputs[0])
ramp.color_ramp.elements[0].color = hexc("#5f7f3e"); ramp.color_ramp.elements[1].color = hexc("#8a9a4a"); e_ = ramp.color_ramp.elements.new(0.45); e_.color = hexc("#76924a"); e_ = ramp.color_ramp.elements.new(0.8); e_.color = hexc("#a8a058")
mix1 = n.new("ShaderNodeMix"); mix1.data_type = "RGBA"; L.new(grass, mix1.inputs["Factor"]); mix1.inputs[6].default_value = hexc("#6e6860"); fn = n.new("ShaderNodeTexNoise"); fn.inputs["Scale"].default_value = 0.6; fn.inputs["Detail"].default_value = 6.0; L.new(geo.outputs["Position"], fn.inputs["Vector"])      # (grass texture close to: a fine mottling)
mf = n.new("ShaderNodeMix"); mf.data_type = "RGBA"; mf.blend_type = "MULTIPLY"; mf.inputs["Factor"].default_value = 0.35; L.new(ramp.outputs["Color"], mf.inputs[6]); L.new(fn.outputs["Color"], mf.inputs[7])
L.new(mf.outputs[2], mix1.inputs[7])
mix2 = n.new("ShaderNodeMix"); mix2.data_type = "RGBA"; L.new(snow, mix2.inputs["Factor"]); L.new(mix1.outputs[2], mix2.inputs[6]); mix2.inputs[7].default_value = hexc("#eef2f6")
L.new(mix2.outputs[2], bs.inputs["Base Color"]); TER.data.materials.append(mt)

HN_PLACES = {}
HN_EDGES = {}      # (each hiding edge's top polyline in the world: the film projects it to clip the marchers' legs)
HN_ROCK = pbr("rock_face_03", 0.08, "#9a948c"); HN_SNOW = pbr("snow_02", 0.2, "#f2f5f8"); HN_STONE = pbr("rocky_trail", 0.25, "#a8a094"); HN_WOOD = pbr("dark_wooden_planks", 0.5, "#9a7a5a")
HN_ICE = flat("hn ice", "#cfe2ee", 0.12)
def mound(name, c, s, mat, kind="floor"):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1.0, location=c); o = bpy.context.active_object; o.name = name; o.scale = s; o.data.materials.append(mat); OBJ[name] = kind
    for p in o.data.polygons: p.use_smooth = True
    return o
box("hn far land", HX - 20000, HX + 24000, -2900, 20000, -40.0, -1.0, mt, "floor")      # (the land far round everything, under the terrain's edges: fields)
box("hn far plain", HX - 20000, HX + 24000, -20000, -2900, -40.0, 59.5, mt, "floor")      # (south of the terrain the plains go on at their own height to the horizon)
# ---- the summit (shots 1, 12-15, 20, 23): a broad snowy crest on a high shoulder at the plains' north edge (x HX - 2080, y -1420: nothing
#      south of it stands higher, so the view south drops away to the green plains far below) ----
SX, SY = HX - 2080, -1420.0      # (a peak: everything within 60 m lower than it, nothing to the south higher)
SZ = hh(SX - HX, SY - HY) + 1.0      # (the mound sits on the peak; seen from its top its rim hides the slopes under it)
mound("hn summit", (SX, SY, SZ - 10), (60, 40, 12), HN_SNOW)      # (its top at SZ + 2, gently rounded: the film stands people on it by ground())
mound("hn drift", (SX, SY + 4, SZ + 0.65), (12, 1.6, 2.4), HN_SNOW)      # (the drift the column passes behind, shot 15: its crest 1.05 m over the snow)
HN_EDGES["drift"] = [(SX + 12 * math.cos(math.pi * k / 12), SY + 4, SZ + 0.65 + 2.4 * math.sin(math.pi * k / 12) ** 0.5) for k in range(13)]
_rz = SZ + 2 - 12 * (1 - math.sqrt(1 - (33 / 40) ** 2))      # (the snow's height under the lookout rock)
box("hn rock", SX - 1.2, SX + 1.2, SY - 34.0, SY - 32.0, _rz - 3.0, _rz + 0.9, HN_ROCK, "floor")      # (the rock Hannibal stands on at the crest's south edge, shot 14: its top at _rz + 0.9)
HN_PLACES["summit"] = (SX, SY, SZ + 2.0); HN_PLACES["summit_mound"] = (SX, SY, SZ - 10, 60, 40, 12); HN_PLACES["rocktop"] = (SX, SY - 33.0, _rz + 0.9)
# ---- the cliff (shots 5-7): a rock face along y = CY at x HX + 4200, a ledge path halfway up, the top edge above it ----
CX, CY, CZ = HX + 4200, 0.0, 300.0
box("hn cliff", CX - 60, CX + 60, CY, CY + 40, 0, CZ + 60, HN_ROCK, "wall")      # (the face at y = CY, its top at CZ + 60)
box("hn ledge", CX - 60, CX + 60, CY - 3.2, CY, CZ - 0.6, CZ, HN_STONE, "floor")      # (the path: 3.2 m deep at height CZ)
box("hn ledge lip", CX - 60, CX + 35, CY - 3.4, CY - 3.0, CZ, CZ + 1.4, HN_STONE, "wall"); box("hn ledge lip2", CX + 45, CX + 60, CY - 3.4, CY - 3.0, CZ, CZ + 1.4, HN_STONE, "wall")      # (a gap in it at CX + 35..45: shot 7's mule stands at the bare edge)      # (a low lip along its outer edge, 1.4 m: it hides the elephants' legs from below)
HN_EDGES["lip"] = [(CX - 60 + k * 10, CY - 3.4, CZ + 1.4) for k in range(13)]
box("hn cliff cap", CX - 60, CX + 60, CY - 1.6, CY + 40, CZ + 60, CZ + 61.0, HN_STONE, "floor")      # (a flat stone top over the rough face: its front edge hides the tribesmen's feet, shot 6)
HN_EDGES["cap"] = [(CX - 60 + k * 10, CY - 1.6, CZ + 61.0) for k in range(13)]
box("hn s7 near", CX - 80, CX + 80, CY - 52, CY - 48, CZ - 80, CZ + 12.3, HN_ROCK, "wall")      # (shot 7 only: the near side of the chasm, its top edge hiding the face below the ledge)
box("hn cliff below", CX - 60, CX + 60, CY - 3.4, CY + 40, 0, CZ - 0.6, HN_ROCK, "wall")      # (the drop under the path)
HN_PLACES["ledge"] = (CX, CY - 1.6, CZ); HN_PLACES["clifftop"] = (CX, CY + 6, CZ + 60)
# ---- the gorge (shots 8-11): two rock walls 24 m apart along x, a stony floor ----
GX, GY = HX + 4200, -900.0
box("hn gorge floor", GX - 80, GX + 80, GY - 30, GY + 30, -1.0, 0.0, HN_STONE, "floor")
box("hn gorge north", GX - 80, GX + 80, GY + 12, GY + 40, -3, 45, HN_ROCK, "wall"); box("hn gorge cap", GX - 80, GX + 80, GY + 10.5, GY + 40, 45, 45.8, HN_STONE, "floor")
HN_EDGES["gcap"] = [(GX - 80 + k * 10, GY + 10.5, 45.8) for k in range(17)]; box("hn gorge south", GX - 80, GX + 80, GY - 40, GY - 12, -3, 38, HN_ROCK, "wall")
for k in range(10): imp("rock_09" if k % 2 else "boulder_01", (GX - 60 + k * 13, GY + rh.uniform(-9, 9), 0.0), rh.uniform(0, 360), rh.uniform(0.6, 1.4))
HN_PLACES["gorge"] = (GX, GY, 0.0); HN_PLACES["gorgetop"] = (GX, GY + 14, 45.8)
# ---- the icy path (shots 16-19): a steep icy slope down to the south, a narrow path cut across it, a rock wall above ----
IX, IY, IZ = HX + 4200, -2200.0, 500.0
bpy.ops.mesh.primitive_cube_add(size=1, location=(IX, IY - 2.5 - 30 * math.cos(math.radians(28)), IZ - 0.5 - 30 * math.sin(math.radians(28)))); o = bpy.context.active_object; o.name = "hn ice slope"; o.scale = (120, 60, 1.0); o.rotation_euler = (math.radians(28), 0, 0); o.data.materials.append(HN_ICE); OBJ["hn ice slope"] = "floor"
box("hn ice path", IX - 60, IX + 60, IY - 2.5, IY + 1.0, IZ - 0.5, IZ, HN_SNOW, "floor")
box("hn ice wall", IX - 60, IX + 60, IY + 1.0, IY + 20, IZ - 3, IZ + 40, HN_ROCK, "wall")
HN_PLACES["ice"] = (IX, IY - 0.8, IZ)
# ---- the valley floor (shots 3, 4, 21, 22): at the mountains' south foot; a rocky band to hide the column's legs (shot 4) ----
VX, VY, VZ = HX, -2600.0, 60.0
# (no floor box: the terrain itself lies dead flat at 60 m round the stage, hh's w)
box("hn valley band", VX - 120, VX + 120, VY + 39.0, VY + 41.0, VZ, VZ + 1.1, HN_ROCK, "wall")      # (its top at VZ + 1.1 along y = VY + 39: the marchers show from the waist up)
HN_EDGES["band"] = [(VX - 120 + k * 20, VY + 39.0, VZ + 1.1) for k in range(13)]
HN_PLACES["valley"] = (VX, VY, VZ)
# ---- the map table (shot 2) ----
TX0 = HX + 6000.0
box("hn table", TX0 - 1.2, TX0 + 1.2, -0.8, 0.8, 0.0, 0.9, HN_WOOD, "floor")
HN_PLACES["table"] = (TX0, 0.0, 0.9)
def rough(name, strength=2.5, scale=6.0, cuts=40):      # (a rock or ice face given real shape: subdivided and pushed in and out by noise)
    o = bpy.data.objects[name]; sb = o.modifiers.new("sub", "SUBSURF"); sb.subdivision_type = "SIMPLE"; sb.levels = sb.render_levels = 6
    tx = bpy.data.textures.new(name + " tex", "CLOUDS"); tx.noise_scale = scale; tx.noise_depth = 2; m = o.modifiers.new("disp", "DISPLACE"); m.texture = tx; m.strength = strength; m.texture_coords = "GLOBAL"
    for p in o.data.polygons: p.use_smooth = True
rough("hn rock", 0.25, 1.5)
for nm, s in (("hn cliff", 3.0), ("hn cliff below", 3.0), ("hn gorge north", 2.5), ("hn gorge south", 2.5), ("hn ice wall", 2.0)): rough(nm, s)
rough("hn ice slope", 0.12, 10.0, 30)      # (only a faint ripple on the ice: more tore the slab through the path)
import json as _j; _j.dump({"places": HN_PLACES, "edges": HN_EDGES}, open(os.path.join(ENGINE, SPEC_DIR, "places.json"), "w"), indent=1)      # (for the film)
