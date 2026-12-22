class_name Validator
## Mede cada quadro com a mesma matematica de skinning da GPU e grava JSON.

func run(rig: CharacterRig, motion: MotionTest, fps: int, out: String, sabotage: String) -> void:
	var n := int(MotionTest.DURATION * fps)
	var parents := {}
	for b in rig.bones: parents[b] = rig.bones[b].get_parent()
	var m := {"frames": n, "bones": rig.info.size(), "helper_bones": rig.bones.size() - rig.info.size(), "layers": rig.layers.size(),
		"vertices": 0, "triangles": 0, "foot_drift_max": 0.0, "sole_below_ground_max": 0.0, "ik_error_max": 0.0, "limit_hits": 0,
		"hierarchy_changes": 0, "bone_length_error_max": 0.0, "stretch_max": 0.0, "stretch_min": 9.0, "flipped_max_pct": 0.0,
		"joint_accel_max_deg": 0.0, "return_pose_error_deg": 0.0, "worst": {}, "angles": {}, "locked_frames": 0, "track": [], "jolts": []}
	for l in rig.layers:
		m.vertices += l.verts.size()
		m.triangles += l.tris.size()
	var hist := {}
	var first := {}
	for i in n + 1:
		var t := float(i) / fps
		var p := motion.pose(t)
		rig.apply(p)
		Sabotage.apply(rig, sabotage, t)
		m.limit_hits += rig.limit_hits
		for b in parents:
			if rig.bones[b].get_parent() != parents[b]: m.hierarchy_changes += 1
		for b in rig.info:
			if rig.info[b].parent != "":
				m.bone_length_error_max = maxf(m.bone_length_error_max, rig.bones[b].position.distance_to(rig.info[b].pos))
		for k in rig.ik: _max(m, "ik_error_max", rig.ik[k].error, "%s t=%.2f" % [k, t])
		for s in ["near", "far"]:
			var f: Dictionary = p["foot_" + s]
			var g := rig.global_bone("foot_" + s)
			for c in [MotionTest.BALL, MotionTest.HEEL]:
				_max(m, "sole_below_ground_max", (g * c).y - f.ground, "%s t=%.2f" % [s, t])
			if f.lock != null:
				m.locked_frames += 1
				_max(m, "foot_drift_max", (g * (f.lock.local as Vector2)).distance_to(f.lock.point), "%s t=%.2f" % [s, t])
		var h0 := rig.global_bone("head")
		var lk = p.foot_near.lock
		m.track.append({"body_x": p.hips_pos.x, "eyes": [_xy(h0 * Vector2(10, -64)), _xy(h0 * Vector2(60, -64))],
			"open": [p.face.eye_near, p.face.eye_far], "mouth": p.face.mouth_open,
			"sole": null if lk == null or not lk.flat else [lk.id, lk.point.x - lk.local.x]})
		for b in rig.angles:
			var a: float = rig.angles[b]
			if not hist.has(b):
				hist[b] = []
				first[b] = a
				m.angles[b] = [a, a]
			m.angles[b] = [minf(m.angles[b][0], a), maxf(m.angles[b][1], a)]
			hist[b].append(a)
			var h: Array = hist[b]
			if h.size() > 2 and not b.begins_with("toe") and not b.begins_with("foot"):
				var acc := absf(h[-1] - 2 * h[-2] + h[-3])
				if acc > 4.0: m.jolts.append("%s t=%.2f %.1f" % [b, t, acc])
				_max(m, "joint_accel_max_deg", acc, "%s t=%.2f" % [b, t])
		for l in rig.layers:
			if l.part.ends_with("_ink"): continue
			var v := rig.deformed(l)
			var flips := 0
			for tr in l.tris:
				var r0: Vector2 = l.verts[tr[0]]
				var rest := Transform2D(l.verts[tr[1]] - r0, l.verts[tr[2]] - r0, Vector2.ZERO)
				var now := Transform2D(v[tr[1]] - v[tr[0]], v[tr[2]] - v[tr[0]], Vector2.ZERO)
				var d := now * rest.affine_inverse()
				var e := (d.x.x + d.y.y) / 2; var f2 := (d.x.x - d.y.y) / 2
				var g2 := (d.x.y + d.y.x) / 2; var h2 := (d.x.y - d.y.x) / 2
				var q := sqrt(e * e + h2 * h2); var r := sqrt(f2 * f2 + g2 * g2)
				_max(m, "stretch_max", q + r, "%s_%s t=%.2f" % [l.part, l.bone, t])
				if q - r < m.stretch_min:
					m.stretch_min = q - r
					m.worst["stretch_min"] = "%s_%s t=%.2f" % [l.part, l.bone, t]
				if q - r < 0: flips += 1
			_max(m, "flipped_max_pct", 100.0 * flips / l.tris.size(), "%s_%s t=%.2f" % [l.part, l.bone, t])
	for b in first: _max(m, "return_pose_error_deg", absf(hist[b][-1] - first[b]), b)
	var f := FileAccess.open(out, FileAccess.WRITE)
	f.store_string(JSON.stringify(m, "  "))
	f.close()
	print("metricas em ", out)

func _xy(v: Vector2) -> Array:
	return [v.x, v.y + 960]

func _max(m: Dictionary, k: String, v: float, where: String) -> void:
	if v > m[k]:
		m[k] = v
		m.worst[k] = where
