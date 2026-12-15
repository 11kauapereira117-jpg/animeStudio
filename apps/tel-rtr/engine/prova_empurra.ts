/**
 * Prévia do padrão "2D híbrido" (7 s): rua real (HDRI) + carro HD em camadas + boneco adulto do kit.
 *   npx tsx engine/prova_empurra.ts [--at 1,3.5,6]   → out/prova_empurra/ (quadros) e prova_empurra.mp4 (540x960)
 * Regras do padrão: olhos de quem está em pé na linha do horizonte da foto (escala certa), pés parados (IK),
 * mãos presas no carro por "reach", sombra de contato, cortes geral → close → reação.
 */
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import type { ActionDef } from "@anime-studio/core";
import { atorKit, personagemPadrao } from "./ator_kit";
import { DEFS_CARRO_HD, carroHD, pontosCarro } from "./carro_hd";

const W = 1080, H = 1920, FPS = 30, DUR = 7;
const OUT = "out/prova_empurra";
const args = process.argv.slice(2), arg = (k: string) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// ---- mundo (px): chão em Y0, 300 px por metro
const M = 300, Y0 = 1500, X0 = 560; // para-choque traseiro
const FOTO = "data:image/jpeg;base64," + readFileSync("out/macaco/fundos/v1.jpg").toString("base64");
const HORIZ = 848; // linha do horizonte na foto (câmera 6° para baixo, 84° de campo vertical)
const OLHO = Y0 - 1.6 * M; // altura dos olhos de quem está em pé

const LOOK = {
  name: "Marcos", build: "man", tall: 1.08, skin: "#d7a27c", hair: "slick", hairColor: "#2a2024", stubble: true,
  top: "shirt", topColor: "#6f8aa6", bottom: "pants", bottomColor: "#2e3240", shoes: "dress", shoeColor: "#2a2020",
} as never;
const PE_X = X0 - 0.6 * M, ESC = (1.75 * M) / 600;
const pc = pontosCarro({ x0: X0, y0: Y0, M });
const maoF: [number, number] = [pc.mala[0] + 4, pc.mala[1] + 10], maoB: [number, number] = [pc.parachoque[0] + 2, pc.parachoque[1] - 30];
const script = [
  { at: 0, actor: "marcos", action: "face", direction: "right" },
  { at: 0, actor: "marcos", action: "play", clip: "telPush", duration: 30, layer: 1, fadeIn: 0 },
  { at: 0, actor: "marcos", action: "pose", control: "emotion", value: "determined", duration: 0 },
  { at: 0, actor: "marcos", action: "reach", chain: "handF", target: maoF, duration: 0 },
  { at: 0, actor: "marcos", action: "reach", chain: "handB", target: maoB, duration: 0 },
  { at: 4.3, actor: "marcos", action: "reach", chain: "handF", target: null, duration: 0.35 },
  { at: 4.3, actor: "marcos", action: "reach", chain: "handB", target: null, duration: 0.35 },
  { at: 4.3, actor: "marcos", action: "play", clip: "telTired", duration: 30, layer: 1, fadeIn: 0.3 },
  { at: 4.3, actor: "marcos", action: "pose", control: "emotion", value: "sad", duration: 0.3 },
  { at: 5.55, actor: "marcos", action: "play", clip: "telStartle", duration: 30, layer: 1, fadeIn: 0.12 },
  { at: 5.55, actor: "marcos", action: "pose", control: "emotion", value: "scared", duration: 0.1 },
] as unknown as ActionDef[];
const ator = atorKit("marcos", personagemPadrao(LOOK), script, { x: PE_X, y: Y0, scale: ESC, dur: DUR + 1 });

// ---- o carro: balança com o empurrão; depois anda sozinho (a graça)
function carro(t: number) {
  const empurra = t < 4.3 ? clamp(t / 0.4) : 0;
  const anda = 0.75 * M * ease(clamp((t - 5.1) / 1.3));
  const r = pc.r;
  const giroEmp = empurra * 2.5 * Math.sin(t * 2 * Math.PI * 3.5);
  return { x0: X0 + anda, giro: giroEmp + (anda / r) * (180 / Math.PI), balanco: empurra * 0.25 * Math.sin(t * 2 * Math.PI * 3.5), agacha: empurra * 0.006 * (1 + Math.sin(t * 22)) };
}

// ---- câmera por plano: [início, fim, cx0, cx1, z0, z1]
type Cam = { a: number; b: number; x: [number, number]; z: [number, number]; y?: [number, number] };
const PLANOS: Cam[] = [
  { a: 0, b: 2.9, x: [470, 500], z: [1.45, 1.62] },                       // médio: a força
  { a: 2.9, b: 4.2, x: [X0 + 0.95 * M - 20, X0 + 0.95 * M + 10], z: [2.6, 2.85], y: [1350, 1345] }, // close na roda
  { a: 4.2, b: DUR, x: [640, 700], z: [1.0, 1.08] },                      // reação: o carro sai sozinho
];
function camera(t: number) {
  const p = PLANOS.find((q) => t >= q.a && t < q.b) ?? PLANOS[PLANOS.length - 1];
  const u = ease(clamp((t - p.a) / (p.b - p.a)));
  const soco = 0.05 * (1 - ease(clamp((t - p.a) / 0.25))); // soco no corte
  const z = lerp(p.z[0], p.z[1], u) * (1 + soco);
  const cx = lerp(p.x[0], p.x[1], u) + 4 * Math.sin(t * 1.7) + 2 * Math.sin(t * 4.3);
  // olhos de quem está em pé na linha do horizonte (escala casa com a foto); close usa y próprio
  const hz = 960 + (HORIZ - 960) * 1.2;
  const cy = p.y ? lerp(p.y[0], p.y[1], u) : OLHO + (960 - hz) / z;
  return { z, cx, cy: cy + 3 * Math.cos(t * 1.3), fechado: !!p.y };
}

function fundo(t: number, c: ReturnType<typeof camera>) {
  // foto em tela, com paralaxe leve; no close fica maior e desfocada (profundidade)
  const k = c.fechado ? 1.9 : 1.2, px = -(c.cx - 640) * 0.12 * c.z, py = c.fechado ? -380 : 0;
  const w = W * k, h = H * k;
  return `<image href="${FOTO}" x="${(W - w) / 2 + px}" y="${(H - h) / 2 + py}" width="${w}" height="${h}" preserveAspectRatio="none"${c.fechado ? ' filter="url(#desfoca)"' : ""}/>`;
}

function sombraPes(t: number) {
  return `<ellipse cx="${PE_X - 0.12 * M}" cy="${Y0 + 3}" rx="${0.55 * M}" ry="${0.07 * M}" fill="url(#hdSombra)"/>`;
}

function esforco(t: number) {
  if (t >= 4.3) return "";
  const a = (t * 7) % 1;
  return [0, 1, 2].map((i) => {
    const [x, y] = [maoF[0] - 30 + i * 4, maoF[1] - 40 - i * 34];
    return `<path d="M${x - 30} ${y} q-18 ${-14 + i * 6} -40 ${-6}" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity="${(0.85 * (1 - a)).toFixed(2)}"/>`;
  }).join("");
}

function poeira(t: number) {
  if (t < 5.1) return "";
  const u = clamp((t - 5.1) / 1.2), [rx, ry] = [carro(t).x0 + 0.95 * M - 0.3 * M, Y0 - 10];
  return [0, 1, 2, 3].map((i) => `<circle cx="${rx - i * 26 - u * 60}" cy="${ry - u * (20 + i * 9)}" r="${14 + u * 30 + i * 4}" fill="#c9b9a0" opacity="${(0.45 * (1 - u)).toFixed(2)}"/>`).join("");
}

export function quadro(t: number): string {
  const c = camera(t), k = carro(t);
  const mundo = `${sombraPes(t)}${carroHD({ x0: k.x0, y0: Y0, M, giro: k.giro, balanco: k.balanco, agacha: k.agacha })}${ator.svg(t)}${esforco(t)}`;
  // tom da foto por cima dos desenhos (integra luz/cor) + vinheta
  const tom = `<rect width="${W}" height="${H}" fill="#f2d7a8" opacity="0.07"/><rect width="${W}" height="${H}" fill="url(#vinheta)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS_CARRO_HD}
<defs><filter id="desfoca"><feGaussianBlur stdDeviation="6"/></filter><radialGradient id="vinheta" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></radialGradient></defs>
${fundo(t, c)}<g transform="translate(${W / 2} ${H / 2}) scale(${c.z.toFixed(4)}) translate(${(-c.cx).toFixed(1)} ${(-c.cy).toFixed(1)})">${mundo}</g>${tom}</svg>`;
}

if (process.argv[1]?.endsWith("prova_empurra.ts")) {
  mkdirSync(OUT, { recursive: true });
  const at = arg("--at");
  if (at) {
    for (const s of at.split(",")) {
      execFileSync("rsvg-convert", ["-w", "540", "-o", `${OUT}/q_${s}.png`], { input: quadro(+s) });
    }
  } else {
    rmSync(`${OUT}/png`, { recursive: true, force: true });
    mkdirSync(`${OUT}/png`, { recursive: true });
    const N = DUR * FPS;
    let i = 0;
    const worker = (): Promise<void> => new Promise((res, rej) => {
      const f = i++;
      if (f >= N) return res();
      const p = spawn("rsvg-convert", ["-w", "540", "-o", `${OUT}/png/f${String(f).padStart(4, "0")}.png`]);
      p.on("exit", (code) => (code ? rej(new Error(`rsvg ${f}`)) : worker().then(res, rej)));
      p.stdin.end(quadro(f / FPS));
    });
    Promise.all([worker(), worker(), worker(), worker()]).then(() => {
      execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-i", `${OUT}/png/f%04d.png`, "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "out/prova_empurra.mp4"]);
      console.log("ok out/prova_empurra.mp4");
    });
  }
}
