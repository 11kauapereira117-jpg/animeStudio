class_name MotionTest
extends RefCounted
## Teste obrigatorio de 10 s. Funcao pura do tempo: pose(t) sempre da' o mesmo
## resultado, entao depuracao, render final e validador veem o mesmo movimento.

const DURATION := 10.0
const T0 := 0.35          ## primeiro passo
const STEP_T := 0.50
const STEP_L := 148.0
const DOUBLE := 0.12      ## duplo apoio no comeco de cada passo
const X0 := 360.0
const FAR_Y := -9.0       ## o pe' de tras pisa um pouco mais acima (profundidade)
const BALL := Vector2(40, 45)
const HEEL := Vector2(-28, 45)
const REST := {"near": -24.0, "far": 24.0}

const HEEL_OFF := 34.0    ## graus ao tirar o pe'
const TOE_UP := -16.0     ## graus ao tocar o calcanhar

var steps: Array[Dictionary] = []   ## {foot, lift, land, from, to, last}
var body: Array[Vector2] = []       ## (tempo, x) do corpo
var walk_end := 0.0

func _init() -> void:
	var pos := {"near": X0 + REST.near, "far": X0 + REST.far}
	body.append(Vector2(T0, X0))
	var n := 7
	for i in n:
		var foot := "near" if i % 2 == 0 else "far"
		var x: float = X0 + STEP_L * mini(i + 1, n - 1) + (REST[foot] if i >= n - 2 else REST[foot] * 0.25)
		var t := T0 + i * STEP_T
		steps.append({"foot": foot, "lift": t + DOUBLE, "land": t + STEP_T, "from": pos[foot], "to": x, "first": i == 0, "close": i == n - 1})
		pos[foot] = x
		body.append(Vector2(t + STEP_T, (pos.near + pos.far) / 2))
	walk_end = body[-1].x

static func ease5(u: float) -> float:
	u = clampf(u, 0, 1)
	return u * u * u * (u * (u * 6 - 15) + 10)

static func track(t: float, keys: Array) -> float:
	if t <= keys[0][0]: return keys[0][1]
	for i in range(1, keys.size()):
		if t <= keys[i][0]:
			return lerpf(keys[i - 1][1], keys[i][1], ease5((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])))
	return keys[-1][1]

## Distancia ombro-punho para um dado cotovelo: alvo de IK sem tranco perto da extensao total.
static func reach_for(flex: float) -> float:
	return sqrt(110.0 * 110 + 100.0 * 100 + 2 * 110.0 * 100 * cos(deg_to_rad(flex)))

func body_x(t: float) -> float:
	if t <= body[0].x: return body[0].y
	if t >= walk_end: return body[-1].y
	var i := 0
	while t > body[i + 1].x: i += 1
	var m := func(k: int) -> float:
		if k == 0 or k == body.size() - 1: return 0.0
		var a := body[k].y - body[k - 1].y
		var b := body[k + 1].y - body[k].y
		return 0.0 if a * b <= 0 else 2 * a * b / (a + b)
	return cubic_h(body[i].y, body[i + 1].y, m.call(i), m.call(i + 1), (t - body[i].x) / STEP_T)

static func cubic_h(a: float, b: float, ma: float, mb: float, u: float) -> float:
	var u2 := u * u
	var u3 := u2 * u
	return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * ma + (-2 * u3 + 3 * u2) * b + (u3 - u2) * mb

## Tornozelo para um pe' cujo ponto de contato esta' travado no chao.
static func planted(x: float, gy: float, pitch: float) -> Vector2:
	var pivot := BALL if pitch > 0 else HEEL
	return Vector2(x, gy) + Vector2(pivot.x, 0) - pivot.rotated(deg_to_rad(pitch))

func foot(side: String, t: float) -> Dictionary:
	var gy := FAR_Y if side == "far" else 0.0
	var x: float = X0 + REST[side]
	var prev = null
	var next = null
	for s in steps:
		if s.foot != side: continue
		if t >= s.land: prev = s; x = s.to
		elif next == null: next = s
	var off: float = 0.0 if next == null else (HEEL_OFF * (0.55 if next.first or next.close else 1.0))
	if next != null and t >= next.lift:   # balanco: unico trecho sem trava
		var u: float = (t - next.lift) / (next.land - next.lift)
		var land: float = 0.0 if next.close else TOE_UP
		var a := planted(next.from, gy, off)
		var b := planted(next.to, gy, land)
		var e := lerpf(u, ease5(u), 0.65)
		var pitch := lerpf(off, land, ease5(u * 1.1))
		var p := Vector2(lerpf(a.x, b.x, e), lerpf(a.y, b.y, e) - 20.0 * pow(sin(PI * u), 2))
		# a sola nunca pode atravessar o chao durante o balanco
		for c in [BALL, HEEL]:
			p.y = minf(p.y, gy - c.rotated(deg_to_rad(pitch)).y)
		return {"ankle": p, "pitch": pitch, "toe_flat": false, "toe": -off * (1 - ease5(u * 2.5)), "lock": null, "ground": gy}
	var pitch := 0.0
	if prev != null and not prev.close:
		pitch = TOE_UP * (1 - ease5((t - prev.land) / 0.13))
	if next != null:
		pitch += off * ease5(1 - (next.lift - t) / 0.24)
	# contato: qual ponto do solado esta' travado e onde
	var piv := BALL if pitch > 0 else HEEL
	return {"ankle": planted(x, gy, pitch), "pitch": pitch, "toe_flat": true, "toe": 0.0,
		"lock": {"id": "%s@%.1f" % [side, x], "point": Vector2(x + piv.x, gy), "local": piv, "flat": absf(pitch) < 0.01}, "ground": gy}

## Altura do quadril no agachamento, conduzida pelo angulo do joelho (9..106 graus).
## Conduzir pela altura faria o joelho "estalar" ao sair da perna esticada.
static func hip_height(squat: float) -> float:
	var leg := 300.0 * cos(deg_to_rad(lerpf(9.17, 106.0, squat)) / 2)
	var dx := -18.0 + 58.0 * squat
	return -45.0 - sqrt(leg * leg - dx * dx)

func pose(t: float) -> Dictionary:
	var fn := foot("near", t)
	var ff := foot("far", t)
	var walk := ease5((t - T0) / 0.5) * (1 - ease5((t - walk_end + 0.45) / 0.6))
	var cyc := (t - T0 - DOUBLE * 0.5) / STEP_T
	var squat := track(t, [[7.15, 0.0], [7.95, 1.0], [8.35, 1.0], [9.2, 0.0]])
	var breath := sin(TAU * t / DURATION * 3) * (1 - walk)   # ciclo inteiro em 10 s: a pose final e' igual a' inicial
	var settle := track(t, [[walk_end - 0.15, 0.0], [walk_end + 0.12, 1.0], [walk_end + 0.5, 0.0]])
	var p := {}
	p.foot_near = fn
	p.foot_far = ff
	p.hips_pos = Vector2(body_x(t) - 58 * squat, hip_height(squat) + 7 * walk + 5 * cos(TAU * cyc) * walk + 4 * settle)
	# rede de seguranca: se a perna nao alcanca, o quadril desce (o pe' nunca solta)
	for s in ["near", "far"]:
		var f: Dictionary = p["foot_" + s]
		var hx: float = p.hips_pos.x + (-6.0 if s == "near" else 12.0)
		var dx: float = f.ankle.x - hx
		p.hips_pos.y = maxf(p.hips_pos.y, f.ankle.y + (8.0 if s == "far" else 0.0) - sqrt(maxf(1, 299.6 * 299.6 - dx * dx)))
	var vx := (body_x(t) - body_x(t - 0.12)) / 0.12
	var acc := vx - (body_x(t - 0.12) - body_x(t - 0.24)) / 0.12
	var lift := track(t, [[4.15, 0.0], [5.0, 1.0], [6.45, 1.0], [7.05, 0.0]])
	var lean := 3.0 * walk - 2.0 * settle
	p.hips = 10 * squat
	p.spine = lean + 14 * squat - 2 * lift
	p.chest = 1.0 * walk + 12 * squat - 2 * lift + 0.8 * breath
	p.neck = -10 * squat - lean * 0.5
	p.head = -14 * squat - 3 * lift + 1.5 * cos(TAU * cyc + 0.8) * walk - 0.6 * breath + 2 * settle
	p.hair = clampf(vx * 0.018 + acc * 0.02 + 2.5 * sin(TAU * cyc) * walk - 5 * squat, -18, 18)
	# bracos: alvo de IK em coordenadas polares em volta do ombro
	var tl := t - 0.05
	var sw: float = (foot("far", tl).ankle.x - foot("near", tl).ankle.x - 48.0 * (1 - walk)) / STEP_L
	var wave := track(t, [[5.75, 0.0], [5.9, 1.0], [6.05, -1.0], [6.2, 1.0], [6.35, -1.0], [6.5, 0.0]])
	var swn: float = 24 * sw * walk
	var bent := track(t, [[5.2, 0.0], [5.8, 1.0], [6.45, 1.0], [7.0, 0.0]])
	p.arm_near = {
		"angle": 4 + swn + 102 * lift + 54 * squat + 5 * wave * lift,
		"reach": reach_for(16 + 10 * sw * walk - 6 * lift + 80 * bent + 18 * squat),
		"hand": 4 - 8 * wave * lift - 6 * lift, "fingers": 14 * (1 - lift) + 4 * squat}
	p.arm_far = {
		"angle": 15 - swn - 6 * walk + 50 * squat,
		"reach": reach_for(20 - 10 * sw * walk + 14 * squat),
		"hand": 6.0, "fingers": 18.0}
	# rosto
	var talk := 0.0
	for k in [[4.55, 0.8], [4.8, 0.45], [5.05, 0.9], [5.35, 0.5], [5.65, 0.85], [5.95, 0.6], [6.25, 0.75]]:
		talk = maxf(talk, k[1] * maxf(0, 1 - pow((t - k[0]) / 0.14, 2)))
	var blink := 0.0
	for b in [1.3, 3.0, 4.3, 6.75, 8.25, 9.55]:
		blink = maxf(blink, 1 - smoothstep(0.03, 0.11, absf(t - b)))
	var happy := track(t, [[4.0, 0.0], [4.5, 1.0], [6.6, 1.0], [7.1, 0.0]])
	var f := FaceControls.blend(FaceControls.preset("neutral"), FaceControls.preset("happy"), happy)
	f.eye_near = (f.eye_near - 0.12 * squat) * (1 - blink)
	f.eye_far = (f.eye_far - 0.12 * squat) * (1 - blink)
	f.brow_near += 0.35 * talk - 0.35 * blink - 0.4 * squat
	f.brow_far += 0.2 * talk - 0.35 * blink - 0.4 * squat
	f.mouth_open = talk
	f.mouth_wide = f.mouth_wide - 0.15 * talk
	f.look = Vector2(0.25 * walk + 0.5 * lift, 0.35 * squat - 0.3 * lift)
	p.face = f
	return p
