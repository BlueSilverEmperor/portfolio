import math
import os
import bpy
import bmesh
from mathutils import Matrix, Vector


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
    """Create a solid extruded 3D prism from a closed 2D polygon (CCW or CW)."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts_b = [bm.verts.new((x, y, z_min)) for (x, y) in pts_2d]
    verts_t = [bm.verts.new((x, y, z_max)) for (x, y) in pts_2d]
    bm.verts.ensure_lookup_table()

    # Check signed area to keep normals outward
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
    """Create a closed extruded frame between matching outer and inner polygons."""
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
        # Top & bottom
        bm.faces.new([it[i], it[j], ot[j], ot[i]])
        bm.faces.new([ob[i], ob[j], ib[j], ib[i]])
        # Outer & inner walls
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
    """CCW 8-point chamfered rectangle centered at (0, 0)."""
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


def build_card_border(accent_base, accent_emission):
    clear_scene()

    # Materials matching the reference Border image
    mat_seam = make_mat("DarkSeam", (0.04, 0.06, 0.11), metallic=0.45, roughness=0.55)
    mat_armor_dark = make_mat("ArmorDark", (0.11, 0.16, 0.25), metallic=0.72, roughness=0.36)
    mat_armor_mid = make_mat("ArmorMid", (0.18, 0.26, 0.37), metallic=0.78, roughness=0.28)
    mat_armor_light = make_mat("ArmorLight", (0.27, 0.36, 0.48), metallic=0.82, roughness=0.24)
    mat_silver = make_mat("SilverBevel", (0.76, 0.84, 0.94), metallic=0.42, roughness=0.26)
    mat_silver_dark = make_mat("SilverShadow", (0.50, 0.58, 0.70), metallic=0.48, roughness=0.30)
    mat_rivet = make_mat("RivetSteel", (0.45, 0.54, 0.66), metallic=0.75, roughness=0.22)
    mat_accent_glow = make_mat(
        "AccentGlow",
        accent_base,
        metallic=0.05,
        roughness=0.18,
        emission=accent_emission,
        emission_strength=2.2,
    )
    mat_cyan_glow = make_mat(
        "CyanGlow",
        (0.14, 0.72, 0.98),
        metallic=0.05,
        roughness=0.18,
        emission=(0.14, 0.74, 1.0),
        emission_strength=2.0,
    )

    root = bpy.data.objects.new("KernelBorderRoot", None)
    link_obj(root)

    # 1. Outer Dark Recessed Backing Frame (gives silhouette + dark seam)
    outer_seam = chamfer_rect_pts(0.735, 0.985, 0.155)
    inner_seam = chamfer_rect_pts(0.548, 0.798, 0.088)
    create_frame_loop("RecessBackingFrame", outer_seam, inner_seam, -0.042, 0.004, mat_seam, bevel_width=0.003, parent=root)

    # 2. Inner Silver Chamfered Bevel Frame + Cardinal Split Tabs
    silver_out = chamfer_rect_pts(0.608, 0.858, 0.108)
    silver_in = chamfer_rect_pts(0.552, 0.802, 0.088)
    create_frame_loop("SilverInnerFrame", silver_out, silver_in, 0.004, 0.028, mat_silver, bevel_width=0.005, parent=root)

    # Thin outer shadow lip around silver frame
    silver_lip_out = chamfer_rect_pts(0.622, 0.872, 0.112)
    create_frame_loop("SilverLipFrame", silver_lip_out, silver_out, 0.002, 0.016, mat_silver_dark, bevel_width=0.003, parent=root)

    # Cardinal Split Silver Center Tabs (top, bottom, left, right)
    for sy in (1, -1):
        for sx in (-1, 1):
            pts = [
                (sx * 0.007, sy * 0.818),
                (sx * 0.072, sy * 0.818),
                (sx * 0.056, sy * 0.858),
                (sx * 0.007, sy * 0.858),
            ]
            create_extruded_poly(f"TopBotTab_{sy}_{sx}", pts, 0.018, 0.036, mat_silver, bevel_width=0.003, parent=root)

    for sx in (1, -1):
        for sy in (-1, 1):
            pts = [
                (sx * 0.568, sy * 0.007),
                (sx * 0.608, sy * 0.007),
                (sx * 0.608, sy * 0.056),
                (sx * 0.568, sy * 0.072),
            ]
            create_extruded_poly(f"SideTab_{sx}_{sy}", pts, 0.018, 0.036, mat_silver, bevel_width=0.003, parent=root)

    # 3. Top & Bottom Outer Armor Bridges + Flanking Violet LED Strips
    for sy in (1, -1):
        # Wide stepped outer armor cap across top/bottom
        top_bridge = [
            (-0.46, sy * 0.900),
            (0.46, sy * 0.900),
            (0.55, sy * 0.960),
            (0.32, sy * 0.960),
            (0.27, sy * 0.985),
            (-0.27, sy * 0.985),
            (-0.32, sy * 0.960),
            (-0.55, sy * 0.960),
        ]
        create_extruded_poly(f"TB_Bridge_{sy}", top_bridge, 0.004, 0.036, mat_armor_mid, bevel_width=0.005, parent=root)

        # Center raised trapezoidal plate
        center_cap = [
            (-0.18, sy * 0.905),
            (0.18, sy * 0.905),
            (0.22, sy * 0.972),
            (-0.22, sy * 0.972),
        ]
        create_extruded_poly(f"TB_CenterCap_{sy}", center_cap, 0.020, 0.044, mat_armor_dark, bevel_width=0.004, parent=root)

        # Rivets on top/bottom bridge shoulders
        for sx in (-1, 1):
            create_cylinder(f"TB_Socket_{sy}_{sx}", sx * 0.255, sy * 0.945, 0.015, 0.030, 0.038, mat_seam, parent=root)
            create_cylinder(f"TB_Rivet_{sy}_{sx}", sx * 0.255, sy * 0.945, 0.010, 0.036, 0.044, mat_rivet, parent=root)

            # Violet LED strip between bridge and corner (unobstructed in channel)
            led_pts = [
                (sx * 0.285, sy * 0.876),
                (sx * 0.485, sy * 0.876),
                (sx * 0.505, sy * 0.902),
                (sx * 0.305, sy * 0.902),
            ]
            create_extruded_poly(f"TB_LED_{sy}_{sx}", led_pts, 0.010, 0.026, mat_accent_glow, bevel_width=0.003, parent=root)

    # 4. Left & Right Side Armor Rails + Violet LED Strips
    for sx in (1, -1):
        # Upper & lower side armor wings
        for sy in (1, -1):
            wing_pts = [
                (sx * 0.648, sy * 0.160),
                (sx * 0.728, sy * 0.195),
                (sx * 0.728, sy * 0.515),
                (sx * 0.680, sy * 0.555),
                (sx * 0.648, sy * 0.555),
            ]
            create_extruded_poly(f"SideWing_{sx}_{sy}", wing_pts, 0.004, 0.038, mat_armor_mid, bevel_width=0.005, parent=root)

            # Inner side rivet
            create_cylinder(f"SideSocket_{sx}_{sy}", sx * 0.674, sy * 0.485, 0.014, 0.030, 0.040, mat_seam, parent=root)
            create_cylinder(f"SideRivet_{sx}_{sy}", sx * 0.674, sy * 0.485, 0.009, 0.038, 0.046, mat_rivet, parent=root)

            # Vertical violet LED strip (upper & lower)
            v_led = [
                (sx * 0.640, sy * 0.555),
                (sx * 0.668, sy * 0.555),
                (sx * 0.668, sy * 0.735),
                (sx * 0.640, sy * 0.715),
            ]
            create_extruded_poly(f"SideLED_Outer_{sx}_{sy}", v_led, 0.006, 0.022, mat_accent_glow, bevel_width=0.003, parent=root)

        # Mid-rail vertical bridge + inner mid violet LED strips
        mid_rail = [
            (sx * 0.648, -0.170),
            (sx * 0.708, -0.145),
            (sx * 0.708, 0.145),
            (sx * 0.648, 0.170),
        ]
        create_extruded_poly(f"SideMidRail_{sx}", mid_rail, 0.004, 0.034, mat_armor_dark, bevel_width=0.004, parent=root)

        for sy in (1, -1):
            mid_led = [
                (sx * 0.628, sy * 0.155),
                (sx * 0.646, sy * 0.155),
                (sx * 0.646, sy * 0.365),
                (sx * 0.628, sy * 0.365),
            ]
            create_extruded_poly(f"SideLED_Mid_{sx}_{sy}", mid_led, 0.006, 0.020, mat_accent_glow, bevel_width=0.002, parent=root)

    # 5. Four Corner Armor Pods + 45° Diagonal Clamp Straps + Dual Rivets
    for sx in (1, -1):
        for sy in (1, -1):
            # Corner armor housing
            pod_pts = [
                (sx * 0.525, sy * 0.945),
                (sx * 0.610, sy * 0.985),
                (sx * 0.745, sy * 0.850),
                (sx * 0.705, sy * 0.765),
                (sx * 0.595, sy * 0.875),
            ]
            create_extruded_poly(f"CornerPod_{sx}_{sy}", pod_pts, 0.006, 0.042, mat_armor_dark, bevel_width=0.005, parent=root)

            # Diagonal raised clamp strap across each corner
            cx = sx * 0.615
            cy = sy * 0.865
            angle = 45.0 if (sx * sy > 0) else -45.0
            # Note: strap runs perpendicular to corner bisector or along it:
            # In reference image, strap runs from outer corner inward (along 45° bisector!)
            strap_angle = -45.0 if (sx * sy > 0) else 45.0
            create_box(
                f"CornerClamp_{sx}_{sy}",
                cx,
                cy,
                0.088,
                0.195,
                0.024,
                0.056,
                mat_armor_light,
                bevel_width=0.006,
                angle_deg=strap_angle,
                parent=root,
            )

            # Dual rivets along each diagonal clamp strap
            ux = sx * math.cos(math.radians(45.0))
            uy = sy * math.sin(math.radians(45.0))
            for d in (-0.054, 0.054):
                rx = cx + ux * d
                ry = cy + uy * d
                create_cylinder(f"ClampSocket_{sx}_{sy}_{d:.2f}", rx, ry, 0.021, 0.048, 0.058, mat_seam, parent=root)
                create_cylinder(f"ClampRivet_{sx}_{sy}_{d:.2f}", rx, ry, 0.014, 0.054, 0.064, mat_rivet, parent=root)

    # 6. Inner Cyan HUD Corner Brackets & Ruler Tick Marks (with Violet Center Ticks)
    z_hud_b, z_hud_t = 0.004, 0.012
    # 4 Cyan chamfered corner brackets
    for sx in (1, -1):
        for sy in (1, -1):
            # Horizontal leg
            create_box(
                f"HudBracketH_{sx}_{sy}",
                sx * 0.375,
                sy * 0.772,
                0.175,
                0.007,
                z_hud_b,
                z_hud_t,
                mat_cyan_glow,
                parent=root,
            )
            # Vertical leg
            create_box(
                f"HudBracketV_{sx}_{sy}",
                sx * 0.522,
                sy * 0.625,
                0.007,
                0.175,
                z_hud_b,
                z_hud_t,
                mat_cyan_glow,
                parent=root,
            )
            # 45° corner chamfer segment connecting H and V
            chamfer_cx = sx * 0.492
            chamfer_cy = sy * 0.742
            chamfer_ang = -45.0 if (sx * sy > 0) else 45.0
            create_box(
                f"HudBracketDiag_{sx}_{sy}",
                chamfer_cx,
                chamfer_cy,
                0.086,
                0.007,
                z_hud_b,
                z_hud_t,
                mat_cyan_glow,
                angle_deg=chamfer_ang,
                parent=root,
            )
            # Small inward tick from corner chamfer
            create_box(
                f"HudCornerTick_{sx}_{sy}",
                sx * 0.478,
                sy * 0.728,
                0.006,
                0.036,
                z_hud_b,
                z_hud_t,
                mat_cyan_glow,
                angle_deg=-chamfer_ang,
                parent=root,
            )

    # Thin side guide lines on left/right
    for sx in (1, -1):
        create_box(f"HudSideGuide_{sx}", sx * 0.522, 0.0, 0.004, 0.58, z_hud_b, z_hud_t, mat_cyan_glow, parent=root)

    # Top & Bottom Ruler Ticks (X from -0.26 to +0.26, step 0.02)
    for sy in (1, -1):
        for i in range(-13, 14):
            tx = i * 0.020
            is_center = i == 0
            is_major = i % 5 == 0
            tick_len = 0.034 if is_center else (0.024 if is_major else 0.014)
            tick_w = 0.008 if is_center else 0.0045
            mat = mat_accent_glow if is_center else mat_cyan_glow
            create_box(
                f"TB_Tick_{sy}_{i}",
                tx,
                sy * (0.772 - tick_len / 2.0),
                tick_w,
                tick_len,
                z_hud_b,
                z_hud_t,
                mat,
                parent=root,
            )

    # Left & Right Ruler Ticks (Y from -0.28 to +0.28, step 0.02)
    for sx in (1, -1):
        for i in range(-14, 15):
            ty = i * 0.020
            is_center = i == 0
            is_major = i % 5 == 0
            tick_len = 0.034 if is_center else (0.024 if is_major else 0.014)
            tick_w = 0.008 if is_center else 0.0045
            mat = mat_accent_glow if is_center else mat_cyan_glow
            create_box(
                f"LR_Tick_{sx}_{i}",
                sx * (0.522 - tick_len / 2.0),
                ty,
                tick_len,
                tick_w,
                z_hud_b,
                z_hud_t,
                mat,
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
    scene.render.engine = "BLENDER_EEVEE_NEXT" if hasattr(bpy.types, "EEVEE") or "BLENDER_EEVEE_NEXT" in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items] else "BLENDER_EEVEE"
    scene.render.resolution_x = 900
    scene.render.resolution_y = 1200
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "AgX"

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = 2.15
    cam = bpy.data.objects.new("PreviewCam", cam_data)
    cam.location = (0.0, 0.0, 3.0)
    cam.rotation_euler = (0.0, 0.0, 0.0)
    link_obj(cam)
    scene.camera = cam

    # Dark studio lighting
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
    key_obj.location = (2.0, 3.0, 4.0)
    key_obj.rotation_euler = (math.radians(-30), math.radians(20), 0.0)
    link_obj(key_obj)

    rim = bpy.data.lights.new("Rim", type="SUN")
    rim.energy = 2.0
    rim.color = (0.55, 0.45, 1.0)
    rim_obj = bpy.data.objects.new("Rim", rim)
    rim_obj.location = (-2.0, -2.5, 3.0)
    rim_obj.rotation_euler = (math.radians(30), math.radians(-20), 0.0)
    link_obj(rim_obj)

    scene.render.filepath = preview_path
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    variants = [
        (
            "public/assets/border_kernel.glb",
            (0.48, 0.22, 0.98),
            (0.52, 0.22, 1.0),
            None,
        ),
        (
            "public/assets/border_cybersec.glb",
            (0.06, 0.85, 0.56),
            (0.08, 0.92, 0.62),
            None,
        ),
        (
            "public/assets/border_asura.glb",
            (0.96, 0.16, 0.34),
            (1.0, 0.20, 0.38),
            None,
        ),
        (
            "public/assets/border_fullstack.glb",
            (0.04, 0.74, 0.92),
            (0.06, 0.82, 1.0),
            None,
        ),
        (
            "public/assets/border_spatial.glb",
            (0.14, 0.88, 0.78),
            (0.18, 0.96, 0.84),
            r"C:\Users\sridh\.gemini\antigravity\brain\338a9b48-f6d2-4570-a2ad-7cf67ea774f7\scratch\spatial_border_preview.png",
        ),
        (
            "public/assets/border_asura.glb",
            (0.96, 0.16, 0.34),
            (1.0, 0.20, 0.38),
            None,
        ),
        (
            "public/assets/border_fullstack.glb",
            (0.04, 0.74, 0.92),
            (0.06, 0.82, 1.0),
            None,
        ),
        (
            "public/assets/border_spatial.glb",
            (0.14, 0.88, 0.78),
            (0.18, 0.96, 0.84),
            r"C:\Users\sridh\.gemini\antigravity\brain\338a9b48-f6d2-4570-a2ad-7cf67ea774f7\scratch\spatial_border_preview.png",
        ),
    ]
    for glb_rel, base_rgb, em_rgb, prev_path in variants:
        build_card_border(base_rgb, em_rgb)
        out_glb = os.path.abspath(glb_rel)
        export_glb(out_glb)
        print(f"Exported: {out_glb}")
        if prev_path:
            render_preview(os.path.abspath(prev_path))
            print(f"Rendered preview: {prev_path}")
