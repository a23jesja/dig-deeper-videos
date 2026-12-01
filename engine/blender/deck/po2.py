# The Night Witches' biplane (batch 2, Short 5): our own Polikarpov Po-2-like model, built from primitives (no outside model, so no licence
# row needed). Wood and canvas: a tapered canvas fuselage, two canvas wings with rib lines and darker patches, wooden interplane struts,
# thin bracing wires, a small radial engine at the nose, a tail with a red star on the fin, two open cockpits, a fixed landing gear.
# The propeller is NOT built: the film draws it in 2D so it can spin, slow and stop. Exec'd by nightwitches_set.py and po2_sprites.py;
# make_po2(name, loc, rotz) returns the objects and a dict of key points in the plane's own frame (metres, nose toward +x).
import bpy, math
from mathutils import Vector

def _mat(name, col, rough=0.8, metal=0.0):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = col; b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; return m
def _hex(h, a=1.0): h = h.lstrip("#"); return (int(h[0:2], 16) / 255) ** 2.2, (int(h[2:4], 16) / 255) ** 2.2, (int(h[4:6], 16) / 255) ** 2.2, a

CANVAS = None
def _mats():
    return dict(canvas=_mat("po2 canvas", _hex("#56603e")), canvas_d=_mat("po2 patch", _hex("#434b30")), rib=_mat("po2 rib", _hex("#4a5236")),
                wood=_mat("po2 wood", _hex("#5e452e"), 0.75), metal=_mat("po2 metal", _hex("#3a3c3e"), 0.5, 0.6), wire=_mat("po2 wire", _hex("#2a2a2a"), 0.4, 0.8),
                tyre=_mat("po2 tyre", _hex("#1e1e1e"), 0.9), star=_mat("po2 star", _hex("#b8262c"), 0.7), cock=_mat("po2 cockpit", _hex("#141414"), 0.9),
                leather=_mat("po2 rim", _hex("#3a2a1e"), 0.8))

def _obj(name, me, mat, parent):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(mat); o.parent = parent; return o
LIFT = [0.0]      # (added to every part's z while make_po2 builds the body; 0 for the gear)
def _box(name, c, s, mat, parent, rot=(0, 0, 0)):
    c = (c[0], c[1], c[2] + LIFT[0]); bpy.ops.mesh.primitive_cube_add(size=1, location=c); o = bpy.context.active_object; o.name = name; o.scale = s; o.rotation_euler = rot; o.data.materials.append(mat); o.parent = parent; return o
def _cyl(name, a, b, r, mat, parent, verts=10):
    a, b = Vector(a) + Vector((0, 0, LIFT[0])), Vector(b) + Vector((0, 0, LIFT[0])); d = b - a; bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d.length, location=(a + b) / 2)
    o = bpy.context.active_object; o.name = name; o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); o.data.materials.append(mat); o.parent = parent; return o

UP = 1.0      # (the body rides 1 m higher on long gear: parked, the bomb rack under the lower wing at about 1.19 m, at a crew woman's chest)
GROUND_PITCH = math.atan2(UP + 0.62, 7.15)      # (on the ground the taildragger sits nose-up about its wheels (12.8 deg): the short skid's foot just on the ground)
def make_po2(name, loc=(0, 0, 0), rotz=0.0, ground=True):
    LIFT[0] = 0.0; M = _mats(); root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root); made = [root]
    # the fuselage: cross-sections along x (nose at +0.2, tail at -7.9), a rounded-square canvas body that tapers to the tail
    secs = [(0.2, 0.42, 0.45, 1.05), (-0.6, 0.5, 0.52, 1.1), (-2.2, 0.48, 0.5, 1.12), (-4.0, 0.4, 0.42, 1.08), (-6.0, 0.24, 0.28, 1.0), (-7.9, 0.06, 0.1, 1.1)]
    verts, faces, n = [], [], 8
    for x, hw, hh, zc in secs:
        for k in range(n):
            a = 2 * math.pi * k / n + math.pi / n; verts.append((x, hw * math.copysign(min(1, abs(math.cos(a)) * 1.4), math.cos(a)), UP + zc + hh * math.copysign(min(1, abs(math.sin(a)) * 1.4), math.sin(a))))
    for i in range(len(secs) - 1):
        for k in range(n): faces.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    faces.append(tuple(range(n))[::-1]); faces.append(tuple(range((len(secs) - 1) * n, len(secs) * n)))
    me = bpy.data.meshes.new(name + " fuselage"); me.from_pydata(verts, [], faces); me.update(); made.append(_obj(name + " fuselage", me, M["canvas"], root))
    # stringers on the canvas: thin darker lines along the sides
    for zz in (0.8, 1.3): made.append(_box(name + f" stringer{zz}", (-3.6, 0.505, UP + zz), (7.6, 0.012, 0.025), M["rib"], root))
    for zz in (0.8, 1.3): made.append(_box(name + f" stringerR{zz}", (-3.6, -0.505, UP + zz), (7.6, 0.012, 0.025), M["rib"], root))
    LIFT[0] = UP
    # the engine: a cowling ring and five cylinders round it at the nose
    made.append(_cyl(name + " cowl", (0.18, 0, 1.05), (0.42, 0, 1.05), 0.5, M["metal"], root, 16))
    for k in range(5):
        a = 2 * math.pi * k / 5; made.append(_cyl(name + f" cyl{k}", (0.3, 0.42 * math.cos(a), 1.05 + 0.42 * math.sin(a)), (0.3, 0.68 * math.cos(a), 1.05 + 0.68 * math.sin(a)), 0.09, M["metal"], root))
    made.append(_cyl(name + " hub", (0.42, 0, 1.05), (0.62, 0, 1.05), 0.08, M["metal"], root))
    # the two open cockpits: dark holes with a leather rim, the front one (pilot) and the rear one (navigator)
    for nm, x in (("front", -2.75), ("rear", -3.85)):      # (both behind the upper wing's trailing edge (-2.3), as on the Po-2: the pilot seen in the close shots)
        made.append(_box(name + f" cockpit {nm}", (x, 0, 1.5), (0.62, 0.62, 0.2), M["cock"], root))      # (the dark opening, its top just under the rim)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.34, minor_radius=0.045, major_segments=24, minor_segments=8, location=(x, 0, 1.62 + LIFT[0])); o = bpy.context.active_object; o.name = name + f" rim {nm}"; o.data.materials.append(M["leather"]); o.parent = root; made.append(o)      # (a leather ring round the opening, not a lid)
    # the wings: upper (span 11.4) and lower (span 11.0), chord 1.6, thin canvas slabs with rib lines and darker patches
    import random; rg = random.Random(588)
    for nm, zc, span, x0 in (("upper", 2.35, 11.4, -1.5), ("lower", 0.55, 11.0, -1.85)):
        made.append(_box(name + f" wing {nm}", (x0, 0, zc), (1.6, span, 0.09), M["canvas"], root))
        for k in range(-7, 8):
            y = k * span / 15; made.append(_box(name + f" rib {nm}{k}", (x0, y, zc + 0.05), (1.56, 0.03, 0.012), M["rib"], root))
        for k in range(4):      # (patched canvas: darker squares here and there)
            y = rg.uniform(-span / 2 + 0.6, span / 2 - 0.6); made.append(_box(name + f" patch {nm}{k}", (x0 + rg.uniform(-0.4, 0.4), y, zc + 0.052), (rg.uniform(0.3, 0.5), rg.uniform(0.3, 0.5), 0.01), M["canvas_d"], root))
    # the wooden interplane struts (an N on each side) and the cabane struts over the fuselage
    for sy in (-1, 1):
        for dx in (-0.85, 0.35):
            made.append(_cyl(name + f" strut{sy}{dx}", (-1.6 + dx, sy * 3.6, 0.6), (-1.35 + dx, sy * 3.6, 2.3), 0.045, M["wood"], root))
        made.append(_cyl(name + f" strutX{sy}", (-2.45, sy * 3.6, 0.6), (-1.0, sy * 3.6, 2.3), 0.025, M["wood"], root))
        for dx in (-0.5, 0.3): made.append(_cyl(name + f" cabane{sy}{dx}", (-1.2 + dx, sy * 0.35, 1.5), (-1.1 + dx, sy * 0.7, 2.3), 0.035, M["wood"], root))
        # the bracing wires, crossed between the wings
        made.append(_cyl(name + f" wireA{sy}", (-1.8, sy * 0.8, 0.6), (-1.6, sy * 3.6, 2.3), 0.008, M["wire"], root, 6)); made.append(_cyl(name + f" wireB{sy}", (-1.8, sy * 0.8, 2.3), (-1.6, sy * 3.6, 0.6), 0.008, M["wire"], root, 6))
    # the tail: the stabiliser and the fin with its rudder; a red star on the fin (both sides)
    made.append(_box(name + " stabiliser", (-7.4, 0, 1.25), (0.9, 3.0, 0.05), M["canvas"], root)); made.append(_box(name + " fin", (-7.6, 0, 1.75), (0.9, 0.05, 1.0), M["canvas"], root))
    for sy in (-1, 1):
        pts = [];
        for k in range(10): a = math.pi / 2 + k * math.pi / 5; r = 0.28 if k % 2 == 0 else 0.11; pts.append((-7.55 + r * math.cos(a), sy * 0.03, UP + 1.8 + r * math.sin(a)))
        me = bpy.data.meshes.new(name + f" star{sy}"); me.from_pydata(pts, [], [tuple(range(10))]); me.update(); made.append(_obj(name + f" star{sy}", me, M["star"], root))
    # the landing gear: two wheels on a V of struts, a tail skid (built on the ground: back to the plain helpers)
    LIFT[0] = 0.0
    for sy in (-1, 1):
        made.append(_cyl(name + f" wheel{sy}", (-0.7, sy * 0.85 - 0.06, 0.35), (-0.7, sy * 0.85 + 0.06, 0.35), 0.35, M["tyre"], root, 16))
        made.append(_cyl(name + f" leg{sy}", (-0.7, sy * 0.85, 0.35), (-0.5, sy * 0.3, UP + 0.6), 0.035, M["metal"], root)); made.append(_cyl(name + f" legB{sy}", (-0.7, sy * 0.85, 0.35), (-1.3, sy * 0.3, UP + 0.6), 0.035, M["metal"], root))
        made.append(_cyl(name + f" axle{sy}", (-0.7, sy * 0.85, 0.35), (-0.7, 0, 0.35), 0.03, M["metal"], root))
    made.append(_cyl(name + " skid", (-7.6, 0, UP + 0.95), (-7.85, 0, UP + 0.62), 0.04, M["wood"], root))      # (a short skid under the tail)
    phi = -GROUND_PITCH if ground else 0.0      # (about the wheels' contact W = (-0.7, 0, 0): nose up, the skid to the ground)
    inner = bpy.data.objects.new(name + " pitch", None); bpy.context.scene.collection.objects.link(inner); inner.location = (-0.7, 0, 0); inner.parent = root; bpy.context.view_layer.update()
    for o in made[1:]:
        if o.parent is root: o.parent = inner; o.matrix_parent_inverse = inner.matrix_world.inverted()
    inner.rotation_euler = (0, phi, 0); made.append(inner)
    root.location = loc; root.rotation_euler = (0, 0, rotz)
    def pit(q):      # (a point of the plane's frame after the pitch about W)
        x, y, z = q[0] + 0.7, q[1], q[2]; c, s = math.cos(phi), math.sin(phi); return (x * c + z * s - 0.7, y, -x * s + z * c)
    keys = {"nose": (0.62, 0, UP + 1.05), "cockpit_front": (-2.75, 0, UP + 1.62), "cockpit_rear": (-3.85, 0, UP + 1.62), "rack_L": (-1.2, 1.6, UP + 0.48), "rack_R": (-1.2, -1.6, UP + 0.48), "wheels": (-0.7, 0, 0.0), "tail": (-7.9, 0, 0.05)}
    keys = {k: pit(v) for k, v in keys.items()}
    return made, keys
