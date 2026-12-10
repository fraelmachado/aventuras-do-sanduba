# Contexto para agentes — As aventuras do Sanduba

## Antes de editar

- Trabalhe nesta raiz Git. Leia `README.md`, este arquivo, os módulos envolvidos e `git status` antes de alterar.
- Converse em português brasileiro. O usuário prefere execução direta no escopo autorizado.
- O jogo é para a filha de 10 anos do usuário e tem como protagonista o porquinho de pelúcia **Sanduba**. O título visível aprovado em 2026-09-19 é **As aventuras do Sanduba**. O nome técnico do arquivo offline e a chave de `localStorage` permanecem para preservar acessos e progresso.
- Preserve HTML5, CSS e JavaScript puros, Canvas, Web Audio e jogo offline. Não introduza framework, dependência de rede ou publicação sem pedido.
- Arte de livro infantil ilustrado, personagem fofinho e próximo da pelúcia. Não substitua as artes por figuras geométricas simplificadas. Não desenhe sombra oval abaixo do Sanduba.

## Cinco mundos

1. **Jardim dos Pulos:** aprovado pelo usuário. Preserve geometria e dificuldade, salvo pedido explícito. Saltos variáveis, folhas móveis, cogumelo de impulso e nuvens temporárias. A estrela elevada na plataforma 7 é a única alteração antiga aprovada à geometria.
2. **Nuvens de Algodão:** guarda-chuva, vãos largos, correntes ascendentes e subida pelas ilhas.
3. **Céu Estrelado:** sinos por contato, pontes temporárias e guarda-chuva. Os sinos podem ser reativados após afastar e retornar; pontes apagadas não são sólidas. Durações: 7, 9 e 13 segundos.
4. **Recife dos Abraços:** Recife das Bolhas, Bosque de Algas e Gruta da Pérola. Nado com resistência, correntes, cardumes e águas-vivas previsíveis, cinco conchas, Pérola-Coração e arco de coral. Snorkel desde o início; sem guarda-chuva, combate ou cronômetro de oxigênio.
5. **Vulcão das Brasas** (índice 4): pedras de basalto flutuantes, cinco foguinhos opcionais e o frasco com lava no fim; é o final da aventura (título "Frasco de lava encontrado!", etiqueta "FIM DA AVENTURA"). Salto variável, sem guarda-chuva. Fundo `assets/vulcao.png`; imagens `pedra-vulcao.svg`, `foguinho.svg` e `frasco-lava.svg`. Desbloqueia ao concluir o recife (regra comum). Os foguinhos reutilizam `stars` na partida e no progresso salvo; `bow` é nulo na partida do vulcão.
   - A lava usa o relógio da física em `lava.js`. `eruption-art.js` projeta a saída da cratera ao fundo e desenha o trecho perigoso nas mesmas coordenadas da colisão. Pausas congelam as duas partes. As pedras de checkpoint e a do frasco não são alvos. Ao ser atingido, Sanduba volta à bandeirinha (`rescueReason:'lava'`, evento `lavaHit`) sem perder coletas.
   - Dificuldade progressiva aprovada: trecho 1 mira só as pedras 2 e 4; dos trechos 2 e 3 em diante, qualquer pedra sem bandeirinha; o trecho 3 usa intervalo de 0,6 s entre erupções (`COOLDOWN` em `lava.js`). O aviso (1,05 s) e o voo (1,25 s) não mudaram. Visual de leitura: anel grosso, marcador "!", contorno creme na bola e céu escurecido durante a erupção. Em celular deitado, a dica (`#toast`) fica no alto para não cobrir as pedras.
   - O item especial do vulcão é o próprio frasco: `state.item` não tem `x`/`y`, nunca é coletado por `collect()` nem gera `needItem`/botão de voltar. Encostar no frasco (raio 44 em torno de `goal.y-38`) marca `item.taken` e conclui. `returnToItem` retorna `false` no vulcão. O frasco aparece segurado por Sanduba na comemoração, em vez do arco de chegada.
   - O HTML direto de prévia (`python3 build.py --volcano-preview caminho.html`) usa o mesmo código do jogo, com `data-entry="volcano"` no `<body>`, e abre direto no vulcão sem passar pelos cartões.

Cada fase tem cinco colecionáveis comuns, um fora da rota principal, e um item especial obrigatório: Flor Dourada, Gota de Nuvem, Luazinha, Pérola-Coração e Frasco de Lava. A chegada sem o item dá uma dica e um botão acessível para voltar a um ponto seguro antes do item, preservando coletas. Conclusão com item desbloqueia a próxima fase; só a primeira começa desbloqueada. Todos os cartões continuam visíveis e explicam o bloqueio a teclado, toque e leitor de tela. Tentativas ilimitadas e checkpoints; saídas dos limites retornam ao checkpoint. No recife, encostar em peixe ou água-viva retorna à última boia com breve invulnerabilidade, sem perder coletas. As correntes ascendentes devem permitir descer ao soltar o controle.

## Código e estado

- `worlds.js` descreve fases 2–5; fase 1 está em `engine.js`. `engine.js` não usa DOM e expõe `create(level)` e `step(state,input,dt)` via CommonJS e navegador. Índices de mundo: 0–4 (recife = 3, vulcão = 4).
- `game.js` usa atualização fixa de 1/120 s. `input.jump` é a borda da pressão; `input.jumpHeld` é o estado sustentado. Preserve limpeza de teclas em pausa/perda de foco e captura de ponteiros. Um toque rápido deve sobreviver até o próximo passo de física.
- Segurar ↑ (ou Espaço/W) na queda abre o guarda-chuva nas fases 2–3 (não no vulcão); no recife, segurar sobe e soltar desce lentamente. Teclado e toque devem ser equivalentes; o botão de toque também mostra ↑.
- `renderer.js` não controla a física. A câmera vertical acompanha as fases 2, 3 e 5; a fase 4 usa corredor aquático. Redimensione após início, retorno ao menu, rotação e tela cheia.
- `bridgeTimers` por grupo param com a pausa. `state.endingTime` só avança no modo `ending`; pausa, ajuda e perda de foco congelam a comemoração. Ao vencer, Sanduba aproxima, comemora com as patinhas e manda um beijinho que vira coração; no mar, numa bolha. Não reintroduza caminha, coberta, zês ou cena de dormir.
- `state.rescueAt` registra o `clock` do resgate para o fade de 0,55 s; `state.lastFall={x,y}` é gravado antes de reposicionar. `game.js` registra `console.info('queda',…)` para quedas, saídas da água e acertos de lava, não para contato com animais.
- `starIndices` pode ser número ou `{i,dx,dy}`; centro em `platforms[i].x+w/2+dx`, `baseY-55+dy`; raio de coleta 49.
- `game.js` guarda `{worlds:[{stars,item,complete}|null,...], sound}` (até 5 mundos) em `localStorage` sob `sanduba-nas-nuvens`, lendo `pudim-nas-nuvens` como reserva. `bow:true` legado migra para `item:true,complete:true`; não apague estrelas nem rebaixe melhores resultados ou desbloqueios. `load` e `save` devem tolerar ausência/falha de `localStorage`.
- `setSound(on,{silent})` sincroniza botões, salva a preferência e chama `syncMusic()`. `ensureAudio()` só dentro de gesto ou `start()`. Música silencia no menu, pausa, ajuda e resultado; cada mundo, incluindo o recife e o vulcão ("Passos de brasa"), tem sua composição original.
- `assets.js` e `Sanduba nas Nuvens.html` são gerados. Edite fontes e execute `build.py`. O HTML deve ficar abaixo de 4 MB. Não despeje base64 no contexto. O ZIP opcional tem só HTML e `LEIA-ME.md`. `build.py` incorpora também `lava.js` e `eruption-art.js`.
- O atlas `assets/sanduba-poses.png` é referência de cor: rosa claro quente, realces creme e sombras suaves. A pose do guarda-chuva é integrada; não sobreponha cabo. Os dois quadros de nado têm alfa transparente, duas pernas separadas e alternam pelo tempo da física para congelar com a pausa. Peixe e água-viva têm PNGs transparentes próprios, em estilo de livro ilustrado; `build.py` os converte para WebP. `build.py` usa `cwebp`.
- A touquinha foi removida do jogo. `assets/touquinha.svg` e `assets/sanduba-dormindo.png` permanecem apenas como fontes históricas, não incorporadas. Os nomes internos `bow` ainda aparecem em descrições antigas e como alias/migração compatível; não os apresente ao jogador.

## Fluxo de conclusão

1. Para comportamento, acrescente testes relevantes. Execute `node --test engine.test.cjs input.test.cjs worlds.test.cjs music.test.cjs adventure.test.cjs renderer.test.cjs offline.test.cjs ranking.test.cjs ranking-planilha.test.cjs`.
2. Para arte/controles, confira no navegador em desktop e largura móvel, console, menus, proporção do Canvas, toque e som quando o ambiente permitir. Use recarga sem cache. Não trate rotas automáticas como prova da qualidade visual.
3. Execute `python3 build.py` e teste o HTML offline independente quando mudarem recursos ou empacotamento. Não gere ZIP sem pedido.
4. Atualize README/AGENTS se decisões, comandos ou limitações mudarem. Relate validações reais e limitações.
5. Faça commit local de cada mudança concluída com suíte verde. Só faça push quando pedirem. Remoto: `https://github.com/fraelmachado/aventuras-do-sanduba.git`, com branch de trabalho `origin/develop`.

`input.test.cjs` executa `game.js` em outro realm de `vm`: normalize arrays/objetos antes de `assert.deepEqual` estrito. `docs/sessao-de-teste.md` contém roteiro de observação. `assets/referencia-pelucia.png` parece referência pessoal, não é usada no jogo nem no ZIP; não a mova nem apague sem decisão do usuário.

## Ranking online (2026-12-10)

Pedido do usuário: ranking online, público e único, da aventura completa (cinco mundos), com apelido. Exceção aprovada à regra de não depender de rede: só o ranking usa rede; jogar continua offline. `server.py` (biblioteca padrão, SQLite) serve os arquivos e `GET/POST /api/ranking`; a pontuação é calculada no servidor (3600 + 30 × colecionáveis opcionais − segundos, máximo 25 itens). Em `game.js`, `run` só existe quando a aventura começa pelo jardim (`adventure(0)`); o tempo soma 1/120 s por passo de física. Na aventura completa, o resultado do vulcão pede o apelido ("Enviar ao ranking") antes de "Começar outra aventura". O servidor publica só a lista `PUBLIC` de `server.py` (página, estilo, scripts, favicon e HTML offline); documentos como este, testes, prompts e o banco nunca são servidos. Ao incluir um arquivo novo que o navegador precise, acrescente-o a `PUBLIC`. No HTML offline (`file:`), o fim da aventura não pede apelido. O envio ignora repetições enquanto a primeira requisição está em andamento. Hospedagem ainda não escolhida.

**GitHub Pages (2026-12-10):** o jogo é publicado em https://fraelmachado.github.io/aventuras-do-sanduba/, estático, sem `api/ranking`. Lá o ranking usa uma planilha do Google com Apps Script: `ranking-planilha.gs` (mesmas regras do `server.py`; instruções de publicação no cabeçalho do arquivo, testado em `ranking-planilha.test.cjs` com planilha falsa). Em `game.js`, a constante `RANKING_URL` guarda o endereço `/exec`; já aponta para o script publicado na planilha do usuário (implantação "aventuras-do-sanduba"; ao mudar o `.gs`, publique Nova versão na mesma implantação para manter a URL). Vazia, `api()` usa o `server.py` local como antes. Com ela preenchida, o POST vai sem `Content-Type` (pedido CORS simples, o Apps Script não responde a preflight) e uma resposta com `error` conta como falha. `RANKING_URL` não é lida do DOM: o teste a troca por substituição de texto no código-fonte.
