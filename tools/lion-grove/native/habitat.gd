class_name GroveHabitat
extends RefCounted

const BRIDGE_Z := -2.9
var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://habitat.json"))
var bridge_x: float = river_x(BRIDGE_Z)


var friend_id := "lion"
var spec: Dictionary = {}


func select_friend(id: String) -> void:
	friend_id = id if data.friends.has(id) else "lion"
	spec = data.friends.get(friend_id, {})


func orbit_distance() -> float:
	return spec.get("orbit", data.camera.distance)


func river_x(z: float) -> float:
	return -5.4 + 1.12 * sin(z * .26)


func river_width(z: float) -> float:
	return 1.33 + .24 * cos(z * .5)


func on_bridge(x: float, z: float) -> bool:
	return abs(z - BRIDGE_Z) < .74 and abs(x - bridge_x) < 2.55


func floor_at(x: float, z: float) -> float:
	if not spec.is_empty():
		return spec.lift + spec.waves[0] * sin(x * .31 + z * .15) + spec.waves[1] * cos(z * .46)
	var bank := smoothstep(-.15, .8, abs(x - river_x(z)) - river_width(z))
	var rolling := .075 * sin(.56 * x + .22 * z) + .09 * sin(z * .51) + .05 * cos(x * .81 - z * .31)
	var ground := lerpf(-.39, rolling + .19, bank)
	if on_bridge(x, z):
		return maxf(ground, .32 + .29 * cos((x - bridge_x) / 2.55 * PI * .5))
	return ground


func can_walk(x: float, z: float) -> bool:
	if not spec.is_empty():
		if (x / spec.bounds[0]) ** 2 + (z / spec.bounds[1]) ** 2 > 1.:
			return false
		for island in spec.islands:
			if ((x - island[0]) / island[2]) ** 2 + ((z - island[1]) / island[3]) ** 2 < 1.:
				return false
		return true
	if (x / data.bounds.x) ** 2 + (z / data.bounds.z) ** 2 > 1.:
		return false
	if abs(x - river_x(z)) < river_width(z) + .13 and not on_bridge(x, z):
		return false
	for t in data.trunks:
		if (x - t.x) ** 2 + (z - t.z) ** 2 < t.r ** 2:
			return false
	return true


func surface(x: float, z: float) -> String:
	if on_bridge(x, z):
		return "wood"
	var trail := 1.3 * sin(z * .36) + .48 * sin(z * .72)
	var noise := .13 * sin(x * 3.7 + z * 2.1) + .14 * sin(z * 3.1 - x)
	var path := 1. - smoothstep(1.25, 2.4, abs(x - trail) + noise)
	path *= 1. - smoothstep(.88, 1., Vector2(x / data.bounds.x, z / data.bounds.z).length())
	var bank := 1. - smoothstep(0., .72, abs(x - river_x(z)) - river_width(z))
	return "sand" if maxf(path, bank * .84) >= .5 else "grass"


func nearest_stream(point: Vector3) -> Vector3:
	var nearest := Vector3.ZERO
	var best := INF
	for i in range(-6, 7):
		var z := maxf(data.falls.z, point.z + i * .5)
		var sample := Vector3(river_x(z), point.y, z)
		var d := point.distance_squared_to(sample)
		if d < best:
			nearest = sample
			best = d
	return nearest


func touches_brush(pos: Vector3) -> bool:
	for p in data.brush:
		if (pos.x - p.x) ** 2 + (pos.z - p.z) ** 2 < p.radius ** 2:
			return true
	return false
