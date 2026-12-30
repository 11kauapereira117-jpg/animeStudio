class_name Traco
extends Node2D
## CANDIDATA. Base de desenho com o mesmo contorno do elenco. Subclasses usam `t`.
const INK := Color("2b2233")
var t := 0.0
var vivo := false       ## redesenha todo quadro
var f := 1.0            ## fator de paralaxe da camada
var fonte: Font = load_font()
static var _f: FontFile
static func load_font() -> Font:
	if _f == null:
		_f = FontFile.new(); _f.data = FileAccess.get_file_as_bytes("res://art/f.otf")
	return _f
static func rnd(i: float, s := 0.0) -> float: return fposmod(sin(i * 127.1 + s * 311.7) * 43758.5453, 1.0)
func forma(p: PackedVector2Array, c: Color, w := 5.0) -> void:
	draw_colored_polygon(p, c)
	if w > 0:
		var q := p.duplicate(); q.append(p[0]); q.append(p[1]); draw_polyline(q, INK, w)
func ret(x: float, y: float, w: float, h: float, c: Color, l := 5.0, r := 0.0) -> void:
	if r <= 0:
		forma(PackedVector2Array([Vector2(x, y), Vector2(x + w, y), Vector2(x + w, y + h), Vector2(x, y + h)]), c, l); return
	var p := PackedVector2Array()
	for q in [[x + w - r, y + r, -PI / 2], [x + w - r, y + h - r, 0.0], [x + r, y + h - r, PI / 2], [x + r, y + r, PI]]:
		for i in 7: p.append(Vector2(q[0], q[1]) + Vector2.from_angle(q[2] + i * PI / 12) * r)
	forma(p, c, l)
func bola(c: Vector2, r: Vector2, cor: Color, l := 5.0, ang := 0.0) -> void:
	var p := PackedVector2Array()
	for i in 30: p.append(c + (Vector2.from_angle(TAU * i / 30) * r).rotated(ang))
	forma(p, cor, l)
func membro(p: PackedVector2Array, w: float, c: Color) -> void:
	for k in [[w + 9, INK], [w, c]]:
		for i in p.size() - 1: draw_line(p[i], p[i + 1], k[1], k[0])
		for q in p: draw_circle(q, k[0] / 2, k[1])
func texto(s: String, p: Vector2, tam: int, c: Color, meio := true) -> void:
	var w := fonte.get_string_size(s, 0, -1, tam).x if meio else 0.0
	draw_string(fonte, p - Vector2(w / 2, 0), s, 0, -1, tam, c)
