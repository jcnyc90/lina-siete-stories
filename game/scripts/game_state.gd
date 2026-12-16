extends Node
## Persistent Save, Quest-Flag & Evidence Bus (`GameState` autoload).
## Supports versioned JSON save/load at `user://save.json`, cross-scene flags,
## evidence collection, and exact doorway return coordinates.

const SAVE_PATH := "user://save.json"
const SCHEMA_VERSION := 1
const VALID_WARDROBES := ["v3", "v1"]

var world_layer: String = "present_queens"
var current_area: String = "street"
var equipped_wardrobe: String = "v3"
var return_street_pos: Vector2 = Vector2(1772, 608)
var has_saved_return: bool = false
var flags: Dictionary = {}
var evidence: Array[String] = []


func set_wardrobe(id: String) -> void:
    if id in VALID_WARDROBES:
        equipped_wardrobe = id


func toggle_wardrobe() -> String:
    equipped_wardrobe = "v1" if equipped_wardrobe == "v3" else "v3"
    return equipped_wardrobe


func set_flag(key: String, value: Variant = true) -> void:
    flags[key] = value


func has_flag(key: String) -> bool:
    return bool(flags.get(key, false))


func add_evidence(item_id: String) -> bool:
    if item_id in evidence:
        return false
    evidence.append(item_id)
    return true


func has_evidence(item_id: String) -> bool:
    return item_id in evidence


func save_street_return(pos: Vector2) -> void:
    return_street_pos = pos
    has_saved_return = true


func serialize() -> Dictionary:
    return {
        "schema_version": SCHEMA_VERSION,
        "world_layer": world_layer,
        "current_area": current_area,
        "equipped_wardrobe": equipped_wardrobe,
        "return_street_pos": [return_street_pos.x, return_street_pos.y],
        "has_saved_return": has_saved_return,
        "flags": flags.duplicate(true),
        "evidence": evidence.duplicate(),
    }


func save_to_disk(path: String = SAVE_PATH) -> bool:
    var f := FileAccess.open(path, FileAccess.WRITE)
    if f == null:
        return false
    f.store_string(JSON.stringify(serialize(), "  "))
    return true


func load_from_disk(path: String = SAVE_PATH) -> bool:
    if not FileAccess.file_exists(path):
        return false
    var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
    if typeof(parsed) != TYPE_DICTIONARY:
        return false
    var d: Dictionary = parsed
    world_layer = str(d.get("world_layer", "present_queens"))
    current_area = str(d.get("current_area", "street"))
    var w := str(d.get("equipped_wardrobe", "v3"))
    equipped_wardrobe = w if w in VALID_WARDROBES else "v3"
    var rpos: Array = d.get("return_street_pos", [1772, 608])
    return_street_pos = Vector2(float(rpos[0]), float(rpos[1]))
    has_saved_return = bool(d.get("has_saved_return", false))
    flags = d.get("flags", {}).duplicate(true)
    evidence.clear()
    for e in d.get("evidence", []):
        evidence.append(str(e))
    return true
