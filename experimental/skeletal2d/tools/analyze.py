#!/usr/bin/env python3
"""Confere a animacao com limites explicitos: metricas da malha (validator.gd) + pixels renderizados.
analyze(metrics, matte_raw, final_raw, debug_raw, frames) -> lista de (item, valor, limite, ok)"""
import json
from multiprocessing import Pool
import numpy as np
from scipy import ndimage
DEBUG = [(0xff, 0x2d, 0x55), (0xff, 0xe6, 0x00), (0x00, 0xe5, 0xff), (0xff, 0x95, 0x00)]

def load(p): return np.memmap(p, np.uint8, "r").reshape(-1, 1080, 1920, 3)

def near(img, c, tol):
    ok = np.ones(img.shape[:2], bool)
    for k in range(3): ok &= (img[..., k] >= max(0, c[k]-tol)) & (img[..., k] <= min(255, c[k]+tol))
    return ok

def matte_frame(job):
    path, i, eyes, opened = job
    img = np.asarray(load(path)[i])
    return pieces(img) != 1, not all(eye_ok(img, e, o) for e, o in zip(eyes, opened))

def debug_count(job):
    img = np.asarray(load(job[0])[job[1]])
    return int(sum(near(img, c, 3).sum() for c in DEBUG))

def pieces(img):
    """Quantos pedacos separados (>= 12 px) tem a silhueta."""
    _, n = ndimage.label(~near(img, (255, 0, 255), 60), np.ones((3, 3)))
    if n == 0: return 0
    return int((np.bincount(_.ravel())[1:] >= 12).sum())

def eye_ok(img, eye, opened):
    x, y = int(eye[0]), int(eye[1])
    w = img[y-30:y+26, x-20:x+21].astype(np.int16)
    ink = (w.max(-1) < 90).sum()
    white = near(w, (255, 253, 248), 14).sum()
    # aberto: precisa de esclera visivel; fechado: precisa da linha dos cilios
    return ink >= 60 and (opened < 0.5 or white >= 40)

def analyze(metrics, matte=None, final=None, debug=None, frames=None, jobs=4):
    with Pool(jobs) as pool: return _analyze(pool, metrics, matte, final, debug, frames)

def _analyze(pool, metrics, matte, final, debug, frames):
    m = json.load(open(metrics)); tr = m["track"]; r = []
    def le(name, v, lim): r.append((name, round(float(v), 4), f"<= {lim}", bool(v <= lim)))
    def eq(name, v, want): r.append((name, v, f"= {want}", v == want))
    le("Deslize do pe' travado (px, malha)", m["foot_drift_max"], 0.1)
    le("Sola abaixo do chao (px)", m["sole_below_ground_max"], 0.5)
    le("Erro da IK (px)", m["ik_error_max"], 0.1)
    eq("Angulos cortados pelos limites anatomicos", int(m["limit_hits"]), 0)
    eq("Mudancas na hierarquia de ossos", int(m["hierarchy_changes"]), 0)
    le("Variacao no comprimento dos ossos (px)", m["bone_length_error_max"], 0.001)
    le("Esticamento maximo da malha (x)", m["stretch_max"], 2.2)
    le("Triangulos invertidos, pior camada/quadro (%)", m["flipped_max_pct"], 3.0)
    le("Tranco articular (graus/quadro^2)", m["joint_accel_max_deg"], 6)
    le("Pose final x inicial (graus)", m["return_pose_error_deg"], 0.01)
    if matte:
        a = load(matte); fr = frames or list(range(len(a)))
        res = pool.map(matte_frame, [(matte, i, tr[f]["eyes"], tr[f]["open"]) for i, f in enumerate(fr)])
        eq("Quadros com pecas desconectadas", sum(x[0] for x in res), 0)
        eq("Quadros com olho ausente", sum(x[1] for x in res), 0)
        worst = 0; pairs = 0
        for i in range(1, len(fr)):
            s0, s1 = tr[fr[i-1]]["sole"], tr[fr[i]]["sole"]
            if fr[i] == fr[i-1] + 1 and s0 and s1 and s0[0] == s1[0]:
                x = int(round(s0[1]))
                p, q = (np.asarray(a[k][950:962, x-34:x+80], np.int16) for k in (i-1, i))
                worst = max(worst, np.abs(p-q).mean()); pairs += 1
        if pairs: le(f"Mudanca de pixels na sola plantada ({pairs} pares)", worst, 1.0)
        if len(a) == 301:
            dx = tr[300]["body_x"] - tr[0]["body_x"]; k = int(round(dx))
            le("Aparencia: quadro inicial x final (dif. media 0-255)", np.abs(a[0][:, :1920-k].astype(int) - a[300][:, k:]).mean(), 0.05)
    if final:
        eq("Pixels de depuracao no video final", sum(pool.map(debug_count, [(final, i) for i in range(len(load(final)))])), 0)
    if debug:
        n = min(pool.map(debug_count, [(debug, i) for i in range(len(load(debug)))]))
        r.append(("Controle: pixels de depuracao no modo debug (min./quadro)", n, ">= 200", n >= 200))
    return r

def show(rows):
    for n, v, l, ok in rows: print(("OK   " if ok else "FALHA"), n, "|", v, "|", l)
    return all(x[3] for x in rows)
