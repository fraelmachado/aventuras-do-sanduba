const test=require('node:test'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');

test('servidor guarda o ranking, ordena por pontos e recusa dados inválidos',async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ranking-')),port=String(20000+Math.floor(Math.random()*20000));
  const server=spawn('python3',['-u',path.join(__dirname,'server.py')],{env:{...process.env,PORT:port,RANKING_DB:path.join(dir,'r.db')},stdio:['ignore','pipe','inherit']});
  t.after(()=>{server.kill();fs.rmSync(dir,{recursive:true,force:true});});
  await new Promise(ok=>server.stdout.once('data',ok));
  const url=`http://127.0.0.1:${port}/api/ranking`;
  const post=body=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});

  // 20 itens em 15 min = 3600+600-900 = 3300; 10 itens em 10 min = 3600+300-600 = 3300 (empate: chegou antes fica acima)
  let r=await(await post({name:'  Bia  ',items:20,seconds:900})).json();
  assert.deepEqual([r.rank,r.score],[1,3300]);
  r=await(await post({name:'Leo',items:10,seconds:600})).json();
  assert.deepEqual([r.rank,r.score],[2,3300]);
  r=await(await post({name:'Nina rapidinha demais',items:23,seconds:300})).json();
  assert.equal(r.rank,1);
  assert.deepEqual(r.top.map(e=>e.name),['Nina rapidin','Bia','Leo']);

  for(const bad of [{name:'',items:1,seconds:100},{name:'x',items:26,seconds:100},{name:'x',items:true,seconds:100},{name:'x',items:1,seconds:5}])
    assert.equal((await post(bad)).status,400);
  assert.equal((await fetch(url)).status,200);
  assert.equal((await(await fetch(url)).json()).top.length,3);
  for(const hidden of ['.git/HEAD','AGENTS.md','docs/sessao-de-teste.md','server.py','r.db','assets/PROMPTS.md','../etc/passwd'])
    assert.equal((await fetch(`http://127.0.0.1:${port}/${hidden}`)).status,404,hidden);
  assert.equal((await fetch(`http://127.0.0.1:${port}/`)).status,200);
  assert.equal((await fetch(`http://127.0.0.1:${port}/Sanduba%20nas%20Nuvens.html`)).status,200);
  assert.equal((await fetch(`http://127.0.0.1:${port}/index.html`)).status,200);
});
