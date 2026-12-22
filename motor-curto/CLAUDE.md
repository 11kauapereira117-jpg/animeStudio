# motor-curto: regras (ler antes de tudo)
Motor de vídeo curto vertical 9:16, 1080x1920, 24 fps. Nasceu de uma cópia do motor-longo. Responder ao diretor em português do Brasil.
1. NÃO alterar o motor-longo. NÃO usar, alterar nem copiar código do animeStudio / Universo TEL. Aqui não existe import de fora desta pasta.
2. Um marco por vez; parar para aprovação. Nunca renderizar episódio sem "aprovado".
3. Asset novo = folha isolada primeiro. Só o aprovado entra em `library/`, e nunca é redesenhado.
4. Máximo 2 rodadas por asset ou cena. Depois: parar, dizer o que trava, propor versão mais simples.
5. Olhar todo quadro antes de mostrar e listar os problemas.
6. Nada pago sem OK explícito. Só personagens, mundos, nomes e sons originais.
7. ÂNCORAS: toda pose declara cabeça, pescoço, peito, mãos e pés. Tudo se prende com `Attach`; nada solto por cima.
8. Animação limitada: poses inteiras seguradas (0,5 a 2,5 s), troca com pop de 4 quadros, rosto por camadas. Sem esqueleto.
9. Os dois olhos sempre visíveis: corpo pode ficar de lado, a cabeça não.
10. Assinaturas: Nilo = fones coral no pescoço; Dália = flor no cabelo e pinta; os dois = fio vermelho no pulso.
11. Teste em 540x960; 1080x1920 só no fim.
12. Antes de todo render e todo commit: `pnpm typecheck && pnpm qa` (trava, elenco, prova do verificador e verificador 9:16). Cena que vai a render tem que estar em `src/cenas/index.ts`.
Estado: itens 1 a 3 prontos. Nilo e Dália APROVADOS e travados em `library/characters/`. Testes de 10 s `confia` (simples) e `confia2` (7 planos, cenário rico, barra que racha, glitch, chuva, legenda por palavra) AGUARDANDO APROVAÇÃO: barra, cenários e objetos ainda fora da trava. Episódio `espirro2` (Parte 2 do espirro): prévia de 10 s AGUARDANDO APROVAÇÃO; narração inteira já em `public/espirro2`. Técnicas novas (`tecnicas`: câmera calma, varrida, close de objeto, grupo) em teste, AGUARDANDO APROVAÇÃO. Padre Anchieta copiado do motor-longo, já aprovado lá, mesmo sha256.
