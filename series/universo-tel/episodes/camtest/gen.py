# Camera-language test (10 s): static shots, 1 slow push in 4, whip blur on some cuts (post), object close with DOF, group shot.
import json
d = json.load(open("../ep10-cabelo/roteiro.json"))
def A(x, facing="right", emo="neutral", **k): return {"x": x, "facing": facing, "view": "q24", "emotion": emo, "life": True, **k}
def cut(t, z): return [{"at": "+0", "move": "cut", "target": t, "zoom": z, "lag": 0}]
S = [
 # 1 group: 5 side by side, still, micro-animation only (life: blink/breath; one talks)
 dict(start=0, set="praca", actors={"k": A(240, character="kevin", emo="happy"), "j": A(400, character="juliaC", emo="happy"), "p": A(560, "left", character="paiK"), "m": A(720, "left", character="maeK", emo="happy"), "b": A(880, "left", character="barbeiro")},
      beats=[{"at": "+0", "do": "talk", "actor": "p", "until": "+1.95"}], camera=cut([560, 1180], 1.22)),
 # 2 object close (approved prop), set behind blurred by DOF
 dict(start=2.0, set="praca", actors={}, objects={"tr": {"kind": "calendar", "x": 540, "y": 1000, "scale": 1.0, "z": 9}}, beats=[], dof={"wide": 10, "max": 16}, captions_="high", camera=cut([540, 1000], 2.6)),
 # 3 close, static
 dict(start=4.0, set="praca", actors={"j": A(540, character="juliaC", emo="happy")}, beats=[{"at": "+0", "do": "talk", "actor": "j", "until": "+1.95"}], camera=cut([540, 1120], 2.8)),
 # 4 the one slow push (5%/s)
 dict(start=6.0, set="praca", actors={"k": A(540, "left", character="kevin", emo="surprised")}, beats=[],
      camera=[{"at": "+0", "move": "cut", "target": [540, 1250], "zoom": 1.5, "lag": 0}, {"at": "+0", "move": "track", "target": [540, 1230], "zoom": 1.65}]),
 # 5 two-shot, static
 dict(start=8.0, set="praca", actors={"p": A(400, character="paiK"), "m": A(680, "left", character="maeK", emo="happy")}, beats=[{"at": "+0", "do": "talk", "actor": "m", "until": "+1.95"}], camera=cut([540, 1250], 1.3)),
]
for i, s in enumerate(S):
    s.update(id=f"s{i+1:02d}", end=S[i+1]["start"] if i + 1 < len(S) else 10.0, pacing=False, captions=s.pop("captions_", "low")); s.setdefault("objects", {})
d.update(episode="camtest", title="Camera test", scenes=S, music=d["music"][:1])
for m in d["music"]: m.update({"from": "start", "to": "end"})
d.pop("ambience", None)
json.dump(d, open("roteiro.json", "w"), ensure_ascii=False, indent=1)
