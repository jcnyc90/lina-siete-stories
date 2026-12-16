extends Node2D

const STREET_SCENE_PATH := "res://scenes/slice1_37th_ave.tscn"

@onready var player: CharacterBody2D = $YSortWorld/JusseliaPlayer
@onready var exit_prompt: Label = $DevHUD/ExitPrompt
@onready var outfit_badge: Label = $DevHUD/OutfitBadge

var player_in_exit_zone: bool = false


func _ready() -> void:
	player.global_position = Vector2(192, 160)
	player.set_facing(1)
	player.outfit_changed.connect(_on_outfit_changed)
	_on_outfit_changed(Slice1Session.current_outfit)
	exit_prompt.visible = false


func _unhandled_input(event: InputEvent) -> void:
	if not player_in_exit_zone:
		return
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode in [KEY_E, KEY_ENTER, KEY_KP_ENTER, KEY_SPACE]:
			exit_to_street()
			get_viewport().set_input_as_handled()


func exit_to_street() -> void:
	get_tree().change_scene_to_file(STREET_SCENE_PATH)


func _on_exit_trigger_body_entered(body: Node2D) -> void:
	if body == player:
		player_in_exit_zone = true
		exit_prompt.visible = true


func _on_exit_trigger_body_exited(body: Node2D) -> void:
	if body == player:
		player_in_exit_zone = false
		exit_prompt.visible = false


func _on_outfit_changed(outfit_id: String) -> void:
	if outfit_id == "V1":
		outfit_badge.text = "[DEV] V1: Crewneck+Osprey (Tab)"
	else:
		outfit_badge.text = "[DEV] V3: Sunflower Dress (Tab)"
