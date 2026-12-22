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
Estado: E1, Bram, aldeia (noite), caçador e Curupira APROVADOS e em `library/`. E2 (Aren) aguardando aprovação. Vídeo longo do Curupira: criança (`src/rig/crianca.tsx`) e Anchieta (`src/rig/anchieta.tsx`) na 2ª e última rodada, aguardando aprovação. `src/rig/membros.tsx`, `hands.tsx` e `face.tsx` são usados pelos aprovados: não mudar sem comparar as fichas.
