extends Node2D
## Data-driven Slice 1 Path 2 runtime (`game/scripts/slice1_m3_world.gd`).
## Renders 1280x720 HD wide oblique environments (LINEAR filter) with 2x exact
## nearest-neighbor Mother 3 pixel characters (TEXTURE_FILTER_NEAREST),
## data-driven Y-Sort foreground occlusion, GameState persistence, and AudioManager SFX/BGM hooks.

enum Facing { DOWN, LEFT, RIGHT, UP }

const WORLD_DATA_PATH := "res://data/slice1_world.json"
const DIGITAL_TWIN_PROPS_PATH := "res://data/slice1_digital_twin_props.json"
const CELL := Vector2i(36, 54)
const SPRITE_SCALE := 2.0
const VIEW_W := 1280
const VIEW_H := 720

const WALK_SPEED := 144.0
const RUN_SPEED := 248.0
const DEPTH_SCALE := 0.70
const WALK_STRIDE := 72.0
const RUN_STRIDE := 88.0
const DLG_CHARS_PER_SEC := 48.0


class PixelActorNode extends Node2D:
	var atlas: Texture2D
	var shadow: Texture2D
	var draw_foot := Vector2.ZERO
	var facing := 0
	var column := 0
	var bob_y: float = 0.0
	var sprite_scale_mul: Vector2 = Vector2.ONE

	func _ready() -> void:
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		z_index = 1

	func _draw() -> void:
		if atlas == null or shadow == null:
			return
		var px := draw_foot.round()
		draw_texture(shadow, px - Vector2(22, 8))
		var dst: Rect2
		if sprite_scale_mul == Vector2.ONE:
			dst = Rect2(px - Vector2(CELL.x, CELL.y * 2) + Vector2(0.0, roundf(bob_y)), Vector2(CELL) * SPRITE_SCALE)
		else:
			var w := float(CELL.x) * SPRITE_SCALE * sprite_scale_mul.x
			var h := float(CELL.y) * SPRITE_SCALE * sprite_scale_mul.y
			dst = Rect2(px.x - w * 0.5, px.y - h + roundf(bob_y), w, h)
		var src := Rect2(Vector2(column, facing) * Vector2(CELL), Vector2(CELL))
		draw_texture_rect_region(atlas, dst, src)


class ForegroundOverlayNode extends Node2D:
	var props: Array = []
	var actor_foot_y: float = 0.0
	var view_offset := Vector2.ZERO

	func _ready() -> void:
		texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
		z_index = 2

	func _draw() -> void:
		for prop in props:
			if actor_foot_y < float(prop["base_y"]):
				draw_texture(prop["texture"], prop["pos"] - view_offset)


class LivePropsLayerNode extends Node2D:
	var props: Array = []
	var actor_foot_y: float = 0.0
	var view_offset := Vector2.ZERO
	var draw_in_front: bool = true

	func _ready() -> void:
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		z_index = 2 if draw_in_front else 0

	func _draw() -> void:
		for prop in props:
			var by: float = float(prop["base_y"])
			var is_front: bool = actor_foot_y < by
			if is_front != draw_in_front:
				continue
			var draw_pos: Vector2 = (prop["pos"] - view_offset).round()
			if draw_pos.x > float(VIEW_W) + 180.0 or draw_pos.x < -220.0:
				continue
			draw_texture(prop["texture"], draw_pos)


var world_data: Dictionary = {}
var area_textures: Dictionary = {}
var area_fg_props: Dictionary = {}
var area_live_props: Dictionary = {}
var live_prop_textures: Dictionary = {}
var postcard_textures: Dictionary = {}
var tex_atlases: Dictionary = {}
var tex_atlas: Texture2D
var tex_shadow: Texture2D
var tex_mural: Texture2D

var actor_node: PixelActorNode
var fg_node: ForegroundOverlayNode
var live_props_back_node: LivePropsLayerNode
var live_props_front_node: LivePropsLayerNode

var area_id: String = "street"
var foot: Vector2 = Vector2(1680, 624)
var facing: Facing = Facing.DOWN
var distance: float = 0.0
var column: int = 0
var prev_column: int = 0

var dialogue_open: bool = false
var postcard_open: bool = false
var active_spot: Dictionary = {}
var dlg_pages: PackedStringArray = []
var dlg_page_index: int = 0
var dlg_full_text: String = ""
var dlg_visible_chars: float = 0.0
var dlg_typing: bool = false

var cam_x: float = 1680.0
var fade_alpha: float = 0.0
var fade_dir: int = 0
var pending_transition: String = ""
var last_input_gamepad: bool = false
var verifying: bool = false
var prompt_pulse_t: float = 0.0
var actor_tween: Tween

var recording: bool = false
var benchmarking: bool = false
var bench_ticks: int = 0
var bench_frame_ms: Array[float] = []
var bench_last_us: int = 0
var tour_tick: int = 0
var verification_failed: bool = false

var ui_layer: CanvasLayer
var hud_label: Label
var status_label: Label
var prompt_panel: PanelContainer
var prompt_style: StyleBoxFlat
var prompt_label: Label
var dlg_panel: PanelContainer
var dlg_speaker_label: Label
var dlg_page_label: Label
var dlg_body_label: Label
var dlg_hint_label: Label
var mural_panel: PanelContainer
var postcard_panel: PanelContainer
var postcard_title_label: Label
var postcard_image_rect: TextureRect
var postcard_caption_label: Label
var postcard_hint_label: Label
var fade_rect: ColorRect


func load_image_texture(path: String) -> Texture2D:
	var bitmap := Image.new()
	var error := bitmap.load(ProjectSettings.globalize_path(path))
	assert(error == OK, "Could not open " + path)
	return ImageTexture.create_from_image(bitmap)


func load_world_data() -> void:
	var raw := FileAccess.get_file_as_string(WORLD_DATA_PATH)
	var parsed: Variant = JSON.parse_string(raw)
	assert(typeof(parsed) == TYPE_DICTIONARY, "Invalid slice1_world.json")
	world_data = parsed
	GameState.world_layer = str(world_data.get("world_layer", "present_queens"))
	for aid in world_data["areas"].keys():
		var cfg: Dictionary = world_data["areas"][aid]
		area_textures[aid] = load_image_texture(str(cfg["texture"]))
		var props_arr: Array = []
		for p in cfg.get("fg_props", []):
			var pos_arr: Array = p["pos"]
			props_arr.append({
				"texture": load_image_texture(str(p["texture"])),
				"pos": Vector2(float(pos_arr[0]), float(pos_arr[1])),
				"base_y": float(p["base_y"]),
			})
		area_fg_props[aid] = props_arr
	load_digital_twin_props()
	load_landmark_postcards()


func load_landmark_postcards() -> void:
	var postcard_paths := {
		"ps69": "res://assets/slice1_path2/postcards/ps69_postcard.jpg",
		"po": "res://assets/slice1_path2/postcards/po_postcard.png",
		"robert_morris": "res://assets/slice1_path2/postcards/robert_morris_postcard.jpg",
	}
	for key in postcard_paths.keys():
		var p := str(postcard_paths[key])
		if FileAccess.file_exists(p):
			postcard_textures[key] = load_image_texture(p)


func load_digital_twin_props() -> void:
	area_live_props["street"] = []
	if not FileAccess.file_exists(DIGITAL_TWIN_PROPS_PATH):
		return
	var raw := FileAccess.get_file_as_string(DIGITAL_TWIN_PROPS_PATH)
	var parsed: Variant = JSON.parse_string(raw)
	if typeof(parsed) != TYPE_DICTIONARY:
		return
	var sprite_paths := {
		"street_tree_small": "res://assets/slice1_path2/props/street_tree_small.png",
		"street_tree_medium": "res://assets/slice1_path2/props/street_tree_medium.png",
		"street_tree_large": "res://assets/slice1_path2/props/street_tree_large.png",
		"fire_hydrant": "res://assets/slice1_path2/props/fire_hydrant.png",
		"waste_basket": "res://assets/slice1_path2/props/waste_basket.png",
	}
	for key in sprite_paths.keys():
		if FileAccess.file_exists(str(sprite_paths[key])):
			live_prop_textures[key] = load_image_texture(str(sprite_paths[key]))
	var street_props: Array = []
	for item in parsed.get("props", []):
		var cat := str(item.get("category", ""))
		var tex_key := cat
		if cat == "street_tree":
			tex_key = "street_tree_" + str(item.get("size_tier", "medium"))
		if not live_prop_textures.has(tex_key):
			continue
		var tex: Texture2D = live_prop_textures[tex_key]
		var sz: Vector2 = tex.get_size()
		var wx: float = float(item.get("world_x", 0))
		var base_y: float = float(item.get("curb_base_y", 654))
		# Anchor sprite horizontally centered on world_x and bottom-aligned on curb_base_y
		var pos := Vector2(roundf(wx - sz.x * 0.5), roundf(base_y - sz.y + 8.0))
		street_props.append({
			"id": str(item.get("id", "")),
			"category": cat,
			"texture": tex,
			"pos": pos,
			"base_y": base_y,
		})
	area_live_props["street"] = street_props


func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	load_world_data()
	tex_atlases["v1"] = load_image_texture("res://assets/slice1_path2/walk_atlas_v1.png")
	tex_atlases["v3"] = load_image_texture("res://assets/slice1_path2/walk_atlas.png")
	tex_atlas = tex_atlases.get(GameState.equipped_wardrobe, tex_atlases["v3"])
	tex_shadow = load_image_texture("res://assets/slice1_path2/shadow.png")
	tex_mural = load_image_texture("res://assets/slice1_path2/mural_1940_inspect.png")

	live_props_back_node = LivePropsLayerNode.new()
	live_props_back_node.draw_in_front = false
	add_child(live_props_back_node)

	actor_node = PixelActorNode.new()
	actor_node.atlas = tex_atlas
	actor_node.shadow = tex_shadow
	add_child(actor_node)

	fg_node = ForegroundOverlayNode.new()
	add_child(fg_node)

	live_props_front_node = LivePropsLayerNode.new()
	live_props_front_node.draw_in_front = true
	add_child(live_props_front_node)

	var start_arr: Array = world_data["areas"]["street"]["start_pos"]
	foot = Vector2(float(start_arr[0]), float(start_arr[1]))
	AudioManager.play_bgm("37th_ave_daylight")

	build_ui()
	sync_visuals()

	recording = "--tour" in OS.get_cmdline_user_args()
	benchmarking = "--bench-dg02" in OS.get_cmdline_user_args()
	if recording or benchmarking:
		foot = Vector2(960, 580)
		facing = Facing.RIGHT
		bench_last_us = Time.get_ticks_usec()
		sync_visuals()

	verifying = "--verify" in OS.get_cmdline_user_args()
	if verifying:
		set_physics_process(false)
		verify.call_deferred()


func build_ui() -> void:
	ui_layer = CanvasLayer.new()
	add_child(ui_layer)

	var badge := PanelContainer.new()
	badge.position = Vector2(18, 16)
	badge.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var bstyle := StyleBoxFlat.new()
	bstyle.bg_color = Color(0.118, 0.094, 0.133, 0.88)
	bstyle.border_color = Color(0.910, 0.741, 0.565, 1.0)
	bstyle.set_border_width_all(2)
	bstyle.content_margin_left = 12
	bstyle.content_margin_right = 12
	bstyle.content_margin_top = 6
	bstyle.content_margin_bottom = 6
	badge.add_theme_stylebox_override("panel", bstyle)
	hud_label = Label.new()
	hud_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_label.add_theme_font_size_override("font_size", 16)
	hud_label.add_theme_color_override("font_color", Color(0.973, 0.925, 0.863))
	badge.add_child(hud_label)
	ui_layer.add_child(badge)

	var status_badge := PanelContainer.new()
	status_badge.anchor_left = 1.0
	status_badge.anchor_right = 1.0
	status_badge.anchor_top = 0.0
	status_badge.anchor_bottom = 0.0
	status_badge.offset_left = -18.0
	status_badge.offset_right = -18.0
	status_badge.offset_top = 16.0
	status_badge.offset_bottom = 50.0
	status_badge.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	status_badge.mouse_filter = Control.MOUSE_FILTER_IGNORE
	status_badge.add_theme_stylebox_override("panel", bstyle.duplicate())
	status_label = Label.new()
	status_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	status_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	status_label.add_theme_font_size_override("font_size", 15)
	status_label.add_theme_color_override("font_color", Color(0.973, 0.925, 0.863))
	status_badge.add_child(status_label)
	ui_layer.add_child(status_badge)

	prompt_panel = PanelContainer.new()
	prompt_panel.anchor_left = 0.5
	prompt_panel.anchor_right = 0.5
	prompt_panel.anchor_top = 1.0
	prompt_panel.anchor_bottom = 1.0
	prompt_panel.offset_left = 0.0
	prompt_panel.offset_right = 0.0
	prompt_panel.offset_top = -58.0
	prompt_panel.offset_bottom = -20.0
	prompt_panel.grow_horizontal = Control.GROW_DIRECTION_BOTH
	prompt_panel.custom_minimum_size = Vector2(280, 38)
	prompt_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	prompt_style = StyleBoxFlat.new()
	prompt_style.bg_color = Color(0.118, 0.094, 0.133, 0.92)
	prompt_style.border_color = Color(0.910, 0.741, 0.565, 1.0)
	prompt_style.set_border_width_all(2)
	prompt_style.content_margin_left = 14
	prompt_style.content_margin_right = 14
	prompt_style.content_margin_top = 6
	prompt_style.content_margin_bottom = 6
	prompt_panel.add_theme_stylebox_override("panel", prompt_style)
	prompt_label = Label.new()
	prompt_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	prompt_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	prompt_label.add_theme_font_size_override("font_size", 16)
	prompt_label.add_theme_color_override("font_color", Color(1.0, 0.94, 0.78))
	prompt_panel.add_child(prompt_label)
	prompt_panel.visible = false
	ui_layer.add_child(prompt_panel)

	dlg_panel = PanelContainer.new()
	dlg_panel.position = Vector2(50, 558)
	dlg_panel.custom_minimum_size = Vector2(1180, 136)
	dlg_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var dstyle := StyleBoxFlat.new()
	dstyle.bg_color = Color(0.118, 0.094, 0.133, 0.95)
	dstyle.border_color = Color(0.910, 0.741, 0.565, 1.0)
	dstyle.set_border_width_all(3)
	dstyle.content_margin_left = 20
	dstyle.content_margin_right = 20
	dstyle.content_margin_top = 12
	dstyle.content_margin_bottom = 10
	dlg_panel.add_theme_stylebox_override("panel", dstyle)
	var vbox := VBoxContainer.new()
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_theme_constant_override("separation", 6)
	var header := HBoxContainer.new()
	header.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dlg_speaker_label = Label.new()
	dlg_speaker_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dlg_speaker_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	dlg_speaker_label.add_theme_font_size_override("font_size", 20)
	dlg_speaker_label.add_theme_color_override("font_color", Color(0.910, 0.741, 0.565))
	dlg_page_label = Label.new()
	dlg_page_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dlg_page_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	dlg_page_label.add_theme_font_size_override("font_size", 15)
	dlg_page_label.add_theme_color_override("font_color", Color(0.82, 0.74, 0.66))
	header.add_child(dlg_speaker_label)
	header.add_child(dlg_page_label)
	dlg_body_label = Label.new()
	dlg_body_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dlg_body_label.add_theme_font_size_override("font_size", 18)
	dlg_body_label.add_theme_color_override("font_color", Color(0.973, 0.925, 0.863))
	dlg_body_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	dlg_body_label.custom_minimum_size = Vector2(1140, 56)
	dlg_body_label.size_flags_vertical = Control.SIZE_EXPAND_FILL
	dlg_hint_label = Label.new()
	dlg_hint_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dlg_hint_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	dlg_hint_label.add_theme_font_size_override("font_size", 14)
	dlg_hint_label.add_theme_color_override("font_color", Color(0.910, 0.741, 0.565))
	vbox.add_child(header)
	vbox.add_child(dlg_body_label)
	vbox.add_child(dlg_hint_label)
	dlg_panel.add_child(vbox)
	dlg_panel.visible = false
	ui_layer.add_child(dlg_panel)

	mural_panel = PanelContainer.new()
	mural_panel.position = Vector2(236, 76)
	var mstyle := StyleBoxFlat.new()
	mstyle.bg_color = Color(0.24, 0.18, 0.14, 0.98)
	mstyle.border_color = Color(0.86, 0.70, 0.44, 1.0)
	mstyle.set_border_width_all(4)
	mstyle.content_margin_left = 8
	mstyle.content_margin_right = 8
	mstyle.content_margin_top = 8
	mstyle.content_margin_bottom = 8
	mural_panel.add_theme_stylebox_override("panel", mstyle)
	var mrect := TextureRect.new()
	mrect.texture = tex_mural
	mrect.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	mrect.stretch_mode = TextureRect.STRETCH_KEEP
	mural_panel.add_child(mrect)
	mural_panel.visible = false
	ui_layer.add_child(mural_panel)

	postcard_panel = PanelContainer.new()
	postcard_panel.position = Vector2(180, 44)
	postcard_panel.custom_minimum_size = Vector2(920, 632)
	postcard_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var pstyle := StyleBoxFlat.new()
	pstyle.bg_color = Color(0.118, 0.094, 0.133, 0.96)
	pstyle.border_color = Color(0.910, 0.741, 0.565, 1.0)
	pstyle.set_border_width_all(4)
	pstyle.content_margin_left = 18
	pstyle.content_margin_right = 18
	pstyle.content_margin_top = 14
	pstyle.content_margin_bottom = 12
	postcard_panel.add_theme_stylebox_override("panel", pstyle)
	var pvbox := VBoxContainer.new()
	pvbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pvbox.add_theme_constant_override("separation", 8)
	var pheader := HBoxContainer.new()
	pheader.mouse_filter = Control.MOUSE_FILTER_IGNORE
	postcard_title_label = Label.new()
	postcard_title_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	postcard_title_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	postcard_title_label.add_theme_font_size_override("font_size", 20)
	postcard_title_label.add_theme_color_override("font_color", Color(0.910, 0.741, 0.565))
	postcard_hint_label = Label.new()
	postcard_hint_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	postcard_hint_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	postcard_hint_label.add_theme_font_size_override("font_size", 14)
	postcard_hint_label.add_theme_color_override("font_color", Color(0.82, 0.74, 0.66))
	pheader.add_child(postcard_title_label)
	pheader.add_child(postcard_hint_label)
	postcard_image_rect = TextureRect.new()
	postcard_image_rect.custom_minimum_size = Vector2(884, 497)
	postcard_image_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	postcard_image_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	postcard_image_rect.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	postcard_image_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	postcard_caption_label = Label.new()
	postcard_caption_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	postcard_caption_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	postcard_caption_label.add_theme_font_size_override("font_size", 16)
	postcard_caption_label.add_theme_color_override("font_color", Color(0.973, 0.925, 0.863))
	pvbox.add_child(pheader)
	pvbox.add_child(postcard_image_rect)
	pvbox.add_child(postcard_caption_label)
	postcard_panel.add_child(pvbox)
	postcard_panel.visible = false
	ui_layer.add_child(postcard_panel)

	fade_rect = ColorRect.new()
	fade_rect.color = Color(0.118, 0.094, 0.133, 0.0)
	fade_rect.size = Vector2(VIEW_W, VIEW_H)
	fade_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ui_layer.add_child(fade_rect)


func area_cfg() -> Dictionary:
	return world_data["areas"][area_id]


func arr_to_rect(a: Array) -> Rect2:
	return Rect2(float(a[0]), float(a[1]), float(a[2]), float(a[3]))


func key_vector() -> Vector2:
	return Input.get_vector("move_left", "move_right", "move_up", "move_down")


func is_running() -> bool:
	return Input.is_action_pressed("dash")


func _set_actor_bob(v: float) -> void:
	actor_node.bob_y = v
	actor_node.queue_redraw()


func _set_actor_scale(s: Vector2) -> void:
	actor_node.sprite_scale_mul = s
	actor_node.queue_redraw()


func play_actor_pop(squash: Vector2, hop_px: float) -> void:
	if actor_tween != null and actor_tween.is_valid():
		actor_tween.kill()
	if DisplayServer.get_name() == "headless" or verifying:
		actor_node.bob_y = 0.0
		actor_node.sprite_scale_mul = Vector2.ONE
		actor_node.queue_redraw()
		return
	actor_node.sprite_scale_mul = squash
	actor_node.bob_y = hop_px
	actor_node.queue_redraw()
	actor_tween = create_tween()
	actor_tween.set_parallel(true)
	actor_tween.tween_method(_set_actor_scale, squash, Vector2.ONE, 0.16).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	actor_tween.tween_method(_set_actor_bob, hop_px, 0.0, 0.16).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


func toggle_wardrobe_preview() -> void:
	var next_id := GameState.toggle_wardrobe()
	tex_atlas = tex_atlases[next_id]
	AudioManager.play_wardrobe_swap()
	play_actor_pop(Vector2(1.10, 0.92), -3.0)
	sync_visuals()


func count_area_discoveries(aid: String) -> Vector2i:
	var total := 0
	var found := 0
	var area: Dictionary = world_data.get("areas", {}).get(aid, {})
	for sp in area.get("spots", []):
		if sp.has("action"):
			continue
		total += 1
		if GameState.has_flag("inspected_" + str(sp.get("id", ""))):
			found += 1
	return Vector2i(found, total)


func format_prompt_tag(raw_prompt: String) -> String:
	if last_input_gamepad and raw_prompt.begins_with("[E] "):
		return "[A] " + raw_prompt.substr(4)
	return raw_prompt


func spot_dialogue_lines(sp: Dictionary) -> PackedStringArray:
	var out := PackedStringArray()
	var raw_lines: Variant = sp.get("lines", [])
	if typeof(raw_lines) == TYPE_ARRAY and not (raw_lines as Array).is_empty():
		for item in (raw_lines as Array):
			out.append(str(item))
		return out
	var fallback := str(sp.get("text", ""))
	if not fallback.is_empty():
		out.append(fallback)
	return out


func update_dialogue_hint() -> void:
	var btn := "[A]" if last_input_gamepad else "[E]"
	if dlg_typing:
		dlg_hint_label.text = "%s Skip" % btn
	elif dlg_page_index + 1 < dlg_pages.size():
		dlg_hint_label.text = "%s Next ▸" % btn
	else:
		dlg_hint_label.text = "%s Close" % btn


func open_dialogue_page(index: int, instant: bool = false) -> void:
	if dlg_pages.is_empty():
		return
	dlg_page_index = clampi(index, 0, dlg_pages.size() - 1)
	dlg_full_text = dlg_pages[dlg_page_index]
	dlg_body_label.text = dlg_full_text
	dlg_page_label.text = "%d/%d" % [dlg_page_index + 1, dlg_pages.size()] if dlg_pages.size() > 1 else ""
	if instant or dlg_full_text.is_empty():
		dlg_visible_chars = float(dlg_full_text.length())
		dlg_body_label.visible_characters = -1
		dlg_typing = false
	else:
		dlg_visible_chars = 0.0
		dlg_body_label.visible_characters = 0
		dlg_typing = true
	update_dialogue_hint()


func finish_dialogue_reveal() -> void:
	dlg_typing = false
	dlg_visible_chars = float(dlg_full_text.length())
	dlg_body_label.visible_characters = -1
	update_dialogue_hint()


func advance_dialogue_typing(delta: float) -> void:
	if not dlg_typing:
		return
	dlg_visible_chars += delta * DLG_CHARS_PER_SEC
	var total_chars := dlg_full_text.length()
	if dlg_visible_chars >= float(total_chars):
		finish_dialogue_reveal()
	else:
		dlg_body_label.visible_characters = int(floor(dlg_visible_chars))


func current_landmark_key() -> String:
	if foot.x < 1280.0:
		return "ps69"
	if foot.x < 2560.0:
		return "po"
	return "robert_morris"


func open_landmark_postcard(key: String) -> void:
	if not postcard_textures.has(key):
		return
	var meta := {
		"ps69": [
			"77-02 37th Ave · P.S. 69Q (Est. 1923)",
			"Five-story H-plan brick landmark and 78th St schoolyard — elevation 63.9 ft on the Harbor Hill Moraine."
		],
		"po": [
			"78-02 37th Ave · US Post Office Jackson Heights (1937)",
			"NRHP-listed Colonial Revival brick station housing Peppino Mangravite's 1940 New Deal lobby mural."
		],
		"robert_morris": [
			"79-02–79-28 37th Ave · Robert Morris Apartments (1929)",
			"Jackson Heights Historic District tapestry brick, vertical soldier-course banding, and pointed Tudor bays."
		],
	}
	var info: Array = meta.get(key, ["37th Ave Landmark", "Jackson Heights, Queens"])
	postcard_title_label.text = str(info[0])
	postcard_caption_label.text = str(info[1])
	postcard_hint_label.text = "[X / A] Close" if last_input_gamepad else "[L / E / Esc] Close"
	postcard_image_rect.texture = postcard_textures[key]
	postcard_open = true
	postcard_panel.visible = true
	prompt_panel.visible = false
	column = 0
	distance = 0.0
	AudioManager.play_blip()
	sync_visuals()


func close_landmark_postcard() -> void:
	if not postcard_open:
		return
	postcard_open = false
	postcard_panel.visible = false
	AudioManager.play_blip()
	sync_visuals()


func toggle_landmark_postcard() -> void:
	if postcard_open:
		close_landmark_postcard()
	elif area_id == "street" and not dialogue_open:
		open_landmark_postcard(current_landmark_key())


func _unhandled_input(event: InputEvent) -> void:
	if recording or benchmarking or fade_dir != 0:
		return
	var prev_gamepad := last_input_gamepad
	if event is InputEventJoypadButton or (event is InputEventJoypadMotion and absf((event as InputEventJoypadMotion).axis_value) > 0.3):
		last_input_gamepad = true
	elif event is InputEventKey:
		last_input_gamepad = false
	if prev_gamepad != last_input_gamepad:
		if dialogue_open:
			update_dialogue_hint()
		sync_visuals()
	if event is InputEventKey and (event as InputEventKey).pressed and not event.is_echo():
		var kc := (event as InputEventKey).keycode
		if kc == KEY_L and area_id == "street" and not dialogue_open:
			toggle_landmark_postcard()
			get_viewport().set_input_as_handled()
			return
		if postcard_open and kc == KEY_ESCAPE:
			close_landmark_postcard()
			get_viewport().set_input_as_handled()
			return
	if event is InputEventJoypadButton and (event as InputEventJoypadButton).pressed:
		if (event as InputEventJoypadButton).button_index == JOY_BUTTON_X and area_id == "street" and not dialogue_open:
			toggle_landmark_postcard()
			get_viewport().set_input_as_handled()
			return
	if postcard_open:
		if event.is_action_pressed("interact") and not event.is_echo():
			close_landmark_postcard()
			get_viewport().set_input_as_handled()
		return
	if event.is_action_pressed("interact") and not event.is_echo():
		trigger_interact()
		get_viewport().set_input_as_handled()
	elif not dialogue_open and event.is_action_pressed("wardrobe_swap") and not event.is_echo():
		toggle_wardrobe_preview()
		get_viewport().set_input_as_handled()


func trigger_interact() -> void:
	if dialogue_open:
		if dlg_typing:
			finish_dialogue_reveal()
			return
		if dlg_page_index + 1 < dlg_pages.size():
			open_dialogue_page(dlg_page_index + 1)
			AudioManager.play_blip()
			return
		dialogue_open = false
		dlg_panel.visible = false
		mural_panel.visible = false
		dlg_pages = PackedStringArray()
		dlg_page_index = 0
		dlg_full_text = ""
		dlg_typing = false
		AudioManager.play_blip()
		sync_visuals()
		return
	if active_spot.is_empty():
		return
	if active_spot.has("action"):
		var act: String = str(active_spot["action"])
		if act == "enter_lobby":
			AudioManager.play_door(true)
			start_transition("lobby")
		elif act == "exit_street":
			AudioManager.play_door(false)
			start_transition("street")
	else:
		dialogue_open = true
		AudioManager.play_blip()
		play_actor_pop(Vector2.ONE, -2.0)
		GameState.set_flag("inspected_" + str(active_spot["id"]))
		dlg_speaker_label.text = str(active_spot["speaker"])
		dlg_pages = spot_dialogue_lines(active_spot)
		open_dialogue_page(0)
		dlg_panel.visible = true
		mural_panel.visible = bool(active_spot.get("mural", false))
		prompt_panel.visible = false
		column = 0
		distance = 0.0
		sync_visuals()


func start_transition(target: String) -> void:
	pending_transition = target
	fade_dir = 1
	column = 0
	distance = 0.0
	prompt_panel.visible = false


func complete_transition_instant(target: String) -> void:
	if target == "lobby":
		GameState.save_street_return(foot)
		area_id = "lobby"
		GameState.current_area = "lobby"
		var lstart: Array = world_data["areas"]["lobby"]["start_pos"]
		foot = Vector2(float(lstart[0]), float(lstart[1]))
		facing = Facing.UP
		AudioManager.play_bgm("post_office_lobby")
	elif target == "street":
		area_id = "street"
		GameState.current_area = "street"
		var sstart: Array = world_data["areas"]["street"]["start_pos"]
		foot = GameState.return_street_pos if GameState.has_saved_return else Vector2(float(sstart[0]), float(sstart[1]))
		facing = Facing.DOWN
		AudioManager.play_bgm("37th_ave_daylight")
	column = 0
	distance = 0.0
	sync_visuals()


func _physics_process(delta: float) -> void:
	if fade_dir != 0:
		fade_alpha = clampf(fade_alpha + fade_dir * delta * 7.0, 0.0, 1.0)
		fade_rect.color.a = fade_alpha
		if fade_dir == 1 and fade_alpha >= 1.0:
			complete_transition_instant(pending_transition)
			pending_transition = ""
			fade_dir = -1
		elif fade_dir == -1 and fade_alpha <= 0.0:
			fade_dir = 0
		return

	if benchmarking:
		var now_us: int = Time.get_ticks_usec()
		var dt_ms: float = float(now_us - bench_last_us) / 1000.0
		bench_last_us = now_us
		bench_ticks += 1
		if bench_ticks > 60:
			bench_frame_ms.append(dt_ms)
		run_tour_step(delta)
		if bench_ticks >= 420:
			bench_frame_ms.sort()
			var n: int = bench_frame_ms.size()
			var total_ms: float = 0.0
			for v in bench_frame_ms:
				total_ms += v
			var mean_ms: float = total_ms / float(maxi(1, n))
			var mean_fps: float = 1000.0 / maxf(0.001, mean_ms)
			var p95_ms: float = bench_frame_ms[mini(n - 1, int(floor(0.95 * float(n))))]
			var win: Vector2i = get_window().size
			var vp: Vector2 = get_viewport_rect().size
			print("DG02_BENCH frames=%d viewport=%dx%d window=%dx%d mean_fps=%.2f mean_ms=%.3f p95_ms=%.3f" % [n, int(vp.x), int(vp.y), win.x, win.y, mean_fps, mean_ms, p95_ms])
			get_tree().quit()
		return

	if recording:
		run_tour_step(delta)
		return

	if prompt_panel.visible and prompt_style != null:
		prompt_pulse_t += delta * 4.0
		var pulse_k := 0.5 + 0.5 * sin(prompt_pulse_t)
		prompt_style.border_color = Color(0.910, 0.741, 0.565, 1.0).lerp(Color(1.0, 0.90, 0.68, 1.0), pulse_k * 0.55)

	if postcard_open:
		return

	if dialogue_open:
		advance_dialogue_typing(delta)
		return

	step(key_vector(), delta, is_running())


func run_tour_step(delta: float) -> void:
	var t := tour_tick
	tour_tick += 1
	if t < 95:
		step(Vector2.RIGHT, delta, true)
	elif t < 120:
		step(Vector2.UP, delta, false)
	elif t == 120:
		complete_transition_instant("lobby")
	elif t < 165:
		step(Vector2.LEFT, delta, true)
	elif t < 185:
		step(Vector2.UP, delta, false)
	elif t < 275:
		step(Vector2.RIGHT, delta, true)
	elif t < 310:
		step(Vector2.DOWN, delta, false)
	elif t < 345:
		step(Vector2.LEFT, delta, true)
	elif t == 345:
		complete_transition_instant("street")
	elif t < 365:
		step(Vector2.DOWN, delta, false)
	elif t < 430:
		step(Vector2.RIGHT, delta, true)
	else:
		if not benchmarking:
			get_tree().quit()


func area_outer_bounds(cfg: Dictionary) -> Rect2:
	var b := arr_to_rect(cfg["walk_bounds"])
	for n in cfg.get("step_notches", []):
		b = b.merge(arr_to_rect(n))
	return b


func can_stand(at: Vector2) -> bool:
	var cfg := area_cfg()
	var valid := arr_to_rect(cfg["walk_bounds"]).has_point(at)
	if not valid:
		for n in cfg.get("step_notches", []):
			if arr_to_rect(n).has_point(at):
				valid = true
				break
	if not valid:
		return false
	for c in cfg["colliders"]:
		if arr_to_rect(c).has_point(at):
			return false
	return true


func step(direction: Vector2, delta: float, running: bool = false) -> void:
	if direction == Vector2.ZERO:
		column = 0
		distance = 0.0
		sync_visuals()
		return

	var next_facing: Facing
	if direction.x != 0:
		next_facing = Facing.LEFT if direction.x < 0 else Facing.RIGHT
	else:
		next_facing = Facing.UP if direction.y < 0 else Facing.DOWN
	if next_facing != facing:
		distance = 0.0
	facing = next_facing

	var speed := RUN_SPEED if running else WALK_SPEED
	var stride := RUN_STRIDE if running else WALK_STRIDE
	var bounds := area_outer_bounds(area_cfg())

	var old := foot
	var motion := direction.limit_length(1.0) * speed * delta
	motion.y *= DEPTH_SCALE
	var candidate := (foot + motion).clamp(bounds.position, bounds.end)
	if can_stand(Vector2(candidate.x, foot.y)):
		foot.x = candidate.x
	if can_stand(Vector2(foot.x, candidate.y)):
		foot.y = candidate.y

	var travelled := (foot - old) / Vector2(1.0, DEPTH_SCALE)
	if travelled.is_zero_approx():
		column = 0
		distance = 0.0
	else:
		distance = fmod(distance + travelled.length(), stride)
		column = 1 + mini(3, floori(distance * 4.0 / stride))
		if column != prev_column and column in [1, 3]:
			AudioManager.play_step(running)
		prev_column = column

	sync_visuals()


func sync_visuals() -> void:
	var cfg := area_cfg()
	var area_w: float = float(cfg["width"])
	cam_x = clampf(roundf(foot.x), VIEW_W / 2.0, area_w - VIEW_W / 2.0)
	var view_offset := Vector2(roundf(cam_x - VIEW_W / 2.0), 0.0)

	var outfit_tag := "V1" if GameState.equipped_wardrobe == "v1" else "V3"
	for z in cfg["hud_zones"]:
		if foot.x < float(z["max_x"]):
			var raw_label := str(z["label"]).replace("  [Shift: Dash]", "")
			hud_label.text = raw_label
			break

	var disc := count_area_discoveries(area_id)
	var area_tag := "78-02 Stops" if area_id == "lobby" else "37th Ave"
	var look_hint := (" · X:Look Up" if last_input_gamepad else " · L:Look Up") if area_id == "street" else ""
	var controls_tag := "[B:Dash%s · Y:%s]" % [look_hint, outfit_tag] if last_input_gamepad else "[Shift:Dash%s · Tab:%s]" % [look_hint, outfit_tag]
	status_label.text = "%s %d/%d · %s" % [area_tag, disc.x, disc.y, controls_tag]

	active_spot = {}
	for sp in cfg["spots"]:
		if arr_to_rect(sp["rect"]).has_point(foot):
			active_spot = sp
			break

	if not dialogue_open and not postcard_open and not active_spot.is_empty():
		prompt_label.text = format_prompt_tag(str(active_spot["prompt"]))
		prompt_panel.visible = true
	else:
		prompt_panel.visible = false

	actor_node.atlas = tex_atlas
	actor_node.shadow = tex_shadow
	actor_node.draw_foot = foot.round() - view_offset
	actor_node.facing = facing
	actor_node.column = column
	actor_node.queue_redraw()

	fg_node.props = area_fg_props.get(area_id, [])
	fg_node.actor_foot_y = foot.y
	fg_node.view_offset = view_offset
	fg_node.queue_redraw()

	var live_list: Array = area_live_props.get(area_id, [])
	live_props_back_node.props = live_list
	live_props_back_node.actor_foot_y = foot.y
	live_props_back_node.view_offset = view_offset
	live_props_back_node.queue_redraw()

	live_props_front_node.props = live_list
	live_props_front_node.actor_foot_y = foot.y
	live_props_front_node.view_offset = view_offset
	live_props_front_node.queue_redraw()

	queue_redraw()


func _draw() -> void:
	var view_offset := Vector2(roundf(cam_x - VIEW_W / 2.0), 0.0)
	var bg: Texture2D = area_textures[area_id]
	draw_texture(bg, -view_offset)


func require(ok: bool, message: String) -> void:
	if not ok:
		printerr("FAIL ", message)
		verification_failed = true


func capture_live_view(filename: String) -> void:
	if actor_tween != null and actor_tween.is_valid():
		actor_tween.kill()
	actor_node.bob_y = 0.0
	actor_node.sprite_scale_mul = Vector2.ONE
	sync_visuals()
	await get_tree().process_frame
	await get_tree().process_frame
	await RenderingServer.frame_post_draw
	var out_dir := ProjectSettings.globalize_path("res://..").path_join("proofs/slice1/earthbound_3q_block")
	DirAccess.make_dir_recursive_absolute(out_dir)
	get_viewport().get_texture().get_image().save_png(out_dir.path_join(filename))


func verify() -> void:
	require(get_viewport_rect().size == Vector2(1280, 720), "HD 1280x720 viewport")
	if DisplayServer.get_name() != "headless":
		require(get_window().size == Vector2i(1280, 720), "1280x720 window")
	require(texture_filter == CanvasItem.TEXTURE_FILTER_LINEAR, "HD background linear filter")
	require(actor_node.texture_filter == CanvasItem.TEXTURE_FILTER_NEAREST, "nearest-neighbor character filter")
	require(area_textures["street"].get_size() == Vector2(3840, 720), "3840x720 3-block street")
	require(area_textures["lobby"].get_size() == Vector2(1680, 720), "1680x720 Post Office lobby")
	require(tex_atlases["v1"].get_size() == Vector2(180, 216), "180x216 Mother 3 V1 walk atlas")
	require(tex_atlases["v3"].get_size() == Vector2(180, 216), "180x216 Mother 3 V3 walk atlas")
	require(GameState.equipped_wardrobe == "v3", "default Chili Red V3 wardrobe active")
	require(GameState.world_layer == "present_queens", "world_layer present_queens loaded from JSON")
	require(area_live_props.get("street", []).size() >= 12, "Digital Twin Stage 1 curbside props loaded")
	require(postcard_textures.size() == 3, "Path B Establishing Postcard textures loaded for all 3 blocks")
	open_landmark_postcard("ps69")
	require(postcard_open and postcard_panel.visible, "Path B Establishing Postcard opens cleanly")
	close_landmark_postcard()
	require(not postcard_open and not postcard_panel.visible, "Path B Establishing Postcard closes cleanly")

	var expected_actions: Array[StringName] = [&"move_left", &"move_right", &"move_up", &"move_down", &"dash", &"interact", &"wardrobe_swap"]
	for act_idx in expected_actions.size():
		var act_name: StringName = expected_actions[act_idx]
		require(InputMap.has_action(act_name), "InputMap action missing: " + String(act_name))
		var evs := InputMap.action_get_events(act_name)
		var has_key := evs.any(func(e: InputEvent) -> bool: return e is InputEventKey)
		var has_pad := evs.any(func(e: InputEvent) -> bool: return e is InputEventJoypadButton or e is InputEventJoypadMotion)
		require(has_key and has_pad, "Keyboard + gamepad bindings on " + String(act_name))
		for other_idx in range(act_idx + 1, expected_actions.size()):
			var other_evs := InputMap.action_get_events(expected_actions[other_idx])
			for e in evs:
				for o in other_evs:
					require(not e.is_match(o, true), "Binding conflict: %s vs %s" % [act_name, expected_actions[other_idx]])

	# 1. Walk west to P.S. 69Q and climb entrance steps
	area_id = "street"
	foot = Vector2(1200, 608)
	for i in 180:
		step(Vector2.LEFT, 1.0 / 60.0, true)
	require(foot.x < 600.0, "reached P.S. 69Q blockfront")
	foot = Vector2(477, 580)
	for i in 45:
		step(Vector2.UP, 1.0 / 60.0, false)
	require(foot.y < 556.0 and active_spot.get("id", "") == "ps69", "P.S. 69Q step notch climb & trigger")

	# 2. Post Office AUTO door entry -> Lobby -> Multi-Page Counter Dialogue + PO Boxes/Mural + New Lobby Spots -> exact 0.000 px return
	foot = Vector2(1839, 580)
	for i in 65:
		step(Vector2.UP, 1.0 / 60.0, false)
	sync_visuals()
	require(foot.y < 540.0 and active_spot.get("id", "") == "po_door", "78-02 Post Office AUTO door trigger active")
	var pre_entry_pos := foot

	complete_transition_instant("lobby")
	require(area_id == "lobby" and facing == Facing.UP, "entered Lobby cleanly")
	foot = Vector2(380, 568)
	sync_visuals()
	require(active_spot.get("id", "") == "mural_counter", "Stamps & Parcels Counter trigger")
	trigger_interact()
	require(dialogue_open and GameState.has_flag("inspected_mural_counter"), "dialogue & GameState flag set")
	require(dlg_typing and dlg_body_label.visible_characters == 0 and dlg_page_index == 0, "multi-page typewriter starts on page 1")
	advance_dialogue_typing(0.25)
	require(dlg_typing and dlg_body_label.visible_characters > 0, "typewriter reveals partial characters")
	trigger_interact()
	require(dialogue_open and not dlg_typing and dlg_body_label.visible_characters == -1, "interact completes page 1 reveal")
	trigger_interact()
	require(dialogue_open and dlg_page_index == 1 and dlg_typing, "interact advances to page 2")
	trigger_interact()
	require(dialogue_open and not dlg_typing and dlg_page_index == 1, "interact completes page 2 reveal")
	trigger_interact()
	require(not dialogue_open, "dialogue dismissed cleanly")

	for i in 180:
		step(Vector2.RIGHT, 1.0 / 60.0, true)
	for i in 45:
		step(Vector2.UP, 1.0 / 60.0, false)
	require(foot.x > 1000.0 and active_spot.get("id", "") == "po_boxes", "Right Wing PO Boxes & 1940 Mural trigger")

	var lobby_spots_to_test := [
		["notice_board", Vector2(110, 515)],
		["writing_desk_forms", Vector2(300, 620)],
		["writing_desk_right", Vector2(1500, 618)],
	]
	for pair in lobby_spots_to_test:
		var sid: String = str(pair[0])
		var pos: Vector2 = pair[1]
		require(can_stand(pos), "can stand at lobby spot " + sid)
		foot = pos
		sync_visuals()
		require(active_spot.get("id", "") == sid, "lobby spot active: " + sid)
		trigger_interact()
		require(dialogue_open and GameState.has_flag("inspected_" + sid), "inspected lobby spot: " + sid)
		finish_dialogue_reveal()
		while dialogue_open:
			trigger_interact()
			if dlg_typing:
				finish_dialogue_reveal()
	require(count_area_discoveries("lobby") == Vector2i(4, 6), "lobby discovery counter tracks 4 of 6 before po_boxes")

	foot = Vector2(1144, 558)
	sync_visuals()
	require(active_spot.get("id", "") == "lobby_exit", "Lobby Exit trigger active")
	complete_transition_instant("street")
	var drift := foot.distance_to(pre_entry_pos)
	require(area_id == "street" and drift == 0.0 and facing == Facing.DOWN, "exact 0.000 px doorway return drift")

	# 3. Verify V3 <-> V1 wardrobe toggle + GameState save/load round-trip
	toggle_wardrobe_preview()
	require(
		GameState.equipped_wardrobe == "v1" and tex_atlas == tex_atlases["v1"] and AudioManager.last_event == "wardrobe_swap",
		"Tab/F2 toggles V3 -> V1 wardrobe"
	)
	GameState.add_evidence("notario_flyer_stub")
	var tmp_save := "user://verify_save_check.json"
	require(GameState.save_to_disk(tmp_save), "GameState save_to_disk succeeded")
	GameState.set_wardrobe("v3")
	require(GameState.load_from_disk(tmp_save), "GameState load_from_disk succeeded")
	require(
		GameState.equipped_wardrobe == "v1" and GameState.has_evidence("notario_flyer_stub") and GameState.has_flag("inspected_mural_counter"),
		"GameState persisted wardrobe, flags & evidence"
	)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(tmp_save))
	toggle_wardrobe_preview()
	require(GameState.equipped_wardrobe == "v3" and tex_atlas == tex_atlases["v3"], "Tab/F2 toggles V1 -> V3 wardrobe")

	# 4. Walk east to Robert Morris + behind-mailbox Y-sort walk + front mailbox collision
	foot = Vector2(2100, 610)
	for i in 240:
		step(Vector2.RIGHT, 1.0 / 60.0, true)
	require(foot.x > 3050.0, "reached Robert Morris blockfront")
	require(can_stand(Vector2(1468, 580)), "behind USPS mailbox sidewalk path walkable")
	foot = Vector2(1524, 626)
	for i in 60:
		step(Vector2.LEFT, 1.0 / 60.0, false)
	require(foot.x >= 1508.0, "USPS mailbox blocks player in front")

	# 5. Non-headless live capture of key scenes for visual inspection (default V3 showcase)
	if DisplayServer.get_name() != "headless":
		area_id = "street"
		if GameState.equipped_wardrobe != "v3":
			toggle_wardrobe_preview()
		foot = Vector2(477, 616)
		facing = Facing.DOWN
		column = 0
		await capture_live_view("live_eb_ps69.png")

		foot = Vector2(1680, 624)
		facing = Facing.DOWN
		column = 0
		await capture_live_view("live_eb_po_v3.png")

		toggle_wardrobe_preview()
		await capture_live_view("live_eb_po_v1.png")
		toggle_wardrobe_preview()

		foot = Vector2(3200, 616)
		facing = Facing.DOWN
		column = 0
		await capture_live_view("live_eb_robert_morris.png")

		complete_transition_instant("lobby")
		foot = Vector2(680, 574)
		facing = Facing.UP
		column = 0
		await capture_live_view("live_eb_lobby.png")

	if verification_failed:
		get_tree().quit(1)
		return
	print("PASS data-driven game/ Slice 1 Track A (EarthBound 3/4 1280x720 + 2x sprites): 3840x720 3-block street, 1680x720 scrolling lobby, V1/V3 Tab toggle, Y-Sort props, GameState save/flags, 0.000 px doorway return drift.")
	get_tree().quit()
