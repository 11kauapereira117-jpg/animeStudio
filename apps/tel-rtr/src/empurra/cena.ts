/** Cena do empurrão (cópia da prova_empurra.ts, sem node:fs) para o Remotion. O motor original fica intocado. */
/**
 * Prévia do padrão "2D híbrido" (7 s): rua real (HDRI) + carro HD em camadas + boneco adulto do kit.
 *   npx tsx engine/prova_empurra.ts [--at 1,3.5,6]   → out/prova_empurra/ (quadros) e prova_empurra.mp4 (540x960)
 * Regras do padrão: olhos de quem está em pé na linha do horizonte da foto (escala certa), pés parados (IK),
 * mãos presas no carro por "reach", sombra de contato, cortes geral → close → reação.
 */
import type { ActionDef } from "@anime-studio/core";
import { atorKit, personagemPadrao } from "../../engine/ator_kit";
import { DEFS_CARRO_HD, carroHD, pontosCarro } from "../../engine/carro_hd";

const W = 1080, H = 1920, FPS = 30, DUR = 5;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// ---- mundo (px): chão em Y0, 300 px por metro
const M = 300, Y0 = 1500, X0 = 560; // para-choque traseiro
const HORIZ = 848; // linha do horizonte na foto (câmera 6° para baixo, 84° de campo vertical)
const OLHO = Y0 - 1.6 * M; // altura dos olhos de quem está em pé

const LOOK = {
  name: "Marcos", build: "man", tall: 1.08, skin: "#d7a27c", hair: "slick", hairColor: "#2a2024", stubble: true,
  top: "shirt", topColor: "#6f8aa6", bottom: "pants", bottomColor: "#2e3240", shoes: "dress", shoeColor: "#2a2020",
} as never;
const PE_X = X0 - 0.5 * M, ESC = (1.75 * M) / 600; // perto do carro: cotovelos dobrados
const pc = pontosCarro({ x0: X0, y0: Y0, M });
const maoF: [number, number] = [pc.mala[0] + 6, pc.mala[1] + 14], maoB: [number, number] = [pc.parachoque[0] + 4, pc.parachoque[1] - 24];

// ---- empurrão em 3 trancos: corpo e carro andam juntos (mãos presas); pés dão passos de esforço e ficam colados no chão
const T_SOLTA = 3.0, PASSO = 0.2 * M;
const tranco = (t: number) => [0.7, 1.45, 2.2].reduce((a, t0) => a + ease(clamp((t - t0) / 0.5)), 0); // 0..3
const corpoX = (t: number) => PASSO * tranco(Math.min(t, T_SOLTA)); // deslocamento do corpo (px do mundo)
// cada pé: passos [início] → anda PASSO em 0,28 s; fora disso fica parado no mundo
const passos = { F: [0.62, 1.37, 2.12], B: [0.95, 1.7, 2.45] };
const peMundo = (t: number, l: "F" | "B") => passos[l].reduce((a, t0) => a + PASSO * ease(clamp((t - t0) / 0.28)), 0);
const ergue = (t: number, l: "F" | "B") => passos[l].reduce((a, t0) => a + Math.sin(Math.PI * clamp((t - t0) / 0.28)), 0);
const BASE = { F: -18, B: 95 }; // pose de empurrar (local: + = para trás)
function clipEmpurra() {
  const tr: Record<string, [number, number, string?][]> = { "ik.footF.x": [], "ik.footB.x": [], "ik.footF.y": [], "ik.footB.y": [], "bones.body.rotation": [], "bones.hips.y": [], "bones.head.rotation": [] };
  for (let k = 0; k <= T_SOLTA * 30; k++) {
    const t = k / 30, rampa = ease(clamp(t / 0.45));
    for (const l of ["F", "B"] as const) {
      const local = BASE[l] * rampa + (corpoX(t) - peMundo(t, l)) / ESC; // pé parado no mundo enquanto o corpo avança
      tr[`ik.foot${l}.x`].push([+t.toFixed(3), +local.toFixed(2)]);
      tr[`ik.foot${l}.y`].push([+t.toFixed(3), +(-16 * ergue(t, l)).toFixed(2)]);
    }
    const forca = [0.7, 1.45, 2.2].reduce((a, t0) => a + Math.sin(Math.PI * clamp((t - t0) / 0.5)), 0); // pico de cada tranco
    tr["bones.body.rotation"].push([+t.toFixed(3), +(rampa * (28 + 6 * forca) + 0.8 * Math.sin(t * 40)).toFixed(2)]);
    tr["bones.hips.y"].push([+t.toFixed(3), +(rampa * (40 + 14 * forca + 6 * (ergue(t, "F") + ergue(t, "B")))).toFixed(2)]);
    tr["bones.head.rotation"].push([+t.toFixed(3), +(-rampa * (10 + 5 * forca)).toFixed(2)]);
  }
  return { duration: T_SOLTA, loop: false, clear: false, tracks: tr };
}
// reação: mãos na cintura, corpo para trás, balança a cabeça ("não acredito")
function clipReacao() {
  const tr: Record<string, [number, number, string?][]> = { "ik.footF.x": [], "ik.footB.x": [], "bones.body.rotation": [], "bones.hips.y": [], "bones.head.rotation": [] };
  const pf = (corpoX(T_SOLTA) - peMundo(9, "F")) / ESC, pb = (corpoX(T_SOLTA) - peMundo(9, "B")) / ESC;
  for (let k = 0; k <= 60; k++) {
    const t = k / 30, u = ease(clamp(t / 0.35));
    tr["ik.footF.x"].push([+t.toFixed(3), +(BASE.F + pf).toFixed(2)]);
    tr["ik.footB.x"].push([+t.toFixed(3), +(BASE.B + pb).toFixed(2)]);
    tr["bones.body.rotation"].push([+t.toFixed(3), +(lerp(30, -7, u)).toFixed(2)]);
    tr["bones.hips.y"].push([+t.toFixed(3), +(lerp(40, 6, u)).toFixed(2)]);
    tr["bones.head.rotation"].push([+t.toFixed(3), +(t > 0.6 ? 9 * Math.sin((t - 0.6) * 2 * Math.PI * 2.2) : lerp(-10, 4, u)).toFixed(2)]);
  }
  return { duration: 2, loop: false, clear: false, tracks: tr };
}
const DOC = personagemPadrao(LOOK);
(DOC as unknown as { clips: Record<string, unknown> }).clips.provaEmpurra = clipEmpurra();
(DOC as unknown as { clips: Record<string, unknown> }).clips.provaReacao = clipReacao();
const cabeca = (dx: number, dy: number): [number, number] => [PE_X + corpoX(T_SOLTA) * 0 + dx, Y0 - dy * M];
const script = [
  { at: 0, actor: "marcos", action: "face", direction: "right" },
  { at: 0, actor: "marcos", action: "play", clip: "provaEmpurra", duration: 30, layer: 1, fadeIn: 0 },
  { at: 0, actor: "marcos", action: "pose", control: "emotion", value: "determined", duration: 0 },
  { at: 0, actor: "marcos", action: "reach", chain: "handF", target: maoF, duration: 0 },
  { at: 0, actor: "marcos", action: "reach", chain: "handB", target: maoB, duration: 0 },
  { at: T_SOLTA, actor: "marcos", action: "play", clip: "provaReacao", duration: 30, layer: 1, fadeIn: 0.2 },
  { at: T_SOLTA + 0.05, actor: "marcos", action: "reach", chain: "handF", target: cabeca(0.2 * M, 1.42), duration: 0.25 },
  { at: T_SOLTA + 0.05, actor: "marcos", action: "reach", chain: "handB", target: cabeca(-0.2 * M, 1.45), duration: 0.25 },
  { at: T_SOLTA + 0.1, actor: "marcos", action: "pose", control: "emotion", value: "scared", duration: 0.15 },
] as unknown as ActionDef[];
const ator = atorKit("marcos", DOC, script, { x: PE_X, y: Y0, scale: ESC, dur: DUR + 1 });

// ---- carro: anda junto nos trancos; quando ele solta, continua rolando sozinho (a graça). Rodas giram pela distância.
function carro(t: number) {
  const sozinho = 1.1 * M * ease(clamp((t - T_SOLTA - 0.15) / 1.7));
  const anda = corpoX(t) + sozinho;
  const forca = t < T_SOLTA ? [0.7, 1.45, 2.2].reduce((a, t0) => a + Math.sin(Math.PI * clamp((t - t0) / 0.5)), 0) : 0;
  return { x0: X0 + anda, giro: (anda / pc.r) * (180 / Math.PI), balanco: 0.35 * forca, agacha: 0.01 * forca };
}

// ---- câmera: um plano médio que acompanha a ação (sem close desnecessário)
type Cam = { a: number; b: number; x: [number, number]; z: [number, number]; y?: [number, number] };
const PLANOS: Cam[] = [{ a: 0, b: DUR, x: [430, 430], z: [1.38, 1.38] }];
function camera(t: number) {
  const p = PLANOS.find((q) => t >= q.a && t < q.b) ?? PLANOS[PLANOS.length - 1];
  const u = ease(clamp((t - p.a) / (p.b - p.a)));
  const soco = 0.05 * (1 - ease(clamp((t - p.a) / 0.25))); // soco no corte
  const z = lerp(p.z[0], p.z[1], u) * (1 + (t > 0.2 ? 0 : soco)) * (1 - 0.06 * ease(clamp((t - T_SOLTA) / 1.2)));
  const cx = lerp(p.x[0], p.x[1], u) + corpoX(t) + 0.25 * M * ease(clamp((t - T_SOLTA) / 1.5)) + 3 * Math.sin(t * 1.7);
  // olhos de quem está em pé na linha do horizonte (escala casa com a foto); close usa y próprio
  const hz = 960 + (HORIZ - 960) * 1.2;
  const cy = p.y ? lerp(p.y[0], p.y[1], u) : OLHO + (960 - hz) / z;
  return { z, cx, cy: cy + 3 * Math.cos(t * 1.3), fechado: !!p.y };
}

function sombraPes(t: number) {
  return `<ellipse cx="${PE_X - 0.12 * M + corpoX(t)}" cy="${Y0 + 3}" rx="${0.55 * M}" ry="${0.07 * M}" fill="url(#hdSombra)"/>`;
}

function esforco(t: number) {
  if (t >= T_SOLTA) return "";
  const a = (t * 7) % 1, dx = corpoX(t);
  return [0, 1, 2].map((i) => {
    const [x, y] = [maoF[0] - 30 + i * 4 + dx, maoF[1] - 40 - i * 34];
    return `<path d="M${x - 30} ${y} q-18 ${-14 + i * 6} -40 ${-6}" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity="${(0.85 * (1 - a)).toFixed(2)}"/>`;
  }).join("");
}

function poeira(t: number) {
  if (t < 5.1) return "";
  const u = clamp((t - 5.1) / 1.2), [rx, ry] = [carro(t).x0 + 0.95 * M - 0.3 * M, Y0 - 10];
  return [0, 1, 2, 3].map((i) => `<circle cx="${rx - i * 26 - u * 60}" cy="${ry - u * (20 + i * 9)}" r="${14 + u * 30 + i * 4}" fill="#c9b9a0" opacity="${(0.45 * (1 - u)).toFixed(2)}"/>`).join("");
}

/** Só o mundo desenhado (carro + personagem + esforço), em coordenadas do mundo. Câmera/fundo ficam no Remotion. */
export function mundo(t: number): string {
  const k = carro(t);
  return `${DEFS_CARRO_HD}${sombraPes(t)}${carroHD({ x0: k.x0, y0: Y0, M, giro: k.giro, balanco: k.balanco, agacha: k.agacha })}<g transform="translate(${corpoX(t).toFixed(1)} 0)">${ator.svg(t)}</g>${esforco(t)}${poeira(t)}`;
}
export { camera, corpoX, T_SOLTA, HORIZ, W, H, DUR, M, Y0, X0 };
