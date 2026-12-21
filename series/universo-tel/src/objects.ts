/**
 * Scene objects: things that are not worn — a ring, a bouquet, a gift box, a charger… They are
 * engine props: placed in the scene, grabbed by a hand (`grab`), let go (`release`, with a velocity),
 * thrown or dropped with the engine's physics (`body`), or moved by keyed tracks (the `obj` beat).
 * Art origin = the point the hand holds (or the bottom centre for things that sit), in scene px at
 * scale 1 (a character is ~560 px tall).
 */
import { objectDef2, OBJECT_KINDS2, type ObjectKind2 } from "./objects2";
import { objectDef3, OBJECT_KINDS3, type ObjectKind3 } from "./objects3";
import { objectDef4, OBJECT_KINDS4, type ObjectKind4 } from "./objects4";
import { objectDef5, OBJECT_KINDS5, type ObjectKind5 } from "./objects5";

export type ObjectKind = "ring" | "bouquet" | "hanky" | "giftBox" | "charger" | "fork" | "camera" | "calendar" | "mask" | "pepper" | "crumb" | "counter" | "phone" | "pepperMill" | "broom" | "menu" | "pills" | "status" | ObjectKind2 | ObjectKind3 | ObjectKind4 | ObjectKind5;

export interface ObjectDef {
  art: string;
  /** Physics when dropped or thrown (engine BodySchema). */
  body?: { type: "dynamic"; shape: { circle: number } | { box: [number, number] }; restitution?: number; friction?: number; angularVelocity?: number };
  /** Engine grab options (anchor defaults to "hand"). */
  grab?: Record<string, unknown>;
}

export const OBJECT_KINDS: ObjectKind[] = ["ring", "bouquet", "hanky", "giftBox", "charger", "fork", "camera", "calendar", "mask", "pepper", "crumb", "counter", "phone", "pepperMill", "broom", "menu", "pills", "status", ...OBJECT_KINDS2, ...OBJECT_KINDS3, ...OBJECT_KINDS4, ...OBJECT_KINDS5];

/** Episode-local objects (episodes/<id>/extras.ts registers them; the engine stays untouched). */
export const EXTRA_OBJECTS: Record<string, (ink: string, line: number, label: string) => ObjectDef> = {};
export function objectDef(kind: ObjectKind, ink: string, line: number, label = ""): ObjectDef {
  if (EXTRA_OBJECTS[kind]) return EXTRA_OBJECTS[kind]!(ink, line, label);
  if ((OBJECT_KINDS2 as string[]).includes(kind)) return objectDef2(kind as ObjectKind2, ink, line, label);
  if ((OBJECT_KINDS3 as string[]).includes(kind)) return objectDef3(kind as ObjectKind3, ink, line, label);
  if ((OBJECT_KINDS4 as string[]).includes(kind)) return objectDef4(kind as ObjectKind4, ink, line, label);
  if ((OBJECT_KINDS5 as string[]).includes(kind)) {
    const d = objectDef5(kind as ObjectKind5, ink, line, label);
    const icon = kind === "card" ? label.split("|")[2] : undefined;
    if (icon && (OBJECT_KINDS as string[]).includes(icon.split(":")[0]!)) {
      const [k, l = "", sc = "0.5", dy = "0"] = icon.split(":");
      d.art += `<g transform="translate(0 ${-36 + Number(dy)}) scale(${sc})">${objectDef(k as ObjectKind, ink, line, l).art}</g>`;
    }
    return d;
  }
  const s = (fill: string, w = line * 2) => `fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"`;
  switch (kind) {
    case "ring":
      return {
        art: `<circle cx="0" cy="0" r="15" fill="none" stroke="${ink}" stroke-width="${10 + line * 2}"/><circle cx="0" cy="0" r="15" fill="none" stroke="#f2c94c" stroke-width="8"/><path d="M-4 -26 L0 -36 L4 -26 L0 -20 Z" ${s("#dff4ff", line * 1.5)}/><path d="M-6 -10 A10 10 0 0 1 4 -14" fill="none" stroke="#fff6c8" stroke-width="3" stroke-linecap="round"/>`,
        body: { type: "dynamic", shape: { circle: 16 }, restitution: 0.45, friction: 0.4, angularVelocity: 14 },
      };
    case "bouquet": {
      let f = "";
      const fl: [number, number, string][] = [[-26, -60, "#f7f5ef"], [0, -72, "#f2a3b5"], [26, -60, "#f7f5ef"], [-14, -42, "#e8665a"], [14, -44, "#f7f5ef"], [0, -52, "#f2c94c"]];
      for (const [x, y] of [[-34, -40], [34, -42], [-8, -80], [16, -78]]) f += `<ellipse cx="${x}" cy="${y}" rx="14" ry="8" fill="#78b87e" ${`stroke="${ink}" stroke-width="${line * 1.5}"`} transform="rotate(${x * 1.2} ${x} ${y})"/>`;
      for (const [x, y, c] of fl) f += `<circle cx="${x}" cy="${y}" r="16" ${s(c, line * 1.6)}/><circle cx="${x}" cy="${y}" r="5" fill="#f2c94c"/>`;
      return {
        art: `<path d="M-10 -30 L-6 26 H6 L10 -30 Z" ${s("#5f9e6a")}/><path d="M-14 -6 H14 L10 6 H-10 Z" ${s("#f7f5ef", line * 1.5)}/>${f}`,
        body: { type: "dynamic", shape: { box: [70, 46] }, restitution: 0.1, friction: 0.9, angularVelocity: -6 }, // V4.2: a box, so it tips over and lies on the floor
      };
    }
    case "hanky":
      return { art: `<path d="M-30 -30 L30 -26 L26 30 L-28 26 Z" ${s("#ffffff")}/><path d="M-22 -22 L22 -19 L19 22 L-20 19 Z" fill="none" stroke="#3d8fe0" stroke-width="4" stroke-dasharray="6 5"/>` };
    case "giftBox":
      return {
        art: `<rect x="-80" y="-120" width="160" height="120" rx="6" ${s("#e8665a")}/><rect x="-88" y="-136" width="176" height="28" rx="6" ${s("#f07a6e")}/><rect x="-12" y="-136" width="24" height="136" fill="#f2c94c"/><path d="M0 -136 C-40 -176 -60 -140 0 -136 C60 -140 40 -176 0 -136 Z" ${s("#f2c94c", line * 1.5)}/><path d="M-60 -40 h30 M-60 -60 h40" stroke="#ffffff" stroke-width="5" opacity="0.5"/>`,
        grab: { anchor: "hand", also: ["handB"] },
      };
    case "charger":
      return {
        art: `<path d="M0 18 C0 60 -50 50 -46 90 C-42 120 10 110 20 140" fill="none" stroke="${ink}" stroke-width="${8 + line * 2}" stroke-linecap="round"/><path d="M0 18 C0 60 -50 50 -46 90 C-42 120 10 110 20 140" fill="none" stroke="#f4f6f8" stroke-width="8" stroke-linecap="round"/><rect x="-18" y="-24" width="36" height="44" rx="6" ${s("#f4f6f8")}/><path d="M-8 -24 v-16 M8 -24 v-16" stroke="${ink}" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="0" r="4" fill="#3d8fe0"/>`,
        body: { type: "dynamic", shape: { box: [36, 44] }, restitution: 0.2 },
      };
    case "fork":
      return { art: `<rect x="-5" y="-10" width="10" height="80" rx="5" ${s("#c9ced6")}/><path d="M-12 -10 V-44 M-4 -10 V-46 M4 -10 V-46 M12 -10 V-44 M-12 -12 H12" stroke="${ink}" stroke-width="5" stroke-linecap="round"/><path d="M-12 -12 V-44 M-4 -12 V-46 M4 -12 V-46 M12 -12 V-44" stroke="#c9ced6" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="0" cy="-54" rx="16" ry="11" ${s("#a8553f", line * 1.5)}/>` };
    case "camera":
      return { art: `<rect x="-50" y="-34" width="100" height="64" rx="10" ${s("#3d4a5c")}/><rect x="-36" y="-46" width="30" height="14" rx="4" ${s("#5a6478", line * 1.5)}/><circle cx="6" cy="-2" r="24" ${s("#23212f")}/><circle cx="6" cy="-2" r="14" fill="#5f8fbf"/><circle cx="12" cy="-8" r="5" fill="#ffffff" opacity="0.8"/><rect x="26" y="-44" width="20" height="12" rx="3" ${s("#f4f6f8", line * 1.5)}/>` };
    case "calendar":
      return {
        art: `<rect x="-110" y="0" width="220" height="250" rx="8" ${s("#ffffff")}/><rect x="-110" y="0" width="220" height="64" rx="8" ${s("#e8665a")}/><circle cx="-60" cy="0" r="9" fill="${ink}"/><circle cx="60" cy="0" r="9" fill="${ink}"/><text x="0" y="46" font-family="Inter, DejaVu Sans, sans-serif" font-weight="900" font-size="34" text-anchor="middle" fill="#ffffff">${label || "JAN"}</text>` +
          Array.from({ length: 20 }, (_, i) => `<rect x="${-92 + (i % 5) * 38}" y="${84 + Math.floor(i / 5) * 40}" width="28" height="28" rx="4" fill="#e6e2dc"/>`).join("") +
          `<path d="M-90 92 l20 20 M-70 92 l-20 20" stroke="#c8324a" stroke-width="6" stroke-linecap="round"/>`,
      };
    case "mask":
      return { art: `<path d="M-46 -26 Q0 -40 46 -26 L42 18 Q0 40 -42 18 Z" ${s("#dff1fb")}/><path d="M-40 -12 Q0 -22 40 -12 M-40 4 Q0 -4 40 4" stroke="#9cc9df" stroke-width="4" fill="none"/><path d="M-46 -20 L-74 -34 M46 -20 L74 -34" stroke="${ink}" stroke-width="4"/>` };
    case "pepper":
      return { art: `<path d="M0 -10 C30 -10 34 40 4 70 C-2 76 -8 70 -4 62 C12 30 -16 10 0 -10 Z" ${s("#d8332a")}/><path d="M0 -10 C-4 -22 4 -30 10 -34" stroke="#5f9e6a" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M6 6 C12 16 10 30 6 40" stroke="#ff8a7a" stroke-width="5" fill="none" stroke-linecap="round"/>` };
    case "crumb":
      return { art: `<ellipse cx="0" cy="0" rx="9" ry="6" ${s("#c98a62", line)}/>`, body: { type: "dynamic", shape: { circle: 7 }, restitution: 0.3, angularVelocity: 8 } };
    case "counter":
      return { art: `<rect x="-150" y="-110" width="300" height="220" rx="16" ${s("#2f4c3e")}/><rect x="-136" y="-96" width="272" height="192" rx="10" fill="#3f6a52"/><text x="0" y="22" font-family="Inter, DejaVu Sans, sans-serif" font-weight="900" font-size="120" text-anchor="middle" fill="#f4f1ea">${label || "8"}</text><text x="0" y="78" font-family="Inter, DejaVu Sans, sans-serif" font-weight="900" font-size="26" text-anchor="middle" fill="#f2c94c">MESES SEM ESPIRRAR</text>` };
    case "phone":
      // a phone in the hand, screen lit (label = who is calling, optional)
      return { art: `<rect x="-26" y="-50" width="52" height="96" rx="10" ${s("#23212f")}/><rect x="-20" y="-42" width="40" height="76" rx="5" fill="#9fd8f0"/><circle cx="0" cy="-14" r="10" fill="#f2a6c0"/><rect x="-14" y="4" width="28" height="6" rx="3" fill="#ffffff"/><circle cx="-9" cy="24" r="6" fill="#3fa36a"/><circle cx="9" cy="24" r="6" fill="#e8343a"/>` };
    case "pepperMill":
      return { art: `<path d="M-16 -150 q16 -22 32 0 v20 h-32 Z" ${s("#3d2a22")}/><path d="M-22 -130 h44 q-8 40 4 80 q10 40 -4 80 h-44 q-14 -40 -4 -80 q12 -40 4 -80 Z" ${s("#8a5a3c")}/><path d="M-18 -60 h36" stroke="#c9a24a" stroke-width="8"/><rect x="-24" y="30" width="48" height="16" rx="4" ${s("#c9a24a")}/>`, grab: { anchor: "hand" } };
    case "broom":
      return { art: `<rect x="-6" y="-260" width="12" height="300" rx="6" ${s("#c98a62")}/><path d="M-50 40 h100 l20 90 h-140 Z" ${s("#e7c36a")}/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${-56 + i * 14} 60 l${-6 + i * 1.5} 66" stroke="#b8923a" stroke-width="4"/>`).join("") + `<rect x="-54" y="36" width="108" height="16" rx="4" ${s("#c8324a")}/>` };
    case "menu":
      return { art: `<rect x="-60" y="-90" width="120" height="170" rx="6" ${s("#8e2f3e")}/><rect x="-48" y="-78" width="96" height="146" rx="4" fill="#f7f0de"/><text x="0" y="-44" font-family="DejaVu Serif, serif" font-style="italic" font-weight="700" font-size="24" text-anchor="middle" fill="#8e2f3e">Doces</text><path d="M-34 -20 h68 M-34 0 h56 M-34 20 h64 M-34 40 h48" stroke="#c9b48a" stroke-width="6" stroke-linecap="round"/>` };
    case "pills":
      return { art: `<rect x="-70" y="-60" width="140" height="80" rx="8" ${s("#ffffff")}/><rect x="-70" y="-60" width="140" height="26" rx="8" fill="#3fa36a"/><text x="0" y="0" font-family="Inter, DejaVu Sans, sans-serif" font-weight="900" font-size="20" text-anchor="middle" fill="#23212f">ANTIALÉRGICO</text>` };
    case "status": {
      // a social-profile card shown big (generic UI, no real brand): label = the status line
      const t = label || "Em um relacionamento sério";
      return { art: `<rect x="-300" y="-180" width="600" height="360" rx="28" ${s("#ffffff")}/><rect x="-300" y="-180" width="600" height="90" rx="28" fill="#5b6fd8"/><rect x="-300" y="-120" width="600" height="30" fill="#5b6fd8"/><circle cx="-200" cy="-60" r="62" ${s("#f2c94c")}/><circle cx="-200" cy="-74" r="26" fill="#3b2a22"/><path d="M-246 -20 q46 -50 92 0" fill="#3b2a22"/><text x="20" y="-40" font-family="Inter, DejaVu Sans, sans-serif" font-weight="900" font-size="40" text-anchor="middle" fill="#23212f">Tel</text><path d="M-250 40 h500" stroke="#e6e2dc" stroke-width="4"/><text x="-250" y="100" font-family="Inter, DejaVu Sans, sans-serif" font-weight="800" font-size="34" fill="#c8324a">♥ ${t}</text>` };
    }
  }
  return { art: "" };
}
