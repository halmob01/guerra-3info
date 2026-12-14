// Pagina studente del percorso dopo la partita. Contenuti: percorso/it.json; logica: percorso-core.js; backend: supabase/guerra-percorso.sql.
// Domande chiuse formative (aiuti in tre gradini, nessun punteggio mostrato); risposte aperte salvate per il voto del docente.
import {request,join,code,ticket} from './classroom.js?v=rc14';
import {gameFrom,diary,personal,shuffle,check,closed} from './percorso-core.js?v=p1';

const root=document.querySelector('#percorso');
const STORE='guerra:percorso:'+code;
let C,L,identity=null,data=null,game=null,stageId=null,answers={},stages={},comments={},drafts={},pending={},status='';
const el=(tag,txt,parent=root,cls)=>{const e=document.createElement(tag);if(txt!==null&&txt!==undefined)e.textContent=txt;if(cls)e.className=cls;parent.append(e);return e;};
const btn=(txt,fn,parent,cls)=>{const b=el('button',txt,parent,cls);b.type='button';b.onclick=fn;return b;};
const rpc=(op,payload)=>request('/rest/v1/rpc/guerra_percorso_student',{p_op:op,p_data:{code,secret:identity.secret,...payload}});

// Salvataggi in coda: se la rete manca restano sul dispositivo e partono al salvataggio successivo.
function keepLocal(){try{localStorage.setItem(STORE,JSON.stringify({pending,drafts}));}catch{/* ignorato */}}
async function flush(){
 for(const [k,p] of Object.entries(pending)){
  try{await rpc(p.op,p.payload);delete pending[k];status='';}catch{status='Non riesco a salvare: controlla la rete. Le risposte restano su questo telefono.';}
 }
 keepLocal();const s=document.querySelector('.save-status');if(s)s.textContent=status;
}
function send(op,key,payload){pending[key]={op,payload};keepLocal();return flush();}
function saveAnswer(item,stage,rec){answers[item.id]=rec;return send('answer','a:'+item.id,{item:item.id,stage,answer:rec.answer,correct:rec.correct??null,attempts:rec.attempts??0,solutionSeen:Boolean(rec.solutionSeen)});}

// Tempo per tappa: si conta solo con la pagina visibile; incrementi inviati ogni minuto e all'uscita.
let since=null;
function tick(final=false){
 if(stageId===null||since===null)return;
 const now=Date.now(),secs=Math.min(900,Math.round((now-since)/1000));since=document.hidden?null:now;
 const done=isDone(stageId);
 if(secs>0||done)send('stage','s:'+stageId+':'+now,{stage:stageId,seconds:secs,done});
 if(final)since=null;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)tick(true);else if(stageId!==null)since=Date.now();});

const stageOf=id=>C.stages.find(s=>s.id===id);
const itemDone=item=>{const a=answers[item.id];if(!closed(item))return item.type==='open'?Boolean(item.optional||String(a?.answer??'').trim()):Boolean(a);return Boolean(a&&(a.correct||a.solutionSeen));};
const isDone=id=>stageOf(id).items.every(itemDone);
const optionText=(o)=>o.text;
const dilemmaText=c=>L['dilemma.'+c.dilemma+'.'+c.option]??c.option;
const actionText=id=>L['action.'+id]??id;

function render(){
 root.textContent='';document.querySelector('#title').textContent=C.title;
 if(!code){el('p','Apri il percorso dal link o dal QR che ti ha dato il docente, oppure accedi con codice e PIN.',root,'note');const a=el('a','Accedi con codice e PIN',root,'login-hint');a.href='accedi.html?dopo=percorso';return;}
 if(!identity)return joinForm();
 if(stageId===null)return home();
 stagePage(stageOf(stageId));
}
function joinForm(){
 const p=el('section',null,root,'card');
 el('h2','Entra nel percorso',p);
 el('p','Scrivi il codice che hai usato nel gioco.',p);
 const f=el('form',null,p,'join');const field=el('input',null,f);field.maxLength=24;field.required=true;field.autocomplete='off';field.setAttribute('aria-label','Il tuo codice');
 field.value=new URLSearchParams(location.search).get('codice')??'';if(ticket&&field.value)field.readOnly=true;
 const go=el('button','Entra',f,'primary');go.type='submit';const msg=el('p','',p,'note');msg.setAttribute('role','status');
 if(!ticket){const a=el('a','Hai un PIN? Accedi con codice e PIN',p,'login-hint');a.href='accedi.html?dopo=percorso';}
 f.onsubmit=async e=>{e.preventDefault();go.disabled=true;msg.textContent='Un momento…';
  try{identity=await join(field.value.trim());await load();render();}
  catch(err){go.disabled=false;msg.textContent=err.message==='session-unavailable'?'La classe è chiusa o scaduta.':err.message==='enrollment-paused'?'Ingresso sospeso dal docente.':'Non riesco a entrare: controlla il codice e la rete.';}};
}
async function load(){
 data=await rpc('load',{});
 answers=data.answers??{};comments=data.comments??{};
 stages=Object.fromEntries(Object.entries(data.stages??{}).map(([k,v])=>[Number(k),v]));
 try{const local=JSON.parse(localStorage.getItem(STORE)||'{}');pending=local.pending??{};drafts=local.drafts??{};}catch{pending={};drafts={};}
 for(const p of Object.values(pending))if(p.op==='answer')answers[p.payload.item]={answer:p.payload.answer,correct:p.payload.correct,attempts:p.payload.attempts,solutionSeen:p.payload.solutionSeen};
 game=gameFrom(data);flush();
}
function home(){
 el('p',C.intro,root,'lead');
 if(game.example)el('p',C.example,root,'note');
 const list=el('ol',null,root,'stages');
 for(const s of C.stages){
  const li=el('li',null,list,'stage-row'+(isDone(s.id)?' done':''));
  const done=s.items.filter(itemDone).length;
  el('strong','Tappa '+s.id+' · '+s.title,li);
  el('span',isDone(s.id)?'Completata':s.items.some(i=>answers[i.id])?'In corso: '+done+' di '+s.items.length:'Circa '+s.minutes+' minuti',li,'stage-state');
  btn(isDone(s.id)?'Rivedi':done?'Continua':'Comincia',()=>{stageId=s.id;since=Date.now();render();window.scrollTo(0,0);},li,'primary');
 }
 el('p',status,root,'save-status');
}
function stagePage(stage){
 btn('← Tutte le tappe',()=>{tick(true);stageId=null;render();},root,'quiet');
 el('h2','Tappa '+stage.id+' · '+stage.title,root);
 el('p',stage.intro,root,'lead');
 for(const item of stage.items){
  const box=el('section',null,root,'item');box.dataset.item=item.id;
  renderItem(item,stage,box);
  if(!itemDone(item))break; // la domanda successiva compare quando questa è conclusa
 }
 if(isDone(stage.id)){
  const end=el('section',null,root,'card end');el('p','Tappa completata.',end);
  const next=C.stages.find(s=>s.id===stage.id+1);
  if(next)btn('Vai alla tappa '+next.id,()=>{tick(true);stageId=next.id;since=Date.now();render();window.scrollTo(0,0);},end,'primary');
  else btn('Torna alle tappe',()=>{tick(true);stageId=null;render();},end,'primary');
  tick();
 }
 el('p',status,root,'save-status');
}

function renderItem(item,stage,box){
 if(item.type==='diary')return diaryView(item,stage,box);
 if(item.type==='documents')return documentsView(item,stage,box);
 if(item.type==='synthesis')return synthesisView(item,stage,box);
 if(item.type==='open')return openView(item,stage,box);
 return closedView(item,stage,box);
}
function readDone(item,stage,box,label='Ho letto, vado avanti'){
 if(answers[item.id])return;
 btn(label,()=>{saveAnswer(item,stage.id,{answer:'letto'});render();box.nextElementSibling?.scrollIntoView({block:'start'});},box,'primary');
}
function diaryView(item,stage,box){
 const d=diary(game.state);
 el('h3','Il tuo diario',box);
 const table=el('table',null,box,'diary');const head=el('tr',null,el('thead',null,table));
 for(const h of ['Anno','Consenso','Tensione','Cibo'])el('th',h,head);
 const body=el('tbody',null,table);
 for(const y of d.years){const r=el('tr',null,body);el('th',String(y.year),r);for(const k of ['consent','tension','food']){const c=el('td',null,r);el('span',String(y[k]),c);const bar=el('span',null,c,'bar '+k);bar.style.inlineSize=Math.min(100,y[k])+'%';}}
 el('p','Valori alla fine di ogni anno. La tensione più alta è il pericolo maggiore.',box,'note');
 el('h4','Le scelte che hai fatto',box);
 const ul=el('ul',null,box,'choices');for(const c of d.choices)el('li',c.year+' — '+dilemmaText(c),ul);
 const f=d.facts,facts=el('ul',null,box,'facts');
 el('li','Turni giocati: '+d.turns+(d.collapsed?' (la partita è finita con il crollo)':''),facts);
 el('li','Turni con il fronte non rifornito: '+f.frontShortTurns,facts);
 el('li','Turni con carenza di cibo: '+f.foodShortTurns,facts);
 el('li','Ordini che hai usato di più: '+f.topOrders.map(actionText).join(', '),facts);
 readDone(item,stage,box);
}
function documentText(id,parent,touch=null){
 const doc=C.documents[id],art=el('article',null,parent,'document');
 el('h4',doc.title,art);
 const p=el('p',null,art);
 doc.sentences.forEach((s,i)=>{
  if(touch){const b=btn(s,()=>touch.pick(i),p,'sentence');b.setAttribute('aria-pressed',String(touch.selected===i));}
  else el('span',s+' ',p);
 });
 const src=el('p',doc.source+' ',art,'source');if(doc.url){const a=el('a','Fonte',src);a.href=doc.url;a.target='_blank';a.rel='noopener';}
}
function documentsView(item,stage,box){for(const id of item.documents)documentText(id,box);readDone(item,stage,box);}
function synthesisView(item,stage,box){
 const s=C.synthesis;el('h3',s.title,box);el('p',s.intro,box);const ol=el('ol',null,box);for(const p of s.points)el('li',p,ol);el('p',s.outro,box,'note');
 readDone(item,stage,box,'Ho finito il percorso');
}
function openView(item,stage,box){
 el('p',item.prompt,box,'prompt');
 if(item.help)el('p',item.help,box,'note');
 const area=el('textarea',null,box);area.rows=item.lines??6;area.maxLength=4000;area.setAttribute('aria-label',item.prompt);
 area.value=drafts[item.id]??answers[item.id]?.answer??'';
 const state=el('p','',box,'note');state.setAttribute('aria-live','polite');
 let wait;const store=()=>{clearTimeout(wait);drafts[item.id]=area.value;keepLocal();wait=setTimeout(async()=>{await saveAnswer(item,stage.id,{answer:area.value});state.textContent=status||'Salvato.';},1200);};
 area.oninput=store;
 const done=el('div',null,box,'actions');
 btn(itemDone(item)?'Salva':'Salva e continua',()=>{clearTimeout(wait);if(!area.value.trim()&&!item.optional){state.textContent='Scrivi la tua risposta prima di continuare.';return;}saveAnswer(item,stage.id,{answer:area.value});render();},done,'primary');
 if(comments[item.id]){const c=el('aside',null,box,'comment');el('strong','Commento del docente: ',c);el('span',comments[item.id],c);}
}

// Domande chiuse: risposta, controllo, aiuti FB-1 e FB-2, soluzione al terzo errore o a richiesta (registrata come vista).
const responses={};
function closedView(item,stage,box){
 const key=identity.secret+':'+item.id,built=item.type.startsWith('p-')?personal(item,game.state,key):null;
 if(item.type.startsWith('p-')&&!built){el('p','Questa domanda non si può fare con la tua partita: passa alla successiva.',box,'note');if(!answers[item.id])btn('Avanti',()=>{saveAnswer(item,stage.id,{answer:null,correct:null,solutionSeen:true});render();},box,'primary');return;}
 const rec=answers[item.id]??{attempts:0};
 const finished=Boolean(rec.correct||rec.solutionSeen);
 let prompt=item.prompt;
 if(item.type==='p-predict')prompt=prompt.replace('{chosen}',built.chosen.map(actionText).map(x=>'«'+x+'»').join(' e ')).replace('{alternative}',built.alternative.map(actionText).join('» e «'));
 el('p',prompt,box,'prompt');
 if(responses[item.id]===undefined)responses[item.id]=finished?rec.answer:(item.type==='sort'||item.type==='error'?{}:item.type==='chain'||item.type==='p-order'?[]:null);
 const r=responses[item.id],redraw=()=>render();
 const area=el('div',null,box,'answer-area');
 if(['choice','p-peak','p-front','p-predict'].includes(item.type)){
  const opts=built?.options??item.options;
  const shown=item.fixedOrder||item.type==='p-front'||item.type==='p-peak'?opts:shuffle(opts,key);
  for(const o of shown){const b=btn(optionText(o),()=>{if(!finished){responses[item.id]=o.id;redraw();}},area,'choice');b.setAttribute('aria-pressed',String(r===o.id));b.disabled=finished&&r!==o.id;}
 }else if(item.type==='touch'){
  documentText(item.document,area,{selected:r,pick:i=>{if(!finished){responses[item.id]=i;redraw();}}});
 }else if(item.type==='sort'){
  for(const c of shuffle(item.cards,key)){
   const row=el('div',null,area,'sort-row');el('span',c.text,row,'card-text');const g=el('div',null,row,'groups');
   for(const grp of item.groups){const b=btn(grp.text,()=>{if(!finished){responses[item.id]={...responses[item.id],[c.id]:grp.id};redraw();}},g,'group');b.setAttribute('aria-pressed',String(r?.[c.id]===grp.id));}
  }
 }else if(item.type==='chain'||item.type==='p-order'){
  const cards=built?.cards??item.tiles,label=c=>c.text??dilemmaText(c);
  const seq=el('ol',null,area,'sequence');
  for(const id of r){const c=cards.find(x=>x.id===id);const li=el('li',null,seq);btn(label(c)+' ×',()=>{if(!finished){responses[item.id]=r.filter(x=>x!==id);redraw();}},li,'tile chosen');}
  if(!r.length)el('li','Tocca le carte qui sotto nell’ordine giusto.',seq,'placeholder');
  const pool=el('div',null,area,'pool');
  for(const c of (item.type==='chain'?shuffle(cards,key):cards).filter(c=>!r.includes(c.id)))btn(label(c),()=>{if(!finished){responses[item.id]=[...r,c.id];redraw();}},pool,'tile');
 }else if(item.type==='error'){
  const line=el('p',null,area,'segments');
  for(const s of item.segments){const b=btn(s.text,()=>{if(!finished){responses[item.id]={segment:s.id};redraw();}},line,'segment');b.setAttribute('aria-pressed',String(r?.segment===s.id));}
  if(r?.segment){el('p','Scegli la correzione:',area,'note');for(const o of shuffle(item.options,key)){const b=btn(o.text,()=>{if(!finished){responses[item.id]={...r,option:o.id};redraw();}},area,'choice');b.setAttribute('aria-pressed',String(r.option===o.id));}}
 }
 const fb=el('div',null,box,'feedback');fb.setAttribute('aria-live','polite');
 const complete=item.type==='sort'?item.cards.every(c=>r?.[c.id]):item.type==='error'?Boolean(r?.segment&&r?.option):item.type==='chain'?r.length===item.answer.length:item.type==='p-order'?r.length===built.answer.length:r!==null&&r!==undefined;
 if(finished){
  el('p',rec.correct?'Giusto.':'Ecco la soluzione.',fb,rec.correct?'good':'shown');
  if(rec.solutionSeen&&!rec.correct)el('p',solutionText(item,built),fb);
  el('p',item.why,fb);
  if(item.type==='p-predict')simulation(built,fb);
  return;
 }
 if(rec.attempts>=1)el('p',rec.attempts>=2?item.fb2:item.fb1,fb,'hint');
 const actions=el('div',null,box,'actions');
 const go=btn('Controlla',()=>{
  const ok=check(item,built,responses[item.id]),attempts=(rec.attempts??0)+1;
  saveAnswer(item,stage.id,{answer:responses[item.id],correct:ok,attempts,solutionSeen:!ok&&attempts>=3});render();
 },actions,'primary');go.disabled=!complete;
 if(rec.attempts>=1)btn('Mostra la soluzione',()=>{responses[item.id]=item.type==='p-order'||item.type==='chain'?[...(built?.answer??item.answer)]:responses[item.id];saveAnswer(item,stage.id,{answer:responses[item.id],correct:false,attempts:rec.attempts,solutionSeen:true});render();},actions,'quiet');
}
function solutionText(item,built){
 const ans=built?.answer??item.answer;
 if(['choice','p-peak','p-front','p-predict'].includes(item.type))return 'Risposta giusta: '+(built?.options??item.options).find(o=>o.id===ans).text+'.';
 if(item.type==='touch')return 'La frase giusta: «'+C.documents[item.document].sentences[item.answer]+'»';
 if(item.type==='sort')return item.cards.map(c=>c.text+' → '+item.groups.find(g=>g.id===c.group).text).join('; ')+'.';
 if(item.type==='chain')return ans.map(id=>item.tiles.find(t=>t.id===id).text).join(' → ')+'.';
 if(item.type==='p-order')return ans.map(id=>dilemmaText(built.cards.find(c=>c.id===id))).join(' → ')+'.';
 if(item.type==='error')return 'La parte sbagliata è «'+item.segments.find(s=>s.id===item.wrong).text+'»: la correzione è «'+item.options.find(o=>o.id===item.answer).text+'».';
 return '';
}
function simulation(b,parent){
 const t=el('table',null,parent,'sim');const h=el('tr',null,t);for(const x of ['','Cibo alla fine del turno','Lavoratori nei campi','Lavoratori nelle fabbriche'])el('th',x,h);
 for(const [name,v] of [['La tua scelta',b.mine],['L’altra scelta',b.other]]){const r=el('tr',null,t);el('th',name,r);for(const k of ['food','farm','industry'])el('td',String(v[k]),r);}
}

(async()=>{
 [C,L]=await Promise.all(['percorso/it.json?v=p1','locales/it.json?v=p1'].map(u=>fetch(u).then(r=>r.json())));
 render();
 setInterval(()=>{if(stageId!==null&&!document.hidden)tick();},60000);
})();
