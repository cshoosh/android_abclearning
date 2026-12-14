extends SceneTree


func _initialize() -> void:
	call_deferred("check_game")


func check_expanded_route(game, old_radius: float, new_radius: float) -> bool:
	# Walk from the starting clearing across the old edge into the new ground.
	var start: Vector3 = game.lion.position
	var initial_yaw: float = game.yaw
	game.yaw = 0.
	Input.action_press("ui_right")
	for frame in 285:
		game._process(1. / 30.)
	Input.action_release("ui_right")
	var end_x: float = game.lion.position.x
	var reached := end_x > old_radius + 2. and end_x <= new_radius
	var blocked: bool = not game.habitat.can_walk(new_radius + .1, start.z)
	game.lion.position = start
	game.yaw = initial_yaw
	return reached and blocked


func check_game() -> void:
	var game = load("res://grove.tscn").instantiate()
	root.add_child(game)
	var h = game.habitat
	var checks := {
		"bridge carries the player": h.can_walk(h.bridge_x, h.BRIDGE_Z),
		"wood has priority": h.surface(h.bridge_x, h.BRIDGE_Z) == "wood",
		"water blocks walking": not h.can_walk(h.river_x(2.), 2.),
		"sand and grass are distinct": h.surface(0., 0.) == "sand" and h.surface(4., 0.) == "grass",
		"four moving butterflies": game.flies.size() == 4 and not game.flies.has(null),
		"animated falls": game.drops.size() == 12 and not game.drops.has(null),
		"walking animation": game.animation.has_animation("Walk"),
		"idle animation": game.animation.has_animation("Idle")
	}
	checks["lion explores beyond old clearing"] = check_expanded_route(game, 12., h.data.bounds.x)
	for key in game.sound.COUNTS:
		var clips: Array = game.sound.bank[key]
		checks["packed audio " + key] = (
			clips.size() == game.sound.COUNTS[key] and not clips.has(null)
		)
	for key in game.sound.loops:
		checks["seamless ambience " + key] = game.sound.loops[key].stream.loop
	for sign_z in [-1., 1.]:
		var z: float = sign_z * (h.data.bounds.z - .45)
		var center := 1.3 * sin(z * .36) + .48 * sin(z * .72)
		for lane in [-1.8, -.9, 0., .9, 1.8]:
			checks["trail end %s lane %s" % [sign_z, lane]] = not h.can_walk(center + lane, z)
	for offset_x in [-2.7, -2., -1., 0., 1., 2., 2.7]:
		checks["bridge crossing %s" % offset_x] = h.can_walk(h.bridge_x + offset_x, h.BRIDGE_Z)
	var before: Vector3 = game.lion.position
	Input.action_press("ui_right")
	for i in 12:
		game._process(1. / 60.)
	await create_timer(.2).timeout
	Input.action_release("ui_right")
	checks["motion under input"] = before.distance_to(game.lion.position) > .3
	var after: Vector3 = game.lion.position
	game._process(1. / 60.)
	checks["standstill on release"] = game.lion.position.distance_to(after) < .001
	var stopped_camera: Vector3 = game.camera.position
	for i in 60:
		game._process(1. / 60.)
	checks["camera holds its position after release"] = game.camera.position.is_equal_approx(stopped_camera)
	game.yaw = 0.
	game.lion.position = Vector3(-4., h.floor_at(-4., -6.7), -6.7)
	game._process(1. / 60.)
	var focus: Vector3 = game.lion.position + Vector3.UP * float(h.data.camera.targetHeight)
	checks["foreground palm preserves orbit radius"] = is_equal_approx(game.camera.position.distance_to(focus), float(h.data.camera.distance))
	for id in ["whale", "yak", "alligator"]:
		var other = load("res://grove.tscn").instantiate()
		other.habitat.select_friend(id)
		root.add_child(other)
		checks[id + " animated friend"] = other.animation != null and other.animation.has_animation("Walk") and other.animation.has_animation("Idle")
		checks[id + " living scenery"] = other.find_child("Visitors0", true, false) != null
		checks[id + " looping ambience"] = other.sound.loops.has(id) and other.sound.loops[id].stream.loop
		checks[id + " closed boundary"] = not other.habitat.can_walk(other.habitat.spec.bounds[0] + .1, 0.)
		var obstacles_blocked := true
		for island in other.habitat.spec.islands:
			obstacles_blocked = obstacles_blocked and not other.habitat.can_walk(island[0], island[1])
		checks[id + " solid landmarks"] = obstacles_blocked
		checks[id + " active trail encounters"] = other.trail_life.size() == 3
		var spawn: Vector3 = other.lion.position
		for i in other.trail_life.size():
			var nest: Node3D = other.trail_life[i]
			other.lion.position = nest.position
			other._process(0.)
			checks[id + " reachable encounter " + str(i)] = (
				other.habitat.can_walk(nest.position.x, nest.position.z)
				and nest.position.y > other.trail_rest_heights[i] + 1.
			)
		other.lion.position = spawn
		var old_widths := {"whale": 13., "yak": 12., "alligator": 11.}
		checks[id + " explores beyond old edge"] = check_expanded_route(other, old_widths[id], other.habitat.spec.bounds[0])
		var start: Vector3 = other.lion.position
		Input.action_press("ui_up")
		for frame in 30:
			other._process(1. / 60.)
		Input.action_release("ui_up")
		checks[id + " movement"] = start.distance_to(other.lion.position) > .5
		other._process(1. / 60.)
		checks[id + " idle on release"] = other.animation.current_animation == "Idle"
		other.free()
	for key in checks:
		if not checks[key]:
			printerr("Lion Grove native check failed: ", key)
			quit(1)
			return
	game.set_process(false)
	game.sound.set_enabled(false)
	game.queue_free()
	await create_timer(.5).timeout
	print("Lion Grove native checks passed: ", checks.size())
	quit(0)
