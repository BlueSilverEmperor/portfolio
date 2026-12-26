import math
import os
import bpy
import bmesh
from mathutils import Vector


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


def create_box(name, sx, sy, sz, loc, rot_xyz, mat, parent=None, bevel_frac=0.10):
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
    obj.rotation_euler = rot_xyz
    obj.data.materials.append(mat)
    return link_obj(obj, parent)


def create_cyl(name, radius, depth, loc, mat, rot_xyz=(0.0, 0.0, 0.0), parent=None, segments=16):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segments, radius1=radius, radius2=radius, depth=depth)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.rotation_euler = rot_xyz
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


def create_polygon_frame(name, outer_pts, inner_pts, depth, z, mat, parent=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    n = len(outer_pts)
    o_b = [bm.verts.new((x, y, z - depth / 2)) for x, y in outer_pts]
    o_t = [bm.verts.new((x, y, z + depth / 2)) for x, y in outer_pts]
    i_b = [bm.verts.new((x, y, z - depth / 2)) for x, y in inner_pts]
    i_t = [bm.verts.new((x, y, z + depth / 2)) for x, y in inner_pts]
    for k in range(n):
        kn = (k + 1) % n
        bm.faces.new((i_t[k], o_t[k], o_t[kn], i_t[kn]))
        bm.faces.new((i_b[kn], o_b[kn], o_b[k], i_b[k]))
        bm.faces.new((o_b[k], o_b[kn], o_t[kn], o_t[k]))
        bm.faces.new((i_b[kn], i_b[k], i_t[k], i_t[kn]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    return link_obj(obj, parent)


def create_sloped_frame(name, outer_pts, inner_pts, z_base, z_top, inset_frac, mat, parent=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    n = len(outer_pts)
    # Outer skirt base & slightly inset top ridge for true 3D chamfered bevel
    o_b = [bm.verts.new((x, y, z_base)) for x, y in outer_pts]
    o_t = [bm.verts.new((x * (1.0 - inset_frac), y * (1.0 - inset_frac), z_top)) for x, y in outer_pts]
    i_t = [bm.verts.new((x * (1.0 + inset_frac * 0.5), y * (1.0 + inset_frac * 0.5), z_top)) for x, y in inner_pts]
    i_b = [bm.verts.new((x, y, z_base)) for x, y in inner_pts]
    for k in range(n):
        kn = (k + 1) % n
        bm.faces.new((o_b[k], o_b[kn], o_t[kn], o_t[k]))
        bm.faces.new((o_t[k], o_t[kn], i_t[kn], i_t[k]))
        bm.faces.new((i_t[k], i_t[kn], i_b[kn], i_b[k]))
        bm.faces.new((i_b[k], i_b[kn], o_b[kn], o_b[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    return link_obj(obj, parent)


def create_strut(name, p1, p2, radius, mat, parent=None):
    v1 = Vector(p1)
    v2 = Vector(p2)
    diff = v2 - v1
    length = diff.length
    mid = (v1 + v2) * 0.5
    quat = Vector((0, 0, 1)).rotation_difference(diff.normalized())
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=8, radius1=radius, radius2=radius, depth=length)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = mid
    obj.rotation_mode = 'QUATERNION'
    obj.rotation_quaternion = quat
    obj.data.materials.append(mat)
    return link_obj(obj, parent)


def build_base_frame(accent_rgb):
    mats = {
        "seam": make_mat("SeamBlack", (0.014, 0.022, 0.045), metallic=0.35, roughness=0.55),
        "navy": make_mat("NavyDeep", (0.028, 0.048, 0.095), metallic=0.55, roughness=0.45),
        "steel_dark": make_mat("SteelDark", (0.070, 0.105, 0.185), metallic=0.80, roughness=0.34),
        "steel_armor": make_mat("SteelArmor", (0.140, 0.195, 0.305), metallic=0.84, roughness=0.26),
        "steel_clamp": make_mat("SteelClamp", (0.21, 0.285, 0.41), metallic=0.86, roughness=0.22),
        "silver": make_mat("SilverRing", (0.74, 0.82, 0.92), metallic=0.90, roughness=0.18),
        "silver_hi": make_mat("SilverBright", (0.86, 0.92, 0.98), metallic=0.92, roughness=0.14),
        "accent": make_mat("AccentGlow", accent_rgb, metallic=0.15, roughness=0.15, emission=accent_rgb, emission_strength=2.0),
        "cyan": make_mat("CyanGlow", (0.12, 0.72, 0.98), metallic=0.15, roughness=0.15, emission=(0.12, 0.72, 0.98), emission_strength=1.9),
        "core_white": make_mat("CoreWhite", (0.94, 0.97, 1.0), metallic=0.1, roughness=0.1, emission=(0.86, 0.94, 1.0), emission_strength=2.2),
    }

    root = bpy.data.objects.new("EmblemRoot", None)
    link_obj(root)

    # Outer dark seam & recessed armor well
    create_ring("OuterSeamRim", 1.71, 1.745, 0.14, 96, mats["seam"], z=0.0, parent=root)
    create_ring("OuterRecess", 1.24, 1.71, 0.10, 96, mats["navy"], z=-0.02, parent=root)
    create_ring("OuterRim", 1.63, 1.71, 0.14, 96, mats["steel_dark"], z=0.0, parent=root)

    # 8 Beveled Armor Plates + dark seams + corner rivets
    for i in range(8):
        c_deg = i * 45.0
        span = 16.5 if i % 2 == 0 else 13.0
        create_arc_ring(f"Armor_{i}", 1.48, 1.655, 0.16, c_deg - span, c_deg + span, 16, mats["steel_armor"], z=0.03, parent=root)
        for sign in (-1, 1):
            r_ang = math.radians(c_deg + sign * (span - 3.2))
            create_cyl(f"Rivet_{i}_{sign}", 0.021, 0.04, (1.595 * math.cos(r_ang), 1.595 * math.sin(r_ang), 0.112), mats["seam"], parent=root)

    # 4 Segmented Accent Arcs + Split Cardinal Silver Wedges
    for deg in (0, 90, 180, 270):
        create_arc_ring(f"OuterAccent_{deg}", 1.288, 1.322, 0.17, deg - 34.0, deg + 34.0, 22, mats["accent"], z=0.04, parent=root)
        for half in (-1, 1):
            a_off = half * 4.0
            create_arc_ring(f"CardSplit_{deg}_{half}", 1.35, 1.45, 0.16, deg + a_off - 3.0, deg + a_off + 3.0, 6, mats["silver"], z=0.04, parent=root)

    # 4 Diagonal Stepped Clamp Brackets
    for deg in (45, 135, 225, 315):
        rad = math.radians(deg)
        create_box(f"ClampShoulder_{deg}", 0.28, 0.34, 0.18, (1.50 * math.cos(rad), 1.50 * math.sin(rad), 0.04), (0, 0, rad - math.pi / 2), mats["steel_dark"], parent=root)
        create_box(f"ClampStrap_{deg}", 0.175, 0.44, 0.22, (1.50 * math.cos(rad), 1.50 * math.sin(rad), 0.06), (0, 0, rad - math.pi / 2), mats["steel_clamp"], parent=root)
        for r_pos in (1.36, 1.62):
            create_cyl(f"ClampBolt_{deg}_{r_pos}", 0.025, 0.05, (r_pos * math.cos(rad), r_pos * math.sin(rad), 0.17), mats["silver"], parent=root)

    # Middle silver ring + dark seam + accent inner rim + 72-tick dial
    create_ring("MidSeamOuter", 1.235, 1.255, 0.16, 96, mats["seam"], z=0.04, parent=root)
    create_ring("MidSilver", 1.135, 1.235, 0.16, 96, mats["silver_hi"], z=0.04, parent=root)
    create_ring("MidAccent", 1.11, 1.135, 0.17, 96, mats["accent"], z=0.05, parent=root)
    create_ring("MidWell", 0.01, 1.11, 0.06, 96, mats["navy"], z=-0.02, parent=root)

    for i in range(72):
        deg = i * 5.0
        rad = math.radians(deg)
        is_maj = (i % 6 == 0)
        create_box(
            f"Tick_{i}",
            0.014 if is_maj else 0.008,
            0.08 if is_maj else 0.05,
            0.04,
            (1.035 * math.cos(rad), 1.035 * math.sin(rad), 0.03),
            (0, 0, rad - math.pi / 2),
            mats["accent"] if is_maj else mats["silver"],
            parent=root,
            bevel_frac=0.0,
        )
    return root, mats


def export_glb(filename):
    out_dir = os.path.join(os.getcwd(), "public", "assets")
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, filename)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_apply=True)
    print("EXPORTED:", path)


# 1. KERNEL & RESEARCH (Flat-Topped Octagonal CPU + Dual Glow Rings + 8 Internal PCB Traces)
bpy.ops.wm.read_factory_settings(use_empty=True)
root, mats = build_base_frame((0.18, 0.74, 0.98))
violet = make_mat("VioletCore", (0.48, 0.52, 0.98), metallic=0.35, roughness=0.18, emission=(0.48, 0.52, 0.98), emission_strength=2.0)

create_ring("KernelInnerSeam", 0.935, 0.955, 0.14, 72, mats["seam"], z=0.04, parent=root)
create_ring("KernelInnerSilver", 0.84, 0.935, 0.15, 72, mats["silver_hi"], z=0.045, parent=root)

# 4 Diagonal PCB Bus Struts with Silver Clamp Collars & 3 Parallel Glowing Traces
for deg in (45, 135, 225, 315):
    rad = math.radians(deg)
    perp = rad + math.pi / 2
    create_box(f"BusBase_{deg}", 0.21, 0.50, 0.11, (0.71 * math.cos(rad), 0.71 * math.sin(rad), 0.065), (0, 0, rad - math.pi / 2), mats["steel_armor"], parent=root)
    create_box(f"BusCollar_{deg}", 0.24, 0.09, 0.14, (0.87 * math.cos(rad), 0.87 * math.sin(rad), 0.08), (0, 0, rad - math.pi / 2), mats["silver_hi"], parent=root)
    for r_off in (-0.065, 0.065):
        cx_r = 0.87 * math.cos(rad) + r_off * math.cos(perp)
        cy_r = 0.87 * math.sin(rad) + r_off * math.sin(perp)
        create_cyl(f"BusRivet_{deg}_{r_off}", 0.015, 0.04, (cx_r, cy_r, 0.155), mats["seam"], parent=root)
    for t_off in (-0.048, 0.0, 0.048):
        cx = 0.68 * math.cos(rad) + t_off * math.cos(perp)
        cy = 0.68 * math.sin(rad) + t_off * math.sin(perp)
        create_box(f"BusTrace_{deg}_{t_off}", 0.016, 0.40, 0.12, (cx, cy, 0.075), (0, 0, rad - math.pi / 2), mats["cyan"] if t_off == 0 else violet, parent=root, bevel_frac=0.0)

# Flat-topped Octagonal CPU Bezel (rotated 22.5 deg so top/bottom/left/right are flat)
octa_outer = [(0.58 * math.cos(math.radians(i * 45 + 22.5)), 0.58 * math.sin(math.radians(i * 45 + 22.5))) for i in range(8)]
octa_mid = [(x * 0.78, y * 0.78) for x, y in octa_outer]
octa_vio = [(x * 0.72, y * 0.72) for x, y in octa_outer]
octa_cyn = [(x * 0.65, y * 0.65) for x, y in octa_outer]
octa_in = [(x * 0.60, y * 0.60) for x, y in octa_outer]

# Deep CPU well backing plate
mesh_kw = bpy.data.meshes.new("KernelWell")
bm_kw = bmesh.new()
kw_verts = [bm_kw.verts.new((x, y, 0.07)) for x, y in octa_mid]
bm_kw.faces.new(kw_verts)
bmesh.ops.recalc_face_normals(bm_kw, faces=bm_kw.faces)
bm_kw.to_mesh(mesh_kw)
bm_kw.free()
obj_kw = bpy.data.objects.new("KernelWell", mesh_kw)
obj_kw.data.materials.append(mats["navy"])
link_obj(obj_kw, root)

create_sloped_frame("OctaSilver", octa_outer, octa_mid, 0.03, 0.20, 0.045, mats["silver_hi"], parent=root)
create_polygon_frame("OctaSeam", octa_mid, octa_vio, 0.17, 0.10, mats["seam"], parent=root)
create_polygon_frame("OctaViolet", octa_vio, octa_cyn, 0.18, 0.11, violet, parent=root)
create_polygon_frame("OctaCyan", octa_cyn, octa_in, 0.18, 0.115, mats["cyan"], parent=root)

# 8 Internal radiating PCB circuit traces + node pads inside CPU well
for i in range(8):
    deg = i * 45.0
    rad = math.radians(deg)
    t_len = 0.24 if i % 2 == 0 else 0.20
    create_box(f"CpuTrace_{i}", 0.011, t_len, 0.04, (0.20 * math.cos(rad), 0.20 * math.sin(rad), 0.095), (0, 0, rad - math.pi / 2), mats["cyan"], parent=root, bevel_frac=0.0)
    create_diamond(f"CpuNode_{i}", 0.025, 0.025, 0.04, 0.0, (0.31 * math.cos(rad), 0.31 * math.sin(rad), 0.095), 0.0, mats["cyan"], parent=root)

# Central Glowing Faceted Violet/White Diamond Crystal
create_diamond("KernelCrystalOuter", 0.17, 0.17, 0.18, -0.02, (0, 0, 0.11), 0.0, violet, parent=root)
create_diamond("KernelCrystalInner", 0.10, 0.10, 0.21, 0.0, (0, 0, 0.13), 0.0, mats["cyan"], parent=root)
create_diamond("KernelCore", 0.055, 0.055, 0.23, 0.0, (0, 0, 0.15), 0.0, mats["core_white"], parent=root)
export_glb("emblem_kernel.glb")

# 2. CYBERSEC & OPS (Sloped-Bevel 3D Heraldic Shield + Dual Silver Rings + Tactical Reticle)
bpy.ops.wm.read_factory_settings(use_empty=True)
root, mats = build_base_frame((0.04, 0.78, 0.52))
emerald = make_mat("EmeraldGlow", (0.04, 0.80, 0.52), metallic=0.15, roughness=0.14, emission=(0.04, 0.80, 0.52), emission_strength=2.4)

# Second inner silver ring with 4 diagonal rivets + left/right emerald diamond pips
create_ring("SecSecondSeam", 0.935, 0.955, 0.14, 72, mats["seam"], z=0.04, parent=root)
create_ring("SecSecondSilver", 0.84, 0.935, 0.15, 72, mats["silver_hi"], z=0.045, parent=root)
for deg in (45, 135, 225, 315):
    rad = math.radians(deg)
    create_cyl(f"SecSilverRivet_{deg}", 0.020, 0.04, (0.888 * math.cos(rad), 0.888 * math.sin(rad), 0.125), mats["seam"], parent=root)
    create_box(f"SecDiagTick_{deg}", 0.016, 0.09, 0.05, (0.71 * math.cos(rad), 0.71 * math.sin(rad), 0.04), (0, 0, rad - math.pi / 2), emerald, parent=root, bevel_frac=0.0)
for deg in (0, 90, 180, 270):
    rad = math.radians(deg)
    create_box(f"SecCardTick_{deg}", 0.018, 0.09, 0.05, (0.888 * math.cos(rad), 0.888 * math.sin(rad), 0.125), (0, 0, rad - math.pi / 2), mats["cyan"], parent=root, bevel_frac=0.0)
for sign in (-1, 1):
    create_diamond(f"SecSidePip_{sign}", 0.032, 0.065, 0.06, -0.02, (sign * 0.67, 0.0, 0.06), math.pi / 2, emerald, parent=root)

# Glowing emerald ring + 60-tick inner dial
create_ring("SecInnerRing", 0.735, 0.77, 0.13, 72, emerald, z=0.045, parent=root)
for i in range(60):
    deg = i * 6.0
    rad = math.radians(deg)
    create_box(f"SecInnerTick_{i}", 0.008, 0.042, 0.04, (0.645 * math.cos(rad), 0.645 * math.sin(rad), 0.025), (0, 0, rad - math.pi / 2), mats["silver"], parent=root, bevel_frac=0.0)

# True 3D Sloped-Bevel Heraldic 6-Point Shield
shield_outer = [(0.0, 0.74), (0.61, 0.36), (0.50, -0.35), (0.0, -0.74), (-0.50, -0.35), (-0.61, 0.36)]
shield_mid = [(x * 0.80, y * 0.80) for x, y in shield_outer]
shield_seam = [(x * 0.76, y * 0.76) for x, y in shield_outer]
shield_inner = [(x * 0.70, y * 0.70) for x, y in shield_outer]

# Deep dark shield backing plate
mesh_sw = bpy.data.meshes.new("ShieldWell")
bm_sw = bmesh.new()
sw_verts = [bm_sw.verts.new((x, y, 0.07)) for x, y in shield_mid]
bm_sw.faces.new(sw_verts)
bmesh.ops.recalc_face_normals(bm_sw, faces=bm_sw.faces)
bm_sw.to_mesh(mesh_sw)
bm_sw.free()
obj_sw = bpy.data.objects.new("ShieldWell", mesh_sw)
obj_sw.data.materials.append(mats["navy"])
link_obj(obj_sw, root)

create_sloped_frame("ShieldArmor", shield_outer, shield_mid, 0.02, 0.21, 0.045, mats["steel_armor"], parent=root)
create_polygon_frame("ShieldSeam", shield_mid, shield_seam, 0.17, 0.11, mats["seam"], parent=root)
create_polygon_frame("ShieldEmerald", shield_seam, shield_inner, 0.18, 0.12, emerald, parent=root)

# Top & Bottom center armor seam ridges + 4 cyan corner accent tabs
create_box("ShieldTopRidge", 0.020, 0.15, 0.06, (0.0, 0.62, 0.205), (0, 0, 0), mats["seam"], parent=root, bevel_frac=0.0)
create_box("ShieldBotRidge", 0.020, 0.15, 0.06, (0.0, -0.62, 0.205), (0, 0, 0), mats["seam"], parent=root, bevel_frac=0.0)
for cx, cy, rz in ((0.40, 0.39, -0.56), (-0.40, 0.39, 0.56), (0.37, -0.35, 0.58), (-0.37, -0.35, -0.58)):
    create_box(f"ShieldCyanTab_{cx}_{cy}", 0.15, 0.036, 0.06, (cx, cy, 0.195), (0, 0, rz), mats["cyan"], parent=root, bevel_frac=0.0)

# Tactical Crosshair, Diamond Target Frame, Broken Circle & L-Corner Brackets inside Shield
create_box("CrossH", 0.64, 0.026, 0.05, (0, 0, 0.135), (0, 0, 0), emerald, parent=root, bevel_frac=0.0)
create_box("CrossV", 0.026, 0.64, 0.05, (0, 0, 0.135), (0, 0, 0), emerald, parent=root, bevel_frac=0.0)
for d in (-0.17, -0.095, 0.095, 0.17):
    create_box(f"TickH_{d}", 0.012, 0.055, 0.055, (d, 0, 0.14), (0, 0, 0), emerald, parent=root, bevel_frac=0.0)
    create_box(f"TickV_{d}", 0.055, 0.012, 0.055, (0, d, 0.14), (0, 0, 0), emerald, parent=root, bevel_frac=0.0)

diamond_o = [(0.0, 0.31), (0.31, 0.0), (0.0, -0.31), (-0.31, 0.0)]
diamond_i = [(0.0, 0.255), (0.255, 0.0), (0.0, -0.255), (-0.255, 0.0)]
create_polygon_frame("TargetDiamond", diamond_o, diamond_i, 0.06, 0.145, emerald, parent=root)

for q in range(4):
    a_mid = q * 90.0 + 45.0
    create_arc_ring(f"ReticleArc_{q}", 0.115, 0.138, 0.05, a_mid - 22.0, a_mid + 22.0, 8, mats["cyan"], z=0.14, parent=root)
    sx = 1 if q in (0, 3) else -1
    sy = 1 if q in (0, 1) else -1
    create_box(f"LBracketH_{q}", 0.09, 0.018, 0.05, (sx * 0.21, sy * 0.24, 0.135), (0, 0, 0), mats["cyan"], parent=root, bevel_frac=0.0)
    create_box(f"LBracketV_{q}", 0.018, 0.09, 0.05, (sx * 0.25, sy * 0.20, 0.135), (0, 0, 0), mats["cyan"], parent=root, bevel_frac=0.0)

create_diamond("SecCore", 0.055, 0.055, 0.08, 0.0, (0, 0, 0.145), 0.0, emerald, parent=root)
create_diamond("SecCoreCenter", 0.028, 0.028, 0.09, 0.0, (0, 0, 0.155), 0.0, mats["core_white"], parent=root)
export_glb("emblem_cybersec.glb")

# 3. ASURA SYSTEMS (3-Fold Interlocking Mechanical Triquetra + Hexagonal Crimson Reactor Core)
bpy.ops.wm.read_factory_settings(use_empty=True)
root, mats = build_base_frame((0.96, 0.14, 0.30))
crimson = make_mat("CrimsonGem", (0.96, 0.10, 0.26), metallic=0.22, roughness=0.14, emission=(0.96, 0.10, 0.26), emission_strength=2.3)
crimson_deep = make_mat("CrimsonDeep", (0.62, 0.04, 0.16), metallic=0.35, roughness=0.20, emission=(0.62, 0.04, 0.16), emission_strength=1.3)

# Inner crimson & cyan segmented telemetry arcs on the dial
for k in range(3):
    a_mid = k * 120.0 + 30.0
    create_arc_ring(f"AsuraDialRed_{k}", 0.80, 0.825, 0.04, a_mid - 26.0, a_mid + 26.0, 14, crimson, z=0.02, parent=root)
    create_arc_ring(f"AsuraDialCyan_{k}", 0.70, 0.725, 0.04, a_mid - 22.0, a_mid + 22.0, 12, mats["cyan"], z=0.02, parent=root)

# 3 Interlocking Mechanical Triquetra Lobes (centered at 90, 210, 330 deg)
for k, deg in enumerate((90.0, 210.0, 330.0)):
    rad = math.radians(deg)
    lobe_grp = bpy.data.objects.new(f"TriquetraLobe_{k}", None)
    lobe_grp.location = (0.36 * math.cos(rad), 0.36 * math.sin(rad), 0.08 + k * 0.015)
    link_obj(lobe_grp, root)

    # Sweeping dark-steel outer armor arc + recessed seam + glowing crimson conduit
    create_arc_ring(f"LobeSteel_{k}", 0.36, 0.56, 0.11, deg - 108.0, deg + 108.0, 32, mats["steel_armor"], z=0.0, parent=lobe_grp)
    create_arc_ring(f"LobeCrimson_{k}", 0.32, 0.36, 0.12, deg - 95.0, deg + 95.0, 28, crimson, z=0.01, parent=lobe_grp)
    create_arc_ring(f"LobeSeam_{k}", 0.56, 0.58, 0.10, deg - 108.0, deg + 108.0, 32, mats["seam"], z=0.0, parent=lobe_grp)

    # Apex clamp block with glowing cyan triangle/diamond indicator
    ax = 0.90 * math.cos(rad)
    ay = 0.90 * math.sin(rad)
    create_box(f"ApexClamp_{k}", 0.22, 0.18, 0.16, (ax, ay, 0.12), (0, 0, rad - math.pi / 2), mats["steel_clamp"], parent=root)
    create_diamond(f"ApexCyan_{k}", 0.045, 0.055, 0.04, 0.0, (0.91 * math.cos(rad), 0.91 * math.sin(rad), 0.205), rad - math.pi / 2, mats["cyan"], parent=root)

# Central Hexagonal Crimson Reactor Core (vertices at 30, 90, 150, 210, 270, 330 deg)
hex_outer = [(0.50 * math.cos(math.radians(i * 60 + 30)), 0.50 * math.sin(math.radians(i * 60 + 30))) for i in range(6)]
hex_mid = [(x * 0.80, y * 0.80) for x, y in hex_outer]
hex_crim = [(x * 0.72, y * 0.72) for x, y in hex_outer]

# Dark reactor backing plate
mesh_hr = bpy.data.meshes.new("HexReactorWell")
bm_hr = bmesh.new()
hr_verts = [bm_hr.verts.new((x, y, 0.13)) for x, y in hex_mid]
bm_hr.faces.new(hr_verts)
bmesh.ops.recalc_face_normals(bm_hr, faces=bm_hr.faces)
bm_hr.to_mesh(mesh_hr)
bm_hr.free()
obj_hr = bpy.data.objects.new("HexReactorWell", mesh_hr)
obj_hr.data.materials.append(mats["navy"])
link_obj(obj_hr, root)

create_sloped_frame("HexReactorBezel", hex_outer, hex_mid, 0.08, 0.24, 0.04, mats["steel_armor"], parent=root)
create_polygon_frame("HexReactorGlowRim", hex_mid, hex_crim, 0.17, 0.16, crimson, parent=root)

# 6 Silver Corner Clamp Brackets + Rivets + Cyan Emitter Bars
for i in range(6):
    deg = i * 60.0 + 30.0
    rad = math.radians(deg)
    create_box(f"HexClamp_{i}", 0.09, 0.14, 0.10, (0.45 * math.cos(rad), 0.45 * math.sin(rad), 0.22), (0, 0, rad - math.pi / 2), mats["silver_hi"], parent=root)
    create_cyl(f"HexRivet_{i}", 0.015, 0.04, (0.47 * math.cos(rad), 0.47 * math.sin(rad), 0.275), mats["seam"], parent=root)
    create_box(f"HexCyanPin_{i}", 0.025, 0.08, 0.06, (0.28 * math.cos(rad), 0.28 * math.sin(rad), 0.175), (0, 0, rad - math.pi / 2), mats["cyan"], parent=root, bevel_frac=0.0)

# Stepped Central Glowing Crimson Hexagonal Core
create_ring("ReactorRingOuter", 0.15, 0.23, 0.06, 6, crimson_deep, z=0.17, parent=root)
create_ring("ReactorRingMid", 0.08, 0.15, 0.08, 6, crimson, z=0.185, parent=root)
create_cyl("ReactorCoreCenter", 0.085, 0.10, (0, 0, 0.195), mats["core_white"], parent=root, segments=6)

export_glb("emblem_asura.glb")

# 4. FULL-STACK DEV (Upright Isometric 3-Tier Server Stack + Hex Socket + Silver Chevrons)
bpy.ops.wm.read_factory_settings(use_empty=True)
root, mats = build_base_frame((0.02, 0.72, 0.90))

# Second inner silver ring with 4 diagonal rivets + glowing cyan inner ring + 60-tick dial
create_ring("StackSecondSeam", 0.935, 0.955, 0.14, 72, mats["seam"], z=0.04, parent=root)
create_ring("StackSecondSilver", 0.84, 0.935, 0.15, 72, mats["silver_hi"], z=0.045, parent=root)
for deg in (45, 135, 225, 315):
    rad = math.radians(deg)
    create_cyl(f"StackRivet_{deg}", 0.020, 0.04, (0.888 * math.cos(rad), 0.888 * math.sin(rad), 0.125), mats["seam"], parent=root)
create_ring("StackInnerRing", 0.73, 0.765, 0.12, 72, mats["cyan"], z=0.045, parent=root)
for i in range(60):
    deg = i * 6.0
    rad = math.radians(deg)
    create_box(f"StackInnerTick_{i}", 0.008, 0.038, 0.04, (0.64 * math.cos(rad), 0.64 * math.sin(rad), 0.025), (0, 0, rad - math.pi / 2), mats["silver"], parent=root, bevel_frac=0.0)

# Upright isometric stack (ZYX: 45 deg Z makes plates diamonds, -58 deg X stands stack vertically)
stack_grp = bpy.data.objects.new("ServerStack", None)
stack_grp.rotation_mode = 'ZYX'
stack_grp.rotation_euler = (math.radians(-58), 0.0, math.radians(45))
stack_grp.location = (0, 0, 0.44)
link_obj(stack_grp, root)

for idx, tier_z in enumerate((-0.30, 0.0, 0.30)):
    create_box(f"PlateRim_{idx}", 0.56, 0.56, 0.05, (0, 0, tier_z - 0.015), (0, 0, 0), mats["steel_armor"], parent=stack_grp)
    create_box(f"Plate_{idx}", 0.52, 0.52, 0.05, (0, 0, tier_z + 0.015), (0, 0, 0), mats["silver_hi"], parent=stack_grp)
    # Glowing cyan edge strips on lower/mid tiers
    create_box(f"PlateEdgeGlow_{idx}", 0.54, 0.54, 0.018, (0, 0, tier_z), (0, 0, 0), mats["cyan"], parent=stack_grp, bevel_frac=0.0)
    if idx == 2:
        # Top plate hex socket + 4 corner cyan circuit dots
        create_ring("TopHexSocket", 0.06, 0.11, 0.03, 6, mats["steel_armor"], z=tier_z + 0.045, parent=stack_grp)
        create_ring("TopHexGlow", 0.04, 0.06, 0.035, 6, mats["cyan"], z=tier_z + 0.048, parent=stack_grp)
        for dx, dy in ((0.18, 0.0), (-0.18, 0.0), (0.0, 0.18), (0.0, -0.18)):
            create_cyl(f"TopDot_{dx}_{dy}", 0.022, 0.03, (dx, dy, tier_z + 0.045), mats["cyan"], parent=stack_grp)
    else:
        # Glowing cyan core block between tiers
        create_box(f"TierCore_{idx}", 0.18, 0.18, 0.14, (0, 0, tier_z + 0.14), (0, 0, 0), mats["cyan"], parent=stack_grp)

for px in (-0.18, 0.18):
    for py in (-0.18, 0.18):
        create_cyl(f"Pillar_{px}_{py}", 0.028, 0.62, (px, py, 0.0), mats["cyan"], parent=stack_grp)

# Left & Right Silver Chevron Brackets with Cyan Inner Glow
for sign in (-1, 1):
    cx = sign * 0.68
    chev_o = [(cx - sign * 0.12, 0.24), (cx + sign * 0.08, 0.0), (cx - sign * 0.12, -0.24), (cx - sign * 0.20, -0.16), (cx - sign * 0.05, 0.0), (cx - sign * 0.20, 0.16)]
    # Build two angled chevron arms cleanly
    create_box(f"ChevTop_{sign}", 0.065, 0.24, 0.09, (cx - sign * 0.03, 0.09, 0.11), (0, 0, sign * 0.72), mats["silver_hi"], parent=root)
    create_box(f"ChevBot_{sign}", 0.065, 0.24, 0.09, (cx - sign * 0.03, -0.09, 0.11), (0, 0, -sign * 0.72), mats["silver_hi"], parent=root)
    create_box(f"ChevGlowTop_{sign}", 0.024, 0.18, 0.10, (cx - sign * 0.05, 0.07, 0.12), (0, 0, sign * 0.72), mats["cyan"], parent=root, bevel_frac=0.0)
    create_box(f"ChevGlowBot_{sign}", 0.024, 0.18, 0.10, (cx - sign * 0.05, -0.07, 0.12), (0, 0, -sign * 0.72), mats["cyan"], parent=root, bevel_frac=0.0)

export_glb("emblem_fullstack.glb")

# 5. 3D & SIMULATION (Full Non-Clipping X-Crossed Gimbal Rings + Pivot Collars + Geodesic Icosahedron)
bpy.ops.wm.read_factory_settings(use_empty=True)
root, mats = build_base_frame((0.14, 0.86, 0.76))
teal = make_mat("TealGlow", (0.14, 0.88, 0.78), metallic=0.15, roughness=0.14, emission=(0.14, 0.88, 0.78), emission_strength=2.3)
teal_glass = make_mat("TealGlass", (0.04, 0.28, 0.28), metallic=0.35, roughness=0.22, emission=(0.04, 0.34, 0.32), emission_strength=0.45)

# Inner silver collar with glowing teal inner rim + 4 cardinal teal lug tabs
create_ring("SpatialInnerSilver", 0.80, 0.91, 0.13, 72, mats["silver_hi"], z=0.04, parent=root)
create_ring("SpatialInnerTeal", 0.775, 0.80, 0.14, 72, teal, z=0.05, parent=root)
for deg in (0, 90, 180, 270):
    rad = math.radians(deg)
    create_box(f"CardTab_{deg}", 0.14, 0.11, 0.15, (0.83 * math.cos(rad), 0.83 * math.sin(rad), 0.055), (0, 0, rad - math.pi / 2), teal, parent=root)
    create_cyl(f"CardTabRivet_{deg}", 0.018, 0.04, (0.84 * math.cos(rad), 0.84 * math.sin(rad), 0.13), mats["seam"], parent=root)

# Fine 60-tick inner dial + cardinal crosshair lines
for i in range(60):
    deg = i * 6.0
    rad = math.radians(deg)
    create_box(f"InnerTealTick_{i}", 0.008, 0.038, 0.04, (0.68 * math.cos(rad), 0.68 * math.sin(rad), 0.025), (0, 0, rad - math.pi / 2), teal, parent=root, bevel_frac=0.0)
for deg in (0, 90, 180, 270):
    rad = math.radians(deg)
    create_box(f"InnerCross_{deg}", 0.014, 0.24, 0.04, (0.62 * math.cos(rad), 0.62 * math.sin(rad), 0.025), (0, 0, rad - math.pi / 2), teal, parent=root, bevel_frac=0.0)

# 2 Full Non-Clipping X-Crossed Gimbal Ellipses (tall ellipses tilted +/-32 deg around Z, 52 deg around Y)
for idx, z_deg in enumerate((32.0, -32.0)):
    g = bpy.data.objects.new(f"Gimbal_{idx}", None)
    g.rotation_mode = 'XYZ'
    g.rotation_euler = (0.0, math.radians(52), math.radians(z_deg))
    g.location = (0, 0, 0.56)
    link_obj(g, root)
    create_ring(f"GimbalSilver_{idx}", 0.56, 0.64, 0.085, 64, mats["silver_hi"], z=0.0, parent=g)
    create_ring(f"GimbalTealEdge_{idx}", 0.545, 0.56, 0.09, 64, teal, z=0.0, parent=g)

# 4 Diagonal Gimbal Pivot/Clamp Collars at +/-48 deg
for deg in (48, 132, 228, 312):
    rad = math.radians(deg)
    create_box(f"GimbalCollar_{deg}", 0.09, 0.14, 0.12, (0.58 * math.cos(rad), 0.58 * math.sin(rad), 0.56), (0, 0, rad - math.pi / 2), mats["silver"], parent=root)
    create_cyl(f"GimbalPin_{deg}", 0.032, 0.18, (0.64 * math.cos(rad), 0.64 * math.sin(rad), 0.56), rot_xyz=(math.pi / 2, 0, rad - math.pi / 2), mat=mats["steel_clamp"], parent=root)

# Central Glowing Teal Icosahedron (dark-teal faceted core + bright wireframe lattice)
ico_grp = bpy.data.objects.new("IcoLattice", None)
ico_grp.location = (0, 0, 0.42)
ico_grp.rotation_euler = (math.radians(31.7), 0.0, math.radians(18.0))
link_obj(ico_grp, root)

ico_solid_mesh = bpy.data.meshes.new("IcoSolid")
bm_solid = bmesh.new()
bmesh.ops.create_icosphere(bm_solid, subdivisions=1, radius=0.335)
bm_solid.to_mesh(ico_solid_mesh)
bm_solid.free()
ico_solid_obj = bpy.data.objects.new("IcoSolid", ico_solid_mesh)
ico_solid_obj.data.materials.append(teal_glass)
link_obj(ico_solid_obj, ico_grp)

bm_ico = bmesh.new()
bmesh.ops.create_icosphere(bm_ico, subdivisions=1, radius=0.348)
for idx, edge in enumerate(bm_ico.edges):
    create_strut(f"IcoEdge_{idx}", edge.verts[0].co, edge.verts[1].co, 0.014, teal, parent=ico_grp)
bm_ico.free()

export_glb("emblem_spatial.glb")
