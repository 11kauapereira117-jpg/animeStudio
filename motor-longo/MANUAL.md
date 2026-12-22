# Manual do motor-longo (até o E1)
    pnpm install
    pnpm typecheck && pnpm qa
    npx tsx tools/render.ts still E1 40,112 out/stills       # quadros soltos em 960x540
    npx tsx tools/render.ts video E1 out/e1.mp4 0.5          # teste; escala 1 = 1080p
    npx tsx tools/completo.ts                                # gera motor_longo_completo.txt
- **Traço:** `src/engine/draw.tsx` (`Part` = forma com contorno, sombra e luz de borda; `Tube` = manga, dedo, cabo).
- **Câmera:** `src/engine/camera.tsx`. Chaves `{f,x,y,z}`; cada `Layer` tem `depth` (1 = personagem).
- **Personagem:** `src/rig/bram.tsx` é o modelo: poses com âncoras, `headBack`, `head`. `Actor` cuida de pop, respiração e piscar.
- **Rosto:** `src/rig/face.tsx`: 6 olhos, 4 sobrancelhas, 8 bocas de fala, 4 de emoção.
- **Voz de teste:** `tools/voz_teste.py` (Kokoro pt-BR e Whisper, locais e gratuitos). **Sons:** `tools/sons_e1.py` (sintetizados).
- **Cenário:** `src/scenes/aldeia.tsx`: céu, vulcão, casario, rua, frente, mais cinza por profundidade.

## Aren e biblioteca (E2)
- `npx tsx tools/render.ts folhas Aren0,Aren7,Aren12,Aren17,Aren25,ArenIdades out/aren2`: folhas do Aren, todas de uma vez.
- `npx tsx src/qa/checkAren.ts`: poses, âncoras e proporção por idade.
- `npx tsx src/qa/trava.ts`: confere se algo aprovado mudou. `trava.ts aprovar <arquivo>` registra um item novo, só depois do "aprovado" do diretor.
- `src/rig/arenCabeca.tsx` (rostos e cabelo) e `src/rig/aren.tsx` (corpo, roupa e poses).

## Curupira e caçador (vídeo longo, passo 1)
- `npx tsx tools/render.ts folhas FichaCurupira,FichaCacador,DetalheShort out/cur2`: as duas fichas e a folha de escala e pés.
- `npx tsx src/qa/checkCurupira.ts`: poses, caras, âncoras e olhos dentro do rosto. NÃO vê cabelo por cima do olho: isso só se confere olhando a imagem.
