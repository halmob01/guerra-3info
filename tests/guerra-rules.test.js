// Regole versionate: le partite salvate prima degli imprevisti (regole 1) devono rigiocare identiche.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {start,current,available,advance,preview,repeated,events,rulesOf} from '../games/guerra-totale/campaign.js';
const fixture=JSON.parse(readFileSync(new URL('./fixtures/guerra-rules1.json',import.meta.url)));
const it=JSON.parse(readFileSync(new URL('../games/guerra-totale/locales/it.json',import.meta.url)));

test('salvataggi registrati con le regole 1 danno lo stesso stato',()=>{
 for(const x of fixture){
  let s=start(x.seed,1);for(const c of x.commands)s=advance(s,c.ids,c.decision);
  assert.deepEqual({economy:s.economy,alarm:s.alarm,collapsed:s.collapsed,index:s.index},{economy:x.economy,alarm:x.alarm,collapsed:x.collapsed,index:x.index});
 }
});
test('stato senza campo rules equivale alle regole 1',()=>{
 const {rules,...old}=start(3,1);assert.equal(rulesOf(old),1);
 assert.equal(current({...old,index:1}).dilemma,null);
});
test('regole 2: un imprevisto in ogni turno senza dilemma storico, mai ripetuto, testi presenti',()=>{
 for(const seed of [1,2,3,4,5,6,7,8]){
  let s=start(seed);const seen=[];
  while(current(s)){
   const t=current(s);assert.ok(t.dilemma,'turno '+s.index+' senza scelta');
   if(t.dilemma.kind==='event')seen.push(t.dilemma.id);
   const a=available(s).map(x=>x.id),ids=a.includes('maintenance')?['balanced','maintenance']:['balanced','tax'];
   s=advance(s,ids,t.dilemma.options[seed%2].id);
  }
  assert.equal(new Set(seen).size,seen.length);
 }
 for(const e of events){assert.ok(it['dilemma.'+e.id]);for(const o of e.options){assert.ok(it['dilemma.'+e.id+'.'+o.id]);assert.ok(it['dilemma.desc.'+e.id+'.'+o.id]);}}
});
test('le sequenze di imprevisti variano con il seed',()=>{
 const seq=seed=>{let s=start(seed);const out=[];for(let i=0;i<6&&current(s);i++){const d=current(s).dilemma;out.push(d?.id);s=advance(s,['balanced','tax'],d?.options[0].id??null);}return out.join();};
 assert.ok(new Set(Array.from({length:20},(_,i)=>seq(i+1))).size>=5);
});
test('ordine ripetuto: segnalato e meno efficace sulla tensione, costo invariato',()=>{
 let s=start(9);const d=()=>current(s).dilemma?.options[0].id??null;
 while(current(s).level<3)s=advance(s,current(s).level?['farm-first','civil']:['farm-first','loan'],d());
 assert.equal(s.collapsed,false);
 s=advance(s,['wages','balanced'],d());
 assert.equal(repeated(s,'wages'),true);assert.equal(repeated(s,'loan'),false);
 const r2=preview(s,['wages','loan'],d()).result,fresh={...s,history:[...s.history.slice(0,-1),{...s.history.at(-1),ids:['balanced','tax']}]},r1=preview(fresh,['wages','loan'],d()).result;
 assert.equal(r2.ledger.cash.out,r1.ledger.cash.out);
 assert.ok(r2.state.tension>r1.state.tension);assert.equal(repeated(fresh,'wages'),false);
 assert.equal(repeated({...s,rules:1},'wages'),false);
});
