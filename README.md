# As aventuras do Sanduba

Jogo ilustrado em HTML5, CSS e JavaScript puros para uma criança de 10 anos. O porquinho de pelúcia Sanduba atravessa cinco mundos. O jogo roda offline, sem frameworks, pacotes ou serviços de rede.

## Jogar

Abra `Sanduba nas Nuvens.html` no navegador. O nome do arquivo foi mantido para preservar acessos existentes; o título apresentado ao jogador é **As aventuras do Sanduba**. Esse arquivo inclui o código e todas as imagens. Para desenvolvimento, sirva esta pasta com `python3 -m http.server 8767 --bind 127.0.0.1` e abra `http://127.0.0.1:8767/index.html`. Use recarga sem cache após mudar scripts.

O Jardim dos Pulos fica disponível desde o início. Cada fase seguinte é desbloqueada ao concluir a anterior com seu item especial. Os cinco cartões permanecem visíveis; um cartão bloqueado explica o requisito ao receber foco ou ser ativado. Vitórias e melhores resultados persistem no navegador quando `localStorage` está disponível.

## Mundos e controles

| Mundo | Caminho | Item exigido |
| --- | --- | --- |
| Jardim dos Pulos | Saltos variáveis, folhas móveis, cogumelo e nuvens que somem | Flor Dourada |
| Nuvens de Algodão | Guarda-chuva, vãos largos, correntes e ilhas elevadas | Gota de Nuvem |
| Céu Estrelado | Sinos, pontes temporárias, ventos e guarda-chuva | Luazinha |
| Recife dos Abraços | Nado, bolhas, algas, animais e correntes até o arco de coral | Pérola-Coração |
| Vulcão das Brasas | Pedras de basalto flutuantes, salto variável e lava que cai com aviso | Frasco de Lava (é a chegada) |

Setas ou A/D movem Sanduba. ↑ (ou Espaço/W) serve para pular e subir; no toque, use o botão com ↑. No jardim, um toque dá um salto curto e segurar dá um salto alto. Nas nuvens e estrelas, segurar ↑ durante a queda abre o guarda-chuva; soltar fecha. No recife, esquerda/direita nadam, segurar ↑ sobe e soltar desce devagar. O sprite subaquático alterna dois quadros com batidas de bracinhos e perninhas; a animação congela na pausa. No recife o botão de toque se chama **Subir**. Esc ou Ⅱ pausa. O jogo também pausa ao perder foco.

Cada mundo tem três trechos e cinco colecionáveis comuns: estrelas nos três primeiros, conchas no recife e foguinhos no vulcão. Uma fica em desvio opcional. Bandeirinhas e boias são checkpoints. Tentativas ilimitadas e nenhum cronômetro de oxigênio. Peixes e águas-vivas têm artes ilustradas mais detalhadas e seguem movimentos previsíveis; contato leva Sanduba à última boia, com breve invulnerabilidade e sem perder itens coletados. As correntes ascendentes permitem descer ao soltar ↑. O snorkel já está vestido ao entrar no recife. Não há combate nem guarda-chuva subaquático.

O item especial de cada fase aparece antes da chegada. Chegar sem ele mostra uma dica gentil e um botão acessível para voltar a um ponto seguro antes do item, preservando o que já foi coletado. Também é possível voltar nadando ou pelo caminho. Depois da chegada, Sanduba comemora com as patinhas e manda um beijinho que vira coração. No recife, o coração aparece numa bolha. Após as fases 1–4, o resultado oferece a próxima fase; após o vulcão, mostra o fim da aventura.

O botão ♫ liga a música e os efeitos; o som começa desligado. As cinco trilhas originais são sintetizadas com Web Audio, sem downloads. Pausa, ajuda, resultado e menu silenciam a trilha. O contexto de áudio é criado apenas após um gesto do jogador.

## Progresso e compatibilidade

A chave atual de `localStorage` é `sanduba-nas-nuvens`; a antiga `pudim-nas-nuvens` é lida como reserva. Cada mundo guarda `{stars,item,complete}`. Um save antigo com `bow:true` é migrado para `item:true,complete:true`, preservando estrelas e o desbloqueio. O melhor número de colecionáveis e uma vitória anterior nunca regridem. Sem `localStorage`, a partida continua normalmente.

## Estrutura

- `engine.js`: física independente do DOM, fase 1, nado, itens, checkpoints e chegada.
- `worlds.js`: descrição das fases 2–5, ventos, sinos, correntes e animais.
- `renderer.js`: Canvas, câmera, sprites, cenários e comemoração.
- `game.js`: entrada, interface, progresso, som e loop fixo de 1/120 s.
- `music.js`: cinco trilhas originais em Web Audio.
- `lava.js` e `eruption-art.js`: erupções determinísticas do vulcão (física) e a arte que as acompanha.
- `assets/`: artes fonte e prompts. O atlas `sanduba-poses.png` é a referência da cor da pelúcia.
- `build.py`: gera `assets.js` e `Sanduba nas Nuvens.html`; não edite os gerados diretamente.

## Testar e gerar

É necessário Node.js, Python 3 e `cwebp` para gerar o HTML. Não há dependências npm.

```sh
node --test engine.test.cjs input.test.cjs worlds.test.cjs music.test.cjs adventure.test.cjs renderer.test.cjs offline.test.cjs ranking.test.cjs ranking-planilha.test.cjs
python3 build.py
```

O HTML offline deve ficar abaixo de 4 MB; o gerador aborta caso ultrapasse. `python3 build.py --volcano-preview Vulcao-das-Brasas.html` também gera uma versão que abre direto no vulcão. `python3 build.py --zip ./Sanduba-nas-Nuvens.zip` gera um ZIP opcional com apenas o HTML e `LEIA-ME.md`. O ZIP não é necessário para desenvolvimento.

A física e os percursos automatizados verificam 30/60/120 FPS, mas não substituem uma sessão de diversão com a criança nem uma conferência visual em desktop e celular. `docs/sessao-de-teste.md` contém um roteiro de observação. Quedas, saídas da água e acertos de lava são registrados como `console.info('queda', {mundo,trecho,x})`; esbarrões em animais retornam à boia sem entrar no registro de quedas.

`assets/referencia-pelucia.png` é uma referência pessoal, não entra no jogo nem no ZIP. A touquinha e a pose de dormir de versões antigas também não são incorporadas ao HTML atual.

## Vulcão das Brasas (mundo 5)

O quinto cartão é desbloqueado ao concluir o recife. As dezesseis pedras formam três trechos com bandeirinhas. Sete oscilam e carregam o personagem. Use o salto variável para atravessar; não há guarda-chuva. Um dos cinco foguinhos fica acima da segunda bandeirinha. O frasco com lava é o item especial e a própria chegada: a conclusão acontece ao tocá-lo, mesmo sem coletar foguinhos, e encerra a aventura. O cartão guarda a melhor contagem.

A cratera lança lava sobre as pedras da trilha. A marca aparece 1,05 s antes do disparo, e a bola leva 1,25 s para chegar. A trajetória é fixada ao surgir o aviso. A dificuldade cresce por trecho: no primeiro, só duas pedras recebem lava; a partir do segundo, qualquer pedra sem bandeirinha pode ser alvo; no terceiro, o intervalo entre erupções cai de 1,15 s para 0,6 s. O aviso tem um anel grosso e um marcador "!" acima da pedra, a bola tem contorno creme e o céu escurece levemente durante cada erupção. Contato com a bola ou o centro do impacto devolve Sanduba à última bandeirinha e preserva os foguinhos. As bandeiras são refúgios seguros.

## Ranking online

`server.py` serve o jogo e o ranking (Python puro, SQLite em `ranking.db`, fora do git):

```sh
PORT=8767 HOST=0.0.0.0 RANKING_DB=/caminho/ranking.db python3 server.py
```

Só entra no ranking a aventura completa: começar pelo jardim (botão inicial ou cartão 01) e passar pelos cinco mundos em sequência até o vulcão. Pontos = 3600 + 30 × itens − segundos. Contam os colecionáveis opcionais (estrelas, conchas e foguinhos, até 25); o item especial de cada mundo é obrigatório e não muda a pontuação. O tempo conta só a física em jogo: pausas, janelas e a animação de descanso ficam de fora. Repetir uma fase no meio da aventura substitui os itens dela e soma o tempo. Ao pegar o frasco com lava, o jogador digita um apelido de até 12 letras. O ranking é público e único; o botão 🏆 na tela inicial mostra os dez primeiros. No HTML offline (aberto como arquivo), a aventura termina com o final normal, sem pedir apelido. Servido pelo `server.py` mas sem conseguir enviar, o jogo avisa e o jogador pode tentar de novo ou voltar ao início. O servidor publica só os arquivos do jogo (`PUBLIC` em `server.py`); documentos, testes, prompts e o banco ficam inacessíveis.

### Ranking no GitHub Pages (planilha do Google)

O Pages é estático e não tem `api/ranking`. Lá o ranking usa uma planilha do Google com um Apps Script (`ranking-planilha.gs`, com as mesmas regras do `server.py`). Passo a passo no cabeçalho do arquivo: criar a planilha, colar o script em Extensões → Apps Script, implantar como App da Web (executar como "Eu", acesso "Qualquer pessoa") e colar a URL `/exec` na constante `RANKING_URL` do `game.js`; depois `python3 build.py` e publicar. A `RANKING_URL` já aponta para a planilha publicada; vazia, o jogo usa o `server.py` local.

Limitações aceitas: sem anti-trapaça (o navegador envia itens e tempo) e sem filtro de apelidos.
