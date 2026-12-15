/**
 * Carro de lado "2D híbrido": proporções de sedã de verdade (4,6 m), pintura com volume e reflexo,
 * vidros com céu refletido, cromados, e RODAS EM CAMADA PRÓPRIA (giram com a distância andada).
 * Coordenadas: x0 = para-choque traseiro (px), y0 = chão (px), M = px por metro. Frente para a direita.
 */
export interface CarroHD { x0: number; y0: number; M: number; cor?: [string, string, string]; giro?: number; balanco?: number; agacha?: number; murcho?: number }

export const DEFS_CARRO_HD = `<defs>
<linearGradient id="hdVidro" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#cfe3ef"/><stop offset="0.45" stop-color="#5f7d92"/><stop offset="1" stop-color="#1e2a33"/></linearGradient>
<linearGradient id="hdBrilho" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="hdCromo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset="0.5" stop-color="#9aa3ab"/><stop offset="1" stop-color="#dfe4e8"/></linearGradient>
<radialGradient id="hdPneu"><stop offset="0.62" stop-color="#2b2b2e"/><stop offset="0.9" stop-color="#18181a"/><stop offset="1" stop-color="#0d0d0e"/></radialGradient>
<radialGradient id="hdAro"><stop offset="0" stop-color="#e9edf0"/><stop offset="0.7" stop-color="#b9c1c8"/><stop offset="1" stop-color="#6d757c"/></radialGradient>
<radialGradient id="hdSombra"><stop offset="0" stop-color="#000" stop-opacity="0.55"/><stop offset="0.7" stop-color="#000" stop-opacity="0.25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
</defs>`;

const n = (v: number) => v.toFixed(1);

/** Roda (pneu + aro de 5 raios + disco), centro (cx, cy), raio r; giro em graus. */
export function rodaHD(cx: number, cy: number, r: number, giro = 0, murcho = 0): string {
  const raios = Array.from({ length: 5 }, (_, i) => `<path d="M${n(-r * 0.09)} ${n(-r * 0.16)} L${n(-r * 0.05)} ${n(-r * 0.6)} L${n(r * 0.05)} ${n(-r * 0.6)} L${n(r * 0.09)} ${n(-r * 0.16)} Z" fill="url(#hdCromo)" stroke="#5a6168" stroke-width="${n(r * 0.012)}" transform="rotate(${i * 72})"/>`).join("");
  const ach = 1 - 0.12 * murcho;
  return `<g transform="translate(${n(cx)} ${n(cy + r * (1 - ach))})">
<ellipse rx="${n(r * (1 + 0.06 * murcho))}" ry="${n(r * ach)}" fill="url(#hdPneu)"/>
<g transform="rotate(${n(giro)})">${Array.from({ length: 28 }, (_, i) => `<rect x="${n(-r * 0.03)}" y="${n(-r * 0.995)}" width="${n(r * 0.06)}" height="${n(r * 0.07)}" fill="#0b0b0c" transform="rotate(${(i * 360) / 28})"/>`).join("")}
<circle r="${n(r * 0.66)}" fill="#3a3d41"/><circle r="${n(r * 0.63)}" fill="url(#hdAro)"/><circle r="${n(r * 0.55)}" fill="#2a2d31"/><circle r="${n(r * 0.42)}" fill="#6e6258" opacity="0.8"/>
${raios}<circle r="${n(r * 0.17)}" fill="url(#hdCromo)" stroke="#5a6168" stroke-width="${n(r * 0.015)}"/>${Array.from({ length: 5 }, (_, i) => `<circle cx="0" cy="${n(-r * 0.1)}" r="${n(r * 0.022)}" fill="#3b3f44" transform="rotate(${i * 72 + 36})"/>`).join("")}</g>
<path d="M${n(-r * 0.6)} ${n(-r * 0.25)} A${n(r * 0.65)} ${n(r * 0.65)} 0 0 1 ${n(r * 0.2)} ${n(-r * 0.63)}" stroke="#fff" stroke-opacity="0.35" stroke-width="${n(r * 0.05)}" fill="none"/></g>`;
}

/** Posições úteis (px) para mãos, câmera etc. */
export function pontosCarro(o: CarroHD) {
  const P = (x: number, h: number): [number, number] => [o.x0 + x * o.M, o.y0 - h * o.M];
  return { rodaT: P(0.95, 0.33), rodaD: P(3.7, 0.33), mala: P(0.08, 0.92), parachoque: P(0.0, 0.62), teto: P(2.1, 1.45), r: 0.33 * o.M };
}

export function carroHD(o: CarroHD): string {
  const { x0, y0, M } = o, [c0, c1, c2] = o.cor ?? ["#e86a5c", "#b8281f", "#5e0f0c"];
  const ag = (o.agacha ?? 0) * M, bal = o.balanco ?? 0;
  const P = (x: number, h: number) => `${n(x0 + x * M)} ${n(y0 - h * M)}`;
  const rT = 0.95, rD = 3.7, R = 0.33, A = 0.42; // rodas e arcos (m)
  const corpo = `M${P(0.02, 0.3)} L${P(0, 0.5)} Q${P(-0.01, 0.78)} ${P(0.08, 0.92)} L${P(0.18, 0.99)} L${P(0.95, 1.02)}
    Q${P(1.25, 1.36)} ${P(1.65, 1.43)} L${P(2.7, 1.45)} Q${P(2.95, 1.43)} ${P(3.42, 1.06)} L${P(4.3, 0.92)} Q${P(4.58, 0.86)} ${P(4.6, 0.62)} L${P(4.58, 0.32)} L${P(rD + A, 0.3)}
    A${n(A * M)} ${n(A * M)} 0 0 0 ${P(rD - A, 0.3)} L${P(rT + A, 0.3)} A${n(A * M)} ${n(A * M)} 0 0 0 ${P(rT - A, 0.3)} Z`;
  const vidros = `<path d="M${P(1.02, 1.05)} Q${P(1.3, 1.34)} ${P(1.68, 1.39)} L${P(2.12, 1.4)} L${P(2.12, 1.05)} Z" fill="url(#hdVidro)"/>
    <path d="M${P(2.22, 1.05)} L${P(2.22, 1.4)} L${P(2.68, 1.4)} Q${P(2.9, 1.38)} ${P(3.28, 1.07)} Z" fill="url(#hdVidro)"/>
    <path d="M${P(1.35, 1.36)} L${P(1.55, 1.06)} M${P(1.62, 1.39)} L${P(1.8, 1.06)} M${P(2.5, 1.4)} L${P(2.7, 1.06)}" stroke="#fff" stroke-opacity="0.28" stroke-width="${n(M * 0.05)}"/>
    <path d="M${P(2.12, 1.4)} L${P(2.12, 1.05)} M${P(2.22, 1.4)} L${P(2.22, 1.05)}" stroke="#1a1d21" stroke-width="${n(M * 0.06)}"/>`;
  const linhas = `<path d="M${P(2.17, 1.04)} L${P(2.15, 0.36)} M${P(1.0, 1.03)} L${P(1.38, 0.36)} M${P(3.3, 1.05)} L${P(3.25, 0.62)}" stroke="#000" stroke-opacity="0.35" stroke-width="${n(M * 0.012)}" fill="none"/>
    <path d="M${P(0.05, 0.78)} L${P(4.5, 0.8)}" stroke="#fff" stroke-opacity="0.35" stroke-width="${n(M * 0.025)}"/>
    <path d="M${P(0.05, 0.74)} L${P(4.5, 0.76)}" stroke="#000" stroke-opacity="0.18" stroke-width="${n(M * 0.02)}"/>
    <rect x="${n(x0 + 1.75 * M)}" y="${n(y0 - 0.84 * M)}" width="${n(0.22 * M)}" height="${n(0.045 * M)}" rx="${n(0.02 * M)}" fill="url(#hdCromo)"/>
    <rect x="${n(x0 + 2.75 * M)}" y="${n(y0 - 0.84 * M)}" width="${n(0.22 * M)}" height="${n(0.045 * M)}" rx="${n(0.02 * M)}" fill="url(#hdCromo)"/>
    <path d="M${P(3.3, 1.05)} l${n(0.14 * M)} ${n(-0.02 * M)} l${n(0.03 * M)} ${n(0.1 * M)} l${n(-0.16 * M)} ${n(0.03 * M)} Z" fill="${c1}" stroke="#2a0606" stroke-width="${n(M * 0.008)}"/>
    <path d="M${P(0.02, 0.88)} L${P(0.02, 0.68)} L${P(0.16, 0.68)} L${P(0.2, 0.88)} Z" fill="#c8141c" stroke="#5a0508" stroke-width="${n(M * 0.01)}"/><path d="M${P(0.04, 0.85)} L${P(0.14, 0.85)}" stroke="#ff8a7a" stroke-width="${n(M * 0.02)}"/>
    <path d="M${P(4.57, 0.84)} L${P(4.33, 0.9)} L${P(4.3, 0.76)} L${P(4.59, 0.72)} Z" fill="#f4f1e2" stroke="#6b6b64" stroke-width="${n(M * 0.01)}"/>
    <path d="M${P(-0.02, 0.5)} L${P(0.6, 0.5)} M${P(4.0, 0.5)} L${P(4.6, 0.5)}" stroke="#1c1c1f" stroke-width="${n(M * 0.06)}"/>
    <path d="M${P(1.4, 0.33)} L${P(3.25, 0.33)}" stroke="#141416" stroke-width="${n(M * 0.06)}"/>`;
  const giro = o.giro ?? 0, mu = o.murcho ?? 0;
  const carroceria = `<g transform="translate(0 ${n(ag)}) rotate(${n(bal)} ${P(2.3, 0.3).replace(" ", " ")})">
    <g fill="#141416"><circle cx="${n(x0 + rT * M)}" cy="${n(y0 - 0.33 * M)}" r="${n(A * M * 0.96)}"/><circle cx="${n(x0 + rD * M)}" cy="${n(y0 - 0.33 * M)}" r="${n(A * M * 0.96)}"/></g>
    <path d="${corpo}" fill="${c1}" stroke="#2a0606" stroke-width="${n(M * 0.014)}" stroke-linejoin="round"/>
    <path d="${corpo}" fill="url(#hdPintGrad)"/>
    ${vidros}${linhas}
    <path d="M${P(0.2, 0.98)} L${P(0.95, 1.0)} Q${P(1.3, 1.36)} ${P(1.65, 1.42)} L${P(2.7, 1.44)}" stroke="#fff" stroke-opacity="0.45" stroke-width="${n(M * 0.018)}" fill="none"/>
  </g>`;
  const grad = `<defs><linearGradient id="hdPintGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}" stop-opacity="0.9"/><stop offset="0.4" stop-color="${c1}" stop-opacity="0"/><stop offset="0.75" stop-color="${c2}" stop-opacity="0"/><stop offset="1" stop-color="${c2}" stop-opacity="0.85"/></linearGradient></defs>`;
  const sombra = `<ellipse cx="${n(x0 + 2.3 * M)}" cy="${n(y0 + 0.02 * M)}" rx="${n(2.7 * M)}" ry="${n(0.22 * M)}" fill="url(#hdSombra)"/>`;
  // contato das rodas com o asfalto + céu refletido na lataria (casa a luz com a foto)
  const contato = [rT, rD].map((x) => `<ellipse cx="${n(x0 + x * M)}" cy="${n(y0)}" rx="${n(R * M * 1.15)}" ry="${n(R * M * 0.16)}" fill="#000" opacity="0.6"/>`).join("");
  const ceu = `<path d="${corpo}" fill="url(#hdCeuRef)" transform="translate(0 ${n(ag)})"/>`;
  return `<g><defs><linearGradient id="hdCeuRef" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd3e6" stop-opacity="0.35"/><stop offset="0.3" stop-color="#bcd3e6" stop-opacity="0"/><stop offset="0.8" stop-color="#3a2a1e" stop-opacity="0"/><stop offset="1" stop-color="#3a2a1e" stop-opacity="0.35"/></linearGradient></defs>${grad}${sombra}${contato}${carroceria}${ceu}${rodaHD(x0 + rT * M, y0 - R * M, R * M, giro, mu)}${rodaHD(x0 + rD * M, y0 - R * M, R * M, giro, 0)}</g>`;
}
