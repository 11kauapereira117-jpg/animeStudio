/**
 * V4 "look" (MOTOR_UPGRADE_V4 §2.4): light and colour per scene instead of the flat wash.
 * - the set's full-frame `screen` veil (a pale overlay that washed the contrast out) is dropped;
 * - the set art gets a contrast/saturation stretch (hex re-grade, no SVG filter: cheap to raster);
 * - the core lighting draws a key light (shadow crescent on the far side), a rim light in the
 *   scene's ACCENT colour on the near side, a light ambient and a vignette.
 * Palette: night = blue/violet + one warm accent; interior = warm + one cool accent.
 * Enabled by `look: "v4"` on the episode (or the scene); a scene may name a preset or override.
 */
type Layer = { id: string; z: number; art?: unknown };
type SetArt = { background: string; layers: unknown[] };

export interface LookPreset {
  /** A night preset: sets without their own night re-grade get a light blue one first. */
  night?: boolean;
  /** Contrast around mid grey (1 = none) and saturation (1 = none) for the set art. */
  contrast: number;
  saturation: number;
  /** Key light direction (degrees, 90 = from above) and colour; rim = the accent colour. */
  keyAngle: number;
  key: string;
  rim: string;
  rimOpacity: number;
  shadow: string;
  shadowOpacity: number;
  offset: number;
  ambient?: { color: string; opacity: number };
  vignette: { color: string; opacity: number };
}

export const LOOKS: Record<string, LookPreset> = {
  night: { night: true, contrast: 1.22, saturation: 1.18, keyAngle: 60, key: "#9fb0ff", rim: "#ffbf5e", rimOpacity: 1, shadow: "#1b1248", shadowOpacity: 0.5, offset: 14, ambient: { color: "#3a3270", opacity: 0.12 }, vignette: { color: "#07061a", opacity: 0.6 } },
  interior: { contrast: 1.15, saturation: 1.12, keyAngle: 70, key: "#ffe2b0", rim: "#8fd0ff", rimOpacity: 0.8, shadow: "#3a2540", shadowOpacity: 0.4, offset: 12, vignette: { color: "#1a0f14", opacity: 0.42 } },
  day: { contrast: 1.12, saturation: 1.12, keyAngle: 65, key: "#fff2d8", rim: "#ffffff", rimOpacity: 0.55, shadow: "#2c3050", shadowOpacity: 0.25, offset: 8, vignette: { color: "#10101c", opacity: 0.3 } },
};

/** Preset for a scene: explicit name, else night when the set is dark, else interior. */
export function pickLook(setId: string, setOptions: Record<string, any>, name?: string): LookPreset {
  if (name && LOOKS[name]) return LOOKS[name]!;
  const dark = setOptions.night === true || setOptions.dark === true || Number(setOptions.dark) >= 0.3 || setId === "casa";
  return dark ? LOOKS.night! : ["praca", "parque", "rua", "feira", "praca_d"].includes(setId) ? LOOKS.day! : LOOKS.interior!;
}

/** Drops the `screen` veil and stretches the set colours. */
export function gradeSet(art: SetArt, p: LookPreset): SetArt {
  const g = (svg: string) => svg.replace(/"(white|#fff)"/gi, '"#ffffff"').replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi, (m) => stretch(m, p));
  const layers = (art.layers as Layer[]).filter((l) => l.id !== "screen").map((l) => (typeof l.art !== "string" ? l : { ...l, art: g(l.art) }));
  return { background: stretch(art.background, p), layers };
}

/** Core `lighting` block (schema LightingSchema). */
export function lookLighting(p: LookPreset): Record<string, unknown> {
  return {
    ...(p.ambient ? { ambient: p.ambient } : {}),
    lights: [{ id: "key", type: "directional", angle: p.keyAngle, color: p.key, intensity: 1 }],
    shading: { light: "key", color: p.shadow, opacity: p.shadowOpacity, rim: p.rim, rimOpacity: p.rimOpacity, offset: p.offset, crowd: 4 },
    vignette: p.vignette,
  };
}

export function stretch(hex: string, p: Pick<LookPreset, "contrast" | "saturation">): string {
  let h = /^#([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(hex)?.[1];
  if (!h) return hex;
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const v = parseInt(h, 16);
  let c = [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  const l = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  c = c.map((x) => l + (x - l) * p.saturation).map((x) => (x - 128) * p.contrast + 128);
  return `#${c.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("")}`;
}
