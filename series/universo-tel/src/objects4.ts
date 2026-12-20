/**
 * EP04 scene objects (same conventions as objects.ts: art origin = the point the hand holds, or the
 * bottom centre for things that stand; scene px at scale 1, a character ~560 px tall).
 *
 *   pizza      one slice of pizza (held by the crust; falls with physics)
 *   pizzaWhole a whole pizza seen from above at an angle, on its board
 *   pizzaBox   a pizza box; label "closed" | "open" (open: the lid up, a whole pizza inside)
 *   pizzaPile  a heap of slices (bottom centre on the floor; scale it to bury a room)
 *   coins      three R$ 1 coins in an open hand's reach (held level)
 *   bread      a French roll (pão francês) — flies with physics
 *   telao      a giant street screen on two posts; label = the title ("|" splits lines)
 *   portal     the wish portal: a glowing ring of light with runes (bottom centre on the floor)
 *   dragon     a cartoon dragon for the epic daydream (origin = its centre)
 *   autograph  a notepad with a pen (held up)
 *   sign3d     a "3D" glasses icon with sparkles (the final twist)
 *   speech     a dialogue balloon; label = "text" or "text|left" (the tail points down-left/right;
 *              origin = the tail tip, so place it just above the speaker's mouth)
 *   vitrine    the bakery's glass display counter as a PROP (bottom centre on the floor): a character
 *              in front of it (higher z) can lean on its top; label = width in px (default 520)
 *   smudge     a face print on glass (appears where the face hit)
 */
export type ObjectKind4 = "pizza" | "pizzaWhole" | "pizzaBox" | "pizzaPile" | "coins" | "bread" | "telao" | "portal" | "dragon" | "autograph" | "sign3d" | "speech" | "vitrine" | "smudge";
export const OBJECT_KINDS4: ObjectKind4[] = ["pizza", "pizzaWhole", "pizzaBox", "pizzaPile", "coins", "bread", "telao", "portal", "dragon", "autograph", "sign3d", "speech", "vitrine", "smudge"];

const TX = (x: number, y: number, size: number, fill: string, text: string, w = 900, extra = "") =>
  `<text x="${x}" y="${y}" font-family="Inter, DejaVu Sans, sans-serif" font-weight="${w}" font-size="${size}" text-anchor="middle" fill="${fill}" ${extra}>${text}</text>`;

/** One slice, tip down-left, crust at the origin. */
function slice(ink: string, w: number, x = 0, y = 0, rot = 0, k = 1): string {
  const s = (fill: string) => `fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M-46 -10 Q0 -26 46 -10 L4 120 Z" ${s("#f6c544")}/>` +
    `<path d="M-50 -14 Q0 -34 50 -14 Q52 0 46 -2 Q0 -18 -46 -2 Q-52 0 -50 -14 Z" ${s("#d98a3a")}/>` +
    `<circle cx="-12" cy="22" r="11" ${s("#d8432a")}/><circle cx="16" cy="40" r="10" ${s("#d8432a")}/><circle cx="0" cy="72" r="8" ${s("#d8432a")}/>` +
    `<path d="M-20 8 q-4 14 2 20 M20 14 q4 10 -2 16" stroke="#fff3b0" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-6 100 q-4 16 2 26" stroke="#f6c544" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
}

export function objectDef4(kind: ObjectKind4, ink: string, line: number, label = ""): { art: string; body?: any; grab?: Record<string, unknown> } {
  const L = line * 2;
  const s = (fill: string, w = L) => `fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"`;
  switch (kind) {
    case "pizza":
      return { art: slice(ink, L), body: { type: "dynamic", shape: { box: [90, 120] }, restitution: 0.25, friction: 0.6, angularVelocity: 4 } };
    case "pizzaWhole": {
      let g = `<ellipse cx="0" cy="0" rx="170" ry="70" ${s("#a87a50")}/><ellipse cx="0" cy="-8" rx="150" ry="58" ${s("#d98a3a")}/><ellipse cx="0" cy="-10" rx="130" ry="48" ${s("#f6c544")}/>`;
      [[-70, -14], [-20, -30], [40, -20], [80, -2], [-50, 12], [10, 6], [60, 22], [-90, 4]].forEach(([x, y]) => (g += `<ellipse cx="${x}" cy="${y}" rx="16" ry="8" ${s("#d8432a", 2.4)}/>`));
      g += `<path d="M-130 -10 H130 M0 -58 V38 M-92 -44 L92 24 M92 -44 L-92 24" stroke="#c9822f" stroke-width="3"/>`;
      return { art: g };
    }
    case "pizzaBox": {
      const open = label === "open";
      let g = `<path d="M-160 0 L-130 -60 H130 L160 0 Z" ${s("#e9d2a6")}/><rect x="-160" y="0" width="320" height="34" ${s("#d9bd8a")}/>` + TX(0, 26, 22, "#c8324a", "PIZZA DO DOUGLAS", 900);
      if (open) g = `<path d="M-130 -60 L-150 -260 H150 L130 -60 Z" ${s("#f1dfb8")}/>` + `<g transform="translate(0 -150)">` + TX(0, 0, 40, "#c8324a", "∞", 900) + `</g>` + g +
        `<g transform="translate(0 -18) scale(0.85)"><ellipse cx="0" cy="0" rx="150" ry="40" ${s("#d98a3a")}/><ellipse cx="0" cy="-4" rx="128" ry="32" ${s("#f6c544")}/>` +
        [[-60, -6], [0, -12], [56, -4], [-24, 8], [30, 10]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="7" ${s("#d8432a", 2.4)}/>`).join("") + `</g>`;
      return { art: g, body: { type: "dynamic", shape: { box: [320, 60] }, restitution: 0.1, friction: 0.8 } };
    }
    case "pizzaPile": {
      let g = `<path d="M-520 0 Q-420 -260 -200 -330 Q0 -400 200 -330 Q420 -260 520 0 Z" ${s("#f6c544")}/>`;
      const pts: [number, number, number][] = [];
      for (let r = 0; r < 6; r++) for (let i = 0; i < 9 - r; i++) pts.push([-430 + r * 60 + i * 105 + ((i * 37 + r * 13) % 30), -40 - r * 58, ((i * 73 + r * 41) % 140) - 70]);
      for (const [x, y, a] of pts) g += slice(ink, L, x, y, a, 0.9);
      return { art: g };
    }
    case "coins":
      return { art: [[-30, 0], [0, -8], [28, 2]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="12" ${s("#e8c25a")}/><ellipse cx="${x}" cy="${y! - 2}" rx="13" ry="6" fill="none" stroke="#b8902a" stroke-width="3"/>`).join("") + TX(0, -2, 12, "#8a6a1a", "1", 900) };
    case "bread":
      return { art: `<path d="M-60 0 Q-64 -34 -20 -40 Q30 -46 58 -20 Q70 4 40 14 Q-10 22 -50 14 Q-64 10 -60 0 Z" ${s("#e0a050")}/><path d="M-30 -30 q10 14 4 26 M0 -36 q10 14 4 28 M28 -30 q10 12 4 24" stroke="#f6d38a" stroke-width="6" fill="none" stroke-linecap="round"/>`,
        body: { type: "dynamic", shape: { box: [120, 50] }, restitution: 0.3, friction: 0.5, angularVelocity: 9 } };
    case "telao": {
      const lines = (label || "O GAROTO QUE|NUNCA ACERTA").split("|");
      let g = `<rect x="-24" y="-760" width="48" height="760" ${s("#5a6270")}/><rect x="-400" y="-1380" width="800" height="620" rx="16" ${s("#2a2f3e", 6)}/><rect x="-370" y="-1350" width="740" height="560" fill="#141826"/>`;
      g += `` + `<path d="M-370 -1350 h740 v560 h-740 Z" fill="#3d8fe0" fill-opacity="0.18"/>`;
      g += `<path d="M-300 -1330 L-260 -1330 L-330 -810 L-370 -810 Z" fill="#ffffff" fill-opacity="0.08"/>`;
      lines.forEach((l, i) => (g += TX(0, -1130 + i * 120 - (lines.length - 1) * 50, i ? 104 : 92, i ? "#f2c94c" : "#ffffff", l, 900, `stroke="${ink}" stroke-width="5" paint-order="stroke"`)));
      g += `<circle cx="340" cy="-1320" r="10" fill="#e8463a"/>` + TX(286, -1310, 26, "#e8463a", "AO VIVO", 900);
      return { art: g };
    }
    case "portal": {
      let g = `<ellipse cx="0" cy="-330" rx="240" ry="330" fill="#bfe6ff" fill-opacity="0.35"/><ellipse cx="0" cy="-330" rx="240" ry="330" fill="none" stroke="#7a5cff" stroke-width="34"/>`;
      g += `<ellipse cx="0" cy="-330" rx="240" ry="330" fill="none" stroke="#e8f4ff" stroke-width="12"/><ellipse cx="0" cy="-330" rx="180" ry="270" fill="none" stroke="#c9b8ff" stroke-width="6" stroke-dasharray="30 24"/>`;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, x = Math.sin(a) * 240, y = -330 - Math.cos(a) * 330;
        g += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.4)" d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4 Z" fill="#fff6b0" stroke="${ink}" stroke-width="2"/>`;
      }
      g += `<ellipse cx="0" cy="0" rx="260" ry="40" fill="#7a5cff" fill-opacity="0.35"/>`;
      return { art: g };
    }
    case "dragon": {
      let g = `<path d="M-60 -40 Q-260 -260 -340 -120 Q-240 -150 -200 -40 Q-260 -60 -300 20 Q-180 -10 -80 20 Z" ${s("#8a3ad0")}/>`; // wing back
      g += `<path d="M-120 40 Q-40 -60 80 -40 Q200 -20 220 60 Q160 120 40 110 Q-80 120 -120 40 Z" ${s("#4fae5a")}/>`; // body
      g += `<path d="M-120 40 Q-240 80 -320 40 Q-280 90 -200 110 Q-140 110 -100 90" ${s("#4fae5a")}/><path d="M-320 40 l-30 -10 l20 30 Z" ${s("#e8463a")}/>`; // tail
      g += `<path d="M160 -10 Q220 -120 320 -110 Q380 -100 380 -60 Q370 -20 310 -20 Q260 -10 220 40 Z" ${s("#4fae5a")}/>`; // neck+head
      g += `<path d="M300 -112 l10 -50 l16 46 M340 -108 l20 -44 l6 50" ${s("#f2c94c")}/><circle cx="335" cy="-78" r="12" fill="#fff"/><circle cx="339" cy="-78" r="6" fill="${ink}"/>`;
      g += `<path d="M380 -50 Q470 -70 560 -40 Q470 -20 380 -40 Z" fill="#ff9a3a" stroke="#e8463a" stroke-width="4"/><path d="M400 -48 Q460 -56 520 -44" stroke="#fff2a8" stroke-width="8" fill="none"/>`; // fire
      g += `<path d="M40 -40 Q20 -280 200 -330 Q170 -200 230 -120 Q150 -150 120 -40 Z" ${s("#a65ae0")}/>`; // wing front
      g += `<path d="M-60 -10 l20 -30 l10 30 M0 -36 l20 -30 l10 30 M60 -40 l20 -30 l10 30" ${s("#f2c94c", 2.4)}/>`;
      return { art: g };
    }
    case "autograph":
      return { art: `<rect x="-60" y="-80" width="120" height="150" rx="8" ${s("#fff8d8")}/><rect x="-60" y="-90" width="120" height="20" rx="4" ${s("#c8324a")}/>` +
        `<path d="M-40 -20 q20 -30 30 0 q10 30 30 -10 q10 -20 22 6" stroke="#3d8fe0" stroke-width="4" fill="none"/>` + `<g transform="translate(70 -40) rotate(30)"><rect x="-6" y="-60" width="12" height="80" rx="3" ${s("#23212f", 2.4)}/></g>` };
    case "speech": {
      const [text, side] = (label || "Oi!").split("|");
      const lines = text!.match(/.{1,16}(\s|$)/g)!.map((l) => l.trim()).filter(Boolean);
      const w = Math.max(200, 60 + Math.max(...lines.map((l) => l.length)) * 27), h = lines.length * 58 + 46;
      const dir = side === "left" ? -1 : 1, x0 = dir > 0 ? -60 : 60 - w, y0 = -h - 70;
      let g = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="40" fill="#ffffff" stroke="${ink}" stroke-width="${L * 1.6}"/>`;
      g += `<path d="M${dir * -10} ${y0 + h - 4} L0 0 L${dir * 46} ${y0 + h - 4}" fill="#ffffff" stroke="${ink}" stroke-width="${L * 1.6}" stroke-linejoin="round"/><rect x="${dir > 0 ? -14 : -40}" y="${y0 + h - 12}" width="56" height="16" fill="#ffffff"/>`;
      lines.forEach((l, i) => (g += TX(x0 + w / 2, y0 + 62 + i * 58, 46, "#23212f", l, 900)));
      return { art: g };
    }
    case "vitrine": {
      const w = +label || 520, top = -270;
      let g = `<rect x="${-w / 2}" y="${top + 150}" width="${w}" height="${-top - 150}" ${s("#c8643a")}/><rect x="${-w / 2}" y="-36" width="${w}" height="36" fill="#9a4a2a"/>`;
      g += `<rect x="${-w / 2 + 10}" y="${top}" width="${w - 20}" height="160" fill="#dff1fb" fill-opacity="0.35" stroke="#9cc9df" stroke-width="6"/>`;
      for (let i = 0, cx = -w / 2 + 70; cx < w / 2 - 50; cx += 120, i++) {
        const c = ["#f28fb0", "#f2c94c", "#8a5a3c", "#f4f1ea"][i % 4]!;
        g += `<ellipse cx="${cx}" cy="${top + 136}" rx="44" ry="11" fill="#ffffff" stroke="${ink}" stroke-width="2.4"/><path d="M${cx - 34} ${top + 132} v-38 q34 -20 68 0 v38 Z" ${s(c, 2.6)}/><circle cx="${cx}" cy="${top + 86}" r="8" fill="#d8332a"/>`;
      }
      g += `<path d="M${-w / 2 + 40} ${top + 146} L${-w / 2 + 110} ${top + 18}" stroke="#ffffff" stroke-width="12" opacity="0.6" stroke-linecap="round"/>`;
      g += `<rect x="${-w / 2 - 8}" y="${top - 16}" width="${w + 16}" height="20" rx="6" fill="#e9f6fc" stroke="#9cc9df" stroke-width="5"/>`;
      return { art: g };
    }
    case "smudge":
      return { art: `<ellipse cx="0" cy="0" rx="46" ry="20" fill="#d8b8a0" fill-opacity="0.45"/><ellipse cx="-14" cy="-4" rx="10" ry="5" fill="#ffffff" fill-opacity="0.5"/><path d="M-30 6 q30 10 60 0" stroke="#c89a80" stroke-opacity="0.5" stroke-width="4" fill="none"/>` };
    case "sign3d":
      return { art: `<path d="M-150 -40 H150 L140 40 Q90 60 40 40 L10 10 H-10 L-40 40 Q-90 60 -140 40 Z" ${s("#f4f1ea", 6)}/><path d="M-130 -26 H-20 L-40 30 Q-90 44 -126 28 Z" fill="#e8463a"/><path d="M20 -26 H130 L126 28 Q90 44 40 30 Z" fill="#3dc0e8"/>` +
        TX(0, -70, 120, "#f2c94c", "3D", 900, `stroke="${ink}" stroke-width="7" paint-order="stroke"`) };
  }
}
