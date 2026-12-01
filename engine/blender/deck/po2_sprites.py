# The Night Witches: our own biplane (po2.py) rendered as transparent sprites the film moves (src/videos/nightWitches/engine.tsx, Sprite):
# one view per kind of shot, the plane level in flight (no pitch), under a cool moonlight key with a pale rim from behind, as the night plates.
# The propeller is not in the sprite (the film draws it at the nose, spinning, slowing, stopped). For each view, sprites.json gets:
#   w, h, anchor (the picture px of the plane's own origin), ppm (px per metre at the origin, for scaling into a shot's camera),
#   keys (nose, cockpit_front, cockpit_rear, rack_L, rack_R in px), rims (each cockpit rim's EDGE the figure is clipped by: the near, lower
#   arc seen from above, the upper arc seen from below), so a woman's head and shoulders show only above it.
#   blender -b --factory-startup --disable-autoexec --python blender/deck/po2_sprites.py -- <engine dir>
import bpy, math, os, sys, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
HERE = os.path.dirname(os.path.abspath(__file__)); ENGINE = sys.argv[sys.argv.index("--") + 1]
exec(open(os.path.join(HERE, "po2.py"), encoding="utf8").read())
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.samples = 64; sc.cycles.use_denoising = True
pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "HIP"; pr.get_devices()
for d in pr.devices: d.use = d.type == "HIP"
sc.cycles.device = "GPU" if any(d.use for d in pr.devices) else "CPU"
sc.render.film_transparent = True; sc.view_settings.view_transform = "AgX"; sc.view_settings.exposure = 1.2
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
W, H = 1600, 1000; sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100
w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.03, 0.045, 0.09, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 1.0
made, keys = make_po2("po2", (0, 0, 0), 0.0, ground=False)
def sun(name, d, col, e):
    L = bpy.data.lights.new(name, "SUN"); L.color = col; L.energy = e; L.angle = math.radians(2); o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.rotation_euler = (-Vector(d)).to_track_quat("-Z", "Y").to_euler()
sun("moon", (0.35, 0.6, 0.72), (0.62, 0.72, 1.0), 2.2); sun("rim", (-0.8, -0.3, 0.5), (0.55, 0.65, 0.95), 1.1); sun("under", (0.1, 0.2, -1.0), (0.35, 0.3, 0.28), 0.25)      # (the key from the moon, a pale rim, a faint warm bounce from below)
CEN = Vector((-3.4, 0, 1.0 + 1.2))      # (the plane's middle: the camera looks here)
VIEWS = [  # name, azimuth (deg from the nose, counterclockwise: 90 = from its left side), elevation (deg), distance (m), lens (mm), look-at override
    ("side", 90, 3, 26, 50, None), ("q34f", 48, -8, 21, 50, None), ("q34r", 138, 12, 24, 50, None),
    ("close", 100, 4, 6.5, 28, Vector((-2.0, 0, 1.0 + 1.6)))]      # (between the wings, a little behind the upper wing's trailing edge: nothing over the cockpit)      # (the cockpit and the nose both in it: her shoulder and the propeller, shot 11)
cd = bpy.data.cameras.new("C"); cd.sensor_fit = "HORIZONTAL"; cd.sensor_width = 36.0; cam = bpy.data.objects.new("C", cd); sc.collection.objects.link(cam); sc.camera = cam
out_dir = os.path.join(ENGINE, "public", "nightwitches", "sprites"); os.makedirs(out_dir, exist_ok=True); META = {}
def px(q):
    v = world_to_camera_view(sc, cam, Vector(q)); return [round(v.x * W, 1), round((1 - v.y) * H, 1)]
for name, az, el, dist, lens, look in VIEWS:
    tgt = look or CEN; a, e = math.radians(az), math.radians(el)
    cam.location = tgt + Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * dist; cd.lens = lens
    cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler(); bpy.context.view_layer.update()
    sc.render.filepath = os.path.join(out_dir, name + ".png"); bpy.ops.render.render(write_still=True)
    o = px((0, 0, 0)); o1 = px((0, 0, 1)); ppm = math.hypot(o1[0] - o[0], o1[1] - o[1])
    rims = {}
    for ck in ("cockpit_front", "cockpit_rear"):
        c = keys[ck]; pts = [px((c[0] + 0.36 * math.cos(2 * math.pi * k / 32), c[1] + 0.36 * math.sin(2 * math.pi * k / 32), c[2])) for k in range(32)]
        i0 = min(range(32), key=lambda k: pts[k][0]); i1 = max(range(32), key=lambda k: pts[k][0])
        arcA = [pts[(i0 + j) % 32] for j in range(((i1 - i0) % 32) + 1)]; arcB = [pts[(i1 + j) % 32] for j in range(((i0 - i1) % 32) + 1)][::-1]
        mean = lambda arc: sum(p[1] for p in arc) / len(arc)
        rims[ck] = (arcA if mean(arcA) > mean(arcB) else arcB) if el >= 0 else (arcA if mean(arcA) < mean(arcB) else arcB)
    META[name] = {"w": W, "h": H, "anchor": o, "ppm": round(ppm, 2), "keys": {k: px(v) for k, v in keys.items()}, "rims": rims, "az": az, "el": el}
    print("SPRITE", name, "ppm", round(ppm, 1), flush=True)
    if name == "close":      # (the near struts and wires stand between the camera and the nose: a front layer of only them, all else held out, drawn over the propeller and the pilot)
        near = [o for o in bpy.data.objects if o.type == "MESH" and any(s in o.name for s in ("strut1", "strutX1", "wireA1", "wireB1"))]
        for o in bpy.data.objects:
            if o.type == "MESH" and o not in near: o.is_holdout = True
        sc.render.filepath = os.path.join(out_dir, "close_front.png"); bpy.ops.render.render(write_still=True)
        for o in bpy.data.objects:
            if o.type == "MESH": o.is_holdout = False
        print("SPRITE close_front:", len(near), "near parts", flush=True)
json.dump(META, open(os.path.join(ENGINE, "src", "videos", "nightWitches", "sprites.json"), "w"), indent=1)
print("SPRITES DONE")
