extends Node3D

const LAND_SHADER := preload("res://land.gdshader")
var habitat := GroveHabitat.new()
var sound := GroveSoundscape.new()
var camera := Camera3D.new()
var lion := Node3D.new()
var animation: AnimationPlayer
var native
var pad := Vector2.ZERO
var yaw := .32
@onready var pitch: float = habitat.data.camera.pitch
var target := Vector3.ZERO
var has_target := false
var traveled := 0.
var elapsed := 0.
var last_reset := 0
var pointer := -1
var dragged := 0.
var interacted := false
var flies: Array = []
var drops: Array = []
var trail_life: Array[Node3D] = []
var trail_rest_heights: Array[float] = []
var wakes: Array[Node3D] = []
var wake_times := [-10., -10., -10.]
var wake_slot := 0
var last_wake := -1.
var shadow := MeshInstance3D.new()
var marker := MeshInstance3D.new()
var marker_time := 0.
var frame_count := 0
var frame_window := 0.


func _ready() -> void:
	native = (
		Engine.get_singleton("GroveControls") if Engine.has_singleton("GroveControls") else null
	)
	if native:
		habitat.select_friend(native.habitatId())
	sound.friend_id = habitat.friend_id
	var jungle := habitat.friend_id == "lion"
	if jungle:
		setup_jungle()
	else:
		var scenery = load("res://%s-habitat.glb" % habitat.friend_id).instantiate()
		add_child(scenery)
		var foliage := ShaderMaterial.new()
		foliage.shader = LAND_SHADER
		foliage.set_shader_parameter("kind", 7)
		foliage.set_shader_parameter("orbit_distance", habitat.orbit_distance())
		for patch in scenery.find_children("Scenery*", "MeshInstance3D", true, false):
			patch.material_override = foliage
		var horizon = scenery.find_child("HorizonPainting", true, false)
		var painting := StandardMaterial3D.new()
		painting.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		painting.disable_fog = true
		painting.cull_mode = BaseMaterial3D.CULL_DISABLED
		painting.albedo_texture = load("res://%s-view.jpg" % habitat.friend_id)
		horizon.material_override = painting
		var ground = scenery.find_child("Ground", true, false)
		var detail := StandardMaterial3D.new()
		detail.vertex_color_use_as_albedo = true
		detail.vertex_color_is_srgb = false
		detail.albedo_texture = load("res://%s-floor.jpg" % habitat.friend_id)
		detail.uv1_scale = Vector3(19., 19., 1.)
		ground.material_override = detail
		if habitat.friend_id == "alligator":
			for i in 3:
				var ring: Node3D = scenery.find_child("Wake" + str(i), true, false)
				ring.visible = false
				wakes.append(ring)
		for nest in scenery.find_children("TrailLife*", "Node3D", true, false):
			trail_life.append(nest)
			trail_rest_heights.append(nest.position.y)
		var visitors: AnimationPlayer = scenery.find_child("AnimationPlayer", true, false)
		visitors.get_animation("Current").loop_mode = Animation.LOOP_LINEAR
		visitors.play("Current")
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("#acccbd") if jungle else Color(habitat.spec.sky)
	if not jungle:
		env.fog_enabled = true
		env.fog_light_color = Color(habitat.spec.sky)
		env.fog_density = .034 if habitat.friend_id == "whale" else .017
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#fff5df") if jungle else Color(habitat.spec.ambient)
	env.ambient_light_energy = .85
	var world := WorldEnvironment.new()
	world.environment = env
	add_child(world)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-52, -32, 0)
	sun.light_energy = .8
	add_child(sun)
	lion.position = Vector3(.05, habitat.floor_at(.05, 1.35), 1.35)
	lion.rotation.y = .16 if jungle else float(habitat.spec.spawnYaw)
	add_child(lion)
	var model_path := "mascot" if jungle else habitat.friend_id
	var model = load("res://%s.glb" % model_path).instantiate()
	lion.add_child(model)
	animation = model.find_child("AnimationPlayer", true, false)
	for clip in ["Idle", "Walk"]:
		animation.get_animation(clip).loop_mode = Animation.LOOP_LINEAR
	animation.play("Idle")
	make_ground_marks()
	shadow.visible = jungle or habitat.friend_id == "yak"
	add_child(sound)
	add_child(camera)
	camera.near = .1
	camera.far = 86.
	get_viewport().size_changed.connect(resize)
	resize()
	look()
	print("LionGrove ready ", habitat.friend_id, " ", RenderingServer.get_video_adapter_name())


func setup_jungle() -> void:
	var landscape = load("res://landscape.glb").instantiate()
	add_child(landscape)
	var mats: Dictionary = {}
	var keys := ["paint", "floor", "leaf", "bark", "crown", "sky", "water"]
	for mesh in landscape.find_children("*", "MeshInstance3D", true, false):
		for i in mesh.mesh.get_surface_count():
			var original: Material = mesh.mesh.surface_get_material(i)
			if original == null:
				continue
			var key := original.resource_name.to_lower()
			if not mats.has(key):
				var mat := ShaderMaterial.new()
				mat.shader = LAND_SHADER
				mat.set_shader_parameter("orbit_distance", habitat.orbit_distance())
				mat.set_shader_parameter("kind", maxi(0, keys.find(key)))
				var tex: Dictionary = {
					"floor": "moss.jpg",
					"leaf": "leaf.jpg",
					"bark": "bark.jpg",
					"crown": "crown.webp",
					"sky": "valley.jpg"
				}
				if tex.has(key):
					mat.set_shader_parameter("tile", load("res://" + tex[key]))
				if key == "floor":
					mat.set_shader_parameter("path_tile", preload("res://path.jpg"))
				mats[key] = mat
			mesh.set_surface_override_material(i, mats[key])
	for i in habitat.data.butterflies.size():
		flies.append(landscape.find_child("Butterfly" + str(i), true, false))
	for i in 12:
		drops.append(landscape.find_child("WaterDrop" + str(i), true, false))


func make_ground_marks() -> void:
	var image := Image.create_empty(64, 64, false, Image.FORMAT_RGBA8)
	for y in 64:
		for x in 64:
			var r := Vector2(x - 31.5, y - 31.5).length() / 32.
			image.set_pixel(x, y, Color(.12, .095, .055, .42 * (1. - smoothstep(.1, 1., r))))
	var material := StandardMaterial3D.new()
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	material.albedo_texture = ImageTexture.create_from_image(image)
	var plane := PlaneMesh.new()
	plane.size = Vector2(1.8, 2.35)
	shadow.mesh = plane
	shadow.material_override = material
	add_child(shadow)
	var ring := TorusMesh.new()
	ring.inner_radius = .12
	ring.outer_radius = .155
	ring.rings = 18
	ring.ring_segments = 5
	marker.mesh = ring
	var tint := StandardMaterial3D.new()
	tint.albedo_color = Color("#ffefb5")
	marker.material_override = tint
	marker.visible = false
	add_child(marker)


func resize() -> void:
	var size := get_viewport().get_visible_rect().size
	get_viewport().scaling_3d_scale = 1. if native else minf(1., 900. / maxf(size.x, size.y))
	camera.fov = 50. if size.x / size.y < .8 else 38.


func look() -> void:
	var aim := lion.position + Vector3.UP * float(habitat.data.camera.targetHeight)
	var direction := Vector3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch))
	camera.position = aim + habitat.orbit_distance() * direction
	camera.look_at(aim)


func tap(point: Vector2) -> void:
	var hit = Plane(Vector3.UP, -.15).intersects_ray(
		camera.project_ray_origin(point), camera.project_ray_normal(point)
	)
	if hit != null and habitat.can_walk(hit.x, hit.z):
		target = hit
		has_target = true
		marker.position = Vector3(hit.x, habitat.floor_at(hit.x, hit.z) + .045, hit.z)
		if habitat.friend_id == "alligator":
			marker.position.y = .045
		marker.visible = true
		marker_time = .9


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		if event.pressed and pointer < 0:
			pointer = event.index
			dragged = 0.
			interacted = true
		elif not event.pressed and pointer == event.index:
			if dragged < 9.:
				tap(event.position * (native.touchScale() if native else 1.))
			pointer = -1
	elif event is InputEventScreenDrag and event.index == pointer:
		var delta: Vector2 = (
			event.relative
			* (native.touchScale() if native else 1.)
			* 650.
			/ get_viewport().get_visible_rect().size.y
		)
		dragged += delta.length()
		yaw -= delta.x * .008
		pitch = clampf(pitch + delta.y * .004, .15, .9)


func _process(dt: float) -> void:
	if native and native.wantsExit():
		set_process(false)
		sound.set_enabled(false)
		await get_tree().create_timer(.2).timeout
		native.finishGame()
		return
	elapsed += dt
	frame_count += 1
	frame_window += dt
	if frame_window >= 5.:
		if native and frame_count / frame_window < 27.:
			native.reduceResolution()
		frame_window = 0.
		frame_count = 0
	pad = Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	if native:
		pad += Vector2(native.walkX(), native.walkY())
		var reset: int = native.cameraReset()
		if reset != last_reset:
			yaw = lion.rotation.y + .45
			pitch = habitat.data.camera.pitch
			last_reset = reset
		if pad.length_squared() > .001:
			interacted = true
		sound.set_enabled(native.soundEnabled())
	else:
		sound.set_enabled(interacted or pad.length_squared() > .001)
	var dir := Vector3.ZERO
	if pad.length_squared() > .008:
		has_target = false
		var axis := pad.limit_length(1.)
		dir = Vector3(
			axis.x * cos(yaw) + axis.y * sin(yaw), 0., -axis.x * sin(yaw) + axis.y * cos(yaw)
		)
	elif has_target:
		dir = target - lion.position
		dir.y = 0
		if dir.length() < .08:
			has_target = false
			dir = Vector3.ZERO
		else:
			dir = dir.normalized() * minf(1., dir.length() / .55)
	var before := lion.position
	var offset := dir * 2.45 * minf(dt, .1)
	if dir.length_squared() > .0001:
		if habitat.can_walk(lion.position.x + offset.x, lion.position.z):
			lion.position.x += offset.x
		if habitat.can_walk(lion.position.x, lion.position.z + offset.z):
			lion.position.z += offset.z
		lion.rotation.y = lerp_angle(lion.rotation.y, atan2(dir.x, dir.z), 1. - exp(-dt * 11.))
	var distance := before.distance_to(lion.position)
	if distance < .0001 and dir.length_squared() > 0.:
		has_target = false
	traveled += distance
	lion.position.y = habitat.floor_at(lion.position.x, lion.position.z)
	var clip: StringName = &"Walk" if distance > .0001 else &"Idle"
	if animation.current_animation != clip:
		animation.play(clip, .14)
	if clip == &"Walk":
		animation.seek(fmod(traveled * 5.8 / TAU, 1.) * animation.current_animation_length, true)
	shadow.position = lion.position + Vector3.UP * .025
	shadow.rotation.y = lion.rotation.y
	look()
	for i in trail_life.size():
		var nest := trail_life[i]
		var separation := Vector2(nest.position.x - lion.position.x, nest.position.z - lion.position.z).length()
		nest.position.y = trail_rest_heights[i] + 1.35 * (1. - smoothstep(.9, 4., separation))
	if not wakes.is_empty():
		if distance > .0001 and elapsed - last_wake > .5:
			wake_times[wake_slot] = elapsed
			wakes[wake_slot].position = Vector3(lion.position.x, .013, lion.position.z)
			wake_slot = (wake_slot + 1) % wakes.size()
			last_wake = elapsed
		for i in wakes.size():
			var age: float = elapsed - wake_times[i]
			wakes[i].visible = age < 1.3
			wakes[i].scale = Vector3.ONE * (.4 + age * .5)
	marker_time -= dt
	marker.visible = marker_time > 0.
	for i in flies.size():
		var f = flies[i]
		if not f:
			continue
		var at = habitat.data.butterflies[i]
		f.position = Vector3(
			at[0] + .72 * sin(elapsed * .8 + i),
			1.07 + .24 * cos(elapsed * 2.1 + i),
			at[1] + .49 * cos(elapsed + i)
		)
		f.rotation.y = elapsed * .65 + i
		for j in f.get_child_count():
			f.get_child(j).rotation.y = (1. if j else -1.) * (.52 + .49 * sin(elapsed * 21. + i))
	for i in drops.size():
		if drops[i]:
			drops[i].position.y = 2.34 * (1. - fmod(elapsed * .9 + i * .137, 1.))
	sound.update(lion.position, yaw, lion.rotation.y, distance, traveled, elapsed, habitat, flies)
