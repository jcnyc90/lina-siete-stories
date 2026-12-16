extends SceneTree
# ChatGPT: fixed D-15 benchmark views and actual character material readback.
var game
var out := ""
var report := {}
func _initialize():
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):out=a.trim_prefix("--out=")
	if DirAccess.make_dir_recursive_absolute(out)!=OK:quit(1);return
	call_deferred("run")
func settle(n):
	for i in range(n):await process_frame
func shot(label):
	await settle(25)
	RenderingServer.force_draw(false)
	if root.get_texture().get_image().save_png(out.path_join(label+".png"))!=OK:
		push_error("Failed benchmark capture: "+label);game.quit_cleanly(1)
func materials(node):
	var rows=[]
	if node is MeshInstance3D and node.mesh:
		for i in range(node.mesh.get_surface_count()):
			var mat=node.get_active_material(i)
			if mat is ShaderMaterial:
				rows.append({"mesh":node.name,"material":mat.resource_name,"roughness":mat.get_shader_parameter("roughness"),"spec_strength":mat.get_shader_parameter("spec_strength"),"rim_strength":mat.get_shader_parameter("rim_strength")})
	for child in node.get_children():rows.append_array(materials(child))
	return rows
func run():
	game=load("res://scenes/main.tscn").instantiate();root.add_child(game);current_scene=game
	await settle(90)
	DisplayServer.window_set_flag(DisplayServer.WINDOW_FLAG_ALWAYS_ON_TOP, true)
	DisplayServer.window_move_to_foreground()
	game.out_dir=out
	game._run_automated_qa_suite()
	report["student_materials"]=materials(game.student_root)
	report["elena_materials"]=materials(game.hero_neighbor_root)
	game._dev_jump_to_landmark("post_office");game._set_weather(0);game._apply_time_of_day(15.75)
	game.set_process(false)
	game._shot_post_office_hero();await shot("01_hero")
	var pos=game.player_pos
	var basis=game.student_root.global_basis
	game.hud_layer.visible=false
	game.cam.fov=38.0
	game.cam.global_position=pos+basis*Vector3(.25,1.55,1.55);game.cam.look_at(pos+Vector3(0,1.30,0),Vector3.UP)
	await shot("05_front_collar")
	game.cam.global_position=pos+basis*Vector3(.20,1.68,-1.0);game.cam.look_at(pos+Vector3(0,1.40,0),Vector3.UP)
	await shot("06_back_curls")
	game.cam.global_position=pos+basis*Vector3(-1.35,1.32,.35);game.cam.look_at(pos+Vector3(0,1.12,0),Vector3.UP)
	await shot("07_side_sleeve")
	game._shot_post_office_back180();await shot("03_back180")
	game.cam.fov=50;game.cam.global_position=Vector3(-465,63,-22);game.cam.look_at(Vector3(-429,3,26),Vector3.UP)
	await shot("04_overview")
	game.set_process(true);game._dev_jump_to_landmark("post_office");game._set_mode("walk_behind",true)
	await shot("02_sidewalk")
	var f=FileAccess.open(out.path_join("material_readback.json"),FileAccess.WRITE);f.store_string(JSON.stringify(report,"  "));f.close()
	print("[Visual goal] fixed benchmark complete")
	game.quit_cleanly()
