# CLAUDE.md — read first

This repository is the **animeStudio** 2D animation engine (pnpm monorepo, TypeScript, MIT) and the
production workspace of the series **Universo TEL** (vertical story shorts).

Before any work, read in this order:

1. `series/universo-tel/PROJECT.md` — what exists, where, commands, current stage.
2. `series/universo-tel/STYLE_GUIDE.md` — the three visual proposals (NONE approved yet).
3. `series/universo-tel/CHARACTER_GUIDE.md` — Tel, Nina, Seu Otávio: proportions and components.
4. `series/universo-tel/ANIMATION_GUIDE.md` — what the references teach about motion and editing.
5. `series/universo-tel/ROADMAP.md` and `series/universo-tel/CHANGELOG.md`.
6. The engine skills in `skills/` (animestudio, -characters, -animation, -sets, -script) for the area you touch.

Rules:

- Work one stage at a time; the director (user) approves each stage. Do not mark a style approved
  until the director chooses it in conversation.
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
