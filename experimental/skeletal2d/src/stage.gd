class_name TestStage
extends Node2D
## Cenario neutro. As marcas do piso sao fixas e servem de regua para ver deslize.

func _draw() -> void:
	var bg := PackedVector2Array([Vector2(-20, -20), Vector2(1940, -20), Vector2(1940, 870), Vector2(-20, 870)])
	draw_polygon(bg, PackedColorArray([Color("bfe0ea"), Color("bfe0ea"), Color("f6efe0"), Color("f6efe0")]))
	draw_circle(Vector2(1500, 330), 120, Color("fdf6e3"))
	for h in [[200, 900, 420, "d3e3d6"], [900, 940, 500, "c9ddcf"], [1650, 900, 430, "d3e3d6"]]:
		draw_circle(Vector2(h[0], h[1] + 120), h[2], Color(h[3]))
	draw_rect(Rect2(-20, 850, 1960, 260), Color("d9b98f"))
	draw_rect(Rect2(-20, 850, 1960, 8), Color("b9966d"))
	for i in 17:
		var x := i * 120.0
		draw_line(Vector2(960 + (x - 960) * 0.94, 858), Vector2(960 + (x - 960) * 1.25, 1090), Color("c7a57b"), 3)
	draw_line(Vector2(-20, 985), Vector2(1940, 985), Color("c7a57b"), 3)
