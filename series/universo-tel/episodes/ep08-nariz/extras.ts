/** EP07 "Nariz": episode-local objects and sets (engine frozen). Objects are drawn with (0,0) at their base. */
import { woodNose, handSaw, paozin as pz, TX as T0 } from "../../fabrica_vitinho/chars";
import { oficina, prefeitura as prefArt, bar as barArt } from "../../fabrica_vitinho/cenarios";
const OL = "#4a2614";
const st = (fill: string, w = 6) => `fill="${fill}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round"`;
const TX = (x: number, y: number, s: number, f: string, t: string) => T0(x, y, s, f, t, "middle", false);
const rect = (x: number, y: number, w: number, h: number, f: string, sw = 6, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${st(f, sw)}/>`;
const wrap = (art: string) => ({ art });
// nose: label = length in px (pointing right from x=0); drawn centred on (0,0)
function nariz(l: string) {
  // tapered wooden cone: round wooden bulb on the face, thin rounded tip, grain lines, knots on long ones
  const L = Math.max(20, Number(l || 120)), R = Math.min(30, 16 + L / 60), tip = Math.max(5, R * 0.28);
  let g = `<path d="M0 ${-R} L${L} ${-tip} Q${L + tip * 1.6} 0 ${L} ${tip} L0 ${R} Z" ${st("#d9a86a", 5)}/>`;
  g += `<path d="M6 ${-R * 0.55} L${L * 0.95} ${-tip * 0.5}" stroke="#f2cf98" stroke-width="${Math.max(3, R * 0.22)}" stroke-linecap="round" opacity="0.8"/>`;
  for (const k of [0.35, 0.7]) g += `<path d="M${R} ${R * (k - 0.5) * 1.2} Q${L * 0.5} ${R * (k - 0.5) * 0.9} ${L * 0.9} ${tip * (k - 0.5)}" stroke="#a8763e" stroke-width="3" fill="none"/>`;
  if (L > 250) g += `<ellipse cx="${L * 0.45}" cy="${R * 0.15}" rx="${R * 0.35}" ry="${R * 0.2}" fill="#8a5a2e"/><ellipse cx="${L * 0.75}" cy="${-tip * 0.2}" rx="${tip * 0.8}" ry="${tip * 0.5}" fill="#8a5a2e"/>`;
  return g + `<circle cx="0" cy="0" r="${R * 0.85}" fill="#d9a86a"/><path d="M${-R * 0.5} ${-R * 0.45} q${R * 0.4} ${-R * 0.25} ${R * 0.8} 0" stroke="#f2cf98" stroke-width="4" fill="none"/>`;
}
const motosserra = () => `<g transform="rotate(-15)">${rect(-120, -60, 170, 110, "#ff8a1e", 7, 20)}${rect(40, -30, 300, 60, "#c9ced8", 7, 30)}<circle cx="-60" cy="-5" r="22" ${st("#2a2a2a", 5)}/></g>` + [0, 1, 2].map((i) => `<circle cx="${-60 + i * 60}" cy="${-150 - i * 70}" r="${50 + i * 15}" ${st("#b8b8c8", 5)}/>`).join("");
const trofeu = () => `<path d="M-120 -420 h240 q0 160 -120 190 q-120 -30 -120 -190 Z" ${st("#ffd400")}/>` + rect(-40, -230, 80, 120, "#e0a800") + rect(-90, -110, 180, 110, "#8a4a1e") + TX(0, -50, 34, "#ffd400", "CAMPEÃO");
const tabela = () => rect(-420, -900, 840, 900, "#2a6a4a", 10, 16) + TX(0, -800, 62, "#fff", "TABELA DE MENTIRAS") + [[60, "2 cm"], [130, "5 cm"], [220, "10 cm"], [420, "2 m"]].map(([l, t], i) => TX(-300, -628 + i * 150, 46, "#fff", t as string) + woodNose(-200, -640 + i * 150, l as number, 24)).join("");
const carrinho = (l: string) => `<path d="M-320 -200 L320 -260 L300 -100 L-280 -40 Z" ${st("#3a8ae8")}/><circle cx="160" cy="-30" r="60" ${st("#2a2a2a")}/><path d="M-320 -200 L-460 -120" stroke="${OL}" stroke-width="16"/>` + woodNose(-300, -280, Number(l || 600), 60);
const calendario = () => rect(-200, -480, 400, 460, "#fff", 7, 10) + rect(-200, -480, 400, 110, "#e8323a", 7, 10) + TX(0, -400, 44, "#fff", "SEMANA") + TX(0, -160, 120, OL, "QUI") + `<path d="M-200 -20 l40 -40 40 40 40 -40 40 40 40 -40 40 40 40 -40 40 40 40 -40" stroke="${OL}" stroke-width="6" fill="none"/>`;
const retrato = () => rect(-330, -900, 660, 820, "#c87a3a", 12, 20) + rect(-280, -850, 260, 360, "#f4e8d0") + rect(20, -850, 260, 360, "#f4e8d0") + TX(-150, -440, 38, OL, "1986") + TX(150, -440, 38, OL, "HOJE") +
  [-150, 150].map((x, i) => `<circle cx="${x}" cy="-690" r="80" ${st("#a8693e")}/><circle cx="${x - 28}" cy="-700" r="10" fill="${OL}"/><circle cx="${x + 28}" cy="-700" r="10" fill="${OL}"/><path d="M${x - 45} ${-655} q45 -25 90 0" stroke="${i ? "#9a9a9a" : "#3a2a1a"}" stroke-width="16" fill="none" stroke-linecap="round"/>`).join("") +
  `<path d="M-60 -80 L0 30 L60 -80" stroke="#e8323a" stroke-width="30" fill="none"/><circle cx="0" cy="90" r="90" ${st("#ffd400")}/>` + TX(0, 104, 32, OL, "HONESTO");
const copos = () => [-250, -150, -50, 50, 150, 250].map((x) => `<path d="M${x - 30} -100 L${x - 22} 0 H${x + 22} L${x + 30} -100 Z" ${st("#d8f4ff", 5)}/>`).join("");
const maquete = () => rect(-200, -260, 400, 260, "#fff", 7) + rect(-60, -340, 120, 80, "#fff", 7) + `<path d="M-30 -200 h60 M0 -230 v60" stroke="#e8323a" stroke-width="18"/>` + TX(0, -40, 34, OL, "HOSPITAL");
const palanque = () => rect(-260, -300, 520, 300, "#8a4a1e", 8, 10) + `<path d="M-260 -300 h520" stroke="#ffd400" stroke-width="20"/>` + `<path d="M-700 -900 Q0 -800 700 -900" stroke="${OL}" stroke-width="5" fill="none"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${-660 + i * 115} -870 l30 60 l30 -60 Z" ${st(["#e8323a", "#ffd400", "#1e9a4a", "#3a8ae8"][i % 4]!, 4)}/>`).join("");
const portaTrinca = () => rect(-200, -620, 400, 620, "#8a4a1e", 8) + `<path d="M0 -620 V0" stroke="${OL}" stroke-width="7"/><path d="M-200 -560 l50 40 -30 60 60 50 -40 70 M200 -520 l-50 60 40 60 -50 70" stroke="${OL}" stroke-width="9" fill="none"/>` + [[-220, -580], [220, -540], [-160, -330], [180, -300]].map(([x, y]) => `<path d="M${x} ${y! - 30} l9 21 21 9 -21 9 -9 21 -9 -21 -21 -9 21 -9 Z" fill="#ffd400" stroke="${OL}" stroke-width="3"/>`).join("");
const janelas = () => [[-260, -1500], [60, -1500], [-260, -850], [60, -850]].map(([x, y], i) => rect(x!, y!, 280, 420, "#ffd86a", 10, 8) + `<circle cx="${x! + 140}" cy="${y! + 200}" r="80" ${st(["#f0c8a0", "#7a4a2a", "#d8a070", "#f4d0b0"][i]!)}/>` + rect(x! + 80, y! + 60, 120, 40, "#cfe6ff", 4) + `<circle cx="${x! + 115}" cy="${y! + 190}" r="9" fill="${OL}"/><circle cx="${x! + 165}" cy="${y! + 190}" r="9" fill="${OL}"/><path d="M${x! + 110} ${y! + 235} q30 20 60 0" stroke="${OL}" stroke-width="7" fill="none"/>`).join("");
const relogio = (l: string) => `<circle cx="0" cy="-130" r="120" ${st("#fff8e8", 8)}/><path d="M0 -130 V-210 M0 -130 H60" stroke="${OL}" stroke-width="10" stroke-linecap="round"/>` + (l ? rect(-110, 10, 220, 70, "#2a2a3a", 5, 10) + `<text x="0" y="60" font-family="Inter" font-weight="900" font-size="48" text-anchor="middle" fill="#7dff9a">${l}</text>` : "");
const placa = (l: string) => rect(-360, -140, 720, 140, "#8a4a1e", 8, 16) + TX(0, -45, 60, "#ffd400", l);
const balao = (l: string) => l.split("|").map((t, i) => rect(-150, -330 + i * 110, 300, 90, "#3a8ae8", 6, 40) + TX(0, -270 + i * 110, 38, "#fff", t)).join("");
const serragem = () => Array.from({ length: 30 }, (_, i) => `<ellipse cx="${-450 + (i * 211) % 900}" cy="${-1300 + (i * 137) % 1250}" rx="${8 + (i % 3) * 4}" ry="5" fill="#ffd400" stroke="${OL}" stroke-width="2"/>`).join("");
const onoma = (l: string) => `<text x="0" y="0" font-family="Inter" font-weight="900" font-size="120" text-anchor="middle" fill="#ffd400" stroke="${OL}" stroke-width="12" paint-order="stroke" transform="rotate(-8)">${l}</text>`;
const BL = (art: string, s = 7) => `<defs><filter id="fb${s}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${s}"/></filter></defs><g filter="url(#fb${s})">${art}</g>`;
const lines = () => Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return `<path d="M${Math.cos(a) * 260} ${Math.sin(a) * 260} L${Math.cos(a) * 560} ${Math.sin(a) * 560}" stroke="#fff" stroke-width="${10 + (i % 3) * 6}" stroke-linecap="round" opacity="0.85"/>`; }).join("");
const stars = () => [[-220, -160], [200, -220], [260, 120], [-260, 140], [0, -300]].map(([x, y]) => `<path d="M${x} ${y! - 34} l10 24 24 10 -24 10 -10 24 -10 -24 -24 -10 24 -10 Z" fill="#ffd400" stroke="${OL}" stroke-width="4"/>`).join("");
export const objects = {
  nariz: (_i: string, _l: number, l: string) => wrap(nariz(l)),
  serraMao: () => wrap(handSaw(-120, -40, 1.3)),
  serraQuebrada: () => wrap(handSaw(-160, -40, 1.4, true)),
  serraRosa: () => wrap(handSaw(-120, -40, 1.3, false, "#ff8ac8", "#e83a8a")),
  serraNova: () => wrap(`<g opacity="0.95">${handSaw(-200, -60, 2, false, "#eef8ff")}</g>`),
  motosserra: () => wrap(motosserra()),
  trofeu: () => wrap(trofeu()), tabela: () => wrap(tabela()),
  carrinho: (_i: string, _l: number, l: string) => wrap(carrinho(l)),
  calendario: () => wrap(calendario()), retratoTadeu: () => wrap(retrato()), copos: () => wrap(copos()),
  maquete: () => wrap(maquete()), palanque: () => wrap(palanque()), portaTrinca: () => wrap(portaTrinca()), janelas: () => wrap(janelas()),
  relogioP: (_i: string, _l: number, l: string) => wrap(relogio(l)), placaT: (_i: string, _l: number, l: string) => wrap(placa(l)),
  baloes: (_i: string, _l: number, l: string) => wrap(balao(l)), serragem: () => wrap(serragem()), onoma: (_i: string, _l: number, l: string) => wrap(onoma(l)),
  regua: (_i: string, _l: number, l: string) => wrap(rect(-40, -520, 80, 520, "#ffd400", 6, 6) + Array.from({ length: 13 }, (_, i) => `<path d="M-40 ${-20 - i * 40} h${i % 2 ? 22 : 40}" stroke="${OL}" stroke-width="5"/>`).join("") + rect(-110, -620, 220, 80, "#fff", 6, 16) + TX(0, -566, 46, OL, l)),
  preto: () => wrap(`<rect x="-2000" y="-3000" width="4000" height="4000" fill="#000"/>`),
  vaso: () => wrap(`<path d="M-80 -200 h160 l-30 200 h-100 Z" ${st("#3a8ae8")}/><circle cx="-40" cy="-260" r="50" ${st("#3ab04a", 5)}/><circle cx="40" cy="-270" r="55" ${st("#3ab04a", 5)}/>` + pz(0, -200, 0.6)),
  vela: () => wrap(rect(-18, -140, 36, 140, "#fff4d8", 5, 6) + `<path d="M0 -140 q-22 -40 0 -80 q22 40 0 80 Z" ${st("#ffb43a", 4)}/><circle cx="0" cy="-170" r="70" fill="#ffd86a" opacity="0.25"/>`),
  mesaDois: () => wrap(`<path d="M-520 -40 H520 L560 60 H-560 Z" ${st("#8a2a3a", 7)}/>` + rect(-540, -60, 1080, 30, "#f4ecd8", 6, 8)),
  cardapio: () => wrap(rect(-110, -300, 220, 300, "#5a2a1a", 7, 10) + rect(-90, -280, 180, 260, "#f4e8c8", 4, 6) + TX(0, -230, 34, OL, "MENU") + [0, 1, 2, 3].map((i) => `<path d="M-60 ${-180 + i * 40} h120" stroke="${OL}" stroke-width="5"/>`).join("")),
  taca: () => wrap(`<path d="M-50 -260 Q-50 -150 0 -140 Q50 -150 50 -260 Z" ${st("#e8f4ff", 5)}/><path d="M-40 -220 Q-35 -160 0 -152 Q35 -160 40 -220 Z" fill="#a8203a"/><path d="M0 -140 V-20 M-50 0 h100" stroke="${OL}" stroke-width="9" stroke-linecap="round"/>`),
  vasoFlor: () => wrap(`<path d="M-70 -180 h140 l-25 180 h-90 Z" ${st("#3a8ae8")}/><path d="M0 -180 V-330 M-20 -200 L-70 -300 M20 -200 L70 -290" stroke="#2a8a3a" stroke-width="10"/>` + [[0, -350], [-75, -310], [75, -300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="34" ${st("#e83a5a", 5)}/><circle cx="${x}" cy="${y}" r="12" fill="#ffd400"/>`).join("") + pz(0, -110, 0.45)),
  carro: () => wrap(`<path d="M-300 -60 L-260 -170 Q-200 -230 -80 -230 L80 -230 Q180 -230 240 -150 L300 -140 Q330 -120 320 -60 Z" ${st("#c9c0b0", 7)}/>` + rect(-200, -210, 140, 60, "#9ad0e8", 5, 8) + rect(-40, -210, 150, 60, "#9ad0e8", 5, 8) + `<circle cx="-170" cy="-50" r="50" ${st("#2a2a2a")}/><circle cx="190" cy="-50" r="50" ${st("#2a2a2a")}/><circle cx="-170" cy="-50" r="18" fill="#aaa"/><circle cx="190" cy="-50" r="18" fill="#aaa"/><path d="M200 -110 l40 -6" stroke="${OL}" stroke-width="6"/>`),
  janela: () => wrap(rect(-330, -700, 660, 600, "#1a2a5a", 12, 8) + `<path d="M0 -700 V-100 M-330 -400 H330" stroke="#5a2a1a" stroke-width="14"/>` + `<circle cx="220" cy="-620" r="34" fill="#fff4c0"/>`),
  extintor: () => wrap(rect(-60, -420, 120, 400, "#e8323a", 7, 40) + rect(-40, -470, 80, 60, "#2a2a2a", 6, 6) + `<path d="M40 -450 q90 0 100 80" stroke="${OL}" stroke-width="14" fill="none"/>` + TX(0, -220, 30, "#fff", "FOGO")),
  guardanapo: () => wrap(`<path d="M-160 -320 L160 -320 L140 0 L-140 0 Z" ${st("#ffffff", 6)}/><path d="M-120 -260 h240 M-110 -200 h220" stroke="#d8d0c8" stroke-width="6"/>`),
  portaRest: () => wrap(rect(-260, -1000, 520, 1000, "#5a2a1a", 10, 10) + rect(-200, -940, 400, 420, "#ffd86a", 6, 200) + TX(0, -1060, 70, "#ffd400", "RESTAURANTE")),
  // foreground pieces: big and slightly out of focus
  linhas: () => wrap(lines()), estrelas: () => wrap(stars()),
  serragemToc: () => wrap(Array.from({ length: 22 }, (_, i) => `<ellipse cx="${Math.cos(i * 2.4) * (60 + (i * 37) % 200)}" cy="${Math.sin(i * 2.4) * (60 + (i * 53) % 180)}" rx="${7 + (i % 3) * 3}" ry="4" fill="#e8c080" stroke="${OL}" stroke-width="2" transform="rotate(${i * 33})"/>`).join("")),
  tacaFg: () => wrap(BL(`<g transform="scale(2.6)"><path d="M-50 -260 Q-50 -150 0 -140 Q50 -150 50 -260 Z" fill="#e8f4ff" stroke="${OL}" stroke-width="5"/><path d="M-40 -220 Q-35 -160 0 -152 Q35 -160 40 -220 Z" fill="#a8203a"/><path d="M0 -140 V-20 M-50 0 h100" stroke="${OL}" stroke-width="9"/></g>`)),
  velaFg: () => wrap(BL(`<g transform="scale(2.4)">${rect(-18, -140, 36, 140, "#fff4d8", 5, 6)}<path d="M0 -140 q-22 -40 0 -80 q22 40 0 80 Z" fill="#ffb43a"/><circle cx="0" cy="-170" r="80" fill="#ffd86a" opacity="0.35"/></g>`)),
  cardapioFg: () => wrap(BL(`<g transform="scale(2.4)">${rect(-110, -300, 220, 300, "#5a2a1a", 7, 10)}${rect(-90, -280, 180, 260, "#f4e8c8", 4, 6)}</g>`)),
  florFg: () => wrap(BL(`<g transform="scale(2.6)"><path d="M0 0 V-300 M0 -150 L-60 -220" stroke="#2a8a3a" stroke-width="10"/><circle cx="0" cy="-320" r="45" fill="#e83a5a"/><circle cx="-70" cy="-235" r="38" fill="#ff7a9a"/><circle cx="0" cy="-320" r="15" fill="#ffd400"/></g>`)),
  guardanapoFg: () => wrap(BL(`<path d="M-420 -700 L420 -700 L380 0 L-380 0 Z" fill="#ffffff" stroke="#d8d0c8" stroke-width="8"/>`, 5)),
  janelaFg: () => wrap(BL(`<path d="M-700 -1500 H700 V300 H-700 Z M-430 -1150 V-30 H430 V-1150 Z" fill="#5a2a1a" fill-rule="evenodd"/>`, 6)),
  narizFg: (_i: string, _l: number, l: string) => wrap(BL(woodNose(0, 0, Number(l || 600), 70), 6)),
  carroApp: () => wrap(`<g transform="scale(1)">` + `<path d="M-300 -60 L-260 -170 Q-200 -230 -80 -230 L80 -230 Q180 -230 240 -150 L300 -140 Q330 -120 320 -60 Z" ${st("#c9c0b0", 7)}/>` + rect(-60, -290, 120, 60, "#2a2a2a", 5, 10) + TX(0, -248, 36, "#ffd400", "APP") + `<circle cx="-170" cy="-50" r="50" ${st("#2a2a2a")}/><circle cx="190" cy="-50" r="50" ${st("#2a2a2a")}/></g>`),
  bandeja: () => wrap(`<ellipse cx="0" cy="0" rx="110" ry="22" ${st("#c9ced8", 5)}/>` + `<path d="M-50 -10 Q-50 -80 -30 -90 M30 -90 Q50 -80 50 -10" stroke="${OL}" stroke-width="5" fill="#e8f4ff"/>`),
  vasoCaco: () => wrap([[-60, 0, 20], [20, -10, -30], [70, 4, 50]].map(([x, y, r]) => `<path d="M${x} ${y} l40 -10 l-10 30 Z" ${st("#3a8ae8", 4)} transform="rotate(${r} ${x} ${y})"/>`).join("") + pz(10, -6, 0.45)),
  paozin: () => wrap(pz(0, 0, 1.6)),
  cartazM: () => wrap(rect(-200, -300, 400, 300, "#ff5a7a", 7, 12) + TX(0, -190, 40, "#fff", "MORANGO") + TX(0, -140, 40, "#fff", "CRAVEJADO") + TX(0, -60, 64, "#ffd400", "R$ 6,70")),
};
// sets: the fábrica backgrounds shifted so their floor line sits at the engine floor (1600), widened for zoom-outs
const shift = (art: string, dy: number, bg: string) => `<rect x="-900" y="-1200" width="2880" height="3600" fill="${bg}"/><g transform="translate(0 ${dy})">${art}</g>`;
export const sets = {
  oficina: { floor: 1600, build: () => ({ background: "#f0a860", layers: [{ id: "of", z: -4, parallax: 1, art: shift(oficina(), 180, "#f0a860") }] }) },
  oficinaNoite: { floor: 1600, build: () => ({ background: "#5a3a5a", layers: [{ id: "of", z: -4, parallax: 1, art: shift(oficina({ night: true }), 180, "#5a3a5a") }] }) },
  oficinaFria: { floor: 1600, build: () => ({ background: "#6a7a8a", layers: [{ id: "of", z: -4, parallax: 1, art: shift(oficina({ cold: true, cobweb: true }), 180, "#6a7a8a") }] }) },
  prefeituraV: { floor: 1600, build: () => ({ background: "#4ac8ff", layers: [{ id: "pf", z: -4, parallax: 1, art: shift(prefArt({ door: false }), 200, "#4ac8ff") }] }) },
  bar: { floor: 1600, build: () => ({ background: "#8a3a5a", layers: [{ id: "bar", z: -4, parallax: 1, art: shift(barArt(), 300, "#8a3a5a") }] }) },
};
export const grades = {
  quente: { color: "#ffb060", blend: "multiply" },
  frio: { color: "#7a9ac8", blend: "multiply" },
  suave: { color: "#ffd8a0", blend: "multiply" },
  vela: { color: "#ff9a50", blend: "multiply" },
  desastre: { color: "#e0403a", blend: "multiply" },
};
