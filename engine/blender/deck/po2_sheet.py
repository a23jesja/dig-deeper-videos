# The Night Witches' biplane sheet (the decision's point 6: the plane shown on a phone-size sheet before any figure is placed).
# Builds po2.py's model alone, lights it as night under a moon (blue key, low fill) and as dusk on grass, and renders four views at 540x960.
#   blender -b --factory-startup --disable-autoexec --python blender/deck/po2_sheet.py -- <out_dir>
import bpy, math, os, sys
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, "po2.py"), encoding="utf8").read())
OUT = sys.argv[sys.argv.index("--") + 1]; os.makedirs(OUT, exist_ok=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene; sc.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items] else "BLENDER_EEVEE"
sc.render.resolution_x, sc.render.resolution_y = 540, 960; sc.view_settings.view_transform = "Standard"
made, keys = make_po2("po2", (0, 0, 0), 0.0)
def world(col, strength):
    w = bpy.data.worlds.get("W") or bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = col; bg.inputs[1].default_value = strength
def sun(name, rot, col, e):
    d = bpy.data.lights.new(name, "SUN"); d.color = col; d.energy = e; o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.rotation_euler = rot; return o
def cam(loc, look, lens=35):
    c = bpy.data.cameras.new("C"); c.lens = lens; o = bpy.data.objects.new("C", c); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); sc.camera = o; return o
LOOKS = {"night": dict(world=((0.012, 0.018, 0.04, 1), 1.0), suns=[("moon", (math.radians(55), 0, math.radians(-30)), (0.65, 0.75, 1.0), 1.6), ("rim", (math.radians(110), 0, math.radians(150)), (0.4, 0.5, 0.8), 0.6)], ground=None),
         "dusk": dict(world=((0.35, 0.28, 0.3, 1), 0.8), suns=[("sun", (math.radians(78), 0, math.radians(60)), (1.0, 0.72, 0.5), 2.6), ("sky", (math.radians(30), 0, math.radians(-120)), (0.5, 0.55, 0.75), 0.5)], ground=(0.09, 0.14, 0.05, 1))}
VIEWS = [("side", (-3.5, -17, 2.2), (-3.5, 0, 1.3), 40), ("three-quarter", (6.5, -11, 3.6), (-2.5, 0, 1.3), 35), ("front-low", (9, -2.5, 0.9), (-1.5, 0, 1.4), 35), ("above-behind", (-14, -7, 7.5), (-2, 0, 1.2), 35)]
for look, L in LOOKS.items():
    for o in [o for o in bpy.data.objects if o.type in ("LIGHT", "CAMERA") or o.name == "ground"]: bpy.data.objects.remove(o, do_unlink=True)
    world(*L["world"]); [sun(*s) for s in L["suns"]]
    if L["ground"]:
        bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0)); g = bpy.context.active_object; g.name = "ground"; m = bpy.data.materials.new("grass"); m.use_nodes = True; m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = L["ground"]; g.data.materials.append(m)
    for name, loc, look_at, lens in VIEWS:
        for o in [o for o in bpy.data.objects if o.type == "CAMERA"]: bpy.data.objects.remove(o, do_unlink=True)
        cam(loc, look_at, lens); sc.render.filepath = os.path.join(OUT, f"{look}-{name}.png"); bpy.ops.render.render(write_still=True)
print("PO2 SHEET DONE", OUT)
