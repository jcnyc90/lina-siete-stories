extends Node2D

const LOBBY_SCENE_PATH := "res://scenes/interiors/post_office_lobby.tscn"

@onready var player: CharacterBody2D = $YSortWorld/JusseliaPlayer
@onready var door_prompt: Label = $DevHUD/DoorPrompt
@onready var outfit_badge: Label = $DevHUD/OutfitBadge

var player_in_door_zone: bool = false


func _ready() -> void:
	if Slice1Session.has_saved_return_pos:
		player.global_position = Slice1Session.return_street_pos
		player.set_facing(0)
	else:
		player.global_position = Vector2(176, 144)
		player.set_facing(3)

	player.outfit_changed.connect(_on_outfit_changed)
	_on_outfit_changed(Slice1Session.current_outfit)
	door_prompt.visible = false


func _unhandled_input(event: InputEvent) -> void:
	if not player_in_door_zone:
		return
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode in [KEY_E, KEY_ENTER, KEY_KP_ENTER, KEY_SPACE]:
			enter_post_office()
			get_viewport().set_input_as_handled()


func enter_post_office() -> void:
	Slice1Session.save_street_return(player.global_position, player.facing_dir)
	get_tree().change_scene_to_file(LOBBY_SCENE_PATH)


func _on_door_trigger_body_entered(body: Node2D) -> void:
	if body == player:
		player_in_door_zone = true
		door_prompt.visible = true


func _on_door_trigger_body_exited(body: Node2D) -> void:
	if body == player:
		player_in_door_zone = false
		door_prompt.visible = false


func _on_outfit_changed(outfit_id: String) -> void:
	if outfit_id == "V1":
		outfit_badge.text = "[DEV] V1: Crewneck+Osprey (Tab)"
	else:
		outfit_badge.text = "[DEV] V3: Sunflower Dress (Tab)"
