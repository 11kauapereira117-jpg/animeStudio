/**
 * EP05 scene objects (same conventions as objects.ts: art origin = the point the hand holds, or the
 * bottom centre for things that stand; scene px at scale 1, a character ~560 px tall).
 *
 *   bike     a kid's bike seen from the side WITHOUT wheels (bottom centre between the wheel hubs);
 *            place two `wheel` objects at x ±170, y -95 (scaled with it) and spin them with rot keys
 *   wheel    a spoked wheel (origin = hub)
 *   garlic   a garlic necklace (origin = the back of the neck); worn on the "top" anchor with label = the
 *            drop from the head top to the neck in art px (~185 / scale)
 *   crown    the vampire king's crown (origin = bottom centre, sits on the "top" anchor)
 *   bottle   a water bottle (held by the body)
 *   splash   a burst of water drops (origin = centre)
 *   ledger   the debt notebook; label = the amount line (default "FIADO: R$ 8,00")
 *   mirror   a wall mirror (bottom centre); the glass is translucent, so a character behind it reads
 *            as the reflection and an empty glass reads as "no reflection"
 *   bat      a bat, wings open; label "closed" folds the wings (origin = body)
 *   smoke    a cloud puff (origin = centre)
 *   barrier  a glowing red force field the size of a door (bottom centre)
 *   card     an inventory card; label = "NAME|rarity|icon" with rarity comum|rara|epica|lendaria and icon
 *            an optional object kind drawn in the picture slot (objects.ts fills it in)
 *   wanted   a wanted poster; label = the reward (default "R$ 50.000")
 *   test     a test paper with a big red grade; label = the grade (default "3")
 *   photo    an old sepia photo with a white border; label = the caption year
 *   moon     a full moon with craters (origin = centre)
 *   heart    a red heart (origin = centre)
 *   bolt     a lightning bolt (origin = top)
 *   eyesGlow two red glowing eyes for a dark doorway or a vampire close-up (origin = centre)
 *   cape     a fluttering black/red cape for the king's entrance (origin = the collar)
 */
export type ObjectKind5 = "bike" | "wheel" | "garlic" | "crown" | "bottle" | "splash" | "ledger" | "mirror" | "bat" | "smoke" | "barrier" | "card" | "wanted" | "test" | "photo" | "moon" | "heart" | "bolt" | "eyesGlow" | "cape";
export const OBJECT_KINDS5: ObjectKind5[] = ["bike", "wheel", "garlic", "crown", "bottle", "splash", "ledger", "mirror", "bat", "smoke", "barrier", "card", "wanted", "test", "photo", "moon", "heart", "bolt", "eyesGlow", "cape"];

const TX = (x: number, y: number, size: number, fill: string, text: string, w = 900, extra = "") =>
  `<text x="${x}" y="${y}" font-family="Inter, DejaVu Sans, sans-serif" font-weight="${w}" font-size="${size}" text-anchor="middle" fill="${fill}" ${extra}>${text}</text>`;

const RARITY: Record<string, [string, string]> = { comum: ["#9aa3ad", "COMUM"], rara: ["#3d8fe0", "RARO"], epica: ["#9a4ee0", "ÉPICO"], lendaria: ["#f2a43a", "LENDÁRIO"] };

export function objectDef5(kind: ObjectKind5, ink: string, line: number, label = ""): { art: string; body?: any; grab?: Record<string, unknown> } {
  const L = line * 2;
  const s = (fill: string, w = L) => `fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  switch (kind) {
    case "bike": {
      const red = "#c8324a";
      let g = `<path d="M-170 -95 L-40 -95 L40 -230 L-95 -230 Z" fill="none" stroke="${ink}" stroke-width="${22 + L}" stroke-linejoin="round"/>`;
      g += `<path d="M-170 -95 L-40 -95 L40 -230 L-95 -230 Z M-40 -95 L-110 -262 M40 -230 L170 -95 M40 -230 L60 -300" fill="none" stroke="${red}" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/>`;
      g += `<path d="M-40 -95 L-110 -262 M40 -230 L170 -95 M40 -230 L60 -300" fill="none" stroke="${ink}" stroke-width="${L}" stroke-linecap="round" opacity="0.25"/>`;
      g += `<path d="M-150 -280 Q-110 -292 -70 -280 Q-80 -262 -110 -262 Q-140 -262 -150 -280 Z" ${s("#2b2b33")}/>`; // seat
      g += `<path d="M30 -300 Q60 -318 100 -306" fill="none" stroke="${ink}" stroke-width="${16 + L}" stroke-linecap="round"/><path d="M30 -300 Q60 -318 100 -306" fill="none" stroke="#8c96a3" stroke-width="16" stroke-linecap="round"/>`;
      g += `<path d="M88 -310 l26 -2" stroke="${ink}" stroke-width="22" stroke-linecap="round"/>`; // grip
      // basket on the front
      g += `<path d="M90 -300 L210 -300 L196 -220 L104 -220 Z" ${s("#c99a5a")}/>`;
      for (let i = 1; i < 5; i++) g += `<path d="M${90 + i * 24} -300 L${104 + i * 18.4} -220" stroke="#8a6230" stroke-width="4"/>`;
      g += `<path d="M94 -275 H206 M98 -248 H202" stroke="#8a6230" stroke-width="4"/>`;
      // crank, pedals and chain ring
      g += `<circle cx="-40" cy="-95" r="26" ${s("#5a6270")}/><path d="M-40 -95 L-10 -60" stroke="${ink}" stroke-width="${10 + L}" stroke-linecap="round"/><path d="M-40 -95 L-10 -60" stroke="#8c96a3" stroke-width="10" stroke-linecap="round"/>`;
      g += `<rect x="-26" y="-64" width="34" height="12" rx="4" ${s("#2b2b33")}/>`;
      g += `<path d="M-40 -121 L-170 -105 M-40 -69 L-170 -85" stroke="#3a3a44" stroke-width="4"/>`;
      return { art: g };
    }
    case "wheel": {
      let g = `<circle cx="0" cy="0" r="92" fill="none" stroke="${ink}" stroke-width="${24 + L}"/><circle cx="0" cy="0" r="92" fill="none" stroke="#2b2b33" stroke-width="24"/><circle cx="0" cy="0" r="78" fill="none" stroke="#b8c0ca" stroke-width="5"/>`;
      for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g += `<path d="M0 0 L${(78 * Math.cos(a)).toFixed(1)} ${(78 * Math.sin(a)).toFixed(1)}" stroke="#b8c0ca" stroke-width="3"/>`; }
      g += `<circle cx="0" cy="0" r="14" ${s("#8c96a3")}/><path d="M-60 -60 A86 86 0 0 1 0 -86" fill="none" stroke="#ffffff" stroke-width="5" stroke-opacity="0.5" stroke-linecap="round"/>`;
      g += `<circle cx="70" cy="0" r="7" fill="#e8463a"/>`; // reflector: makes the spin readable
      return { art: g };
    }
    case "garlic": {
      let g = `<path d="M-70 0 Q-80 90 0 140 Q80 90 70 0" fill="none" stroke="#c9b48a" stroke-width="6"/>`;
      const bulb = (x: number, y: number, k: number) =>
        `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -26 Q-4 -18 -6 -14 Q-30 -8 -28 14 Q-24 32 0 32 Q24 32 28 14 Q30 -8 6 -14 Q4 -18 0 -26 Z" ${s("#fbf5e6")}/>` +
        `<path d="M-6 -12 Q-14 10 -8 30 M6 -12 Q14 10 8 30" stroke="#d9cdb0" stroke-width="3" fill="none"/><path d="M-2 -26 q2 -10 6 -12" stroke="#a89060" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
      [[-62, 50, 0.8], [-40, 104, 0.9], [0, 140, 1.05], [40, 104, 0.9], [62, 50, 0.8]].forEach(([x, y, k]) => (g += bulb(x!, y!, k!)));
      // label = a drop in art px: worn from the "top" anchor (the head anchor hides the hair cap)
      return { art: label ? `<g transform="translate(0 ${Number(label)})">${g}</g>` : g };
    }
    case "crown": {
      let g = `<path d="M-90 0 L-100 -90 L-55 -45 L-25 -110 L0 -50 L25 -110 L55 -45 L100 -90 L90 0 Z" ${s("#f2c94c")}/>`;
      g += `<path d="M-90 0 H90 L92 -22 H-92 Z" ${s("#d9a62a")}/>`;
      g += `<circle cx="0" cy="-12" r="11" ${s("#c8324a", 3)}/><circle cx="-50" cy="-12" r="8" ${s("#8a1f2b", 3)}/><circle cx="50" cy="-12" r="8" ${s("#8a1f2b", 3)}/>`;
      for (const [x, y] of [[-100, -90], [-25, -110], [25, -110], [100, -90]]) g += `<circle cx="${x}" cy="${y}" r="9" ${s("#fff3b0", 3)}/>`;
      g += `<path d="M-70 -30 L-74 -64" stroke="#fff6cc" stroke-width="6" stroke-linecap="round"/>`;
      return { art: g };
    }
    case "bottle":
      return {
        art: `<path d="M-24 -120 L24 -120 L24 -100 Q40 -86 40 -60 L40 70 Q40 90 20 90 L-20 90 Q-40 90 -40 70 L-40 -60 Q-40 -86 -24 -100 Z" ${s("#cdeeff")}/>` +
          `<path d="M-38 -20 L38 -20 L38 70 Q38 88 20 88 L-20 88 Q-38 88 -38 70 Z" fill="#5fb6f0" fill-opacity="0.75"/><rect x="-26" y="-142" width="52" height="26" rx="6" ${s("#3d8fe0")}/>` +
          `<rect x="-40" y="0" width="80" height="40" ${s("#ffffff", 3)}/>` + TX(0, 28, 20, "#3d8fe0", "ÁGUA", 900) + `<path d="M-26 -80 L-26 60" stroke="#ffffff" stroke-width="7" stroke-opacity="0.7" stroke-linecap="round"/>`,
        body: { type: "dynamic", shape: { box: [80, 230] }, restitution: 0.3, friction: 0.5, angularVelocity: 6 },
      };
    case "splash": {
      let g = `<path d="M-90 10 Q-120 -60 -60 -50 Q-50 -110 0 -90 Q40 -130 70 -70 Q130 -70 100 0 Q140 50 70 60 Q40 110 -10 70 Q-70 100 -80 50 Q-140 40 -90 10 Z" fill="#7cc8ff" fill-opacity="0.85" stroke="${ink}" stroke-width="${L}"/>`;
      g += `<path d="M-50 -30 Q-30 -60 0 -50" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>`;
      for (const [x, y, r] of [[-160, -40, 16], [-140, 80, 12], [160, -90, 14], [170, 70, 18], [0, -170, 13], [-80, -150, 10], [90, 150, 11], [-40, 150, 9]]) g += `<circle cx="${x}" cy="${y}" r="${r}" fill="#7cc8ff" stroke="${ink}" stroke-width="${line * 1.5}"/>`;
      return { art: g };
    }
    case "ledger": {
      const txt = label || "FIADO: R$ 8,00";
      let g = `<rect x="-130" y="-170" width="260" height="340" rx="8" ${s("#f7f1dc")}/><rect x="-130" y="-170" width="30" height="340" ${s("#c8324a")}/>`;
      for (let i = 0; i < 8; i++) g += `<path d="M-90 ${-110 + i * 36} H115" stroke="#9fc3e8" stroke-width="3"/>`;
      g += TX(10, -128, 30, "#2a2630", "CADERNO", 900);
      g += TX(8, -70, 24, "#555", "Lucas", 700) + TX(8, -34, 22, "#555", "pão — 0,50", 600) + TX(8, 2, 22, "#555", "pão — 0,50", 600);
      g += TX(10, 96, txt.length > 12 ? 25 : 32, "#c8324a", txt, 900);
      g += `<path d="M-90 112 Q10 124 112 108" stroke="#c8324a" stroke-width="5" fill="none"/>`;
      return { art: g };
    }
    case "mirror": {
      let g = `<rect x="-170" y="-760" width="340" height="560" rx="170" ${s("#8a6a3a", L * 1.2)}/><rect x="-140" y="-730" width="280" height="500" rx="140" fill="#cfe6f2" fill-opacity="0.45" stroke="${ink}" stroke-width="${L}"/>`;
      g += `<path d="M-90 -640 L-40 -690 M-110 -560 L-10 -660 M60 -330 L110 -380" stroke="#ffffff" stroke-width="10" stroke-opacity="0.8" stroke-linecap="round"/>`;
      g += `<rect x="-200" y="-210" width="400" height="30" rx="8" ${s("#d9cbb0")}/>`; // sink ledge
      return { art: g };
    }
    case "bat": {
      const closed = label === "closed";
      const wing = closed
        ? `<path d="M-24 -10 Q-44 20 -30 50 Q-16 40 -10 20 Z" ${s("#2a2236")}/><path d="M24 -10 Q44 20 30 50 Q16 40 10 20 Z" ${s("#2a2236")}/>`
        : `<path d="M-20 -6 Q-70 -60 -150 -30 Q-120 -20 -126 6 Q-100 -6 -90 20 Q-70 4 -56 26 Q-40 6 -20 14 Z" ${s("#2a2236")}/>` +
          `<path d="M20 -6 Q70 -60 150 -30 Q120 -20 126 6 Q100 -6 90 20 Q70 4 56 26 Q40 6 20 14 Z" ${s("#2a2236")}/>`;
      return { art: wing + `<ellipse cx="0" cy="6" rx="26" ry="32" ${s("#3a2f4a")}/><path d="M-18 -18 L-22 -44 L-6 -26 M18 -18 L22 -44 L6 -26" ${s("#3a2f4a")}/>` +
        `<circle cx="-9" cy="-4" r="6" fill="#ff3b3b"/><circle cx="9" cy="-4" r="6" fill="#ff3b3b"/><path d="M-6 14 L-3 22 L0 14 L3 22 L6 14" stroke="#ffffff" stroke-width="3" fill="none"/>` };
    }
    case "smoke":
      return { art: `<path d="M-110 30 Q-150 -30 -90 -50 Q-90 -110 -20 -100 Q20 -150 80 -100 Q150 -100 130 -30 Q170 20 110 50 Q60 90 0 60 Q-60 90 -110 30 Z" fill="#d8d4e2" fill-opacity="0.92" stroke="${ink}" stroke-width="${L}"/>` +
        `<path d="M-60 -50 Q-40 -80 0 -70 M40 -60 Q80 -70 90 -40" stroke="#ffffff" stroke-width="8" fill="none" stroke-linecap="round"/>` };
    case "barrier": {
      let g = `<rect x="-200" y="-620" width="400" height="620" rx="20" fill="#ff2a4a" fill-opacity="0.28"/><rect x="-200" y="-620" width="400" height="620" rx="20" fill="none" stroke="#ff4a62" stroke-width="16"/>`;
      g += `<rect x="-200" y="-620" width="400" height="620" rx="20" fill="none" stroke="#ffd0d8" stroke-width="5"/>`;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = -150 + j * 100 + (i % 2) * 50, y = -560 + i * 100; g += `<path d="M${x} ${y - 30} L${x + 26} ${y - 15} L${x + 26} ${y + 15} L${x} ${y + 30} L${x - 26} ${y + 15} L${x - 26} ${y - 15} Z" fill="none" stroke="#ff8a9c" stroke-width="3" stroke-opacity="0.7"/>`; }
      g += TX(0, -300, 64, "#ffffff", "BLOQUEADO", 900, `stroke="#8a1f2b" stroke-width="8" paint-order="stroke"`);
      return { art: g };
    }
    case "card": {
      const [name = "ITEM", rar = "comum"] = label.split("|");
      const [col, rname] = RARITY[rar] ?? RARITY.comum!;
      let g = `<rect x="-110" y="-150" width="220" height="300" rx="18" fill="${col}" stroke="${ink}" stroke-width="${L}"/><rect x="-96" y="-136" width="192" height="200" rx="10" fill="#1d1a28"/>`;
      g += `<circle cx="0" cy="-36" r="70" fill="${col}" fill-opacity="0.35"/>`;
      g += TX(0, 100, name.length > 9 ? 26 : 32, "#ffffff", name, 900, `stroke="${ink}" stroke-width="5" paint-order="stroke"`);
      g += `<rect x="-70" y="114" width="140" height="28" rx="14" fill="#1d1a28"/>` + TX(0, 135, 20, col, rname, 900);
      for (const [x, y] of [[-80, -120], [80, -120], [0, 40]]) g += `<path d="M${x} ${y - 12} L${x + 4} ${y - 4} L${x + 12} ${y} L${x + 4} ${y + 4} L${x} ${y + 12} L${x - 4} ${y + 4} L${x - 12} ${y} L${x - 4} ${y - 4} Z" fill="#ffffff"/>`;
      return { art: g };
    }
    case "wanted": {
      const [reward = "R$ 50.000", who = "lucas"] = (label || "R$ 50.000").split("|");
      const girl = who === "julia";
      let g = `<path d="M-220 -300 L220 -300 L230 290 L-230 300 Z" ${s("#eed9a8")}/><path d="M-220 -300 L-180 -260 M230 290 L190 250" stroke="#c9ad74" stroke-width="6"/>`;
      g += TX(0, -225, 60, "#5a2a1a", "PROCURA-SE", 900);
      g += `<rect x="-130" y="-190" width="260" height="230" ${s("#d9c08c")}/>`;
      g += `<path d="M-60 40 Q-60 -60 0 -70 Q60 -60 60 40 Z" fill="#5a3a2a"/><circle cx="0" cy="-90" r="56" fill="#f1c9a5"/>${girl ? "" : `<path d="M-56 -100 Q-50 -160 0 -156 Q50 -160 56 -100 Q30 -130 -10 -120 Q-30 -116 -56 -100 Z" fill="#6b4226"/><path d="M-30 -140 q8 -20 20 -10" stroke="#3d8fe0" stroke-width="10" stroke-linecap="round"/>`}`;
      if (girl) g = g.replace('<path d="M-60 40 Q-60 -60 0 -70 Q60 -60 60 40 Z" fill="#5a3a2a"/>', '<path d="M-74 40 Q-84 -120 0 -152 Q84 -120 74 40 Z" fill="#1a1218"/><path d="M-60 40 Q-60 -60 0 -70 Q60 -60 60 40 Z" fill="#c8324a"/>') +
        `<path d="M-58 -96 Q-40 -158 0 -152 Q40 -158 58 -96 Q20 -128 -58 -96 Z" fill="#1a1218"/><path d="M-12 -58 l3 8 l3 -8 M6 -58 l3 8 l3 -8" stroke="#ffffff" stroke-width="3" fill="none"/>`;
      g += `<circle cx="-20" cy="-88" r="6" fill="${ink}"/><circle cx="20" cy="-88" r="6" fill="${ink}"/><path d="M-14 -60 Q0 -52 14 -60" stroke="${ink}" stroke-width="4" fill="none"/>`;
      g += TX(0, 110, 38, "#5a2a1a", "VIVO OU VIVO", 900) + TX(0, 205, 72, "#c8324a", reward, 900, `stroke="#5a2a1a" stroke-width="4" paint-order="stroke"`);
      g += `<circle cx="-190" cy="-270" r="10" ${s("#c8324a", 3)}/><circle cx="190" cy="-270" r="10" ${s("#c8324a", 3)}/>`;
      return { art: g };
    }
    case "test": {
      const grade = label || "3";
      let g = `<rect x="-150" y="-200" width="300" height="400" rx="6" ${s("#ffffff")}/>`;
      g += TX(-40, -150, 26, "#2a2630", "PROVA", 900) + `<path d="M-120 -120 H120" stroke="#2a2630" stroke-width="3"/>`;
      for (let i = 0; i < 6; i++) g += `<path d="M-120 ${-80 + i * 44} H${60 - (i % 3) * 30}" stroke="#9aa3ad" stroke-width="6" stroke-linecap="round"/><path d="M90 ${-92 + i * 44} l16 16 M106 ${-92 + i * 44} l-16 16" stroke="#e8463a" stroke-width="5" stroke-linecap="round"/>`;
      g += `<circle cx="90" cy="-150" r="42" fill="none" stroke="#e8463a" stroke-width="7"/>` + TX(90, -126, 66, "#e8463a", grade, 900);
      return { art: g };
    }
    case "photo": {
      const cap = label || "1924";
      let g = `<rect x="-130" y="-150" width="260" height="300" ${s("#f7f1e2")}/><rect x="-110" y="-130" width="220" height="210" fill="#a88a5e"/>`;
      // the same woman in every era: a bun, a round face, the blouse; the year in the caption
      g += `<rect x="-110" y="-10" width="220" height="90" fill="#8a6e48"/><path d="M-58 80 Q-58 0 0 -6 Q58 0 58 80 Z" fill="#6a5238"/><circle cx="0" cy="-48" r="36" fill="#d9c3a0"/>`;
      g += `<path d="M-38 -56 Q-36 -92 0 -92 Q36 -92 38 -56 Q20 -76 -38 -56 Z" fill="#4a3624"/><circle cx="0" cy="-100" r="16" fill="#4a3624"/>`;
      g += `<circle cx="-13" cy="-48" r="4" fill="#3a2a1a"/><circle cx="13" cy="-48" r="4" fill="#3a2a1a"/><path d="M-10 -30 Q0 -24 10 -30" stroke="#3a2a1a" stroke-width="3" fill="none"/>`;
      g += TX(0, 125, 30, "#6a5232", cap, 700, `font-style="italic"`);
      return { art: g };
    }
    case "moon": {
      let g = `<circle cx="0" cy="0" r="150" fill="#fff4c8" fill-opacity="0.18"/><circle cx="0" cy="0" r="110" fill="#fff6d8"/>`;
      for (const [x, y, r] of [[-40, -30, 20], [30, 20, 26], [-10, 60, 12], [50, -50, 10]]) g += `<circle cx="${x}" cy="${y}" r="${r}" fill="#e8dcae"/>`;
      return { art: g };
    }
    case "heart":
      return { art: `<path d="M0 40 Q-70 -6 -60 -40 Q-50 -70 -20 -64 Q-6 -60 0 -44 Q6 -60 20 -64 Q50 -70 60 -40 Q70 -6 0 40 Z" ${s("#ff4a6e")}/><path d="M-40 -44 q10 -10 22 -4" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/>` };
    case "bolt":
      return { art: `<path d="M10 0 L-60 160 L-10 160 L-50 320 L70 120 L16 120 L60 0 Z" fill="#fff36a" stroke="#ffffff" stroke-width="10" stroke-linejoin="round"/><path d="M10 0 L-60 160 L-10 160 L-50 320 L70 120 L16 120 L60 0 Z" fill="none" stroke="${ink}" stroke-width="${L}" stroke-linejoin="round"/>` };
    case "eyesGlow":
      return { art: [-40, 40].map((x) => `<ellipse cx="${x}" cy="0" rx="34" ry="22" fill="#ff1e3c" fill-opacity="0.25"/><ellipse cx="${x}" cy="0" rx="20" ry="11" fill="#ff2a46"/><ellipse cx="${x}" cy="-2" rx="7" ry="5" fill="#ffd0d8"/>`).join("") };
    case "cape":
      return { art: `<path d="M-60 0 Q-160 200 -200 460 Q-100 430 0 470 Q100 430 200 460 Q160 200 60 0 Z" ${s("#8a1f2b")}/><path d="M-60 0 Q-150 200 -180 430 Q-90 410 0 440 Q90 410 180 430 Q150 200 60 0 Z" fill="#14101a"/>` +
        `<path d="M-60 0 Q-110 -60 -150 -90 L-70 -20 Z M60 0 Q110 -60 150 -90 L70 -20 Z" ${s("#14101a")}/>` };
  }
}
