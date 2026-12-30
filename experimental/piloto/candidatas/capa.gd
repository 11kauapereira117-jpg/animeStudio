class_name Capa
extends Node2D
## CANDIDATA. Pano com corrente de Verlet presa nas costas: gravidade, arrasto do ar, vento e chao.
const N := 10
const SEG := 46.0
var pts := PackedVector2Array(); var old := PackedVector2Array()
var vento := Vector2.ZERO
var chao := -8.0
var cor := Color("c93a4b"); var sombra := Color("96283c")
var ator: Ator
var _t := 0.0

func passo(a: Ator, dt: float, t: float) -> void:
	ator = a; _t = t
	var raiz := a.osso("chest", Vector2(-44, -80))
	var tras := (a.osso("chest", Vector2(-120, 60)) - raiz).normalized()
	if pts.is_empty():
		for i in N:
			pts.append(raiz + tras * SEG * i); old.append(pts[i])
	for _k in 4:
		var h := dt / 4
		for i in range(1, N):
			var v := (pts[i] - old[i]) * .985
			var w := vento * (1 + .45 * sin(t * 13 - i * .9) + .25 * sin(t * 23 + i * 1.7))
			old[i] = pts[i]
			pts[i] += v + (Vector2(0, 2300) + w) * h * h
		for _j in 12:
			pts[0] = raiz
			pts[1] = pts[1].lerp(raiz + tras * SEG, .35)
			for i in range(1, N):
				var d := pts[i] - pts[i - 1]
				var e := d * (1 - SEG / maxf(d.length(), .001))
				if i == 1: pts[i] -= e
				else: pts[i] -= e * .5; pts[i - 1] += e * .5
			for i in range(1, N):
				if pts[i].y > chao: pts[i].y = chao; old[i].x = lerpf(old[i].x, pts[i].x, .4)
	queue_redraw()

func _draw() -> void:
	if pts.is_empty(): return
	var inv := ator.get_transform().affine_inverse()
	var e := PackedVector2Array(); var d := PackedVector2Array(); var m := PackedVector2Array()
	for i in N * 4 - 3:
		var u := i / 4.0; var k := mini(int(u), N - 2); var f := u - k
		var p := pts[k].cubic_interpolate(pts[k + 1], pts[maxi(k - 1, 0)], pts[mini(k + 2, N - 1)], f)
		var q := pts[k + 1] - pts[k]
		if k > 0: q = q.lerp(pts[k] - pts[k - 1], .5 * (1 - f))
		var n := q.normalized().orthogonal()
		var w := lerpf(30, 92, pow(u / (N - 1), .7)) * (1 + .1 * sin(_t * 9 - u * 1.4))
		var a := p + n * w; var b := p - n * w
		a.y = minf(a.y, chao + 4); b.y = minf(b.y, chao + 4)
		e.append(inv * a); d.append(inv * b); m.append(inv * p.lerp(b, .25))
	for i in e.size() - 1:       # quadrilateros: nunca falha a triangulacao quando o pano dobra
		_quad(e[i], e[i + 1], d[i + 1], d[i], cor)
	for i in e.size() - 1: _quad(m[i], m[i + 1], d[i + 1], d[i], sombra)
	var x := e.duplicate(); var r := d.duplicate(); r.reverse(); x.append_array(r)
	draw_polyline(x, Color("2b2233"), 5.0)
	draw_polyline(m.slice(8), Color("2b2233"), 2.6)
	var c := e[-6].lerp(d[-6], .35)                              # remendo costurado
	var ux := (e[-6] - d[-6]).normalized() * 24; var uy := ux.orthogonal()
	_quad(c - ux - uy, c + ux - uy, c + ux + uy, c - ux + uy, Color("f0b23c"))
	draw_polyline(PackedVector2Array([c - ux - uy, c + ux - uy, c + ux + uy, c - ux + uy, c - ux - uy]), Color("2b2233"), 2.4)
func _quad(a: Vector2, b: Vector2, c: Vector2, d: Vector2, col: Color) -> void:
	draw_primitive(PackedVector2Array([a, b, c, d]), PackedColorArray([col, col, col, col]), PackedVector2Array())
