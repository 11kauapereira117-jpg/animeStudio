class_name FaceControls
extends Node2D
## Rosto parametrico preso ao osso da cabeca. Olhos, sobrancelhas e boca sao
## canais independentes; cada lado tem o proprio controle.
##   eye_near/eye_far 0..1.2   look (x,y) -1..1   brow_near/brow_far -1..1
##   brow_tilt -1..1 (raiva..preocupacao)   mouth_open 0..1   mouth_wide 0..1.4   smile -1..1

const INK := Color("2b2233")
const NEUTRAL := {"eye_near": 1.0, "eye_far": 1.0, "look": Vector2.ZERO, "brow_near": 0.0, "brow_far": 0.0,
	"brow_tilt": 0.0, "mouth_open": 0.0, "mouth_wide": 1.0, "smile": 0.4}
## Expressoes prontas; misture com blend().
const PRESETS := {
	"neutral": {},
	"happy": {"smile": 1.0, "brow_near": 0.4, "brow_far": 0.4, "mouth_wide": 1.2},
	"surprised": {"eye_near": 1.18, "eye_far": 1.18, "brow_near": 1.0, "brow_far": 1.0, "mouth_open": 0.6, "mouth_wide": 0.6, "smile": 0.0},
	"angry": {"eye_near": 0.75, "eye_far": 0.75, "brow_near": -0.6, "brow_far": -0.6, "brow_tilt": -1.0, "smile": -0.6},
	"sad": {"eye_near": 0.8, "eye_far": 0.8, "brow_near": 0.2, "brow_far": 0.2, "brow_tilt": 1.0, "smile": -0.8},
}
var which := "face"
var pose := NEUTRAL.duplicate()

static func preset(n: String) -> Dictionary:
	var d := NEUTRAL.duplicate()
	d.merge(PRESETS[n], true)
	return d

static func blend(a: Dictionary, b: Dictionary, k: float) -> Dictionary:
	var d := {}
	for c in a: d[c] = lerp(a[c], b[c], k)
	return d

func set_pose(p: Dictionary) -> void:
	pose = p
	queue_redraw()

func _draw() -> void:
	if which == "brows":
		_brow(Vector2(6, -98), 19, pose.brow_near, 1)
		_brow(Vector2(61, -98), 13, pose.brow_far, -1)
	else:
		_eye(Vector2(10, -64), 18, 23, pose.eye_near)
		_eye(Vector2(60, -64), 12.5, 22, pose.eye_far)
		_mouth(Vector2(37, -22))

func _brow(c: Vector2, w: float, up: float, inner: int) -> void:
	c.y -= up * 9
	var pts := PackedVector2Array()
	var under := PackedVector2Array()
	for i in 13:
		var u := lerpf(-1, 1, i / 12.0)
		var p := c + Vector2(u * w, -6 * (1 - u * u) - u * inner * pose.brow_tilt * 7)
		var th := 3.4 * (1 - 0.55 * u * u)
		pts.append(p - Vector2(0, th))
		under.append(p + Vector2(0, th))
	under.reverse()
	pts.append_array(under)
	draw_colored_polygon(pts, INK)

func _eye(c: Vector2, w: float, h: float, open: float) -> void:
	var top := PackedVector2Array()
	var low := PackedVector2Array()
	for i in 17:
		var u := lerpf(-1, 1, i / 16.0)
		var arc := pow(1 - absf(pow(u, 2)), 0.62)
		var y_low := 0.52 * h * arc
		top.append(c + Vector2(u * w, lerpf(0.40 * h * arc, -h * arc, open)))
		low.append(c + Vector2(u * w, y_low))
	if open > 0.1:
		var shape := top.duplicate()
		for i in range(15, 0, -1): shape.append(low[i])
		draw_colored_polygon(shape, Color("fffdf8"))
		var ic := c + Vector2(pose.look.x * w * 0.28 + w * 0.08, pose.look.y * h * 0.2 - h * 0.12)
		_clipped(shape, ic, Vector2(w * 0.68, h * 0.72), Color("3a2436"))
		_clipped(shape, ic + Vector2(0, h * 0.12), Vector2(w * 0.54, h * 0.52), Color("7a4a3c"))
		_clipped(shape, ic, Vector2(w * 0.30, h * 0.34), Color("241624"))
		_clipped(shape, ic + Vector2(-w * 0.24, -h * 0.30), Vector2(w * 0.21, h * 0.2), Color.WHITE)
		_clipped(shape, ic + Vector2(w * 0.24, h * 0.32), Vector2(w * 0.1, h * 0.1), Color(1, 1, 1, 0.85))
		draw_polyline(low.slice(4, 13), INK, 2.2)
	# a linha dos cilios existe em qualquer abertura: o olho fechado nunca some
	_stroke(top, 5.0)

func _clipped(shape: PackedVector2Array, c: Vector2, r: Vector2, col: Color) -> void:
	var e := PackedVector2Array()
	for i in 28: e.append(c + Vector2(cos(TAU * i / 28), sin(TAU * i / 28)) * r)
	for piece in Geometry2D.intersect_polygons(shape, e):
		if piece.size() >= 3 and not Geometry2D.triangulate_polygon(piece).is_empty():
			draw_colored_polygon(piece, col)

func _mouth(c: Vector2) -> void:
	var w: float = 15.0 * pose.mouth_wide
	var o: float = pose.mouth_open
	var up := PackedVector2Array()
	var dn := PackedVector2Array()
	for i in 17:
		var u := lerpf(-1, 1, i / 16.0)
		var base: float = -pose.smile * 6.0 * u * u + pose.smile * 2.0
		var arc := sqrt(maxf(0, 1 - u * u))
		up.append(c + Vector2(u * w, base - o * 5 * arc))
		dn.append(c + Vector2(u * w, base + o * 16 * arc))
	var g: float = pose.get("grit", 0.0)   # CANDIDATA: dentes cerrados (esforco)
	if g > 0.1:
		var box := PackedVector2Array()
		for i in 17: box.append(c + Vector2(lerpf(-1, 1, i / 16.0) * w * 1.25, -7 * g - 2 * pow(i / 8.0 - 1, 2)))
		for i in range(16, -1, -1): box.append(c + Vector2(lerpf(-1, 1, i / 16.0) * w * 1.25, 9 * g + 2 * pow(i / 8.0 - 1, 2)))
		draw_colored_polygon(box, Color("fffaf0"))
		for i in range(1, 6): draw_line(c + Vector2((i / 3.0 - 1) * w * 1.2, -7 * g), c + Vector2((i / 3.0 - 1) * w * 1.2, 9 * g), INK, 1.8)
		draw_line(c + Vector2(-w * 1.2, 1), c + Vector2(w * 1.2, 1), INK, 1.8)
		box.append(box[0]); draw_polyline(box, INK, 3.6)
		return
	if o > 0.06:
		var shape := up.duplicate()
		for i in range(15, 0, -1): shape.append(dn[i])
		draw_colored_polygon(shape, Color("7b2c3b"))
		_clipped(shape, c + Vector2(0, o * 17), Vector2(w * 0.62, 7), Color("e87f7f"))
		_stroke(dn, 3.2)
	_stroke(up, 3.6)

func _stroke(pts: PackedVector2Array, w: float) -> void:
	draw_polyline(pts, INK, w)
	draw_circle(pts[0], w / 2, INK)
	draw_circle(pts[pts.size() - 1], w / 2, INK)
