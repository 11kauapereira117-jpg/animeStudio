class_name Pecas
extends Traco
## Coisas vivas. `k` guarda os controles; tudo e' funcao do tempo, para render em partes.
var tipo := ""
var k := {}
func _init(q := "", d := {}) -> void: tipo = q; k = d; vivo = true
func _draw() -> void: call("_" + tipo)
func g(n: String, d: float = 0.0) -> float: return k.get(n, d)

func _banco() -> void:
	var fl := g("flex")   # assento cede sob o peso
	var q := g("quebra")
	for x in [-330, 330]:
		var a := q * (1.1 if x > 0 else -.9)
		var o := Vector2(x, 0)
		membro(PackedVector2Array([o + Vector2(-30, 0).rotated(a), o + Vector2(-20, -150).rotated(a), o + Vector2(-52, -330).rotated(a)]), 16, Color("3f4570"))
		membro(PackedVector2Array([o + Vector2(44, 0).rotated(a), o + Vector2(38, -150).rotated(a), o + Vector2(-20, -150).rotated(a)]), 16, Color("3f4570"))
	var c := Color("b8754f")
	for i in 5:
		var y: float = [-318, -272, -226, -158, -146][i]; var cor := c.lightened(.1 if i % 2 == 0 else 0.0)
		if q <= 0:
			var p := PackedVector2Array(); var r := PackedVector2Array()
			for j in 13:
				var u := j / 6.0 - 1; p.append(Vector2(u * 430, y + fl * (1 - u * u) * (1.0 if i > 2 else .25))); r.append(p[j] + Vector2(0, 34))
			r.reverse(); p.append_array(r); forma(p, cor)
		else:       # cada tabua parte ao meio e voa com gravidade, bate e assenta
			for s in [-1, 1]:
				var tq := g("tq"); var id := i * 2 + (0 if s < 0 else 1)
				var v := Vector2(s * (160 + 420 * rnd(id, 61)) * (1.0 if s > 0 else .22), -900 - 900 * rnd(id, 62)); var y0 := y; var gr := 2900.0
				var tc := (-v.y + sqrt(v.y * v.y - 2 * gr * y0)) / gr
				var u := minf(tq, tc); var pos := Vector2(s * 210 + v.x * u, y0 + v.y * u + gr * u * u / 2)
				if tq > tc:
					var e := minf((tq - tc) / .32, 1.0); pos = Vector2(s * 210 + v.x * tc + s * 70 * e, -90 * sin(PI * e) - 6)
				var ang := lerpf(s * 9 * rnd(id, 63) * tq, s * .12 * (rnd(id, 64) - .5), smoothstep(tc, tc + .3, tq))
				if g("pilha") > 0: pos = Vector2(pos.x * .34, -8 - 25 * i); ang = s * (.1 + .32 * rnd(id, 66)) * (1 if i % 2 == 0 else -1)
				draw_set_transform(pos, ang); ret(-200, -34, 400, 34, cor); forma(PackedVector2Array([Vector2(-s * 200, -34), Vector2(-s * 236, -24), Vector2(-s * 206, -16), Vector2(-s * 228, -6), Vector2(-s * 200, 0)]), Color("e7b483"), 3)
				draw_set_transform(Vector2.ZERO)

func _cao() -> void:      # vira-lata caramelo
	var c := Color("d99548"); var e := Color("b8733a"); var susto := g("susto"); var y := -g("pulo")
	var s := g("senta"); var rab := sin(t * g("rabo", 9.0)) * 26
	var qd := Vector2(-74, y - 118 + s * 62); var pt := Vector2(62, y - 150 - 6 * susto)
	membro(PackedVector2Array([qd + Vector2(-26, -8), qd + Vector2(-78, -40 - rab * .4), qd + Vector2(-92 + rab * .5, -92)]), 15, c)
	for l in [[qd + Vector2(18, 6), -44.0, e], [pt + Vector2(18, 14), 70.0, e], [qd, -80.0, c], [pt, 48.0, c]]:
		var pe := Vector2(l[1], y - 9 if y < -1 else -9.0); var jo: Vector2 = l[0].lerp(pe, .55) + Vector2(-16 if l[1] < 0 else 6, 0)
		membro(PackedVector2Array([l[0], jo, pe, pe + Vector2(15, 0)]), 20, l[2])
	membro(PackedVector2Array([qd, qd.lerp(pt, .5) + Vector2(0, 6), pt]), 78, c)
	draw_circle(qd.lerp(pt, .6) + Vector2(6, 26), 24, Color("f3d3a0"))
	var h := pt + Vector2(44 + g("olha") * 10, -84 - 14 * susto + 4 * sin(t * 3)); var a := g("cab") * .5 + .06 * sin(t * 2.3)
	membro(PackedVector2Array([pt + Vector2(8, -14), h + Vector2(-14, 24)]), 44, c)
	ret(pt.x - 12, pt.y - 48, 50, 16, Color("c93a4b"), 4, 6)
	draw_set_transform(h, a)
	bola(Vector2(-34, -30 - 26 * susto), Vector2(17, 36), e, 5, -.5 + 1.0 * (1 - susto) * -.9)
	bola(Vector2.ZERO, Vector2(52, 46), c); bola(Vector2(48, 14), Vector2(34, 23), Color("f3d3a0"))
	bola(Vector2(76, 4), Vector2(12, 9), Color("3a2a33"), 3)
	draw_line(Vector2(40, 26), Vector2(66, 25), INK, 4)
	if susto > .4: bola(Vector2(52, 34), Vector2(14, 12 * susto), Color("8c3040"), 4)
	bola(Vector2(12, -30 - 26 * susto), Vector2(15, 33), e, 5, .5 + .9 * (1 - susto))
	var ab := 0.12 if g("dorme") > .5 or fposmod(t + .7, 2.3) < .1 else 1.0 + .3 * susto
	for o in [Vector2(4, -8), Vector2(34, -10)]:
		if ab < .3: draw_arc(o, 9, .2, PI - .2, 8, INK, 4)
		else: bola(o, Vector2(9, 11) * ab, Color("fffdf8"), 3); draw_circle(o + Vector2(2 + 4 * g("olha"), -4 * g("cab")), 6, INK)
	draw_set_transform(Vector2.ZERO)

func _pombos() -> void:   # comem, levam susto e voam
	for i in int(g("n", 5)):
		var p := Vector2(g("x") + i * g("passo", 95) + 30 * rnd(i, 71), 0); var u := t - g("voa", 99.0) - .09 * rnd(i, 72)
		var bate := 0.0; var s := 1.0 if rnd(i, 73) > .5 else -1.0
		if u > 0: p += Vector2((500 + 300 * rnd(i, 74)) * s * u, -900 * u - 500 * u * u); bate = sin(t * 42 + i)
		var c := Color("8f93b5").lerp(Color("c9c3d8"), rnd(i, 75)); var bic := 0.0 if u > 0 else maxf(0, sin(t * 7 + i * 2)) * 26
		draw_set_transform(p, 0, Vector2(s, 1) * g("tam", 1))
		if u <= 0: draw_line(Vector2(0, -16), Vector2(0, 0), Color("e08a6b"), 5); draw_line(Vector2(12, -16), Vector2(12, 0), Color("e08a6b"), 5)
		bola(Vector2(0, -34), Vector2(36, 21), c, 4, -.2); bola(Vector2(34, -62 + bic), Vector2(15, 15), c.darkened(.2), 4)
		forma(PackedVector2Array([Vector2(47, -66 + bic), Vector2(62, -60 + bic), Vector2(47, -56 + bic)]), Color("e9b04a"), 3)
		draw_circle(Vector2(38, -65 + bic), 3.5, INK)
		if u > 0: forma(PackedVector2Array([Vector2(-14, -42), Vector2(18, -42), Vector2(-24, -42 - 78 * bate)]), c.lightened(.15), 4)
		draw_set_transform(Vector2.ZERO)

func _onibus() -> void:   # frente em x=0, corpo para a esquerda
	var am := g("amassa"); var az := Color("3f8fbf"); var cr := Color("f4ead2"); var bal := g("balanco")
	var L := 1750.0
	draw_set_transform(Vector2.ZERO, bal * .012)
	var fr := PackedVector2Array([Vector2(-L, -900), Vector2(-60, -900), Vector2(-14, -850), Vector2(-6 - am * 6, -640), Vector2(-am * 62, -470), Vector2(-am * 74, -360), Vector2(-am * 30, -220), Vector2(0, -90), Vector2(-L, -90)])
	forma(fr, cr, 6)
	forma(PackedVector2Array([Vector2(-L, -420), Vector2(-am * 70, -420), Vector2(-am * 74, -360), Vector2(-am * 46, -280), Vector2(-L, -280)]), az, 4)
	draw_line(Vector2(-L, -250), Vector2(-am * 34, -250), Color("e9b04a"), 14)
	ret(-200, -884, 170, 62, Color("26233a"), 4, 8); texto("321 CENTRO", Vector2(-115, -842), 27, Color("ffb52e"))
	forma(PackedVector2Array([Vector2(-150, -800), Vector2(-32, -800), Vector2(-18 - am * 8, -560), Vector2(-150, -560)]), Color("a9d8e4"))   # para-brisa lateral
	draw_line(Vector2(-126, -580), Vector2(-60, -790), Color(1, 1, 1, .6), 14)
	if am > .1:       # vidro trinca e lata enruga no ponto do contato
		for i in 6: draw_line(Vector2(-50, -580), Vector2(-50, -580) + Vector2.from_angle(-1.2 - i * .42) * (50 + 90 * rnd(i, 81)) * am, Color("fffdf8"), 3)
		for i in 5: draw_polyline(PackedVector2Array([Vector2(-am * 70, -470 + i * 48), Vector2(-am * 105 - 14 * i % 3, -455 + i * 48), Vector2(-am * 140, -474 + i * 48)]), INK, 4)
	ret(-420, -800, 210, 660, Color("cfe3e3"), 5, 12); draw_line(Vector2(-315, -800), Vector2(-315, -140), INK, 5)
	var j := g("tranco")
	for i in 5:
		var x := -690 - i * 250.0; ret(x, -800, 215, 230, Color("8fc6d6"), 5, 16)
		var pele: Color = [Color("8d5a3f"), Color("f0b98d"), Color("c98a62")][i % 3]; var q := Vector2(x + 100 + j * 44, -640 + 26 * absf(j) + 5 * sin(t * 6 + i))
		ret(q.x - 46, q.y + 34, 92, 36, [Color("e06f8b"), Color("7c9a54"), Color("e9b04a")][(i + 1) % 3], 4, 14); bola(q, Vector2(38, 44), pele, 4)
		draw_arc(q + Vector2(-2, -6), 37, PI, TAU, 14, [Color("2a1d22"), Color("9a5a34"), Color("77727c")][i % 3], 24)
		for o in [4, 25]: bola(q + Vector2(o, -2), Vector2(7, 9 + 5 * absf(j)), Color.WHITE, 2.5); draw_circle(q + Vector2(o + 2, -1), 4, INK)
		if absf(j) > .25: bola(q + Vector2(15, 22), Vector2(9, 11), Color("7b2c3b"), 3)
		else: draw_line(q + Vector2(8, 22), q + Vector2(24, 20), INK, 4)
		draw_line(Vector2(x + 20, -590), Vector2(x + 90, -785), Color(1, 1, 1, .35), 12)
	for w in [-560, -1400]:
		draw_circle(Vector2(w, -96), 118, INK); draw_circle(Vector2(w, -92), 92, Color("37323f")); draw_circle(Vector2(w, -92), 48, Color("b9bccb"))
		for i in 5: draw_circle(Vector2(w, -92) + Vector2.from_angle(g("roda") + i * TAU / 5) * 30, 8, INK)
	ret(-64 - am * 24, -330 , 58, 62, Color("fff2b0"), 5, 16); ret(-150, -160, 168 - am * 20, 56, Color("55526a"), 5, 14)
	ret(-8, -770, 40, 110, Color("55526a"), 5, 10)
	draw_set_transform(Vector2.ZERO)

func _maquina() -> void:   # maquininha: a piada precisa ser lida em meio segundo
	var s := g("s", 1); draw_set_transform(Vector2.ZERO, g("ang"), Vector2(s, s))
	ret(-62, -110, 124, 210, Color("ffd23f"), 5, 18); ret(-48, -94, 96, 74, Color("dff5e1"), 4, 6)
	texto("PASSAGEM", Vector2(0, -70), 17, INK); texto("R$ 5,50", Vector2(0, -38), 23, Color("c02f45"))
	for i in 9: ret(-44 + (i % 3) * 32, -8 + (i / 3) * 24, 24, 17, Color("fff6d8"), 2.5, 5)
	ret(-44, 66, 38, 20, Color("e4574f"), 2.5, 5); ret(4, 66, 38, 20, Color("58b368"), 2.5, 5)
	if g("papel") > 0: forma(PackedVector2Array([Vector2(-38, -110), Vector2(38, -110), Vector2(38, -110 - 90 * g("papel")), Vector2(-38, -110 - 90 * g("papel"))]), Color.WHITE, 3)
	draw_set_transform(Vector2.ZERO)

func _estrela() -> void:  # personagem: corpo macio, cauda de luz, rosto proprio
	var r := 120.0; var sq := g("sq", 1.0); var gi := g("gira"); var br := .5 + .5 * sin(t * 6)
	for i in 5: draw_circle(Vector2.ZERO, r * (1.25 + i * .28 + .06 * br), Color(1, .85, .4, .075))
	for i in 16:      # raios
		var a := i * TAU / 16 + t * .5; var l := r * (1.55 + .22 * sin(t * 7 + i * 2)); draw_line(Vector2.from_angle(a) * r * 1.3, Vector2.from_angle(a) * l, Color(1, .95, .7, .55), 6)
	var p := PackedVector2Array()
	for i in 100:
		var a := i * TAU / 100 - PI / 2 + gi; var c := pow(.5 + .5 * cos((a - gi + PI / 2) * 5), 1.5); var q := Vector2.from_angle(a) * r * (.68 + .46 * c + .02 * sin(t * 5 + i)); p.append(Vector2(q.x / sqrt(sq), q.y * sq))
	forma(p, Color("ffd75a"), 7)
	var p2 := PackedVector2Array(); for q in p: p2.append(q * .76 + Vector2(-10, -14))
	draw_colored_polygon(p2, Color("fff0a8"))
	if g("rosto") > 0:
		var pis := fposmod(t + .35, 1.4) < .12
		for x in [-24, 34]:
			if pis: draw_arc(Vector2(x, 0), 13, .2, PI - .2, 10, INK, 6)
			else: bola(Vector2(x, -6), Vector2(14, 20), INK, 0); draw_circle(Vector2(x + 5 * g("olha"), -14), 6.5, Color.WHITE)
		draw_line(Vector2(-40, -36), Vector2(-14, -46 - 6 * g("duv")), INK, 6); draw_line(Vector2(22, -48 - 14 * g("duv")), Vector2(48, -40 - 8 * g("duv")), INK, 6)
		var m := g("fala"); bola(Vector2(6, 28), Vector2(13 - 3 * m, 4 + 15 * m), Color("8c3040"), 5)
		for x in [-48, 60]: draw_circle(Vector2(x, 18), 11, Color("ff9f6b", .7))

func _brilhos() -> void:  # particulas: rastro (de->ate), faiscas do impacto ou poeira
	var n := int(g("n", 60)); var u := t - g("t0")
	if u < 0: return
	for i in n:
		var a := rnd(i, 91); var b := rnd(i, 92); var c := rnd(i, 93)
		match k.modo:
			"impacto":
				var vida := .5 + .9 * a; if u > vida: continue
				var d := Vector2.from_angle(-PI * b) * (500 + 1500 * c); var p := d * (1 - exp(-3.2 * u)) / 3.2 + Vector2(0, 900 * u * u); p.y = minf(p.y, 0)
				var s := 26 * (1 - u / vida); _faisca(p, s * (.5 + a), Color("ffe27a").lerp(Color("ff8a5c"), c))
			"poeira":
				var vida := .9 + .9 * a; if u > vida: continue
				var s := (b - .5) * 2; var p := Vector2(s * (260 + 700 * c) * (1 - exp(-2.6 * u)), -(60 + 190 * a) * u * 1.3 - 20)
				draw_circle(p, (50 + 90 * c) * (.5 + u), Color(k.get("cor", Color("d9b7a0")), .42 * (1 - u / vida)))
			"flutua":
				var y := fposmod(a * 1500 - t * (60 + 130 * b), 1500); _faisca(Vector2((c - .5) * g("larg", 1600) + 40 * sin(t * 2 + i), -y), (5 + 9 * b) * absf(sin(t * 3 + i)), Color("ffe9a0"))
			"pista":
				var vida := .25 + .3 * a; var ff := fposmod(t + a, vida); if t > g("ate", 99): continue
				var p := Vector2(-500 * ff * (.4 + b), -260 * ff * c + 500 * ff * ff); _faisca(p, 15 * (1 - ff / vida), Color("ffb347"))
func _faisca(p: Vector2, s: float, c: Color) -> void:
	if s < .5: return
	var q := PackedVector2Array(); for i in 8: q.append(p + Vector2.from_angle(i * PI / 4) * (s if i % 2 == 0 else s * .32))
	draw_colored_polygon(q, c)

func _rastro() -> void:   # cauda da estrela: fita que afina, com faiscas soltas
	var a: Vector2 = k.a; var b: Vector2 = k.b; var u := clampf((t - g("t0")) / g("dur", 1), 0, 1); if u <= 0 or g("some") >= 1: return
	var al := 1 - g("some"); var p := a.lerp(b, u); var d := (a - p); var L := minf(d.length(), 1500); d = d.normalized() if L > 1 else Vector2.UP; var n := d.orthogonal()
	for w in [[110.0, .12], [66.0, .28], [30.0, .75]]:
		var c := Color(1, .82, .4, w[1] * al); var z := Color(1, .5, .55, 0)
		draw_polygon(PackedVector2Array([p + n * w[0], p - n * w[0], p + d * L]), PackedColorArray([c, c, z]))
	for i in 70:
		var r := rnd(i, 95); var ps := p + d * L * r + n * (rnd(i, 96) - .5) * (60 + 280 * r) + Vector2(0, 40 * r); _faisca(ps, (24 * (1 - r) + 4) * absf(sin(t * 11 + i)), Color("fff0a8", al))

func _aereo() -> void:    # heroi, cachorro, carro e gente vistos de cima
	var cx := -1700 + 1150 * t; draw_colored_polygon(PackedVector2Array([Vector2(cx + 150, 1270), Vector2(cx + 700, 1120), Vector2(cx + 700, 1420)]), Color(1, .9, .6, .22))
	ret(cx - 130, 1190, 290, 150, Color("e4574f"), 6, 40); ret(cx - 60, 1206, 130, 118, Color("8fc6d6"), 5, 24)
	draw_circle(Vector2.ZERO, 330, Color(1, .85, .5, .10)); draw_circle(Vector2.ZERO, 250, Color(1, .85, .5, .13))
	for i in 4: ret(-150, -50 + i * 26, 300, 21, Color("b8754f").lightened(.1 * (i % 2)), 4)
	var re := 3 * sin(t * 3); forma(PackedVector2Array([Vector2(-70, -46 - re), Vector2(80, -58), Vector2(150, -20), Vector2(140, 46), Vector2(20, 66 + re), Vector2(-66, 44)]), Color("c93a4b"), 5)
	for bz in [[-1, 50.0], [1, -20.0]]: membro(PackedVector2Array([Vector2(-50, bz[0] * 44), Vector2(10, bz[0] * 84), Vector2(-84, bz[0] * 40)]), 24, Color("2f9e95"))
	membro(PackedVector2Array([Vector2(130, -16), Vector2(196, -20)]), 26, Color("4a4468")); membro(PackedVector2Array([Vector2(130, 22), Vector2(202, 30 + 6 * sin(t * 5))]), 26, Color("4a4468"))
	for y in [-20, 30]: ret(196, y - 17, 40, 32, Color("f0b23c"), 4, 12)
	bola(Vector2(-108, 0), Vector2(46, 42), Color("3a2a3c")); draw_circle(Vector2(-92, 0), 30, Color("f0b98d")); draw_line(Vector2(-94, -29), Vector2(-94, 29), Color("c93a4b"), 17)
	for y in [-13, 13]: draw_arc(Vector2(-94, y), 7, -PI / 2, PI / 2, 8, INK, 4)
	draw_circle(Vector2(-76, 0), 4, Color("d9946c")); draw_line(Vector2(-68, -6), Vector2(-68, 6), INK, 3)
	for q in 5: draw_circle(Vector2(-122 + 3 * (q % 2), -26 + q * 13), 15, Color("3a2a3c"))
	var a := t * 3.4 - 2.4; var c := Vector2(20, 200) + Vector2.from_angle(a) * 52     # cachorro da^ voltas antes de deitar
	draw_set_transform(c, a + PI / 2); bola(Vector2.ZERO, Vector2(54, 25), Color("d99548")); bola(Vector2(58, 0), Vector2(25, 21), Color("d99548")); draw_line(Vector2(-52, 0), Vector2(-88, 16 * sin(t * 14)), Color("d99548"), 11); draw_set_transform(Vector2.ZERO)
	for i in 3:
		var p := Vector2(-900 + 130 * t + i * 90, -930 - 40 * i); bola(p, Vector2(24, 36), [Color("e06f8b"), Color("7c9a54"), Color("c9deec")][i], 5); draw_circle(p, 20, INK)
	for i in 20: draw_circle(Vector2(fposmod(rnd(i, 98) * 2400 + 190 * t, 2400) - 1200, rnd(i, 99) * 2000 - 1000 + 40 * sin(t * 3 + i)), 7, Color("d8a05a"))

func _varal() -> void:
	for l in [[-1500, 1500, g("alt", -700)]]:
		var p := PackedVector2Array(); for i in 25: p.append(Vector2(lerpf(l[0], l[1], i / 24.0), l[2] + 60 * sin(PI * fposmod(i / 8.0, 1)))); 
		draw_polyline(p, INK, 6)
		for i in 9:
			var q := p[1 + i * 2 + i / 3]; var s := .25 * sin(t * 4 + i); draw_set_transform(q, s); ret(-34, 0, 68, 88, Color.from_hsv(rnd(i, 97), .35, .8), 5); draw_set_transform(Vector2.ZERO)
