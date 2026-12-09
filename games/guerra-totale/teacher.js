import {request,rpc} from './classroom.js';

// Pannello docente: classi, studenti salvati nel database con QR personale, progressi.
// Operazioni add-players ed extend: supabase/guerra-classroom-roster.sql.
// Il backend (supabase/guerra-classroom.sql) restituisce le sessioni con i campi id, label, code, expires, closed, enrollmentOpen.
let token,justCreated=null,openAdd=null;
const $=id=>document.getElementById(id);
const status=$('status');
const ERRORS={
 'unauthorized':'Account non abilitato come docente, oppure accesso scaduto: esci e rientra.',
 'invalid-session':'Dati della classe non validi: controlla il nome.',
 'session-unavailable':'Classe chiusa o scaduta.',
 'close-first':'Chiudi la classe prima di eliminarla.',
 'invalid-alias':'Codice studente non valido: da 1 a 24 caratteri.',
 'invalid-players':'Elenco studenti non valido: da 1 a 60 codici.',
 'class-full':'La classe ha già 60 studenti.',
 'invalid-operation':'Il database non è aggiornato: va applicata la migrazione supabase/guerra-classroom-roster.sql.',
 'Invalid login credentials':'Email o password non corrette.',
 'Email not confirmed':'Email non ancora confermata: apri il messaggio ricevuto e poi accedi.'
};
const say=msg=>{status.textContent=ERRORS[msg]??msg;};
function el(tag,txt,parent){const e=document.createElement(tag);if(txt!==null&&txt!==undefined)e.textContent=txt;parent?.append(e);return e;}
function btn(txt,fn,parent,cls){const b=el('button',txt,parent);b.type='button';if(cls)b.className=cls;b.onclick=()=>Promise.resolve(fn()).catch(e=>say(e.message));return b;}
function qr(link,label,parent,cell=4){
 const q=globalThis.qrcode(0,'M');q.addData(link);q.make();
 const box=el('div',null,parent);box.className='qr';box.innerHTML=q.createSvgTag(cell,8);
 const svg=box.querySelector('svg');svg.setAttribute('role','img');svg.setAttribute('aria-label',label);svg.removeAttribute('width');svg.removeAttribute('height');
 return box;
}
const fields=s=>({closed:s.closed??s.closed_at??null,expires:s.expires??s.expires_at,open:s.enrollmentOpen??s.enrollment_open??true});
const isLive=s=>{const f=fields(s);return !f.closed&&Date.parse(f.expires)>Date.now();};
// Link della classe; per uno studente creato dal docente aggiunge codice e chiave personale (entra senza digitare nulla).
const classLink=(code,p)=>{const u=new URL('./',location.href);u.searchParams.set('classe',code);if(p){u.searchParams.set('codice',p.alias);if(p.ticket)u.searchParams.set('chiave',p.ticket);}return u.href;};
const date=v=>new Date(v).toLocaleString('it-IT',{day:'numeric',month:'long',year:'numeric'});
const STATUS={joined:'non ha ancora giocato',playing:'in gioco',interrupted:'interrotto',ended:'finito'};
function parseCodes(text){
 const codes=[...new Set(String(text).split('\n').map(x=>x.trim()).filter(Boolean))];
 const bad=codes.filter(c=>c.length>24||/[\u0000-\u001f]/.test(c));
 if(bad.length)throw Error('Codici troppo lunghi (massimo 24 caratteri): '+bad.join(', '));
 if(codes.length>60)throw Error('Al massimo 60 studenti per classe.');
 return codes;
}
const prefixOf=label=>String(label).trim().split(/\s+/)[0].replace(/[^\p{L}\p{N}]/gu,'').slice(0,6).toUpperCase();
const series=(prefix,n,from=1)=>Array.from({length:Math.max(1,Math.min(60,Number(n)||1))},(_,i)=>(prefix.trim()||'S')+'-'+String(i+from).padStart(2,'0')).join('\n');

async function refresh(){
 const {sessions}=await rpc('teacher','list',{},token);
 const box=$('sessions');box.replaceChildren();
 if(!sessions.length)el('p','Nessuna classe: creane una qui sopra.',box).className='empty';
 for(const s of sessions)await session(s,box);
}

async function session(s,parent){
 const f=fields(s),live=isLive(s),row=el('section',null,parent);row.className='session'+(live?'':' is-closed');
 el('h3',s.label,row);
 el('p',live?(f.open?'Attiva':'Attiva, nuove iscrizioni libere sospese')+' · fino al '+date(f.expires):f.closed?'Chiusa':'Scaduta il '+date(f.expires),row).className='session-state';
 const students=el('div',null,row);students.className='students';
 if(live){
  const add=el('details',null,row);add.className='roster';add.open=s.code===openAdd;
  el('summary','Aggiungi studenti',add);
  el('p','Uno studente per riga: nome e iniziale del cognome oppure un codice (massimo 24 caratteri). Ogni studente viene salvato nella classe con un QR personale: lo inquadra ed entra, senza digitare nulla.',add).className='hint';
  const area=el('textarea',null,add);area.rows=5;area.setAttribute('aria-label','Codici studente, uno per riga');
  const tools=el('div',null,add);tools.className='actions';
  const count=el('input',null,tools);count.type='number';count.min=1;count.max=60;count.value=5;count.setAttribute('aria-label','Quanti codici generare');
  btn('Genera codici',()=>{const n=students.querySelectorAll('tbody tr').length;area.value=series(prefixOf(s.label),count.value,n+1);},tools);
  btn('Salva studenti',async()=>{
   const codes=parseCodes(area.value);if(!codes.length)throw Error('Scrivi almeno un codice.');
   const r=await rpc('teacher','add-players',{id:s.id,aliases:codes},token);
   area.value='';say(r.added+' studenti aggiunti a '+s.label+'.');await roster(s,students,r.rows);
  },tools,'primary-action');
  const share=el('details',null,row);share.className='roster';
  el('summary','QR unico della classe (ingresso libero)',share);
  const link=classLink(s.code);
  const wrap=el('div',null,share);wrap.className='share';
  qr(link,'QR di accesso alla classe '+s.label,wrap);
  const side=el('div',null,wrap);
  el('p','In alternativa ai QR personali: chi inquadra questo QR scrive da sé un codice ed entra nella classe.',side).className='hint';
  const a=el('a',link,side);a.href=link;a.className='link';
  const actions=el('div',null,side);actions.className='actions';
  btn('Copia link',async()=>{await navigator.clipboard.writeText(link);say('Link copiato.');},actions);
  btn('QR a schermo intero',()=>wrap.querySelector('.qr').requestFullscreen(),actions);
  btn(f.open?'Sospendi l’ingresso libero':'Riapri l’ingresso libero',async()=>{await rpc('teacher',f.open?'pause-enrollment':'resume-enrollment',{id:s.id},token);await refresh();},actions);
 }
 const tools=el('div',null,row);tools.className='actions';
 if(live){
  btn('Proroga di 30 giorni',async()=>{await rpc('teacher','extend',{id:s.id},token);await refresh();say('Classe prorogata.');},tools);
  btn('Chiudi classe',async()=>{if(confirm('Chiudere la classe? Gli studenti non potranno più entrare né salvare i progressi.')){await rpc('teacher','close',{id:s.id},token);await refresh();}},tools);
 }else btn('Elimina classe',async()=>{if(confirm('Eliminare la classe, gli studenti e i progressi registrati?')){await rpc('teacher','delete',{id:s.id},token);await refresh();}},tools);
 await roster(s,students);
}

// Elenco studenti dal database: codice, avanzamento, scheda con QR personale, rimozione; stampa e CSV.
async function roster(s,box,rows){
 rows??=(await rpc('teacher','board',{id:s.id},token)).rows;
 rows=[...rows].sort((a,b)=>String(a.alias).localeCompare(String(b.alias),'it',{numeric:true}));
 box.replaceChildren();
 const live=isLive(s);
 if(!rows.length){el('p',live?'Nessuno studente: aggiungili qui sotto.':'Nessuno studente.',box).className='empty';return;}
 const ended=rows.filter(p=>p.status==='ended').length;
 el('p',rows.length+' studenti · '+ended+' hanno finito la partita',box).className='session-state';
 const table=el('table',null,box);const head=el('tr',null,el('thead',null,table));
 for(const h of ['Codice','Turno','Stato',''])el('th',h,head);
 const body=el('tbody',null,table);
 for(const p of rows){
  const tr=el('tr',null,body);el('td',p.alias,tr);
  const turn=el('td',null,tr);el('span',p.cycle+'/20',turn);const bar=el('progress',null,turn);bar.max=20;bar.value=p.cycle;
  el('td',STATUS[p.status]??p.status,tr);
  const cell=el('td',null,tr);cell.className='row-actions';
  if(live&&p.ticket)btn('QR',()=>{const big=cell.querySelector('.qr');if(big)big.remove();else qr(classLink(s.code,p),'QR di '+p.alias,cell,3);},cell,'small');
  btn('Rimuovi',async()=>{if(confirm('Rimuovere '+p.alias+' e i suoi progressi?')){await rpc('teacher','remove-player',{id:s.id,player:p.player},token);await roster(s,box);}},cell,'small');
 }
 const cards=el('div',null,box);cards.className='cards';cards.hidden=true;
 const tools=el('div',null,box);tools.className='actions';
 btn('Aggiorna',()=>roster(s,box),tools);
 const withKey=rows.filter(p=>p.ticket);
 if(live&&withKey.length){
  btn('Schede con QR ('+withKey.length+')',()=>{
   if(!cards.hidden){cards.hidden=true;return;}
   cards.replaceChildren();
   for(const p of withKey){const c=el('figure',null,cards);c.className='card';qr(classLink(s.code,p),'QR di '+p.alias,c,3);el('figcaption',p.alias,c);el('small',s.label,c);}
   cards.hidden=false;
  },tools);
  btn('Stampa schede',()=>{
   cards.replaceChildren();
   for(const p of withKey){const c=el('figure',null,cards);c.className='card';qr(classLink(s.code,p),'QR di '+p.alias,c,3);el('figcaption',p.alias,c);el('small',s.label,c);}
   cards.hidden=false;document.body.classList.add('printing');box.closest('.session').classList.add('print-target');print();
  },tools);
 }
 btn('Scarica CSV',()=>{
  const safe=v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
  const csv=['codice,turno,stato',...rows.map(p=>[safe(p.alias),p.cycle,p.status].join(','))].join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='progressi-'+s.label.replace(/\W+/g,'-')+'.csv';a.click();URL.revokeObjectURL(a.href);
 },tools);
}
addEventListener('afterprint',()=>{document.body.classList.remove('printing');document.querySelectorAll('.print-target').forEach(n=>n.classList.remove('print-target'));});

$('login').onsubmit=async e=>{
 e.preventDefault();
 try{
  const data=Object.fromEntries(new FormData(e.target));
  say('Accesso in corso…');
  const auth=await request('/auth/v1/token?grant_type=password',data);token=auth.access_token;
  await request('/rest/v1/rpc/guerra_activate_owner',{},token).catch(()=>{});
  await refresh();
  $('panel').hidden=false;$('login').hidden=true;$('intro').hidden=true;say('');
 }catch(err){say(err.message);}
};
$('create').onsubmit=async e=>{
 e.preventDefault();
 try{
  const form=new FormData(e.target),label=form.get('label'),codes=parseCodes(form.get('students')??'');
  const code=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
  const created=await rpc('teacher','create',{label,code,days:30,seed:crypto.getRandomValues(new Uint32Array(1))[0]},token);
  let added=0;
  if(codes.length){
   try{added=(await rpc('teacher','add-players',{id:created.id,aliases:codes},token)).added;}
   catch(err){justCreated=code;e.target.reset();await refresh();throw err;}
  }
  justCreated=code;openAdd=added?null:code;e.target.reset();await refresh();
  say(added?'Classe «'+label+'» creata con '+added+' studenti. Stampa le schede con i QR personali.':'Classe «'+label+'» creata. Aggiungi gli studenti dalla scheda della classe.');
  document.querySelector('.session')?.scrollIntoView({block:'start'});
 }catch(err){say(err.message);}
};
$('generate').onclick=()=>{const f=$('create');f.students.value=series(prefixOf(f.label.value),f.count.value);};
$('refresh').onclick=()=>refresh().catch(e=>say(e.message));
$('logout').onclick=()=>{token=null;$('panel').hidden=true;$('login').hidden=false;$('intro').hidden=false;$('sessions').replaceChildren();say('');};
$('signup').onclick=async()=>{
 const form=$('login');if(!form.reportValidity())return;
 try{const data=Object.fromEntries(new FormData(form));if(data.password.length<12)throw Error('Usa almeno 12 caratteri per la password.');await request('/auth/v1/signup',data);say('Controlla la posta e conferma il tuo indirizzo, poi accedi da questa pagina.');}catch(err){say(err.message);}
};
