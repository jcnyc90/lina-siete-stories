extends Node2D
## Non-destructive 2.5D Oblique Greybox Corridor Prototype (`game/scenes/slice1_37th_ave_greybox.tscn`).
## Represents 37th Ave from 77th St past P.S. 69Q (H-shaped massing + 10x12 open schoolyard)
## across 78th St (5-tile roadway + 2-tile crosswalks) to the 78-02 US Post Office.
## Uses TILE_SIZE = 32 px (exact 2x of legacy 16 px tiles, matching Track A 1280x720 + 2x sprites).

const TILE := 32.0
const WORLD_TILES_W := 62
const WORLD_TILES_H := 26
const WORLD_W := WORLD_TILES_W * TILE  # 1984 px
const WORLD_H := WORLD_TILES_H * TILE  # 832 px

# Corridor horizontal layout (in tiles)
const PS69_WEST_X := 4.0      # 77th St corner
const PS69_WING_W := 5.0      # West & East wings: 5 tiles each
const PS69_CENTER_X := 9.0    # Recessed center entrance bay: x=9..15 (6 tiles wide)
const PS69_CENTER_W := 6.0
const PS69_EAST_X := 15.0     # East wing: x=15..20 (5 tiles wide)
const YARD_X := 20.0          # Open schoolyard void: x=20..30 (10 tiles wide x 12 tiles deep)
const YARD_W := 10.0
const YARD_H := 12.0
const ST78_X := 30.0          # 78th St vertical roadway: x=30..35 (5 tiles wide)
const ST78_W := 5.0
const PO_X := 38.0            # 78-02 US Post Office facade: x=38..54 (16 tiles wide)
const PO_W := 16.0

# Corridor vertical layout (in tiles)
const YARD_TOP_Y := 4.0       # Schoolyard y=4..16 (12 tiles deep)
const SIDEWALK_TOP_Y := 16.0  # Shared 37th Ave north building/sidewalk line (P.S. 69 & Post Office)
const SIDEWALK_BOT_Y := 20.0  # 4-tile-deep northern sidewalk (y=16..20 = 128 px)
const CURB_BOT_Y := 20.5      # 16 px granite curb

const CELL := Vector2i(36, 54)
const SPRITE_SCALE := 2.0
const WALK_SPEED := 156.0
const RUN_SPEED := 260.0
const DEPTH_SCALE := 0.72
const OBLIQUE_SKEW_X := 14.0  # Subtle 2.5D oblique right-side return depth

var ysort_world: Node2D
var player: CharacterBody2D
var camera: Camera2D
var hud_zone_label: Label
var hud_info_label: Label
var fade_targets: Array[Dictionary] = []
var active_fade_count: int = 0


class ObliqueBlockNode extends Node2D:
	## Draws a 2.5D oblique greybox building or wall massing anchored at its ground baseline (y=0 local).
	var block_w: float = 128.0
	var wall_h: float = 160.0
	var roof_d: float = 64.0
	var side_dx: float = 14.0
	var front_color: Color = Color(0.66, 0.37, 0.31, 1.0)
	var side_color: Color = Color(0.49, 0.27, 0.24, 1.0)
	var roof_color: Color = Color(0.56, 0.51, 0.49, 1.0)
	var outline_color: Color = Color(0.224, 0.180, 0.251, 1.0)
	var label_text: String = ""
	var window_rows: int = 0
	var window_cols: int = 0
	var recessed_door: bool = false
	var cornice_band: bool = false

	func _draw() -> void:
		# Front south-facing vertical wall (y from -wall_h to 0)
		var front_rect := Rect2(0.0, -wall_h, block_w, wall_h)
		draw_rect(front_rect, front_color, true)

		# 2.5D oblique right side-wall return
		var side_pts := PackedVector2Array([
			Vector2(block_w, 0.0),
			Vector2(block_w + side_dx, -side_dx * 0.65),
			Vector2(block_w + side_dx, -wall_h - side_dx * 0.65),
			Vector2(block_w, -wall_h),
		])
		draw_colored_polygon(side_pts, side_color)

		# Roof cap plane extending north (-roof_d)
		var roof_pts := PackedVector2Array([
			Vector2(0.0, -wall_h),
			Vector2(block_w, -wall_h),
			Vector2(block_w + side_dx, -wall_h - side_dx * 0.65),
			Vector2(side_dx, -wall_h - roof_d),
			Vector2(0.0, -wall_h - roof_d + side_dx * 0.65),
		])
		draw_colored_polygon(roof_pts, roof_color)

		# Subtle architectural cornice band
		if cornice_band:
			draw_rect(Rect2(0.0, -wall_h, block_w, 10.0), Color(0.84, 0.80, 0.74, 1.0), true)
			draw_line(Vector2(0.0, -wall_h + 10.0), Vector2(block_w, -wall_h + 10.0), outline_color, 2.0)

		# Placeholder window grid for massing scale readability
		if window_rows > 0 and window_cols > 0:
			var pad_x := 16.0
			var pad_top := 18.0
			var pad_bot := 24.0
			var usable_w := maxf(16.0, block_w - pad_x * 2.0)
			var usable_h := maxf(16.0, wall_h - pad_top - pad_bot)
			var step_x := usable_w / float(window_cols)
			var step_y := usable_h / float(window_rows)
			for r in range(window_rows):
				for c in range(window_cols):
					var wx := pad_x + float(c) * step_x + step_x * 0.2
					var wy := -wall_h + pad_top + float(r) * step_y + step_y * 0.14
					var wr := Rect2(wx, wy, step_x * 0.6, step_y * 0.62)
					draw_rect(wr, Color(0.24, 0.28, 0.36, 0.88), true)
					draw_rect(wr, outline_color, false, 1.5)

		# Recessed center doorway placeholder
		if recessed_door:
			var dw := minf(68.0, block_w * 0.34)
			var dh := minf(62.0, wall_h * 0.56)
			var dr := Rect2((block_w - dw) * 0.5, -dh, dw, dh)
			draw_rect(dr, Color(0.18, 0.16, 0.20, 0.95), true)
			draw_rect(dr, Color(0.86, 0.82, 0.74, 1.0), false, 3.0)

		# Crisp stepped outline on front & roof edges
		draw_rect(front_rect, outline_color, false, 2.0)
		draw_polyline(side_pts, outline_color, 2.0, false)
		draw_line(Vector2(0.0, -wall_h), Vector2(block_w, -wall_h), outline_color, 2.0)

		if not label_text.is_empty():
			var font := ThemeDB.fallback_font
			if font != null:
				draw_string(
					font,
					Vector2(8.0, -wall_h - 8.0),
					label_text,
					HORIZONTAL_ALIGNMENT_LEFT,
					-1,
					13,
					Color(0.97, 0.95, 0.90, 0.95)
				)


class FenceSegmentNode extends Node2D:
	## 2-tile-tall (64 px) semi-transparent schoolyard perimeter fence:
	## 1-tile (32 px) solid low masonry knee-wall + 1-tile (32 px) open picket/mesh fence top.
	var horizontal: bool = true
	var length_px: float = 320.0
	var knee_h: float = 32.0
	var top_h: float = 32.0

	func _draw() -> void:
		var outline := Color(0.224, 0.180, 0.251, 1.0)
		var knee_col := Color(0.62, 0.56, 0.52, 1.0)
		var knee_cap := Color(0.76, 0.71, 0.66, 1.0)
		var mesh_tint := Color(0.20, 0.24, 0.30, 0.26)
		var bar_col := Color(0.22, 0.24, 0.28, 0.72)

		if horizontal:
			# 1-tile low knee-wall (y = -knee_h .. 0)
			draw_rect(Rect2(0.0, -knee_h, length_px, knee_h), knee_col, true)
			draw_rect(Rect2(0.0, -knee_h, length_px, 5.0), knee_cap, true)
			draw_rect(Rect2(0.0, -knee_h, length_px, knee_h), outline, false, 2.0)
			# 1-tile semi-transparent open fence top (y = -(knee_h + top_h) .. -knee_h)
			var top_y := -(knee_h + top_h)
			draw_rect(Rect2(0.0, top_y, length_px, top_h), mesh_tint, true)
			draw_line(Vector2(0.0, top_y), Vector2(length_px, top_y), bar_col, 2.5)
			var x := 0.0
			while x <= length_px:
				var w := 3.0 if int(roundf(x)) % 64 == 0 else 1.5
				draw_line(Vector2(x, top_y), Vector2(x, -knee_h), bar_col, w)
				x += 12.0
		else:
			# Vertical fence along 78th St (anchored at south end y=0, extending north to -length_px)
			var thick := 10.0
			# Low knee-wall strip along 78th St
			draw_rect(Rect2(-thick * 0.5, -length_px, thick, length_px), knee_col, true)
			draw_rect(Rect2(-thick * 0.5, -length_px, thick, length_px), outline, false, 1.5)
			# Elevated open fence rail shifted up to convey 2-tile oblique height while keeping court visible
			draw_rect(Rect2(-thick * 0.5, -length_px - top_h, thick, length_px), mesh_tint, true)
			draw_line(Vector2(0.0, -length_px - top_h), Vector2(0.0, -top_h), bar_col, 2.5)
			var y := -length_px
			while y <= 0.0:
				draw_line(Vector2(0.0, y), Vector2(0.0, y - top_h), bar_col, 2.0)
				y += 32.0


class FlagpoleNode extends Node2D:
	## 78-02 US Post Office flagpole placeholder (stone plinth + mast + pennant).
	func _draw() -> void:
		var outline := Color(0.224, 0.180, 0.251, 1.0)
		draw_rect(Rect2(-12.0, -14.0, 24.0, 14.0), Color(0.74, 0.72, 0.68, 1.0), true)
		draw_rect(Rect2(-12.0, -14.0, 24.0, 14.0), outline, false, 2.0)
		draw_line(Vector2(0.0, -14.0), Vector2(0.0, -148.0), Color(0.84, 0.86, 0.89, 1.0), 4.0)
		draw_circle(Vector2(0.0, -150.0), 4.0, Color(0.92, 0.78, 0.34, 1.0))
		# Flag placeholder
		draw_rect(Rect2(2.0, -144.0, 34.0, 22.0), Color(0.76, 0.22, 0.24, 0.95), true)
		draw_rect(Rect2(2.0, -144.0, 14.0, 11.0), Color(0.18, 0.26, 0.52, 0.95), true)
		draw_rect(Rect2(2.0, -144.0, 34.0, 22.0), outline, false, 1.5)


class StoopNode extends Node2D:
	## Raised front entry stoop & steps for 78-02 Post Office.
	var stoop_w: float = 128.0
	var stoop_d: float = 40.0

	func _draw() -> void:
		var outline := Color(0.224, 0.180, 0.251, 1.0)
		var step_colors := [
			Color(0.82, 0.79, 0.74, 1.0),
			Color(0.75, 0.72, 0.67, 1.0),
			Color(0.68, 0.65, 0.60, 1.0),
		]
		var step_h := stoop_d / 3.0
		for i in range(3):
			var r := Rect2(0.0, -stoop_d + float(i) * step_h, stoop_w, step_h)
			draw_rect(r, step_colors[i], true)
			draw_rect(r, outline, false, 1.5)
		# Cheek walls flanking the steps
		draw_rect(Rect2(-12.0, -stoop_d - 6.0, 12.0, stoop_d + 6.0), Color(0.70, 0.67, 0.62, 1.0), true)
		draw_rect(Rect2(-12.0, -stoop_d - 6.0, 12.0, stoop_d + 6.0), outline, false, 2.0)
		draw_rect(Rect2(stoop_w, -stoop_d - 6.0, 12.0, stoop_d + 6.0), Color(0.70, 0.67, 0.62, 1.0), true)
		draw_rect(Rect2(stoop_w, -stoop_d - 6.0, 12.0, stoop_d + 6.0), outline, false, 2.0)


class GreyboxNPC extends Node2D:
	## Simple placeholder NPC capsule inside YSortWorld to verify NPC readability behind faded walls.
	var npc_label: String = "NPC"

	func _draw() -> void:
		draw_circle(Vector2(0.0, -6.0), 12.0, Color(0.10, 0.08, 0.14, 0.35))
		draw_rect(Rect2(-12.0, -56.0, 24.0, 48.0), Color(0.32, 0.66, 0.72, 1.0), true)
		draw_circle(Vector2(0.0, -68.0), 13.0, Color(0.92, 0.80, 0.68, 1.0))
		draw_rect(Rect2(-12.0, -56.0, 24.0, 48.0), Color(0.224, 0.180, 0.251, 1.0), false, 2.0)
		var font := ThemeDB.fallback_font
		if font != null:
			draw_string(font, Vector2(-14.0, -86.0), npc_label, HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(1.0, 0.98, 0.90))


class GreyboxPlayer extends CharacterBody2D:
	var tex_atlases: Dictionary = {}
	var atlas: Texture2D
	var shadow: Texture2D
	var facing: int = 0  # 0=DOWN, 1=LEFT, 2=RIGHT, 3=UP
	var column: int = 0
	var walk_dist: float = 0.0
	var test_input_dir: Vector2 = Vector2.ZERO
	var test_running: bool = false

	func _ready() -> void:
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		motion_mode = CharacterBody2D.MOTION_MODE_FLOATING
		var col := CollisionShape2D.new()
		var shape := RectangleShape2D.new()
		shape.size = Vector2(26.0, 14.0)
		col.shape = shape
		col.position = Vector2(0.0, -7.0)
		add_child(col)

		tex_atlases["v1"] = _load_tex("res://assets/slice1_path2/walk_atlas_v1.png")
		tex_atlases["v3"] = _load_tex("res://assets/slice1_path2/walk_atlas.png")
		shadow = _load_tex("res://assets/slice1_path2/shadow.png")
		atlas = tex_atlases.get(GameState.equipped_wardrobe, tex_atlases["v1"])

	func _load_tex(path: String) -> Texture2D:
		var im := Image.new()
		var err := im.load(ProjectSettings.globalize_path(path))
		if err != OK:
			return null
		return ImageTexture.create_from_image(im)

	func toggle_wardrobe() -> void:
		var next_id := GameState.toggle_wardrobe()
		atlas = tex_atlases.get(next_id, atlas)
		queue_redraw()

	func _physics_process(delta: float) -> void:
		var dir := test_input_dir
		var running := test_running
		if dir == Vector2.ZERO:
			dir = Input.get_vector("move_left", "move_right", "move_up", "move_down")
			running = Input.is_action_pressed("dash")

		if dir != Vector2.ZERO:
			if absf(dir.x) >= absf(dir.y):
				facing = 1 if dir.x < 0.0 else 2
			else:
				facing = 3 if dir.y < 0.0 else 0
			var spd := RUN_SPEED if running else WALK_SPEED
			var v := dir.limit_length(1.0) * spd
			v.y *= DEPTH_SCALE
			velocity = v
			var old_pos := global_position
			move_and_slide()
			var moved := global_position.distance_to(old_pos)
			if moved > 0.1:
				walk_dist = fmod(walk_dist + moved, 72.0)
				column = 1 + mini(3, floori(walk_dist * 4.0 / 72.0))
			else:
				column = 0
		else:
			velocity = Vector2.ZERO
			column = 0
			walk_dist = 0.0
		queue_redraw()

	func _draw() -> void:
		if shadow != null:
			draw_texture(shadow, Vector2(-22.0, -8.0))
		if atlas != null:
			var dst := Rect2(Vector2(-float(CELL.x), -float(CELL.y) * 2.0), Vector2(CELL) * SPRITE_SCALE)
			var src := Rect2(Vector2(column, facing) * Vector2(CELL), Vector2(CELL))
			draw_texture_rect_region(atlas, dst, src)
		else:
			draw_rect(Rect2(-14.0, -54.0, 28.0, 54.0), Color(0.86, 0.25, 0.25, 1.0), true)


class GroundGridLayer extends Node2D:
	## Draws the 2.5D oblique street, 4-tile northern sidewalk, 78th St roadway + 2-tile crosswalks,
	## P.S. 69 recessed courtyard, and 10x12 open schoolyard blacktop with subtle 32 px tile grid lines.
	func _draw() -> void:
		# Base backdrop (north lots / sky-slate neutral)
		draw_rect(Rect2(0.0, 0.0, WORLD_W, WORLD_H), Color(0.32, 0.34, 0.38, 1.0), true)

		# Walkable north alley / rear yard ground behind P.S. 69 wings (y=2..16)
		draw_rect(
			Rect2(PS69_WEST_X * TILE, 2.0 * TILE, (PS69_WING_W * 2.0 + PS69_CENTER_W) * TILE, 14.0 * TILE),
			Color(0.54, 0.53, 0.50, 1.0),
			true
		)

		# P.S. 69 10x12 open schoolyard blacktop court (x=20..30, y=4..16)
		var yard_rect := Rect2(YARD_X * TILE, YARD_TOP_Y * TILE, YARD_W * TILE, YARD_H * TILE)
		draw_rect(yard_rect, Color(0.27, 0.29, 0.33, 1.0), true)
		# Painted court markings inside the blacktop so visibility through the fence is unmistakable
		var court_pad := 28.0
		var inner_court := yard_rect.grow(-court_pad)
		draw_rect(inner_court, Color(0.92, 0.88, 0.72, 0.65), false, 3.0)
		var mid_y := inner_court.position.y + inner_court.size.y * 0.5
		draw_line(Vector2(inner_court.position.x, mid_y), Vector2(inner_court.end.x, mid_y), Color(0.92, 0.88, 0.72, 0.65), 2.5)
		draw_arc(Vector2(inner_court.get_center().x, mid_y), 34.0, 0.0, TAU, 24, Color(0.92, 0.88, 0.72, 0.65), 2.5)

		# 78-02 Post Office civic lawn / paved plaza north of sidewalk line
		draw_rect(Rect2((ST78_X + ST78_W) * TILE, 4.0 * TILE, 23.0 * TILE, 12.0 * TILE), Color(0.45, 0.52, 0.42, 1.0), true)

		# 37th Avenue 4-tile-deep northern sidewalk (y=16..20)
		draw_rect(Rect2(0.0, SIDEWALK_TOP_Y * TILE, WORLD_W, (SIDEWALK_BOT_Y - SIDEWALK_TOP_Y) * TILE), Color(0.76, 0.74, 0.70, 1.0), true)

		# P.S. 69 recessed center entrance bay apron (x=9..15, y=13..16)
		draw_rect(
			Rect2(PS69_CENTER_X * TILE, 13.0 * TILE, PS69_CENTER_W * TILE, 3.0 * TILE),
			Color(0.72, 0.70, 0.66, 1.0),
			true
		)

		# 37th Ave granite curb (y=20..20.5)
		draw_rect(Rect2(0.0, SIDEWALK_BOT_Y * TILE, WORLD_W, (CURB_BOT_Y - SIDEWALK_BOT_Y) * TILE), Color(0.58, 0.56, 0.53, 1.0), true)

		# 37th Ave horizontal asphalt roadway (y=20.5..26)
		draw_rect(Rect2(0.0, CURB_BOT_Y * TILE, WORLD_W, (WORLD_TILES_H - CURB_BOT_Y) * TILE), Color(0.22, 0.23, 0.26, 1.0), true)

		# 78th Street vertical asphalt roadway (x=30..35, 5 tiles wide)
		var st78_rect := Rect2(ST78_X * TILE, 0.0, ST78_W * TILE, WORLD_H)
		draw_rect(st78_rect, Color(0.22, 0.23, 0.26, 1.0), true)
		# Dashed yellow center line on 78th St north of intersection
		var cy := 16.0
		while cy < (SIDEWALK_TOP_Y - 0.5) * TILE:
			draw_line(
				Vector2((ST78_X + ST78_W * 0.5) * TILE, cy),
				Vector2((ST78_X + ST78_W * 0.5) * TILE, cy + 20.0),
				Color(0.92, 0.78, 0.30, 0.75),
				3.0
			)
			cy += 38.0

		# Dashed yellow center line on 37th Ave
		var cx := 16.0
		while cx < WORLD_W:
			if cx < ST78_X * TILE - 12.0 or cx > (ST78_X + ST78_W) * TILE + 12.0:
				draw_line(Vector2(cx, 23.2 * TILE), Vector2(cx + 28.0, 23.2 * TILE), Color(0.92, 0.78, 0.30, 0.8), 3.0)
			cx += 52.0

		# 2-tile-deep crosswalk markings across 78th St aligned with 37th Ave northern sidewalk (y=17..19)
		var cw_y := 17.0 * TILE
		var cw_h := 2.0 * TILE
		var sx := ST78_X * TILE + 10.0
		while sx < (ST78_X + ST78_W) * TILE - 12.0:
			draw_rect(Rect2(sx, cw_y + 4.0, 14.0, cw_h - 8.0), Color(0.94, 0.94, 0.92, 0.92), true)
			sx += 24.0

		# 2-tile-wide crosswalk markings across 37th Ave on the west & east sides of 78th St
		for x_tile in [ST78_X - 2.0, ST78_X + ST78_W]:
			var sy := CURB_BOT_Y * TILE + 10.0
			while sy < (WORLD_TILES_H - 0.6) * TILE:
				draw_rect(Rect2(x_tile * TILE + 4.0, sy, 2.0 * TILE - 8.0, 12.0), Color(0.94, 0.94, 0.92, 0.85), true)
				sy += 22.0

		# Subtle 32x32 tile grid overlay for greybox proportion checks
		var grid_col := Color(1.0, 1.0, 1.0, 0.08)
		for gx in range(WORLD_TILES_W + 1):
			var px := float(gx) * TILE
			draw_line(Vector2(px, 0.0), Vector2(px, WORLD_H), grid_col, 1.0)
		for gy in range(WORLD_TILES_H + 1):
			var py := float(gy) * TILE
			draw_line(Vector2(0.0, py), Vector2(WORLD_W, py), grid_col, 1.0)

		# Street & landmark floor callouts
		var font := ThemeDB.fallback_font
		if font != null:
			draw_string(font, Vector2(16.0, 19.6 * TILE), "77th St", HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color(0.18, 0.16, 0.22))
			draw_string(font, Vector2((YARD_X + 1.0) * TILE, 5.2 * TILE), "P.S. 69Q SCHOOLYARD (10x12 TILES)", HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color(0.92, 0.90, 0.84, 0.9))
			draw_string(font, Vector2((ST78_X + 1.1) * TILE, 15.2 * TILE), "78th St (5T)", HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color(0.95, 0.95, 0.90))
			draw_string(font, Vector2((ST78_X + 0.5) * TILE, 18.2 * TILE), "2T CROSSWALK", HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(0.16, 0.16, 0.20))
			draw_string(font, Vector2(18.0 * TILE, 22.4 * TILE), "37th AVENUE (HORIZONTAL CORRIDOR)", HORIZONTAL_ALIGNMENT_LEFT, -1, 15, Color(0.94, 0.92, 0.86, 0.85))


func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_build_ground()
	_build_world_colliders()
	_build_ysort_architecture()
	_build_player_and_camera()
	_build_hud()


func _build_ground() -> void:
	var ground := GroundGridLayer.new()
	ground.name = "GroundGrid"
	ground.z_index = 0
	add_child(ground)


func _add_static_box(parent: Node, box_name: String, rect_tiles: Rect2) -> StaticBody2D:
	var body := StaticBody2D.new()
	body.name = box_name
	var col := CollisionShape2D.new()
	var shape := RectangleShape2D.new()
	shape.size = rect_tiles.size * TILE
	col.shape = shape
	col.position = (rect_tiles.position + rect_tiles.size * 0.5) * TILE
	body.add_child(col)
	parent.add_child(body)
	return body


func _build_world_colliders() -> void:
	var bounds := Node2D.new()
	bounds.name = "CollisionBounds"
	add_child(bounds)

	# Outer corridor perimeter
	_add_static_box(bounds, "WestBoundary", Rect2(-1.0, 0.0, 1.0, float(WORLD_TILES_H)))
	_add_static_box(bounds, "EastBoundary", Rect2(float(WORLD_TILES_W), 0.0, 1.0, float(WORLD_TILES_H)))
	_add_static_box(bounds, "NorthBoundary", Rect2(0.0, 1.5, float(WORLD_TILES_W), 1.0))
	_add_static_box(bounds, "SouthCurbBoundary", Rect2(0.0, CURB_BOT_Y, float(WORLD_TILES_W), 1.0))

	# P.S. 69Q H-shaped building footprint colliders
	# West protruding wing footprint (x=4..9, y=11..16)
	_add_static_box(bounds, "PS69_WestWingCol", Rect2(PS69_WEST_X, 11.0, PS69_WING_W, 5.0))
	# West stepped rear wing footprint (x=4..8, y=5..11) — leaves walkable passage around north/inner side
	_add_static_box(bounds, "PS69_WestRearWingCol", Rect2(PS69_WEST_X, 5.5, 4.0, 5.5))
	# Recessed center entrance bay wall (x=9..15, y=10..13) — leaves y=13..16 walkable entrance court!
	_add_static_box(bounds, "PS69_CenterBayCol", Rect2(PS69_CENTER_X, 10.0, PS69_CENTER_W, 3.0))
	# East protruding wing footprint (x=15..20, y=11..16)
	_add_static_box(bounds, "PS69_EastWingCol", Rect2(PS69_EAST_X, 11.0, PS69_WING_W, 5.0))
	# East stepped rear wing footprint (x=16..20, y=5.5..11)
	_add_static_box(bounds, "PS69_EastRearWingCol", Rect2(16.0, 5.5, 4.0, 5.5))

	# P.S. 69Q Schoolyard perimeter fence colliders (along 37th Ave & 78th St)
	_add_static_box(bounds, "SchoolyardSouthFenceCol", Rect2(YARD_X, SIDEWALK_TOP_Y - 0.45, YARD_W, 0.45))
	_add_static_box(bounds, "SchoolyardEastFenceCol", Rect2(YARD_X + YARD_W - 0.35, YARD_TOP_Y, 0.35, YARD_H))
	_add_static_box(bounds, "SchoolyardNorthFenceCol", Rect2(YARD_X, YARD_TOP_Y, YARD_W, 0.35))

	# 78-02 US Post Office block colliders (front wall aligned with y=16 sidewalk line)
	_add_static_box(bounds, "PostOfficeMainCol", Rect2(PO_X, 10.5, PO_W, 5.5))
	# Stoop cheek walls (left & right of entry steps at x=44..48, leaving steps walkable)
	_add_static_box(bounds, "PostOfficeStoopLeftCol", Rect2(43.6, 15.8, 0.4, 1.3))
	_add_static_box(bounds, "PostOfficeStoopRightCol", Rect2(48.0, 15.8, 0.4, 1.3))
	# Flagpole stone plinth collider
	_add_static_box(bounds, "PostOfficeFlagpoleCol", Rect2(40.1, 16.0, 0.8, 0.7))


func _register_fade_zone(zone_name: String, rect_tiles: Rect2, target_node: CanvasItem) -> Area2D:
	var area := Area2D.new()
	area.name = zone_name
	area.monitoring = true
	area.monitorable = false
	var col := CollisionShape2D.new()
	var shape := RectangleShape2D.new()
	shape.size = rect_tiles.size * TILE
	col.shape = shape
	col.position = (rect_tiles.position + rect_tiles.size * 0.5) * TILE
	area.add_child(col)
	add_child(area)

	var entry := {
		"area": area,
		"target": target_node,
		"rect": Rect2(rect_tiles.position * TILE, rect_tiles.size * TILE),
		"faded": false,
	}
	fade_targets.append(entry)
	return area


func _build_ysort_architecture() -> void:
	ysort_world = Node2D.new()
	ysort_world.name = "YSortWorld"
	ysort_world.z_index = 2
	ysort_world.y_sort_enabled = true
	add_child(ysort_world)

	# --- P.S. 69Q H-Shaped Massing ---
	# Stepped 3-tile-tall rear wings extending north (drawn behind main wings in Y-sort)
	var ps_rear_west := ObliqueBlockNode.new()
	ps_rear_west.name = "PS69_RearWingWest"
	ps_rear_west.position = Vector2(PS69_WEST_X * TILE, 11.0 * TILE)
	ps_rear_west.block_w = 4.0 * TILE
	ps_rear_west.wall_h = 3.0 * TILE
	ps_rear_west.roof_d = 3.5 * TILE
	ps_rear_west.front_color = Color(0.60, 0.34, 0.29, 1.0)
	ps_rear_west.side_color = Color(0.44, 0.25, 0.22, 1.0)
	ps_rear_west.window_rows = 2
	ps_rear_west.window_cols = 2
	ps_rear_west.label_text = "P.S. 69 Rear Wing (3T)"
	ysort_world.add_child(ps_rear_west)

	var ps_rear_east := ObliqueBlockNode.new()
	ps_rear_east.name = "PS69_RearWingEast"
	ps_rear_east.position = Vector2(16.0 * TILE, 11.0 * TILE)
	ps_rear_east.block_w = 4.0 * TILE
	ps_rear_east.wall_h = 3.0 * TILE
	ps_rear_east.roof_d = 3.5 * TILE
	ps_rear_east.front_color = Color(0.60, 0.34, 0.29, 1.0)
	ps_rear_east.side_color = Color(0.44, 0.25, 0.22, 1.0)
	ps_rear_east.window_rows = 2
	ps_rear_east.window_cols = 2
	ps_rear_east.label_text = "Rear Wing (3T)"
	ysort_world.add_child(ps_rear_east)

	# Recessed center entrance bay (recessed 3 tiles north at y=13, 5 tiles tall)
	var ps_center := ObliqueBlockNode.new()
	ps_center.name = "PS69_CenterBay"
	ps_center.position = Vector2(PS69_CENTER_X * TILE, 13.0 * TILE)
	ps_center.block_w = PS69_CENTER_W * TILE
	ps_center.wall_h = 5.0 * TILE
	ps_center.roof_d = 2.0 * TILE
	ps_center.front_color = Color(0.63, 0.35, 0.30, 1.0)
	ps_center.window_rows = 2
	ps_center.window_cols = 3
	ps_center.recessed_door = true
	ps_center.cornice_band = true
	ps_center.label_text = "P.S. 69Q Portal (Recessed 3T)"
	ysort_world.add_child(ps_center)

	# Protruding West & East 5-tile-tall south-facing brick wings (baseline y=16)
	var ps_west := ObliqueBlockNode.new()
	ps_west.name = "PS69_WestWing"
	ps_west.position = Vector2(PS69_WEST_X * TILE, SIDEWALK_TOP_Y * TILE)
	ps_west.block_w = PS69_WING_W * TILE
	ps_west.wall_h = 5.0 * TILE
	ps_west.roof_d = 2.5 * TILE
	ps_west.window_rows = 3
	ps_west.window_cols = 3
	ps_west.cornice_band = true
	ps_west.label_text = "P.S. 69 West Wing (5T)"
	ysort_world.add_child(ps_west)

	var ps_east := ObliqueBlockNode.new()
	ps_east.name = "PS69_EastWing"
	ps_east.position = Vector2(PS69_EAST_X * TILE, SIDEWALK_TOP_Y * TILE)
	ps_east.block_w = PS69_WING_W * TILE
	ps_east.wall_h = 5.0 * TILE
	ps_east.roof_d = 2.5 * TILE
	ps_east.window_rows = 3
	ps_east.window_cols = 3
	ps_east.cornice_band = true
	ps_east.label_text = "P.S. 69 East Wing (5T)"
	ysort_world.add_child(ps_east)

	# Automatic roof/wall transparency fade areas behind P.S. 69's protruding & rear wings
	_register_fade_zone("FadeBehindPS69WestWing", Rect2(PS69_WEST_X - 0.5, 9.0, PS69_WING_W + 1.5, 6.6), ps_west)
	_register_fade_zone("FadeBehindPS69EastWing", Rect2(PS69_EAST_X - 1.0, 9.0, PS69_WING_W + 1.5, 6.6), ps_east)
	_register_fade_zone("FadeBehindPS69RearWest", Rect2(PS69_WEST_X - 0.5, 2.5, 5.0, 4.0), ps_rear_west)
	_register_fade_zone("FadeBehindPS69RearEast", Rect2(15.5, 2.5, 5.0, 4.0), ps_rear_east)

	# Sample NPC in the recessed courtyard / behind wing to visually confirm readability
	var courtyard_npc := GreyboxNPC.new()
	courtyard_npc.name = "PS69_CourtyardNPC"
	courtyard_npc.npc_label = "Student"
	courtyard_npc.position = Vector2(14.5 * TILE, 14.5 * TILE)
	ysort_world.add_child(courtyard_npc)

	# --- P.S. 69Q Open Schoolyard Semi-Transparent Perimeter Fence (2 tiles tall) ---
	var fence_south := FenceSegmentNode.new()
	fence_south.name = "SchoolyardFenceSouth"
	fence_south.horizontal = true
	fence_south.length_px = YARD_W * TILE
	fence_south.position = Vector2(YARD_X * TILE, SIDEWALK_TOP_Y * TILE)
	ysort_world.add_child(fence_south)

	var fence_east := FenceSegmentNode.new()
	fence_east.name = "SchoolyardFenceEast"
	fence_east.horizontal = false
	fence_east.length_px = YARD_H * TILE
	fence_east.position = Vector2((YARD_X + YARD_W) * TILE, SIDEWALK_TOP_Y * TILE)
	ysort_world.add_child(fence_east)

	# --- 78-02 US Post Office Monumental Single-Story Civic Facade (3.5 tiles tall) ---
	var po_main := ObliqueBlockNode.new()
	po_main.name = "PostOffice_78_02"
	po_main.position = Vector2(PO_X * TILE, SIDEWALK_TOP_Y * TILE)
	po_main.block_w = PO_W * TILE
	po_main.wall_h = 3.5 * TILE  # 112 px monumental single-story civic facade
	po_main.roof_d = 3.0 * TILE
	po_main.front_color = Color(0.80, 0.75, 0.67, 1.0)
	po_main.side_color = Color(0.64, 0.59, 0.53, 1.0)
	po_main.roof_color = Color(0.55, 0.52, 0.50, 1.0)
	po_main.window_rows = 1
	po_main.window_cols = 6
	po_main.recessed_door = true
	po_main.cornice_band = true
	po_main.label_text = "78-02 US POST OFFICE (3.5T CIVIC FACADE)"
	ysort_world.add_child(po_main)

	# Raised front entry stoop/steps
	var stoop := StoopNode.new()
	stoop.name = "PostOfficeStoop"
	stoop.stoop_w = 4.0 * TILE
	stoop.stoop_d = 1.25 * TILE
	stoop.position = Vector2(44.0 * TILE, (SIDEWALK_TOP_Y + 1.25) * TILE)
	ysort_world.add_child(stoop)

	# Flagpole placeholder on plaza
	var flagpole := FlagpoleNode.new()
	flagpole.name = "PostOfficeFlagpole"
	flagpole.position = Vector2(40.5 * TILE, (SIDEWALK_TOP_Y + 0.6) * TILE)
	ysort_world.add_child(flagpole)


func _build_player_and_camera() -> void:
	player = GreyboxPlayer.new()
	player.name = "JusseliaGreyboxPlayer"
	player.position = Vector2(6.5 * TILE, 18.0 * TILE)  # Start at 77th St / P.S. 69Q sidewalk
	ysort_world.add_child(player)

	camera = Camera2D.new()
	camera.name = "ObliqueCamera"
	camera.enabled = true
	camera.limit_left = 0
	camera.limit_top = 0
	camera.limit_right = int(WORLD_W)
	camera.limit_bottom = int(WORLD_H)
	camera.position_smoothing_enabled = true
	camera.position_smoothing_speed = 7.0
	player.add_child(camera)


func _build_hud() -> void:
	var layer := CanvasLayer.new()
	layer.name = "GreyboxHUD"
	add_child(layer)

	var panel := PanelContainer.new()
	panel.position = Vector2(16.0, 14.0)
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.118, 0.094, 0.133, 0.88)
	style.border_color = Color(0.910, 0.741, 0.565, 1.0)
	style.set_border_width_all(2)
	style.content_margin_left = 12
	style.content_margin_right = 12
	style.content_margin_top = 6
	style.content_margin_bottom = 6
	panel.add_theme_stylebox_override("panel", style)
	layer.add_child(panel)

	var vbox := VBoxContainer.new()
	panel.add_child(vbox)

	hud_zone_label = Label.new()
	hud_zone_label.add_theme_font_size_override("font_size", 16)
	hud_zone_label.add_theme_color_override("font_color", Color(0.973, 0.925, 0.863))
	vbox.add_child(hud_zone_label)

	hud_info_label = Label.new()
	hud_info_label.add_theme_font_size_override("font_size", 13)
	hud_info_label.add_theme_color_override("font_color", Color(0.86, 0.80, 0.72))
	vbox.add_child(hud_info_label)


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("wardrobe_swap") and not event.is_echo():
		player.toggle_wardrobe()
		get_viewport().set_input_as_handled()


func _process(delta: float) -> void:
	if player == null:
		return
	var px := player.global_position
	active_fade_count = 0
	for entry in fade_targets:
		var rect: Rect2 = entry["rect"]
		var target: CanvasItem = entry["target"]
		var inside := rect.has_point(px)
		entry["faded"] = inside
		if inside:
			active_fade_count += 1
		var goal_a := 0.35 if inside else 1.0
		if DisplayServer.get_name() == "headless":
			target.modulate.a = goal_a
		else:
			target.modulate.a = lerpf(target.modulate.a, goal_a, minf(1.0, delta * 10.0))

	var tx := px.x / TILE
	var ty := px.y / TILE
	var zone := "37th Ave · 77th St / P.S. 69Q"
	if tx >= PO_X - 2.0:
		zone = "37th Ave · 78-02 US Post Office"
	elif tx >= ST78_X:
		zone = "37th Ave & 78th St Crosswalk"
	elif tx >= YARD_X:
		zone = "37th Ave · P.S. 69Q Schoolyard (10x12)"
	hud_zone_label.text = "[GREYBOX] %s" % zone
	hud_info_label.text = "Tile (%.1f, %.1f) · 32px Grid · Y-Sort ON · Fade Zones: %d · [WASD/Shift · Tab: V1/V3]" % [tx, ty, active_fade_count]
