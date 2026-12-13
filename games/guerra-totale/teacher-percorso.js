// Pannello docente del percorso dopo la partita: avanzamento per tappa, tempi, risposte, voto e commento sulle risposte aperte, CSV.
// Il voto lo scrive il docente: nessun calcolo automatico. La griglia è solo un promemoria (docs/PERCORSO.md).
let content=null;
const GRID=[
 ['Concetti','0 assenti o sbagliati · 1 un concetto generico · 2 giusti, poco precisi · 3 giusti e usati al posto giusto'],
 ['Cause e conseguenze','0 solo fatti · 1 un perché accennato · 2 un collegamento chiaro · 3 una catena di almeno due passaggi'],
 ['Prove','0 nessun esempio · 1 un esempio vago · 2 un esempio concreto · 3 due o più esempi concreti e pertinenti']
];
const OPEN=['R1','R2','R3','R4'];
const minutes=s=>Math.round(s/60);
const safe=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
const show=v=>v===null||v===undefined?'':typeof v==='string'?v:JSON.stringify(v);
function download(name,lines){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+lines.join('\n')],{type:'text/csv'}));a.download=name;a.click();URL.revokeObjectURL(a.href);}

export async function percorsoPanel(s,parent,{api,el,btn,say,link}){
 content??=await fetch('percorso/it.json?v=p1').then(r=>r.json());
 const items=content.stages.flatMap(st=>st.items.map(i=>({...i,stage:st.id})));
 const box=el('details',null,parent);box.className='roster percorso-panel';
 el('summary','Percorso dopo la partita: risposte e voti',box);
 const body=el('div',null,box);
 box.ontoggle=()=>{if(box.open)draw().catch(e=>say(e.message,'error'));};
 async function draw(){
  body.textContent='';
  const {rows}=await api('answers',{id:s.id});
  el('p','Link per gli studenti: lo stesso codice del gioco. Il percorso usa l’ultima partita finita dello studente (salvata sul server); senza partita usa una partita di esempio.',body).className='hint';
  const l=el('a',link,body);l.href=link;l.className='link';
  const table=el('table',null,body);table.className='percorso-table';
  const h=el('tr',null,el('thead',null,table));for(const x of ['Studente','T1','T2','T3','T4','T5','Minuti','Soluzioni viste','Voti inseriti'])el('th',x,h);
  const tb=el('tbody',null,table);
  for(const p of rows){
   const r=el('tr',null,tb);el('th',p.alias,r);
   for(const st of content.stages){const g=p.stages[st.id],n=st.items.filter(i=>p.answers[i.id]).length;el('td',g?.done?'✓':n?n+'/'+st.items.length:'–',r);}
   el('td',String(minutes(Object.values(p.stages).reduce((a,g)=>a+g.seconds,0))),r);
   el('td',String(Object.values(p.answers).filter(a=>a.solutionSeen).length),r);
   el('td',OPEN.filter(id=>p.grades[id]?.grade).length+'/4',r);
  }
  const tools=el('div',null,body);tools.className='actions';
  btn('CSV per studente',()=>download('percorso-studenti-'+s.label.replace(/\W+/g,'-')+'.csv',[
   ['studente',...content.stages.map(st=>'tappa '+st.id),...content.stages.map(st=>'minuti tappa '+st.id),'soluzioni viste',...OPEN.flatMap(id=>[id+' testo',id+' voto',id+' commento']),'T5.3 testo'].map(safe).join(','),
   ...rows.map(p=>[p.alias,...content.stages.map(st=>p.stages[st.id]?.done?'completata':st.items.filter(i=>p.answers[i.id]).length+'/'+st.items.length),
    ...content.stages.map(st=>minutes(p.stages[st.id]?.seconds??0)),Object.values(p.answers).filter(a=>a.solutionSeen).length,
    ...OPEN.flatMap(id=>[show(p.answers[id]?.answer),p.grades[id]?.grade??'',p.grades[id]?.comment??'']),show(p.answers['T5.3']?.answer)].map(safe).join(','))]),tools);
  btn('CSV per risposta',()=>download('percorso-risposte-'+s.label.replace(/\W+/g,'-')+'.csv',[
   ['studente','tappa','domanda','tipo','risposta','giusta','tentativi','soluzione vista','voto','commento','salvata'].map(safe).join(','),
   ...rows.flatMap(p=>items.filter(i=>p.answers[i.id]).map(i=>{const a=p.answers[i.id];return [p.alias,i.stage,i.id,i.code,show(a.answer),a.correct===null||a.correct===undefined?'':a.correct?'sì':'no',a.attempts,a.solutionSeen?'sì':'no',p.grades[i.id]?.grade??'',p.grades[i.id]?.comment??'',a.at??''].map(safe).join(',');}))]),tools);
  const grid=el('details',null,body);el('summary','Griglia di riferimento (solo per te, non produce voti)',grid);
  const gl=el('ul',null,grid);for(const [k,v] of GRID)el('li',k+': '+v,gl);
  for(const p of rows){
   const d=el('details',null,body);d.className='student-answers';el('summary',p.alias+' · risposte aperte',d);
   for(const id of OPEN){
    const item=items.find(i=>i.id===id),sec=el('section',null,d);sec.className='open-answer';
    el('h4',id+' · '+item.prompt,sec);
    const text=String(p.answers[id]?.answer??'').trim();
    el('p',text||'(nessuna risposta)',sec).className=text?'answer-text':'hint';
    const f=el('div',null,sec);f.className='grade-form';
    const g=el('input',null,f);g.value=p.grades[id]?.grade??'';g.maxLength=12;g.placeholder='Voto';g.setAttribute('aria-label','Voto '+id+' '+p.alias);
    const c=el('textarea',null,f);c.value=p.grades[id]?.comment??'';c.maxLength=1500;c.rows=2;c.placeholder='Commento (lo studente lo vede)';c.setAttribute('aria-label','Commento '+id+' '+p.alias);
    btn('Salva',async()=>{await api('grade',{id:s.id,player:p.player,item:id,grade:g.value,comment:c.value});p.grades[id]={grade:g.value,comment:c.value};say('Salvato '+id+' di '+p.alias+'.');},f);
   }
   if(p.answers['T5.3']?.answer)el('p','Che cosa l’ha sorpreso: '+p.answers['T5.3'].answer,d).className='hint';
  }
 }
}
