/**
 * Microteste de estilo (5 s, 9:16, sem áudio): Téo adulto ao lado do caixa, segura um ímã grande, aproxima,
 * o ímã gruda no painel e a câmera mostra o detalhe do mecanismo.
 *   A = foco no personagem (explicação numa lupa discreta)   B = foco na explicação (corte lateral passo a passo)
 */
import { DEFS, H, W, cam, clamp, ease, lerp, mao } from "../engine/arte_caixa";
import { DEFS_IMA, ima, salaDia } from "../engine/arte_ima";
import { adulto, type PoseA } from "../engine/arte_adulto";

const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const S = 1.64, PISO = 120, MS = 0.7; // pessoa ~1,75 m; caixa 1500 un. ~1,6 m; ímã ~45 cm
const easeIn = (u: number) => u * u * u;
const ROSA = "#ff8a1f";

/** Boneco + ímã nas mãos. tipX: onde as pontas do ímã devem ficar (o corpo se ajusta para isso). */
function teoComIma(tipX: number, pose: PoseA): string {
  const ref = adulto(0, PISO, S, pose), hx = (ref.mE[0] + ref.mD[0]) / 2, hy = (ref.mE[1] + ref.mD[1]) / 2;
  const px = tipX - 640 * MS - hx, b = adulto(px, PISO, S, pose);
  const im = ima(px + hx + 260 * MS, hy, MS, -90);
  const fr = (pose.vira ?? 0) >= 0 ? b.mD : b.mE; // mão da frente por cima do ímã
  return b.svg + im + `<ellipse cx="${fr[0].toFixed(1)}" cy="${fr[1].toFixed(1)}" rx="${(21 * S).toFixed(1)}" ry="${(26 * S).toFixed(1)}" fill="#d29a74"/>`;
}
/** Pose da ação: k 0 = segurando na cintura, 1 = braços à frente no painel. */
function poseAcao(t: number, k: number, ex: PoseA["expr"], extra: PoseA = {}): PoseA {
  const resp = Math.sin(t * 2.2) * 1.2, passo = Math.sin(Math.PI * clamp(k * 1.1));
  return { bracoE: [lerp(30, 74, k), lerp(42, 12, k)], bracoD: [lerp(22, 66, k), lerp(50, 20, k)], tronco: lerp(-2, 7, k) + resp * 0.3, vira: 0.65, expr: ex, cabeca: lerp(0, 4, k) + resp * 0.5,
    pernaE: [lerp(-4, -12, k), 6 * passo], pernaD: [lerp(4, 14, k), -4 * passo], ...extra };
}

/** Corte lateral do caixa (perfil): chapa da frente, ímã grudado, cofre de parede grossa, gaveta com notas. step 0…3. */
function corte(t: number, step: number, rotulos: boolean): string {
  const k1 = clamp(step), k2 = clamp(step - 1), k3 = clamp(step - 2);
  const fundo = `<rect x="-1400" y="-1400" width="2800" height="2800" fill="#eef2f4"/>${Array.from({ length: 21 }, (_, i) => `<path d="M${-1400 + i * 140} -1400 V1400 M-1400 ${-1400 + i * 140} H1400" stroke="#dde5ea" stroke-width="3"/>`).join("")}`;
  const chapa = `<rect x="-320" y="-560" width="26" height="1120" fill="#8d979e"/>`;
  const cofre = `<rect x="-150" y="-380" width="640" height="800" rx="12" fill="#7c868c" stroke="${k2 > 0 ? ROSA : "none"}" stroke-width="${(14 * k2).toFixed(1)}"/><rect x="-80" y="-310" width="500" height="660" fill="#3a4248"/>`;
  const gaveta = `<rect x="-50" y="-120" width="440" height="240" rx="10" fill="#f4f5f5"/>${Array.from({ length: 18 }, (_, i) => `<rect x="${-10 + i * 20}" y="-95" width="13" height="190" fill="#86a4ab" stroke="${k3 > 0 ? "#4caf50" : "#5e7a82"}" stroke-width="${k3 > 0 ? 3 : 1.5}"/>`).join("")}`;
  const im = ima(-320 - 380 * 0.9, 0, 0.9, -90);
  const campo = k1 > 0 ? Array.from({ length: 4 }, (_, i) => { const d = 60 + i * 55; return `<path d="M-320 ${-198 - i * 10} C${-300 + d * 0.3} ${-198 - i * 10} ${-300 + d * 0.3} ${198 + i * 10} -320 ${198 + i * 10}" stroke="#4aa8e8" stroke-width="9" fill="none" stroke-dasharray="26 16" stroke-dashoffset="${(-t * 140).toFixed(0)}" opacity="${(0.9 * k1).toFixed(2)}"/>`; }).join("") : "";
  const rot = (x: number, y: number, txt: string, k: number, ax: number, ay: number) => !rotulos || k <= 0 ? "" :
    `<g opacity="${clamp(k * 2).toFixed(2)}"><path d="M${x} ${y + 14} L${ax} ${ay}" stroke="#2a3238" stroke-width="5"/><circle cx="${ax}" cy="${ay}" r="10" fill="#2a3238"/><text x="${x}" y="${y}" font-family="Inter" font-weight="800" font-size="54" fill="#2a3238" text-anchor="middle">${txt}</text></g>`;
  return fundo + cofre + gaveta + chapa + im + campo + rot(-300, -700, "campo fica na chapa", k1, -300, -230) + rot(170, 600, "aço grosso", k2, 300, 420) + rot(170, -540, "nota = papel", k3, 170, -100);
}

export function fazer(v: "A" | "B") {
  const tAp0 = v === "A" ? 1.0 : 0.5, tBate = v === "A" ? 2.2 : 1.5, tZoom = tBate + (v === "A" ? 1.1 : 0.7), D = 5;
  const tip = (t: number) => lerp(-560, -150, easeIn(lin(t, tAp0, tBate)));
  const k = (t: number) => ease(lin(t, tAp0 - 0.2, tBate - 0.15));
  const tranco = (t: number) => (t < tBate ? 0 : 14 * Math.exp(-(t - tBate) * 10) * Math.sin((t - tBate) * 40));
  const expr = (t: number): PoseA["expr"] => (t >= tBate && t < tBate + 0.9 ? "surpresa" : t > tAp0 ? "foco" : "neutro");
  const cena = (t: number) => salaDia(t, {}) + teoComIma(tip(t) + tranco(t), poseAcao(t, k(t), expr(t), { piscar: Math.abs(t - 0.7) < 0.06 || Math.abs(t - tBate + 0.5) < 0.05 }));
  const planos = [
    { a: 0, b: D, nome: `teste ${v}`, draw: (t: number) => {
      const m = mao(t, 3), z = ease(lin(t, tBate + 0.05, tZoom));
      const c0 = [-880, -900, 0.56], c1 = [-200, -830, v === "A" ? 1.45 : 1.7];
      const sala = cam(cena(t), lerp(c0[0], c1[0], z) + m.x + tranco(t) * 0.5, lerp(c0[1], c1[1], z) + m.y, lerp(c0[2], c1[2], z), m.r);
      if (v === "A") { // lupa discreta sobre o ponto de contato
        const r = 330 * ease(lin(t, tZoom - 0.2, tZoom + 0.3));
        if (r <= 1) return sala;
        const st = lin(t, tZoom + 0.2, D - 0.3) * 3;
        return sala + `<defs><clipPath id="lupa"><circle cx="540" cy="1250" r="${r.toFixed(1)}"/></clipPath></defs><circle cx="540" cy="1250" r="${(r + 14).toFixed(1)}" fill="#fff"/>` +
          `<g clip-path="url(#lupa)"><g transform="translate(0 290)">${cam(corte(t, st, false), -120, 0, 0.42, 0)}</g></g>` +
          `<circle cx="540" cy="1250" r="${r.toFixed(1)}" fill="none" stroke="#2a3238" stroke-width="10"/>`;
      }
      // B: troca para o corte lateral com transição de escala, passo a passo
      const x = ease(lin(t, tZoom - 0.25, tZoom + 0.15));
      if (x <= 0) return sala;
      const st = lin(t, tZoom + 0.2, D - 0.2) * 3, zc = lerp(0.62, 0.7, lin(t, tZoom, D));
      return `<g opacity="${(1 - x).toFixed(3)}">${sala}</g><g opacity="${x.toFixed(3)}">${cam(corte(t, st, true), lerp(-150, 60, ease(lin(t, tZoom, D))), 0, zc * lerp(1.3, 1, x))}</g>`;
    } },
  ];
  const episode = () => ({ title: `Teste de estilo ${v}`, duration: D, planos, palavras: [], sfx: [], voices: [], music: [] });
  const quadro = (_ep: ReturnType<typeof episode>, t: number) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${DEFS_IMA}<rect width="${W}" height="${H}" fill="#e9e4da"/>${planos[0].draw(t)}</svg>`;
  return { episode, quadro };
}
