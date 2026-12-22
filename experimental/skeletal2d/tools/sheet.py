#!/usr/bin/env python3
"""Folha de quadros: sheet.py raw saida.png colunas [recorte x y w h] [escala]"""
import sys
import numpy as np
from PIL import Image
raw = np.fromfile(sys.argv[1], np.uint8).reshape(-1, 1080, 1920, 3)
cols = int(sys.argv[3]); x, y, w, h = map(int, sys.argv[4:8]) if len(sys.argv) > 7 else (0, 0, 1920, 1080)
k = float(sys.argv[8]) if len(sys.argv) > 8 else .33
im = [Image.fromarray(f[y:y+h, x:x+w]).resize((int(w*k), int(h*k)), Image.LANCZOS) for f in raw]
W, H = im[0].size
s = Image.new("RGB", (W*cols, H*-(-len(im)//cols)))
for i, f in enumerate(im): s.paste(f, (i % cols*W, i//cols*H))
s.save(sys.argv[2])
