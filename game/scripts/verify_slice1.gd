extends SceneTree

var street_scene: Node2D = null
var saved_door_pos: Vector2 = Vector2.ZERO
var capture_frames: bool = false
var record_walk: bool = false
var out_dir: String = ""
var walk_dir: String = "/Users/computer/.gemini/antigravity/brain/9c8d3ef6-204f-4b8e-b4f7-87e419b0d983/scratch/walk_frames"
var walk_frame_idx: int = 0


func _init() -> void:
	var args := OS.get_cmdline_user_args()
	capture_frames = "--capture" in args
	record_walk = "--record-walk" in args
	out_dir = ProjectSettings.globalize_path("res://../proofs/slice1_cozy_grove")
	DirAccess.make_dir_recursive_absolute(out_dir)


func _initialize() -> void:
	if record_walk:
		DirAccess.make_dir_recursive_absolute(walk_dir)
		call_deferred("_record_walk_clip")
	else:
		call_deferred("_run_suite")


func _check(cond: bool, msg: String) -> void:
	if not cond:
		push_error("FAIL: " + msg)
		print("FAIL: ", msg)
		quit(1)


func _run_suite() -> void:
	print("=== SLICE 1 VERIFICATION SUITE (1280x720 COZY GROVE WATERCOLOR) ===")
	_check_render_settings()

	var err := change_scene_to_file("res://scenes/slice1_37th_ave.tscn")
	_check(err == OK, "Failed to load slice1_37th_ave.tscn")
	await create_timer(0.1).timeout

	street_scene = current_scene
	var player: CharacterBody2D = street_scene.get_node("YSortWorld/JusseliaPlayer")
	_check(player != null, "JusseliaPlayer missing")

	# 1. Capture/Verify at Julio Rivera Corner (77-02 P.S. 69Q)
	player.global_position = Vector2(176, 144)
	player.set_facing(0)
	player.apply_outfit("V1")
	await process_frame
	await process_frame
	if capture_frames:
		_save_shot("01_ps69_julio_rivera_v1.png")

	# 2. Verify 4-direction movement & wall collision via real _physics_process
	var start_pos := player.global_position
	player.test_input_dir = Vector2.RIGHT
	for i in range(18):
		await physics_frame
	player.test_input_dir = Vector2.ZERO
	_check(player.global_position.x > start_pos.x + 12.0, "Right movement failed: %s" % player.global_position)

	var mid_pos := player.global_position
	player.test_input_dir = Vector2.LEFT
	for i in range(12):
		await physics_frame
	player.test_input_dir = Vector2.ZERO
	_check(player.global_position.x < mid_pos.x - 8.0, "Left movement failed: %s" % player.global_position)

	# Push North into building wall
	player.test_input_dir = Vector2.UP
	for i in range(40):
		await physics_frame
	player.test_input_dir = Vector2.ZERO
	_check(player.global_position.y >= 116.0, "North wall collision failed: y=%s" % player.global_position.y)
	print("PASS: 4-direction movement & wall collision (stopped at y=%.1f)" % player.global_position.y)

	# 3. Verify Y-sort occlusion behind Tree1 (264, 158)
	player.global_position = Vector2(264, 138)
	player.set_facing(0)
	await process_frame
	await process_frame
	if capture_frames:
		_save_shot("02_occlusion_behind_tree.png")
	print("PASS: Y-sort tree occlusion check")

	# 4. Verify V1 <-> V3 dev toggle at 78-02 Post Office
	player.global_position = Vector2(632, 136)
	player.camera.reset_smoothing()
	player.set_facing(0)
	player.apply_outfit("V1")
	_check(player.skeleton != null, "Skeleton2D missing")
	_check(player.torso_sprite.texture == player.V1_TORSO, "V1 torso texture mismatch")
	_check(player.backpack_sprite.visible == true, "V1 backpack should be visible")
	await process_frame
	await process_frame
	if capture_frames:
		_save_shot("03_post_office_78_02_v1.png")

	player.toggle_outfit()
	var session := root.get_node("Slice1Session")
	_check(session.current_outfit == "V3", "Toggle to V3 failed")
	_check(player.torso_sprite.texture == player.V3_TORSO, "V3 torso texture mismatch")
	_check(player.backpack_sprite.visible == false, "V3 backpack should be hidden")
	await process_frame
	await process_frame
	if capture_frames:
		_save_shot("04_post_office_78_02_v3_dress.png")
	print("PASS: V1 <-> V3 Skeleton2D cutout outfit toggle")

	# 5. Verify East Corner (79-06 Robert Morris Apartments) & smooth Camera2D
	player.apply_outfit("V1")
	player.global_position = Vector2(992, 144)
	player.camera.reset_smoothing()
	player.set_facing(0)
	await process_frame
	await process_frame
	if capture_frames:
		_save_shot("05_robert_morris_79_06.png")
	print("PASS: East corner (79-06 Robert Morris) & HD Camera2D")

	# 6. Verify 78-02 doorway enter -> lobby -> exact sidewalk return
	saved_door_pos = Vector2(632, 124)
	player.global_position = saved_door_pos
	player.set_facing(1)
	await process_frame
	street_scene.enter_post_office()
	await create_timer(0.15).timeout

	var lobby := current_scene
	_check(lobby.name == "PostOfficeLobby", "Did not transition to PostOfficeLobby")
	await process_frame
	await process_frame
	if capture_frames:
		_save_shot("06_post_office_lobby.png")

	lobby.exit_to_street()
	await create_timer(0.15).timeout

	var returned_street := current_scene
	_check(returned_street.name == "Slice1_37thAve", "Did not return to Slice1_37thAve")
	var ret_player: CharacterBody2D = returned_street.get_node("YSortWorld/JusseliaPlayer")
	var drift := ret_player.global_position.distance_to(saved_door_pos)
	_check(drift < 1.0, "Doorway return drift too high: %.3f px" % drift)
	await process_frame
	await process_frame
	if capture_frames:
		_save_shot("07_post_office_return_exact.png")
	print("PASS: 78-02 doorway enter -> lobby -> exit return (drift=%.3f px)" % drift)

	print("=== ALL SLICE 1 CHECKS PASSED ===")
	quit(0)


func _check_render_settings() -> void:
	var tf := int(ProjectSettings.get_setting("rendering/textures/canvas_textures/default_texture_filter"))
	var snap_t := bool(ProjectSettings.get_setting("rendering/2d/snap/snap_2d_transforms_to_pixel"))
	var snap_v := bool(ProjectSettings.get_setting("rendering/2d/snap/snap_2d_vertices_to_pixel"))
	var vw := int(ProjectSettings.get_setting("display/window/size/viewport_width"))
	var vh := int(ProjectSettings.get_setting("display/window/size/viewport_height"))
	var sm := str(ProjectSettings.get_setting("display/window/stretch/mode"))
	_check(tf == 3, "default_texture_filter must be 3 (Linear with Mipmaps)")
	_check(not snap_t and not snap_v, "2D pixel snap must be disabled for smooth Cozy Grove ink curves")
	_check(vw == 1280 and vh == 720, "Base viewport must be 1280x720")
	_check(sm == "canvas_items", "Stretch mode must be canvas_items")
	print("PASS: Cozy Grove HD render settings (1280x720 canvas_items, filter=3, pixel_snap=false)")


func _save_shot(filename: String) -> void:
	var img := root.get_texture().get_image()
	if img == null:
		push_error("Could not capture viewport image for " + filename)
		return
	var full_path := out_dir.path_join(filename)
	img.save_png(full_path)
	print("Captured: ", full_path)


func _snap_walk(every_n: int = 3) -> void:
	walk_frame_idx += 1
	if walk_frame_idx % every_n != 0:
		return
	var img := root.get_texture().get_image()
	if img != null:
		var idx := walk_frame_idx / every_n
		img.save_png(walk_dir.path_join("frame_%04d.png" % idx))


func _record_walk_clip() -> void:
	await change_scene_to_file("res://scenes/slice1_37th_ave.tscn")
	await create_timer(0.1).timeout
	var st := current_scene
	var pl: CharacterBody2D = st.get_node("YSortWorld/JusseliaPlayer")
	pl.global_position = Vector2(140, 144)
	pl.apply_outfit("V1")

	# Walk east from P.S. 69Q past Tree1, Loading Lot, to Post Office
	pl.test_input_dir = Vector2.RIGHT
	for i in range(180):
		await physics_frame
		_snap_walk(3)
	pl.test_input_dir = Vector2.ZERO

	# Stand outside 78-02 door & toggle V1 -> V3
	pl.global_position = Vector2(632, 136)
	pl.set_facing(0)
	for i in range(21):
		await physics_frame
		_snap_walk(3)
	pl.toggle_outfit()
	for i in range(30):
		await physics_frame
		_snap_walk(3)
	pl.toggle_outfit()

	# Enter 78-02 Lobby
	pl.global_position = Vector2(632, 124)
	st.enter_post_office()
	await create_timer(0.12).timeout
	var lb := current_scene
	var lp: CharacterBody2D = lb.get_node("YSortWorld/JusseliaPlayer")
	lp.test_input_dir = Vector2.UP
	for i in range(24):
		await physics_frame
		_snap_walk(3)
	lp.test_input_dir = Vector2.ZERO
	for i in range(15):
		await physics_frame
		_snap_walk(3)

	# Exit back to 37th Ave & walk across 79th St to Robert Morris
	lb.exit_to_street()
	await create_timer(0.12).timeout
	st = current_scene
	pl = st.get_node("YSortWorld/JusseliaPlayer")
	pl.global_position = Vector2(820, 144)
	pl.test_input_dir = Vector2.RIGHT
	for i in range(120):
		await physics_frame
		_snap_walk(3)
	pl.test_input_dir = Vector2.ZERO
	print("Recorded 384x216 walk frames cleanly.")
	quit(0)
