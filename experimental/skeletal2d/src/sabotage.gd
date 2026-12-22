class_name Sabotage
## Defeitos propositais, para provar que o validador reprova o que deve reprovar.
static func apply(rig: CharacterRig, kind: String, t: float) -> void:
	match kind:
		"": pass
		"slide": rig.bones.hips.position.x += 12 * sin(t * 6)
		"detach":
			for l in rig.layers:
				if l.bone == "arm_near": l.node.position = Vector2(230, -40)
		"no_eyes": rig.face.visible = false
		"kink":
			for n in rig.bones:
				if n.begins_with("knee_") or n.begins_with("elbow_"): rig.bones[n].rotation = 0
		"bones":
			if not rig.has_node("Leak"):
				var o := DebugOverlay.new()
				o.name = "Leak"
				o.rig = rig
				o.pose = MotionTest.new().pose(t)
				o.show_mesh = false
				rig.add_child(o)
			rig.get_node("Leak").queue_redraw()
		_: push_error("sabotagem desconhecida: " + kind)
