# Roberts' bedtime (pirate week, Short 1): the ship's deck, night to dawn, as background plates for the flat Knopp figures (the plan b3ccac2).
# Built here from boxes and cylinders with Poly Haven's CC0 plank and wood textures; the things on it are Poly Haven's CC0 glTF models, the same
# set the cabin uses (../cabin/assets, licences in granskning/3d/licenser.md). No .blend files, no scripts from any pack.
# The light: night (the lanterns along the rail lit, the moon low over the sea, cool) or dawn (the lanterns out, a grey sky brightening).
#   blender -b --factory-startup --disable-autoexec --python set.py -- --look night|dawn [--draft]      (a look still for the STOPP)
#   blender ... --python set.py -- --shots <id|all> [--draft] [--cams-only]      (Roberts' plates: each shot in its own light, from src/craft/roberts3d/shots.json;
#     writes public/rob3d/<id>/NNNN.jpg, src/craft/roberts3d/cam/<id>.json (each frame's projection) and out/rob3d/<id>/map.npz (the solid map))
import bpy, json, math, os, sys, time
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__)); ENGINE = os.path.abspath(os.path.join(HERE, "..", ".."))
A = os.path.join(HERE, "..", "cabin", "assets"); T = os.path.join(HERE, "..", "cabin", "tex")
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
SHOTS_MODE = "--shots" in argv; WHICH = argv[argv.index("--shots") + 1] if SHOTS_MODE else None; CAMS_ONLY = "--cams-only" in argv
# (--spec <film dir under src/videos or src/craft> and --plates <public dir>: the Emu-look film's own shot list, cameras and plates (28 Nov);
#  without them the Knopp film's, as before)
SPEC_DIR = argv[argv.index("--spec") + 1] if "--spec" in argv else os.path.join("src", "craft", "roberts3d"); PLATES = argv[argv.index("--plates") + 1] if "--plates" in argv else "rob3d"
RSPEC = json.load(open(os.path.join(ENGINE, SPEC_DIR, "shots.json")))
LOOK = argv[argv.index("--look") + 1] if "--look" in argv else (argv[argv.index("--light") + 1] if "--light" in argv else "night"); DRAFT = "--draft" in argv
OBJ = {}      # object name -> kind, for the solid map
W, H = 1080, 1920
MOON = Vector((150, 18, 52))      # (the moon's disc; the moonlight comes from it, so its path on the sea lies under it, the reviewer 28 Nov)

def hexc(h, a=1.0): h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return [((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c] + [a]

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.resolution_x = W; sc.render.resolution_y = H; sc.render.resolution_percentage = 50 if DRAFT else 100
sc.render.engine = "CYCLES"; sc.cycles.samples = 16 if DRAFT else 64; sc.cycles.use_denoising = True; sc.cycles.seed = 7; sc.cycles.use_animated_seed = False
pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "HIP"; pr.get_devices()
for d in pr.devices: d.use = d.type == "HIP"
sc.cycles.device = "GPU" if any(d.use for d in pr.devices) else "CPU"
sc.view_settings.view_transform = "AgX"; sc.view_settings.exposure = 1.6 if LOOK == "night" else 0.7 if LOOK == "dawn" else 0.35      # (day: Short 2, Blackbeard at Charleston, May 1718: sun and sky)
sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 94
world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True; wn = world.node_tree.nodes; wl = world.node_tree.links; bg = wn["Background"]
# the sky: a gradient from the horizon up (night: deep blue over a lighter blue haze, with stars; dawn: a warm band at the horizon under grey)
tc = wn.new("ShaderNodeTexCoord"); sep = wn.new("ShaderNodeSeparateXYZ"); wl.new(tc.outputs["Generated"], sep.inputs[0])
ramp = wn.new("ShaderNodeValToRGB"); wl.new(sep.outputs["Z"], ramp.inputs["Fac"]); el = ramp.color_ramp.elements
if LOOK == "night": el[0].position = 0.0; el[0].color = hexc("#243a66"); el[1].position = 0.35; el[1].color = hexc("#070d1e")
elif LOOK == "dawn": el[0].position = 0.0; el[0].color = hexc("#e6b48a"); el[1].position = 0.22; el[1].color = hexc("#9aa3b0"); e2 = el.new(0.06); e2.color = hexc("#d8b8a0")
else: el[0].position = 0.0; el[0].color = hexc("#d6e6f2"); el[1].position = 0.4; el[1].color = hexc("#3f78bf"); e2 = el.new(0.08); e2.color = hexc("#a9cbe8")      # (day: a pale haze at the horizon, a clear blue above)
sky = ramp.outputs["Color"]
if LOOK == "night":      # (stars: small bright points where a Voronoi cell's distance is tiny, above the horizon only)
    vo = wn.new("ShaderNodeTexVoronoi"); vo.inputs["Scale"].default_value = 260.0; wl.new(tc.outputs["Generated"], vo.inputs["Vector"])
    st = wn.new("ShaderNodeMapRange"); st.inputs["From Min"].default_value = 0.0; st.inputs["From Max"].default_value = 0.035; st.inputs["To Min"].default_value = 1.0; st.inputs["To Max"].default_value = 0.0; st.clamp = True; wl.new(vo.outputs["Distance"], st.inputs["Value"])
    up = wn.new("ShaderNodeMath"); up.operation = "GREATER_THAN"; up.inputs[1].default_value = 0.08; wl.new(sep.outputs["Z"], up.inputs[0])
    m1 = wn.new("ShaderNodeMath"); m1.operation = "MULTIPLY"; wl.new(st.outputs[0], m1.inputs[0]); wl.new(up.outputs[0], m1.inputs[1])
    mx = wn.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "ADD"; wl.new(m1.outputs[0], mx.inputs["Factor"]); wl.new(ramp.outputs["Color"], mx.inputs[6]); mx.inputs[7].default_value = (0.9, 0.92, 1.0, 1); sky = mx.outputs[2]
    # (a soft glow round the moon in the sky: the direction's closeness to the moon's, raised to a power)
    md = MOON.normalized(); dv = wn.new("ShaderNodeVectorMath"); dv.operation = "DOT_PRODUCT"; wl.new(tc.outputs["Generated"], dv.inputs[0]); dv.inputs[1].default_value = (md.x, md.y, md.z)
    cl = wn.new("ShaderNodeMath"); cl.operation = "MAXIMUM"; cl.inputs[1].default_value = 0.0; wl.new(dv.outputs["Value"], cl.inputs[0])
    pw = wn.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 900.0; wl.new(cl.outputs[0], pw.inputs[0])
    gm = wn.new("ShaderNodeMath"); gm.operation = "MULTIPLY"; gm.inputs[1].default_value = 0.55; wl.new(pw.outputs[0], gm.inputs[0])
    m2 = wn.new("ShaderNodeMix"); m2.data_type = "RGBA"; m2.blend_type = "ADD"; wl.new(gm.outputs[0], m2.inputs["Factor"]); wl.new(sky, m2.inputs[6]); m2.inputs[7].default_value = (0.75, 0.8, 0.95, 1); sky = m2.outputs[2]
wl.new(sky, bg.inputs[0]); bg.inputs[1].default_value = 1.0

def pbr(name, scale=1.0, tint=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links; bsdf = n["Principled BSDF"]
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, scale); L.new(tc.outputs["Object"], mp.inputs["Vector"])
    def img(kind, nc):
        t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.join(A, name, f"{name}_{kind}_2k.jpg")); t.projection = "BOX"; t.projection_blend = 0.25
        if nc: t.image.colorspace_settings.name = "Non-Color"
        L.new(mp.outputs["Vector"], t.inputs["Vector"]); return t
    d = img("diff", False)
    if tint: mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1.0; L.new(d.outputs["Color"], mx.inputs[6]); mx.inputs[7].default_value = hexc(tint); L.new(mx.outputs[2], bsdf.inputs["Base Color"])
    else: L.new(d.outputs["Color"], bsdf.inputs["Base Color"])
    L.new(img("rough", True).outputs["Color"], bsdf.inputs["Roughness"])
    nm = n.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.8; L.new(img("nor_gl", True).outputs["Color"], nm.inputs["Color"]); L.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    return m
def flat(name, col, rough=0.6, metal=0.0, emit=None, estr=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = hexc(col); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit: b.inputs["Emission Color"].default_value = hexc(emit); b.inputs["Emission Strength"].default_value = estr
    return m
def box(name, x0, x1, y0, y1, z0, z1, mat, kind="prop"):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o = bpy.context.active_object; o.name = name; o.scale = (x1 - x0, y1 - y0, z1 - z0)
    bpy.ops.object.transform_apply(scale=True); o.data.materials.append(mat); OBJ[name] = kind; return o
def cyl(name, x, y, z0, z1, r, mat, rot=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=z1 - z0, location=(x, y, (z0 + z1) / 2), vertices=24); o = bpy.context.active_object; o.name = name; o.data.materials.append(mat)
    if rot: o.rotation_euler = rot
    return o
def imp(asset, loc, rotz=0.0, s=1.0):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(A, asset, f"{asset}_1k.gltf"))
    new = [o for o in bpy.data.objects if o not in before]; root = bpy.data.objects.new(asset + " root", None); sc.collection.objects.link(root)
    for o in new:
        if o.parent is None: o.parent = root
    root.location = loc; root.rotation_euler = (0, 0, math.radians(rotz)); root.scale = (s, s, s)
    for o in new:
        if o.type == "MESH": OBJ[o.name.split(".")[0]] = "prop"
    return root

PLANK = pbr("old_wooden_floor_02", 0.8, "#b89a7a"); RAIL = pbr("rough_wood", 1.5, "#7a5a40"); DARK = pbr("dark_wooden_planks", 1.0)
# the deck: 12 m along the ship (x), 4.4 m across (y), the port rail at y = -2.2 (nearest the usual lens), starboard at +2.2
X0, X1, Y0, Y1 = -6.0, 6.0, -2.2, 2.2
box("deck", X0, X1, Y0, Y1, -0.12, 0.0, PLANK, "floor")
for side, y in (("port", Y0), ("starboard", Y1)):
    box(f"{side} bulwark", X0, X1, y - 0.06, y + 0.06, 0.0, 0.72, DARK)
    box(f"{side} rail", X0, X1, y - 0.1, y + 0.1, 0.72, 0.8, RAIL)
    for k in range(int((X1 - X0) / 1.2) + 1): box(f"{side} post{k}", X0 + k * 1.2 - 0.06, X0 + k * 1.2 + 0.06, y - 0.09, y + 0.09, 0.0, 0.8, RAIL)
# the mast with a yard, the articles nailed to it (our own sheet), the hatch, the bell on its post with its rope
cyl("mast", 0.6, 0.2, 0.0, 9.0, 0.17, RAIL); cyl("yard", 0.6, 0.2, 3.0, 10.0, 0.07, RAIL, rot=(math.radians(90), 0, 0))
art = bpy.data.materials.new("articles"); art.use_nodes = True; tn = art.node_tree.nodes; ti = tn.new("ShaderNodeTexImage"); ti.image = bpy.data.images.load(os.path.join(T, "paper1.png")); art.node_tree.links.new(ti.outputs["Color"], tn["Principled BSDF"].inputs["Base Color"])
bpy.ops.mesh.primitive_plane_add(size=1, location=(0.6, 0.2 - 0.172, 1.5)); ap = bpy.context.active_object; ap.name = "articles"; ap.scale = (0.3, 0.42, 1); ap.rotation_euler = (math.radians(90), 0, 0); ap.data.materials.append(art)
box("hatch coaming", -2.2, -1.2, -0.5, 0.4, 0.0, 0.22, RAIL); box("hatch hole", -2.1, -1.3, -0.4, 0.3, 0.05, 0.225, flat("hole", "#050403", 0.9))
BRASS = flat("brass", "#b08a3a", 0.3, 1.0)
box("bell post", 2.2, 2.32, -1.2, -1.08, 0.0, 1.9, RAIL); box("bell beam", 2.0, 2.5, -1.2, -1.08, 1.86, 1.94, RAIL)
bpy.ops.mesh.primitive_cone_add(radius1=0.14, radius2=0.08, depth=0.22, location=(2.38, -1.14, 1.72)); bpy.context.active_object.data.materials.append(BRASS); bpy.context.active_object.name = "bell"
cyl("bell rope", 2.38, -1.14, 0.7, 1.6, 0.012, flat("rope", "#c9b48a", 0.9))
# the shrouds: ropes from the mast's top down to each rail (the rigging that makes it a ship)
ROPE = flat("rope dark", "#3a2e22", 0.9)
for side, y in (("port", Y0 + 0.1), ("starboard", Y1 - 0.1)):
    for dx in (-0.9, -0.3, 0.3, 0.9):
        a = Vector((0.6, 0.2, 8.6)); b = Vector((0.6 + dx, y, 0.8)); d = b - a; bpy.ops.mesh.primitive_cylinder_add(radius=0.018, depth=d.length, location=(a + b) / 2, vertices=8)
        r = bpy.context.active_object; r.name = f"shroud {side} {dx}"; r.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); r.data.materials.append(ROPE)
# things on deck (Poly Haven CC0)
imp("wine_barrel_01", (-3.2, 1.6, 0), 0, 1.0); imp("wine_barrel_01", (-3.7, 1.2, 0), 40, 0.95); imp("wine_barrel_01", (-0.34, -1.74, 0), 15, 1.0)
imp("wooden_crate_01", (3.6, 1.7, 0), 10, 1.0); imp("wine_barrel_01", (-2.6, 1.75, 0), 20, 0.9); imp("wine_barrel_01", (4.6, -1.6, 0), 70, 1.0); imp("wooden_crate_01", (-5.0, 1.5, 0), 30, 1.0); imp("wooden_crate_01", (3.6, 1.7, 0.36), 70, 0.9)
# (day only, Short 2: the hull's side below the port rail down to the sea, a longboat of our own lying under it, and the governor's office,
#  a closed room of our own far off the ship at x = 100; none of it exists in the night or dawn sets, so Roberts' plates cannot change)
if LOOK == "day":
    box("port hull", X0, X1, Y0 - 0.12, Y0 - 0.02, -1.6, 0.0, DARK); box("starboard hull", X0, X1, Y1 + 0.02, Y1 + 0.12, -1.6, 0.0, DARK)
    for k, z in enumerate((-0.5, -1.0)): box(f"wale{k}", X0, X1, Y0 - 0.16, Y0 - 0.1, z - 0.05, z + 0.05, RAIL)
    def longboat(name, cx, cy, rotz=0.0):      # (a rowing boat from a stretched, halved sphere: the hull, its gunwale, three thwarts and two oars, our own)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(cx, cy, -1.4), segments=32, ring_count=16); hb = bpy.context.active_object; hb.name = name; hb.scale = (1.9, 0.68, 0.5)
        bpy.ops.object.mode_set(mode="EDIT"); import bmesh; bm = bmesh.from_edit_mesh(hb.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 0.0001], context="VERTS"); bmesh.update_edit_mesh(hb.data); bpy.ops.object.mode_set(mode="OBJECT")
        # (the lower half kept: a bowl open upward, its rim 0.42 m over the water)
        hb.rotation_euler = (0, 0, math.radians(rotz)); hb.location.z = -1.4 + 0.42; hb.data.materials.append(flat("boat wood", "#6a4628", 0.75)); mod = hb.modifiers.new("t", "SOLIDIFY"); mod.thickness = 0.05; OBJ[name] = "boat"
        bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=0.04, location=(cx, cy, -0.98)); gw = bpy.context.active_object; gw.name = name + " gunwale"; gw.scale = (1.9, 0.68, 1); gw.rotation_euler = (0, 0, math.radians(rotz)); gw.data.materials.append(RAIL); OBJ[gw.name] = "boat"
        for k, dx in enumerate((-0.9, 0.0, 0.9)):
            c, sn = math.cos(math.radians(rotz)), math.sin(math.radians(rotz)); box(f"{name} thwart{k}", cx + c * dx - 0.08, cx + c * dx + 0.08, cy + sn * dx - 0.56, cy + sn * dx + 0.56, -1.12, -1.07, RAIL, "boat")
        # (its oars are drawn by the film, in the rower's hands)
    longboat("longboat", 0.2, Y0 - 1.25)
    # the governor's office: 4.4 x 3.6 m, plastered walls over panelling, a window in the back wall with the day sky in it, a desk, a shelf, a chair
    OX, OY = 100.0, 0.0; WALLP = flat("plaster", "#e6dcc8", 0.85); PANEL = pbr("beam_wall_01", 1.0, "#a07a5a")
    box("office floor", OX - 2.2, OX + 2.2, OY - 1.8, OY + 1.8, -0.12, 0.0, PLANK, "floor"); box("office ceiling", OX - 2.2, OX + 2.2, OY - 1.8, OY + 1.8, 3.0, 3.1, WALLP, "wall")
    for nm, a in (("office left", (OX - 2.3, OX - 2.2, OY - 1.8, OY + 1.8)), ("office right", (OX + 2.2, OX + 2.3, OY - 1.8, OY + 1.8))):
        box(nm, *a, 0.0, 3.0, WALLP, "wall"); box(nm + " panel", a[0] - 0.01 if "right" in nm else a[0] + 0.1, a[1] - 0.1 if "right" in nm else a[1] + 0.01, a[2], a[3], 0.0, 1.0, PANEL, "wall")
    WX0, WX1, WZ0, WZ1 = OX - 0.7, OX + 0.7, 1.0, 2.4
    for nm, a in (("back l", (OX - 2.2, WX0)), ("back r", (WX1, OX + 2.2))): box("office " + nm, a[0], a[1], OY + 1.8, OY + 1.9, 0.0, 3.0, WALLP, "wall")
    box("office back low", WX0, WX1, OY + 1.8, OY + 1.9, 0.0, WZ0, WALLP, "wall"); box("office back high", WX0, WX1, OY + 1.8, OY + 1.9, WZ1, 3.0, WALLP, "wall")
    box("office back panel", OX - 2.2, OX + 2.2, OY + 1.7, OY + 1.8, 0.0, 1.0, PANEL, "wall")
    for k, zz in enumerate((WZ0 + 0.47, WZ0 + 0.94)): box(f"office mull h{k}", WX0, WX1, OY + 1.82, OY + 1.86, zz - 0.02, zz + 0.02, RAIL, "wall")
    box("office mull v", OX - 0.02, OX + 0.02, OY + 1.82, OY + 1.86, WZ0, WZ1, RAIL, "wall"); box("office sill", WX0 - 0.1, WX1 + 0.1, OY + 1.65, OY + 1.8, WZ0 - 0.05, WZ0, RAIL, "wall")
    box("office front", OX - 2.2, OX + 2.2, OY - 1.9, OY - 1.8, 0.0, 3.0, WALLP, "wall")
    # (the desk is drawn by the film in toon style in front of the governor (a plate's table would stand in front of a drawn figure); the room keeps a shelf and a stool)
    imp("wooden_bookshelf_worn", (OX - 1.55, OY + 1.5, 0), 180, 1.0); imp("wooden_bookshelf_worn", (OX + 1.55, OY + 1.5, 0), 180, 1.0); imp("wooden_stool_01", (OX + 1.7, OY + 0.6, 0), 20, 1.0)
    win = bpy.data.lights.new("office sun", "AREA"); win.energy = 900; win.size = 1.4; win.color = hexc("#fff4e0")[:3]; wo = bpy.data.objects.new("office sun", win); sc.collection.objects.link(wo); wo.location = (OX, OY + 2.6, 2.0); wo.rotation_euler = (math.radians(-70), 0, 0)
    fill = bpy.data.lights.new("office fill", "AREA"); fill.energy = 220; fill.size = 3.0; fill.color = hexc("#dfe8ff")[:3]; fo = bpy.data.objects.new("office fill", fill); sc.collection.objects.link(fo); fo.location = (OX, OY - 1.5, 2.9); fo.rotation_euler = (0, 0, 0)
# (Short 3, the bakers of 1327, day only and only for its own spec (--spec src/videos/bakersEmu): the bakehouse at x = 150 and the London street at
#  x = 200, far off the ship; nothing here exists for Roberts' or Blackbeard's plates)
BAKERS = LOOK == "day" and "bakers" in SPEC_DIR.replace("\\", "/")
BK_BEFORE = set(bpy.data.objects.keys())
if BAKERS:
    import random, bmesh; rb = random.Random(1327)
    BRICK = pbr("medieval_red_brick", 0.9); BASE = pbr("stacked_brick_wall", 1.0, "#c8a890"); EARTH = pbr("stony_dirt_path", 0.25, "#a89478"); STONE = pbr("castle_brick_02_white", 0.6, "#d8d0c0")
    BEAM = flat("old beam", "#3a2a1e", 0.8); GLASS = flat("dark pane", "#2a2620", 0.4); LEAD = flat("lead roof", "#6a6e74", 0.55); SHUT = flat("shutter", "#6a4a30", 0.8)
    def plaster(col): return flat("plaster " + col, col, 0.9)
    def prism(name, x0, x1, y0, y1, zb, zt, roof, gable, kind="wall"):      # (a gable roof, its ridge across the street (along y): two slopes and two plaster gable ends)
        xm = (x0 + x1) / 2; me = bpy.data.meshes.new(name); V = [(x0, y0, zb), (x1, y0, zb), (xm, y0, zt), (x0, y1, zb), (x1, y1, zb), (xm, y1, zt)]
        F = [(0, 2, 5, 3), (1, 4, 5, 2), (0, 1, 2), (3, 5, 4), (0, 3, 4, 1)]; me.from_pydata(V, [], F); me.update()
        o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); me.materials.append(roof); me.materials.append(gable)
        for k, f in enumerate(me.polygons): f.material_index = 1 if k in (2, 3) else 0
        OBJ[name] = kind; return o
    # -- the bakehouse: 5 x 4 m, plaster over panelling, the brick oven in the back wall, a window, a doorway in the left wall; at y = 60, off the street's line --
    BX, BY = 150.0, 60.0; PANB = pbr("beam_wall_01", 1.0, "#a07a5a"); WALLB = plaster("#e8dcc4")
    box("bake floor", BX - 2.5, BX + 2.5, BY - 2.0, BY + 2.0, -0.12, 0.0, EARTH, "floor"); box("bake ceiling", BX - 2.5, BX + 2.5, BY - 2.0, BY + 2.0, 2.9, 3.0, BEAM, "wall")
    for k, xx in enumerate((-1.6, -0.4, 0.8, 2.0)): box(f"bake joist{k}", BX + xx - 0.08, BX + xx + 0.08, BY - 2.0, BY + 2.0, 2.72, 2.9, BEAM, "wall")
    DX0, DX1 = BY - 1.4, BY - 0.4
    box("bake left a", BX - 2.6, BX - 2.5, BY - 2.0, DX0, 0.0, 2.9, WALLB, "wall"); box("bake left b", BX - 2.6, BX - 2.5, DX1, BY + 2.0, 0.0, 2.9, WALLB, "wall"); box("bake left top", BX - 2.6, BX - 2.5, DX0, DX1, 2.1, 2.9, WALLB, "wall")
    box("bake door frame a", BX - 2.62, BX - 2.48, DX0 - 0.08, DX0, 0.0, 2.1, BEAM, "wall"); box("bake door frame b", BX - 2.62, BX - 2.48, DX1, DX1 + 0.08, 0.0, 2.1, BEAM, "wall"); box("bake door lintel", BX - 2.62, BX - 2.48, DX0 - 0.08, DX1 + 0.08, 2.1, 2.2, BEAM, "wall")
    box("bake lane house", BX - 4.6, BX - 4.4, BY - 3.5, BY + 1.5, 0.0, 3.5, plaster("#b0a288"), "wall"); box("bake lane ground", BX - 4.6, BX - 2.6, BY - 3.5, BY + 1.5, -0.05, 0.0, EARTH, "floor")
    for k, yy in enumerate((-3.0, -1.8, -0.6, 0.6)): box(f"bake lane post{k}", BX - 4.42, BX - 4.36, BY + yy, BY + yy + 0.12, 0.0, 3.5, BEAM, "wall")
    box("bake right", BX + 2.5, BX + 2.6, BY - 2.0, BY + 2.0, 0.0, 2.9, WALLB, "wall"); box("bake front", BX - 2.5, BX + 2.5, BY - 2.1, BY - 2.0, 0.0, 2.9, WALLB, "wall")
    WX0b, WX1b, WZ0b, WZ1b = BX + 0.9, BX + 1.9, 1.1, 2.2
    for nm, a in (("l", (BX - 2.5, WX0b)), ("r", (WX1b, BX + 2.5))): box("bake back " + nm, a[0], a[1], BY + 2.0, BY + 2.1, 0.0, 2.9, WALLB, "wall")
    box("bake back low", WX0b, WX1b, BY + 2.0, BY + 2.1, 0.0, WZ0b, WALLB, "wall"); box("bake back high", WX0b, WX1b, BY + 2.0, BY + 2.1, WZ1b, 2.9, WALLB, "wall")
    box("bake mull", (WX0b + WX1b) / 2 - 0.03, (WX0b + WX1b) / 2 + 0.03, BY + 2.02, BY + 2.08, WZ0b, WZ1b, BEAM, "wall"); box("bake sill", WX0b - 0.08, WX1b + 0.08, BY + 1.88, BY + 2.0, WZ0b - 0.05, WZ0b, BEAM, "wall")
    box("bake yard house", BX - 1.0, BX + 5.0, BY + 5.0, BY + 5.2, 0.0, 5.0, plaster("#ddd0b4"), "wall"); box("bake yard ground", BX - 1.0, BX + 5.0, BY + 2.1, BY + 5.0, -0.05, 0.0, EARTH, "floor")
    for k, xx in enumerate((0.0, 1.0, 2.0, 3.0)): box(f"bake yard post{k}", BX + xx, BX + xx + 0.12, BY + 4.94, BY + 5.0, 0.0, 5.0, BEAM, "wall")
    for nm, a in (("left", (BX - 2.5, BX - 2.4, BY - 2.0, DX0)), ("left2", (BX - 2.5, BX - 2.4, DX1, BY + 2.0)), ("right", (BX + 2.4, BX + 2.5, BY - 2.0, BY + 2.0)), ("back", (BX - 2.5, BX + 2.5, BY + 1.9, BY + 2.0))):
        box("bake panel " + nm, *a, 0.0, 0.9, PANB, "wall")
    # (timber posts and a rail on the plaster walls: a 14th-century timber-framed room, not a modern one)
    for k, xx in enumerate((-1.9, -0.7, 0.5, 1.7)):
        box(f"bake back post{k}", BX + xx - 0.07, BX + xx + 0.07, BY + 1.9, BY + 1.98, 0.9, 2.72, BEAM, "wall")
    for k, yy in enumerate((-1.6, 0.0, 1.5)):
        box(f"bake right post{k}", BX + 2.42, BX + 2.5, BY + yy - 0.07, BY + yy + 0.07, 0.9, 2.72, BEAM, "wall")
    for k, yy in enumerate((-1.9, 0.6, 1.8)):
        box(f"bake left post{k}", BX - 2.5, BX - 2.42, BY + yy - 0.07, BY + yy + 0.07, 0.9, 2.72, BEAM, "wall")
    box("bake back rail", BX - 2.5, BX + 2.5, BY + 1.9, BY + 1.98, 1.75, 1.85, BEAM, "wall"); box("bake right rail", BX + 2.42, BX + 2.5, BY - 2.0, BY + 2.0, 1.75, 1.85, BEAM, "wall")
    OVX, OVY = BX - 1.3, BY + 1.35
    box("oven base", OVX - 0.9, OVX + 0.9, OVY - 0.6, OVY + 0.65, 0.0, 0.85, BASE, "prop")
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.85, location=(OVX, OVY + 0.05, 0.85), segments=32, ring_count=16); dm = bpy.context.active_object; dm.name = "oven dome"; dm.scale = (1.0, 0.75, 0.75)
    bpy.ops.object.mode_set(mode="EDIT"); bm = bmesh.from_edit_mesh(dm.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.0001], context="VERTS"); bmesh.update_edit_mesh(dm.data); bpy.ops.object.mode_set(mode="OBJECT")
    dm.data.materials.append(BRICK); OBJ["oven dome"] = "prop"
    FIRE = flat("oven fire", "#ff8a30", 0.6, emit="#ff7a20", estr=6.0)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.32, depth=0.06, location=(OVX, OVY - 0.585, 0.98), vertices=32); mo = bpy.context.active_object; mo.name = "oven mouth"; mo.rotation_euler = (math.radians(90), 0, 0); mo.scale = (1.0, 0.8, 1.0); mo.data.materials.append(FIRE); OBJ["oven mouth"] = "prop"
    box("oven mouth sill", OVX - 0.45, OVX + 0.45, OVY - 0.72, OVY - 0.55, 0.8, 0.86, BASE, "prop")
    fl = bpy.data.lights.new("oven glow", "POINT"); fl.energy = 160; fl.color = hexc("#ff9a40")[:3]; fl.shadow_soft_size = 0.25; fo2 = bpy.data.objects.new("oven glow", fl); sc.collection.objects.link(fo2); fo2.location = (OVX, OVY - 0.95, 1.0)
    box("loaf shelf", BX + 2.1, BX + 2.4, BY - 0.6, BY + 1.2, 1.3, 1.35, RAIL, "prop"); box("loaf shelf 2", BX + 2.1, BX + 2.4, BY - 0.6, BY + 1.2, 0.8, 0.85, RAIL, "prop")
    CRUST = flat("crust", "#b0783a", 0.7)
    for k in range(10):
        z = 1.35 if k < 5 else 0.85; yy = BY - 0.45 + (k % 5) * 0.36
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.14, location=(BX + 2.25, yy, z + 0.07), segments=16, ring_count=8); lf = bpy.context.active_object; lf.name = f"loaf{k}"; lf.scale = (1.0, 1.15, 0.55); lf.data.materials.append(CRUST); OBJ[f"loaf{k}"] = "prop"
    imp("wooden_stool_01", (BX + 1.6, BY + 1.4, 0), 30, 1.0); imp("wine_barrel_01", (BX + 2.0, BY - 1.5, 0), 10, 0.8)
    bw = bpy.data.lights.new("bake window", "AREA"); bw.energy = 600; bw.size = 1.0; bw.color = hexc("#fff4e0")[:3]; bwo = bpy.data.objects.new("bake window", bw); sc.collection.objects.link(bwo); bwo.location = ((WX0b + WX1b) / 2, BY + 2.7, 1.8); bwo.rotation_euler = (math.radians(-70), 0, 0)
    bd = bpy.data.lights.new("bake door", "AREA"); bd.energy = 60; bd.size = 1.0; bd.color = hexc("#fff4e0")[:3]; bdo = bpy.data.objects.new("bake door", bd); sc.collection.objects.link(bdo); bdo.location = (BX - 3.2, (DX0 + DX1) / 2, 1.6); bdo.rotation_euler = (0, math.radians(70), 0)
    bf = bpy.data.lights.new("bake fill", "AREA"); bf.energy = 140; bf.size = 3.0; bf.color = hexc("#ffe8d0")[:3]; bfo = bpy.data.objects.new("bake fill", bf); sc.collection.objects.link(bfo); bfo.location = (BX, BY - 1.6, 2.8)
    # -- the street at y = 0: packed earth with a gutter; gable-fronted, jettied, timber-framed houses on both sides; St Paul's far down it; the city gate behind --
    SX, SY = 200.0, 0.0
    box("street ground", SX - 45, SX + 90, SY - 12, SY + 12, -0.06, 0.0, EARTH, "floor"); box("street gutter", SX - 45, SX + 90, SY - 0.18, SY + 0.18, -0.059, 0.002, flat("gutter", "#4a3c2c", 0.4), "floor")
    TINTS = ["#efe6d2", "#e8dcc0", "#f2ece0", "#e2d2b4", "#ece0c8", "#e6d6bc"]
    def house(name, x0, x1, side, shop=False, depth=7.0):
        y0 = SY + side * 4.2; yb = y0 + side * depth; m = plaster(rb.choice(TINTS)); n_up = rb.choice([1, 2, 2]); h1 = rb.uniform(2.7, 3.1); z = h1; jet = 0.0; t = 0.11
        box(name + " ground", x0, x1, min(y0, yb), max(y0, yb), 0.0, h1, m, "wall")
        def fb(nm, a, b, yy, z0, z1): box(f"{name} {nm}", a, b, min(yy, yy - side * 0.07), max(yy, yy - side * 0.07), z0, z1, BEAM, "wall")
        fy = y0 - side * 0.01; fb("sill", x0, x1, fy, 0.0, 0.2); fb("plate", x0, x1, fy, h1 - 0.2, h1); fb("post l", x0, x0 + 0.18, fy, 0.0, h1); fb("post r", x1 - 0.18, x1, fy, 0.0, h1)
        if shop:
            box(name + " shop", x0 + 0.5, x1 - 0.5, min(fy, fy - side * 0.03), max(fy, fy - side * 0.03), 0.95, h1 - 0.35, GLASS, "wall"); box(name + " counter", x0 + 0.4, x1 - 0.4, min(fy, fy - side * 0.55), max(fy, fy - side * 0.55), 0.85, 0.95, SHUT, "prop")
            box(name + " pentice", x0 + 0.2, x1 - 0.2, min(fy, fy - side * 0.8), max(fy, fy - side * 0.8), h1 - 0.3, h1 - 0.22, SHUT, "wall")
        else:
            xd = rb.uniform(x0 + 0.6, x1 - 1.6); box(name + " door", xd, xd + 1.0, min(fy, fy - side * 0.03), max(fy, fy - side * 0.03), 0.0, 2.1, SHUT, "wall")
        for k in range(n_up):
            jet += 0.45; yj = y0 - side * jet; h = rb.uniform(2.4, 2.8); box(f"{name} up{k}", x0, x1, min(yj, yb), max(yj, yb), z, z + h, m, "wall")
            fu = yj - side * 0.01; fb(f"jetty{k}", x0, x1, fu, z, z + 0.2); fb(f"head{k}", x0, x1, fu, z + h - 0.16, z + h)
            nb = max(2, int((x1 - x0) / 1.0))
            for b in range(nb + 1):
                xx = x0 + (x1 - x0) * b / nb; fb(f"stud{k}_{b}", xx - t / 2, xx + t / 2, fu, z, z + h)
            for b in range(nb):
                if b % 2 == 0 and b + 1 <= nb:
                    xa = x0 + (x1 - x0) * (b + 0.2) / nb; xb2 = x0 + (x1 - x0) * (b + 0.8) / nb; box(f"{name} win{k}_{b}", xa, xb2, min(fu, fu - side * 0.04), max(fu, fu - side * 0.04), z + 0.75, z + 1.65, GLASS, "wall")
                else:      # (a brace across the bay)
                    xa = x0 + (x1 - x0) * b / nb; xb2 = x0 + (x1 - x0) * (b + 1) / nb; L = math.hypot(xb2 - xa, h); bpy.ops.mesh.primitive_cube_add(size=1, location=((xa + xb2) / 2, fu - side * 0.035, z + h / 2)); br = bpy.context.active_object; br.name = f"{name} brace{k}_{b}"; br.scale = (L, 0.07, t); br.rotation_euler = (0, -math.atan2(h, xb2 - xa), 0); br.data.materials.append(BEAM); OBJ[br.name] = "wall"
            z += h
        rh = (x1 - x0) * rb.uniform(0.55, 0.75); prism(name + " roof", x0 - 0.15, x1 + 0.15, min(yj, yb) - (0.25 if side > 0 else 0), max(yj, yb) + (0.25 if side < 0 else 0), z, z + rh, flat(f"tile{rb.randrange(9)}", rb.choice(["#7a3a2a", "#6a4232", "#5a4a44", "#7a4a34"]), 0.8), m)
        fb("gable post", (x0 + x1) / 2 - t / 2, (x0 + x1) / 2 + t / 2, yj - side * 0.26, z, z + rh * 0.9); fb("collar", x0 + (x1 - x0) * 0.25, x1 - (x1 - x0) * 0.25, yj - side * 0.26, z + rh * 0.45, z + rh * 0.45 + t)
    for side in (-1, 1):
        x = SX - 40
        while x < SX + 62:
            w = rb.uniform(4.2, 6.8)
            if not (side == 1 and SX - 3.4 < x + w / 2 < SX + 3.4): house(f"house{side}_{int(x)}", x, x + w, side, shop=rb.random() < 0.35)
            x += w + (rb.uniform(0.9, 1.4) if rb.random() < 0.2 else rb.uniform(0.0, 0.15))
    house("bakery", SX - 3.0, SX + 3.0, 1, shop=True)      # (the bakery on the sunny side, its shop front open on the street)
    PX = SX + 85.0; PSTONE = flat("st pauls stone", "#cbbfa6", 0.85); box("st pauls nave", PX - 6, PX + 34, SY - 9, SY + 9, 0.0, 24.0, PSTONE, "town"); box("st pauls tower", PX - 7.5, PX + 7.5, SY - 7.5, SY + 7.5, 0.0, 46.0, PSTONE, "town")
    # (v4: stone detail, so the tower reads as a medieval church and not a slab: buttresses at its corners, tall dark lancet windows, a string course)
    for k, (dx, dy) in enumerate(((-7.5, -7.5), (7.5, -7.5), (-7.5, 7.5), (7.5, 7.5))): box(f"st pauls buttress{k}", PX + dx - 1.2, PX + dx + 1.2, SY + dy - 1.2, SY + dy + 1.2, 0.0, 40.0, flat("buttress stone", "#bfb39a", 0.85), "town")
    for k, z in enumerate((12.0, 28.0)):
        for j, yy in enumerate((-3.0, 1.0)): box(f"st pauls lancet{k}_{j}", PX - 7.6, PX - 7.5, SY + yy, SY + yy + 2.0, z, z + 9.0, GLASS, "town")
    for z in (22.0, 38.0): box(f"st pauls course{int(z)}", PX - 7.7, PX + 7.7, SY - 7.7, SY + 7.7, z, z + 0.5, flat("course stone", "#a89c84", 0.85), "town")
    for k, (dx, dy) in enumerate(((-7, -7), (7, -7), (-7, 7), (7, 7))): box(f"st pauls pinnacle{k}", PX + dx - 0.8, PX + dx + 0.8, SY + dy - 0.8, SY + dy + 0.8, 46.0, 50.0, STONE, "town")
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=6.0, depth=64, location=(PX, SY, 46 + 32)); sp = bpy.context.active_object; sp.name = "st pauls spire"; sp.data.materials.append(LEAD); OBJ["st pauls spire"] = "town"
    GX = SX - 42.0
    box("gate left", GX - 2.5, GX + 2.5, SY - 9.0, SY - 1.7, 0.0, 9.0, STONE, "wall"); box("gate right", GX - 2.5, GX + 2.5, SY + 1.7, SY + 9.0, 0.0, 9.0, STONE, "wall"); box("gate top", GX - 2.5, GX + 2.5, SY - 1.7, SY + 1.7, 4.2, 9.0, STONE, "wall")
    for k, yy in enumerate((-8.0, -5.0, -2.0, 1.0, 4.0, 7.0)): box(f"gate merlon{k}", GX - 2.5, GX + 2.5, SY + yy, SY + yy + 1.2, 9.0, 9.9, STONE, "wall")
    box("gate floor", GX - 2.5, GX + 2.5, SY - 1.7, SY + 1.7, -0.02, 0.0, flat("gate earth", "#6e5a44", 0.95), "floor")      # (v4: the arch's own earth floor)
    box("outside ground", GX - 400, GX - 2.5, SY - 300, SY + 40, -0.1, -0.02, flat("fields", "#7a8a4a", 0.9), "floor")
    for k in range(6):
        tx, ty = GX - rb.uniform(15, 60), SY + rb.uniform(-25, 25); cyl(f"tree trunk{k}", tx, ty, 0.0, 2.5, 0.25, BEAM); bpy.ops.mesh.primitive_ico_sphere_add(radius=rb.uniform(2.2, 3.4), location=(tx, ty, 4.2)); tr = bpy.context.active_object; tr.name = f"tree{k}"; tr.data.materials.append(flat("leaves", "#4a6a32", 0.9)); OBJ[f"tree{k}"] = "town"
BK_OBJS = set(bpy.data.objects.keys()) - BK_BEFORE      # (Short 3's own objects: its shots render only these)
# ---- Short 4 (Castle Itter, Tyrol, 4-5 May 1945; src/videos/itterEmu): the castle on its grassy mound (curtain walls with a crenellated walk,
#  the gatehouse with an arched passage and a stone terrace on top, the white keep with a tiled roof, a round tower), the meadow, the road up,
#  the conifer treeline, snowy peaks all round; the great hall's interior; a little Tyrolean square for Kufstein. Our own boxes, the same parts
#  and stone as the bakers' gate. Only its own objects render in its shots ----
ITTER = "itter" in SPEC_DIR.replace("\\", "/")
IT_BEFORE = set(bpy.data.objects.keys())
if ITTER:
    import random, bmesh; ri = random.Random(1945)
    def into_base(m, make):      # (insert a node between a material's base colour source and the BSDF: make(nodes, links, src_socket) -> new socket)
        nt = m.node_tree; b = nt.nodes["Principled BSDF"]; lk = [l for l in nt.links if l.to_socket == b.inputs["Base Color"]]
        if lk: src = lk[0].from_socket; nt.links.remove(lk[0])
        else: rgb = nt.nodes.new("ShaderNodeRGB"); rgb.outputs[0].default_value = tuple(b.inputs["Base Color"].default_value); src = rgb.outputs[0]
        nt.links.new(make(nt.nodes, nt.links, src), b.inputs["Base Color"]); return m
    def vary(m, sc_, c1, c2):      # (large soft patches: the colour multiplied by a noise between c1 and c2, so a big surface is not one flat tone)
        def mk(n, L, src):
            nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = sc_; nz.inputs["Detail"].default_value = 3.0; rp = n.new("ShaderNodeValToRGB"); rp.color_ramp.elements[0].color = hexc(c1); rp.color_ramp.elements[1].color = hexc(c2)
            L.new(nz.outputs["Fac"], rp.inputs["Fac"]); mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1.0; L.new(src, mx.inputs[6]); L.new(rp.outputs["Color"], mx.inputs[7]); return mx.outputs[2]
        return into_base(m, mk)
    def haze(m, near, far, amt, col):      # (aerial haze: the colour fades toward the sky's pale blue with the distance from the camera)
        def mk(n, L, src):
            cd = n.new("ShaderNodeCameraData"); mr = n.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = near; mr.inputs["From Max"].default_value = far; mr.inputs["To Min"].default_value = 0.0; mr.inputs["To Max"].default_value = amt; mr.clamp = True
            L.new(cd.outputs["View Z Depth"], mr.inputs["Value"]); mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; L.new(mr.outputs["Result"], mx.inputs["Factor"]); L.new(src, mx.inputs[6]); mx.inputs[7].default_value = hexc(col); return mx.outputs[2]
        return into_base(m, mk)
    ISTONE = vary(pbr("castle_wall_slates", 0.55, "#e8e4dc"), 0.3, "#c8c4bc", "#ffffff"); IPLAST = pbr("plastered_stone_wall", 0.35, "#f4efe4"); IEARTH = pbr("rocky_trail", 0.3, "#c8b89c"); IFLOOR = pbr("rock_tile_floor", 0.6, "#f0cca4")
    IPLANK = pbr("dark_wooden_planks", 0.7); GRASS = haze(vary(pbr("aerial_grass_rock", 0.06, "#d8e8b0"), 0.03, "#9aa878", "#ffffff"), 80, 900, 0.35, "#b8cbd8")
    def no_bounce(m):      # (the meadow lights nothing indoors: to diffuse bounces it is a plain grey, so the hall's floor takes no green)
        nt = m.node_tree; out = nt.nodes["Material Output"]; b = nt.nodes["Principled BSDF"]; gr = nt.nodes.new("ShaderNodeBsdfDiffuse"); gr.inputs["Color"].default_value = hexc("#8a8a84"); lp = nt.nodes.new("ShaderNodeLightPath"); mx = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(lp.outputs["Is Diffuse Ray"], mx.inputs["Fac"]); nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(gr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs["Surface"]); return m
    no_bounce(GRASS); TILE = pbr("clay_roof_tiles_02", 0.5, "#c88a70"); IGLASS = flat("itter pane", "#2a2c30", 0.35)
    PINE = haze(vary(flat("pine", "#2f4c2c", 0.9), 0.6, "#8a9a80", "#ffffff"), 80, 600, 0.5, "#a9bfcf"); PINE2 = haze(flat("pine dark", "#24402a", 0.9), 80, 600, 0.5, "#a9bfcf")
    ROCK = haze(pbr("rock_face_03", 0.04, "#8c8882"), 600, 2400, 0.68, "#9fb4c8"); SNOW = haze(flat("itter snow", "#f6f8fa", 0.6), 600, 2400, 0.3, "#dfe8f0"); BEAMI = flat("itter beam", "#3a2a1e", 0.8)
    WOODR = pbr("rough_wood", 0.6, "#9a8064"); WARM = flat("itter lit pane", "#2a1e14", 0.4, emit="#b07040", estr=0.28)
    def quads(name, verts, faces, mat, kind="wall"):
        me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.data.materials.append(mat); OBJ[name] = kind; return o
    def gable(name, x0, x1, y0, y1, zb, zt, mat, ridge_x=True):      # (a pitched roof over a box: the ridge along x or along y)
        if ridge_x: ym = (y0 + y1) / 2; v = [(x0, y0, zb), (x1, y0, zb), (x1, ym, zt), (x0, ym, zt), (x0, y1, zb), (x1, y1, zb)]
        else: xm = (x0 + x1) / 2; v = [(x0, y0, zb), (x0, y1, zb), (xm, y1, zt), (xm, y0, zt), (x1, y0, zb), (x1, y1, zb)]
        return quads(name, v, [(0, 1, 2, 3), (4, 5, 2, 3), (0, 3, 4), (1, 2, 5)], mat)
    def cone(name, x, y, z0, z1, r, mat, verts=24, rotz=0.0):
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=0.0, depth=z1 - z0, location=(x, y, (z0 + z1) / 2)); o = bpy.context.active_object; o.name = name; o.rotation_euler = (0, 0, rotz); o.data.materials.append(mat); OBJ[name] = "wall"; return o
    def cut(o, cutter):      # (a boolean difference, applied; the cutter removed)
        m = o.modifiers.new("cut", "BOOLEAN"); m.operation = "DIFFERENCE"; m.object = cutter; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="cut"); bpy.data.objects.remove(cutter, do_unlink=True)
    CX, CY, Z0 = 500.0, 0.0, 8.0
    # the meadow and the mound (top at Z0 under the castle)
    box("itter meadow", -1200, 2200, -1800, 1800, -0.1, 0.0, GRASS, "floor")
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=1.0, location=(CX, CY, -6.0)); mo = bpy.context.active_object; mo.name = "itter mound"; mo.scale = (70, 60, 14); bpy.ops.object.transform_apply(scale=True); mo.data.materials.append(GRASS); OBJ["itter mound"] = "floor"
    def moundZ(x, y): u = 1 - ((x - CX) / 70) ** 2 - ((y - CY) / 60) ** 2; return max(0.0, -6 + 14 * math.sqrt(max(0.0, u)))
    # the road: from the gate west down the mound and across the meadow, following the ground
    xs = [487 - 2.0 * k for k in range(60)]; v = []; f = []
    for k, x in enumerate(xs): yy = 0.0 if x > 440 else (x - 440) * 0.25; v += [(x, yy - 2.2, moundZ(x, yy - 2.2) + 0.06), (x, yy + 2.2, moundZ(x, yy + 2.2) + 0.06)]
    for k in range(len(xs) - 1): f.append((2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2))
    quads("itter road", v, f, IEARTH, "floor")
    # the courtyard and the curtain walls (2 m thick, the walk on top at Z0 + 7, a parapet of merlons on the outer edge)
    box("itter yard", 486, 514, -11, 11, Z0 - 2.0, Z0, IEARTH, "floor"); box("itter footing", 484, 516, -13, 13, Z0 - 6.0, Z0 - 1.0, ISTONE, "wall")
    WT = Z0 + 7.0
    for nm, a in (("w", (485, 487, -12, -2)), ("w2", (485, 487, 2, 12)), ("e", (513, 515, -12, 12)), ("n", (485, 515, 10, 12)), ("s", (485, 515, -12, -10))): box(f"itter wall {nm}", a[0], a[1], a[2], a[3], Z0 - 1.0, WT, ISTONE, "wall")
    def parapet(nm, x0, x1, y0, y1, z, along_x):
        box(f"itter parapet {nm}", x0, x1, y0, y1, z, z + 1.0, ISTONE, "wall")
        n = int(((x1 - x0) if along_x else (y1 - y0)) / 2.0)
        for k in range(n):
            if along_x: box(f"itter merlon {nm}{k}", x0 + 2.0 * k + 0.2, x0 + 2.0 * k + 1.2, y0, y1, z + 1.0, z + 1.75, ISTONE, "wall")
            else: box(f"itter merlon {nm}{k}", x0, x1, y0 + 2.0 * k + 0.2, y0 + 2.0 * k + 1.2, z + 1.0, z + 1.75, ISTONE, "wall")
    parapet("w", 484.6, 485.2, -12, 12, WT, False);
    for k, (ya, yb) in enumerate(((-8.8, -8.65), (-7.95, -7.8), (-10.8, -10.65), (-9.95, -9.8))): box(f"itter jamb{k}", 484.6, 485.2, ya, yb, WT + 1.0, WT + 1.75, ISTONE, "wall")      # (shot 1a/1b: the two embrasures narrowed to 0.7 m, so the merlons frame each man close) parapet("e", 514.8, 515.4, -12, 12, WT, False); parapet("n", 485, 515, 11.8, 12.4, WT, True); parapet("s", 485, 515, -12.4, -11.8, WT, True)
    # the gatehouse over the west wall: an arched passage through it, a stone terrace with merlons on top
    gh = box("itter gatehouse", 482.5, 489.5, -4.5, 4.5, Z0 - 1.0, Z0 + 11.0, ISTONE, "wall")
    c1 = box("itter cut a", 480, 492, -2.0, 2.0, Z0 - 0.5, Z0 + 3.2, ISTONE); cut(gh, c1)
    bpy.ops.mesh.primitive_cylinder_add(radius=2.0, depth=12, location=(486, 0, Z0 + 3.2), rotation=(0, math.pi / 2, 0), vertices=32); c2 = bpy.context.active_object; cut(gh, c2)
    parapet("gw", 482.0, 482.6, -4.5, 4.5, Z0 + 11.0, False); parapet("gn", 482.5, 489.5, 4.0, 4.6, Z0 + 11.0, True); parapet("gs", 482.5, 489.5, -4.6, -4.0, Z0 + 11.0, True)
    for k, sd in enumerate((-1, 1)): box(f"itter gate leaf{k}", 487.3, 489.2, sd * 1.97 - 0.12, sd * 1.97 + 0.12, Z0, Z0 + 3.2, IPLANK, "prop")      # (the gate's two leaves, swung open flat against the passage walls)
    # the keep: white plaster, a steep tiled roof, rows of dark windows on its west face (the hall window lower centre, larger)
    box("itter keep", 499, 512, -8, 8, Z0 - 1.0, Z0 + 14.0, IPLAST, "wall"); gable("itter keep roof", 498.5, 512.5, -8.5, 8.5, Z0 + 14.0, Z0 + 20.0, TILE, ridge_x=False)
    for r, zz in enumerate((Z0 + 4.0, Z0 + 8.0, Z0 + 11.5)):
        for c, yy in enumerate((-5.5, -1.8, 1.8, 5.5)):
            if r == 0 and c in (1, 2): continue
            box(f"itter win{r}{c}", 498.9, 499.05, yy - 0.6, yy + 0.6, zz - 0.9, zz + 0.9, IGLASS, "prop")
    box("itter hall window", 498.9, 499.05, -1.4, 1.4, Z0 + 2.6, Z0 + 5.4, WARM, "prop"); box("itter hall frame t", 498.7, 499.0, -1.7, 1.7, Z0 + 5.4, Z0 + 5.75, ISTONE, "wall"); box("itter hall frame l", 498.7, 499.0, -1.7, -1.4, Z0 + 2.6, Z0 + 5.4, ISTONE, "wall"); box("itter hall frame r", 498.7, 499.0, 1.4, 1.7, Z0 + 2.6, Z0 + 5.4, ISTONE, "wall"); box("itter hall sill", 498.4, 499.0, -1.6, 1.6, Z0 + 2.45, Z0 + 2.6, ISTONE, "wall"); box("itter hall mull v", 498.85, 498.9, -0.04, 0.04, Z0 + 2.6, Z0 + 5.4, BEAMI, "prop"); box("itter hall mull h", 498.85, 498.9, -1.4, 1.4, Z0 + 4.55, Z0 + 4.63, BEAMI, "prop")
    # the round tower at the north-east corner
    cyl("itter tower", 513.5, 10.5, Z0 - 1.0, Z0 + 19.0, 3.6, ISTONE); OBJ["itter tower"] = "wall"; cone("itter tower roof", 513.5, 10.5, Z0 + 19.0, Z0 + 26.0, 4.2, TILE)
    for k, zz in enumerate((Z0 + 9.0, Z0 + 14.0)): box(f"itter slit{k}", 509.8, 510.0, 9.9, 10.4, zz, zz + 1.4, IGLASS, "prop")
    # the conifer treeline across the meadow to the west and south, and the peaks all round (snow on top)
    for k in range(70):
        tx = 372 + ri.uniform(-10, 10) if k < 45 else ri.uniform(380, 470); ty = ri.uniform(-90, 90) if k < 45 else ri.choice((-1, 1)) * ri.uniform(70, 110); h = ri.uniform(9, 15)
        cyl(f"itter trunk{k}", tx, ty, 0.0, 2.2, 0.3, BEAMI)
        for t in range(5): zb = 1.4 + t * h * 0.17; cone(f"itter pine{k}_{t}", tx, ty, zb, zb + h * 0.36, h * 0.32 * (1 - 0.17 * t), PINE if (k + t) % 2 else PINE2, 11, ri.uniform(0, 3))      # (five tiers of branches, each narrower)
    for k, (mx, my, mr, mh) in enumerate([(CX + ri.uniform(1550, 1900) * math.cos(th), CY + ri.uniform(1550, 1900) * math.sin(th), ri.uniform(520, 680), ri.uniform(330, 450)) for th in [math.radians(10 * q + ri.uniform(-4, 4)) for q in range(36)]]):      # (a range of peaks all round, far off, overlapping)
        rz = ri.uniform(0, 3); pk = cone(f"itter peak{k}", mx, my, -5.0, mh, mr, ROCK, 9, rz)
        bpy.context.view_layer.objects.active = pk; bpy.ops.object.shade_smooth(); sm = pk.modifiers.new("sub", "SUBSURF"); sm.levels = 3; sm.render_levels = 3; sm.subdivision_type = "SIMPLE"      # (ridges and gullies: the cone subdivided and displaced by a cloud noise)
        tx_ = bpy.data.textures.new(f"ridge{k}", "CLOUDS"); tx_.noise_scale = 0.35; tx_.noise_depth = 3; dm = pk.modifiers.new("disp", "DISPLACE"); dm.texture = tx_; dm.strength = mh * 0.16; dm.texture_coords = "GLOBAL"
        cone(f"itter forest{k}", mx, my, -5.0, mh * 0.35, mr * 1.02, haze(flat("far forest", "#30482e", 0.95), 300, 1600, 0.55, "#a9bfcf"), 9, rz); cone(f"itter snow{k}", mx, my, mh * 0.66, mh + 6.0, mr * 0.36 + 1.0, SNOW, 9, rz)
    # the great hall's interior, built apart at (600, 0): plank floor, stone walls, a tall window in the back (west) wall, beams, a long table
    HX, HY = 600.0, 0.0
    box("itter hall floor", HX - 6, HX + 6, HY - 5, HY + 5, -0.1, 0.0, IFLOOR, "floor")
    box("itter hall back a", HX - 6.4, HX - 6.0, HY - 5, HY - 1.2, 0.0, 5.0, ISTONE, "wall"); box("itter hall back b", HX - 6.4, HX - 6.0, HY + 1.2, HY + 5, 0.0, 5.0, ISTONE, "wall")
    box("itter hall back c", HX - 6.4, HX - 6.0, HY - 1.2, HY + 1.2, 0.0, 1.0, ISTONE, "wall"); box("itter hall back d", HX - 6.4, HX - 6.0, HY - 1.2, HY + 1.2, 3.6, 5.0, ISTONE, "wall")
    box("itter hall sill in", HX - 6.0, HX - 5.7, HY - 1.3, HY + 1.3, 0.92, 1.0, ISTONE, "wall")
    for k, yy in enumerate((-0.4, 0.4)): box(f"itter hall mullion{k}", HX - 6.25, HX - 6.15, yy - 0.05, yy + 0.05, 1.0, 3.6, BEAMI, "prop")
    box("itter hall left", HX - 6.4, HX + 6, HY - 5.4, HY - 5.0, 0.0, 5.0, ISTONE, "wall"); box("itter hall right", HX - 6.4, HX + 6, HY + 5.0, HY + 5.4, 0.0, 5.0, ISTONE, "wall")
    box("itter hall ceiling", HX - 6.4, HX + 6, HY - 5.4, HY + 5.4, 5.0, 5.3, IPLANK, "wall")
    for k in range(5): box(f"itter hall beam{k}", HX - 6.0 + 2.6 * k, HX - 5.7 + 2.6 * k, HY - 5.0, HY + 5.0, 4.7, 5.0, BEAMI, "wall")
    box("itter hall door", HX - 3.0, HX - 1.8, HY + 4.95, HY + 5.0, 0.0, 2.3, IPLANK, "prop"); box("itter tapestry", HX - 0.5, HX + 2.5, HY - 4.98, HY - 4.95, 1.4, 3.8, flat("tapestry", "#7a2a2a", 0.95), "prop")
    box("itter hall table", HX - 1.0, HX + 2.5, HY - 0.6, HY + 0.6, 0.72, 0.8, IPLANK, "prop")
    for k, (dx, dy) in enumerate(((-0.9, -0.5), (2.4, -0.5), (-0.9, 0.5), (2.4, 0.5))): box(f"itter table leg{k}", HX + dx - 0.05, HX + dx + 0.05, HY + dy - 0.05, HY + dy + 0.05, 0.0, 0.72, BEAMI, "prop")
    hl = bpy.data.lights.new("itter hall fill", "AREA"); hl.energy = 900; hl.size = 3.0; hl.color = (1.0, 0.95, 0.88); ho = bpy.data.objects.new("itter hall fill", hl); sc.collection.objects.link(ho); ho.location = (HX - 5.5, HY, 2.4); ho.rotation_euler = (0, math.radians(-90), 0)
    # Kufstein's square at (700, 120): cobbles, plastered Tyrolean houses with pitched roofs and painted shutters, a church tower
    KX, KY = 700.0, 120.0; box("kufstein square", KX - 40, KX + 40, KY - 40, KY + 45, -0.05, 0.02, pbr("cobblestone_square", 0.4), "floor")
    KCOL = ["#efe2c4", "#e9d2b0", "#d9e2df", "#f2e6d8", "#e8c9b8", "#dfe6cf"]
    for k in range(8):
        side = (k % 2) * 2 - 1; x0 = KX - 26 + 13 * (k // 2); y0 = KY + side * 14; d = 9.0; hgt = ri.uniform(9, 12); col = KCOL[k % len(KCOL)]
        ya, yb = (y0, y0 + side * d) if side > 0 else (y0 + side * d, y0); ya, yb = min(ya, yb), max(ya, yb)
        box(f"kuf house{k}", x0, x0 + 11.5, ya, yb, 0.0, hgt, vary(pbr("plastered_wall_02", 0.4, col), 0.2, "#d8d2c8", "#ffffff"), "town"); gable(f"kuf roof{k}", x0 - 0.4, x0 + 11.9, ya - 0.4, yb + 0.4, hgt, hgt + 4.5, TILE, ridge_x=True)
        face = ya - 0.02 if side > 0 else yb + 0.02
        for r in range(2):
            for c in range(3):
                wx = x0 + 2.0 + 3.6 * c; wz = 3.2 + 3.4 * r; box(f"kuf win{k}{r}{c}", wx, wx + 1.2, face - 0.05, face + 0.05, wz, wz + 1.6, IGLASS, "prop")
                box(f"kuf shut{k}{r}{c}", wx - 0.5, wx - 0.05, face - 0.06, face + 0.06, wz, wz + 1.6, flat("kuf shutter", "#3e6a3a", 0.8), "prop")
    box("kuf church", KX + 30, KX + 36, KY - 3, KY + 3, 0.0, 21.0, pbr("plastered_wall_02", 0.4, "#f2ecdf"), "town"); box("kuf church cornice", KX + 29.7, KX + 36.3, KY - 3.3, KY + 3.3, 21.0, 21.6, ISTONE, "town")
if ITTER:
    def inst(asset, places):      # (one import, then linked copies: the same mesh, each placed, turned and scaled)
        src = imp(asset, places[0][:3], places[0][3], places[0][4]); out = [src]
        for (x, y, z, rz, sc_) in places[1:]:
            c = src.copy(); sc.collection.objects.link(c); c.location = (x, y, z); c.rotation_euler = (0, 0, rz); c.scale = (sc_, sc_, sc_); out.append(c)
            for ch in src.children: cc = ch.copy(); sc.collection.objects.link(cc); cc.parent = c
        return out
    stones = [(ri.uniform(400, 470), ri.choice((-1, 1)) * ri.uniform(6, 60), 0.0, ri.uniform(0, 6.3), ri.uniform(0.8, 2.2)) for _ in range(18)]
    stones = [(x, y, moundZ(x, y), r, sc_) for (x, y, _, r, sc_) in stones]
    inst("boulder_01", stones[:9]); inst("rock_09", stones[9:])
    for k, x in enumerate([486 - 2.6 * q for q in range(22)]):      # (a split-rail fence along the road's south side, following the ground)
        yy = (0.0 if x > 440 else (x - 440) * 0.25) - 3.4; z = moundZ(x, yy); cyl(f"itter post{k}", x, yy, z, z + 1.2, 0.07, WOODR); OBJ[f"itter post{k}"] = "prop"
        if k:
            px, pz = x + 2.6, moundZ(x + 2.6, yy)
            for hh in (0.45, 0.95):
                bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=2.7, location=((x + px) / 2, yy, (z + pz) / 2 + hh), vertices=8); r = bpy.context.active_object; r.name = f"itter rail{k}_{hh}"
                r.rotation_euler = (0, math.pi / 2 - math.atan2(pz - z, 2.6), 0); r.data.materials.append(WOODR); OBJ[r.name] = "prop"
    inst("lantern_chandelier_01", [(HX + 0.5, HY, 3.3, 0.0, 1.6)]); inst("fancy_picture_frame_01", [(HX + 4.0, HY - 4.9, 1.9, 0.0, 2.2)])
    TILEG = flat("stove tiles", "#3f6a52", 0.25); box("itter stove", HX + 3.2, HX + 4.6, HY + 3.4, HY + 4.9, 0.0, 2.2, TILEG, "prop"); box("itter stove cap", HX + 3.1, HX + 4.7, HY + 3.3, HY + 5.0, 2.2, 2.4, ISTONE, "prop")
    for r_ in range(5):
        for c_ in range(3): box(f"itter stove line{r_}{c_}", HX + 3.19, HX + 3.21, HY + 3.4 + 0.5 * c_, HY + 3.42 + 0.5 * c_, 0.0, 2.2, flat("stove grout", "#2a3a30", 0.6), "prop")
    cl = bpy.data.lights.new("itter chandelier", "POINT"); cl.energy = 380; cl.color = (1.0, 0.78, 0.5); clo = bpy.data.objects.new("itter chandelier", cl); sc.collection.objects.link(clo); clo.location = (HX + 0.5, HY, 2.9)
    wl_ = bpy.data.lights.new("itter hall window glow", "AREA"); wl_.energy = 260; wl_.size = 2.4; wl_.color = (1.0, 0.8, 0.55); wo_ = bpy.data.objects.new("itter hall window glow", wl_); sc.collection.objects.link(wo_); wo_.location = (497.6, 0.0, Z0 + 4.0); wo_.rotation_euler = (0, math.radians(-90), 0)
    for k in range(8, 14):      # (Kufstein: a second row of houses at the square's far end)
        x0 = KX - 34 + 11 * (k - 8); hgt = ri.uniform(9, 12); col = KCOL[k % len(KCOL)]
        box(f"kuf house{k}", x0, x0 + 10.0, KY + 32, KY + 41, 0.0, hgt, vary(pbr("plastered_wall_02", 0.4, col), 0.2, "#d8d2c8", "#ffffff"), "town"); gable(f"kuf roof{k}", x0 - 0.4, x0 + 10.4, KY + 31.6, KY + 41.4, hgt, hgt + 4.0, TILE, ridge_x=True)
        for c_ in range(2):
            wx = x0 + 2.0 + 4.0 * c_
            for r_ in range(2): box(f"kuf winb{k}{r_}{c_}", wx, wx + 1.2, KY + 31.95, KY + 32.05, 3.2 + 3.4 * r_, 4.8 + 3.4 * r_, IGLASS, "prop"); box(f"kuf shutb{k}{r_}{c_}", wx - 0.5, wx - 0.05, KY + 31.94, KY + 32.06, 3.2 + 3.4 * r_, 4.8 + 3.4 * r_, flat("kuf shutter", "#3e6a3a", 0.8), "prop")
    cyl("kuf well", KX - 2, KY + 2, 0.0, 0.9, 1.2, ISTONE); OBJ["kuf well"] = "prop"; cyl("kuf well water", KX - 2, KY + 2, 0.85, 0.9, 1.0, flat("well dark", "#1a2026", 0.2))
    for sx in (-1, 1): cyl(f"kuf well post{sx}", KX - 2 + sx * 1.0, KY + 2, 0.9, 2.6, 0.08, WOODR)
    gable("kuf well roof", KX - 3.3, KX - 0.7, KY + 0.6, KY + 3.4, 2.6, 3.4, TILE, ridge_x=True)
    box("kuf cart bed", KX + 6, KX + 9, KY - 8, KY - 6.6, 0.6, 0.9, WOODR, "prop")
    for wx_ in (KX + 6.6, KX + 8.4):
        for wy in (KY - 8.05, KY - 6.55): cyl(f"kuf wheel{wx_}{wy}", wx_, wy, 0.0, 0.1, 0.45, WOODR, (math.pi / 2, 0, 0)); bpy.context.active_object.location = (wx_, wy, 0.45)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=1.0, location=(KX + 33, KY, 24.6)); on = bpy.context.active_object; on.name = "kuf onion"; on.scale = (3.6, 3.6, 4.0); on.data.materials.append(flat("kuf onion green", "#3e5a4a", 0.5)); OBJ["kuf onion"] = "town"
    cone("kuf onion tip", KX + 33, KY, 28.0, 31.5, 0.9, flat("kuf onion green", "#3e5a4a", 0.5), 8)
    for k, zz in enumerate((17.5, 19.0)):
        for fy in (-3.02, 3.02): box(f"kuf belfry{k}{fy}", KX + 31.8, KX + 34.2, KY + fy - 0.03, KY + fy + 0.03, zz, zz + 1.6, IGLASS, "prop")
    bpy.ops.mesh.primitive_cylinder_add(radius=1.3, depth=0.1, location=(KX + 33, KY - 3.05, 14.5), rotation=(math.pi / 2, 0, 0), vertices=32); ck = bpy.context.active_object; ck.name = "kuf clock"; ck.data.materials.append(flat("clock face", "#f4efe2", 0.5)); OBJ["kuf clock"] = "prop"
    if LOOK == "night":      # (moonlight from the west on the castle's west walls and parapet, so stone and the falling stone read in the night shot)
        mf = bpy.data.lights.new("itter moon fill", "SUN"); mf.energy = 0.9; mf.color = hexc("#aac0ff")[:3]; mf.angle = math.radians(2); mfo = bpy.data.objects.new("itter moon fill", mf); sc.collection.objects.link(mfo); mfo.rotation_euler = Vector((0.85, 0.2, -0.5)).to_track_quat("-Z", "Y").to_euler()
if ITTER:      # (v8: the s11 cover rocks, each hiding an SS rifleman, and the pine stand on the mound's south flank in s20; both from shots.json, the film draws its clips from the same numbers)
    CROCK = pbr("rock_face_03", 0.5, "#d4cec4")      # (pale, so they read as rocks and not as holes in the moonlit s11)
    for k, cv in enumerate(RSPEC.get("covers", [])):
        x, y = cv["at"]; rx, ry, rz = cv["r"]; bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1.0, location=(x, y, moundZ(x, y) + 0.25)); o = bpy.context.active_object; o.name = f"itter cover{k}"; o.scale = (rx, ry, rz); bpy.ops.object.shade_smooth(); o.data.materials.append(CROCK); OBJ[o.name] = "prop"
    for k, (tx, ty, h) in enumerate(RSPEC.get("trees", [])):
        z0 = moundZ(tx, ty); cyl(f"itter s20 trunk{k}", tx, ty, z0, z0 + 2.2, 0.3, BEAMI)
        for t in range(5): zb = z0 + 1.4 + t * h * 0.17; cone(f"itter s20 pine{k}_{t}", tx, ty, zb, zb + h * 0.36, h * 0.32 * (1 - 0.17 * t), PINE if (k + t) % 2 else PINE2, 11, 0.4 * k + t)
IT_OBJS = set(bpy.data.objects.keys()) - IT_BEFORE      # (Short 4's own objects: its shots render only these)
# ---- The Pig War (batch 2, Short 1; src/videos/pigWar): San Juan Island 1859, built by pigwar_set.py only for its own spec; only its own objects render in its shots ----
PIGWAR = "pigWar" in SPEC_DIR.replace("\\", "/")
PW_BEFORE = set(bpy.data.objects.keys())
if PIGWAR: exec(open(os.path.join(HERE, "pigwar_set.py"), encoding="utf8").read(), globals())
PW_OBJS = set(bpy.data.objects.keys()) - PW_BEFORE
# ---- The Ghost Army (batch 2, Short 2; src/videos/ghostArmy): built by ghostarmy_set.py only for its own spec; only its own objects render in its shots ----
GHOST = "ghostArmy" in SPEC_DIR.replace("\\", "/"); GA_BEFORE = set(bpy.data.objects.keys())
if GHOST: exec(open(os.path.join(HERE, "ghostarmy_set.py"), encoding="utf8").read(), globals())
GA_OBJS = set(bpy.data.objects.keys()) - GA_BEFORE
# Mad Jack Churchill (batch 2, Short 4): the Pig War island and the Ghost Army world reused, with its own places added (madjack_set.py)
MADJACK = "madJack" in SPEC_DIR.replace("\\", "/"); MJ_BEFORE = set(bpy.data.objects.keys())
if MADJACK:
    for _f in ("pigwar_set.py", "ghostarmy_set.py", "madjack_set.py"): exec(open(os.path.join(HERE, _f), encoding="utf8").read(), globals())
MJ_OBJS = set(bpy.data.objects.keys()) - MJ_BEFORE
# the Night Witches (batch 2, Short 5): its own airfield, trench and hut, and our own biplane (nightwitches_set.py, po2.py)
NIGHTW = "nightWitches" in SPEC_DIR.replace("\\", "/"); NW_BEFORE = set(bpy.data.objects.keys())
if NIGHTW: exec(open(os.path.join(HERE, "nightwitches_set.py"), encoding="utf8").read(), globals())
NW_OBJS = set(bpy.data.objects.keys()) - NW_BEFORE
# Hannibal (batch 2, Short 6): our own Alps (hannibal_set.py)
HANNIBAL = "hannibal" in SPEC_DIR.replace("\\", "/"); HN_BEFORE = set(bpy.data.objects.keys())
if HANNIBAL: exec(open(os.path.join(HERE, "hannibal_set.py"), encoding="utf8").read(), globals())
HN_OBJS = set(bpy.data.objects.keys()) - HN_BEFORE
MARATHON = "marathon1904" in SPEC_DIR.replace("\\", "/"); M4_BEFORE = set(bpy.data.objects.keys())
if MARATHON: exec(open(os.path.join(HERE, "marathon_set.py"), encoding="utf8").read(), globals())
M4_OBJS = set(bpy.data.objects.keys()) - M4_BEFORE
EIFFEL = "eiffelEmu" in SPEC_DIR.replace("\\", "/"); E5_BEFORE = set(bpy.data.objects.keys())
if EIFFEL: exec(open(os.path.join(HERE, "eiffel_set.py"), encoding="utf8").read(), globals())
E5_OBJS = set(bpy.data.objects.keys()) - E5_BEFORE
ALCATRAZ = "alcatrazEmu" in SPEC_DIR.replace("\\", "/"); A6_BEFORE = set(bpy.data.objects.keys())
if ALCATRAZ: exec(open(os.path.join(HERE, "alcatraz_set.py"), encoding="utf8").read(), globals())
A6_OBJS = set(bpy.data.objects.keys()) - A6_BEFORE
MOONHOAX = "moonHoax" in SPEC_DIR.replace("\\", "/"); MH_BEFORE = set(bpy.data.objects.keys())
if MOONHOAX: exec(open(os.path.join(HERE, "moonhoax_set.py"), encoding="utf8").read(), globals())
MH_OBJS = set(bpy.data.objects.keys()) - MH_BEFORE
PRAGUE = "videos/prague1618" in SPEC_DIR.replace("\\", "/"); PG_BEFORE = set(bpy.data.objects.keys())
if PRAGUE: exec(open(os.path.join(HERE, "prague_set.py"), encoding="utf8").read(), globals())
PG_OBJS = set(bpy.data.objects.keys()) - PG_BEFORE
MINCEMEAT = "videos/mincemeat" in SPEC_DIR.replace("\\", "/"); MM_BEFORE = set(bpy.data.objects.keys())
if MINCEMEAT: exec(open(os.path.join(HERE, "mincemeat_set.py"), encoding="utf8").read(), globals())
MM_OBJS = set(bpy.data.objects.keys()) - MM_BEFORE
TULIP = "videos/tulipMania" in SPEC_DIR.replace("\\", "/"); TU_BEFORE = set(bpy.data.objects.keys())
if TULIP: exec(open(os.path.join(HERE, "tulip_set.py"), encoding="utf8").read(), globals())
TU_OBJS = set(bpy.data.objects.keys()) - TU_BEFORE
JENKINS = "videos/jenkinsEar" in SPEC_DIR.replace("\\", "/"); JK_BEFORE = set(bpy.data.objects.keys())
if JENKINS: exec(open(os.path.join(HERE, "jenkins_set.py"), encoding="utf8").read(), globals())
JK_OBJS = set(bpy.data.objects.keys()) - JK_BEFORE
TOLEDO = "videos/toledoWar" in SPEC_DIR.replace("\\", "/"); TW_BEFORE = set(bpy.data.objects.keys())
if TOLEDO: exec(open(os.path.join(HERE, "toledo_set.py"), encoding="utf8").read(), globals())
TW_OBJS = set(bpy.data.objects.keys()) - TW_BEFORE
LAMPS = []
BARREL_LAMP = (-0.34, -1.74, 0.9)      # (Roberts' lantern on the barrel, shots 1 and 21: the barrel's lid at 0.9 m; its pool offset toward the deck)
for k, xyz in enumerate(((-4.2, Y0), (-1.8, Y0), (1.2, Y0), (3.6, Y0), (-3.0, Y1), (0.0, Y1), (3.0, Y1), BARREL_LAMP)):      # the lanterns along both rails and on the barrel (night: lit)
    x, y = xyz[:2]; dz = (xyz[2] - 0.8) if len(xyz) > 2 else 0.0
    lr = imp("wooden_lantern_01", (x, y, 0.8 + dz), 0, 0.9); GLOWS = []
    if LOOK == "night":      # (the glass glows warm: lit, the lantern reads from across the deck)
        for o in lr.children_recursive:
            if o.type == "MESH":
                for ms in o.material_slots:
                    if ms.material and "glass" in ms.material.name and "glow" not in ms.material.name:
                        gm = ms.material.copy(); gm.name = ms.material.name + " glow"; b = gm.node_tree.nodes.get("Principled BSDF")
                        if b: b.inputs["Emission Color"].default_value = hexc("#ffb060"); b.inputs["Emission Strength"].default_value = 18.0; b.inputs["Alpha"].default_value = 1.0
                        ms.material = gm; GLOWS.append(gm)
    if LOOK == "night":
        L = bpy.data.lights.new(f"lantern{k}", "POINT"); L.energy = 260; L.color = (1.0, 0.58, 0.26); L.shadow_soft_size = 0.06; o = bpy.data.objects.new(f"lantern{k}", L); sc.collection.objects.link(o); o.location = (x, y + (0.02 if y < 0 else -0.02), 1.0 + dz)
        sp = bpy.data.lights.new(f"pool{k}", "SPOT"); sp.energy = 320; sp.color = (1.0, 0.6, 0.3); sp.spot_size = math.radians(120); sp.spot_blend = 0.9; sp.shadow_soft_size = 0.1
        so = bpy.data.objects.new(f"pool{k}", sp); sc.collection.objects.link(so); so.location = (x, y + (0.25 if y < 0 else -0.25), 0.95 + dz); so.rotation_euler = (0, 0, 0)      # (a warm pool of light on the deck and the rail under each lantern)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.045, location=(x, y, 0.98 + dz)); gl = bpy.context.active_object; gl.name = f"flame{k}"; gl.data.materials.append(flat(f"flame{k}", "#ffb060", emit="#ffa040", estr=40.0)); gl.visible_shadow = False
        LAMPS.append({"k": k, "lights": [L, sp], "flame": gl, "glows": GLOWS})      # (to put a lantern out for a shot's later plates: shots.json "lamps")
# the sea all round and the far horizon
sea = bpy.data.materials.new("sea"); sea.use_nodes = True; sn = sea.node_tree.nodes; sb = sn["Principled BSDF"]; sb.inputs["Base Color"].default_value = hexc("#0a1a2c" if LOOK == "night" else "#5a6a78" if LOOK == "dawn" else "#2c5f80"); sb.inputs["Roughness"].default_value = 0.12
nz = sn.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 18.0; bm = sn.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 0.25; sea.node_tree.links.new(nz.outputs["Fac"], bm.inputs["Height"]); sea.node_tree.links.new(bm.outputs["Normal"], sb.inputs["Normal"])
bpy.ops.mesh.primitive_plane_add(size=600, location=(0, 0, -1.4)); bpy.context.active_object.data.materials.append(sea); bpy.context.active_object.name = "sea"
# the light
if LOOK == "night":
    moon = bpy.data.lights.new("moon", "SUN"); moon.color = hexc("#9fb8ff")[:3]; moon.energy = 0.9; moon.angle = math.radians(1.0)
    mo = bpy.data.objects.new("moon", moon); sc.collection.objects.link(mo); mo.rotation_euler = (-MOON).to_track_quat("-Z", "Y").to_euler()
    bpy.ops.mesh.primitive_uv_sphere_add(radius=4, location=tuple(MOON)); m = bpy.context.active_object; m.name = "moon disc"; m.data.materials.append(flat("moonlight", "#f4eed8", emit="#f4eed8", estr=2.5)); m.visible_shadow = False
elif LOOK == "dawn":
    mist = bpy.data.materials.new("mist"); mist.use_nodes = True; mn = mist.node_tree.nodes; mn.remove(mn["Principled BSDF"]); vs = mn.new("ShaderNodeVolumePrincipled"); vs.inputs["Density"].default_value = 0.012; vs.inputs["Color"].default_value = hexc("#d6cfc8")
    mist.node_tree.links.new(vs.outputs[0], mn["Material Output"].inputs["Volume"]); bpy.ops.mesh.primitive_cube_add(size=1, location=(60, 0, 3)); mb = bpy.context.active_object; mb.name = "mist"; mb.scale = (100, 140, 10); mb.data.materials.append(mist)
    dawn = bpy.data.lights.new("dawn", "SUN"); dawn.color = hexc("#d9c8b8")[:3]; dawn.energy = 1.6; dawn.angle = math.radians(6)
    do = bpy.data.objects.new("dawn", dawn); sc.collection.objects.link(do); do.rotation_euler = Vector((-0.3, -1.0, -0.15)).to_track_quat("-Z", "Y").to_euler()
else:      # (day: a high spring sun from the south-west, warm white, crisp shadows; the sky's blue fills the shade)
    sun = bpy.data.lights.new("sun", "SUN"); sun.color = hexc("#fff1dc")[:3]; sun.energy = 4.2; sun.angle = math.radians(1.5)
    so = bpy.data.objects.new("sun", sun); sc.collection.objects.link(so); so.rotation_euler = Vector((-0.45, 0.35, -0.82)).to_track_quat("-Z", "Y").to_euler()
# a town across the water (Short 2's Charleston, May 1718), only for a shot that asks for one (shots.json "town": {"at": [x, y], "rot": deg,
#  "n": houses}): rows of plain houses with pitched roofs, a church tower with a spire and a low stone quay, our own boxes; built per shot and removed
TOWN_COLS = ["#efe8d8", "#e3c99a", "#d9a38a", "#c9c2b0", "#b9806a", "#f2efe6"]; ROOF_COLS = ["#5a4a44", "#7a3a2a", "#4a4a52"]
def build_town(T):
    import random; rng = random.Random(1718); made = []; cx, cy = T["at"]; ang = math.radians(T.get("rot", 0)); ux, uy = math.cos(ang), math.sin(ang); vx, vy = -uy, ux
    def put(o): made.append(o); OBJ[o.name.split(".")[0]] = "town"
    qw = T.get("len", 160)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(cx, cy, -0.4)); q = bpy.context.active_object; q.name = "quay"; q.location.z = -1.2; q.scale = (qw, 8, 2.4); q.rotation_euler = (0, 0, ang); q.data.materials.append(PLANK); put(q)      # (a wooden wharf)
    x = -qw / 2 + 4
    while x < qw / 2 - 4:
        w = rng.uniform(6, 10); h = rng.uniform(7, 15); d = rng.uniform(6, 9); back = rng.uniform(7, 22)
        px, py = cx + ux * x + vx * back, cy + uy * x + vy * back
        bpy.ops.mesh.primitive_cube_add(size=1, location=(px, py, h / 2)); b = bpy.context.active_object; b.name = "house"; b.scale = (w, d, h); b.rotation_euler = (0, 0, ang); b.data.materials.append(flat(f"wall{rng.randrange(9)}", rng.choice(TOWN_COLS), 0.85)); put(b)
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.71, depth=1, location=(px, py, h + 1.4)); r = bpy.context.active_object; r.name = "roof"; r.scale = (w * 1.02, d * 1.02, 2.8); r.rotation_euler = (0, 0, ang + math.pi / 4); r.data.materials.append(flat(f"roof{rng.randrange(9)}", rng.choice(ROOF_COLS), 0.8)); put(r)
        x += w + rng.uniform(0.3, 2.0)
    sx, sy = cx + vx * 16, cy + vy * 16
    bpy.ops.mesh.primitive_cube_add(size=1, location=(sx, sy, 11)); t = bpy.context.active_object; t.name = "tower"; t.scale = (5, 5, 22); t.data.materials.append(flat("tower", "#f2efe6", 0.85)); put(t)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=3.2, depth=12, location=(sx, sy, 22 + 6)); sp = bpy.context.active_object; sp.name = "spire"; sp.data.materials.append(flat("spire", "#4a4a52", 0.7)); put(sp)
    return made
# the look camera: from aft, port side, over the hatch toward the mast and the bell
camd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", camd); sc.collection.objects.link(cam); sc.camera = cam; camd.sensor_fit = "VERTICAL"; camd.sensor_height = 24.0; camd.lens = 18
if ITTER: camd.clip_end = 8000.0
if HANNIBAL: camd.clip_end = 20000.0      # (Hannibal: the far peaks)
if MARATHON: camd.clip_end = 5000.0      # (the 1904 marathon: the far hills)
if MOONHOAX: camd.clip_end = 4000.0      # (the Great Moon Hoax: the far peaks and the flat mountain)
if TULIP: camd.clip_end = 3000.0      # (the tulip mania: the far town)
if JENKINS: camd.clip_end = 12000.0      # (the War of Jenkins' Ear: the far clouds and the sea's horizon)
if TOLEDO: camd.clip_end = 5000.0      # (the Toledo War: the far clouds and the lake's far shore)
if MINCEMEAT: camd.clip_end = 9000.0      # (Operation Mincemeat: the far coasts and the moon)
if ALCATRAZ: camd.clip_end = 12000.0      # (Alcatraz 1962: the city across the bay 3 km off)
if EIFFEL: camd.clip_end = 8000.0      # (Eiffel 1925: the tower 1.6 km from the suite)
if NIGHTW: camd.clip_end = 50000.0      # (the Night Witches: the moon's disc 30 km off)
if PIGWAR or GHOST or MADJACK: camd.clip_end = 12000.0      # (the Pig War: the Olympic range 5 km off, Mount Baker 7 km)      # (Short 4: the far peaks lie 1.5-1.9 km off, past the default clip distance)
cam.location = (-5.2, -1.3, 1.6); tg = bpy.data.objects.new("tg", None); sc.collection.objects.link(tg); tg.location = (1.2, 0.5, 1.5)
c = cam.constraints.new("TRACK_TO"); c.target = tg; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"
def projection():
    dg = bpy.context.evaluated_depsgraph_get(); co = cam.evaluated_get(dg); Mw = co.matrix_world.inverted(); f = camd.lens / camd.sensor_height * H
    R = Mw.to_3x3(); tr = Mw.to_translation(); P = []
    for row in range(3):
        if row == 0: a = [f * R[0][j] - (W / 2) * R[2][j] for j in range(3)]; b = f * tr[0] - (W / 2) * tr[2]
        elif row == 1: a = [-f * R[1][j] - (H / 2) * R[2][j] for j in range(3)]; b = -f * tr[1] - (H / 2) * tr[2]
        else: a = [-R[2][j] for j in range(3)]; b = -tr[2]
        P.append(a + [b])
    return P, co.matrix_world.copy()
GRID = 20
def ray_map(Mwc):
    dg = bpy.context.evaluated_depsgraph_get(); f = camd.lens / camd.sensor_height * H
    origin = Mwc.to_translation(); R = Mwc.to_3x3(); fwd = -(R @ Vector((0, 0, 1)))
    nx, ny = W // GRID, H // GRID; depth = np.full((ny, nx), np.inf, np.float32); kind = np.zeros((ny, nx), np.uint8)
    kinds = sorted(set(OBJ.values())); kid = {k: i + 1 for i, k in enumerate(kinds)}
    for j in range(ny):
        for i in range(nx):
            px, py = (i + 0.5) * GRID, (j + 0.5) * GRID; d = R @ Vector(((px - W / 2) / f, -(py - H / 2) / f, -1.0)); d.normalize()
            hit, loc, nor, idx, ob, _ = sc.ray_cast(dg, origin, d)
            if hit: depth[j, i] = (loc - origin).dot(fwd); kind[j, i] = kid.get(OBJ.get(ob.name.split(".")[0], "prop"), 0)
    return depth, kind, kinds
if SHOTS_MODE:
    camd.dof.use_dof = False
    for shot in [q for q in RSPEC["shots"] if (WHICH == "all" or q["id"] in WHICH.split(",")) and q.get("light", "night") == LOOK]:
        C = shot["cam"]; cam.location = Vector(C["from"][0]); tg.location = Vector(C["at"]); camd.lens = C["lens"]; bpy.context.view_layer.update()
        n = int(math.floor((shot["t1"] - shot["t0"]) * RSPEC["fps"] + 0.5)); P, Mwc = projection(); t0 = time.time()
        camdir = os.path.join(ENGINE, SPEC_DIR, "cam"); os.makedirs(camdir, exist_ok=True); json.dump({"id": shot["id"], "frames": [P] * n}, open(os.path.join(camdir, shot["id"] + ".json"), "w"))
        if CAMS_ONLY or "plate" in shot: print("CAMS", shot["id"], flush=True); continue      # (a shot on another shot's plate: its camera only)
        outp = os.path.join(ENGINE, "public", PLATES, shot["id"]); outd = os.path.join(ENGINE, "out", PLATES, shot["id"]); os.makedirs(outp, exist_ok=True); os.makedirs(outd, exist_ok=True)
        dep, kin, kinds = ray_map(Mwc); np.savez_compressed(os.path.join(outd, "map.npz"), depth=np.stack([dep]), kind=np.stack([kin]), kinds=np.array(kinds))
        # (a shot's own changes to the set: "hide" objects the film draws itself (shot 2's bell rope, hauled), "dark" lanterns already out
        #  at its start (shot 2 opens with the barrel's lantern out: Roberts blew it out in shot 1))
        # (a shot's ships: shots.json "ships" [{"at": [x, y, z], "rot": deg, "s": scale}]: the captured prize alongside, the warship in the mist;
        #  imported for this shot and removed after it)
        shipObjs = build_town(shot["town"]) if "town" in shot else []
        for sp in shot.get("ships", []):
            before = set(sc.objects); imp("dutch_ship_medium", tuple(sp["at"]), sp.get("rot", 0), sp.get("s", 1.0)); shipObjs += [o for o in sc.objects if o not in before]
        hidden = [o for o in sc.objects if o.name.split(".")[0] in shot.get("hide", []) or any(h.endswith("*") and o.name.startswith(h[:-1]) for h in shot.get("hide", []))]      # (the Night Witches: "nw hero*" hides every part of the crew's biplane)
        def _near(o):      # (Short 3: box() bakes its place into the mesh, so judge by the world bounding box's centre; Short 2 keeps the origin test)
            if not BAKERS or o.type != "MESH": return o.matrix_world.translation.length < 30
            cs = [o.matrix_world @ Vector(c) for c in o.bound_box]; return (sum(cs, Vector()) / 8).length < 30
        if shot.get("no_ship"): hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and _near(o) and o not in shipObjs and o.name not in ("sea",)]
        if BAKERS: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in BK_OBJS and o not in hidden]
        if ITTER: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in IT_OBJS and o not in hidden]      # (Short 4: nothing of the ship or the other films' sets)      # (nothing of the ship or the office in the bakers' pictures)      # (the quay's view: our own ship's deck is not there)
        if PIGWAR: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in PW_OBJS and o not in hidden]
        if GHOST: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in GA_OBJS and o not in hidden]      # (the Ghost Army: nothing of the ship or the other films' sets)      # (the Pig War: nothing of the ship or the other films' sets)
        if MADJACK: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in MJ_OBJS and o not in hidden]
        if NIGHTW: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in NW_OBJS and o not in hidden]
        if MOONHOAX: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in MH_OBJS and o not in hidden]      # (the Great Moon Hoax: only its own places)
        if PRAGUE: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in PG_OBJS and o not in hidden]      # (the Defenestration of Prague: only its own places)
        if TULIP: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in TU_OBJS and o not in hidden]      # (the tulip mania: only its own places)
        if JENKINS: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in JK_OBJS and o not in hidden]      # (the War of Jenkins' Ear: only its own places)
        if TOLEDO: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in TW_OBJS and o not in hidden]      # (the Toledo War: only its own places)
        if MINCEMEAT: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in MM_OBJS and o not in hidden]      # (Operation Mincemeat: only its own places)
        if ALCATRAZ: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in A6_OBJS and o not in hidden]      # (Alcatraz 1962: only its own cell block, roof and bay)
        if EIFFEL: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in E5_OBJS and o not in hidden]      # (Eiffel 1925: only its own tower, roofs, suite and street)
        if MARATHON: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in M4_OBJS and o not in hidden]      # (the 1904 marathon: only its own road, orchard and stadium)
        if HANNIBAL: hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.name not in HN_OBJS and o not in hidden]      # (Hannibal: only its own Alps)      # (the Night Witches: only its own places)      # (Mad Jack: only the two reused worlds and its own places)
        for o in hidden: o.hide_render = True
        def lamps_out(ks):
            for lp in LAMPS:
                if lp["k"] in ks:
                    for L in lp["lights"]: L.energy = 0.0
                    lp["flame"].hide_render = True
                    for gm in lp["glows"]:
                        b = gm.node_tree.nodes.get("Principled BSDF")
                        if b: b.inputs["Emission Strength"].default_value = 0.0
        saved = [(lp, [L.energy for L in lp["lights"]], [gm.node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value for gm in lp["glows"]]) for lp in LAMPS]
        lamps_out(shot.get("dark", []))
        sc.render.filepath = os.path.join(outp, "0001.jpg"); bpy.ops.render.render(write_still=True)
        if "track" in shot:      # (the 1904 marathon's tracking shots: one plate per frame, the camera and its target moved along x by track[k] metres, so the set slides past at the subject's speed; the film plays plate k+1 on the shot's frame k)
            c0, a0 = Vector(C["from"][0]), Vector(C["at"])
            for k, dx in enumerate(shot["track"][1:], start=1):
                cam.location = c0 + Vector((dx, 0, 0)); tg.location = a0 + Vector((dx, 0, 0)); bpy.context.view_layer.update()
                sc.render.filepath = os.path.join(outp, f"{k + 1:04d}.jpg"); bpy.ops.render.render(write_still=True)
            cam.location = c0; tg.location = a0; bpy.context.view_layer.update()
        if "suns" in shot and LOOK == "day":      # (Short 3's whole day: every plate of the shot from its own sun, morning to evening, 0001 included; the sky dimmer and warmer toward evening)
            sunObj = sc.objects.get("sun"); keep = sunObj.rotation_euler.copy(); keepE = sunObj.data.energy; keepC = tuple(sunObj.data.color); keepS = bg.inputs[1].default_value
            for j, sd in enumerate(shot["suns"]):
                sunObj.rotation_euler = Vector(sd["dir"]).to_track_quat("-Z", "Y").to_euler(); sunObj.data.energy = sd.get("e", keepE); sunObj.data.color = hexc(sd.get("col", "#fff1dc"))[:3]; bg.inputs[1].default_value = sd.get("sky", keepS)
                sc.render.filepath = os.path.join(outp, f"{j + 1:04d}.jpg"); bpy.ops.render.render(write_still=True)
            sunObj.rotation_euler = keep; sunObj.data.energy = keepE; sunObj.data.color = keepC; bg.inputs[1].default_value = keepS
        # (a shot's lanterns going out: shots.json "lamps" [{"at": s, "out": [k, ...]}, ...], each a further plate 0002, 0003, ... with those
        #  lanterns (and every one before) dark: no light, no flame, the glass unlit; the film fades between them, Roberts3D.tsx plateMix)
        gone = list(shot.get("dark", []))
        for j, st in enumerate(shot.get("lamps", [])):
            gone += st["out"]; lamps_out(gone)
            sc.render.filepath = os.path.join(outp, f"{j + 2:04d}.jpg"); bpy.ops.render.render(write_still=True)
        for o in hidden: o.hide_render = False
        for o in shipObjs: bpy.data.objects.remove(o, do_unlink=True)
        for lp, en, es in saved:      # (every lantern lit again for the next shot)
            for L, e in zip(lp["lights"], en): L.energy = e
            lp["flame"].hide_render = False
            for gm, e in zip(lp["glows"], es): gm.node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value = e
        print(f"SHOT {shot['id']} ({LOOK}): {1 + len(shot.get('lamps', []))} plates in {time.time() - t0:.1f} s", flush=True)
    sys.exit(0)
out = os.path.join(ENGINE, "out", "deck"); os.makedirs(out, exist_ok=True); sc.render.filepath = os.path.join(out, f"look-{LOOK}.jpg"); bpy.ops.render.render(write_still=True); print("LOOK", LOOK, flush=True)
