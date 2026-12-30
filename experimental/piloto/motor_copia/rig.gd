class_name CharacterRig
extends Node2D
## Esqueleto (Skeleton2D/Bone2D) + malhas com pesos (Polygon2D).
## Aplica uma pose: IK de bracos e pernas, limites anatomicos e as juntas curvas.
## Nada aqui desenha ossos: isso existe so' em debug_overlay.gd.

const HELPERS := 5        ## ossos de curva por cotovelo/joelho
const CELL := 7.0         ## lado da celula da malha, em unidades do personagem
const TEX_SCALE := 2.5    ## rasterizacao da arte (o master 4K usa ~2 px por unidade)

var data: Dictionary
var skeleton: Skeleton2D
var bones := {}           ## nome -> Bone2D
var info := {}            ## nome -> {parent, pos, limit, sign}
var rest_global := {}     ## nome -> Transform2D no repouso
var layers: Array[Dictionary] = []  ## {part, node, verts, tris, weights}
var face: FaceControls
var brows: FaceControls
var angles := {}          ## nome -> angulo anatomico (graus) aplicado no quadro
var onde := {}
var limit_hits := 0       ## quantos angulos precisaram ser cortados pelo limite
var ik := {}              ## membro -> {target, reached, error}

func build(path := "res://rig/provisional.json") -> void:
	data = JSON.parse_string(FileAccess.get_file_as_string(path))
	skeleton = Skeleton2D.new()
	skeleton.name = "Skeleton"
	add_child(skeleton)
	for b in data.bones:
		_add_bone(b.name, b.parent, Vector2(b.pos[0], b.pos[1]))
		info[b.name] = {"limit": b.limit, "sign": float(b.get("sign", 1)), "pos": Vector2(b.pos[0], b.pos[1]), "parent": b.parent}
	for bend in data.bends:
		for i in HELPERS:
			var s: float = bend.length + bend.tangent * lerpf(-1, 1, (i + 1.0) / (HELPERS + 1))
			_add_bone("%s_%d" % [bend.name, i], bend.upper, Vector2(0, s))
	for l in data.layers:
		if l.part.begins_with("@"):
			var f := FaceControls.new()
			f.which = l.part.substr(1)
			f.name = f.which.capitalize()
			add_child(f)
			if f.which == "face": face = f
			else: brows = f
		else:
			_add_layer(l)

func _add_bone(bname: String, parent: String, pos: Vector2) -> void:
	var b := Bone2D.new()
	b.name = bname
	b.set_autocalculate_length_and_angle(false)
	b.set_length(16)
	b.position = pos
	b.rest = Transform2D(0, pos)
	(skeleton if parent == "" else bones[parent]).add_child(b)
	bones[bname] = b
	rest_global[bname] = (Transform2D() if parent == "" else rest_global[parent]) * Transform2D(0, pos)

# ---------------------------------------------------------------- malhas

func _load_part(part: String) -> Dictionary:
	var svg := FileAccess.get_file_as_string("res://art/%s.svg" % part)
	var re := RegEx.create_from_string('viewBox="(-?\\d+) (-?\\d+) (\\d+) (\\d+)"')
	var m := re.search(svg)
	var img := Image.new()
	img.load_svg_from_string(svg, TEX_SCALE)
	img.fix_alpha_edges()
	img.generate_mipmaps()
	return {"img": img, "rect": Rect2(float(m.get_string(1)), float(m.get_string(2)), float(m.get_string(3)), float(m.get_string(4)))}

func _add_layer(l: Dictionary) -> void:
	var art := _load_part(l.part)
	var rect: Rect2 = art.rect
	var img: Image = art.img
	var origin: Vector2 = rest_global[l.bone].origin
	# grade regular cobrindo somente onde existe tinta
	var nx := int(ceil(rect.size.x / CELL))
	var ny := int(ceil(rect.size.y / CELL))
	var idx := {}
	var verts := PackedVector2Array()
	var uvs := PackedVector2Array()
	var tris := []
	for cy in ny:
		for cx in nx:
			var a := Vector2(cx, cy) * CELL
			var px := Rect2i(Rect2(a * TEX_SCALE, Vector2.ONE * CELL * TEX_SCALE).grow(2)).intersection(Rect2i(Vector2i.ZERO, img.get_size()))
			if px.size.x <= 0 or px.size.y <= 0 or img.get_region(px).is_invisible():
				continue
			var q := []
			for c in [Vector2i(cx, cy), Vector2i(cx + 1, cy), Vector2i(cx + 1, cy + 1), Vector2i(cx, cy + 1)]:
				if not idx.has(c):
					idx[c] = verts.size()
					var p := Vector2(c) * CELL
					uvs.append(p * TEX_SCALE)
					verts.append(p + rect.position + origin)
				q.append(idx[c])
			tris.append(PackedInt32Array([q[0], q[1], q[2]]))
			tris.append(PackedInt32Array([q[0], q[2], q[3]]))
	var poly := Polygon2D.new()
	poly.name = "%s_%s" % [l.part, l.bone]
	poly.texture = ImageTexture.create_from_image(img)
	poly.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	var sh: float = l.get("shade", 1.0)
	poly.color = Color(sh, sh * (0.96 if sh < 1.0 else 1.0), sh) if not l.part.ends_with("_ink") else Color.WHITE
	poly.polygon = verts
	poly.uv = uvs
	poly.polygons = tris
	add_child(poly)
	# pesos
	var w := {}
	for i in verts.size():
		var vw := _weights(l, verts[i] - origin)
		var total := 0.0
		for k in vw: total += vw[k]
		for k in vw:
			if vw[k] <= 0.0: continue
			if not w.has(k):
				var arr := PackedFloat32Array()
				arr.resize(verts.size())
				w[k] = arr
			w[k][i] = vw[k] / total
	poly.skeleton = poly.get_path_to(skeleton)
	for k in w:
		poly.add_bone(skeleton.get_path_to(bones[k]), w[k])
	# a caixa de descarte padrao ignora o esqueleto; fixa uma que cobre o palco
	RenderingServer.canvas_item_set_custom_rect(poly.get_canvas_item(), true, Rect2(-4000, -4000, 8000, 8000))
	layers.append({"part": l.part, "bone": l.bone, "node": poly, "verts": verts, "tris": tris, "weights": w})

func _weights(l: Dictionary, p: Vector2) -> Dictionary:
	match l.skin:
		"rigid":
			return {l.bone: 1.0}
		"hair":
			var h := smoothstep(-110.0, 10.0, p.y) * smoothstep(-20.0, -80.0, p.x)
			return {"head": 1.0 - h, "hair": h}
		"torso":
			var s := smoothstep(-20.0, -80.0, p.y)
			var c := smoothstep(-95.0, -160.0, p.y)
			return {"hips": 1.0 - s, "spine": s * (1.0 - c), "chest": s * c}
	# membros: 1) curva do cotovelo/joelho  2) extremidade
	var ch: Array = l.chain
	var bend: Dictionary
	for b in data.bends:
		if b.name == ch[1]: bend = b
	var names := [ch[0]]
	for i in HELPERS: names.append("%s_%d" % [bend.name, i])
	names.append(ch[2])
	var u := clampf((p.y - (bend.length - bend.tangent)) / (2.0 * bend.tangent), 0, 1) * (names.size() - 1)
	var k := mini(int(u), names.size() - 2)
	var out := {names[k]: 1.0 - (u - k), names[k + 1]: u - k}
	var e := 0.0
	var t := 0.0
	if l.skin == "leg":
		e = smoothstep(282.0, 306.0, p.y)
		t = smoothstep(12.0, 66.0, p.x) * e
	else:
		e = smoothstep(l.ends[0] - 14.0, l.ends[0] + 10.0, p.y)
		t = smoothstep(l.ends[1] - 12.0, l.ends[1] + 14.0, p.y)
	if e > 0.0:
		for n in out: out[n] *= 1.0 - e
		out[ch[3]] = e - t
		out[ch[4]] = t
	return out

# ---------------------------------------------------------------- pose

## Aplica angulo anatomico (graus) respeitando o limite do osso.
func set_angle(bname: String, deg: float) -> void:
	var i: Dictionary = info[bname]
	var c := clampf(deg, i.limit[0], i.limit[1])
	if absf(c - deg) > 0.01:
		limit_hits += 1
		onde[bname] = roundf(deg)
	angles[bname] = c
	bones[bname].rotation = deg_to_rad(c) * i.sign

## IK analitica de dois ossos. `bend_sign` = sentido em que a articulacao dobra.
func solve_ik(limb: String, upper: String, lower: String, target: Vector2, bend_sign: float) -> void:
	var root := global_bone(info[upper].parent)
	var o := root * (info[upper].pos as Vector2)
	var l1: float = info[lower].pos.length()
	var tip: String = ("foot" if upper.begins_with("thigh") else "hand") + upper.substr(upper.find("_"))
	var l2: float = info[tip].pos.length()
	var d := target - o
	var dist := clampf(d.length(), absf(l1 - l2) + 1.0, l1 + l2 - 0.01)
	var h := acos(clampf((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1))
	var flex := PI - acos(clampf((l1 * l1 + l2 * l2 - dist * dist) / (2 * l1 * l2), -1, 1))
	var up := atan2(-d.x, d.y) - bend_sign * h
	set_angle(upper, rad_to_deg(wrapf(up - root.get_rotation(), -PI, PI)) * info[upper].sign)
	set_angle(lower, rad_to_deg(flex))
	var reached := global_bone(lower) * (info[tip].pos as Vector2)
	ik[limb] = {"target": target, "reached": reached, "error": reached.distance_to(target)}

func global_bone(bname: String) -> Transform2D:
	var t := Transform2D()
	var b: Node = bones[bname]
	while b is Bone2D:
		t = b.transform * t
		b = b.get_parent()
	return t

func apply(p: Dictionary) -> void:
	limit_hits = 0
	bones.hips.position = p.hips_pos
	for n in ["hips", "spine", "chest", "neck", "head", "hair"]:
		set_angle(n, p[n])
	for s in ["near", "far"]:
		var f: Dictionary = p["foot_" + s]
		solve_ik("leg_" + s, "thigh_" + s, "shin_" + s, f.ankle, 1.0)
		set_angle("foot_" + s, rad_to_deg(wrapf(deg_to_rad(f.pitch) - global_bone("shin_" + s).get_rotation(), -PI, PI)))
		set_angle("toe_" + s, -maxf(f.pitch, 0) if f.toe_flat else f.toe)
		var a: Dictionary = p["arm_" + s]
		var shoulder: Vector2 = global_bone("chest") * (info["arm_" + s].pos as Vector2)
		solve_ik("arm_" + s, "arm_" + s, "fore_" + s, shoulder + Vector2.DOWN.rotated(-deg_to_rad(a.angle)) * a.reach, -1.0)
		set_angle("hand_" + s, a.hand)
		set_angle("fing_" + s, a.fingers)
	for b in data.bends: _curve(b)
	var h := global_bone("head")
	for f in [face, brows]:
		f.transform = h
		f.set_pose(p.face)

## Distribui a dobra por um arco: cada osso auxiliar gira so' uma fracao, entao
## a malha curva em vez de quebrar ou afinar na articulacao.
func _curve(b: Dictionary) -> void:
	var phi: float = bones[b.lower].rotation
	var T: float = b.tangent
	var a := absf(phi)
	var side := -signf(phi)
	for i in HELPERS:
		var u := (i + 1.0) / (HELPERS + 1)
		var p := Vector2(0, b.length + T * lerpf(-1, 1, u))
		if a > 0.001:
			var r := T / tan(a / 2)
			p = Vector2(side * r * (1 - cos(a * u)), b.length - T + r * sin(a * u))
			p -= Vector2(side, 0).rotated(phi * u) * b.bulge * sin(PI * u) * minf(a, 1.6)
		var n: Bone2D = bones["%s_%d" % [b.name, i]]
		n.position = p
		n.rotation = phi * u

# ---------------------------------------------------------------- medicao

## Mesma conta de skinning da GPU, na CPU, para o validador poder medir a malha.
func deformed(l: Dictionary) -> PackedVector2Array:
	var out := PackedVector2Array()
	out.resize(l.verts.size())
	for k in l.weights:
		var m: Transform2D = global_bone(k) * (rest_global[k] as Transform2D).affine_inverse()
		var w: PackedFloat32Array = l.weights[k]
		for i in out.size():
			if w[i] > 0.0: out[i] += (m * l.verts[i]) * w[i]
	return out
