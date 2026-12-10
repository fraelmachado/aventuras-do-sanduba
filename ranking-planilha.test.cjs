const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');

// Planilha falsa: só o que ranking-planilha.gs usa. `rows` inclui o cabeçalho (linha 1).
function load(){
  const rows=[];let sheet=null;
  const aba={getLastRow:()=>rows.length,appendRow(r){rows.push(r);},getRange:(row,col,n)=>({getValues:()=>rows.slice(row-1,row-1+n)})};
  const ctx={SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:()=>sheet,insertSheet(n){assert.equal(n,'ranking');sheet=aba;return aba;}})},
    ContentService:{MimeType:{JSON:'json'},createTextOutput:t=>({setMimeType:()=>JSON.parse(t)})},
    LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'ranking-planilha.gs'),'utf8'),ctx);
  const plain=o=>JSON.parse(JSON.stringify(o)); // objetos do outro realm
  const post=b=>plain(ctx.doPost({postData:{contents:typeof b==='string'?b:JSON.stringify(b)}}));
  return {rows,post,get:()=>plain(ctx.doGet())};
}

test('planilha: mesmas regras do server.py (nome, itens, tempo, pontos, empate)',()=>{
  const p=load();
  assert.deepEqual(p.get(),{top:[]});assert.equal(p.rows[0].join(),'name,items,seconds,score,at');
  let r=p.post({name:'  Bia   Lima  ',items:20,seconds:900});
  assert.deepEqual([r.rank,r.score],[1,3300]);assert.equal(p.rows[1][0],'Bia Lima');
  r=p.post({name:'Leo',items:10,seconds:600});assert.deepEqual([r.rank,r.score],[2,3300]); // empate: o primeiro fica acima
  r=p.post({name:'Nina rapidinha demais',items:23,seconds:300});assert.equal(r.rank,1);
  assert.deepEqual(r.top.map(e=>e.name),['Nina rapidin','Bia Lima','Leo']);
  assert.equal(p.post({name:'x',items:25,seconds:86400}).score,0); // nunca negativa
  assert.equal(p.post({name:'=HYPERLINK(1)',items:0,seconds:86400}).top.some(e=>/^=/.test(e.name)),false); // sem fórmula na planilha
  assert.deepEqual(p.get().top.map(e=>e.name).slice(0,3),['Nina rapidin','Bia Lima','Leo']);
  const n=p.rows.length;
  for(const bad of [{name:'',items:1,seconds:100},{name:'   ',items:1,seconds:100},{name:'x',items:26,seconds:100},{name:'x',items:-1,seconds:100},
    {name:'x',items:1.5,seconds:100},{name:'x',items:true,seconds:100},{name:'x',items:1,seconds:59},{name:'x',items:1,seconds:86401},{name:'x',items:1,seconds:'100'},'não é json'])
    assert.equal(p.post(bad).error,'dados inválidos',JSON.stringify(bad));
  assert.equal(p.rows.length,n);
});

test('planilha: lista só os dez melhores',()=>{
  const p=load();for(let i=0;i<12;i++)p.post({name:'J'+i,items:i,seconds:100+i});
  const top=p.get().top;assert.equal(top.length,10);assert.equal(top[0].name,'J11');
});
