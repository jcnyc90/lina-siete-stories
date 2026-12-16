extends Node

## Lightweight Slice 1 session state (outfit dev preview + exact 78-02 doorway return coords).
## Full closet UI, banter, and save persistence remain deferred to Slices 4 and 5.

var current_outfit: String = "V3"
var return_street_pos: Vector2 = Vector2(632.0, 124.0)
var return_facing_dir: int = 0
var has_saved_return_pos: bool = false


func save_street_return(pos: Vector2, facing_dir: int = 0) -> void:
	return_street_pos = pos.round()
	return_facing_dir = facing_dir
	has_saved_return_pos = true
