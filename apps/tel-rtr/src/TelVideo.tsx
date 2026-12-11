/**
 * Motor Tel RTR V1 — a edição final em Remotion: as cenas do animeStudio (ToonSequenceComposition),
 * a narração, legendas de 1–2 palavras presas a cada palavra narrada, cartelas de tempo/lugar e um
 * flash de reação. O motor original desenha; esta camada só monta e edita.
 */
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Production } from "../engine/production";
import { SUBTITLE_TOP } from "../engine/validate.constants";
import { TelSequence } from "./TelSequence";

/**
 * `clean`: versão limpa para edição externa (sem narração, sem música, sem legendas e sem cartelas
 * de texto) — só a animação, para o áudio e as legendas serem montados em outro editor.
 */
export type TelVideoProps = { production: Production; narration: string; clean?: boolean };

const FONT = "'DejaVu Sans', 'Arial Black', Arial, sans-serif";

function Subtitles({ production }: { production: Production }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cur = production.subtitles.find((s) => t >= s.start && t < s.end);
  if (!cur) return null;
  const local = (t - cur.start) * fps;
  // "pop" curto na entrada de cada legenda (como nos vídeos de referência), sem atrasar o texto
  const pop = spring({ frame: local, fps, config: { damping: 14, stiffness: 260, mass: 0.6 }, from: 0.82, to: 1 });
  const emph = /[!?]$/.test(cur.text);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center" }}>
      <div
        style={{
          marginTop: SUBTITLE_TOP + 40,
          transform: `scale(${pop})`,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 92,
          letterSpacing: 1,
          color: emph ? "#ffd84a" : "#ffffff",
          WebkitTextStroke: "14px #1a1020",
          paintOrder: "stroke fill",
          textShadow: "0 8px 0 rgba(26,16,32,0.55)",
          textAlign: "center",
          maxWidth: 960,
          lineHeight: 1.05,
        }}
      >
        {cur.text}
      </div>
    </AbsoluteFill>
  );
}

function Cards({ production }: { production: Production }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const card = production.cards.find((c) => t >= c.start && t < c.end);
  if (!card) return null;
  const k = (t - card.start) / (card.end - card.start);
  const opacity = interpolate(k, [0, 0.12, 0.8, 1], [0, 1, 1, 0]);
  const y = interpolate(k, [0, 0.15], [-30, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start" }}>
      <div
        style={{
          marginTop: 230,
          opacity,
          transform: `translateY(${y}px) rotate(-2deg)`,
          background: "#fff6e0",
          color: "#2b2330",
          border: "8px solid #2b2330",
          borderRadius: 18,
          padding: "18px 40px",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 64,
          boxShadow: "0 10px 0 rgba(43,35,48,0.45)",
        }}
      >
        {card.text}
      </div>
    </AbsoluteFill>
  );
}

export function TelVideo({ production, narration, clean }: TelVideoProps) {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <TelSequence production={production} />
      {clean ? null : <Cards production={production} />}
      {clean ? null : <Subtitles production={production} />}
      {clean ? null : <Audio src={staticFile(narration)} />}
    </AbsoluteFill>
  );
}
