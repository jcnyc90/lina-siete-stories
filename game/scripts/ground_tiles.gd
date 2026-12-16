extends Node2D

const TILESET_TEX := preload("res://assets/tilesets/street_37th_ave.png")
const WORLD_WIDTH := 1152
const TILE_SIZE := 16


func _draw() -> void:
	# Soft warm Stardew morning sky backdrop above building rooflines
	draw_rect(Rect2(0, 0, WORLD_WIDTH, 112), Color(0.75, 0.84, 0.92, 1.0))

	for x in range(0, WORLD_WIDTH, TILE_SIZE):
		var is_79th_st := x >= 832 and x < 880
		# Sidewalk band (y = 112..160)
		for y in range(112, 160, TILE_SIZE):
			var tile_x := 32 if is_79th_st else 0
			if is_79th_st and (y == 128 or y == 144):
				tile_x = 48  # Crosswalk stripe on 79th St
			elif x >= 280 and x < 440 and y < 144:
				tile_x = 64  # Loading apron concrete
			draw_texture_rect_region(
				TILESET_TEX,
				Rect2(x, y, TILE_SIZE, TILE_SIZE),
				Rect2(tile_x, 0, TILE_SIZE, TILE_SIZE)
			)

		# Curb (y = 160..176)
		var curb_tile := 32 if is_79th_st else 16
		draw_texture_rect_region(
			TILESET_TEX,
			Rect2(x, 160, TILE_SIZE, TILE_SIZE),
			Rect2(curb_tile, 0, TILE_SIZE, TILE_SIZE)
		)

		# 37th Ave Asphalt roadway (y = 176..224)
		for y in range(176, 224, TILE_SIZE):
			var road_tile := 32
			if x >= 216 and x < 264 and (y == 192):
				road_tile = 48  # 78th St crosswalk hint
			elif x >= 832 and x < 880 and (y == 192):
				road_tile = 48  # 79th St crosswalk
			draw_texture_rect_region(
				TILESET_TEX,
				Rect2(x, y, TILE_SIZE, TILE_SIZE),
				Rect2(road_tile, 0, TILE_SIZE, TILE_SIZE)
			)
