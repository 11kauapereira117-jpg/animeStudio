/**
 * The camera post blur in memory, on the RGBA the rasterizer returns (no ImageMagick process, no
 * PNG round trip). Same operations and parameters as applyPost (src/cine/render.ts):
 *  - zoom: the mean of the frame and 5 copies scaled about the centre by 1 + amount·i/5;
 *  - motion: a Gaussian of σ = length / 2.5 along the angle (ImageMagick averages two opposite
 *    one-sided motion blurs, i.e. a symmetric Gaussian), done as three running-mean passes along
 *    the direction (a box³ ≈ Gaussian), O(1) per pixel whatever the length.
 * Equivalence with ImageMagick is measured in research/PERFORMANCE.md.
 */
import type { PostOp } from "../cine/camera";

function zoomBlur(src: Uint8Array, w: number, h: number, amount: number, cx: number, cy: number): Uint8Array {
  const n = 6, acc = new Float32Array(w * h * 4);
  for (let i = 0; i < src.length; i++) acc[i] = src[i]!;
  for (let k = 1; k < n; k++) {
    const s = 1 + (amount * k) / (n - 1), inv = 1 / s;
    for (let y = 0; y < h; y++) {
      const sy = cy + (y + 0.5 - cy) * inv - 0.5;
      const y0 = Math.max(0, Math.min(h - 1, Math.floor(sy))), y1 = Math.min(h - 1, y0 + 1), fy = Math.max(0, Math.min(1, sy - y0));
      for (let x = 0; x < w; x++) {
        const sx = cx + (x + 0.5 - cx) * inv - 0.5;
        const x0 = Math.max(0, Math.min(w - 1, Math.floor(sx))), x1 = Math.min(w - 1, x0 + 1), fx = Math.max(0, Math.min(1, sx - x0));
        const a = (y0 * w + x0) * 4, b = (y0 * w + x1) * 4, c = (y1 * w + x0) * 4, d = (y1 * w + x1) * 4, o = (y * w + x) * 4;
        for (let ch = 0; ch < 4; ch++) {
          const top = src[a + ch]! + (src[b + ch]! - src[a + ch]!) * fx, bot = src[c + ch]! + (src[d + ch]! - src[c + ch]!) * fx;
          acc[o + ch]! += top + (bot - top) * fy;
        }
      }
    }
  }
  const out = new Uint8Array(src.length);
  for (let i = 0; i < out.length; i++) out[i] = Math.round(acc[i]! / n);
  return out;
}

/** One running-mean pass of width 2r+1 along the lines of direction (dx, dy) (major axis step 1). */
function boxAlong(src: Float32Array, dst: Float32Array, w: number, h: number, dx: number, dy: number, r: number) {
  // walk lines parallel to the direction; each line starts on the image border it enters from
  const major = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
  const sx = major === "x" ? Math.sign(dx) || 1 : dx / Math.abs(dy), sy = major === "x" ? dy / Math.abs(dx) : Math.sign(dy) || 1;
  const L = major === "x" ? w : h;
  const idx = new Int32Array(L + 2 * r), buf = new Float32Array(4);
  const starts: [number, number][] = [];
  // a line for every pixel of the minor axis, over-covered so every pixel is reached once
  const span = major === "x" ? h + Math.ceil(Math.abs(sy) * w) + 2 : w + Math.ceil(Math.abs(sx) * h) + 2;
  for (let i = 0; i < span; i++) {
    if (major === "x") starts.push([sx > 0 ? 0 : w - 1, (sy > 0 ? i - Math.ceil(Math.abs(sy) * w) : i)]);
    else starts.push([(sx > 0 ? i - Math.ceil(Math.abs(sx) * h) : i), sy > 0 ? 0 : h - 1]);
  }
  for (const [x0, y0] of starts) {
    // pixel indices along the line, clamped at the borders (edge virtual pixels) for the window
    let first = -1, last = -1;
    for (let t = -r; t < L + r; t++) {
      const tt = Math.max(0, Math.min(L - 1, t));
      const x = Math.round(x0 + sx * tt), y = Math.round(y0 + sy * tt);
      const inside = x >= 0 && x < w && y >= 0 && y < h;
      idx[t + r] = inside ? y * w + x : -1;
      if (inside && t >= 0 && t < L) { if (first < 0) first = t; last = t; }
    }
    if (first < 0) continue;
    // clamp the window to the part of the line inside the image (edge pixels repeat)
    for (let t = -r; t < L + r; t++) { const c = Math.max(first, Math.min(last, t)); idx[t + r] = idx[c + r]!; }
    buf.fill(0);
    for (let t = first - r; t <= first + r; t++) { const p = idx[t + r]! * 4; for (let c = 0; c < 4; c++) buf[c]! += src[p + c]!; }
    const k = 1 / (2 * r + 1);
    for (let t = first; t <= last; t++) {
      const p = idx[t + r]! * 4;
      for (let c = 0; c < 4; c++) dst[p + c] = buf[c]! * k;
      const add = idx[t + r + 1 + r]! * 4, sub = idx[t + r - r]! * 4;
      for (let c = 0; c < 4; c++) buf[c]! += src[add + c]! - src[sub + c]!;
    }
  }
}

function motionBlur(src: Uint8Array, w: number, h: number, sigma: number, angle: number): Uint8Array {
  const a = (angle * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a);
  // box width for 3 passes ≈ Gaussian σ (step length along the line is 1/max(|dx|,|dy|) px)
  const step = 1 / Math.max(Math.abs(dx), Math.abs(dy));
  const s = sigma / step, r = Math.max(0, Math.round((Math.sqrt((12 * s * s) / 3 + 1) - 1) / 2));
  let A = Float32Array.from(src), B = new Float32Array(src.length);
  for (let i = 0; i < 3; i++) { B.set(A); boxAlong(A, B, w, h, dx, dy, r); [A, B] = [B, A]; }
  const out = new Uint8Array(src.length);
  for (let i = 0; i < out.length; i++) out[i] = Math.max(0, Math.min(255, Math.round(A[i]!)));
  return out;
}

/** applyPost on RGBA in memory (straight alpha; episode frames are opaque). */
export function postRGBA(px: Uint8Array, w: number, h: number, op: PostOp): Uint8Array {
  let out = px;
  if (op.zoom) out = zoomBlur(out, w, h, op.zoom.amount, op.zoom.centre[0] * w, op.zoom.centre[1] * Math.round((w * 16) / 9));
  if (op.motion) out = motionBlur(out, w, h, op.motion.length / 2.5, op.motion.angle);
  return out;
}
