#!/usr/bin/env python3
"""Serve o jogo e o ranking online da aventura completa. Só biblioteca padrão: SQLite num arquivo.

    PORT=8767 HOST=0.0.0.0 RANKING_DB=/dados/ranking.db python3 server.py
"""
import json, os, sqlite3, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote, unquote

ROOT = Path(__file__).resolve().parent
MAX_ITEMS = 25      # 5 colecionáveis opcionais em cada um dos 5 mundos (o item especial é obrigatório e não conta)
ITEM_SECONDS = 30   # cada item vale 30 segundos
# Só o que o navegador precisa para jogar. Documentos, testes, prompts e o próprio servidor ficam de fora.
PUBLIC = {'index.html', 'style.css', 'favicon.ico', 'Sanduba nas Nuvens.html', 'assets.js', 'lava.js',
          'eruption-art.js', 'renderer.js', 'worlds.js', 'engine.js', 'music.js', 'game.js'}
BASE = 3600         # ponytail: base só para os pontos não ficarem negativos; não muda a ordem

lock = threading.Lock()
db = sqlite3.connect(os.environ.get('RANKING_DB', ROOT / 'ranking.db'), check_same_thread=False)
db.execute('create table if not exists ranking(id integer primary key, name text not null, items integer not null,'
           ' seconds real not null, score integer not null, at text default current_timestamp)')


def score(items, seconds):
    return max(0, round(BASE + ITEM_SECONDS * items - seconds))


def entry(body):
    name = ' '.join(str(body.get('name', '')).split())[:12]
    items, seconds = body.get('items'), body.get('seconds')
    if not name or type(items) is not int or not 0 <= items <= MAX_ITEMS:
        raise ValueError
    if type(seconds) not in (int, float) or not 60 <= seconds <= 86400:
        raise ValueError
    return name, items, float(seconds)


def top():
    rows = db.execute('select name, items, seconds, score from ranking order by score desc, id limit 10')
    return [dict(zip(('name', 'items', 'seconds', 'score'), r)) for r in rows]


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(ROOT), **k)

    def json(self, code, data):
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_head(self):
        path = unquote(self.path.split('?')[0])
        if path == '/api/ranking':
            with lock:
                return self.json(200, {'top': top()})
        name = path.lstrip('/') or 'index.html'
        if name not in PUBLIC:
            return self.send_error(404)
        self.path = '/' + quote(name)
        return super().send_head()

    def do_POST(self):
        if self.path != '/api/ranking':
            return self.send_error(404)
        try:
            size = int(self.headers.get('Content-Length', 0))
            if size > 1000:
                raise ValueError
            name, items, seconds = entry(json.loads(self.rfile.read(size)))
        except Exception:
            return self.json(400, {'erro': 'dados inválidos'})
        points = score(items, seconds)
        # ponytail: sem anti-trapaça nem filtro de palavrões; o envio vem do navegador e pode ser forjado.
        with lock:
            new = db.execute('insert into ranking(name, items, seconds, score) values (?,?,?,?)',
                             (name, items, seconds, points)).lastrowid
            db.commit()
            rank = db.execute('select count(*) from ranking where score > ? or (score = ? and id < ?)',
                              (points, points, new)).fetchone()[0] + 1
            self.json(201, {'rank': rank, 'score': points, 'top': top()})


if __name__ == '__main__':
    host, port = os.environ.get('HOST', '127.0.0.1'), int(os.environ.get('PORT', 8767))
    print(f'As aventuras do Sanduba em http://{host}:{port}/index.html')
    ThreadingHTTPServer((host, port), Handler).serve_forever()
