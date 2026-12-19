/**
 * EP03 scene objects (same conventions as objects.ts: art origin = the point the hand holds, or the
 * bottom centre for things that stand; scene px at scale 1, a character ~560 px tall).
 *
 *   notebook   an open exercise book, pages blank (held level, pages to the camera)
 *   shampoo    a shampoo bottle (held upright)
 *   foam       a cap of shampoo foam (placed on a head; origin = its bottom centre)
 *   cup        a coffee cup on its saucer (stands on a table; held upright)
 *   bags       two shopping bags with groceries (hang from the hand)
 *   laptop     a laptop on a table; label "open" | "closed"
 *   money      a R$ 50 note (held level)
 *   rocker     a rocking chair seen from the front, in the FOREGROUND (the sitter stands behind it `seated`)
 *   knitting   two needles in a piece of knitting with its yarn ball (held in front)
 *   umbrella   an open umbrella (held by the handle; the canopy over the head)
 *   basket     a laundry basket full of clothes (held level)
 *   teddy      a teddy bear (held by the arm)
 *   match      a burnt-out match (held upright)
 *   word       an impact word in comic lettering; label = "TEXT" or "TEXT|#colour"
 *   clock      a big digital alarm clock; label = the time ("02:00")
 *   headset    gaming headphones (placed on a head; origin = the head-band top)
 *   gamepad    a game controller (held level in both hands)
 *   pencil     a pencil (falls with physics)
 *   chart      a bar chart with a trend arrow; label "up" | "down"
 *   desk       a pupil's desk seen from the front (in front of a seated pupil)
 *   pcDesk     a desk with a glowing monitor turned to the left (a gamer's corner, at night)
 *   stamp      the red "MENTIRA!" lie seal (pops over a liar)
 */
export type ObjectKind3 = "notebook" | "shampoo" | "foam" | "cup" | "bags" | "laptop" | "money" | "rocker" | "knitting" | "umbrella" | "basket" | "teddy"
  | "match" | "word" | "clock" | "headset" | "gamepad" | "pencil" | "chart" | "desk" | "pcDesk" | "stamp";
export const OBJECT_KINDS3: ObjectKind3[] = ["notebook", "shampoo", "foam", "cup", "bags", "laptop", "money", "rocker", "knitting", "umbrella", "basket", "teddy",
  "match", "word", "clock", "headset", "gamepad", "pencil", "chart", "desk", "pcDesk", "stamp"];

const TX = (x: number, y: number, size: number, fill: string, text: string, w = 900, extra = "") =>
  `<text x="${x}" y="${y}" font-family="Inter, DejaVu Sans, sans-serif" font-weight="${w}" font-size="${size}" text-anchor="middle" fill="${fill}" ${extra}>${text}</text>`;

export function objectDef3(kind: ObjectKind3, ink: string, line: number, label = ""): { art: string; body?: any; grab?: Record<string, unknown> } {
  const s = (fill: string, w = line * 2) => `fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"`;
  switch (kind) {
    case "notebook":
      return { art: `<path d="M-90 -70 q45 -14 90 0 q45 -14 90 0 v120 q-45 -14 -90 0 q-45 -14 -90 0 Z" ${s("#ffffff")}/><path d="M0 -70 V50" stroke="${ink}" stroke-width="3"/>` +
        [-40, -14, 12].map((y) => `<path d="M-78 ${y} q39 -10 70 0 M8 ${y} q39 -10 70 0" stroke="#bcd6f2" stroke-width="3" fill="none"/>`).join("") +
        `<path d="M-96 -64 v124 q48 -14 96 0 q48 -14 96 0 v-124" fill="none" stroke="#3d8fe0" stroke-width="6"/>` };
    case "shampoo":
      return { art: `<rect x="-24" y="-90" width="48" height="100" rx="14" ${s("#7ec8e8")}/><rect x="-12" y="-112" width="24" height="24" rx="4" ${s("#f4f1ea")}/><rect x="-16" y="-62" width="32" height="40" rx="6" fill="#ffffff"/>` + TX(0, -36, 13, "#3d8fe0", "SHAMPOO", 800) };
    case "foam": {
      let g = "";
      // suds piled on the hair (bluish white, each with a shine) + loose bubbles floating off
      [[-70, -20, 40], [-30, -50, 46], [20, -56, 44], [64, -22, 38], [0, -14, 42], [-50, 8, 26], [48, 8, 26], [-8, -88, 30]].forEach(([x, y, r]) =>
        (g += `<circle cx="${x}" cy="${y}" r="${r}" ${s("#f4fbff", 3)}/><path d="M${x! - r! * 0.5} ${y! - r! * 0.2} a${r! * 0.55} ${r! * 0.55} 0 0 1 ${r! * 0.45} ${-r! * 0.4}" stroke="#a9d8f5" stroke-width="5" fill="none" stroke-linecap="round"/>`));
      [[-110, -70, 13], [100, -96, 11], [118, -40, 8], [-120, -10, 9], [60, -130, 10], [-60, -128, 8]].forEach(([x, y, r]) =>
        (g += `<circle cx="${x}" cy="${y}" r="${r}" fill="#dff1ff" fill-opacity="0.85" stroke="${ink}" stroke-width="2"/><circle cx="${x! - r! * 0.35}" cy="${y! - r! * 0.35}" r="${r! * 0.25}" fill="#ffffff"/>`));
      return { art: g };
    }
    case "cup":
      return { art: `<ellipse cx="0" cy="0" rx="46" ry="11" ${s("#f4f1ea", 3)}/><path d="M-30 -52 h60 l-6 46 q-24 12 -48 0 Z" ${s("#ffffff", 3)}/><path d="M30 -42 q24 2 20 18 q-4 12 -24 8" stroke="${ink}" stroke-width="5" fill="none"/><ellipse cx="0" cy="-52" rx="30" ry="7" fill="#6b3a22"/>`,
        body: { type: "dynamic", shape: { box: [60, 52] }, restitution: 0.15, friction: 0.7 } };
    case "bags": {
      const bag = (x: number, c: string, items: string) => `<path d="M${x - 40} -20 h80 l8 130 h-96 Z" ${s(c)}/><path d="M${x - 22} -20 q0 -30 22 -30 q22 0 22 30" stroke="${ink}" stroke-width="5" fill="none"/>${items}`;
      return { art: bag(-26, "#f4f1ea", `<rect x="-60" y="-62" width="22" height="50" rx="4" ${s("#3fa36a", 2.4)}/><circle cx="-28" cy="-24" r="16" ${s("#e7883a", 2.4)}/>`) +
        bag(26, "#f2c94c", `<path d="M10 -30 q18 -40 40 -10" stroke="#f2c94c" stroke-width="12" fill="none"/><rect x="30" y="-60" width="26" height="44" rx="4" ${s("#e8665a", 2.4)}/>`) + `<path d="M-30 -48 Q0 -70 30 -48" stroke="${ink}" stroke-width="0" fill="none"/>` };
    }
    case "laptop":
      return label === "closed"
        ? { art: `<rect x="-120" y="-22" width="240" height="22" rx="6" ${s("#9aa3b5")}/><circle cx="0" cy="-11" r="5" fill="#f4f1ea"/>` }
        : { art: `<path d="M-120 -160 h240 v150 h-240 Z" ${s("#3b3f4e")}/><rect x="-106" y="-148" width="212" height="126" fill="#dff4ff"/><path d="M-90 -50 l40 -30 l30 14 l50 -52" stroke="#3fa36a" stroke-width="8" fill="none"/><path d="M-140 -8 h280 l-14 8 h-252 Z" ${s("#9aa3b5")}/>` };
    case "money":
      return { art: `<rect x="-80" y="-36" width="160" height="72" rx="6" ${s("#e8b46a")}/><rect x="-70" y="-26" width="140" height="52" rx="4" fill="none" stroke="#a8742a" stroke-width="3"/><circle cx="34" cy="0" r="20" fill="#f6d8a0" stroke="#a8742a" stroke-width="3"/>` + TX(-24, 14, 38, "#7a4a1a", "50") + TX(34, 8, 18, "#a8742a", "R$") };
    case "rocker": {
      let g = `<ellipse cx="0" cy="18" rx="250" ry="22" fill="#2a1c14" opacity="0.25"/>`;
      g += `<path d="M-230 10 Q0 50 230 10" stroke="${ink}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M-230 10 Q0 50 230 10" stroke="#a8743e" stroke-width="16" fill="none" stroke-linecap="round"/>`;
      g += `<rect x="-200" y="-150" width="400" height="160" ${s("#8a5a3c")}/><rect x="-200" y="-150" width="400" height="160" fill="#2a1c14" opacity="0.25"/>`;
      g += `<rect x="-220" y="-176" width="440" height="44" rx="14" ${s("#c9893e")}/><rect x="-206" y="-168" width="412" height="26" rx="10" fill="#e8665a"/>`;
      for (const x of [-250, 210]) g += `<rect x="${x}" y="-260" width="40" height="270" rx="12" ${s("#a8743e")}/><rect x="${x - 10}" y="-274" width="60" height="26" rx="10" ${s("#c9893e")}/>`;
      return { art: g };
    }
    case "knitting":
      return { art: `<path d="M-60 -10 L50 -70 M-50 10 L60 -50" stroke="#c9c9c9" stroke-width="6" stroke-linecap="round"/><path d="M-30 -20 h60 v50 h-60 Z" ${s("#e8665a")}/>` +
        [-20, -6, 8, 22].map((x) => `<path d="M${x} -16 v42" stroke="#b8243c" stroke-width="3" stroke-dasharray="6 4"/>`).join("") +
        `<path d="M10 30 q20 60 60 70" stroke="#e8665a" stroke-width="4" fill="none"/><circle cx="80" cy="110" r="26" ${s("#e8665a", 3)}/><path d="M60 100 q20 -10 40 10 M62 116 q20 -12 38 8" stroke="#b8243c" stroke-width="3" fill="none"/>` };
    case "umbrella":
      return { art: `<path d="M0 30 V-320" stroke="${ink}" stroke-width="12"/><path d="M0 30 V-320" stroke="#5e3a26" stroke-width="6"/><path d="M0 30 q0 26 -22 26 q-20 0 -20 -18" stroke="${ink}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M0 30 q0 26 -22 26 q-20 0 -20 -18" stroke="#5e3a26" stroke-width="6" fill="none" stroke-linecap="round"/>` +
        `<path d="M-250 -300 Q0 -520 250 -300 q-42 -26 -84 0 q-42 -26 -84 0 q-40 -26 -82 0 q-42 -26 -84 0 q-42 -26 -82 0 q-42 -26 -84 0 Z" ${s("#c8324a", line * 2.4)}/>` +
        `<path d="M-84 -300 Q-40 -470 0 -472 M84 -300 Q40 -470 0 -472" stroke="${ink}" stroke-width="4" fill="none"/><path d="M-168 -300 Q-140 -420 -84 -455 M168 -300 Q140 -420 84 -455" stroke="#e8665a" stroke-width="6" fill="none"/><circle cx="0" cy="-478" r="8" fill="${ink}"/>` };
    case "basket": {
      let g = `<path d="M-120 -60 h240 l-20 110 h-200 Z" ${s("#d9b07a")}/>`;
      for (let x = -100; x <= 100; x += 25) g += `<path d="M${x} -56 l${-x * 0.08} 100" stroke="#a8743e" stroke-width="4"/>`;
      g += `<path d="M-110 -60 q30 -60 70 -30 q30 -50 80 -10 q30 -30 70 10 Z" ${s("#3d8fe0", 2.6)}/><path d="M-60 -78 q20 -30 50 -4" ${s("#f2c94c", 2.6)}/><path d="M20 -80 q30 -30 60 0" ${s("#f4f1ea", 2.6)}/><rect x="-124" y="-66" width="248" height="16" rx="6" ${s("#c9935e", 2.6)}/>`;
      return { art: g };
    }
    case "teddy":
      return { art: `<g transform="translate(0 40)"><ellipse cx="0" cy="30" rx="46" ry="54" ${s("#c9894a")}/><ellipse cx="0" cy="40" rx="26" ry="30" fill="#f2d8b0"/><circle cx="0" cy="-46" r="40" ${s("#c9894a")}/>` +
        `<circle cx="-34" cy="-76" r="15" ${s("#c9894a")}/><circle cx="34" cy="-76" r="15" ${s("#c9894a")}/><ellipse cx="0" cy="-34" rx="16" ry="12" fill="#f2d8b0"/><circle cx="-14" cy="-52" r="5" fill="${ink}"/><circle cx="14" cy="-52" r="5" fill="${ink}"/><ellipse cx="0" cy="-38" rx="6" ry="4" fill="${ink}"/>` +
        `<ellipse cx="-44" cy="0" rx="14" ry="28" transform="rotate(30 -44 0)" ${s("#c9894a")}/><ellipse cx="44" cy="0" rx="14" ry="28" transform="rotate(-30 44 0)" ${s("#c9894a")}/><path d="M-18 -16 l18 10 l18 -10 v20 l-18 -10 l-18 10 Z" fill="#e8665a" stroke="${ink}" stroke-width="2"/></g>` };
    case "match":
      return { art: `<rect x="-4" y="-80" width="8" height="90" rx="3" ${s("#e8c98a", 2.4)}/><path d="M-8 -80 q8 -26 16 0 q-8 10 -16 0 Z" ${s("#2a2630", 2.4)}/><path d="M0 -104 q-12 -20 4 -36 q-6 18 8 30" stroke="#9aa3b5" stroke-width="4" fill="none" opacity="0.7"/>` };
    case "word": {
      const [text, col] = (label || "POF!|#f2c94c").split("|");
      const size = text!.length > 6 ? 110 : 140;
      return { art: `<g transform="rotate(-8)">` + TX(8, 10, size, ink, text!, 900, `stroke="${ink}" stroke-width="30" stroke-linejoin="round"`) +
        TX(0, 0, size, col ?? "#f2c94c", text!, 900, `stroke="${ink}" stroke-width="8" stroke-linejoin="round" paint-order="stroke"`) + `</g>` };
    }
    case "clock":
      return { art: `<rect x="-150" y="-170" width="300" height="160" rx="30" ${s("#e8665a", line * 2.4)}/><rect x="-124" y="-146" width="248" height="112" rx="12" fill="#1d1a22"/>` +
        TX(0, -62, 82, "#7ef0a0", label || "02:00", 800) + `<rect x="-120" y="-10" width="30" height="20" rx="6" ${s("#3b3f4e")}/><rect x="90" y="-10" width="30" height="20" rx="6" ${s("#3b3f4e")}/><path d="M-60 -180 h40 M20 -180 h40" stroke="${ink}" stroke-width="12" stroke-linecap="round"/>` };
    case "headset":
      return { art: `<path d="M-80 70 Q-90 -10 0 -10 Q90 -10 80 70" stroke="${ink}" stroke-width="22" fill="none"/><path d="M-80 70 Q-90 -10 0 -10 Q90 -10 80 70" stroke="#2f3a4e" stroke-width="14" fill="none"/>` +
        `<rect x="-104" y="54" width="44" height="74" rx="18" ${s("#3d8fe0")}/><rect x="60" y="54" width="44" height="74" rx="18" ${s("#3d8fe0")}/><path d="M-82 124 q10 40 60 44" stroke="${ink}" stroke-width="6" fill="none"/><circle cx="-18" cy="168" r="9" fill="#2f3a4e"/>` };
    case "gamepad":
      return { art: `<path d="M-90 -30 q-30 0 -36 50 q-6 40 24 40 q20 0 36 -30 h132 q16 30 36 30 q30 0 24 -40 q-6 -50 -36 -50 Z" ${s("#2f3a4e")}/>` +
        `<path d="M-74 -4 h28 M-60 -18 v28" stroke="#f4f1ea" stroke-width="8" stroke-linecap="round"/><circle cx="58" cy="-12" r="8" fill="#e8665a"/><circle cx="78" cy="4" r="8" fill="#3fa36a"/><circle cx="40" cy="6" r="8" fill="#3d8fe0"/><circle cx="58" cy="22" r="8" fill="#f2c94c"/>` };
    case "pencil":
      return { art: `<path d="M-60 -7 h100 l22 7 l-22 7 h-100 Z" ${s("#f2c94c", 2.4)}/><path d="M40 -7 l22 7 l-22 7 Z" fill="#f2d8b0"/><path d="M56 -2 l6 2 l-6 2 Z" fill="${ink}"/><rect x="-72" y="-7" width="14" height="14" rx="3" ${s("#f08fb0", 2.4)}/>`,
        body: { type: "dynamic", shape: { box: [130, 14] }, restitution: 0.4, friction: 0.5, angularVelocity: 9 } };
    case "chart": {
      const up = label !== "down";
      const bars = up ? [60, 100, 150, 210, 280] : [280, 230, 150, 70, 20];
      let g = `<rect x="-310" y="-330" width="620" height="340" rx="10" fill="#ffffff" opacity="0.001"/>`;
      bars.forEach((h, i) => (g += `<rect x="${-260 + i * 110}" y="${-h}" width="70" height="${h}" ${s(up ? "#3fa36a" : "#e8665a", 3)}/>`));
      const pts = bars.map((h, i) => `${-225 + i * 110} ${-h - 30}`).join(" L");
      g += `<path d="M${pts}" stroke="${up ? "#1f8a4a" : "#c8324a"}" stroke-width="16" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
      const [lx, ly] = [-225 + 4 * 110, -bars[4]! - 30];
      g += up ? `<path d="M${lx - 30} ${ly + 10} l40 -40 l6 50 Z" fill="#1f8a4a"/>` : `<path d="M${lx - 34} ${ly - 14} l44 34 l-50 14 Z" fill="#c8324a"/>`;
      return { art: g };
    }
    case "desk":
      return { art: `<ellipse cx="0" cy="8" rx="170" ry="16" fill="#2a1c14" opacity="0.22"/><rect x="-150" y="-210" width="300" height="34" rx="6" ${s("#d9b07a")}/><rect x="-130" y="-176" width="260" height="120" ${s("#a8743e")}/>` +
        `<path d="M-120 -56 V0 M120 -56 V0" stroke="${ink}" stroke-width="14"/><path d="M-120 -56 V0 M120 -56 V0" stroke="#6b7a8a" stroke-width="8"/><rect x="-60" y="-232" width="80" height="22" rx="3" ${s("#3d8fe0", 2.4)}/>` };
    case "pcDesk": {
      let g = `<ellipse cx="0" cy="10" rx="300" ry="22" fill="#000" opacity="0.3"/><rect x="-280" y="-250" width="560" height="36" rx="6" ${s("#3b3f4e")}/><rect x="-260" y="-214" width="40" height="214" fill="#2a2630"/><rect x="220" y="-214" width="40" height="214" fill="#2a2630"/>`;
      // monitor turned toward screen-left (its face seen in 3/4), glowing
      g += `<circle cx="0" cy="-420" r="260" fill="#6ec0ff" opacity="0.18"/><path d="M40 -250 l-10 -60 h40 l-10 60 Z" ${s("#2a2630")}/>`;
      g += `<path d="M-60 -560 L120 -520 L120 -300 L-60 -320 Z" ${s("#1d1a22")}/><path d="M-44 -540 L106 -506 L106 -316 L-44 -334 Z" fill="#3d8fe0"/>`;
      g += `<path d="M-30 -380 l30 -40 l26 22 l34 -50 l26 30" stroke="#f2c94c" stroke-width="7" fill="none"/><circle cx="60" cy="-470" r="16" fill="#e8665a"/><path d="M-20 -480 l16 10 l-16 10 Z" fill="#7ef0a0"/>`;
      g += `<rect x="-200" y="-276" width="150" height="22" rx="5" ${s("#2f3a4e", 2.4)}/>` + [0, 1, 2, 3, 4].map((i) => `<rect x="${-190 + i * 28}" y="-272" width="18" height="12" rx="2" fill="${["#e8665a", "#3fa36a", "#3d8fe0", "#f2c94c", "#a888c8"][i]}"/>`).join("");
      g += `<path d="M160 -250 v-70 h50 v70" ${s("#c8324a", 2.4)}/>` + TX(185, -270, 22, "#ffffff", "⚡", 900);
      return { art: g };
    }
    case "stamp":
      return { art: `<g transform="rotate(-12)"><rect x="-230" y="-70" width="460" height="140" rx="18" fill="#ffffff" fill-opacity="0.85" stroke="#d1283c" stroke-width="14"/><rect x="-210" y="-52" width="420" height="104" rx="10" fill="none" stroke="#d1283c" stroke-width="5"/>` +
        TX(0, 34, 96, "#d1283c", "MENTIRA!", 900) + `</g>` };
  }
}
