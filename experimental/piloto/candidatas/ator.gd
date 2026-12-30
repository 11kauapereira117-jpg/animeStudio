class_name Ator
extends Node2D
## CANDIDATA. Atuacao por canais sobre o CharacterRig aprovado: cada parte do corpo le^ a mesma
## partitura com atraso proprio (rosto adianta, cabeca/braco/mao atrasam), mais capa e cabelo com fisica.

const PADRAO := {"x": 0.0, "drop": 0.0, "lift": 0.0, "hip": 0.0, "sp": 0.0, "ch": 0.0, "nk": 0.0, "hd": 0.0,
	"an": 6.0, "fn": 18.0, "hn": 4.0, "af": 14.0, "ff": 22.0, "hf": 6.0, "fing": 14.0,
	"nx": -26.0, "ny": 0.0, "np": 0.0, "fx": 26.0, "fy": 0.0, "fp": 0.0,
	"en": 1.0, "ef": 1.0, "bn": 0.0, "bf": 0.0, "tilt": 0.0, "mo": 0.0, "mw": 1.0, "sm": 0.3, "lx": 0.0, "ly": 0.0, "grit": 0.0}
const ATRASO := {"nk": .03, "hd": .05, "an": .05, "af": .08, "fn": .08, "ff": .11, "hn": .13, "hf": .15, "fing": .15,
	"en": -.08, "ef": -.08, "bn": -.09, "bf": -.07, "lx": -.1, "ly": -.1, "mo": -.03, "sm": -.03, "grit": -.05, "tilt": -.06}
var rig := CharacterRig.new()
var chaves := []          ## [inicio, duracao, {canal: alvo}, curva]
var inicial := {}
var semente := 0.0
var vida := 1.0
var pisca := []
var capa: Capa
var fala := []            ## [de, ate]
var corre = null          ## Callable(t) -> dict que substitui os canais (corrida)
var _hx := 0.0; var _hv := 0.0; var _ant = null; var _vant := Vector2.ZERO
var desliza := 0.0; var erro_ik := 0.0; var cortes := 0; var _pes := {}
var trava := true
var pior := ""

func _init(nome: String, com_capa := false) -> void:
	name = nome
	if com_capa:
		capa = Capa.new()
		add_child(capa)
	add_child(rig)
	rig.build("res://rig/%s.json" % nome)

static func curva(u: float, c: String) -> float:
	u = clampf(u, 0, 1)
	match c:
		"b": var v := u - 1; return 1 + 2.7 * v * v * v + 1.7 * v * v      # passa do ponto e volta
		"s": return 1 - pow(1 - u, 4)                                       # impacto: chega ja'
		"a": return u * u * u * (2.6 * u - 1.6)                             # antecipa para tras
		"l": return u
	return u * u * u * (u * (u * 6 - 15) + 10)

func canal(k: String, t: float) -> float:
	var v: float = inicial.get(k, PADRAO[k])
	for c in chaves:
		if c[2].has(k) and t > c[0]:
			v = lerpf(v, c[2][k], curva((t - c[0]) / c[1], c[3] if c.size() > 3 else ""))
	return v

func _pe(px: String, py: String, t: float) -> float:   # passo: o pe' sobe sozinho quando muda de lugar
	var y := canal(py, t)
	for c in chaves:
		if c[2].has(px) and not c[2].has(py) and t > c[0] and t < c[0] + c[1]: y += 34 * sin(PI * (t - c[0]) / c[1])
	return y

func quadro(t: float, dt: float) -> void:
	var v := {}
	for k in PADRAO: v[k] = canal(k, t - ATRASO.get(k, 0.0))
	if corre != null: v.merge(corre.call(t), true)
	else:
		v.ny = _pe("nx", "ny", t); v.fy = _pe("fx", "fy", t)
	var s := semente
	v.ch += vida * 1.3 * sin(t * 3.1 + s); v.sp += vida * .8 * sin(t * 1.7 + s * 2)
	v.hd += vida * (1.4 * sin(t * 2.3 + s) + .8 * sin(t * 5.1 + s)); v.nk += vida * .8 * sin(t * 1.9 + s * 3)
	v.an += vida * 1.6 * sin(t * 2.7 + s); v.af += vida * 1.8 * sin(t * 2.4 + s + 1); v.hn += vida * 3 * sin(t * 3.7 + s)
	v.drop += vida * 1.5 * (1 + sin(t * 3.1 + s + .6))
	for b in pisca:
		var f := 1 - smoothstep(.035, .1, absf(t - b)); v.en *= 1 - f; v.ef *= 1 - f
	for f in fala:
		if t > f[0] and t < f[1]: v.mo = maxf(v.mo, .25 + .6 * absf(sin((t - f[0]) * 15 + sin(t * 9))))
	var p := {"hips": v.hip, "spine": v.sp, "chest": v.ch, "neck": v.nk, "head": v.hd, "hair": clampf(_hx, -19, 19)}
	p.foot_near = _foot(v.nx, v.ny + v.lift, v.np, 0.0)
	p.foot_far = _foot(v.fx, v.fy + v.lift, v.fp, -9.0)
	var h := Vector2(v.x, -343.5 + v.drop - v.lift)
	for f in [[p.foot_near.ankle, -6.0, 0.0], [p.foot_far.ankle, 12.0, 8.0]]:
		var off: Vector2 = Vector2(f[1], -f[2]).rotated(deg_to_rad(v.hip))
		var dx: float = f[0].x - h.x - off.x
		h.y = maxf(h.y, f[0].y - off.y - sqrt(maxf(1, 298.5 * 298.5 - dx * dx)))
	p.hips_pos = h
	# calcanhar levanta sozinho quando a canela inclina alem do que o tornozelo aceita
	for q in [["foot_near", "nx", "ny", "np", 0.0, -6.0, 0.0], ["foot_far", "fx", "fy", "fp", -9.0, 12.0, 8.0]]:
		for _i in 6:
			var f: Dictionary = p[q[0]]
			var o: Vector2 = h + Vector2(q[5], -q[6]).rotated(deg_to_rad(v.hip)); var d: Vector2 = f.ankle - o
			var canela := rad_to_deg(atan2(-d.x, d.y) + acos(clampf(d.length() / 299.0, -1, 1)))
			if canela - f.pitch < 48.5: break
			p[q[0]] = _foot(v[q[1]], v[q[2]] + v.lift, canela - 48.0, q[4])
	var inc: float = v.hip + v.sp + v.ch
	for a in [["an", "fn"], ["af", "ff"]]:
		v[a[1]] = clampf(v[a[1]], 2, 140)
		v[a[0]] = clampf(v[a[0]], -57 - inc + v[a[1]] / 2, 166 - inc + v[a[1]] / 2)
	p.arm_near = {"angle": v.an, "reach": _reach(v.fn), "hand": v.hn, "fingers": v.fing}
	p.arm_far = {"angle": v.af, "reach": _reach(v.ff), "hand": v.hf, "fingers": v.fing}
	p.face = {"eye_near": v.en, "eye_far": v.ef, "look": Vector2(v.lx, v.ly), "brow_near": v.bn, "brow_far": v.bf, "brow_tilt": v.tilt,
		"mouth_open": v.mo, "mouth_wide": v.mw, "smile": v.sm, "grit": v.grit}
	rig.apply(p)
	cortes += rig.limit_hits
	for k in rig.ik:
		if rig.ik[k].error > .5 and rig.ik[k].error > erro_ik: pior = "%s t=%.2f" % [k, t]
		erro_ik = maxf(erro_ik, rig.ik[k].error)
	for l in ["near", "far"]:                    # mede deslize: pe' plano no chao em dois quadros seguidos
		var f: Dictionary = p["foot_" + l]
		var chao: bool = f.ch and f.pitch >= 0
		var g: Vector2 = get_transform() * (rig.global_bone("foot_" + l) * Vector2(40, 45))
		if chao and trava and _pes.get(l) != null: desliza = maxf(desliza, g.distance_to(_pes[l]))
		_pes[l] = g if chao else null
	# cabelo: mola presa na cabeca, puxada pela aceleracao real
	var hg: Vector2 = get_transform() * rig.global_bone("head").origin
	if _ant == null: _ant = hg
	var vel: Vector2 = (hg - _ant) / dt
	var ac := (vel - _vant).limit_length(1400)
	_vant = vel; _ant = hg
	for i in 4:
		_hv += (-160 * (_hx - vel.x * scale.x * .012) - 9 * _hv + (ac.x * scale.x + ac.y * .5) * 2.2) * dt / 4
		_hx += _hv * dt / 4
	if capa != null: capa.passo(self, dt, t)

func _foot(x: float, y: float, pitch: float, g: float) -> Dictionary:
	var piv := Vector2(40, 45) if pitch > 0 else Vector2(-28, 45)
	return {"ankle": Vector2(x, g - y) + Vector2(piv.x, 0) - piv.rotated(deg_to_rad(pitch)), "pitch": pitch,
		"toe_flat": y < 1.0, "toe": 0.0, "ch": y < .01}
static func _reach(f: float) -> float: return sqrt(22100.0 + 22000.0 * cos(deg_to_rad(clampf(f, 2, 140))))
func osso(n: String, p := Vector2.ZERO) -> Vector2: return get_transform() * (rig.global_bone(n) * p)
