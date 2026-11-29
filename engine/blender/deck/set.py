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
    for shot in [q for q in RSPEC["shots"] if (WHICH == "all" or q["id"] == WHICH) and q.get("light", "night") == LOOK]:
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
        hidden = [o for o in sc.objects if o.name.split(".")[0] in shot.get("hide", [])]
        if shot.get("no_ship"): hidden += [o for o in sc.objects if o.type in ("MESH", "EMPTY") and o.matrix_world.translation.length < 30 and o not in shipObjs and o.name not in ("sea",)]      # (the quay's view: our own ship's deck is not there)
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
