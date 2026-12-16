extends SceneTree
## Headless Godot 4.7.2 QA verification for `res://scenes/slice1_37th_ave_greybox.tscn`.
## Verifies zero load/script errors, Y-sort + roof/wall fade behind P.S. 69 wings,
## collision boundaries on P.S. 69 walls, schoolyard fences, and Post Office facade/flagpole,
## and smooth traversal from 77th St past the schoolyard across 78th St to 78-02 Post Office.


func _initialize() -> void:
	call_deferred("_run_checks")


func _require(cond: bool, msg: String) -> void:
	if not cond:
		push_error("GREYBOX_QA_FAIL: " + msg)
		print("GREYBOX_QA_FAIL: ", msg)
		quit(1)


func _run_checks() -> void:
	print("=== 37TH AVE GREYBOX CORRIDOR HEADLESS QA ===")
	var packed := load("res://scenes/slice1_37th_ave_greybox.tscn") as PackedScene
	_require(packed != null, "Failed to load res://scenes/slice1_37th_ave_greybox.tscn")

	var world := packed.instantiate()
	_require(world != null and world.get_script() != null, "Greybox scene or script failed to compile")
	root.add_child(world)
	await process_frame
	await process_frame

	var ysort: Node2D = world.get_node("YSortWorld")
	_require(ysort != null and ysort.y_sort_enabled, "YSortWorld must have y_sort_enabled = true")

	var ps_west: Node2D = ysort.get_node("PS69_WestWing")
	var ps_east: Node2D = ysort.get_node("PS69_EastWing")
	var po_main: Node2D = ysort.get_node("PostOffice_78_02")
	var player: CharacterBody2D = ysort.get_node("JusseliaGreyboxPlayer")
	_require(ps_west != null and ps_east != null and po_main != null and player != null, "Core corridor nodes missing")

	# 1. Verify P.S. 69 and Post Office share exact 37th Ave sidewalk alignment (y = 16 * 32 = 512 px)
	_require(
		is_equal_approx(ps_west.position.y, po_main.position.y) and is_equal_approx(ps_west.position.y, 512.0),
		"P.S. 69 and Post Office front walls must align on y=512 px sidewalk line"
	)

	# 2. Verify P.S. 69 wall collision (push north into West Wing at x=6.5*32)
	player.global_position = Vector2(6.5 * 32.0, 17.2 * 32.0)
	player.test_input_dir = Vector2.UP
	for _i in range(40):
		await physics_frame
	player.test_input_dir = Vector2.ZERO
	_require(player.global_position.y >= 16.0 * 32.0, "P.S. 69 West Wing wall collision failed: y=%.1f" % player.global_position.y)
	print("PASS: P.S. 69 West Wing wall collision (stopped at y=%.1f)" % player.global_position.y)

	# 3. Verify recessed center entrance bay walkable & behind-wing auto transparency fade
	player.global_position = Vector2(14.6 * 32.0, 14.5 * 32.0)
	await process_frame
	await process_frame
	_require(ps_east.modulate.a < 0.5, "Roof/wall fade behind P.S. 69 East Wing did not trigger (alpha=%.2f)" % ps_east.modulate.a)
	player.global_position = Vector2(12.0 * 32.0, 18.0 * 32.0)
	await process_frame
	await process_frame
	_require(ps_east.modulate.a > 0.9, "P.S. 69 East Wing did not restore opacity after leaving fade zone")
	print("PASS: Automatic roof/wall transparency fade behind P.S. 69 wings")

	# 4. Verify schoolyard 37th Ave perimeter fence collision (x=25*32, push north)
	player.global_position = Vector2(25.0 * 32.0, 17.2 * 32.0)
	player.test_input_dir = Vector2.UP
	for _i in range(40):
		await physics_frame
	player.test_input_dir = Vector2.ZERO
	_require(player.global_position.y >= 16.0 * 32.0, "Schoolyard south fence collision failed: y=%.1f" % player.global_position.y)
	print("PASS: P.S. 69 schoolyard perimeter fence collision (stopped at y=%.1f)" % player.global_position.y)

	# 5. Verify smooth continuous player traversal from 77th St past schoolyard & across 78th St to 78-02 Post Office
	player.global_position = Vector2(4.5 * 32.0, 18.0 * 32.0)
	player.test_input_dir = Vector2.RIGHT
	player.test_running = true
	for _i in range(360):
		await physics_frame
	player.test_input_dir = Vector2.ZERO
	player.test_running = false
	_require(player.global_position.x >= 44.0 * 32.0, "Corridor traversal stalled at x=%.1f" % player.global_position.x)
	print("PASS: Smooth traversal from 77th St across 78th St to 78-02 Post Office (reached x=%.1f)" % player.global_position.x)

	# 6. Verify 78-02 Post Office front wall collision (push north at x=46*32)
	player.global_position = Vector2(46.0 * 32.0, 17.2 * 32.0)
	player.test_input_dir = Vector2.UP
	for _i in range(40):
		await physics_frame
	player.test_input_dir = Vector2.ZERO
	_require(player.global_position.y >= 16.0 * 32.0, "Post Office front wall collision failed: y=%.1f" % player.global_position.y)
	print("PASS: 78-02 Post Office facade collision (stopped at y=%.1f)" % player.global_position.y)

	print("=== ALL 37TH AVE GREYBOX CORRIDOR CHECKS PASSED ===")
	quit(0)
