"""
Editing study of the reference clips (Stage 3): cuts, shot lengths, zooms, pans and shakes,
measured frame by frame at 30 fps.

Research-only tool (not part of the series build). Needs OpenCV in a throwaway venv:
    python3 -m venv /tmp/cv && /tmp/cv/bin/pip install opencv-python-headless numpy
    /tmp/cv/bin/python research/edit_study.py <clip.mp4>... > research/edit_study.json

Per pair of consecutive frames, ORB features are matched and a similarity transform
(scale, rotation, translation) is fitted with RANSAC. A cut is a frame whose colour histogram
breaks from the previous one AND whose features do not match. Runs of frames scaling the same way
are zoom moves: their length in frames, the total factor, where the fastest frame sits (ease) and
whether a small move back follows within 4 frames (overshoot + settle).
"""
import json
import sys

import cv2
import numpy as np

W = 288  # analysis width (px)


def frames(path):
    cap = cv2.VideoCapture(path)
    while True:
        ok, f = cap.read()
        if not ok:
            break
        h, w = f.shape[:2]
        yield cv2.resize(f, (W, int(h * W / w)))


def hist(f):
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    h = cv2.calcHist([hsv], [0, 1], None, [24, 16], [0, 180, 0, 256])
    return cv2.normalize(h, h).flatten()


orb = cv2.ORB_create(700)
bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)


def motion(a, b):
    ka, da = orb.detectAndCompute(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), None)
    kb, db = orb.detectAndCompute(cv2.cvtColor(b, cv2.COLOR_BGR2GRAY), None)
    if da is None or db is None or len(ka) < 12 or len(kb) < 12:
        return None
    m = bf.match(da, db)
    if len(m) < 12:
        return None
    pa = np.float32([ka[x.queryIdx].pt for x in m])
    pb = np.float32([kb[x.trainIdx].pt for x in m])
    M, inl = cv2.estimateAffinePartial2D(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=2.0)
    if M is None or inl.sum() < 10:
        return None
    s = float(np.hypot(M[0, 0], M[1, 0]))
    return {"s": s, "tx": float(M[0, 2]) / W, "ty": float(M[1, 2]) / W, "rot": float(np.degrees(np.arctan2(M[1, 0], M[0, 0]))), "inl": int(inl.sum())}


def study(path):
    prev = None
    ph = None
    per = []  # per frame: None at a cut, else the motion from the previous frame
    for f in frames(path):
        h = hist(f)
        if prev is None:
            per.append("cut")
        else:
            corr = cv2.compareHist(ph, h, cv2.HISTCMP_CORREL)
            mo = motion(prev, f)
            if corr < 0.55 and (mo is None or mo["inl"] < 25):
                per.append("cut")
            else:
                per.append(mo)
        prev, ph = f, h
    n = len(per)
    cuts = [i for i, p in enumerate(per) if p == "cut"]
    shots = [b - a for a, b in zip(cuts, cuts[1:] + [n])]
    ls = [np.log(p["s"]) if isinstance(p, dict) else 0.0 for p in per]
    # Zoom moves: runs of |log scale| > 0.4 %/frame of one sign (within a shot).
    zooms = []
    i = 0
    while i < n:
        if abs(ls[i]) > 0.004 and per[i] != "cut":
            sg = np.sign(ls[i])
            j = i
            while j < n and per[j] != "cut" and np.sign(ls[j]) == sg and abs(ls[j]) > 0.0015:
                j += 1
            run = ls[i:j]
            total = float(np.exp(sum(run)))
            if abs(np.log(total)) > 0.03:
                peak = int(np.argmax(np.abs(run)))
                back = [ls[k] for k in range(j, min(n, j + 4)) if per[k] != "cut" and np.sign(ls[k]) == -sg and abs(ls[k]) > 0.0015]
                hold = 0
                k = j
                while k < n and per[k] != "cut" and abs(ls[k]) < 0.0015:
                    hold += 1
                    k += 1
                zooms.append({
                    "frame": i, "frames": j - i, "factor": round(total, 3), "peakAt": round(peak / max(1, j - i - 1), 2),
                    "peakPerFrame": round(float(np.exp(abs(run[peak]))), 3), "overshootBack": round(float(np.exp(-sum(back))) if back else 1.0, 3),
                    "holdAfter": hold,
                })
            i = j
        else:
            i += 1
    tx = [abs(p["tx"]) if isinstance(p, dict) else 0 for p in per]
    whips = sum(1 for k in range(n) if tx[k] > 0.06)
    # Shake: short alternating translations (sign flips within 3 frames, amplitude > 0.4 %).
    shake = 0
    for k in range(2, n):
        a, b = per[k - 1], per[k]
        if isinstance(a, dict) and isinstance(b, dict) and a["tx"] * b["tx"] < 0 and min(abs(a["tx"]), abs(b["tx"])) > 0.004:
            shake += 1
    return {
        "file": path.split("/")[-1], "frames": n, "seconds": round(n / 30, 1),
        "shots": len(shots), "shotFrames": {"median": int(np.median(shots)), "p25": int(np.percentile(shots, 25)), "p75": int(np.percentile(shots, 75)), "min": int(min(shots)), "max": int(max(shots))},
        "zoomIns": [z for z in zooms if z["factor"] > 1], "zoomOuts": [z for z in zooms if z["factor"] < 1],
        "whipFrames": whips, "shakeFrames": shake,
    }


if __name__ == "__main__":
    out = [study(p) for p in sys.argv[1:]]
    print(json.dumps(out, indent=1))
