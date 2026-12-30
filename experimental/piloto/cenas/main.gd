extends Node
## Piloto "O heroi sem casa", 17 s, 13 planos. -- --out=raw --planos=A,B [--ss=2] [--passo=1] | --planos=X --quadros=.. 
const FPS := 30
const W := 1080
const H := 1920
const PLANOS := [["A", 0.0, 1.65], ["B", 1.65, 3.1], ["C", 3.1, 4.3], ["D", 4.3, 6.1], ["E", 6.1, 7.25], ["F", 7.25, 8.65], ["G", 8.65, 9.45],
	["H", 9.45, 10.3], ["I", 10.3, 11.45], ["J", 11.45, 12.9], ["K", 12.9, 14.1], ["L", 14.1, 15.3], ["M", 15.3, 17.0]]
## [de, ate, linhas, destaque, y]
const LEGENDAS := [[.05, .85, ["EU SALVO", "ESTA CIDADE"], 1, 1500], [.85, 1.65, ["TODA NOITE"], 0, 1500], [1.75, 2.45, ["E TODA NOITE"], -1, 1480], [2.45, 3.1, ["EU DURMO"], 0, 1480],
	[3.1, 4.3, ["NO BANCO", "DA PRAÇA"], 1, 1500], [4.35, 4.98, ["ONTEM"], -1, 330], [5.0, 6.1, ["SEGUREI", "UM ÔNIBUS"], 1, 330], [6.15, 7.2, ["COM AS COSTAS"], 0, 1500],
	[7.3, 8.6, ["O MOTORISTA", "AGRADECEU…"], 1, 1500], [8.7, 10.25, ["E ME COBROU", "A PASSAGEM"], 1, 1500], [10.35, 11.4, ["AÍ UMA ESTRELA", "CAIU DO CÉU"], 0, 1500],
	[11.5, 12.3, ["BEM EM CIMA"], -1, 1500], [12.4, 12.9, ["DO MEU BANCO"], 0, 1500], [12.95, 14.05, ["DO MEU", "BANCO!"], 1, 1500], [14.2, 15.25, ["E ELA", "PERGUNTOU:"], 1, 330], [15.35, 16.85, ["“É AQUI QUE", "MORA O HERÓI?”"], 1, 300]]
var opt := {"out": "", "planos": "", "ss": "2", "passo": "1", "quadros": ""}
var raiz: Node2D; var camadas := []; var vp: SubViewport; var ss := 2
var cam := Vector2.ZERO; var cam0 := Vector2.ZERO; var z := 1.0; var z0 := 1.0; var rot := 0.0; var treme := 0.0
var tempo := 0.0; var amb: CanvasModulate; var leg: Legenda; var clarao: ColorRect; var qa := {}
var atores := []

class Legenda extends Traco:
	func _draw() -> void:
		for l in LEGENDAS:
			if t < l[0] or t >= l[1]: continue
			var u: float = t - l[0]; var s := 1 + .22 * exp(-u * 16) * cos(u * 30)
			for i in l[2].size():
				var w := fonte.get_string_size(l[2][i], 0, -1, 104).x
				draw_set_transform(Vector2(540, l[4] + i * 112), 0, Vector2(s, s) * minf(1, 960 / w))
				draw_string_outline(fonte, Vector2(-w / 2, 8), l[2][i], 0, -1, 104, 34, Color(0, 0, 0, .35)); draw_string_outline(fonte, Vector2(-w / 2, 0), l[2][i], 0, -1, 104, 26, Color("1d1626"))
				draw_string(fonte, Vector2(-w / 2, 0), l[2][i], 0, -1, 104, Color("ffd23f") if i == l[3] else Color.WHITE)

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var p := a.trim_prefix("--").split("=", true, 1); opt[p[0]] = p[1]
	ss = int(opt.ss)
	vp = SubViewport.new(); vp.size = Vector2i(W, H) * ss; vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS; add_child(vp)
	vp.canvas_transform = Transform2D().scaled(Vector2.ONE * ss)
	var cl := CanvasLayer.new(); cl.layer = 5; cl.scale = Vector2.ONE * ss; vp.add_child(cl)
	clarao = ColorRect.new(); clarao.size = Vector2(W, H); clarao.color = Color(1, .97, .85, 0); cl.add_child(clarao)
	leg = Legenda.new(); cl.add_child(leg)
	var f := FileAccess.open(opt.out, FileAccess.WRITE)
	var so := []
	for q in opt.quadros.split(",", false): so.append(int(q))
	for p in PLANOS:
		if opt.planos != "" and not p[0] in opt.planos.split(","): continue
		var i0 := int(round(p[1] * FPS)); var i1 := int(round(p[2] * FPS))
		var cada: Callable = _monta(p[0])
		for i in range(-20, 0): _passo(cada, 0.0, p[1], i / 30.0)      # assenta pano e cabelo antes do corte
		treme = 0
		for i in range(i0, i1):
			_passo(cada, float(i - i0) / FPS, p[1], float(i - i0) / FPS)
			if (i - i0) % int(opt.passo) != 0 or (not so.is_empty() and not i in so): continue
			await get_tree().process_frame
			await RenderingServer.frame_post_draw
			var img := vp.get_texture().get_image(); img.convert(Image.FORMAT_RGB8)
			if ss > 1: img.resize(W, H, Image.INTERPOLATE_BILINEAR)
			f.store_buffer(img.get_data())
		for a in atores: qa[p[0] + ":" + String(a.name)] = {"desliza_px": a.desliza, "ik_px": a.erro_ik, "limites": a.cortes, "pior": a.pior, "onde": a.rig.onde}
	f.close()
	var g := FileAccess.open(opt.out + ".json", FileAccess.WRITE); g.store_string(JSON.stringify(qa)); g.close()
	get_tree().quit()

func _passo(cada: Callable, u: float, base: float, rel: float) -> void:
	tempo = base + rel
	clarao.color.a = 0; rot = 0
	cada.call(u)
	for a in atores: a.quadro(a.get_meta("tempo", u) if u > 0 else 0.0, 1.0 / FPS)
	var tr := Vector2(sin(tempo * 91), cos(tempo * 77)) * treme
	for c in camadas:
		var f: float = c[1]; var zz := z0 * pow(z / z0, f); var p := cam0 + (cam - cam0) * f
		c[0].transform = Transform2D(rot * lerpf(.6, 1, minf(f, 1)), Vector2(zz, zz), 0, Vector2(540, 960) + tr * f) * Transform2D(0, -p)
		for n in c[0].get_children():
			if n is Traco and n.vivo: n.t = tempo; n.queue_redraw()
	leg.t = tempo; leg.queue_redraw()

func limpa(luz: Color) -> void:
	if raiz != null: raiz.free()
	raiz = Node2D.new(); vp.add_child(raiz); camadas = []; atores = []; treme = 0
	amb = CanvasModulate.new(); amb.color = luz; raiz.add_child(amb)
func poe(n: Node2D, f := 1.0, pos := Vector2.ZERO) -> Node2D:
	var c := Node2D.new(); raiz.add_child(c); c.add_child(n); n.position = pos; camadas.append([c, f])
	if n is Ator: atores.append(n)
	return n
func fundo(tipo: String, f: float, noite: bool, pos := Vector2.ZERO) -> Mundo:
	var m := Mundo.new(); m.tipo = tipo; m.noite = noite; return poe(m, f, pos)
func peca(tipo: String, d := {}, f := 1.0, pos := Vector2.ZERO) -> Pecas: return poe(Pecas.new(tipo, d), f, pos)
func luz(cor: Color, raio: float, e: float, f := 1.0, pos := Vector2.ZERO) -> PointLight2D:
	var l := PointLight2D.new(); var g := GradientTexture2D.new(); g.width = 256; g.height = 256; g.fill = GradientTexture2D.FILL_RADIAL; g.fill_from = Vector2(.5, .5); g.fill_to = Vector2(1, .5)
	g.gradient = Gradient.new(); g.gradient.offsets = PackedFloat32Array([0, .35, 1]); g.gradient.colors = PackedColorArray([Color.WHITE, Color(.45, .45, .45), Color.BLACK])
	l.texture = g; l.texture_scale = raio / 128; l.color = cor; l.energy = e; poe(l, f, pos); return l
func camera(p: Vector2, zoom: float) -> void: cam0 = p; cam = p; z0 = zoom; z = zoom
func e(u: float, a: float, d: float, c := "") -> float: return Ator.curva((u - a) / d, c)
func heroi(pos: Vector2) -> Ator:
	var a := Ator.new("heroi", true); poe(a, 1.0, pos); return a
func batida(u: float, em: float, forca: float) -> float: return forca * exp(-7 * (u - em)) if u >= em else 0.0

func praca(noite := true) -> void:
	limpa(Color("8f8fc4")); fundo("ceu", .05, true); fundo("longe", .2, true); fundo("medio", .4, true, Vector2(0, -30)); fundo("praca", .85, true)

func _monta(id: String) -> Callable: return call("plano_" + id)

func plano_A() -> Callable:      # acompanhamento lateral: velocidade e o vao entre os predios
	limpa(Color("a5a3d6")); fundo("ceu", .04, true, Vector2(500, 0)); fundo("longe", .18, true, Vector2(300, 500)); fundo("medio", .42, true, Vector2(900, 560)); fundo("telhados", 1, true)
	var pb := peca("pombos", {"x": 1050, "voa": .28, "n": 6, "passo": 70})
	var h := heroi(Vector2(520, 0)); h.trava = true; h.inicial = {"bn": -.5, "bf": -.5, "tilt": -.7, "sm": .8, "lx": .6}; h.vida = .3
	var po := peca("brilhos", {"modo": "poeira", "n": 22, "t0": 1.57, "cor": Color("c9b3d8")}, 1, Vector2(2450, 0))
	var lua := luz(Color("cfd4ff"), 1500, .55, 1, Vector2(1500, -900)); var fr := peca("varal", {"alt": -1420}, 1.7, Vector2(1900, 0))
	var v := 1200.0; var salto := .8
	h.capa.vento = Vector2(-2600, -300); h.capa.chao = 5000
	h.corre = func(t: float) -> Dictionary:
		var d := {}
		if t < salto:
			for l in [["n", 0.0], ["f", .2]]:
				var w := fposmod(t - l[1], .4); var px: String = l[0] + "x"
				if w < .13: d[px] = 75 - v * w; d[l[0] + "y"] = 0.0; d[l[0] + "p"] = 42 * smoothstep(.05, .13, w)
				else:
					var q := (w - .13) / .27; var x := 75 - v * .13
					d[px] = x + (75 - x) * (q * q * (3 - 2 * q)); d[l[0] + "y"] = 125 * pow(sin(PI * q), 1.2) + 1.5; d[l[0] + "p"] = lerpf(42, 0, q) + 50 * sin(PI * minf(q * 1.5, 1))
			var c := cos(TAU * t / .4)
			d.merge({"drop": 34 + 14 * cos(TAU * t / .2 - .9), "hip": 12.0, "sp": 9 + 2 * c, "ch": 6 - 5 * c, "hd": -14.0, "nk": -8.0, "an": 8 - 62 * c, "fn": 92 + 12 * c, "af": 8 + 62 * c, "ff": 92 - 12 * c})
		else:
			var q := (t - salto) / .77; var o := e(q, 0, .3); var r := e(q, .72, .28); var b := e(q, 1, .12, "s")
			d = {"nx": lerpf(lerpf(-90, 165, o), 40, r), "ny": lerpf(lerpf(0, 135, o), 1.5, r) * (1 - b), "np": lerpf(lerpf(40, -14, o), 0, r), "fx": lerpf(lerpf(-60, -150, o), -60, r), "fy": lerpf(lerpf(60, 150, o), 1.5, r) * (1 - b), "fp": lerpf(62, 0, r),
				"hip": lerpf(14, 15, o), "sp": lerpf(10, 4, o) + 12 * b, "ch": 4 + 8 * b, "hd": -20.0, "nk": -10.0, "drop": 20 + 120 * b, "an": lerpf(60, 128, o) - 60 * r, "fn": lerpf(80, 14, o), "af": lerpf(20, -48, o), "ff": lerpf(80, 20, o), "mo": .55 * o * (1 - r), "sm": 1.0}
		return d
	camera(Vector2(760, -430), 1.08)
	return func(u: float) -> void:
		var x := 520 + v * minf(u, salto + .77); var q := clampf((u - salto) / .77, 0, 1)
		h.position = Vector2(x, -4 * 300 * q * (1 - q))
		cam = Vector2(x + 200 - 130 * e(u, .8, .5), -430 - 190 * sin(PI * q)); z = 1.08 - .2 * sin(PI * q); rot = -.035 * sin(PI * q); treme = batida(u, 1.57, 16)

func plano_B() -> Callable:       # corta no pouso: o heroi cai... num banco
	praca(); var hit := .27; luz(Color("ffd590"), 800, .8, 1, Vector2(40, -330))
	var p := luz(Color("ffd590"), 760, 1.15, .85, Vector2(-470, -900)); 
	var ba := peca("banco"); var h := heroi(Vector2(520, -220)); h.trava = false; h.rotation = -PI / 2; h.vida = .8; h.capa.chao = 78
	ba.get_parent().move_to_front(); h.get_parent().move_to_front()
	h.inicial = {"an": 120, "fn": 30, "af": 100, "ff": 40, "mo": .5, "bn": .8, "bf": .8, "np": -10, "fp": -10, "nk": 16, "hd": 14}
	h.chaves = [[.27, .2, {"an": 40, "fn": 100, "af": 30, "ff": 105, "hd": 24, "nk": 24, "ch": 9, "grit": 1, "en": .15, "ef": .15}, "b"], [.62, .3, {"grit": 0, "mo": 0, "en": .75, "ef": .75, "bn": -.1, "bf": .3, "tilt": .7, "sm": -.3, "hd": 12}], [.72, .35, {"fx": 120, "fy": 96, "fp": 18}, "b"], [.95, .3, {"lx": .8, "ly": .4, "en": .5, "ef": .5}]]
	var c := peca("cao", {}, 1, Vector2(330, 92)); peca("brilhos", {"modo": "poeira", "n": 12, "t0": 1.65 + hit}, 1, Vector2(0, 70)); fundo("frente_folhas", 1.5, true, Vector2(0, 560))
	camera(Vector2(20, -330), 1.04)
	return func(u: float) -> void:
		var w := u - hit; var fl := (34 * exp(-5 * w) * cos(20 * w) + 12) if w > 0 else 0.0
		h.position = Vector2(520, -226 - 5200 * pow(maxf(0, hit - u), 1.6) * 1.4 + fl); ba.k.flex = fl
		c.k.susto = exp(-3.5 * w) if w > 0 else 0.0; c.k.pulo = maxf(0, 74 * sin(PI * clampf(w / .28, 0, 1))); c.k.olha = -1.0; c.k.cab = -.7; c.k.senta = e(u, .8, .3)
		p.energy = 1.15 * (.35 if (w > .02 and w < .06) or (w > .12 and w < .16) else 1.0)
		z = 1.04 + .07 * u; treme = batida(u, hit, 22)

func plano_C() -> Callable:       # aerea: a praca inteira e' o quarto dele
	limpa(Color("9a9bd0")); fundo("cima", 1, true); peca("aereo"); luz(Color("ffd590"), 620, 1.0)
	camera(Vector2(20, 40), 1.9)
	return func(u: float) -> void:
		z = lerpf(1.9, .56, e(u, .0, 1.15)); rot = -.16 + .2 * u; cam = Vector2(20, 40 + 90 * u); amb.color = Color("9a9bd0")

func rua_base(bx: float, am: float) -> Pecas:
	limpa(Color("fff2e6")); fundo("ceu", .05, false); fundo("longe", .2, false, Vector2(0, -300)); fundo("rua", .9, false)
	return peca("onibus", {"amassa": am}, 1, Vector2(bx, 26))

func plano_D() -> Callable:       # camera baixa: o onibus vem crescendo, o corpo dele para tudo
	var o := rua_base(-2600, 0); camadas.pop_back(); var on: Node2D = o.get_parent(); var hit := .68
	var m := Ator.new("moca"); poe(m, .94, Vector2(500, -34)); m.scale = Vector2(-.82, .82); m.semente = 3
	m.inicial = {"an": 60, "fn": 95, "ly": .5, "lx": .3}; m.chaves = [[.3, .2, {"ly": 0, "mo": .4, "bn": .9, "bf": .9, "en": 1.15, "ef": 1.15, "ch": -6}, "s"], [hit - .05, .22, {"x": -40, "nx": -95, "an": 128, "fn": 118, "af": 120, "ff": 122, "sp": -10, "en": 0, "ef": 0, "drop": 44, "grit": 1}, "b"], [1.35, .3, {"en": 1.18, "ef": 1.18, "an": 100, "drop": 6, "grit": 0, "mo": .7, "sp": 2}]]
	raiz.move_child(on, -1); camadas.append([on, 1.0])
	var pb := peca("pombos", {"x": 330, "voa": 4.3 + .42, "n": 4, "passo": 60}, 1, Vector2(0, 36)); 
	var h := heroi(Vector2(130, 60)); h.semente = 1; h.capa.vento = Vector2(500, 0); h.capa.chao = 50
	h.inicial = {"nx": -70, "fx": 120, "drop": 62, "x": 12, "sp": -4, "hip": -4, "an": -38, "fn": 30, "af": -30, "ff": 36, "bn": -.5, "bf": -.5, "tilt": -1, "sm": -.3, "lx": -.9, "hd": -6}
	h.chaves = [[.36, .3, {"drop": 96, "x": -4, "sp": -10, "grit": .7, "en": .55, "ef": .55}, "a"], [hit, .14, {"x": 62, "drop": 118, "sp": 24, "ch": 14, "hd": -26, "nk": -12, "an": -56, "fn": 12, "af": -55, "ff": 14, "grit": 1, "en": .08, "ef": .08}, "s"], [.92, .5, {"x": 14, "drop": 84, "sp": 2, "ch": 2, "hd": 6, "nk": 4, "an": -44, "fn": 34, "af": -42}, "b"], [1.35, .3, {"en": .7, "ef": .5, "lx": -.8}]]
	var fx := peca("brilhos", {"modo": "impacto", "n": 60, "t0": 4.3 + hit}, 1, Vector2(70, -420)); peca("brilhos", {"modo": "poeira", "n": 44, "t0": 4.3 + hit}, 1, Vector2(-250, 60))
	var c := peca("cao", {"rabo": 14}, 1.12, Vector2(470, 190)); 
	camera(Vector2(90, -600), .96)
	return func(u: float) -> void:
		var w := u - hit; var para := 74.0
		o.position.x = para - (900 * -w + 1500 * w * w) if w < 0 else h.osso("chest", Vector2(-62, 40)).x + 34 * minf(1, 1)
		if w >= 0: o.k.amassa = minf(1, .5 + w * 6) * (1 + .1 * exp(-6 * w) * sin(40 * w))
		o.k.roda = u * 24 if w < 0 else hit * 24; o.k.tranco = exp(-4 * w) * cos(16 * w) if w > 0 else 0.0; o.k.balanco = 2.2 * exp(-4 * w) * sin(18 * w) if w > 0 else .3 * sin(u * 30)
		c.k.susto = e(u, .3, .15) ; c.k.pulo = 120 * sin(PI * clampf(w / .4, 0, 1)); c.k.olha = -1.0; c.k.cab = -.3
		cam = Vector2(lerpf(10, 60, e(u, .2, .5)), -610); z = .92 + .03 * u + .1 * e(u, hit, .12, "s") - .05 * e(u, hit + .2, .5); rot = -.1 + .06 * e(u, hit, .1, "s"); treme = maxf(9 * u if w < 0 else 0.0, batida(u, hit, 58))
		clarao.color.a = .55 if w >= 0 and w < .034 else 0.0

func plano_E() -> Callable:       # close: o custo do esforco e, depois, o alivio
	var o := rua_base(60, 1)
	peca("brilhos", {"modo": "poeira", "n": 9, "t0": 6.52, "cor": Color("f2ede0")}, 1, Vector2(-190, -300))
	var h := heroi(Vector2(130, 60)); h.capa.chao = 50
	h.inicial = {"nx": -70, "fx": 120, "drop": 84, "x": 14, "sp": 4, "ch": 4, "hd": 8, "an": -44, "fn": 34, "af": -42, "grit": 1, "en": .1, "ef": .1, "bn": -.8, "bf": -.8, "tilt": -1}
	h.chaves = [[.42, .22, {"grit": 0, "mo": .5, "en": 1.1, "ef": 1.1, "bn": .8, "bf": .8, "tilt": .2, "sm": .2, "lx": -.8}, "b"], [.72, .28, {"mo": 0, "sm": 1.1, "mw": 1.35, "lx": .5, "en": .82, "ef": .9, "bn": .5, "bf": 0, "ch": -8, "sp": -3, "drop": 58, "hd": -8}, "b"]]; h.pisca = [.68]
	camera(Vector2(150, -590), 1.75)
	return func(u: float) -> void:
		var f := 1 - e(u, .4, .15); h.position.x = 130 + 2.6 * f * sin(u * 95); h.trava = false
		o.position.x = 58 + 2 * f * sin(u * 95); cam = Vector2(158, -592 + 26 * e(u, .4, .4)); z = 1.75 + .22 * u * f; rot = .03 * f; treme = 3.5 * f

func dupla(u0: float) -> Array:
	var o := rua_base(-330, .9); var m := Ator.new("moco"); poe(m, .94, Vector2(500, -34)); m.scale = Vector2(-.84, .84); m.semente = 5; m.inicial = {"an": 80, "fn": 100, "sm": .9, "bn": .5}
	m.chaves = [[1.3, .2, {"bn": 1, "bf": 1, "mo": .5, "en": 1.18, "ef": 1.18, "lx": 1.0}, "s"], [2.3, .3, {"an": 150, "fn": 128, "mo": .1, "sm": -.4}, "b"]]
	var h := heroi(Vector2(-235, 60)); h.semente = 2; h.capa.chao = 50; h.capa.vento = Vector2(-260, 0)
	h.inicial = {"ch": -5, "sp": -2, "an": -6, "fn": 40, "af": 20, "sm": .9, "mw": 1.2, "lx": .8, "bn": .4}
	h.chaves = [[.12, .3, {"an": 62, "fn": 118, "hd": 7, "ch": 3, "sm": 1.1}, "b"], [.62, .3, {"an": -14, "fn": 62, "hd": -8, "ch": -10, "sp": -4, "bn": .8, "en": .6, "ef": .6}, "b"], [1.62, .16, {"en": 1.18, "ef": 1.18, "ly": .7, "bn": 1, "bf": 1, "hd": 4}, "s"], [2.42, .14, {"sm": -.05, "mw": .7, "en": .85, "ef": .85, "ly": .5, "bn": 0, "bf": 0, "ch": 2}, "s"], [2.66, .1, {"ly": 0, "lx": .2, "hd": -2, "bn": -.35, "bf": .9, "ef": 1.1, "en": .5}, "s"]]
	h.pisca = [2.32, 2.58]
	var d := Ator.new("motorista"); poe(d, 1, Vector2(265, 60)); d.scale = Vector2(-1, 1); d.semente = 4; d.inicial = {"an": 20, "sm": .8, "lx": .4, "af": 60, "ff": 90}
	d.chaves = [[.1, .16, {"hd": 18, "sp": 9, "ch": 6, "an": 62, "fn": 70, "en": .1, "ef": .1}, ""], [.32, .2, {"hd": -4, "sp": 0, "ch": 0, "en": 1, "ef": 1}, "b"], [.6, .15, {"hd": 12, "sp": 5}, ""], [.78, .18, {"hd": -2, "sp": 0}, "b"], [1.02, .24, {"an": -30, "fn": 60, "sm": .3, "lx": -.2, "bn": .5}, "a"], [1.38, .2, {"an": 74, "fn": 34, "sm": 1, "mw": 1.3, "bn": .9, "bf": .1, "ch": 5, "lx": .7}, "b"]]; d.fala = [[.15, .95]]; d.pisca = [1.9]
	var q := peca("maquina", {"s": 1.05}); var c := peca("cao", {"rabo": 16, "senta": 1.0}, 1.1, Vector2(20, 215))
	for a in atores: a.vida = 1.0
	return [h, d, q, c, u0]
func anda_dupla(k: Array, u: float) -> void:
	var v: float = u + k[4]
	for a in atores: a.set_meta("tempo", v)
	k[2].visible = v > 1.3; k[2].position = k[1].osso("hand_near", Vector2(8, 66)); k[2].k.ang = -.06 + .04 * sin(v * 6); k[2].k.papel = e(v, 1.85, .3)
	k[3].k.olha = 1.0 if v > 1.35 else -.4 + .8 * e(v, .5, .2); k[3].k.cab = -.8; k[3].k.susto = .7 * e(v, 1.45, .1)
func plano_F() -> Callable:
	var k := dupla(0); camera(Vector2(20, -480), 1.06)
	return func(u: float) -> void: anda_dupla(k, u); cam = Vector2(20 + 20 * u, -480); z = 1.06 + .06 * u
func plano_G() -> Callable:       # detalhe: o preco e' a piada
	var k := dupla(1.4); camera(Vector2(45, -520), 2.5)
	return func(u: float) -> void: anda_dupla(k, u); cam = k[2].position + Vector2(-20, 10); z = 2.45 + .5 * e(u, .15, .5); rot = .05 - .04 * u
func plano_H() -> Callable:       # reacao: so' o rosto muda
	var k := dupla(2.2); camera(Vector2(-200, -650), 2.0)
	return func(u: float) -> void: anda_dupla(k, u); cam = Vector2(-196, -640 + 14 * u); z = 2.0 + .16 * e(u, .4, .2, "s")

func plano_I() -> Callable:       # a cidade inteira acende por onde ela passa
	limpa(Color("8583bd")); fundo("ceu", .05, true); fundo("longe", .2, true, Vector2(0, -250)); fundo("medio", .5, true, Vector2(120, -60))
	var a := Vector2(-760, -2500); var b := Vector2(900, -520); var r := peca("rastro", {"a": a, "b": b, "t0": 10.3, "dur": 1.25}, .6); var s := peca("estrela", {}, .6); s.scale = Vector2(.72, .72)
	var l := luz(Color("ffd27a"), 1500, 1.7, .6); peca("pombos", {"x": -430, "voa": 10.72, "n": 7, "passo": 110}, 1, Vector2(0, -700)); var v := peca("varal", {"alt": -760}, 1)
	peca("cao", {}, 1, Vector2(-250, -330)); ; var c: Pecas = camadas[-1][0].get_child(0); var t := Mundo.new(); t.tipo = "telhados"; poe(t, 1, Vector2(-100, -330)); camera(Vector2(0, -1080), .84)
	return func(u: float) -> void:
		var q := clampf(u / 1.25, 0, 1); s.position = a.lerp(b, q); s.k.gira = -u * 9; s.k.sq = 1.2; l.position = s.position
		cam = Vector2(0, -1080 + 150 * u); z = .84 + .05 * u; rot = .05 - .05 * u; amb.color = Color("8583bd").lerp(Color("c9a5a8"), q); c.k.olha = 1.0; c.k.cab = lerpf(-1.4, 0, q); c.k.susto = q; treme = 5 * q

func plano_J() -> Callable:       # ele percebe antes da gente onde ela vai cair
	praca(); luz(Color("ffd590"), 760, 1.0, .85, Vector2(-470, -900)); var hit := .86
	var a := Vector2(1000, -2500); var b := Vector2(60, -190); var ba := peca("banco"); var h := heroi(Vector2(-560, 0)); h.semente = 7
	h.inicial = {"an": 24, "fn": 60, "hd": -16, "nk": -14, "ly": -1, "lx": .5, "bn": .9, "bf": .9, "mo": .2}
	h.chaves = [[.2, .2, {"mo": .7, "en": 1.18, "ef": 1.18, "sp": -5}, "s"], [.42, .26, {"an": 82, "fn": 14, "af": 96, "ff": 14, "sp": 12, "ch": 6, "x": 26, "hd": 0, "nk": 0, "ly": .2, "drop": 24}, "b"], [hit, .16, {"x": -58, "nx": -128, "sp": -17, "ch": -14, "hip": -6, "hd": 16, "an": 146, "fn": 80, "af": 120, "ff": 70, "en": .05, "ef": .05, "grit": 1, "drop": 70}, "s"], [1.12, .4, {"x": -40, "sp": 6, "ch": 4, "hip": 0, "hd": 0, "an": 60, "fn": 60, "af": 60, "grit": 0, "mo": .8, "en": 1.15, "ef": 1.15, "drop": 30}, "b"]]
	var c := peca("cao", {}, 1, Vector2(-330, 84)); var r := peca("rastro", {"a": a, "b": b, "t0": 11.45, "dur": hit}); var s := peca("estrela"); var l := luz(Color("ffd27a"), 1500, 0)
	peca("brilhos", {"modo": "impacto", "n": 110, "t0": 11.45 + hit}, 1, Vector2(60, -60)); peca("brilhos", {"modo": "poeira", "n": 60, "t0": 11.45 + hit, "cor": Color("e8c3a0")}, 1, Vector2(60, 40))
	fundo("frente_folhas", 1.5, true, Vector2(0, 560)); camera(Vector2(-280, -470), .92)
	return func(u: float) -> void:
		var w := u - hit; var q := clampf(u / hit, 0, 1); s.position = a.lerp(b, q); s.k.gira = -u * 12; s.k.sq = 1.25; s.visible = w < 0; l.position = s.position; l.energy = 1.9 * q * q if w < 0 else 1.0 + 2.4 * exp(-4 * w)
		if w >= 0: ba.k.quebra = e(u, hit, .2, "b"); ba.k.tq = w; r.k.some = clampf(w * 4, 0, 1)
		h.capa.vento = Vector2(-6500 * exp(-4 * w), -900 * exp(-4 * w)) if w > 0 else Vector2(-100, 0)
		c.k.susto = e(u, .15, .2); c.k.cab = lerpf(-1.3, -.3, q); c.k.olha = 1.0; c.k.pulo = 150 * sin(PI * clampf(w / .42, 0, 1)); c.position.x = -330 - 110 * e(u, hit, .42, "s")
		cam = Vector2(-280 + 60 * q, -470 - 60 * (1 - q)); z = .92 + .06 * q - .05 * e(u, hit, .15, "s"); treme = 8 * q if w < 0 else batida(u, hit, 64); clarao.color.a = .85 if w >= 0 and w < .03 else (.35 if w >= 0 and w < .064 else 0.0)

func plano_K() -> Callable:       # indignacao: a luz dela pulsa no rosto dele
	praca(); var h := heroi(Vector2(-560, 0)); h.semente = 8; var l := luz(Color("ffca6a"), 900, 1.5, 1, Vector2(-200, -420))
	h.inicial = {"nx": -128, "x": -40, "drop": 30, "sp": 6, "an": 60, "fn": 60, "af": 60, "mo": .5, "en": 1.18, "ef": 1.18, "bn": 1, "bf": 1, "ly": .4, "lx": .8}
	h.chaves = [[.08, .3, {"an": 146, "fn": 34, "af": 132, "ff": 40, "sp": -6, "ch": -6, "hd": -10, "tilt": 1, "mw": 1.3, "drop": 8}, "b"], [.5, .2, {"an": 64, "fn": 26, "af": 84, "ff": 24, "sp": 14, "ch": 9, "hd": 6, "tilt": -.8, "bn": -.3, "bf": -.3, "x": 0, "drop": 34}, "b"], [.88, .28, {"mo": 0, "sm": -.9, "en": .8, "ef": .8, "tilt": .9, "bn": .4, "bf": .4, "an": 14, "fn": 24, "af": 20, "sp": 10, "hd": 14, "ch": 8}, ""]]; h.fala = [[.1, .86]]
	peca("brilhos", {"modo": "flutua", "n": 34, "larg": 1300}, 1.1, Vector2(-480, 0)); var tab := peca("banco", {"quebra": 1.0, "tq": .5}, 1.25, Vector2(120, -20)); tab.visible = false
	camera(Vector2(-520, -600), 1.28)
	return func(u: float) -> void:
		l.energy = 1.2 + .5 * sin(u * 11); h.capa.vento = Vector2(-500, 0); cam = Vector2(-520 + 30 * e(u, .5, .2, "b"), -590); z = 1.28 + .2 * e(u, .48, .14, "s") + .05 * u; treme = batida(u, .5, 9); rot = -.03 * e(u, .5, .14, "s") + .03 * e(u, .88, .3)

func plano_L() -> Callable:       # camera baixa: a coisa que caiu tem rosto
	praca(); peca("banco", {"quebra": 1.0, "tq": 5.0, "pilha": 1.0}); var s := peca("estrela", {"rosto": 1.0}); var l := luz(Color("ffd27a"), 1400, 1.6)
	peca("brilhos", {"modo": "poeira", "n": 40, "t0": 14.05, "cor": Color("e8c3a0")}, 1, Vector2(40, 30)); peca("brilhos", {"modo": "impacto", "n": 40, "t0": 14.42}, 1, Vector2(40, -120)); peca("brilhos", {"modo": "flutua", "n": 40}, 1.1)
	fundo("frente_folhas", 1.6, true, Vector2(0, 470)); camera(Vector2(40, -430), 1.2)
	return func(u: float) -> void:
		var q := e(u, .28, .42, "b"); s.position = Vector2(40, lerpf(-40, -520, q) + 16 * sin(u * 5)); s.k.sq = 1 - .3 * e(u, .1, .16) + .62 * e(u, .28, .12) - .32 * e(u, .42, .3, "b"); s.k.gira = .25 * sin(u * 26) * exp(-3 * maxf(0, u - .6)) if u > .6 else 0.0
		s.k.olha = -1 + 2 * e(u, .78, .12) - 2 * e(u, 1.0, .1); l.position = s.position; l.energy = 1.1 + .9 * q; cam = Vector2(40, -430 - 40 * q); z = 1.2 + .2 * e(u, .3, .7); rot = -.05 + .05 * q; treme = 3 * e(u, 0, .2) * (1 - q)

func plano_M() -> Callable:       # aberto: os tres e o que sobrou da casa dele
	praca(); luz(Color("ffd590"), 760, .9, .85, Vector2(-470, -900)); var ba := peca("banco", {"quebra": 1.0, "tq": 5.0, "pilha": 1.0}, 1, Vector2(130, 0)); var h := heroi(Vector2(-300, 0)); h.semente = 9
	h.inicial = {"nx": -60, "an": 14, "fn": 24, "af": 20, "sp": 8, "hd": 8, "sm": -.7, "tilt": .7, "ly": -.4, "lx": .7}
	h.chaves = [[.18, .2, {"sp": -3, "ch": -4, "hd": -8, "nk": -6, "en": 1.18, "ef": 1.18, "bn": 1, "bf": 1, "tilt": 0, "sm": 0, "ly": -.6}, "b"], [.66, .16, {"hd": 16, "nk": 6, "ly": .8, "lx": .6, "sp": 6}, ""], [.9, .28, {"an": 52, "fn": 16, "hd": 2, "nk": 0, "ly": -.3, "sm": 1.1, "mw": 1.3, "bn": .9, "bf": .1, "tilt": .3, "sp": 2, "x": 14}, "b"], [1.38, .1, {"en": .1, "ef": .1, "sm": -.2, "grit": .9, "sp": 6, "hd": 10, "ch": 6}, "s"]]; h.pisca = [.56]
	var c := peca("cao", {"senta": 1.0, "rabo": 15}, 1, Vector2(345, 135)); c.scale.x = -1; var s := peca("estrela", {"rosto": 1.0}); s.scale = Vector2(.95, .95); var l := luz(Color("ffd27a"), 1300, 1.7)
	peca("brilhos", {"modo": "flutua", "n": 44}, 1.1); peca("brilhos", {"modo": "poeira", "n": 12, "t0": 16.68}, 1, Vector2(460, 20)); fundo("frente_folhas", 1.5, true, Vector2(0, 560)); camera(Vector2(-20, -430), 1.08)
	return func(u: float) -> void:
		s.position = Vector2(190 - 40 * e(u, .1, .4, "b"), -640 + 18 * sin(u * 4.4)); s.k.fala = absf(sin(u * 15)) if u > .08 and u < 1.0 else 0.0; s.k.olha = -1.0; s.k.duv = e(u, .3, .3, "b"); s.k.gira = .16 * e(u, .3, .3, "b"); s.k.sq = 1 + .05 * sin(u * 9)
		l.position = s.position; l.energy = 1.5 + .35 * s.k.fala; ba.k.quebra = 1.0 + .42 * e(u, 1.2, .18, "a"); c.k.cab = -.9 + 1.2 * e(u, .95, .15); c.k.olha = 1.0; c.k.susto = e(u, 1.36, .08); c.k.pulo = 50 * sin(PI * clampf((u - 1.38) / .22, 0, 1))
		z = 1.08 + .05 * u; treme = batida(u, 1.38, 12)
