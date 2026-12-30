import math
import os
import bpy
import bmesh
from mathutils import Matrix


def clear_scene():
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


def link_obj(obj, parent=None):
    bpy.context.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def create_extruded_poly(name, pts_2d, z_min, z_max, mat, bevel_width=0.0, parent=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts_b = [bm.verts.new((x, y, z_min)) for (x, y) in pts_2d]
    verts_t = [bm.verts.new((x, y, z_max)) for (x, y) in pts_2d]
    bm.verts.ensure_lookup_table()

    area = sum(
        pts_2d[i][0] * pts_2d[(i + 1) % len(pts_2d)][1]
        - pts_2d[(i + 1) % len(pts_2d)][0] * pts_2d[i][1]
        for i in range(len(pts_2d))
    )
    if area < 0:
        verts_b.reverse()
        verts_t.reverse()

    bm.faces.new(list(reversed(verts_b)))
    bm.faces.new(verts_t)
    n = len(verts_b)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([verts_b[i], verts_b[j], verts_t[j], verts_t[i]])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel_width > 0.0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=bevel_width,
            segments=2,
            profile=0.5,
            affect="EDGES",
            clamp_overlap=True,
        )
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    return link_obj(obj, parent)


def create_frame_loop(name, outer_pts, inner_pts, z_min, z_max, mat, bevel_width=0.0, parent=None):
    assert len(outer_pts) == len(inner_pts)
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    n = len(outer_pts)

    ob = [bm.verts.new((x, y, z_min)) for (x, y) in outer_pts]
    ot = [bm.verts.new((x, y, z_max)) for (x, y) in outer_pts]
    ib = [bm.verts.new((x, y, z_min)) for (x, y) in inner_pts]
    it = [bm.verts.new((x, y, z_max)) for (x, y) in inner_pts]

    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([it[i], it[j], ot[j], ot[i]])
        bm.faces.new([ob[i], ob[j], ib[j], ib[i]])
        bm.faces.new([ob[i], ot[i], ot[j], ob[j]])
        bm.faces.new([ib[i], ib[j], it[j], it[i]])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel_width > 0.0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=bevel_width,
            segments=2,
            profile=0.5,
            affect="EDGES",
            clamp_overlap=True,
        )
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    return link_obj(obj, parent)


def create_box(name, cx, cy, w, h, z_min, z_max, mat, bevel_width=0.0, angle_deg=0.0, parent=None):
    hw, hh = w / 2.0, h / 2.0
    pts = [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)]
    rad = math.radians(angle_deg)
    ca, sa = math.cos(rad), math.sin(rad)
    rot_pts = [(cx + x * ca - y * sa, cy + x * sa + y * ca) for (x, y) in pts]
    return create_extruded_poly(name, rot_pts, z_min, z_max, mat, bevel_width=bevel_width, parent=parent)


def create_cylinder(name, cx, cy, r, z_min, z_max, mat, segments=20, parent=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=r,
        radius2=r,
        depth=(z_max - z_min),
        matrix=Matrix.Translation((cx, cy, (z_min + z_max) / 2.0)),
    )
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    return link_obj(obj, parent)


def chamfer_rect_pts(hx, hy, ch):
    return [
        (-hx + ch, -hy),
        (hx - ch, -hy),
        (hx, -hy + ch),
        (hx, hy - ch),
        (hx - ch, hy),
        (-hx + ch, hy),
        (-hx, hy - ch),
        (-hx, -hy + ch),
    ]


def build_hud_frame():
    """Build 1:1 landscape 3:2 mecha HUD frame (X in [-1, 1], Y in [-0.66, 0.66])."""
    clear_scene()

    mat_seam = make_mat("DarkSeam", (0.04, 0.06, 0.11), metallic=0.45, roughness=0.55)
    mat_armor_dark = make_mat("ArmorDark", (0.11, 0.16, 0.25), metallic=0.72, roughness=0.36)
    mat_armor_mid = make_mat("ArmorMid", (0.18, 0.26, 0.37), metallic=0.78, roughness=0.28)
    mat_armor_light = make_mat("ArmorLight", (0.27, 0.36, 0.48), metallic=0.82, roughness=0.24)
    mat_silver = make_mat("SilverBevel", (0.76, 0.84, 0.94), metallic=0.42, roughness=0.26)
    mat_silver_dark = make_mat("SilverShadow", (0.50, 0.58, 0.70), metallic=0.48, roughness=0.30)
    mat_rivet = make_mat("RivetSteel", (0.45, 0.54, 0.66), metallic=0.75, roughness=0.22)
    mat_cyan_glow = make_mat(
        "CyanGlow",
        (0.14, 0.76, 1.0),
        metallic=0.05,
        roughness=0.18,
        emission=(0.16, 0.80, 1.0),
        emission_strength=2.2,
    )

    root = bpy.data.objects.new("HudFrameRoot", None)
    link_obj(root)

    # 1. Outer Dark Recessed Backing Frame
    outer_seam = chamfer_rect_pts(0.985, 0.650, 0.125)
    inner_seam = chamfer_rect_pts(0.840, 0.520, 0.072)
    create_frame_loop("RecessBackingFrame", outer_seam, inner_seam, -0.036, 0.004, mat_seam, bevel_width=0.003, parent=root)

    # 2. Inner Ice-Silver Chamfered Frame + Cardinal Stepped Bridges & Split Tabs
    silver_out = chamfer_rect_pts(0.885, 0.562, 0.088)
    silver_in = chamfer_rect_pts(0.844, 0.524, 0.072)
    create_frame_loop("SilverInnerFrame", silver_out, silver_in, 0.004, 0.024, mat_silver, bevel_width=0.004, parent=root)

    silver_lip_out = chamfer_rect_pts(0.896, 0.573, 0.092)
    create_frame_loop("SilverLipFrame", silver_lip_out, silver_out, 0.002, 0.014, mat_silver_dark, bevel_width=0.002, parent=root)

    # Stepped inner silver bars + split center tabs on top & bottom
    for sy in (1, -1):
        step_bar = [
            (-0.34, sy * 0.506),
            (0.34, sy * 0.506),
            (0.31, sy * 0.548),
            (-0.31, sy * 0.548),
        ]
        create_extruded_poly(f"TB_SilverStep_{sy}", step_bar, 0.006, 0.024, mat_silver, bevel_width=0.003, parent=root)
        for sx in (-1, 1):
            tab = [
                (sx * 0.006, sy * 0.516),
                (sx * 0.072, sy * 0.516),
                (sx * 0.058, sy * 0.556),
                (sx * 0.006, sy * 0.556),
            ]
            create_extruded_poly(f"TB_Tab_{sy}_{sx}", tab, 0.014, 0.032, mat_silver, bevel_width=0.003, parent=root)

    # Stepped inner silver bars + split center tabs on left & right
    for sx in (1, -1):
        side_step = [
            (sx * 0.824, -0.22),
            (sx * 0.866, -0.19),
            (sx * 0.866, 0.19),
            (sx * 0.824, 0.22),
        ]
        create_extruded_poly(f"LR_SilverStep_{sx}", side_step, 0.006, 0.024, mat_silver, bevel_width=0.003, parent=root)
        for sy in (-1, 1):
            tab = [
                (sx * 0.838, sy * 0.006),
                (sx * 0.878, sy * 0.006),
                (sx * 0.878, sy * 0.052),
                (sx * 0.838, sy * 0.066),
            ]
            create_extruded_poly(f"LR_Tab_{sx}_{sy}", tab, 0.014, 0.032, mat_silver, bevel_width=0.003, parent=root)

    # 3. Top & Bottom Outer Armor Bridges + Flanking Cyan LED Strips
    for sy in (1, -1):
        bridge = [
            (-0.74, sy * 0.592),
            (0.74, sy * 0.592),
            (0.81, sy * 0.635),
            (0.49, sy * 0.635),
            (0.45, sy * 0.656),
            (-0.45, sy * 0.656),
            (-0.49, sy * 0.635),
            (-0.81, sy * 0.635),
        ]
        create_extruded_poly(f"TB_Bridge_{sy}", bridge, 0.004, 0.032, mat_armor_mid, bevel_width=0.004, parent=root)

        center_cap = [
            (-0.28, sy * 0.596),
            (0.28, sy * 0.596),
            (0.32, sy * 0.646),
            (-0.32, sy * 0.646),
        ]
        create_extruded_poly(f"TB_CenterCap_{sy}", center_cap, 0.018, 0.038, mat_armor_dark, bevel_width=0.003, parent=root)

        for sx in (-1, 1):
            create_cylinder(f"TB_Socket_{sy}_{sx}", sx * 0.435, sy * 0.628, 0.013, 0.026, 0.034, mat_seam, parent=root)
            create_cylinder(f"TB_Rivet_{sy}_{sx}", sx * 0.435, sy * 0.628, 0.0085, 0.032, 0.040, mat_rivet, parent=root)

            led_pts = [
                (sx * 0.485, sy * 0.576),
                (sx * 0.720, sy * 0.576),
                (sx * 0.740, sy * 0.596),
                (sx * 0.505, sy * 0.596),
            ]
            create_extruded_poly(f"TB_LED_{sy}_{sx}", led_pts, 0.008, 0.022, mat_cyan_glow, bevel_width=0.002, parent=root)

    # 4. Left & Right Side Armor Rails + Cyan LED Strips
    for sx in (1, -1):
        for sy in (1, -1):
            wing_pts = [
                (sx * 0.910, sy * 0.125),
                (sx * 0.975, sy * 0.155),
                (sx * 0.975, sy * 0.340),
                (sx * 0.935, sy * 0.372),
                (sx * 0.910, sy * 0.372),
            ]
            create_extruded_poly(f"SideWing_{sx}_{sy}", wing_pts, 0.004, 0.034, mat_armor_mid, bevel_width=0.004, parent=root)

            create_cylinder(f"SideSocket_{sx}_{sy}", sx * 0.932, sy * 0.315, 0.012, 0.026, 0.036, mat_seam, parent=root)
            create_cylinder(f"SideRivet_{sx}_{sy}", sx * 0.932, sy * 0.315, 0.008, 0.034, 0.042, mat_rivet, parent=root)

            v_led = [
                (sx * 0.902, sy * 0.370),
                (sx * 0.924, sy * 0.370),
                (sx * 0.924, sy * 0.500),
                (sx * 0.902, sy * 0.484),
            ]
            create_extruded_poly(f"SideLED_Outer_{sx}_{sy}", v_led, 0.008, 0.022, mat_cyan_glow, bevel_width=0.002, parent=root)

        mid_rail = [
            (sx * 0.910, -0.132),
            (sx * 0.960, -0.112),
            (sx * 0.960, 0.112),
            (sx * 0.910, 0.132),
        ]
        create_extruded_poly(f"SideMidRail_{sx}", mid_rail, 0.004, 0.030, mat_armor_dark, bevel_width=0.003, parent=root)

        for sy in (1, -1):
            mid_led = [
                (sx * 0.892, sy * 0.115),
                (sx * 0.908, sy * 0.115),
                (sx * 0.908, sy * 0.275),
                (sx * 0.892, sy * 0.275),
            ]
            create_extruded_poly(f"SideLED_Mid_{sx}_{sy}", mid_led, 0.008, 0.020, mat_cyan_glow, bevel_width=0.002, parent=root)

    # 5. Four Corner Armor Pods + 45° Diagonal Clamp Straps + Dual Rivets
    for sx in (1, -1):
        for sy in (1, -1):
            pod_pts = [
                (sx * 0.785, sy * 0.625),
                (sx * 0.865, sy * 0.656),
                (sx * 0.990, sy * 0.535),
                (sx * 0.955, sy * 0.455),
                (sx * 0.845, sy * 0.560),
            ]
            create_extruded_poly(f"CornerPod_{sx}_{sy}", pod_pts, 0.006, 0.038, mat_armor_dark, bevel_width=0.004, parent=root)

            cx = sx * 0.875
            cy = sy * 0.555
            strap_angle = -45.0 if (sx * sy > 0) else 45.0
            create_box(
                f"CornerClamp_{sx}_{sy}",
                cx,
                cy,
                0.074,
                0.168,
                0.022,
                0.048,
                mat_armor_light,
                bevel_width=0.005,
                angle_deg=strap_angle,
                parent=root,
            )

            ux = sx * math.cos(math.radians(45.0))
            uy = sy * math.sin(math.radians(45.0))
            for d in (-0.046, 0.046):
                rx = cx + ux * d
                ry = cy + uy * d
                create_cylinder(f"ClampSocket_{sx}_{sy}_{d:.2f}", rx, ry, 0.017, 0.042, 0.050, mat_seam, parent=root)
                create_cylinder(f"ClampRivet_{sx}_{sy}_{d:.2f}", rx, ry, 0.011, 0.046, 0.055, mat_rivet, parent=root)

    # 6. Inner Cyan HUD Corner Brackets & Ruler Ticks
    z_hud_b, z_hud_t = 0.004, 0.012
    for sx in (1, -1):
        for sy in (1, -1):
            create_box(f"HudBracketH_{sx}_{sy}", sx * 0.670, sy * 0.486, 0.160, 0.005, z_hud_b, z_hud_t, mat_cyan_glow, parent=root)
            create_box(f"HudBracketV_{sx}_{sy}", sx * 0.808, sy * 0.348, 0.005, 0.160, z_hud_b, z_hud_t, mat_cyan_glow, parent=root)
            chamfer_ang = -45.0 if (sx * sy > 0) else 45.0
            create_box(
                f"HudBracketDiag_{sx}_{sy}",
                sx * 0.778,
                sy * 0.456,
                0.084,
                0.005,
                z_hud_b,
                z_hud_t,
                mat_cyan_glow,
                angle_deg=chamfer_ang,
                parent=root,
            )
            create_box(
                f"HudCornerTick_{sx}_{sy}",
                sx * 0.764,
                sy * 0.442,
                0.0045,
                0.032,
                z_hud_b,
                z_hud_t,
                mat_cyan_glow,
                angle_deg=-chamfer_ang,
                parent=root,
            )

    # Top & Bottom Ruler Ticks
    for sy in (1, -1):
        for i in range(-12, 13):
            tx = i * 0.020
            is_center = i == 0
            is_major = i % 5 == 0
            tick_len = 0.026 if is_center else (0.018 if is_major else 0.011)
            tick_w = 0.006 if is_center else 0.004
            create_box(
                f"TB_Tick_{sy}_{i}",
                tx,
                sy * (0.486 - tick_len / 2.0),
                tick_w,
                tick_len,
                z_hud_b,
                z_hud_t,
                mat_cyan_glow,
                parent=root,
            )

    # Left & Right Ruler Ticks
    for sx in (1, -1):
        for i in range(-8, 9):
            ty = i * 0.020
            is_center = i == 0
            is_major = i % 5 == 0
            tick_len = 0.026 if is_center else (0.018 if is_major else 0.011)
            tick_w = 0.006 if is_center else 0.004
            create_box(
                f"LR_Tick_{sx}_{i}",
                sx * (0.808 - tick_len / 2.0),
                ty,
                tick_len,
                tick_w,
                z_hud_b,
                z_hud_t,
                mat_cyan_glow,
                parent=root,
            )

    return root


def export_glb(out_path):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=False,
        export_apply=True,
    )


def render_preview(preview_path):
    scene = bpy.context.scene
    scene.render.engine = (
        "BLENDER_EEVEE_NEXT"
        if "BLENDER_EEVEE_NEXT" in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
        else "BLENDER_EEVEE"
    )
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 800
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "AgX"

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = 2.15
    cam = bpy.data.objects.new("PreviewCam", cam_data)
    cam.location = (0.0, 0.0, 3.0)
    link_obj(cam)
    scene.camera = cam

    world = bpy.data.worlds.new("PreviewWorld")
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.02, 0.03, 0.06, 1.0)
        bg.inputs[1].default_value = 0.8
    scene.world = world

    key = bpy.data.lights.new("Key", type="SUN")
    key.energy = 3.2
    key_obj = bpy.data.objects.new("Key", key)
    key_obj.rotation_euler = (math.radians(-30), math.radians(20), 0.0)
    link_obj(key_obj)

    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    build_hud_frame()
    out_glb = os.path.abspath("public/assets/hud_frame.glb")
    export_glb(out_glb)
    print(f"Exported: {out_glb}")
    preview_png = os.path.abspath(
        r"C:\Users\sridh\.gemini\antigravity\brain\338a9b48-f6d2-4570-a2ad-7cf67ea774f7\scratch\hud_frame_preview.png"
    )
    render_preview(preview_png)
    print(f"Rendered preview: {preview_png}")
