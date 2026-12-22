class_name GroundShadow
extends Node2D
var x := 0.0
var spread := 1.0
func _draw() -> void:
	draw_set_transform(Vector2(x, -4), 0, Vector2(1, 0.13))
	for i in 24: draw_circle(Vector2.ZERO, (90 + i * 4) * spread, Color(0.25, 0.15, 0.2, 0.016))
