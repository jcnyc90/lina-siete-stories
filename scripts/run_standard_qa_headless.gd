extends SceneTree

var out_dir := "/tmp/lina_siete_qa_out"

func _initialize() -> void:
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--out="):
			out_dir = arg.trim_prefix("--out=")
	DirAccess.make_dir_recursive_absolute(out_dir)
	call_deferred("_run_qa")

func _run_qa() -> void:
	var scene_path := str(ProjectSettings.get_setting("application/run/main_scene", "res://scenes/slice1_m3_main.tscn"))
	var packed := load(scene_path) as PackedScene
	if packed == null:
		push_error("STANDARD_QA_FAIL: Could not load scene at " + scene_path)
		quit(1)
		return

	var world := packed.instantiate()
	if world == null or world.get_script() == null:
		push_error("STANDARD_QA_FAIL: Scene or attached script failed to compile at " + scene_path)
		quit(1)
		return

	root.add_child(world)
	await process_frame
	await process_frame

	if not world.has_method("verify"):
		push_error("STANDARD_QA_FAIL: verify() missing on " + scene_path)
		quit(1)
		return

	world.verify()

	var summary := {"status": "PASS", "scene": scene_path, "has_verify": true}
	var f := FileAccess.open(out_dir.path_join("standard_qa_summary.json"), FileAccess.WRITE)
	if f != null:
		f.store_string(JSON.stringify(summary, "\t") + "\n")
		f.close()

	print("STANDARD_QA_PASSED: ", JSON.stringify(summary))
	quit(0)
