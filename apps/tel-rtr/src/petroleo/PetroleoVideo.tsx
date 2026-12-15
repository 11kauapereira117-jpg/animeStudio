/**
 * "E se você achar petróleo no quintal?" — explicativo vertical (estilo curiosidade), feito com as skills do fork:
 * vertical-shorts (gancho em 0–3 s, mudança visual a cada 2–4 s, legenda na zona segura), captions-subtitles
 * (2–4 palavras, palavra falada destacada), motion-design-craft (ease por tipo de movimento, cortes no ritmo da fala),
 * audio-mixing / platform-export (loudnorm −14 LUFS no pós) e video-qa.
 */
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DUR, FALAS_T, H, S, T_JORRO, W, Y0, clamp, ease, lerp, mundo, pal } from "./cena";

export const PETROLEO_FRAMES = Math.ceil(DUR * 30);

// ---- câmera: pontos-chave {t, cx, cy, z}; entre eles ease-in-out; `corte` = troca seca
type K = { t: number; cx: number; cy: number; z: number; corte?: boolean };
const CAM: K[] = [
  { t: 0, cx: 470, cy: 1240, z: 1.32 },
  { t: T_JORRO - 0.05, cx: 480, cy: 1250, z: 1.42 },
  { t: T_JORRO + 0.1, cx: 520, cy: 1060, z: 0.98, corte: true },
  { t: pal(1, "embaixo") - 0.2, cx: 520, cy: 1100, z: 0.98 },
  { t: pal(1, "embaixo") + 1.0, cx: 560, cy: 2700, z: 0.82 },
  { t: S[2] - 0.01, cx: 560, cy: 2760, z: 0.84 },
  { t: S[2], cx: -250, cy: 1820, z: 0.5, corte: true },
  { t: S[3] - 0.01, cx: -230, cy: 1800, z: 0.52 },
  { t: S[3], cx: 640, cy: 1180, z: 0.95, corte: true },
  { t: pal(3, "torre") - 0.6, cx: 650, cy: 1150, z: 0.95 },
  { t: pal(3, "torre") + 0.6, cx: 680, cy: 880, z: 0.74 },
  { t: S[6] - 0.01, cx: 690, cy: 870, z: 0.72 },
  { t: S[6], cx: 620, cy: 1180, z: 0.9, corte: true },
  { t: DUR, cx: 600, cy: 1200, z: 0.98 },
];
function cam(t: number) {
  let i = CAM.findIndex((k) => k.t > t);
  if (i < 0) return CAM[CAM.length - 1];
  if (i === 0) return CAM[0];
  const a = CAM[i - 1], b = CAM[i];
  if (b.corte) return a;
  const u = ease((t - a.t) / (b.t - a.t));
  return { t, cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), z: lerp(a.z, b.z, u) };
}
const CORTES = CAM.filter((k) => k.corte).map((k) => k.t);

// ---- etiquetas no mundo (aparecem com a palavra falada)
const ETQ = [
  { t: pal(1, "união") - 0.1, ate: S[2], x: 560, y: 3020, txt: "PERTENCE À UNIÃO", cor: "#ffd21f", tam: 92 },
  { t: pal(2, "casa"), ate: S[3], x: -850, y: 700, txt: "CASA: SUA ✔", cor: "#7be07b", tam: 110 },
  { t: pal(2, "terreno"), ate: S[3], x: -150, y: 1980, txt: "TERRENO: SEU ✔", cor: "#7be07b", tam: 110 },
  { t: pal(2, "subsolo"), ate: S[3], x: -250, y: 2950, txt: "SUBSOLO: GOVERNO ✖", cor: "#ff6b5a", tam: 110 },
];
function etiqueta(e: (typeof ETQ)[number], t: number, fps: number) {
  if (t < e.t || t >= e.ate) return "";
  const s = spring({ frame: Math.round((t - e.t) * fps), fps, config: { damping: 14, stiffness: 160 } });
  const w = e.txt.length * e.tam * 0.56 + 80, h = e.tam * 1.5;
  return `<g transform="translate(${e.x} ${e.y}) scale(${s.toFixed(3)})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 3}" fill="#15121c" stroke="#fff" stroke-width="8"/>
    <text x="0" y="${e.tam * 0.36}" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="${e.tam}" fill="${e.cor}">${e.txt}</text></g>`;
}

// ---- gráficos em tela (cenas 5 e 6): 100 barris, 1 é seu; contador de dinheiro
function Barris({ t }: { t: number }) {
  const { fps } = useVideoConfig();
  const ent = (i: number) => clamp((t - S[4] - 0.3 - i * 0.012) / 0.25);
  const meu = clamp((t - pal(4, "um") + 0.1) / 0.6);
  return (
    <div style={{ position: "absolute", left: 120, top: 330, width: 840 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {Array.from({ length: 100 }, (_, i) => {
          const sou = i === 99, u = ease(ent(i));
          return <div key={i} style={{ width: 76, height: 50, borderRadius: 10, background: sou && meu > 0 ? "#ffd21f" : "#2b2633", border: "4px solid #0c0a10",
            opacity: u, transform: `scale(${0.6 + 0.4 * u}) ${sou ? `translateY(${-30 * Math.sin(Math.PI * meu)}px) scale(${1 + 0.35 * meu})` : ""}` }} />;
        })}
      </div>
      <div style={{ marginTop: 40, textAlign: "center", fontFamily: "Anton, Impact, sans-serif", fontSize: 120, color: "#ffd21f", WebkitTextStroke: "10px #0c0a10", paintOrder: "stroke fill",
        transform: `scale(${spring({ frame: Math.round((t - pal(4, "um")) * fps), fps, config: { damping: 12 } })})` }}>ATÉ 1% É SEU</div>
    </div>
  );
}
function Dinheiro({ t }: { t: number }) {
  const { fps } = useVideoConfig();
  const sobe = ease((t - pal(5, "milhões") + 0.6) / 1.1), v = Math.round(3_000_000 * sobe);
  const um = t >= pal(5, "um") - 0.1;
  const s = spring({ frame: Math.round((t - pal(5, "um") + 0.1) * fps), fps, config: { damping: 12 } });
  const st = { fontFamily: "Anton, Impact, sans-serif", WebkitTextStroke: "10px #0c0a10", paintOrder: "stroke fill" as const, textAlign: "center" as const };
  return (
    <div style={{ position: "absolute", top: 420, width: "100%" }}>
      <div style={{ ...st, fontSize: 56, color: "white" }}>EXEMPLO: UM POÇO BOM</div>
      <div style={{ ...st, fontSize: 150, color: "white" }}>R$ {v.toLocaleString("pt-BR")}</div>
      <div style={{ ...st, fontSize: 64, color: "#cfc8d8", marginTop: -10 }}>POR MÊS</div>
      {um && <div style={{ ...st, fontSize: 130, color: "#ffd21f", marginTop: 50, transform: `scale(${s})` }}>1% = R$ 30 MIL/MÊS</div>}
    </div>
  );
}

// ---- legenda: 2–4 palavras, palavra falada em amarelo
const CHAVE = /^(petróleo|união|sua|seu|governo|torre|gigante|um|por|cento|milhões|dinheiro|bomba|sempre|subsolo|quintal)/i;
const GRUPOS = FALAS_T.flatMap((fl) => {
  const g: { w: string; a: number }[][] = [];
  fl.words.forEach(([w, a], i) => {
    const ult = g[g.length - 1];
    if (!ult || ult.length >= 3 || /[.?!,:…]$/.test(fl.words[i - 1]?.[0] ?? "")) g.push([{ w, a: fl.a + a }]);
    else ult.push({ w, a: fl.a + a });
  });
  return g.map((x, i) => ({ ws: x, ate: g[i + 1]?.[0].a ?? fl.a + fl.dur + 0.1 }));
});
function Legenda({ t, topo }: { t: number; topo: number }) {
  const g = GRUPOS.find((x) => t >= x.ws[0].a - 0.05 && t < x.ate);
  if (!g) return null;
  const pop = interpolate(t - g.ws[0].a, [-0.05, 0.08], [1.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: topo, left: 70, right: 130, textAlign: "center", fontFamily: "Anton, Impact, sans-serif", fontSize: 86, lineHeight: 1.1,
      color: "white", WebkitTextStroke: "13px black", paintOrder: "stroke fill", transform: `scale(${pop})` }}>
      {g.ws.map((p, i) => {
        const ativa = t >= p.a && (g.ws[i + 1] ? t < g.ws[i + 1].a : true);
        return <span key={i} style={{ display: "inline-block", margin: "0 12px", color: ativa || CHAVE.test(p.w) ? "#ffd21f" : "white", opacity: t >= p.a - 0.05 ? 1 : 0.5,
          transform: `scale(${ativa ? 1.08 : 1})` }}>{p.w.toUpperCase()}</span>;
      })}
    </div>
  );
}

export const PetroleoVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const c = cam(t);
  // soco curto em cada corte e no jorro (mola sem quique exagerado)
  const soco = [...CORTES, T_JORRO].reduce((a, t0) => a + (t >= t0 ? 0.05 * (1 - spring({ frame: frame - Math.round(t0 * fps), fps, config: { damping: 14, stiffness: 200 } })) : 0), 0);
  const tremor = t > T_JORRO && t < T_JORRO + 0.8 ? 10 * Math.sin(t * 60) * (1 - (t - T_JORRO) / 0.8) : 0;
  const z = c.z * (1 + soco);
  const grafico = t >= S[4] && t < S[6];
  const etq = ETQ.map((e) => etiqueta(e, t, fps)).join("");
  // legenda: no alto quando a ação está embaixo (subsolo/gráficos), senão a 58% da altura
  const topo = grafico ? 1350 : (t >= pal(1, "embaixo") && t < S[3]) ? 180 : 290;
  return (
    <AbsoluteFill style={{ backgroundColor: "#7cc6f0", overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", filter: grafico ? "blur(14px) brightness(0.55) saturate(0.7)" : undefined }}>
        <g transform={`translate(${(W / 2 + tremor).toFixed(1)} ${H / 2}) scale(${z.toFixed(4)}) translate(${-c.cx} ${-c.cy})`}
          dangerouslySetInnerHTML={{ __html: mundo(t, 0.5 + 0.5 * Math.sin(t * 3)) + etq }} />
      </svg>
      {/* luz quente e vinheta leves por cima de tudo */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 80% 8%, rgba(255,220,150,0.25), rgba(0,0,0,0) 50%), radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, rgba(10,10,30,0.35) 100%)" }} />
      {t >= S[4] && t < S[5] && <Barris t={t} />}
      {t >= S[5] && t < S[6] && <Dinheiro t={t} />}
      {t >= S[6] + 0.9 && (
        <div style={{ position: "absolute", top: 700, left: 520, fontFamily: "Anton, Impact, sans-serif", fontSize: 110, color: "white", WebkitTextStroke: "10px #0c0a10", paintOrder: "stroke fill",
          transform: `rotate(-8deg) scale(${1 + 0.08 * Math.abs(Math.sin(t * 2 * Math.PI * 0.75))})` }}>TUC... TUC...</div>
      )}
      {FALAS_T.map((fl) => (
        <Sequence key={fl.id} from={Math.round(fl.a * fps)} durationInFrames={Math.ceil((fl.dur + 0.2) * fps)}>
          <Audio src={staticFile(`petroleo/${fl.id}.wav`)} />
        </Sequence>
      ))}
      <Legenda t={t} topo={topo} />
    </AbsoluteFill>
  );
};
