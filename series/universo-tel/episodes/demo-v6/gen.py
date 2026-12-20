"""Demo V6 (30 s): the first 30 s of EP04 (portal, crowd, held pizza, pizzeria reveal, running, the wish,
the epic world) rebuilt on the V6 engine, to compare quality and production time with V5.1 on the
same stretch. V6 changes visible here: actors can no longer sink behind the ground plane, the pizza is
HELD (the new level grip) instead of floating, loudness normalised; QA + contact sheet in the pipeline."""
import json, os, re
here = os.path.dirname(os.path.abspath(__file__))
E = os.path.join(here, "../ep04-garoto-nunca-acerta")
END = 29.7
r = json.load(open(os.path.join(E, "roteiro.json")))
w = [x for x in json.load(open(os.path.join(E, "palavras.json"))) if x["end"] <= END]
json.dump(w, open(os.path.join(here, "palavras.json"), "w"), ensure_ascii=False)
cue = lambda v: isinstance(v, str) and re.match(r"c(\d+)", v) and int(re.match(r"c(\d+)", v).group(1)) > 9
r["episode"] = "demo-v6"; r["title"] = "Demo V6"
r["scenes"] = r["scenes"][:5]; r["scenes"][-1]["end"] = "end"
r["music"] = [m for m in r["music"] if not cue(m["from"])]
r["ambience"] = [m for m in r["ambience"] if not cue(m["from"])]
for m in r["music"] + r["ambience"]:
    if cue(m["to"]): m["to"] = "end"
s02 = r["scenes"][1]
# V6: Douglas HOLDS the infinite pizza (grip "level": flat, at the chest, never turning with the forearm)
s02["objects"]["pz"] = {"kind": "pizzaWhole", "heldBy": "douglas", "anchor": "hand", "scale": 0.55, "hidden": True}
s02["beats"] = [b for b in s02["beats"] if not (b.get("object") == "pz" and b.get("do") == "obj" and "to" in b)]
s02["beats"] = [b for b in s02["beats"] if not (b.get("do") == "clip" and b.get("clip") == "offerItem")]
# V6 fix (contact sheet, 7.5 s): the joy reaction raised the holding arm and put the pizza over his face
s02["beats"] = [b for b in s02["beats"] if not (b.get("do") == "react" and b.get("actor") == "douglas")]
s02["actors"]["extra77"] = {"x": 820, "y": 1500, "scale": 0.82, "z": -1, "facing": "left", "view": "q24", "emotion": "surprised"}
s02["beats"].append({"at": "c3+1.3", "do": "clip", "actor": "extra77", "clip": "cheer", "dur": 1.2})
json.dump(r, open(os.path.join(here, "roteiro.json"), "w"), ensure_ascii=False, indent=1)
print("roteiro.json written")
