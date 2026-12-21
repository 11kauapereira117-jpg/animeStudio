/**
 * Pacote 1, item 2 — "cenário cheio": extra layers laid over a set without touching the set itself.
 *  - `dressBack`  (z -1.6, parallax 0.93): people in the background, standing on the floor behind the cast;
 *  - `dressFront` (z 8.6, parallax 1.32): big props in the bottom corners (out of the faces' way; the
 *    depth of field softens them as a foreground);
 *  - `dressLight` (z 9.2, screen-fixed): a coloured key light from one side + a light vignette per set.
 * Style D: flat fills, ink outline #262234. Scene option `dress: false` turns it off.
 */
const INK = "#262234";
const st = (w = 6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

/** A background person: simple, desaturated, ~0.55 of the cast's height. */
function person(x: number, y: number, h: number, shirt: string, skin: string, hair: string, pose = 0): string {
  const w = h * 0.3, head = h * 0.13, by = y - h * 0.47, arm = pose % 2 ? -0.35 : 0.2;
  return `<g>
<rect x="${x - w * 0.36}" y="${y - h * 0.3}" width="${w * 0.3}" height="${h * 0.3}" rx="${w * 0.08}" fill="#3d3b52" ${st(4)}/>
<rect x="${x + w * 0.06}" y="${y - h * 0.3}" width="${w * 0.3}" height="${h * 0.3}" rx="${w * 0.08}" fill="#3d3b52" ${st(4)}/>
<rect x="${x - w / 2}" y="${by}" width="${w}" height="${h * 0.4}" rx="${w * 0.3}" fill="${shirt}" ${st(5)}/>
<path d="M${x + w * 0.42} ${by + h * 0.06} l${w * 0.35} ${h * arm}" fill="none" ${st(9)}/><path d="M${x + w * 0.42} ${by + h * 0.06} l${w * 0.35} ${h * arm}" fill="none" stroke="${skin}" stroke-width="5" stroke-linecap="round"/>
<circle cx="${x}" cy="${by - head * 0.85}" r="${head}" fill="${skin}" ${st(5)}/>
<path d="M${x - head} ${by - head * 0.9} a${head} ${head} 0 0 1 ${head * 2} 0 q${-head} ${-head * 0.4} ${-head * 2} 0z" fill="${hair}" ${st(4)}/>
<circle cx="${x - head * 0.35}" cy="${by - head * 0.8}" r="${head * 0.12}" fill="${INK}"/><circle cx="${x + head * 0.35}" cy="${by - head * 0.8}" r="${head * 0.12}" fill="${INK}"/>
<path d="M${x - head * 0.3} ${by - head * 0.45} q${head * 0.3} ${head * 0.25} ${head * 0.6} 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
<path d="M${x - w * 0.25} ${by + 2} l${w * 0.25} ${h * 0.07} l${w * 0.25} ${-h * 0.07}" fill="none" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"/>
<rect x="${x - w / 2 + 2}" y="${by + h * 0.33}" width="${w - 4}" height="${h * 0.045}" fill="#5a4636"/>
</g>`;
}
const SHIRTS = ["#b8c7d9", "#d9b8b8", "#c9d6b4", "#d8c9a8", "#c4b8d9", "#a8c9c4"];
const SKINS = ["#e8b98f", "#c68e62", "#8d5a3b", "#f0c9a4", "#a8704a"];
const HAIRS = ["#3a2a22", "#1f1a1a", "#7a5232", "#b58b4c", "#555"];
function crowd(n: number, y: number, h: number, x0: number, x1: number, seed: number): string {
  let out = "";
  for (let i = 0; i < n; i++) {
    const r = (k: number) => ((Math.sin(seed * 97.1 + i * 13.7 + k * 3.1) + 1) / 2);
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n + (r(1) - 0.5) * 60;
    out += person(x, y + (r(2) - 0.5) * 30, h * (0.9 + r(3) * 0.2), SHIRTS[(i + seed) % SHIRTS.length]!, SKINS[(i * 2 + seed) % SKINS.length]!, HAIRS[(i * 3 + seed) % HAIRS.length]!, i);
  }
  // atmospheric depth: a haze over the far people
  return `<g>${out}<rect x="${x0 - 200}" y="${y - h * 1.3}" width="${x1 - x0 + 400}" height="${h * 1.4}" fill="#f4ecdf" fill-opacity="0.12"/></g>`;
}

// ---- foreground props (bottom corners)
const plant = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
<path d="M-70 0 L-55 -120 L55 -120 L70 0Z" fill="#c4743f" ${st(7)}/><rect x="-66" y="-140" width="132" height="28" rx="8" fill="#d98b52" ${st(7)}/>
<path d="M0 -140 C-120 -260 -160 -330 -130 -420 C-60 -330 -20 -260 0 -140Z" fill="#4f9a5a" ${st(6)}/>
<path d="M0 -140 C90 -280 170 -320 150 -430 C60 -340 20 -260 0 -140Z" fill="#5fae66" ${st(6)}/>
<path d="M0 -140 C-20 -300 10 -420 40 -480 C70 -380 40 -260 0 -140Z" fill="#6cbc70" ${st(6)}/></g>`;
const lamp = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
<rect x="-22" y="-900" width="44" height="900" fill="#3f4a5c" ${st(7)}/><rect x="-50" y="-60" width="100" height="60" rx="10" fill="#3f4a5c" ${st(7)}/>
<path d="M-70 -900 L70 -900 L45 -1010 L-45 -1010Z" fill="#fff1b8" ${st(7)}/><circle cx="0" cy="-955" r="140" fill="#fff4c9" fill-opacity="0.25"/></g>`;
const bench = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
<rect x="-260" y="-170" width="520" height="40" rx="10" fill="#b0763e" ${st(7)}/><rect x="-260" y="-250" width="520" height="40" rx="10" fill="#c08448" ${st(7)}/>
<rect x="-230" y="-130" width="30" height="130" fill="#3f4a5c" ${st(6)}/><rect x="200" y="-130" width="30" height="130" fill="#3f4a5c" ${st(6)}/></g>`;
const tableEdge = (x: number, y: number, s: number, cloth = "#f4f1ea") => `<g transform="translate(${x} ${y}) scale(${s})">
<path d="M-330 0 L-300 -210 L300 -210 L330 0Z" fill="${cloth}" ${st(7)}/><path d="M-300 -210 L300 -210 L310 -150 L-310 -150Z" fill="#e3ddd0" ${st(5)}/>
<ellipse cx="-90" cy="-235" rx="90" ry="26" fill="#ffffff" ${st(6)}/><ellipse cx="-90" cy="-240" rx="55" ry="14" fill="#e07a4f"/>
<path d="M120 -235 l0 -60 q-40 -10 -30 -80 l60 0 q10 70 -30 80" fill="#f5e6f0" fill-opacity="0.85" ${st(5)}/><path d="M100 -330 l40 0 q2 30 -20 35 q-22 -5 -20 -35z" fill="#9b2d48"/>
<ellipse cx="120" cy="-235" rx="34" ry="9" fill="#f5e6f0" ${st(4)}/></g>`;
const pots = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
<rect x="-330" y="-60" width="660" height="60" fill="#d9c7a3" ${st(7)}/><rect x="-330" y="-90" width="660" height="34" rx="6" fill="#efe3c8" ${st(7)}/>
<path d="M-250 -90 l0 -150 l170 0 l0 150z" fill="#9aa7b8" ${st(7)}/><rect x="-270" y="-250" width="210" height="22" rx="8" fill="#7d8a9c" ${st(6)}/>
<path d="M-60 -195 q-20 -40 0 -70 M-120 -200 q-20 -40 0 -80" fill="none" stroke="#ffffff" stroke-opacity="0.7" stroke-width="10" stroke-linecap="round"/>
<path d="M60 -90 q0 -110 90 -110 q90 0 90 110z" fill="#c8553d" ${st(7)}/><rect x="230" y="-160" width="110" height="18" rx="8" fill="#3d3b52" ${st(5)}/></g>`;
const bin = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
<path d="M-110 0 L-130 -300 L130 -300 L110 0Z" fill="#4f8a68" ${st(7)}/><rect x="-145" y="-330" width="290" height="40" rx="12" fill="#3f7458" ${st(7)}/>
<line x1="-60" y1="-260" x2="-50" y2="-40" ${st(5)}/><line x1="0" y1="-260" x2="0" y2="-40" ${st(5)}/><line x1="60" y1="-260" x2="50" y2="-40" ${st(5)}/></g>`;
const hydrant = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
<rect x="-70" y="-260" width="140" height="260" rx="30" fill="#d64545" ${st(7)}/><path d="M-80 -260 q80 -110 160 0z" fill="#c23b3b" ${st(7)}/>
<rect x="-120" y="-190" width="240" height="56" rx="20" fill="#c23b3b" ${st(7)}/><rect x="-90" y="-20" width="180" height="20" fill="#9e2f2f" ${st(5)}/></g>`;
const pew = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
<path d="M-120 0 L-120 -380 q60 -70 120 0 L0 0Z" fill="#8d6145" ${st(7)}/>
<circle cx="-60" cy="-400" r="44" fill="#f7c4d4" ${st(5)}/><circle cx="-20" cy="-430" r="36" fill="#ffffff" ${st(5)}/><circle cx="-100" cy="-430" r="34" fill="#f9e08a" ${st(5)}/>
<path d="M-60 -360 q-40 60 -30 140 M-60 -360 q30 60 10 130" fill="none" stroke="#e98aa8" stroke-width="12" stroke-linecap="round"/></g>`;

interface Dress { back?: string; front?: string; light: { color: string; side: "left" | "right"; vig: number } }
const DRESS: Record<string, Dress> = {
  praca: { back: crowd(7, 1330, 300, -500, 1700, 1), front: lamp(40, 1990, 1.0) + plant(150, 2010, 1.25) + bench(1000, 2000, 1.3), light: { color: "#ffd98a", side: "right", vig: 0.32 } },
  restaurante: { back: crowd(6, 1280, 280, -300, 1400, 2), front: tableEdge(130, 2010, 1.3) + plant(980, 2010, 1.3), light: { color: "#ffb870", side: "left", vig: 0.38 } },
  cozinha: { back: crowd(3, 1190, 190, -200, 1300, 4), front: pots(930, 2010, 1.25) + plant(110, 2010, 1.25), light: { color: "#ffe6a8", side: "right", vig: 0.3 } },
  rua: { back: crowd(8, 1340, 300, -500, 1700, 3), front: bin(90, 2010, 1.25) + hydrant(990, 2010, 1.25), light: { color: "#ffcf80", side: "left", vig: 0.34 } },
  loja: { back: crowd(5, 1290, 280, -300, 1400, 5), front: plant(110, 2010, 1.25) + bin(990, 2010, 1.2), light: { color: "#fff2c8", side: "right", vig: 0.3 } },
  casa: { back: crowd(3, 1200, 200, -200, 1300, 6), front: plant(990, 2010, 1.25) + lamp(60, 1990, 0.9), light: { color: "#ffd9a0", side: "left", vig: 0.34 } },
  igreja: { front: pew(150, 2010, 1.3) + pew(930, 2010, -1.3).replace("scale(-1.3)", "scale(-1.3 1.3)"), light: { color: "#fff0c0", side: "right", vig: 0.3 } },
};

const lightArt = (l: Dress["light"], key: string) => `<defs>
<radialGradient id="dl-${key}" cx="${l.side === "left" ? 0 : 1}" cy="0.2" r="0.9"><stop offset="0" stop-color="${l.color}" stop-opacity="0.15"/><stop offset="1" stop-color="${l.color}" stop-opacity="0"/></radialGradient>
<radialGradient id="dv-${key}" cx="0.5" cy="0.48" r="0.75"><stop offset="0.7" stop-color="#140c1a" stop-opacity="0"/><stop offset="1" stop-color="#140c1a" stop-opacity="${Math.min(0.15, l.vig * 0.4)}"/></radialGradient></defs>
<rect x="0" y="0" width="1080" height="1920" fill="url(#dl-${key})"/><rect x="0" y="0" width="1080" height="1920" fill="url(#dv-${key})"/>`;

/** Extra layers for a set (empty for sets without a dressing). */
export function dressLayers(set: string): { id: string; z: number; parallax: number; art: string }[] {
  const d = DRESS[set];
  if (!d) return [];
  const L: { id: string; z: number; parallax: number; art: string }[] = [];
  if (d.back) L.push({ id: "dressBack", z: -1.6, parallax: 0.93, art: d.back });
  if (d.front) L.push({ id: "dressFront", z: 8.6, parallax: 0, art: d.front });
  L.push({ id: "dressLight", z: 9.2, parallax: 0, art: lightArt(d.light, set) });
  return L;
}

/** Pacote 1 item 5/C: mood light layers (opacity animated by the build): warm altar gold, cold blue sadness. */
export function moodLayers(mood: "warm" | "cold"): { id: string; z: number; parallax: number; opacity: number; art: string }[] {
  const l = mood === "warm" ? { color: "#ffa640", side: "left" as const, vig: 0.22 } : { color: "#6f9cff", side: "right" as const, vig: 0.55 };
  const tint = mood === "warm" ? `<rect width="1080" height="1920" fill="#ff9a3c" opacity="0.06"/>` : `<rect width="1080" height="1920" fill="#2f4fa8" opacity="0.08"/>`;
  return [{ id: `mood_${mood}`, z: 9.25, parallax: 0, opacity: 0, art: tint + lightArt(l, `m${mood}`) }];
}
