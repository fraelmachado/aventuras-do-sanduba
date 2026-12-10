/**
 * Ranking online do jogo pelo Google Planilhas (alternativa ao server.py para o GitHub Pages).
 *
 * Como publicar:
 *  1. Crie uma planilha em sheets.google.com (pode ficar vazia; a aba "ranking" é criada sozinha).
 *  2. Menu Extensões → Apps Script. Apague o código de exemplo e cole este arquivo inteiro.
 *  3. Clique em Implantar → Nova implantação → tipo "App da Web".
 *  4. Executar como: "Eu". Quem pode acessar: "Qualquer pessoa". Implantar (autorize o acesso quando pedir).
 *  5. Copie a URL que termina em /exec e cole na constante RANKING_URL do game.js.
 *  6. Execute `python3 build.py` e publique de novo. Se mudar este código, use Implantar → Gerenciar
 *     implantações → editar → Nova versão (a URL continua a mesma).
 *
 * As regras espelham o server.py: pontos = 3600 + 30 × itens − segundos, apelido de até 12 letras,
 * itens de 0 a 25, tempo de 60 s a 24 h. Empate: quem chegou primeiro fica acima.
 */
const BASE = 3600, ITEM_SECONDS = 30, MAX_ITEMS = 25;

function aba() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  let a = planilha.getSheetByName('ranking');
  if (!a) {
    a = planilha.insertSheet('ranking');
    a.appendRow(['name', 'items', 'seconds', 'score', 'at']);
  }
  return a;
}

function json(dados) {
  return ContentService.createTextOutput(JSON.stringify(dados)).setMimeType(ContentService.MimeType.JSON);
}

// Linhas sem o cabeçalho, no formato {name, items, seconds, score}, na ordem de chegada.
function linhas(a) {
  const n = a.getLastRow() - 1;
  if (n < 1) return [];
  return a.getRange(2, 1, n, 4).getValues().map(r => ({ name: r[0], items: r[1], seconds: r[2], score: r[3] }));
}

// ponytail: lê a aba inteira a cada pedido; serve para algumas centenas de linhas.
function top(rows) {
  return rows.map((r, i) => ({ r, i })).sort((x, y) => y.r.score - x.r.score || x.i - y.i).slice(0, 10).map(x => x.r);
}

function doGet() {
  return json({ top: top(linhas(aba())) });
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return json({ error: 'dados inválidos' }); }
  const name = Array.from(String(b.name == null ? '' : b.name).split(/\s+/).filter(Boolean).join(' ').replace(/^[=+\-@\s]+/, '')).slice(0, 12).join(''); // sem = + - @ no início: a planilha leria como fórmula
  const items = b.items, seconds = b.seconds;
  if (!name || !Number.isInteger(items) || items < 0 || items > MAX_ITEMS
      || typeof seconds !== 'number' || !isFinite(seconds) || seconds < 60 || seconds > 86400)
    return json({ error: 'dados inválidos' });
  const score = Math.max(0, Math.round(BASE + ITEM_SECONDS * items - seconds));
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const a = aba();
    a.appendRow([name, items, seconds, score, new Date()]);
    const rows = linhas(a);
    // a nova linha é a última: só conta quem tem mais pontos (empate fica abaixo de quem chegou antes)
    const rank = 1 + rows.slice(0, -1).filter(r => r.score >= score).length;
    return json({ rank, score, top: top(rows) });
  } finally {
    lock.releaseLock();
  }
}
