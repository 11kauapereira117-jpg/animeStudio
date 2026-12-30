class_name Mundo
extends Traco
## Cenarios parados: noite (telhados, praca), tarde (rua) e praca vista de cima.
var tipo := ""
var noite := true
func _draw() -> void: call("_" + tipo)

func _ceu() -> void:
	var a := Color("1b1f4b") if noite else Color("f08a5d"); var b := Color("6a4c93") if noite else Color("ffd9a0")
	draw_polygon(PackedVector2Array([Vector2(-3000, -3600), Vector2(3000, -3600), Vector2(3000, 500), Vector2(-3000, 500)]), PackedColorArray([a, a, b, b]))
	if noite:
		for i in 170: draw_circle(Vector2(rnd(i) * 3600 - 1800, -3000 + rnd(i, 1) * 2500), 1.5 + 3 * pow(rnd(i, 2), 3), Color(1, .96, .85, .35 + .6 * rnd(i, 3)))
		draw_circle(Vector2(300, -1560), 150, Color(1, .95, .8, .08)); draw_circle(Vector2(300, -1560), 120, Color(1, .95, .8, .1))
		draw_circle(Vector2(300, -1560), 92, Color("fdf0cf"))
		for c in [[270, -1590, 17], [335, -1535, 24], [290, -1515, 10]]: draw_circle(Vector2(c[0], c[1]), c[2], Color("ead7ae"))
	else:
		draw_circle(Vector2(230, -1000), 190, Color(1, .95, .75, .25)); draw_circle(Vector2(230, -1000), 130, Color("fff0c2"))
	for i in 8:
		var p := Vector2(rnd(i, 7) * 3200 - 1600, -1900 + rnd(i, 8) * 1100)
		for j in 5: draw_circle(p + Vector2(j * 58, -20 * sin(j * 1.1)), 34 + 18 * sin(j * .9), Color(.55, .45, .75, .22) if noite else Color(1, .88, .75, .55))

func _longe() -> void:
	for i in 34:
		var x := -2600 + i * 155.0; var h := 480 + 520 * rnd(i, 4)
		var c := Color("2f2d63").lerp(Color("45407c"), rnd(i, 5)) if noite else Color("d98f72").lerp(Color("e7ab84"), rnd(i, 5))
		draw_rect(Rect2(x, -h, 170, h + 300), c)
		if rnd(i, 6) > .6: draw_line(Vector2(x + 80, -h), Vector2(x + 80, -h - 90), c, 6)
		for k in int(h / 62):
			for j in 4:
				if rnd(i * 50 + k * 5 + j, 9) > .58: draw_rect(Rect2(x + 20 + j * 36, -h + 28 + k * 58, 17, 25), Color("ffd27a", .75) if noite else Color("fbe3b8", .55))

func _medio() -> void:
	for i in 17:
		var x := -2300 + i * 270.0; var h := 640 + 440 * rnd(i, 14)
		var c: Color = [Color("4a4a8c"), Color("5a4585"), Color("3f5588"), Color("694a80")][i % 4] if noite else [Color("e2a06c"), Color("c9776a"), Color("dcb77d"), Color("a9727c")][i % 4]
		ret(x, -h, 262, h + 200, c, 4); ret(x - 8, -h - 22, 278, 30, c.lightened(.12), 4)
		if i % 3 == 0:   # caixa d'agua
			ret(x + 80, -h - 122, 96, 80, Color("5d7fb5") if noite else Color("5b9bd0"), 4, 14); draw_line(Vector2(x + 92, -h - 44), Vector2(x + 92, -h - 20), INK, 6); draw_line(Vector2(x + 164, -h - 44), Vector2(x + 164, -h - 20), INK, 6)
		for k in int(h / 125):
			for j in 3:
				var on := rnd(i * 40 + k * 3 + j, 12) > .5
				ret(x + 26 + j * 78, -h + 44 + k * 122, 50, 72, (Color("ffcf70") if on else Color("2c2d5c")) if noite else (Color("7fb6c9") if on else Color("f6e6c4")), 3)
				if on and rnd(i + k * 9 + j, 13) > .6: draw_circle(Vector2(x + 51 + j * 78, -h + 92 + k * 122), 13, INK if noite else Color("51627a")); 

func _telhados() -> void:   # plano A: beiral corrido com um vao para o salto
	for r in [[-1500, 1560], [2350, 2700]]:
		var x: float = r[0]; var w: float = r[1] - r[0] if r[0] < 0 else 2600
		ret(x, 8, w, 1400, Color("7b5a86"), 5); ret(x - 24, 0, w + 48, 46, Color("b88a9a"), 5)
		for i in int(w / 120): draw_line(Vector2(x + i * 120, 46), Vector2(x + i * 120 + 0, 74), Color("5d4170"), 5)
		for k in 4:
			for j in int(w / 190): ret(x + 50 + j * 190, 150 + k * 240, 96, 140, Color("ffcf70") if rnd(k * 9 + j, r[0]) > .45 else Color("38315f"), 4)
	for x in [-800, 300, 1150, 2560, 3400]:
		membro(PackedVector2Array([Vector2(x, 0), Vector2(x, -330)]), 10, Color("8b8fae"))
		for k in 4: membro(PackedVector2Array([Vector2(x - 90 + k * 14, -320 + k * 52), Vector2(x + 90 - k * 14, -320 + k * 52)]), 5, Color("8b8fae"))
	for x in [-300, 780, 3000]: ret(x, -120, 150, 122, Color("8a6791"), 5); ret(x - 12, -140, 174, 26, Color("a57fa4"), 5)

func _praca() -> void:
	draw_rect(Rect2(-3000, -40, 6000, 900), Color("6f6a9a"))
	for i in 60:   # calcada em ondas (pedra portuguesa)
		var p := PackedVector2Array()
		for j in 26: p.append(Vector2(-2600 + i * 0 + j * 210, 0))
	for k in 6:
		var y := 8 + k * k * 13 + k * 24.0
		var p := PackedVector2Array(); var q := PackedVector2Array()
		for j in 90:
			var x := -2600 + j * 58.0; p.append(Vector2(x, y + sin(x / (120.0 + k * 20)) * (6 + k * 4))); q.append(Vector2(x, y + 9 + k * 5 + sin(x / (120.0 + k * 20)) * (6 + k * 4)))
		q.reverse(); p.append_array(q); draw_colored_polygon(p, Color("55507f"))
	draw_line(Vector2(-3000, -40), Vector2(3000, -40), INK, 5)
	for x in [-1150, 620, 1300]: _arvore(x, 1.0 + .2 * rnd(x))
	_coreto(-1720)
	_poste(-560)
func _poste(x: float) -> void:
	membro(PackedVector2Array([Vector2(x, -30), Vector2(x, -930)]), 20, Color("3b3d63")); ret(x - 34, -62, 68, 40, Color("3b3d63"), 5)
	membro(PackedVector2Array([Vector2(x, -930), Vector2(x + 30, -985), Vector2(x + 90, -985)]), 12, Color("3b3d63"))
	forma(PackedVector2Array([Vector2(x + 56, -975), Vector2(x + 124, -975), Vector2(x + 146, -925), Vector2(x + 34, -925)]), Color("ffe6a0"))
func _arvore(x: float, k: float) -> void:
	membro(PackedVector2Array([Vector2(x, -30), Vector2(x + 8, -240 * k), Vector2(x - 14, -430 * k)]), 50 * k, Color("6b4a55") if noite else Color("8a5a48"))
	membro(PackedVector2Array([Vector2(x + 6, -260 * k), Vector2(x + 100 * k, -420 * k)]), 24 * k, Color("6b4a55") if noite else Color("8a5a48"))
	var g := Color("3f7a70") if noite else Color("7f9a4b")
	var b := [[-120, -480, 110], [110, -500, 120], [-40, -620, 140], [70, -660, 110], [-150, -590, 90], [170, -590, 80], [0, -480, 100]]
	for c in b: draw_circle(Vector2(x + c[0] * k, c[1] * k), c[2] * k + 6, INK)
	for c in b: draw_circle(Vector2(x + c[0] * k, c[1] * k), c[2] * k, g)
	for c in b: draw_arc(Vector2(x + c[0] * k, c[1] * k), c[2] * k * .72, 3.5, 5.0, 12, g.lightened(.22), 9)
func _coreto(x: float) -> void:
	ret(x - 230, -110, 460, 80, Color("8a7fb5")); 
	for i in 5: membro(PackedVector2Array([Vector2(x - 200 + i * 100, -110), Vector2(x - 200 + i * 100, -480)]), 13, Color("d8cbe6"))
	forma(PackedVector2Array([Vector2(x - 280, -480), Vector2(x + 280, -480), Vector2(x, -680)]), Color("b5566b"))

func _rua() -> void:
	var lojas := [["PADARIA", "e8b04a", "c9485b"], ["CHAVEIRO", "6da39a", "f0c75e"], ["PASTEL", "d96c5f", "fff1cf"], ["ARMARINHO", "8c7fb8", "f7a8b5"]]
	for i in 9:
		var x := -2300 + i * 560.0; var l: Array = lojas[i % 4]
		ret(x, -1130, 552, 1080, Color(l[1]).lerp(Color("f0c9a0"), .35)); ret(x - 6, -1160, 564, 40, Color(l[1]).lightened(.2))
		for j in 3:
			ret(x + 50 + j * 168, -1070, 110, 170, Color("6f9fb5")); draw_line(Vector2(x + 105 + j * 168, -1070), Vector2(x + 105 + j * 168, -900), INK, 4)
			ret(x + 42 + j * 168, -896, 126, 18, Color("fff1d6"), 4)
			if (i + j) % 3 == 0:
				for q in 4: draw_circle(Vector2(x + 60 + j * 168 + q * 30, -912), 20, Color("5f8f4f"))
		ret(x + 26, -800, 500, 110, Color(l[2])); texto(l[0], Vector2(x + 276, -720), 74, INK)
		var n := 10
		for j in n: forma(PackedVector2Array([Vector2(x + 26 + j * 50, -690), Vector2(x + 76 + j * 50, -690), Vector2(x + 72 + j * 52, -590), Vector2(x + 20 + j * 52, -590)]), Color(l[2]) if j % 2 == 0 else Color("fff6e6"), 3.5)
		ret(x + 40, -560, 300, 380, Color("f7d793") ); ret(x + 372, -560, 136, 510, Color("7a4e44")); draw_circle(Vector2(x + 394, -300), 9, Color("f6c445"))
		for j in 9: ret(x + 56 + (j % 3) * 92, -520 + (j / 3) * 118, 70, 74, Color.from_hsv(rnd(i * 9 + j) * .16 + .02, .5, .9), 3, 14)
	draw_rect(Rect2(-3000, -52, 6000, 52), Color("d8b594")); draw_line(Vector2(-3000, -52), Vector2(3000, -52), INK, 4)
	draw_rect(Rect2(-3000, -14, 6000, 20), Color("b58f78"))
	draw_rect(Rect2(-3000, 4, 6000, 1200), Color("6d5f70")); draw_line(Vector2(-3000, 4), Vector2(3000, 4), INK, 5)
	for i in 24: forma(PackedVector2Array([Vector2(-2600 + i * 260, 190), Vector2(-2460 + i * 260, 190), Vector2(-2475 + i * 260, 214), Vector2(-2625 + i * 260, 214)]), Color("f2d9a0"), 0)
	for i in 90: draw_circle(Vector2(rnd(i, 31) * 5000 - 2500, 20 + rnd(i, 32) * 500), 2 + 4 * rnd(i, 33), Color(0, 0, 0, .12))

func _cima() -> void:    # praca vista de cima: circulo de luz pequeno num lugar enorme
	draw_rect(Rect2(-2600, -2600, 5200, 5200), Color("565a86"))
	for a in [[-2600, -1420, 5200, 420], [-2600, 1050, 5200, 420]]:
		draw_rect(Rect2(a[0], a[1], a[2], a[3]), Color("39375c"))
		for i in 26: draw_rect(Rect2(-2600 + i * 200, a[1] + 200, 110, 14), Color("cfc08f"))
	for i in 7:
		for y in [-2350, 1500]:
			var x := -2300 + i * 660.0; ret(x, y, 600, 880, [Color("7d5475"), Color("5a5f94"), Color("8b6a6e")][i % 3], 7); ret(x + 40, y + 40, 520, 800, [Color("916486"), Color("6b70a8"), Color("a07d7e")][i % 3], 4)
			ret(x + 90 + 200 * rnd(i, y), y + 120, 130, 130, Color("5d8fc4"), 5, 60); ret(x + 330, y + 480, 150, 210, Color("574566"), 5)
	for r in 9: draw_arc(Vector2.ZERO, 150 + r * 105, 0, TAU, 80, Color("6c70a0") if r % 2 == 0 else Color("4a4d78"), 34)
	for i in 14:
		var p := Vector2.from_angle(i * TAU / 14 + .2) * (760 + 90 * rnd(i, 3)); 
		for c in 6: draw_circle(p + Vector2.from_angle(c * 1.05) * 72, 82, INK)
		for c in 6: draw_circle(p + Vector2.from_angle(c * 1.05) * 72, 76, Color("3f7a70"))
		for c in 4: draw_circle(p + Vector2.from_angle(c * 1.6 + 1) * 40, 34, Color("569486"))

func _frente_folhas() -> void:
	for i in 26:
		var x := -1500 + i * 120.0; draw_circle(Vector2(x, 60 + 40 * rnd(i, 51)), 120, Color("1c2345") if noite else Color("54343f"))
		membro(PackedVector2Array([Vector2(x, 0), Vector2(x + 40 * (rnd(i, 52) - .5), -120 - 60 * rnd(i, 53))]), 8, Color("1c2345") if noite else Color("54343f"))
