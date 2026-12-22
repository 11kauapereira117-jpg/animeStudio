# Approved library — NEVER redraw (CLAUDE.md §4c)
Source (frozen copy): `ep10-extras.frozen.ts` (from `episodes/ep10-cabelo/extras.ts`, approved 2026-12-22).
New episodes import from here; only create what is missing.

## Characters (cast ids in the frozen file)
kevin (calvo, hair "sprout"), kevinU (ursão, limbFur + polka chest; needs `limbFurDefs` in the scene), paiK (pai), maeK (mãe), barbeiro, presidente (with wig), presCareca (without wig), locutor (narrador + headset overlay), juliaC (Júlia, coque fechado), Shih-tzu (`shihtzuSide`)

## Props (ASSETS functions in the frozen file)
truckSide (caminhão lado), truck34 (três quartos), wall (parede 0/1/2), farmaciaSub (farmácia), trofeu, frasco, predio, sofa,
motoMini, pernaPeluda (perna Amazônia), urso (urso com crachá), aranha (aranha 1703)
Overlays used by approved characters: sashMedals (presidente), headset (narrador)

Sheets: `sheets/kevin.png`. Not yet approved: juliaS (bun released, hair "floorLocks").

## Hair component (approved)
- Enzo: `addHair(doc, { type: "tranca", length: "chao", color: "#3a2418", overShoulder: true })`
- Júlia solta: cast `juliaB` (hair "slick" base) + `addHair(doc, { type: "liso", length: "chao", color: "#24161c", full: false })`
Sheet: `sheets/enzo-julia-hair.png`.
- Protagonista (cabeluda): base hair "slick" + `addHair(doc, { type: "liso", length: "chao", color: "#6e3f24", full: false, tuck: true })`; shown in low close-ups (no full-body lift pose). Sheet: `sheets/protagonista.png`.
Episode cast entries may carry `hair: HairSpec`; `src/episode/build.ts` applies it with `addHair`.
