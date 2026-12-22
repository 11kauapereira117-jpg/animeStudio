# motor-longo: regras (ler antes de tudo)
Motor de vídeo longo 16:9, 1920x1080, 24 fps. Responder ao diretor em português do Brasil.
1. NÃO usar, alterar nem copiar código do animeStudio / Universo TEL. Aqui não existe import de fora desta pasta.
2. Um marco por vez; parar para aprovação. Nunca renderizar vídeo inteiro sem "aprovado".
3. Asset novo = folha isolada primeiro. Só o aprovado entra em `library/`, e nunca é redesenhado.
4. Máximo 2 rodadas por asset ou cena. Depois: parar, dizer o que trava, propor versão mais simples.
5. Olhar todo quadro antes de mostrar e listar os problemas.
6. Nada pago sem OK explícito. Só personagens, mundos, nomes e sons originais.
7. ÂNCORAS: toda pose declara cabeça, pescoço, peito, mãos e pés. Tudo se prende com `Attach`; nada solto por cima.
8. Animação limitada: poses inteiras seguradas (0,5 a 3 s), troca com pop de 4 quadros, rosto por camadas. Sem esqueleto.
9. Assinatura do Aren: mecha branca na testa (cicatriz no queixo a partir dos 17). Adulto tem corpo e rosto de adulto.
10. Teste em 960x540; 1080p só no fim, por capítulo.
11. `library/` é travada: `npx tsx src/qa/trava.ts` tem que passar antes de todo commit.
12. VOZ: sempre a Puck, pelo Lovable do diretor (Gemini TTS, só crédito grátis; ~0,5 crédito de áudio + ~3 do agente por vídeo; 5 por dia, renova 00:00 UTC). Um MP3 por capítulo, salvo em `narracao/<video>/`. Encaixar com `python tools/voz_externa.py narracao/<video> <roteiro.txt> public/<video>`. Kokoro (`tools/narra.py`) só como guia, nunca no vídeo final sem o diretor pedir.
Estado: tudo em `library/` está APROVADO (Bram, aldeia, caçador, Curupira, criança, Anchieta, Aren em 5 idades). Vídeo longo do Curupira pronto em `src/curupira/`. Próximo tema: "Você nasceu como o Saci".
Receita do vídeo longo: voz (regra 12) → `src/curupira/planos.tsx` (cada plano começa numa FRASE) → `npx tsx tools/tempos.ts` → `npx tsx tools/folha_planos.ts <pasta> <cap|ids|todos> <0..1>` (olhar) → `python tools/sons_curupira.py public/curupira` → `npx tsx tools/longo.ts out/final 1` (um MP4 por capítulo, ~20 min) → juntar com ffmpeg → `python3 tools/entrega.py out/entrega`. Os .wav não vão para o git: são refeitos por esses comandos.
Trocou a voz? Só regravar voz.wav + frases.json; os planos e os sons se reajustam. `src/rig/membros.tsx`, `hands.tsx` e `face.tsx` são usados pelos aprovados: não mudar sem comparar as fichas.
