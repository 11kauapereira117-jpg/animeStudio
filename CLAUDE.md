# CLAUDE.md — read first

This repository is the **animeStudio** 2D animation engine (pnpm monorepo, TypeScript, MIT) and the
production workspace of the series **Universo TEL** (vertical story shorts).

Before any work, read in this order:

1. `series/universo-tel/PROJECT.md` — what exists, where, commands, current stage.
2. `series/universo-tel/STYLE_GUIDE.md` — the visual identity: **proposal D is APPROVED** (Stage 3); A/B/C are backup.
3. `series/universo-tel/CHARACTER_GUIDE.md` — Tel, Nina, Seu Otávio: proportions and components.
4. `series/universo-tel/ANIMATION_GUIDE.md` — what the references teach about motion and editing.
5. `series/universo-tel/ROADMAP.md` and `series/universo-tel/CHANGELOG.md`.
6. `series/universo-tel/research/EDITING.md` — the measured editing grammar behind `src/cine/`.
   Episodes: `PROJECT.md` → "Episode input" and `src/episode/script.ts` (the roteiro.json format).
7. The engine skills in `skills/` (animestudio, -characters, -animation, -sets, -script) for the area you touch.

Rules:

- Work one stage at a time; the director (user) approves each stage. **Approved and official base**:
  proposal D (identity: characters, proportions, clothes, hair, expressions), and since the Stage 3
  approval also the camera system (`src/cine/camera.ts`), the VFX library (`src/cine/vfx.ts`) and
  the Stage 3 animation direction (backup tag `universo-tel-etapa3`). Preserve them; improve on
  top. Do not mark anything else approved until the director says so.
- Episodes come from the director's `episodes/<id>/` folder (script + external narration + SRT):
  the narration is the clock. Narration is requested from the director's Lovable project
  "Narrações de Animação" (free credits only, never buy or top up; director's decision, EP01); never use
  any other voice service, never pay.
- Preserve the engine: series code lives in `series/universo-tel/`; change `packages/*` only for a
  real engine improvement, with tests, never for series content.
- Original characters only — study the references' principles (proportion, timing, editing), never
  copy their characters, scenes, marks or identity.
- Free and safe tools only: no paid APIs. Check licences before adding a dependency (Remotion needs
  a company licence above 3 employees — see STYLE_GUIDE/PROJECT notes).
- LOOK at every PNG you render before reporting it (Read the image); fix what is wrong first.
- Run from `series/universo-tel/` with `npx tsx src/<file>.ts`; raster with `Rasterizer` from
  `@anime-studio/cli` (no `rsvg-convert` in the container).
- Answer the director in Portuguese (pt-BR). Code, comments and engine docs stay in English.
