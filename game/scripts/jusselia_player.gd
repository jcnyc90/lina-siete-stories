extends CharacterBody2D

signal outfit_changed(outfit_id: String)

const MOVE_SPEED := 64.0
const RIG_BASE_SCALE := 0.078
const WALK_RATE := 10.8
const WALK_BLEND_RATE := 8.0

# V1 cutout textures
const V1_HEAD := preload("res://assets/sprites/cozy_grove/jusselia_v1/head.png")
const V1_CURLS_BACK := preload("res://assets/sprites/cozy_grove/jusselia_v1/curls_back.png")
const V1_TORSO := preload("res://assets/sprites/cozy_grove/jusselia_v1/torso.png")
const V1_HIPS := preload("res://assets/sprites/cozy_grove/jusselia_v1/joggers_hips.png")
const V1_ARM_L := preload("res://assets/sprites/cozy_grove/jusselia_v1/arm_left.png")
const V1_ARM_R := preload("res://assets/sprites/cozy_grove/jusselia_v1/arm_right.png")
const V1_LEG_L := preload("res://assets/sprites/cozy_grove/jusselia_v1/leg_left.png")
const V1_LEG_R := preload("res://assets/sprites/cozy_grove/jusselia_v1/leg_right.png")
const V1_PACK := preload("res://assets/sprites/cozy_grove/jusselia_v1/backpack.png")

# V3 cutout textures
const V3_HEAD := preload("res://assets/sprites/cozy_grove/jusselia_v3/head.png")
const V3_TORSO := preload("res://assets/sprites/cozy_grove/jusselia_v3/dress_bodice.png")
const V3_SKIRT := preload("res://assets/sprites/cozy_grove/jusselia_v3/dress_skirt.png")
const V3_ARM_L := preload("res://assets/sprites/cozy_grove/jusselia_v3/arm_left.png")
const V3_ARM_R := preload("res://assets/sprites/cozy_grove/jusselia_v3/arm_right.png")
const V3_LEG_L := preload("res://assets/sprites/cozy_grove/jusselia_v3/leg_left.png")
const V3_LEG_R := preload("res://assets/sprites/cozy_grove/jusselia_v3/leg_right.png")

@export var use_camera: bool = true
@export var camera_limit_left: int = 0
@export var camera_limit_top: int = 0
@export var camera_limit_right: int = 1152
@export var camera_limit_bottom: int = 216

@onready var rig_root: Node2D = $Visuals/RigRoot
@onready var parts_root: Node2D = $Visuals/RigRoot/Parts
@onready var shadow: Sprite2D = $Visuals/Shadow
@onready var _shadow_rest_scale: Vector2 = shadow.scale
@onready var curls_back_sprite: Sprite2D = $Visuals/RigRoot/Parts/CurlsBack
@onready var backpack_sprite: Sprite2D = $Visuals/RigRoot/Parts/Backpack
@onready var arm_right_sprite: Sprite2D = $Visuals/RigRoot/Parts/ArmRight
@onready var leg_right_sprite: Sprite2D = $Visuals/RigRoot/Parts/LegRight
@onready var leg_left_sprite: Sprite2D = $Visuals/RigRoot/Parts/LegLeft
@onready var hips_sprite: Sprite2D = $Visuals/RigRoot/Parts/HipsOrSkirt
@onready var head_sprite: Sprite2D = $Visuals/RigRoot/Parts/Head
@onready var torso_sprite: Sprite2D = $Visuals/RigRoot/Parts/Torso
@onready var arm_left_sprite: Sprite2D = $Visuals/RigRoot/Parts/ArmLeft

@onready var skeleton: Skeleton2D = $Visuals/RigRoot/Skeleton2D
@onready var hip_bone: Bone2D = $Visuals/RigRoot/Skeleton2D/HipBone
@onready var torso_bone: Bone2D = $Visuals/RigRoot/Skeleton2D/HipBone/TorsoBone
@onready var head_bone: Bone2D = $Visuals/RigRoot/Skeleton2D/HipBone/TorsoBone/HeadBone
@onready var arm_left_bone: Bone2D = $Visuals/RigRoot/Skeleton2D/HipBone/TorsoBone/ArmLeftBone
@onready var arm_right_bone: Bone2D = $Visuals/RigRoot/Skeleton2D/HipBone/TorsoBone/ArmRightBone
@onready var leg_left_bone: Bone2D = $Visuals/RigRoot/Skeleton2D/HipBone/LegLeftBone
@onready var leg_right_bone: Bone2D = $Visuals/RigRoot/Skeleton2D/HipBone/LegRightBone
@onready var camera: Camera2D = $Camera2D
@onready var _cutout_anchors: Dictionary[Sprite2D, Node2D] = {
	head_sprite: head_bone,
	curls_back_sprite: head_bone.get_node("BackCurlsAnchor"),
	backpack_sprite: torso_bone.get_node("BackpackAnchor"),
	torso_sprite: torso_bone,
	hips_sprite: hip_bone,
	arm_left_sprite: arm_left_bone,
	arm_right_sprite: arm_right_bone,
	leg_left_sprite: leg_left_bone,
	leg_right_sprite: leg_right_bone,
}

var facing_dir: int = 0  # 0=down, 1=up, 2=left, 3=right
var anim_time: float = 0.0
var is_moving: bool = false
var test_input_dir: Vector2 = Vector2.ZERO
var current_outfit_id: String = "V1"
var _walk_phase: float = 0.0
var _walk_weight: float = 0.0
# Ball of each shoe in the fitted leg sprite's local rig units.
var _left_sole: Vector2
var _right_sole: Vector2


func _ready() -> void:
	if camera != null:
		camera.enabled = use_camera
		camera.limit_left = camera_limit_left
		camera.limit_top = camera_limit_top
		camera.limit_right = camera_limit_right
		camera.limit_bottom = camera_limit_bottom

	apply_outfit(Slice1Session.current_outfit)


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_TAB or event.keycode == KEY_F2:
			toggle_outfit()
			get_viewport().set_input_as_handled()


func _physics_process(delta: float) -> void:
	var dir := test_input_dir
	if dir == Vector2.ZERO:
		if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT):
			dir.x -= 1.0
		if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT):
			dir.x += 1.0
		if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP):
			dir.y -= 1.0
		if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN):
			dir.y += 1.0
	step_movement(dir, delta)


func step_movement(dir: Vector2, delta: float) -> void:
	if dir.length_squared() > 0.0:
		dir = dir.normalized()
		velocity = dir * MOVE_SPEED
		is_moving = true
		var next_facing := 1 if dir.y < 0.0 else 0
		if absf(dir.x) > absf(dir.y):
			next_facing = 2 if dir.x < 0.0 else 3
		if next_facing != facing_dir:
			set_facing(next_facing)
	else:
		velocity = Vector2.ZERO
		is_moving = false

	move_and_slide()
	anim_time += delta
	_walk_weight = move_toward(_walk_weight, 1.0 if is_moving else 0.0, delta * WALK_BLEND_RATE)
	if _walk_weight > 0.0:
		_walk_phase = fposmod(_walk_phase + delta * WALK_RATE, TAU)
	else:
		_walk_phase = 0.0
	_update_rig_pose()


func set_facing(dir_idx: int) -> void:
	facing_dir = clampi(dir_idx, 0, 3)
	_update_facing_layering()
	_update_rig_pose()


func toggle_outfit() -> void:
	var next_id := "V3" if Slice1Session.current_outfit == "V1" else "V1"
	apply_outfit(next_id)


func apply_outfit(outfit_id: String) -> void:
	var clean_id := "V3" if outfit_id == "V3" else "V1"
	current_outfit_id = clean_id
	Slice1Session.current_outfit = clean_id

	curls_back_sprite.visible = clean_id == "V1"
	backpack_sprite.visible = clean_id == "V1"
	if clean_id == "V1":
		curls_back_sprite.texture = V1_CURLS_BACK
		backpack_sprite.texture = V1_PACK
		_fit_part(head_sprite, V1_HEAD, Vector2(1.08, 1.08), Vector2(0, -107))
		_fit_part(torso_sprite, V1_TORSO, Vector2(0.82, 0.61), Vector2(0, 78))
		_fit_part(hips_sprite, V1_HIPS, Vector2(0.78, 0.51), Vector2(0, 54))
		_fit_part(arm_left_sprite, V1_ARM_L, Vector2(0.72, 0.55), Vector2(-11, 138))
		_fit_part(arm_right_sprite, V1_ARM_R, Vector2(0.72, 0.55), Vector2(15, 132))
		_fit_part(leg_left_sprite, V1_LEG_L, Vector2(0.76, 0.68), Vector2(0, 108))
		_fit_part(leg_right_sprite, V1_LEG_R, Vector2(0.76, 0.69), Vector2(0, 109))
		_left_sole = Vector2(20, 181)
		_right_sole = Vector2(22, 181)
		parts_root.move_child(arm_left_sprite, parts_root.get_child_count() - 1)
	else:
		_fit_part(head_sprite, V3_HEAD, Vector2(1.04, 1.04), Vector2(0, -89))
		_fit_part(torso_sprite, V3_TORSO, Vector2(0.64, 0.58), Vector2(0, 97))
		_fit_part(hips_sprite, V3_SKIRT, Vector2(0.73, 0.50), Vector2(0, 128))
		_fit_part(arm_left_sprite, V3_ARM_L, Vector2(0.64, 0.46), Vector2(-15, 197))
		_fit_part(arm_right_sprite, V3_ARM_R, Vector2(0.64, 0.46), Vector2(16, 197))
		_fit_part(leg_left_sprite, V3_LEG_L, Vector2(0.78, 0.66), Vector2(0, 95))
		_fit_part(leg_right_sprite, V3_LEG_R, Vector2(0.73, 0.69), Vector2(0, 99))
		_left_sole = Vector2(22, 181)
		_right_sole = Vector2(28, 182)
		# Both bare arms sit beneath the short sleeve cutouts.
		parts_root.move_child(arm_left_sprite, leg_left_sprite.get_index() + 1)

	_update_facing_layering()
	_update_rig_pose()
	emit_signal("outfit_changed", clean_id)


func _fit_part(sprite: Sprite2D, texture: Texture2D, part_scale: Vector2, offset: Vector2) -> void:
	sprite.texture = texture
	sprite.scale = part_scale
	sprite.offset = offset


func _update_facing_layering() -> void:
	var show_back := current_outfit_id == "V1" and facing_dir == 1
	head_sprite.visible = not show_back
	if current_outfit_id == "V1":
		if show_back:
			curls_back_sprite.scale = Vector2(1.11, 1.19)
			curls_back_sprite.offset = Vector2(4, -51)
			parts_root.move_child(backpack_sprite, parts_root.get_child_count() - 1)
			parts_root.move_child(curls_back_sprite, parts_root.get_child_count() - 1)
		else:
			curls_back_sprite.scale = Vector2(0.98, 0.98)
			curls_back_sprite.offset = Vector2.ZERO
			parts_root.move_child(curls_back_sprite, 0)
			parts_root.move_child(backpack_sprite, 1)


func _update_rig_pose() -> void:
	var breath := sin(anim_time * 2.7)
	var stride := cos(_walk_phase)
	var swing := sin(_walk_phase)
	# Squash on the footfalls and stretch as the feet pass each other.
	var rebound := -cos(_walk_phase * 2.0)
	var stretch := lerpf(breath * 0.019, rebound * 0.043, _walk_weight)
	var flip_x := -1.0 if facing_dir == 2 else 1.0
	rig_root.scale = RIG_BASE_SCALE * Vector2(flip_x * (1.0 - stretch * 0.8), 1.0 + stretch)

	var lift := lerpf(2.0 + breath * 2.0, 10.0 + rebound * 8.0, _walk_weight)
	hip_bone.position = hip_bone.rest.origin + Vector2(stride * 6.0 * _walk_weight, -lift)
	hip_bone.rotation = stride * 0.035 * _walk_weight
	torso_bone.rotation = lerpf(breath * 0.016, -stride * 0.060, _walk_weight)
	# Let the head lag the body while the glasses and expression stay readable.
	head_bone.position = head_bone.rest.origin + Vector2(
		0.0, lerpf(-breath * 2.0, cos(_walk_phase * 2.0 - 0.6) * -4.0, _walk_weight)
	)
	head_bone.rotation = lerpf(sin(anim_time * 1.65) * 0.038, cos(_walk_phase - 0.45) * 0.080, _walk_weight)

	var step_arc := 0.25 if facing_dir >= 2 else 0.20
	var step_angle := stride * step_arc * _walk_weight
	var left_swing := maxf(swing, 0.0)
	var right_swing := maxf(-swing, 0.0)
	_pose_leg(leg_left_bone, _left_sole, step_angle, left_swing * left_swing * 32.0 * _walk_weight)
	_pose_leg(leg_right_bone, _right_sole, -step_angle, right_swing * right_swing * 32.0 * _walk_weight)
	var arm_swing := lerpf(breath * 0.037, -cos(_walk_phase - 0.22) * 0.22, _walk_weight)
	arm_left_bone.rotation = arm_swing
	arm_right_bone.rotation = -arm_swing

	var rise := (rebound + 1.0) * 0.5 * _walk_weight
	shadow.scale = _shadow_rest_scale * Vector2(1.0 - 0.09 * rise, 1.0 - 0.07 * rise)
	shadow.self_modulate.a = 1.0 - 0.17 * rise
	_sync_cutouts_to_bones()


func _pose_leg(leg: Bone2D, sole: Vector2, angle: float, lift: float) -> void:
	var rest_position := leg.rest.origin
	var sole_y := (hip_bone.transform * (rest_position + sole.rotated(angle))).y
	# Cancel the pelvis bob at the planted sole while leaving room for the swing foot to lift.
	leg.position = rest_position + Vector2(0.0, -1.0 - lift - sole_y).rotated(-hip_bone.rotation)
	leg.rotation = angle


func _sync_cutouts_to_bones() -> void:
	# Resolve the anchors in rig space so a leftward mirror cannot invert a cutout's rotation.
	var to_parts := parts_root.global_transform.affine_inverse()
	for sprite in _cutout_anchors:
		var anchor: Node2D = _cutout_anchors[sprite]
		var pose := to_parts * anchor.global_transform
		sprite.position = pose.origin
		sprite.rotation = pose.get_rotation()
