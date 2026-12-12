/**
 * Cenários e objetos de "O Gato Que Conseguia Voltar o Tempo" (Mundo do Teo, Short vertical 1080×1920).
 * Reaproveita a cozinha, a rua do entardecer e a rua das lojas (com a PADARIA) e acrescenta a sala (fotos e
 * relógio de pêndulo) e a quadrinha da praça. Objetos em coordenadas de cena (camadas `under`/`over`);
 * as camadas de tela (`rebobina`, `flash`, `titulo`) em 1080×1920.
 */
import { type TelSet, INK, W, H, ln, perspectiveFloor, rect, rnd, range, sunsetStreet, thin } from "./sets";
import { TELCAM_LAYER } from "./post";
import { FLOOR } from "./sets_meianoite";

export { FLOOR };
const f = (x: number) => +x.toFixed(1);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
type Light = TelSet["lighting"];
const lighting = (grade: string, gradeOp: number, vig: number, lights: Light["lights"] = [{ id: "key", type: "directional", angle: -30, glow: 0 }]): Light =>
  ({
    lights,
    shading: { light: lights[lights.length - 1].id, color: "#1c2448", opacity: 0.26, rim: "#ffe9c8", rimOpacity: 0.4, offset: 5 },
    grade: { color: grade, opacity: gradeOp },
    vignette: { color: "#05070f", opacity: vig },
  }) as Light;

// ------------------------------------------------------------------------------------------------
// Cenários
// ------------------------------------------------------------------------------------------------

/** A faixa de pedestres na rua do entardecer (onde fica o ônibus). */
export const FAIXA = { x0: 820, x1: 1320, curb: 1610, mae: 1800 };

/** A rua do entardecer, sem o carro parado, com a faixa de pedestres e a marca de câmera. */
export function ruaFaixa(): TelSet {
  const s = sunsetStreet();
  const n = 5, wS = (FAIXA.x1 - FAIXA.x0) / (n * 2 - 1);
  const faixa = range(n).map((i) => {
    const x = FAIXA.x0 + i * 2 * wS;
    return `<path d="M${f(x)} ${FAIXA.curb + 18} H${f(x + wS)} L${f(x + wS * 1.12 + 30)} 2200 H${f(x - 20)} Z" fill="#f6f2e8" opacity="0.92"/>`;
  }).join("");
  const placa = `<g transform="translate(${FAIXA.x0 - 140} ${FLOOR})">${rect(-8, -620, 16, 620, "#7a808c")}<path d="M-70 -620 L0 -700 L70 -620 L0 -540 Z" fill="#2a6ad0" ${ln}/>
    <path d="M-16 -650 l14 -22 l14 22 m-14 -22 v50 m-18 28 l18 -28 l18 28" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
  const layers = s.layers.filter((l) => l.id !== "d_car" && l.id !== "d_fgBush");
  return { ...s, id: "ruaFaixa", layers: [...layers, { id: "faixa", z: -81, art: faixa + placa }, TELCAM_LAYER] as TelSet["layers"] };
}

export const SALA = { relogioX: -620, sofaX: 700, portaX: 1820, fotosY: 640, janelaX: -1050 };

/** A sala da casa do Teo: papel de parede, relógio de pêndulo, sofá, porta. As fotos e o relógio vão em `under`. */
export function sala(noite = false): TelSet {
  const X0 = -1300, X1 = 2400, BASE = 1300;
  const S = SALA;
  const c = noite
    ? { wall: "#2a2a44", strip: "#24243c", rodape: "#3a2c34", sky: "#0a1030", floor: "#3a2c30", floorL: "#2e2228", sofa: "#5a3a5c", sofa2: "#4a2e4c", door: "#3a2a24", tapete: "#4a2a3a" }
    : { wall: "#f2dcc0", strip: "#e8cca8", rodape: "#a8784a", sky: "#aee0f4", floor: "#c89a6a", floorL: "#b4865a", sofa: "#d86a5a", sofa2: "#c25a4c", door: "#9a6a3a", tapete: "#5a8ac8" };
  const wall = `${rect(X0, -600, X1 - X0, BASE + 600, c.wall)}
    ${range(Math.ceil((X1 - X0) / 110)).map((i) => `<path d="M${X0 + i * 110 + 40} -600 V${BASE}" stroke="${c.strip}" stroke-width="22"/>`).join("")}
    ${rect(X0, BASE - 40, X1 - X0, 40, c.rodape, thin)}
    ${rect(S.janelaX - 170, 300, 340, 460, c.sky, ln)}<path d="M${S.janelaX} 300 V760 M${S.janelaX - 170} 530 H${S.janelaX + 170}" stroke="${INK}" stroke-width="7"/>
    ${noite ? `<circle cx="${S.janelaX + 80}" cy="390" r="40" fill="#f4f0d8"/>` : ""}
    <path d="M${S.janelaX - 210} 280 H${S.janelaX + 210} L${S.janelaX + 190} 340 H${S.janelaX - 190} Z" fill="${noite ? "#3a2a4a" : "#6a9a5a"}" ${ln}/>
    ${rect(S.portaX - 200, BASE - 1000 + 240, 400, 760 + 0, noite ? "#24181a" : "#6a4a2a", ln)}${rect(S.portaX - 180, BASE - 740, 360, 740, c.door, ln)}
    ${rect(S.portaX - 140, BASE - 700, 280, 280, noite ? "#2e2220" : "#a8784a", thin)}${rect(S.portaX - 140, BASE - 380, 280, 300, noite ? "#2e2220" : "#a8784a", thin)}
    <circle cx="${S.portaX + 130}" cy="${BASE - 380}" r="20" fill="#c8a040" ${thin}/>`;
  const floor = perspectiveFloor(X0, X1, BASE, 2300, [500, -300], c.floor, c.floorL, 20, 8);
  const tapete = `<ellipse cx="${S.sofaX}" cy="${FLOOR + 70}" rx="620" ry="90" fill="${c.tapete}" ${thin} opacity="0.9"/>`;
  const sofa = `<g transform="translate(${S.sofaX} ${FLOOR - 20})"><ellipse cx="0" cy="28" rx="420" ry="26" fill="#000" opacity="0.16"/>
    ${rect(-380, -330, 760, 190, c.sofa, ln)}${rect(-400, -170, 800, 170, c.sofa2, ln)}${rect(-430, -260, 90, 260, c.sofa, ln)}${rect(340, -260, 90, 260, c.sofa, ln)}
    ${rect(-250, -310, 160, 140, noite ? "#6a5a2a" : "#f2c94c", thin)}</g>`;
  return {
    id: noite ? "salaNoite" : "sala",
    background: c.wall,
    floor: FLOOR,
    bounds: [X0 + 60, -500, X1 - 60, 2250],
    marks: { relogio: S.relogioX, sofa: S.sofaX, porta: S.portaX },
    layers: [
      { id: "wall", z: -100, art: wall },
      { id: "floor", z: -90, art: floor + tapete },
      { id: "sofa", z: -84, art: sofa },
      TELCAM_LAYER,
    ] as TelSet["layers"],
    props: [],
    lighting: noite
      ? lighting("#2a3a8a", 0.3, 0.66, [{ id: "lua", type: "point", x: S.janelaX, y: 500, radius: 900, glow: 0.3, color: "#a8b8ff" }, { id: "key", type: "directional", angle: -30, glow: 0 }])
      : lighting("#ffd8a0", 0.12, 0.34),
  } as TelSet;
}

export const QUADRA = { golX: 1500, bolaX: 900 };

/** A quadrinha de terra da praça, com prédios e árvores atrás. O gol fica em `under` (a rede balança). */
export function quadrinha(): TelSet {
  const X0 = -1300, X1 = 2600, BASE = 1240;
  const sky = `<defs><linearGradient id="gtSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ab4ec"/><stop offset="1" stop-color="#d8f0fa"/></linearGradient></defs>
    ${rect(X0 - 400, -900, X1 - X0 + 800, BASE + 900, "url(#gtSky)")}
    ${range(6).map((i) => `<path d="M${X0 + 200 + i * 650 + rnd(i, 7) * 200} ${-200 + rnd(i, 8) * 400} q 60 -50 140 -10 q 60 -40 120 10 q 60 0 70 30 z" fill="#fff" opacity="0.9"/>`).join("")}
    <circle cx="2000" cy="-200" r="90" fill="#fff6c8"/>`;
  const predios = range(9).map((i) => {
    const x = X0 + i * 440, h = 520 + rnd(i, 3) * 420, cor = ["#e8a87c", "#b8c8e0", "#f2d68a", "#c8a8d8", "#9ad0b8"][i % 5];
    return `${rect(x, BASE - h, 380, h, cor, ln)}${range(Math.floor(h / 140)).map((r) => range(3).map((k) => rect(x + 40 + k * 110, BASE - h + 50 + r * 140, 70, 80, "#e8f4fa", thin)).join("")).join("")}`;
  }).join("");
  const arvores = range(7).map((i) => {
    const x = X0 + 250 + i * 600 + rnd(i, 4) * 100;
    return `${rect(x - 16, BASE - 180, 32, 200, "#8a5a3a", thin)}<circle cx="${x}" cy="${BASE - 260}" r="130" fill="#4a9a5a" ${ln}/><circle cx="${x - 70}" cy="${BASE - 200}" r="90" fill="#58aa68" ${thin}/>`;
  }).join("");
  const alambrado = `${rect(X0, BASE - 260, X1 - X0, 260, "none")}${range(Math.ceil((X1 - X0) / 300)).map((i) => rect(X0 + i * 300, BASE - 280, 14, 300, "#6a707c")).join("")}
    <path d="M${X0} ${BASE - 270} H${X1}" stroke="#6a707c" stroke-width="8"/>
    ${range(Math.ceil((X1 - X0) / 40)).map((i) => `<path d="M${X0 + i * 40} ${BASE - 270} l40 270 M${X0 + i * 40 + 40} ${BASE - 270} l-40 270" stroke="#8a909c" stroke-width="2" opacity="0.6"/>`).join("")}`;
  const chao = perspectiveFloor(X0, X1, BASE, 2300, [600, -300], "#d8a868", "#c89858", 18, 7) +
    `<path d="M${X0} ${FLOOR + 140} H${X1}" stroke="#fff" stroke-width="10" opacity="0.8"/><ellipse cx="400" cy="${FLOOR + 200}" rx="380" ry="70" fill="none" stroke="#fff" stroke-width="10" opacity="0.7"/>`;
  return {
    id: "quadrinha",
    background: "#d8f0fa",
    floor: FLOOR,
    bounds: [X0 + 60, -500, X1 - 60, 2250],
    marks: { gol: QUADRA.golX },
    layers: [
      { id: "sky", z: -100, parallax: 0.1, art: sky },
      { id: "predios", z: -96, parallax: 0.5, art: predios },
      { id: "arvores", z: -92, parallax: 0.8, art: arvores },
      { id: "alambrado", z: -90, art: alambrado },
      { id: "chao", z: -88, art: chao },
      TELCAM_LAYER,
    ] as TelSet["layers"],
    props: [],
    lighting: lighting("#fff0c8", 0.08, 0.3),
  } as TelSet;
}

// ------------------------------------------------------------------------------------------------
// Objetos (coordenadas de cena)
// ------------------------------------------------------------------------------------------------

/** Ônibus visto de lado, andando para a esquerda (a frente fica à esquerda). `roda` = giro das rodas (graus).
 * `farol` 0..1; `faisca` 0..1: o freio falhando (faíscas e fumaça nas rodas). Motorista na janela da frente. */
export function onibus(x: number, base: number, roda: number, farol = 1, faisca = 0, t = 0, s = 1): string {
  const L = 1500, Hh = 640;
  const wheel = (wx: number) => `<g transform="translate(${wx} -40) rotate(${f(roda)})"><circle r="86" fill="#2b2330"/><circle r="42" fill="#b8bcc4" ${thin}/>${range(5).map((k) => `<path d="M0 0 L${f(40 * Math.cos((k * 2 * Math.PI) / 5))} ${f(40 * Math.sin((k * 2 * Math.PI) / 5))}" stroke="#6a6e78" stroke-width="7"/>`).join("")}</g>`;
  const sparks = faisca > 0 ? [180, L - 330].map((wx) => range(7).map((k) => {
    const a = Math.PI * (0.05 + 0.35 * rnd(k + Math.floor(t * 20), 3)), r = 60 + 120 * rnd(k, Math.floor(t * 24));
    return `<path d="M${wx + 60} 30 l${f(r * Math.cos(a))} ${f(-r * Math.sin(a) * 0.6)}" stroke="${k % 2 ? "#ffd040" : "#ff8a20"}" stroke-width="7" stroke-linecap="round" opacity="${f(faisca)}"/>`;
  }).join("") + `<ellipse cx="${wx + 120}" cy="-10" rx="${f(90 + 40 * Math.sin(t * 9))}" ry="50" fill="#d8d4d0" opacity="${f(0.55 * faisca)}"/>`).join("") : "";
  const motorista = `<g transform="translate(150 -470)"><circle r="56" fill="#e3ad85" ${thin}/><path d="M-60 -16 Q-58 -76 0 -76 Q58 -76 62 -16 L80 -16 L80 -2 L-60 -2 Z" fill="#2f5aa8" ${thin}/>
    <circle cx="-22" cy="6" r="7" fill="${INK}"/><circle cx="10" cy="6" r="7" fill="${INK}"/><ellipse cx="-6" cy="34" rx="${faisca > 0 ? 16 : 10}" ry="${faisca > 0 ? 14 : 4}" fill="${INK}"/>${rect(-70, 56, 150, 90, "#4f86d0", thin)}</g>`;
  const farolArt = farol > 0 ? `<path d="M0 -150 L-${f(700 * farol)} -260 L-${f(700 * farol)} 40 Z" fill="#fff4b0" opacity="${f(0.28 * farol)}"/><circle cx="14" cy="-150" r="26" fill="#fff8d0"/>` : `<circle cx="14" cy="-150" r="26" fill="#c8c0a0"/>`;
  return `<g transform="translate(${f(x)} ${f(base)}) scale(${s})"><ellipse cx="${L / 2}" cy="8" rx="${L / 2 + 40}" ry="30" fill="#000" opacity="0.22"/>
    <path d="M30 -40 V-${Hh - 40} Q30 -${Hh} 90 -${Hh} H${L - 40} Q${L} -${Hh} ${L} -${Hh - 40} V-40 Z" fill="#f2a33a" ${ln}/>
    ${rect(30, -230, L - 30, 60, "#d8452f")}${rect(30, -110, L - 30, 70, "#e8e2d4", thin)}
    ${rect(60, -560, 220, 250, "#bfe2f2", thin)}${motorista}${rect(60, -560, 220, 250, "#ffffff", `opacity="0.18"`)}
    ${range(5).map((k) => rect(330 + k * 225, -560, 200, 220, "#bfe2f2", thin)).join("")}
    ${rect(60, -(Hh - 40), 300, 70, "#2b2330")}<text x="210" y="-${Hh - 90}" font-family="Arial Black,Arial" font-weight="900" font-size="44" fill="#ffb020" text-anchor="middle">07 CENTRO</text>
    ${rect(300, -300, 150, 250, "#bfe2f2", thin)}<path d="M375 -300 V-50" stroke="${INK}" stroke-width="5"/>
    ${farolArt}${wheel(240)}${wheel(L - 270)}${sparks}</g>`;
}

/** Copo na mesa. `u`: 0 = inteiro em pé na mesa; 0..0,45 caindo e girando; 0,45 quebra; 1 = cacos espalhados no chão.
 * (Para voltar o tempo, basta andar com `u` para trás.) `mesaY` = tampo, `chaoY` = chão. */
export function copo(x: number, mesaY: number, chaoY: number, u: number): string {
  const vidro = (cx: number, cy: number, rot: number) => `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)})"><path d="M-34 -110 L-26 0 H26 L34 -110 Z" fill="#d8f0fa" fill-opacity="0.75" ${thin}/>
    <path d="M-30 -60 L-24 0 H24 L30 -60 Z" fill="#ffb040" opacity="0.8"/><path d="M-20 -96 L-16 -20" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/></g>`;
  if (u <= 0.45) {
    const k = clamp(u / 0.45);
    const cx = x + 120 * k, cy = mesaY + (chaoY - mesaY) * k * k, rot = 200 * k;
    return vidro(cx, cy, rot);
  }
  const k = clamp((u - 0.45) / 0.25);
  const sx = x + 120;
  const cacos = range(9).map((i) => {
    const ang = Math.PI * (0.1 + 0.8 * rnd(i, 11)), dist = (60 + 160 * rnd(i, 12)) * k;
    const px = sx + Math.cos(ang) * dist * (i % 2 ? 1 : -1), py = chaoY - 10 - Math.sin(ang) * 80 * Math.sin(Math.PI * k) * (1 - k);
    const sz = 14 + 16 * rnd(i, 13);
    return `<path d="M${f(px)} ${f(py - sz)} l${f(sz * 0.8)} ${f(sz)} l${f(-sz * 1.3)} ${f(sz * 0.4)} Z" fill="#d8f0fa" fill-opacity="0.85" ${thin} transform="rotate(${f(360 * rnd(i, 14) * k)} ${f(px)} ${f(py)})"/>`;
  }).join("");
  const poca = `<ellipse cx="${f(sx)}" cy="${chaoY}" rx="${f(150 * k)}" ry="${f(22 * k)}" fill="#ffb040" opacity="0.55"/>`;
  return poca + cacos;
}

/** Pão francês (para o pão que cai e volta). */
export function pao(x: number, y: number, rot = 0, s = 1): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s})"><ellipse rx="70" ry="34" fill="#e0a050" ${ln}/><path d="M-36 -14 q12 -14 22 0 M-6 -18 q12 -14 22 0 M24 -14 q12 -14 22 0" stroke="#f4d8a0" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
}

/** Bola de futebol. */
export function bola(x: number, y: number, rot = 0, r = 42): string {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><circle r="${r}" fill="#fff" ${ln}/><path d="M0 -14 l13 9 l-5 15 h-16 l-5 -15 Z" fill="${INK}" transform="scale(${r / 42})"/>
    ${range(5).map((k) => `<path d="M${f(r * 0.62 * Math.cos(k * 1.2566 - 1.57))} ${f(r * 0.62 * Math.sin(k * 1.2566 - 1.57))} l${f(r * 0.3 * Math.cos(k * 1.2566 - 1.57))} ${f(r * 0.3 * Math.sin(k * 1.2566 - 1.57))}" stroke="${INK}" stroke-width="5"/>`).join("")}</g>`;
}

/** Golzinho de praça visto de lado-frente. `rede` 0..1 = a rede estufando (gol!). */
export function gol(x: number, base: number, rede = 0): string {
  const w = 620, h = 420, b = f(40 + 60 * rede);
  return `<g transform="translate(${f(x)} ${f(base)})">
    <path d="M${-w / 2} 0 L${-w / 2 + 60} -${h - 40} H${w / 2 - 60} L${w / 2} 0" fill="none" stroke="#c8ccd4" stroke-width="4"/>
    ${range(9).map((i) => `<path d="M${-w / 2 + i * (w / 8)} 0 Q${-w / 2 + i * (w / 8)} -${h / 2} ${-w / 2 + 60 + i * ((w - 120) / 8)} -${h - 40}" stroke="#e8ecf0" stroke-width="3" fill="none" transform="translate(0 ${b})" opacity="0.8"/>`).join("")}
    ${range(6).map((i) => `<path d="M${-w / 2} -${i * 70} Q0 ${-i * 70 + Number(b)} ${w / 2} -${i * 70}" stroke="#e8ecf0" stroke-width="3" fill="none" opacity="0.7"/>`).join("")}
    ${rect(-w / 2 - 14, -h, 28, h, "#f6f6f2", ln)}${rect(w / 2 - 14, -h, 28, h, "#f6f6f2", ln)}${rect(-w / 2 - 14, -h - 14, w + 28, 28, "#f6f6f2", ln)}</g>`;
}

/** Coxinha (com brilho de "a última"). */
export function coxinha(x: number, y: number, s = 1, brilho = 0): string {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${brilho > 0 ? `<circle cy="-40" r="${f(90 + 10 * brilho)}" fill="#fff6c0" opacity="${f(0.45 * brilho)}"/>` : ""}
    <path d="M0 -110 Q-24 -80 -56 -30 Q-70 0 -40 10 H40 Q70 0 56 -30 Q24 -80 0 -110 Z" fill="#d8823a" ${ln}/>${range(10).map((k) => `<circle cx="${f(-36 + rnd(k, 21) * 72)}" cy="${f(-70 + rnd(k, 22) * 70)}" r="3" fill="#a85a20"/>`).join("")}</g>`;
}

/** Bandeja de salgados na porta da padaria, com a placa da última coxinha. `tem` = a coxinha ainda está lá. */
export function bandeja(x: number, base: number, tem: boolean, t = 0): string {
  return `<g transform="translate(${f(x)} ${f(base)})">${rect(-200, -380, 400, 380, "#a8784a", ln)}${rect(-230, -400, 460, 30, "#e8d8b8", ln)}
    ${rect(-190, -440, 380, 40, "#cfe8f6", thin)}${tem ? coxinha(0, -440, 0.8, 0.6 + 0.4 * Math.sin(t * 5)) : ""}
    <g transform="translate(150 -560) rotate(6)">${rect(-120, -50, 240, 90, "#fffaf0", ln)}<text x="0" y="8" font-family="Comic Sans MS,Arial" font-weight="700" font-size="30" fill="#d8452f" text-anchor="middle">ÚLTIMA!</text></g></g>`;
}

/** Porta-retrato na parede: o Teo, a mãe e (se `gato` > 0) o Bolinho no colo. `gato` 0..1 = some aos poucos. */
export function retrato(x: number, y: number, gato: number, w = 260, h = 200, cor = "#a8784a"): string {
  const cab = (cx: number, cy: number, r: number, pele: string, cabelo: string) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${pele}" ${thin}/><path d="M${cx - r} ${cy - 4} Q${cx} ${cy - r * 1.7} ${cx + r} ${cy - 4}" fill="${cabelo}"/><circle cx="${cx - r * 0.35}" cy="${cy}" r="3" fill="${INK}"/><circle cx="${cx + r * 0.35}" cy="${cy}" r="3" fill="${INK}"/>`;
  const gatoArt = gato > 0.01 ? `<g opacity="${f(gato)}"><ellipse cx="${w * 0.36}" cy="${h * 0.34}" rx="42" ry="30" fill="#e8954a" ${thin}/><circle cx="${w * 0.36 + 30}" cy="${h * 0.18}" r="24" fill="#e8954a" ${thin}/>
    <path d="M${w * 0.36 + 12} ${h * 0.1} l6 -20 l10 16 M${w * 0.36 + 34} ${h * 0.08} l10 -18 l6 20" fill="#e8954a" ${thin}/><circle cx="${w * 0.36 + 24}" cy="${h * 0.18}" r="3" fill="${INK}"/><circle cx="${w * 0.36 + 38}" cy="${h * 0.18}" r="3" fill="${INK}"/></g>` : "";
  return `<g transform="translate(${f(x - w / 2)} ${f(y - h / 2)})">${rect(-16, -16, w + 32, h + 32, cor, ln)}${rect(0, 0, w, h, "#bfe2f2")}${rect(0, h * 0.62, w, h * 0.38, "#8ac07a")}
    ${rect(w * 0.12, h * 0.5, 70, h * 0.5, "#e8453c")}${cab(w * 0.24, h * 0.36, 30, "#eab98f", "#17141c")}
    ${rect(w * 0.6, h * 0.46, 76, h * 0.54, "#5a8ac8")}${cab(w * 0.75, h * 0.3, 32, "#e3ad85", "#6a3f26")}${gatoArt}</g>`;
}

/** Relógio de pêndulo da sala (em pé no chão). Ponteiros em h:m, `pend` = ângulo do pêndulo, `brilho` 0..1 (o miado lá dentro). */
export function relogioSala(x: number, base: number, h: number, m: number, pend: number, brilho = 0): string {
  const top = base - 1160, cy = top + 200;
  const ang = (deg: number, len: number, w: number, cor = INK) => `<path d="M${x} ${cy} L${f(x + len * Math.sin((deg * Math.PI) / 180))} ${f(cy - len * Math.cos((deg * Math.PI) / 180))}" stroke="${cor}" stroke-width="${w}" stroke-linecap="round"/>`;
  return `<g>${rect(x - 170, top, 340, 1160, "#7a4a2a", ln)}<path d="M${x - 190} ${top} Q${x} ${top - 140} ${x + 190} ${top} Z" fill="#6a3a1a" ${ln}/>
    <circle cx="${x}" cy="${cy}" r="135" fill="#fffaf0" ${ln}/>${range(12).map((i) => `<text x="${f(x + 105 * Math.sin((i * Math.PI) / 6))}" y="${f(cy - 105 * Math.cos((i * Math.PI) / 6) + 10)}" font-family="Georgia,serif" font-size="28" fill="${INK}" text-anchor="middle">${i === 0 ? 12 : i}</text>`).join("")}
    ${ang((h % 12) * 30 + m * 0.5, 66, 11)}${ang(m * 6, 104, 7)}<circle cx="${x}" cy="${cy}" r="10" fill="#d84a3a"/>
    ${rect(x - 110, top + 380, 220, 640, "#3a2414", ln)}${brilho > 0 ? `<rect x="${x - 110}" y="${top + 380}" width="220" height="640" fill="#ffd860" opacity="${f(0.5 * brilho)}"/>` : ""}
    <g transform="rotate(${f(pend)} ${x} ${top + 400})"><path d="M${x} ${top + 400} V${top + 880}" stroke="#c8a040" stroke-width="8"/><circle cx="${x}" cy="${top + 900}" r="56" fill="#e8c050" ${ln}/></g>
    ${rect(x - 200, base - 60, 400, 60, "#5a3418", ln)}</g>`;
}

/** A coleira azul caída no asfalto: estrelinhas todas apagadas. */
export function coleiraVazia(x: number, base: number, t: number, s = 1): string {
  const a = 12 * Math.sin(t * 7) * Math.exp(-t * 0.9);
  const star = (cx: number, cy: number, r: number) => `<path d="${range(10).map((i) => { const an = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; return `${i ? "L" : "M"}${f(cx + rr * Math.cos(an))} ${f(cy + rr * Math.sin(an))}`; }).join(" ")} Z" fill="#5a5444" stroke="#2a2418" stroke-width="2"/>`;
  return `<g transform="translate(${f(x)} ${f(base)}) rotate(${f(a)}) scale(${s})"><ellipse cx="0" cy="-14" rx="76" ry="26" fill="none" stroke="#2f56c8" stroke-width="18"/>
    ${range(7).map((i) => { const an = Math.PI * (0.1 + (0.8 * i) / 6); return star(f(-76 * Math.cos(an)), f(-14 + 26 * Math.sin(an)), 9); }).join("")}<circle cx="0" cy="16" r="15" fill="#f2c94c" ${thin}/></g>`;
}

/** Mochila aberta no chão (de onde o Bolinho pula). */
export function mochilaAberta(x: number, base: number, s = 1): string {
  return `<g transform="translate(${f(x)} ${f(base)}) scale(${s})"><path d="M-90 0 V-150 Q-90 -200 0 -200 Q90 -200 90 -150 V0 Z" fill="#e8453c" ${ln}/>
    <path d="M-80 -190 Q0 -150 80 -190 Q60 -240 0 -240 Q-60 -240 -80 -190 Z" fill="#2b2330"/>${rect(-60, -100, 120, 80, "#c83a32", thin)}</g>`;
}

/** Ondas do miado mágico, saindo de (x, y). `t` = tempo desde o miado (0..1,2). */
export function ondaMiado(x: number, y: number, t: number, cor = "#7ad8ff"): string {
  if (t < 0 || t > 1.3) return "";
  return range(3).map((k) => {
    const u = t - k * 0.18;
    if (u < 0 || u > 0.9) return "";
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(40 + 420 * u)}" fill="none" stroke="${cor}" stroke-width="${f(16 * (1 - u))}" opacity="${f(0.9 * (1 - u / 0.9))}"/>`;
  }).join("");
}

/** Brilhinhos (o gato sumindo, a estrelinha apagando). */
export function brilhos(x: number, y: number, t: number, n = 10, r = 160, cor = "#ffe27a"): string {
  if (t < 0 || t > 1.6) return "";
  return range(n).map((i) => {
    const a = rnd(i, 31) * Math.PI * 2, d = r * (0.3 + rnd(i, 32)) * Math.min(1, t * 1.4), sz = 10 + 12 * rnd(i, 33);
    const op = Math.max(0, 1 - t / 1.6);
    const px = x + d * Math.cos(a), py = y + d * Math.sin(a) - 60 * t;
    return `<path d="M${f(px)} ${f(py - sz)} L${f(px + sz * 0.3)} ${f(py - sz * 0.3)} L${f(px + sz)} ${f(py)} L${f(px + sz * 0.3)} ${f(py + sz * 0.3)} L${f(px)} ${f(py + sz)} L${f(px - sz * 0.3)} ${f(py + sz * 0.3)} L${f(px - sz)} ${f(py)} L${f(px - sz * 0.3)} ${f(py - sz * 0.3)} Z" fill="${cor}" opacity="${f(op)}"/>`;
  }).join("");
}

// ------------------------------------------------------------------------------------------------
// Camadas de tela (1080×1920)
// ------------------------------------------------------------------------------------------------

/** O tempo voltando: tela azulada, faixas de fita VHS, "◀◀ 10s" e um relógio girando para trás. `k` 0..1 (força). */
export function rebobina(t: number, k: number): string {
  if (k <= 0.001) return "";
  const faixas = range(6).map((i) => {
    const y = ((rnd(i, 41) * H + t * 900 * (1 + i * 0.2)) % (H + 80)) - 40;
    return `<rect x="0" y="${f(y)}" width="${W}" height="${f(6 + 18 * rnd(i, 42))}" fill="#e8f6ff" opacity="${f(0.22 * k)}"/>`;
  }).join("");
  const ang = -t * 720;
  const cx = W / 2, cy = 330;
  return `<rect x="0" y="0" width="${W}" height="${H}" fill="#2a6ad0" opacity="${f(0.28 * k)}" style="mix-blend-mode:screen"/>${faixas}
    <g opacity="${f(k)}"><circle cx="${cx}" cy="${cy}" r="120" fill="#0a1a3a" fill-opacity="0.55" stroke="#9ae0ff" stroke-width="10"/>
    <path d="M${cx} ${cy} L${f(cx + 80 * Math.sin((ang * Math.PI) / 180))} ${f(cy - 80 * Math.cos((ang * Math.PI) / 180))}" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
    <path d="M${cx} ${cy} L${f(cx + 55 * Math.sin((ang * Math.PI) / 2160))} ${f(cy - 55 * Math.cos((ang * Math.PI) / 2160))}" stroke="#fff" stroke-width="14" stroke-linecap="round"/>
    <text x="${cx}" y="${cy + 210}" font-family="Arial Black,Arial" font-weight="900" font-size="88" fill="#fff" text-anchor="middle" stroke="#0a1a3a" stroke-width="10" paint-order="stroke">◀◀ 10s</text></g>`;
}
/** Clarão branco. */
export function flash(op: number): string {
  return op > 0.001 ? `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" opacity="${f(Math.min(1, op))}"/>` : "";
}
/** Preto (corte/fade). */
export function preto(op: number): string {
  return op > 0.001 ? `<rect x="0" y="0" width="${W}" height="${H}" fill="#000" opacity="${f(Math.min(1, op))}"/>` : "";
}
/** Texto grande centralizado (cartela). */
export function titulo(txt: string, op: number, y = 960, size = 110, cor = "#fff"): string {
  return op > 0.001 ? `<text x="${W / 2}" y="${y}" font-family="Arial Black,Arial" font-weight="900" font-size="${size}" fill="${cor}" text-anchor="middle" dominant-baseline="middle" opacity="${f(Math.min(1, op))}" stroke="#000" stroke-width="10" paint-order="stroke">${txt}</text>` : "";
}
