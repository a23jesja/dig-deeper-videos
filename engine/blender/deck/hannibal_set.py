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
    m = m * (1 - south) + 60 * south + 15 * math.sin(x / 90) * south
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
mix1 = n.new("ShaderNodeMix"); mix1.data_type = "RGBA"; L.new(grass, mix1.inputs["Factor"]); mix1.inputs[6].default_value = hexc("#6e6860"); mix1.inputs[7].default_value = hexc("#6f8a48")
mix2 = n.new("ShaderNodeMix"); mix2.data_type = "RGBA"; L.new(snow, mix2.inputs["Factor"]); L.new(mix1.outputs[2], mix2.inputs[6]); mix2.inputs[7].default_value = hexc("#eef2f6")
L.new(mix2.outputs[2], bs.inputs["Base Color"]); TER.data.materials.append(mt)

HN_PLACES = {}
def at(x, y, dz=0.0): return (HX + x, HY + y, hh(x, y) + dz)
def place(name, x, y): HN_PLACES[name] = at(x, y)
# ---- the places (found on the terrain by their camera checks; small dressing of our own) ----
place("ridge", 1300, 1000); place("valley", 0, 0); place("cliff", 500, 300); place("gorge", -120, 700); place("summit", 900, 200); place("ice", 400, -600); place("plain", 0, -2400)
for k in range(24):      # (rocks along the valley and on the summit, Poly Haven CC0)
    x = rh.uniform(-500, 1200); y = rh.uniform(-900, 1200); imp("rock_09" if k % 2 else "boulder_01", at(x, y, -0.5), rh.uniform(0, 360), rh.uniform(2.0, 6.0))
