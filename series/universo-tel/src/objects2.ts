/**
 * EP02 scene objects (same conventions as objects.ts: art origin = the point the hand holds, or the
 * bottom centre for things that stand; scene px at scale 1, a character ~560 px tall).
 *
 *   thought  a thought bubble; label = what is inside: julia | bia | sete | bola | bolo | vazio
 *   multa    a fine ticket ("MULTA R$ 500"), held level like a box (grip `level`)
 *   sign     a street sign on a post; label = its text, "|" splits lines
 *   chat     a phone screen shown big (generic UI); label = "message|reply" (reply optional)
 *   glass    a glass of juice (held upright; drops and bounces)
 *   cart     a shopping cart, held by its handle (the basket runs forward and down to the floor)
 *   bench    a park bench in the foreground (people stand behind it `seated`)
 */
import { thoughtBubble } from "./cine/vfx";

export type ObjectKind2 = "thought" | "multa" | "sign" | "chat" | "glass" | "cart" | "bench";
export const OBJECT_KINDS2: ObjectKind2[] = ["thought", "multa", "sign", "chat", "glass", "cart", "bench"];

const TX = (x: number, y: number, size: number, fill: string, text: string, w = 900, anchor = "middle") =>
  `<text x="${x}" y="${y}" font-family="Inter, DejaVu Sans, sans-serif" font-weight="${w}" font-size="${size}" text-anchor="${anchor}" fill="${fill}">${text}</text>`;

/** Tiny portraits for thought bubbles (recognisable by colour and silhouette, no detail). */
function mini(who: string, ink: string) {
  const L = `stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"`;
  if (who === "julia")
    return `<path d="M-38 30 q-6 -70 38 -74 q44 4 38 74 Z" fill="#24161c" ${L}/><ellipse cx="0" cy="-10" rx="28" ry="32" fill="#f0c3a0" ${L}/><path d="M-30 -22 q30 -30 60 0 q-30 -12 -60 0 Z" fill="#24161c"/><circle cx="-10" cy="-10" r="3.5" fill="${ink}"/><circle cx="10" cy="-10" r="3.5" fill="${ink}"/><path d="M-9 8 q12 8 18 -4" stroke="#b8243c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-30 40 q30 -14 60 0 v10 h-60 Z" fill="#c8324a" ${L}/>`;
  if (who === "bia")
    return `<circle cx="0" cy="-36" r="30" fill="#2e1c14" ${L}/><ellipse cx="0" cy="-6" rx="28" ry="30" fill="#8d5a3b" ${L}/><circle cx="-10" cy="-8" r="3.5" fill="${ink}"/><circle cx="10" cy="-8" r="3.5" fill="${ink}"/><path d="M-10 8 q10 9 20 0" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-30 42 q30 -14 60 0 v8 h-60 Z" fill="#f6c94c" ${L}/>`;
  return "";
}
const heart = (x: number, y: number, k: number, c = "#e8665a") => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 8 C-14 -4 -10 -16 0 -9 C10 -16 14 -4 0 8 Z" fill="${c}"/>`;

export function objectDef2(kind: ObjectKind2, ink: string, line: number, label = ""): { art: string; body?: any; grab?: Record<string, unknown> } {
  const s = (fill: string, w = line * 2) => `fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"`;
  switch (kind) {
    case "thought": {
      const c = label || "julia";
      let inner = "";
      if (c === "julia" || c === "bia") inner = `<g transform="translate(6 -14) scale(0.95)">${mini(c, ink)}</g>` + (c === "bia" ? heart(64, -44, 1.6) : "");
      else if (c === "sete") inner = TX(6, 4, 46, "#3d8fe0", "7×7=49");
      else if (c === "bola") inner = `<circle cx="6" cy="-12" r="40" ${s("#ffffff", 3.5)}/><path d="M6 -30 l17 12 -6 20 h-22 l-6 -20 Z" fill="${ink}"/><path d="M6 -30 v-22 M23 -18 l20 -8 M17 2 l12 18 M-5 2 l-12 18 M-11 -18 l-20 -8" stroke="${ink}" stroke-width="3"/>`;
      else if (c === "bolo") inner = `<path d="M-40 26 h92 v-40 h-92 Z" ${s("#f08fb0", 3.5)}/><path d="M-40 -14 q12 14 23 0 q12 14 23 0 q12 14 23 0 q12 14 23 0" ${s("#fff6dc", 3)}/><rect x="2" y="-48" width="8" height="30" ${s("#f7f0de", 2.5)}/><path d="M6 -62 q8 8 0 14 q-8 -6 0 -14 Z" fill="#f2c94c"/>`;
      else if (c === "vazio") inner = "";
      return { art: thoughtBubble(inner) };
    }
    case "multa":
      return { art: `<rect x="-70" y="-90" width="140" height="120" rx="6" ${s("#fffbe6")}/><rect x="-70" y="-90" width="140" height="30" rx="6" fill="#c8324a"/>` + TX(0, -67, 22, "#ffffff", "MULTA") + TX(0, -22, 30, "#23212f", "R$ 500") + `<path d="M-52 0 h104 M-52 14 h70" stroke="#9aa3b5" stroke-width="5"/>` };
    case "sign": {
      const lines = (label || "PROIBIDO|PENSAR NA EX").split("|");
      const h = 70 + lines.length * 72;
      let t = "";
      lines.forEach((l, i) => (t += TX(0, -560 - h + 92 + i * 72, 60, i === 0 ? "#c8324a" : "#23212f", l)));
      return { art: `<rect x="-14" y="-560" width="28" height="560" ${s("#6b7a8a")}/><rect x="-330" y="${-560 - h}" width="660" height="${h}" rx="18" ${s("#ffffff", line * 2.4)}/><rect x="-312" y="${-560 - h + 18}" width="624" height="${h - 36}" rx="12" fill="none" stroke="#c8324a" stroke-width="10"/>${t}<circle cx="${-260}" cy="${-560 - h / 2}" r="34" fill="none" stroke="#c8324a" stroke-width="10"/><path d="M${-284} ${-584 - h / 2 + 48} l48 -48" stroke="#c8324a" stroke-width="10"/>` };
    }
    case "chat": {
      const [a, b] = (label || "Oi|").split("|");
      const bubble = (y: number, text: string, mine: boolean) => {
        const lines = text.match(/.{1,18}(\s|$)/g)!.map((l) => l.trim()).filter(Boolean);
        const w = Math.min(450, 56 + Math.max(...lines.map((l) => l.length)) * 21), x = mine ? 226 - w : -226;
        return `<rect x="${x}" y="${y}" width="${w}" height="${lines.length * 46 + 34}" rx="26" fill="${mine ? "#7ee0b0" : "#ffffff"}" stroke="${ink}" stroke-width="3"/>` +
          lines.map((l, i) => TX(x + 22, y + 54 + i * 46, 36, "#23212f", l, 700, "start")).join("");
      };
      return { art: `<rect x="-270" y="-430" width="540" height="860" rx="60" ${s("#23212f", line * 2.4)}/><rect x="-246" y="-400" width="492" height="800" rx="40" fill="#e8f0ea"/><rect x="-246" y="-400" width="492" height="100" rx="40" fill="#3fa36a"/><rect x="-246" y="-340" width="492" height="40" fill="#3fa36a"/><circle cx="-180" cy="-350" r="30" fill="#f6c94c" stroke="#ffffff" stroke-width="4"/>` + TX(-130, -338, 36, "#ffffff", "Bia", 800, "start") +
        bubble(-250, a!, true) + (b ? bubble(-20, b, false) : "") };
    }
    case "glass":
      return { art: `<path d="M-22 -60 h44 l-6 80 h-32 Z" ${s("#dff4ff")}/><path d="M-19 -30 h38 l-4 48 h-30 Z" fill="#f2a63a"/><path d="M-14 -54 l-3 60" stroke="#ffffff" stroke-width="5" opacity="0.8"/>`,
        body: { type: "dynamic", shape: { box: [44, 80] }, restitution: 0.25, friction: 0.6, angularVelocity: 7 } };
    case "cart": {
      let g = `<path d="M0 0 h-14" stroke="${ink}" stroke-width="12" stroke-linecap="round"/><path d="M0 0 h-14" stroke="#c8324a" stroke-width="7" stroke-linecap="round"/>`;
      g += `<path d="M-4 0 L40 40 H300 L270 150 H70 Z" fill="#dfe6ee" fill-opacity="0.35" ${`stroke="${ink}" stroke-width="${line * 2}"`} stroke-linejoin="round"/>`;
      for (let x = 70; x <= 280; x += 35) g += `<path d="M${x} 40 L${x - 8 + (x - 70) * 0.05} 150" stroke="#9aa3b5" stroke-width="4"/>`;
      for (const y of [75, 110]) g += `<path d="M${20 + (y - 40) * 0.45} ${y} H${300 - (y - 40) * 0.27}" stroke="#9aa3b5" stroke-width="4"/>`;
      g += `<path d="M70 150 L80 210 H270" fill="none" stroke="${ink}" stroke-width="${line * 2}" stroke-linejoin="round"/><rect x="86" y="58" width="60" height="70" rx="6" ${s("#f2c94c", 2.5)}/><rect x="152" y="70" width="44" height="58" rx="6" ${s("#3d8fe0", 2.5)}/><path d="M205 128 q20 -60 50 -40 q-10 40 -50 40 Z" ${s("#78b87e", 2.5)}/>`;
      for (const x of [95, 255]) g += `<circle cx="${x}" cy="226" r="16" ${s("#23212f")}/><circle cx="${x}" cy="226" r="6" fill="#9aa3b5"/>`;
      return { art: g };
    }
    case "bench": {
      // seen from behind (the actors sit facing the camera, behind it): backrest slats at the hips,
      // an opaque seat apron down to the floor so the legs read as folded under the seat
      let g = `<ellipse cx="0" cy="10" rx="360" ry="26" fill="#2a1c14" opacity="0.25"/>`;
      g += `<rect x="-330" y="-130" width="660" height="130" fill="#5e3a26"/><rect x="-330" y="-130" width="660" height="130" fill="#2a1c14" opacity="0.35"/>`;
      for (const x of [-290, 270]) g += `<path d="M${x} 0 V-140 h20 V0 Z" ${s("#3b3f4e")}/>`;
      for (let i = 0; i < 3; i++) g += `<rect x="-340" y="${-250 + i * 42}" width="680" height="34" rx="8" ${s("#b0784a")}/>`;
      g += `<rect x="-350" y="-128" width="700" height="30" rx="8" ${s("#9a6640")}/>`;
      return { art: g };
    }
  }
}
