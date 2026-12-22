class_name DebugOverlay
extends Node2D
## So' e' instanciado no modo debug. O modo render nunca cria este no'.
var rig: CharacterRig
var pose := {}
var time := 0.0
var show_mesh := true

func _draw() -> void:
	if show_mesh:
		for l in rig.layers:
			if l.part.ends_with("_ink"): continue
			var v := rig.deformed(l)
			var lines := PackedVector2Array()
			for t in l.tris:
				lines.append_array([v[t[0]], v[t[1]], v[t[1]], v[t[2]]])
			draw_multiline(lines, Color(0, 0.35, 0.9, 0.22), 0.6)
	for n in rig.bones:
		var o := rig.global_bone(n).origin
		if not rig.info.has(n):                       # auxiliares de curva
			draw_circle(o, 3, Color("ff9500"))
			continue
		for c in rig.bones[n].get_children():
			if c is Bone2D and rig.info.has(String(c.name)):
				var e := rig.global_bone(c.name).origin
				var side := (e - o).orthogonal().normalized() * 6
				var m := o.lerp(e, 0.18)
				draw_colored_polygon(PackedVector2Array([o, m + side, e, m - side]) if o.distance_to(e) > 1 else PackedVector2Array([o, o + Vector2(1, 0), o + Vector2(0, 1)]), Color(0.1, 0.9, 0.45, 0.75))
	for n in rig.info:
		var o := rig.global_bone(n).origin
		draw_circle(o, 6.5, Color.BLACK)
		draw_circle(o, 4.5, Color("ff2d55"))
	for k in rig.ik:                                   # alvos de IK
		var g: Vector2 = rig.ik[k].target
		draw_arc(g, 13, 0, TAU, 24, Color("ffe600"), 3)
	for s in ["near", "far"]:                          # trava dos pes
		var f: Dictionary = pose["foot_" + s]
		if f.lock != null:
			draw_rect(Rect2(f.lock.point - Vector2(9, 4), Vector2(18, 12)), Color("00e5ff"))
	var font := ThemeDB.fallback_font
	var y := -900.0
	draw_string(font, Vector2(30, y), "DEBUG  t=%.2fs   IK: amarelo   foot lock: ciano   curva: laranja" % time, 0, -1, 24, Color("202020"))
	for n in ["thigh_near", "shin_near", "foot_near", "arm_near", "fore_near", "thigh_far", "shin_far"]:
		y += 27
		draw_string(font, Vector2(30, y), "%s  %.0f°  [%d, %d]" % [n, rig.angles[n], rig.info[n].limit[0], rig.info[n].limit[1]], 0, -1, 20, Color("202020"))
