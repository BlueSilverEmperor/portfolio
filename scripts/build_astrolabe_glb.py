import math
import os
import bpy
import bmesh

bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, base_color, metallic=0.75, roughness=0.28, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


mat_navy_deep = make_mat("NavyDeep", (0.032, 0.052, 0.10), metallic=0.65, roughness=0.42)
mat_steel_dark = make_mat("SteelDark", (0.075, 0.115, 0.195), metallic=0.82, roughness=0.34)
mat_steel_armor = make_mat("SteelArmor", (0.145, 0.205, 0.315), metallic=0.84, roughness=0.28)
mat_steel_clamp = make_mat("SteelClamp", (0.20, 0.275, 0.40), metallic=0.86, roughness=0.24)
mat_silver = make_mat("SilverRing", (0.78, 0.85, 0.94), metallic=0.90, roughness=0.18)
mat_silver_bright = make_mat("SilverBright", (0.88, 0.93, 0.98), metallic=0.92, roughness=0.15)
mat_cyan = make_mat("CyanGlow", (0.22, 0.74, 0.97), metallic=0.15, roughness=0.15, emission=(0.22, 0.74, 0.97), emission_strength=2.3)
mat_violet_arc = make_mat("VioletArc", (0.48, 0.52, 0.96), metallic=0.2, roughness=0.2, emission=(0.45, 0.50, 0.96), emission_strength=1.4)
mat_violet_main = make_mat("VioletStar", (0.50, 0.55, 0.97), metallic=0.68, roughness=0.20, emission=(0.30, 0.34, 0.85), emission_strength=0.45)
mat_violet_hi = make_mat("VioletHi", (0.68, 0.73, 0.99), metallic=0.65, roughness=0.16, emission=(0.40, 0.44, 0.92), emission_strength=0.55)
mat_violet_sub = make_mat("VioletSub", (0.33, 0.31, 0.88), metallic=0.72, roughness=0.24, emission=(0.20, 0.18, 0.65), emission_strength=0.35)
mat_core = make_mat("CoreWhite", (0.90, 0.95, 1.0), metallic=0.1, roughness=0.1, emission=(0.75, 0.88, 1.0), emission_strength=2.4)


def link_obj(obj, parent=None):
    bpy.context.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def create_arc_ring(name, inner_r, outer_r, depth, a_start_deg, a_end_deg, segments, mat, z=0.0, parent=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    a0_rad = math.radians(a_start_deg)
    a1_rad = math.radians(a_end_deg)
    for i in range(segments):
        t0 = a0_rad + (a1_rad - a0_rad) * (i / segments)
        t1 = a0_rad + (a1_rad - a0_rad) * ((i + 1) / segments)
        v_in0_b = bm.verts.new((inner_r * math.cos(t0), inner_r * math.sin(t0), z - depth / 2))
        v_out0_b = bm.verts.new((outer_r * math.cos(t0), outer_r * math.sin(t0), z - depth / 2))
        v_out1_b = bm.verts.new((outer_r * math.cos(t1), outer_r * math.sin(t1), z - depth / 2))
        v_in1_b = bm.verts.new((inner_r * math.cos(t1), inner_r * math.sin(t1), z - depth / 2))

        v_in0_t = bm.verts.new((inner_r * math.cos(t0), inner_r * math.sin(t0), z + depth / 2))
        v_out0_t = bm.verts.new((outer_r * math.cos(t0), outer_r * math.sin(t0), z + depth / 2))
        v_out1_t = bm.verts.new((outer_r * math.cos(t1), outer_r * math.sin(t1), z + depth / 2))
        v_in1_t = bm.verts.new((inner_r * math.cos(t1), inner_r * math.sin(t1), z + depth / 2))

        bm.faces.new((v_in0_t, v_out0_t, v_out1_t, v_in1_t))
        bm.faces.new((v_in1_b, v_out1_b, v_out0_b, v_in0_b))
        bm.faces.new((v_out0_b, v_out1_b, v_out1_t, v_out0_t))
        bm.faces.new((v_in1_b, v_in0_b, v_in0_t, v_in1_t))
        if i == 0:
            bm.faces.new((v_in0_b, v_out0_b, v_out0_t, v_in0_t))
        if i == segments - 1:
            bm.faces.new((v_out1_b, v_in1_b, v_in1_t, v_out1_t))

    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    return link_obj(obj, parent)


def create_ring(name, inner_r, outer_r, depth, segments, mat, z=0.0, parent=None):
    return create_arc_ring(name, inner_r, outer_r, depth, 0.0, 360.0, segments, mat, z=z, parent=parent)


def create_box(name, sx, sy, sz, loc, rot_z, mat, parent=None, bevel_frac=0.12):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    if bevel_frac > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(sx, sy, sz) * bevel_frac, segments=2, affect='EDGES')
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = (0.0, 0.0, rot_z)
    obj.data.materials.append(mat)
    return link_obj(obj, parent)


def create_cyl(name, radius, depth, loc, mat, parent=None, segments=16):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segments, radius1=radius, radius2=radius * 0.92, depth=depth)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.data.materials.append(mat)
    return link_obj(obj, parent)


def create_diamond(name, rx, ry, peak_z, back_z, loc, rot_z, mat, parent=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    top_v = bm.verts.new((0.0, 0.0, peak_z))
    bot_v = bm.verts.new((0.0, 0.0, back_z))
    pts = [(0.0, ry, 0.0), (-rx, 0.0, 0.0), (0.0, -ry, 0.0), (rx, 0.0, 0.0)]
    ring = [bm.verts.new(p) for p in pts]
    for i in range(4):
        bm.faces.new((top_v, ring[i], ring[(i + 1) % 4]))
        bm.faces.new((bot_v, ring[(i + 1) % 4], ring[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = (0.0, 0.0, rot_z)
    obj.data.materials.append(mat)
    return link_obj(obj, parent)


def create_star(name, outer_r, inner_r, peak_z, back_z, mat, rot_z=0.0, z_off=0.0, parent=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    top_v = bm.verts.new((0.0, 0.0, z_off + peak_z))
    bot_v = bm.verts.new((0.0, 0.0, z_off + back_z))
    ring = []
    for i in range(8):
        ang = (math.pi / 4.0) * i + rot_z
        r = outer_r if i % 2 == 0 else inner_r
        ring.append(bm.verts.new((r * math.cos(ang), r * math.sin(ang), z_off)))
    for i in range(8):
        v1 = ring[i]
        v2 = ring[(i + 1) % 8]
        bm.faces.new((top_v, v1, v2))
        bm.faces.new((bot_v, v2, v1))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    return link_obj(obj, parent)


# Root groups for Scroll Craft animation in Three.js
outer_grp = bpy.data.objects.new("OuterBezelGroup", None)
link_obj(outer_grp)

inner_grp = bpy.data.objects.new("InnerRingGroup", None)
link_obj(inner_grp)

star_grp = bpy.data.objects.new("StarCoreGroup", None)
link_obj(star_grp)

# =========================================================
# 1. OUTER MECHANICAL ARMOR BEZEL (matches reference image)
# =========================================================
create_ring("OuterRecessBase", 1.32, 1.74, 0.10, 96, mat_navy_deep, z=-0.02, parent=outer_grp)
create_ring("OuterDarkRim", 1.66, 1.74, 0.14, 96, mat_steel_dark, z=0.0, parent=outer_grp)
create_ring("OuterInnerGroove", 1.36, 1.44, 0.12, 96, mat_steel_dark, z=0.01, parent=outer_grp)

# 8 Segmented Armor Plates around the perimeter (4 cardinal + 4 diagonal)
for i in range(8):
    center_deg = i * 45.0
    span = 16.0 if i % 2 == 0 else 13.0
    create_arc_ring(
        f"ArmorPlate_{i}",
        1.48,
        1.68,
        0.16,
        center_deg - span,
        center_deg + span,
        16,
        mat_steel_armor,
        z=0.03,
        parent=outer_grp,
    )
    for sign in (-1, 1):
        r_ang = math.radians(center_deg + sign * (span - 3.5))
        create_cyl(
            f"ArmorRivet_{i}_{sign}",
            0.022,
            0.04,
            (1.61 * math.cos(r_ang), 1.61 * math.sin(r_ang), 0.115),
            mat_steel_clamp,
            parent=outer_grp,
        )

# 4 Segmented Glowing Cyan Arcs between the diagonal clamps
for deg in (0, 90, 180, 270):
    create_arc_ring(
        f"OuterCyanArc_{deg}",
        1.29,
        1.325,
        0.17,
        deg - 34.0,
        deg + 34.0,
        24,
        mat_cyan,
        z=0.04,
        parent=outer_grp,
    )
    for half in (-1, 1):
        a_off = half * 4.2
        create_arc_ring(
            f"CardinalSplit_{deg}_{half}",
            1.35,
            1.45,
            0.16,
            deg + a_off - 3.0,
            deg + a_off + 3.0,
            6,
            mat_silver,
            z=0.04,
            parent=outer_grp,
        )

# 4 Diagonal Stepped Clamp Brackets (45, 135, 225, 315 deg) with twin rivets
for deg in (45, 135, 225, 315):
    rad = math.radians(deg)
    create_box(f"ClampShoulder_{deg}", 0.30, 0.34, 0.18, (1.50 * math.cos(rad), 1.50 * math.sin(rad), 0.04), rad - math.pi / 2, mat_steel_dark, parent=outer_grp)
    create_box(f"ClampStrap_{deg}", 0.18, 0.44, 0.22, (1.50 * math.cos(rad), 1.50 * math.sin(rad), 0.06), rad - math.pi / 2, mat_steel_clamp, parent=outer_grp)
    for r_pos in (1.36, 1.62):
        create_cyl(f"ClampBolt_{deg}_{r_pos}", 0.028, 0.05, (r_pos * math.cos(rad), r_pos * math.sin(rad), 0.17), mat_silver, parent=outer_grp)

# =========================================================
# 2. MIDDLE SILVER RING, 96-TICK DIAL & V-NOTCHED COLLAR
# =========================================================
create_ring("MidSilverOuter", 1.13, 1.25, 0.16, 96, mat_silver_bright, z=0.04, parent=inner_grp)
create_ring("MidCyanRim", 1.105, 1.135, 0.18, 96, mat_cyan, z=0.05, parent=inner_grp)
create_ring("MidTickWell", 0.96, 1.105, 0.08, 96, mat_navy_deep, z=0.0, parent=inner_grp)

# 96 Fine Radial Tick Marks
for i in range(96):
    deg = i * 3.75
    rad = math.radians(deg)
    is_major = (i % 8 == 0)
    r_tick = 1.045
    length = 0.085 if is_major else 0.055
    width = 0.014 if is_major else 0.008
    mat = mat_cyan if is_major else mat_silver
    create_box(f"Tick96_{i}", width, length, 0.05, (r_tick * math.cos(rad), r_tick * math.sin(rad), 0.045), rad - math.pi / 2, mat, parent=inner_grp, bevel_frac=0.0)

# 4-Quadrant V-Notched Inner Silver Collar (notches at 0, 90, 180, 270)
for q in range(4):
    a_start = q * 90.0 + 7.5
    a_end = (q + 1) * 90.0 - 7.5
    create_arc_ring(f"CollarSilver_{q}", 0.84, 0.96, 0.15, a_start, a_end, 20, mat_silver, z=0.04, parent=inner_grp)
    create_arc_ring(f"CollarCyan_{q}", 0.82, 0.845, 0.16, a_start - 1.5, a_end + 1.5, 20, mat_cyan, z=0.05, parent=inner_grp)
    d_rad = math.radians(q * 90.0 + 45.0)
    create_cyl(f"CollarRivet_{q}", 0.022, 0.04, (0.90 * math.cos(d_rad), 0.90 * math.sin(d_rad), 0.12), mat_steel_clamp, parent=inner_grp)

# =========================================================
# 3. INNER CORE, 72-TICK RING, VIOLET ARCS & 8-POINT STAR
# =========================================================
create_ring("CoreDialPlate", 0.01, 0.83, 0.05, 64, mat_navy_deep, z=-0.02, parent=star_grp)

# 72 Fine Inner Ticks
for i in range(72):
    deg = i * 5.0
    if any(abs((deg - c + 180) % 360 - 180) < 9.0 for c in (0, 90, 180, 270)):
        continue
    rad = math.radians(deg)
    create_box(f"InnerTick_{i}", 0.008, 0.042, 0.04, (0.74 * math.cos(rad), 0.74 * math.sin(rad), 0.03), rad - math.pi / 2, mat_silver, parent=star_grp, bevel_frac=0.0)

# Segmented Violet Concentric Arcs + Diagonal Pips
for q in range(4):
    a_mid = q * 90.0 + 45.0
    create_arc_ring(f"VioletArcOuter_{q}", 0.56, 0.585, 0.06, a_mid - 26.0, a_mid + 26.0, 16, mat_violet_arc, z=0.02, parent=star_grp)
    create_arc_ring(f"VioletArcInner_{q}", 0.44, 0.465, 0.06, a_mid - 22.0, a_mid + 22.0, 14, mat_violet_arc, z=0.02, parent=star_grp)
    d_rad = math.radians(a_mid)
    create_diamond(f"DiagPip_{q}", 0.045, 0.095, 0.08, -0.02, (0.68 * math.cos(d_rad), 0.68 * math.sin(d_rad), 0.05), d_rad - math.pi / 2, mat_violet_main, parent=star_grp)

# 8-Point Sculpted Cyber-Celestial Compass Star
create_star("StarDiagSub", 0.60, 0.16, 0.14, -0.02, mat_violet_sub, rot_z=math.pi / 4, z_off=0.05, parent=star_grp)
create_star("StarCardinalBase", 0.94, 0.22, 0.22, -0.02, mat_violet_main, rot_z=0.0, z_off=0.06, parent=star_grp)
create_star("StarCardinalBevel", 0.80, 0.14, 0.27, 0.0, mat_violet_hi, rot_z=0.0, z_off=0.08, parent=star_grp)
create_star("StarCore", 0.23, 0.08, 0.32, 0.0, mat_core, rot_z=0.0, z_off=0.10, parent=star_grp)

out_dir = os.path.join(os.getcwd(), "public", "assets")
os.makedirs(out_dir, exist_ok=True)
glb_path = os.path.join(out_dir, "astrolabe_emblem.glb")

bpy.ops.export_scene.gltf(
    filepath=glb_path,
    export_format="GLB",
    export_apply=True,
)
print("EXPORTED:", glb_path)
