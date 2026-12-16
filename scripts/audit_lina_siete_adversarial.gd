extends SceneTree

# ==============================================================================
# Lina Siete Stories — PERMANENT EXTERNAL ADVERSARIAL AUDIT PROBE
# Enforces AGENTS.md Rule #8 & .agents/skills/lina_siete-adversarial-audit/SKILL.md
#
# Run:
#   /Applications/Godot.app/Contents/MacOS/Godot --path game \
#       --script ../scripts/audit_lina_siete_adversarial.gd
# Optional:
#   -- --out=/abs/path/to/output_dir
# ==============================================================================

var game
var output_dir := "/Users/computer/Desktop/Lina Siete Studio/prototypes/adversarial_audit"
var report: Dictionary = {}
var is_headless := false


func _initialize() -> void:
	is_headless = DisplayServer.get_name() == "headless"
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--out="):
			output_dir = arg.trim_prefix("--out=")
	DirAccess.make_dir_recursive_absolute(output_dir)
	call_deferred("_run_audit")


func _settle(frames: int) -> void:
	for _i in range(frames):
		await process_frame


func _shot(label: String, frames: int = 24) -> void:
	await _settle(frames)
	if is_headless:
		return
	await RenderingServer.frame_post_draw
	var img := root.get_texture().get_image()
	img.save_jpg(output_dir.path_join(label + ".jpg"), 0.94)


func _sun_forward() -> Vector3:
	return (-game.sun.global_basis.z).normalized()


func _collect_named_materials(node: Node, substrs: Array, out: Array) -> void:
	if node is MeshInstance3D and node.mesh:
		for idx in range(node.mesh.get_surface_count()):
			var mat = node.get_active_material(idx)
			if mat is BaseMaterial3D:
				var mname := String(mat.resource_name)
				var matched := false
				for s in substrs:
					if mname.contains(String(s)):
						matched = true
						break
				if matched:
					var registered := false
					for wm in game.wet_surface_mats:
						if wm["mat"] == mat:
							registered = true
							break
					out.append({
						"node": String(node.name),
						"material": mname,
						"roughness": snapped(mat.roughness, 0.001),
						"metallic": snapped(mat.metallic, 0.001),
						"wet_registered": registered,
					})
	for child in node.get_children():
		_collect_named_materials(child, substrs, out)


func _run_audit() -> void:
	var checks: Dictionary = {}
	var blockers: Array = []

	game = load(str(ProjectSettings.get_setting("application/run/main_scene","res://scenes/slice1_m3_main.tscn"))).instantiate()
	root.add_child(game)
	current_scene = game
	game.set_process_unhandled_input(false)  # Isolate automated probe from stray desktop keystrokes
	await _settle(90)

	# ------------------------------------------------------------------
	# GATE 1: FRESH LAUNCH HUD, LOCKED PIGEON & SHADER PARITY
	# ------------------------------------------------------------------
	if not game.has_method("_dev_jump_to_landmark") and game.has_method("verify"):
		game.verify()
		var checks_2d := {"has_verify": true, "has_step": game.has_method("step"), "has_can_stand": game.has_method("can_stand"), "has_transition": game.has_method("complete_transition_instant")}
		var before_foot: Vector2 = game.foot
		game.complete_transition_instant("lobby")
		checks_2d["entered_lobby"] = (game.area_id == "lobby")
		game.complete_transition_instant("street")
		checks_2d["returned_street"] = (game.area_id == "street")
		checks_2d["zero_return_drift"] = (game.foot.distance_to(before_foot) < 0.01)
		var blockers_2d: Array[String] = []
		for k in checks_2d.keys():
			if not bool(checks_2d[k]):
				blockers_2d.append(String(k))
		var out_2d := output_dir.path_join("adversarial_audit.json")
		var f2 := FileAccess.open(out_2d, FileAccess.WRITE)
		if f2:
			f2.store_string(JSON.stringify({"all_passed": blockers_2d.is_empty(), "checks": checks_2d, "blockers": blockers_2d}, "  ") + "\n")
			f2.close()
		print("[Lina Siete-Adversarial-Audit-2D] all_passed=%s | checks=%d/%d | blockers=%s -> %s" % [str(blockers_2d.is_empty()), checks_2d.size() - blockers_2d.size(), checks_2d.size(), str(blockers_2d), out_2d])
		quit(0 if blockers_2d.is_empty() else 1)
		return
	game._dev_jump_to_landmark("post_office")
	if game.toast_panel:
		game.toast_panel.visible = false
	await _settle(30)
	var ink_3d_actual := float(game.ink_3d_mat.get_shader_parameter("ink_strength")) if game.ink_3d_mat != null else -1.0
	var ink_3d_thick := float(game.ink_3d_mat.get_shader_parameter("max_thickness")) if game.ink_3d_mat != null else -1.0
	var ink_3d_col: Color = game.ink_3d_mat.get_shader_parameter("ink_color") if game.ink_3d_mat != null else Color.BLACK
	var brush_actual := float(game.painter_mat.get_shader_parameter("brush_strength"))
	var hud_info := {
		"dev_drawer_visible": bool(game.dev_row_box.visible),
		"pigeon_active": bool(game.pigeon_quest_active),
		"pigeon_disabled": bool(game.btn_cam_pigeon.disabled),
		"pigeon_disabled_styled": bool(game.btn_cam_pigeon.has_theme_stylebox_override("disabled")) and bool(game.btn_cam_pigeon.has_theme_color_override("font_disabled_color")),
		"ink_3d_actual": snapped(ink_3d_actual, 0.001),
		"ink_3d_max_thickness": snapped(ink_3d_thick, 0.01),
		"ink_3d_color_rgb": [snapped(ink_3d_col.r, 0.01), snapped(ink_3d_col.g, 0.01), snapped(ink_3d_col.b, 0.01)],
		"brush_actual": snapped(brush_actual, 0.001),
		"sunny_shadow_blur": snapped(float(game.sun.shadow_blur), 0.01),
	}
	report["fresh_hud"] = hud_info
	checks["fresh_dev_drawer_collapsed"] = not hud_info["dev_drawer_visible"]
	checks["fresh_pigeon_button_disabled"] = (not hud_info["pigeon_active"]) and hud_info["pigeon_disabled"]
	checks["disabled_pigeon_btn_has_crisp_style"] = bool(hud_info["pigeon_disabled_styled"])
	checks["sunny_shadow_blur_crisp"] = float(game.sun.shadow_blur) <= 0.80
	checks["shader_ink_matches_constant"] = (game.ink_3d_mat != null) and absf(ink_3d_actual - float(game.INK_3D_NORMAL)) < 0.005 and absf(ink_3d_thick - float(game.INK_3D_MAX_THICK)) < 0.01 and ink_3d_col.r >= 0.30
	checks["shader_brush_matches_constant"] = absf(brush_actual - float(game.PAINTER_BRUSH_NORMAL)) < 0.005
	await _shot("01_fresh_hud", 18)

	# ------------------------------------------------------------------
	# GATE 2: CONTINUOUS 24H SOLAR ARC (ZERO HARDCODED 3:45 PM SNAP!)
	# ------------------------------------------------------------------
	var sweep_hours := [15.25, 15.5, 15.75, 16.0, 16.25]
	var sun_dirs: Array = []
	var sun_sweep_rows: Array = []
	for h in sweep_hours:
		game._apply_time_of_day(float(h))
		await _settle(8)
		var fd := _sun_forward()
		sun_dirs.append(fd)
		sun_sweep_rows.append({
			"hour": float(h),
			"sun_dir": [snapped(fd.x, 0.001), snapped(fd.y, 0.001), snapped(fd.z, 0.001)],
			"sun_energy": snapped(game.sun.light_energy, 0.001),
			"ambient": snapped(game.env.ambient_light_energy, 0.001),
			"exposure": snapped(game.env.tonemap_exposure, 0.001),
		})
		if absf(float(h) - 15.5) < 0.01:
			await _shot("03_sun_15_50", 16)
		elif absf(float(h) - 15.75) < 0.01:
			await _shot("03_sun_15_75", 16)
		elif absf(float(h) - 16.0) < 0.01:
			await _shot("03_sun_16_00", 16)

	var jump_degs: Array = []
	var max_jump := 0.0
	for i in range(1, sun_dirs.size()):
		var a: Vector3 = sun_dirs[i - 1]
		var b: Vector3 = sun_dirs[i]
		var deg := rad_to_deg(acos(clampf(a.dot(b), -1.0, 1.0)))
		jump_degs.append(snapped(deg, 0.01))
		if deg > max_jump:
			max_jump = deg
	report["sun_sweep"] = {
		"samples": sun_sweep_rows,
		"step_15min_jumps_deg": jump_degs,
		"max_15min_jump_deg": snapped(max_jump, 0.01),
	}
	checks["continuous_solar_arc_no_snap"] = (max_jump < 8.0)

	# ------------------------------------------------------------------
	# GATE 3: RAIN WET PAVEMENT ON POST OFFICE + ELENA UMBRELLA + PERSISTENCE
	# ------------------------------------------------------------------
	game._set_weather(1)
	await _settle(20)
	var po_mats_rain: Array = []
	_collect_named_materials(game.landmarks_root, ["Sidewalk", "Plaza", "Paver", "DarkReflectGlass"], po_mats_rain)
	var po_sidewalk_wet := false
	var po_sidewalk_rough := 1.0
	for m in po_mats_rain:
		if String(m["material"]).contains("Sidewalk"):
			po_sidewalk_rough = minf(po_sidewalk_rough, float(m["roughness"]))
			if bool(m["wet_registered"]) and float(m["roughness"]) <= 0.22:
				po_sidewalk_wet = true
	var elena_umbrella_visible := false
	if game.hero_neighbor_root:
		var u_node: Node = game.hero_neighbor_root.find_child("ElenaUmbrella", true, false)
		if u_node != null:
			elena_umbrella_visible = bool(u_node.visible)

	# Test camera switching + time slider drag during Rain
	game._set_mode("walk_block", false)
	game._set_mode("dev_preview", false)
	game._set_mode("walk_behind", false)
	game._apply_time_of_day(11.5)
	await _settle(10)
	var rain_survives_cam_and_time: bool = (float(game.sun.light_energy) < 0.55) and (float(game.sky_mat.get_shader_parameter("rain_overcast")) > 0.85) and bool(game.rain_mmi.visible)
	game._apply_time_of_day(15.75)
	await _settle(12)
	game.hero_nb_pos = Vector3(-436.2, game.GROUND_Y, 11.4)
	if game.hero_neighbor_root:
		game.hero_neighbor_root.position = game.hero_nb_pos
		game.hero_neighbor_root.rotation.y = -1.45
	game.player_pos = Vector3(-441.5, game.GROUND_Y, 11.2)
	game.player_yaw = 1.48
	game.cam_yaw = 1.48 + PI
	game._update_camera(1.0, true)
	game._update_rain_curtain(0.016)
	await _shot("02_rain_post_office_wet", 22)

	var wet_bad_props: Array = []
	var bad_tokens := ["flwr", "umb", "lawn", "steel", "bench", "sign", "lamp", "citi", "vendor", "iron", "play", "brick", "glass", "kiosk", "arch"]
	for wm in game.wet_surface_mats:
		var wn := String(wm.get("name", (wm["mat"] as BaseMaterial3D).resource_name)).to_lower()
		for bt in bad_tokens:
			if wn.contains(bt):
				wet_bad_props.append(wn)
				break
	var min_rain_radius := 999.0
	for rd in game.rain_drops_data:
		var r := Vector2(float(rd["ox"]), float(rd["oz"])).length()
		if r < min_rain_radius:
			min_rain_radius = r

	report["rain_post_office"] = {
		"wet_surface_mats_total": game.wet_surface_mats.size(),
		"wet_bad_prop_matches": wet_bad_props,
		"min_rain_drop_cam_radius_m": snapped(min_rain_radius, 0.02),
		"landmark_materials": po_mats_rain,
		"po_sidewalk_wet": po_sidewalk_wet,
		"po_sidewalk_roughness": snapped(po_sidewalk_rough, 0.001),
		"elena_umbrella_visible": elena_umbrella_visible,
		"rain_survives_cam_and_time": rain_survives_cam_and_time,
	}
	checks["post_office_sidewalk_wet_in_rain"] = po_sidewalk_wet
	checks["wet_surfaces_exclude_decorative_props"] = wet_bad_props.is_empty()
	checks["rain_drops_respect_camera_exclusion"] = min_rain_radius >= 2.5
	checks["dona_elena_umbrella_visible_in_rain"] = elena_umbrella_visible
	checks["rain_survives_cam_switch_and_time_drag"] = rain_survives_cam_and_time

	# ------------------------------------------------------------------
	# GATE 4: INDOOR ISOLATION DURING ACTIVE RAIN (DRY ROOM, NO CITIBIKE/BUS/7-TRAIN, NO CLUE BLEED)
	# ------------------------------------------------------------------
	game.player_pos = Vector3(11.8, game.GROUND_Y, 11.4)
	var doorstep_before: Vector3 = game.player_pos
	var entered_chivito := bool(game._enter_interior("el_chivito"))
	await _settle(18)
	var indoor_rain_hidden := not bool(game.rain_mmi.visible)
	var indoor_umbrella_hidden := (game.student_umbrella_node == null) or (not bool(game.student_umbrella_node.visible))
	var indoor_citibike_blocked := not bool(game._toggle_citibike_ride())
	game._open_bus_picker()
	var indoor_bus_blocked := (game.bus_picker_panel == null) or (not bool(game.bus_picker_panel.visible))
	var indoor_train7_blocked := not bool(game._try_board_elevated_7_train())
	game._find_nearest_clue()
	var indoor_no_outdoor_clue: bool = bool(game.nearest_clue.is_empty())
	# Verify HUD camera buttons & Weather/Time Slider cannot escape or blow out indoor lighting!
	var amb_before := float(game.env.ambient_light_energy)
	var sdfgi_before := float(game.env.sdfgi_energy)
	var exp_before := float(game.env.tonemap_exposure)
	game._apply_time_of_day(11.5)
	game._set_weather(0)
	game._set_weather(1)
	var indoor_lighting_stable := absf(float(game.env.ambient_light_energy) - amb_before) < 0.01 and absf(float(game.env.sdfgi_energy) - sdfgi_before) < 0.01 and absf(float(game.env.tonemap_exposure) - exp_before) < 0.01
	game.btn_cam_block.emit_signal("pressed")
	game.btn_cam_behind.emit_signal("pressed")
	game.btn_dev_preview.emit_signal("pressed")
	var indoor_hud_cams_locked: bool = (String(game.mode) == "interior")
	game._update_neighborhood_audio(1.0)
	var street_db := float(game.audio_amb_street.volume_db) if game.audio_amb_street else -80.0
	var rain_db := float(game.audio_amb_rat.volume_db) if game.audio_amb_rat else -80.0
	var indoor_audio_muffled := (street_db <= -45.0) and (rain_db <= -26.0)
	await _shot("04_indoor_rain_dry", 20)

	# Exact return is a zero-input invariant. Record restoration before any normal
	# movement frame, then keep processing weather/audio with neutral input.
	var exit_input_trace: Array = []
	game._exit_interior()
	var exit_immediate_drift: float = float((game.player_pos as Vector3).distance_to(doorstep_before))
	for _frame in range(14):
		var held: Array = []
		for key in [KEY_W,KEY_A,KEY_S,KEY_D,KEY_UP,KEY_DOWN,KEY_LEFT,KEY_RIGHT]:
			if Input.is_key_pressed(key): held.append(OS.get_keycode_string(key))
		exit_input_trace.append({"frame":_frame,"held_before_neutralization":held,"position":str(game.player_pos)})
		for key in [KEY_W,KEY_A,KEY_S,KEY_D,KEY_UP,KEY_DOWN,KEY_LEFT,KEY_RIGHT]:
			var release := InputEventKey.new()
			release.keycode = key; release.physical_keycode = key; release.pressed = false
			Input.parse_input_event(release)
		await process_frame
	var exit_drift: float = float((game.player_pos as Vector3).distance_to(doorstep_before))
	var outdoor_rain_resumed: bool = (int(game.weather_idx) == 1) and bool(game.rain_mmi.visible)
	var exit_toast_weather_aware: bool = (not String(game.toast_label.text).contains("sunlit"))

	report["indoor_during_rain"] = {
		"entered_el_chivito": entered_chivito,
		"indoor_rain_hidden": indoor_rain_hidden,
		"indoor_umbrella_hidden": indoor_umbrella_hidden,
		"indoor_citibike_blocked": indoor_citibike_blocked,
		"indoor_bus_blocked": indoor_bus_blocked,
		"indoor_train7_blocked": indoor_train7_blocked,
		"indoor_no_outdoor_clue": indoor_no_outdoor_clue,
		"indoor_lighting_stable_on_time_weather": indoor_lighting_stable,
		"indoor_hud_cams_locked": indoor_hud_cams_locked,
		"street_audio_db": snapped(street_db, 0.1),
		"rain_audio_db": snapped(rain_db, 0.1),
		"indoor_audio_muffled": indoor_audio_muffled,
		"exit_drift_m": snapped(exit_drift, 0.0001),
		"exit_immediate_drift_m": exit_immediate_drift,
		"exit_zero_input_trace": exit_input_trace,
		"outdoor_rain_resumed": outdoor_rain_resumed,
		"exit_toast_weather_aware": exit_toast_weather_aware,
	}
	checks["indoor_dry_during_outdoor_rain"] = entered_chivito and indoor_rain_hidden and indoor_umbrella_hidden
	checks["indoor_blocks_outdoor_transit_and_clues"] = indoor_citibike_blocked and indoor_bus_blocked and indoor_train7_blocked and indoor_no_outdoor_clue
	checks["indoor_weather_time_preserves_lighting"] = indoor_lighting_stable
	checks["indoor_hud_camera_buttons_locked"] = indoor_hud_cams_locked
	checks["indoor_muffles_outdoor_audio"] = indoor_audio_muffled
	checks["indoor_exit_exact_and_resumes_rain"] = (exit_immediate_drift < 0.001) and (exit_drift < 0.001) and outdoor_rain_resumed and exit_toast_weather_aware

	# ------------------------------------------------------------------
	# GATE 5: DOÑA ELENA LIVE GREETING & RAZOR-SHARP PORTRAIT DOF
	# ------------------------------------------------------------------
	game._set_weather(0)
	await _settle(15)
	var po_mats_sunny: Array = []
	_collect_named_materials(game.landmarks_root, ["Sidewalk"], po_mats_sunny)
	var po_sidewalk_dry_again := false
	for m in po_mats_sunny:
		if String(m["material"]).contains("Sidewalk") and float(m["roughness"]) >= 0.70:
			po_sidewalk_dry_again = true
	checks["post_office_sidewalk_dries_in_sun"] = po_sidewalk_dry_again

	game.hero_nb_pos = Vector3(-437.4, game.GROUND_Y, 11.1)
	if game.hero_neighbor_root:
		game.hero_neighbor_root.position = game.hero_nb_pos
	game.player_pos = Vector3(-436.2, game.GROUND_Y, 11.45)
	game.player_yaw = -1.35
	game._step_simulation(0.45)
	var elena_engaged := bool(game.hero_nb_engaged)
	var elena_inspected := bool(game._try_inspect_nearest_clue())
	var elena_id := String(game.active_clue.get("id", ""))
	var subj_dist := 0.0
	if elena_inspected and game.active_clue.has("cam_pos") and game.active_clue.has("look_pos"):
		subj_dist = (game.active_clue["cam_pos"] as Vector3).distance_to(game.active_clue["look_pos"] as Vector3)
	var dof_far := float(game.cam_attrs.dof_blur_far_distance) if game.cam_attrs else 0.0
	var elena_sharp_dof := elena_inspected and (elena_id == "dona_elena_post_office") and (dof_far >= subj_dist + 1.0)
	await _shot("05_elena_greeting_sharp", 24)
	game._exit_inspect()
	await _settle(10)
	var ink_restored := (game.ink_3d_mat != null) and absf(float(game.ink_3d_mat.get_shader_parameter("ink_strength")) - float(game.INK_3D_NORMAL)) < 0.005

	# Also verify first-time door_notice Pigeon Quest unlock toast is NOT swallowed!
	game.pigeon_quest_active = false
	game.pigeon_unlocked = false
	game.player_pos = Vector3(11.65, game.GROUND_Y, 11.45)
	var notice_ok := bool(game._try_inspect_nearest_clue())
	var unlock_toast_visible := notice_ok and bool(game.toast_panel.visible) and String(game.toast_label.text).contains("Pigeon")
	game._exit_inspect()
	game.pigeon_quest_active = false
	game.pigeon_unlocked = false
	game._refresh_hud_buttons()

	report["elena_interaction"] = {
		"elena_engaged": elena_engaged,
		"elena_inspected": elena_inspected,
		"active_clue_id": elena_id,
		"subject_dist_m": snapped(subj_dist, 0.01),
		"dof_blur_far_distance_m": snapped(dof_far, 0.01),
		"dof_blur_far_transition_m": snapped(float(game.cam_attrs.dof_blur_far_transition), 0.01),
		"dof_blur_amount": snapped(float(game.cam_attrs.dof_blur_amount), 0.001),
		"face_inside_sharp_zone": elena_sharp_dof,
		"ink_restored_after_exit": ink_restored,
		"door_notice_unlock_toast_visible": unlock_toast_visible,
	}
	checks["dona_elena_face_sharp_in_dialogue"] = elena_sharp_dof
	checks["shader_ink_restored_after_inspect"] = ink_restored
	checks["door_notice_unlock_toast_visible"] = unlock_toast_visible

	# ------------------------------------------------------------------
	# GATE 6: COLLISION, MULTI-OBSTACLE CAMERA WALL SAFETY (ZERO FENCE COLLAPSE!) & TELEMETRY
	# ------------------------------------------------------------------
	var west_fence: Vector3 = game._resolve_player_collisions(Vector3(-441.5, game.GROUND_Y, 16.2))
	var east_fence: Vector3 = game._resolve_player_collisions(Vector3(-418.0, game.GROUND_Y, 16.2))
	var center_steps: Vector3 = game._resolve_player_collisions(Vector3(-431.6, game.GROUND_Y, 15.8))
	var fence_ok: bool = (west_fence.z <= 14.80) and (east_fence.z <= 14.80) and (center_steps.z >= 15.65)

	# 6a. Standing flush against Post Office iron fence (Z=14.72) looking out or walking parallel MUST NOT collapse camera!
	if game.toast_panel:
		game.toast_panel.visible = false
	game.player_pos = Vector3(-441.5, game.GROUND_Y, 14.72)
	game.player_yaw = 0.0
	game.cam_yaw = PI
	game._set_mode("walk_behind", true)
	await _settle(8)
	var fence_dist_south := (game.cam.global_position as Vector3).distance_to(game.player_pos + Vector3(0, 1.44, 0))
	game.player_yaw = PI * 0.5
	game.cam_yaw = -PI * 0.5
	game._update_camera(1.0, true)
	await _settle(10)
	var fence_dist_parallel := (game.cam.global_position as Vector3).distance_to(game.player_pos + Vector3(0, 1.44, 0))
	var fence_cam_no_collapse := (fence_dist_south >= 1.80) and (fence_dist_parallel >= 1.80)
	if game.toast_panel:
		game.toast_panel.visible = false
	await _shot("07_cam_fence_parallel", 16)

	# 6b. Standing on Post Office front steps (Z=15.65) facing North (cam_yaw=0.0): camera pulls outside door surround (< 16.50m) without head collapse (>= 0.65m)!
	game.player_pos = Vector3(-431.6, game.GROUND_Y, 15.65)
	game.player_yaw = PI
	game.cam_yaw = 0.0
	game._set_mode("walk_behind", true)
	await _settle(16)
	var cam_z := float(game.cam.global_position.z)
	var po_wall_dist := (game.cam.global_position as Vector3).distance_to(game.player_pos + Vector3(0, 1.44, 0))
	var cam_safe_at_po := (cam_z < 16.50) and (po_wall_dist >= 0.65)
	if game.toast_panel:
		game.toast_panel.visible = false
	await _shot("06_cam_wall_safe", 18)

	# Verify Esc in normal walk does NOT quit
	var esc_ev := InputEventKey.new()
	esc_ev.keycode = KEY_ESCAPE
	esc_ev.pressed = true
	game._unhandled_input(esc_ev)
	await _settle(6)
	var esc_kept_running := (game != null and is_instance_valid(game))
	if game.toast_panel:
		game.toast_panel.visible = false

	var telemetry := {
		"fps": snapped(Performance.get_monitor(Performance.TIME_FPS), 0.1),
		"draw_calls": null,
		"primitives": null,
		"video_mem_mb": null,
	}
	if not is_headless:
		telemetry["draw_calls"] = int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
		telemetry["primitives"] = int(Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME))
		telemetry["video_mem_mb"] = snapped(Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED) / 1048576.0, 1.0)

	# 6c. Front-3/4 portrait of the Stage 2 Skinned CUNY Law Student right on the Post Office sidewalk!
	game.player_pos = Vector3(-441.8, game.GROUND_Y, 11.4)
	game.player_yaw = 1.25
	game.cam_yaw = 1.25 - 0.55
	game.cam_pitch = 0.04
	game._set_mode("walk_behind", true)
	game._update_camera(1.0, true)
	if game.toast_panel:
		game.toast_panel.visible = false
	await _shot("08_student_post_office_front", 18)

	# 6d. Verify Stage 2 Skinned Student CitiBike clip places knees & hands ACTUALLY FORWARD (not backwards pretzel!)
	#     AND verify toggling Rain immediately snaps hand_l ABOVE hip/chest height (ZERO mushroom-head umbrella clip!)
	var bike_pose_ok := false
	var bike_knee_fwd := 0.0
	var bike_hand_fwd := 0.0
	var umb_arm_instant_ok := false
	if game.student_skeleton != null and game.student_anim_player != null:
		var prev_bike: bool = bool(game.riding_citibike)
		game.riding_citibike = true
		game._animate_student(0.8, 0.4, false)
		game.student_anim_player.advance(0.20)
		await _settle(2)
		var sk: Skeleton3D = game.student_skeleton
		var i_pelv := sk.find_bone("pelvis")
		var i_calf := sk.find_bone("calf_l")
		var i_sh := sk.find_bone("upperarm_l")
		var i_hand := sk.find_bone("hand_l")
		if i_pelv >= 0 and i_calf >= 0 and i_sh >= 0 and i_hand >= 0:
			var p_pelv: Vector3 = sk.get_bone_global_pose(i_pelv).origin
			var p_knee: Vector3 = sk.get_bone_global_pose(i_calf).origin
			var p_sh: Vector3 = sk.get_bone_global_pose(i_sh).origin
			var p_hand: Vector3 = sk.get_bone_global_pose(i_hand).origin
			# Skeleton local +Z = character forward, +Y = up!
			bike_knee_fwd = p_knee.z - p_pelv.z
			bike_hand_fwd = p_hand.z - p_sh.z
			bike_pose_ok = (bike_knee_fwd > 0.14) and (bike_hand_fwd > 0.14) and (p_knee.y < p_pelv.y)
		game.riding_citibike = prev_bike
		game._animate_student(0.0, 0.0, false)
		# Verify instant umbrella arm raise on _set_weather(1) (ZERO mushroom-head frame!)
		game._set_weather(1)
		if i_pelv >= 0 and i_hand >= 0:
			var p_pelv_u: Vector3 = sk.get_bone_global_pose(i_pelv).origin
			var p_hand_u: Vector3 = sk.get_bone_global_pose(i_hand).origin
			umb_arm_instant_ok = (p_hand_u.y > p_pelv_u.y + 0.25)
		game._set_weather(0)
		if game.toast_panel:
			game.toast_panel.visible = false

	# Verify Stage 1 (3D Ink Shader) & Stage 2 (Skinned Skeleton3D + AnimationPlayer) live!
	var st_bones_cnt: int = game.student_skeleton.get_bone_count() if game.student_skeleton != null else 0
	var el_bones_cnt: int = game.elena_skeleton.get_bone_count() if game.elena_skeleton != null else 0
	var st_clips: Array = Array(game.student_anim_player.get_animation_list()) if game.student_anim_player != null else []
	var el_clips: Array = Array(game.elena_anim_player.get_animation_list()) if game.elena_anim_player != null else []
	var st_umb_hand := (game.student_umbrella_node != null and game.student_umbrella_node.get_parent() is BoneAttachment3D and String((game.student_umbrella_node.get_parent() as BoneAttachment3D).bone_name) == "hand_l")
	var el_umb_node: Node = game.hero_neighbor_root.find_child("ElenaUmbrella", true, false) if game.hero_neighbor_root != null else null
	var el_umb_hand := (el_umb_node != null and el_umb_node.get_parent() is BoneAttachment3D and String((el_umb_node.get_parent() as BoneAttachment3D).bone_name) == "hand_r")
	report["stage2_rigs_and_shaders"] = {
		"ink_3d_mat_active": game.ink_3d_mat != null,
		"student_skeleton_bones": st_bones_cnt,
		"student_clips": st_clips,
		"student_umbrella_on_hand_l": st_umb_hand,
		"elena_skeleton_bones": el_bones_cnt,
		"elena_clips": el_clips,
		"elena_umbrella_on_hand_r": el_umb_hand,
		"citibike_skinned_pose_active": bike_pose_ok,
		"citibike_knee_fwd_m": snapped(bike_knee_fwd, 0.01),
		"citibike_hand_fwd_m": snapped(bike_hand_fwd, 0.01),
		"rain_toggle_raises_umbrella_arm": umb_arm_instant_ok,
	}
	checks["stage1_3d_ink_shader_active"] = (game.ink_3d_mat != null)
	checks["stage2_student_skinned_rig"] = (st_bones_cnt >= 45) and (game.student_anim_player != null) and game.student_anim_player.has_animation("WalkRelaxed") and game.student_anim_player.has_animation("Walk_Umbrella") and game.student_anim_player.has_animation("CitiBike") and st_umb_hand
	checks["stage2_elena_skinned_rig"] = (el_bones_cnt >= 45) and (game.elena_anim_player != null) and game.elena_anim_player.has_animation("Greeting") and game.elena_anim_player.has_animation("Idle_Umbrella") and el_umb_hand
	checks["citibike_skinned_pose_active"] = bike_pose_ok
	checks["rain_toggle_raises_umbrella_arm"] = umb_arm_instant_ok

	report["collision_and_camera"] = {
		"west_fence_z": snapped(west_fence.z, 0.01),
		"east_fence_z": snapped(east_fence.z, 0.01),
		"center_steps_z": snapped(center_steps.z, 0.01),
		"fence_cam_dist_south_m": snapped(fence_dist_south, 0.02),
		"fence_cam_dist_parallel_m": snapped(fence_dist_parallel, 0.02),
		"fence_cam_no_collapse": fence_cam_no_collapse,
		"po_cam_z": snapped(cam_z, 0.02),
		"po_wall_cam_dist_m": snapped(po_wall_dist, 0.02),
		"cam_safe_at_po_wall": cam_safe_at_po,
		"esc_kept_running": esc_kept_running,
	}
	report["telemetry"] = telemetry
	report["screenshots_skipped"] = is_headless
	checks["post_office_fence_solid_steps_open"] = fence_ok
	checks["camera_never_collapses_at_fence"] = fence_cam_no_collapse
	checks["camera_safe_against_non_corner_walls"] = cam_safe_at_po
	checks["esc_does_not_instant_quit"] = esc_kept_running

	for k in checks.keys():
		if not bool(checks[k]):
			blockers.append(String(k))

	report["checks"] = checks
	report["blockers"] = blockers
	report["all_passed"] = blockers.is_empty()

	var out_json := output_dir.path_join("adversarial_audit.json")
	var f := FileAccess.open(out_json, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(report, "  ") + "\n")
		f.close()

	var gpu_summary := "GPU telemetry unavailable" if is_headless else "draws=%d | vram=%.0fMB" % [
		int(telemetry["draw_calls"]),
		float(telemetry["video_mem_mb"]),
	]
	print("[Lina Siete-Adversarial-Audit] all_passed=%s | checks=%d/%d | blockers=%s | fps=%.1f | %s -> %s" % [
		str(report["all_passed"]),
		checks.size() - blockers.size(),
		checks.size(),
		str(blockers),
		float(telemetry["fps"]),
		gpu_summary,
		out_json,
	])
	game.quit_cleanly(0 if report["all_passed"] else 1)
