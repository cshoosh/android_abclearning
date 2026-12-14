class_name GroveSoundscape
extends Node

const COUNTS := {
	"canopy": 1,
	"breeze": 1,
	"river": 1,
	"falls": 1,
	"grass": 3,
	"sand": 3,
	"wood": 3,
	"creak": 2,
	"brush": 2,
	"bird": 2,
	"cub": 1,
	"wings": 2
}
const PERCHES := [
	Vector2(-4, -4.7), Vector2(6, -5.1), Vector2(-9, 1.5), Vector2(9, 2.5), Vector2(-3, 8.6)
]
var friend_id := "lion"
var bank := {}
var loops := {}
var pans := {}
var previous := {}
var enabled := false
var last_surface := ""
var last_creak := -10.
var last_brush := -10.
var last_flutter := -10.
var in_brush := false
var near_wing := false
var next_call := 3.
var next_sniff := 14.
var next_mix := 0.
var step_number := 0


func _ready() -> void:
	if friend_id != "lion":
		var foley := "hoof" if friend_id == "yak" else "swish"
		bank[foley] = [load("res://audio/%s0.mp3" % foley)]
		add_loop(friend_id, load("res://audio/%s0.mp3" % friend_id), .52)
		return
	for name_key in COUNTS:
		bank[name_key] = []
		for i in COUNTS[name_key]:
			bank[name_key].append(load("res://audio/%s%d.mp3" % [name_key, i]))
	for key in ["river", "falls", "bird", "wings"]:
		AudioServer.add_bus()
		var bus := AudioServer.bus_count - 1
		AudioServer.set_bus_name(bus, key)
		var pan := AudioEffectPanner.new()
		AudioServer.add_bus_effect(bus, pan)
		pans[key] = pan
	for key in ["canopy", "breeze", "river", "falls"]:
		var gain: float = {"canopy": .34, "breeze": .14, "river": .0001, "falls": .0001}[key]
		add_loop(key, bank[key][0], gain)


func add_loop(key: String, stream: AudioStream, gain: float) -> void:
	var player := AudioStreamPlayer.new()
	player.playback_type = AudioServer.PLAYBACK_TYPE_STREAM
	player.stream = stream
	player.volume_db = linear_to_db(gain)
	if pans.has(key):
		player.bus = key
	add_child(player)
	loops[key] = player


func _exit_tree() -> void:
	for key in pans:
		var bus := AudioServer.get_bus_index(key)
		if bus > 0:
			AudioServer.remove_bus(bus)


func set_enabled(value: bool) -> void:
	if value == enabled:
		return
	enabled = value
	for player in loops.values():
		if enabled:
			player.play()
		else:
			player.stop()
	if not enabled:
		for child in get_children():
			if not loops.values().has(child):
				child.queue_free()


func shot(key: String, gain: float, pan := 0.) -> void:
	var count: int = bank[key].size()
	var index := randi_range(0, count - 1)
	if count > 1 and previous.get(key, -1) == index:
		index = (index + 1) % count
	previous[key] = index
	var player := AudioStreamPlayer.new()
	player.stream = bank[key][index]
	player.volume_db = linear_to_db(maxf(gain, .0001))
	player.pitch_scale = randf_range(.94, 1.055)
	if pans.has(key):
		player.bus = key
		pans[key].pan = pan
	add_child(player)
	player.finished.connect(player.queue_free)
	player.play()


func spatial(delta: Vector3, yaw: float, radius: float) -> Vector2:
	var distance := Vector2(delta.x, delta.z).length()
	return Vector2(
		1. - smoothstep(.65, radius, distance),
		.82 * (delta.x * cos(yaw) - delta.z * sin(yaw)) / maxf(2., distance)
	)


func update(
	pos: Vector3,
	yaw: float,
	heading: float,
	distance: float,
	total: float,
	time: float,
	habitat: GroveHabitat,
	flies: Array
) -> void:
	var beat := floori((total * 5.8 + .18) / PI)
	var contact := beat != step_number
	step_number = beat
	if not enabled:
		return
	if friend_id != "lion":
		if contact and distance > .0001 and (friend_id == "yak" or beat % 2 == 0):
			shot("hoof" if friend_id == "yak" else "swish", .5 if friend_id == "yak" else .31)
		return
	if distance > .0001:
		next_sniff = time + randf_range(12., 19.)
		if contact:
			var side := .21 if beat % 2 else -.21
			var ground := habitat.surface(
				pos.x + .3 * sin(heading) + side * cos(heading),
				pos.z + .3 * cos(heading) - side * sin(heading)
			)
			shot(ground, randf_range(.47, .58))
			if (
				ground == "wood"
				and time - last_creak > 2.6
				and (last_surface != "wood" or randf() < .19)
			):
				shot("creak", .31)
				last_creak = time
			last_surface = ground
	if time < next_mix:
		return
	next_mix = time + .12
	var waterfall := Vector3(habitat.data.falls.x, pos.y, habitat.data.falls.z)
	for key in ["river", "falls"]:
		var river: bool = key == "river"
		var delta: Vector3 = (habitat.nearest_stream(pos) if river else waterfall) - pos
		var mix := spatial(delta, yaw, 7.2 if river else 11.)
		loops[key].volume_db = linear_to_db(maxf(.0001, mix.x * (.52 if river else .59)))
		pans[key].pan = mix.y
	var brush := habitat.touches_brush(pos)
	if brush and not in_brush and distance > .0001 and time - last_brush > 1.1:
		shot("brush", .23)
		last_brush = time
	in_brush = brush
	var near := false
	for fly in flies:
		var offset: Vector3 = fly.position - pos
		offset.y = 0
		if offset.length() < .78:
			near = true
			if not near_wing and time - last_flutter > 3.:
				shot("wings", .1, spatial(offset, yaw, 2.).y)
				last_flutter = time
			break
	near_wing = near
	if time >= next_call:
		var audible: Array[Vector2] = []
		for point in PERCHES:
			var mix := spatial(Vector3(point.x - pos.x, 0, point.y - pos.z), yaw, 15.)
			if mix.x > .06:
				audible.append(mix)
		if not audible.is_empty():
			var bird: Vector2 = audible.pick_random()
			shot("bird", .3 * bird.x, bird.y)
		next_call = time + randf_range(7., 15.)
	if distance < .0001 and time >= next_sniff:
		shot("cub", .18)
		next_sniff = time + randf_range(18., 31.)
