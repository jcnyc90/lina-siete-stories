extends Node
## Centralized AudioManager autoload stub for Paseo Park Chronicles.
## Provides named SFX/BGM hooks (`play_step`, `play_blip`, `play_door`, `play_bgm`)
## and volume state ready for Slice 2–8 sound drops without rewriting scene scripts.

var master_volume: float = 1.0
var sfx_volume: float = 1.0
var bgm_volume: float = 0.8
var current_bgm: String = ""
var last_event: String = ""


func play_step(running: bool = false) -> void:
    last_event = "step_run" if running else "step_walk"


func play_blip() -> void:
    last_event = "dialogue_blip"


func play_door(entering: bool = true) -> void:
    last_event = "door_enter" if entering else "door_exit"


func play_bgm(track_id: String) -> void:
    if current_bgm == track_id:
        return
    current_bgm = track_id
    last_event = "bgm:" + track_id


func play_wardrobe_swap() -> void:
    last_event = "wardrobe_swap"
