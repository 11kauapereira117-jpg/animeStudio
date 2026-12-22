extends Node
## Uso: godot --path . -- --mode=render|debug|matte|validate [--out=arquivo] [--frames=0,30] [--face=happy|surprised|angry|sad] [--sabotage=...]
##   render   personagem final (nenhum no' de depuracao e' criado)
##   debug    ossos, juntas, malha, alvos de IK e trava dos pes
##   matte    so' o personagem sobre magenta, para a analise de pixels
##   validate mede a animacao na CPU e grava JSON
## Sem --out abre a janela interativa; a tecla D alterna a depuracao.

const FPS := 30
## Supersampling: desenha em 4K e reduz para 1080p. O matte e' so' para analise e fica em 1x.
var SS := 2
const SIZE := Vector2i(1920, 1080)
const GROUND := 960.0

var opt := {"mode": "render", "out": "", "frames": "", "sabotage": "", "face": ""}
var rig: CharacterRig
var motion := MotionTest.new()
var world: Node2D
var shadow: GroundShadow
var overlay: DebugOverlay
var clock := 0.0

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var kv := a.trim_prefix("--").split("=", true, 1)
		if not opt.has(kv[0]) or kv.size() < 2:
			push_error("opcao desconhecida: " + a); get_tree().quit(2); return
		opt[kv[0]] = kv[1]
	if opt.mode not in ["render", "debug", "matte", "validate"]:
		push_error("modo desconhecido: " + opt.mode); get_tree().quit(2); return
	if opt.mode == "matte": SS = 1
	var host: Node = self
	var vp: SubViewport
	if opt.out != "" and opt.mode != "validate":
		vp = SubViewport.new()
		vp.size = SIZE * SS
		vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		add_child(vp)
		vp.canvas_transform = Transform2D().scaled(Vector2.ONE * SS)
		host = vp
	else:
		get_viewport().canvas_transform = Transform2D().scaled(Vector2.ONE * 720.0 / SIZE.y)
	_build(host)
	if opt.mode == "validate":
		Validator.new().run(rig, motion, FPS, opt.out if opt.out != "" else "out/metrics.json", opt.sabotage)
		get_tree().quit()
	elif vp != null:
		await _export(vp)
		get_tree().quit()

func _build(host: Node) -> void:
	if opt.mode == "matte":
		var r := ColorRect.new()
		r.color = Color.MAGENTA
		r.size = SIZE
		host.add_child(r)
	else:
		host.add_child(TestStage.new())
	world = Node2D.new()
	world.position = Vector2(0, GROUND)
	host.add_child(world)
	if opt.mode != "matte":
		shadow = GroundShadow.new()
		world.add_child(shadow)
	rig = CharacterRig.new()
	rig.name = "Character"
	world.add_child(rig)
	rig.build()
	if opt.mode == "debug": _toggle_debug()

func _toggle_debug() -> void:
	if overlay != null:
		overlay.queue_free()
		overlay = null
		rig.modulate = Color.WHITE
		return
	overlay = DebugOverlay.new()
	overlay.rig = rig
	world.add_child(overlay)
	rig.modulate = Color(1, 1, 1, 0.8)

func show_time(t: float) -> void:
	var p := motion.pose(t)
	if opt.face != "": p.face = FaceControls.preset(opt.face)
	rig.apply(p)
	Sabotage.apply(rig, opt.sabotage, t)
	if shadow != null:
		shadow.x = p.hips_pos.x + 12
		shadow.queue_redraw()
	if overlay != null:
		overlay.pose = p
		overlay.time = t
		overlay.queue_redraw()

func _export(vp: SubViewport) -> void:
	var list := []
	if opt.frames != "":
		for f in opt.frames.split(","): list.append(int(f))
	else:
		list = range(int(MotionTest.DURATION * FPS))
	var f := FileAccess.open(opt.out, FileAccess.WRITE)   # rgb24 bruto, lido pelo ffmpeg
	for i in list:
		show_time(float(i) / FPS)
		await get_tree().process_frame
		await RenderingServer.frame_post_draw
		var img := vp.get_texture().get_image()
		img.convert(Image.FORMAT_RGB8)
		if SS > 1: img.resize(SIZE.x, SIZE.y, Image.INTERPOLATE_BILINEAR)   # reducao exata 2:1 = media 2x2
		f.store_buffer(img.get_data())
	f.close()
	print("quadros: ", list.size())

func _process(dt: float) -> void:
	if opt.out == "" and opt.mode != "validate" and rig != null:
		clock = fmod(clock + dt, MotionTest.DURATION)
		show_time(clock)

func _unhandled_key_input(e: InputEvent) -> void:
	if e.is_pressed() and not e.is_echo() and e.keycode == KEY_D: _toggle_debug()
