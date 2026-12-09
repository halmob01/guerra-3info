import {request,rpc} from './classroom.js';

// Pannello docente: sessioni di classe, link e QR, codici studente personali, progressi.
// Il backend (supabase/guerra-classroom.sql) restituisce le sessioni con i campi id, label, code, expires, closed, enrollmentOpen.
let token,justCreated=null;
const $=id=>document.getElementById(id);
const status=$('status');
const ERRORS={
 'unauthorized':'Account non abilitato come docente, oppure accesso scaduto: esci e rientra.',
 'invalid-session':'Dati della sessione non validi: controlla il nome della classe.',
 'session-unavailable':'Sessione chiusa o scaduta.',
 'close-first':'Chiudi la sessione prima di eliminarla.',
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
const classLink=(code,alias)=>{const u=new URL('./',location.href);u.searchParams.set('classe',code);if(alias)u.searchParams.set('codice',alias);return u.href;};
const date=v=>new Date(v).toLocaleString('it-IT',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
const STATUS={joined:'entrato',playing:'in gioco',interrupted:'interrotto',ended:'finito'};

async function refresh(){
 const {sessions}=await rpc('teacher','list',{},token);
 const box=$('sessions');box.replaceChildren();
 if(!sessions.length)el('p','Nessuna sessione: creane una qui sopra.',box).className='empty';
 for(const s of sessions)session(s,box);
}

function session(s,parent){
 const f=fields(s),live=isLive(s),row=el('section',null,parent);row.className='session'+(live?'':' is-closed');
 el('h3',s.label,row);
 el('p',live?(f.open?'Aperta':'Aperta, iscrizioni sospese')+' · scade il '+date(f.expires):f.closed?'Chiusa':'Scaduta il '+date(f.expires),row).className='session-state';
 if(live){
  const link=classLink(s.code);
  const share=el('div',null,row);share.className='share';
  qr(link,'QR di accesso alla classe '+s.label,share);
  const side=el('div',null,share);
  el('p','Gli studenti inquadrano il QR o aprono il link, poi scrivono un codice personale (ad esempio le iniziali e un numero, senza nome e cognome).',side).className='hint';
  const a=el('a',link,side);a.href=link;a.className='link';
  const actions=el('div',null,side);actions.className='actions';
  btn('Copia link',async()=>{await navigator.clipboard.writeText(link);say('Link copiato.');},actions);
  btn('QR a schermo intero',()=>share.querySelector('.qr').requestFullscreen(),actions);
  btn(f.open?'Sospendi nuove iscrizioni':'Riapri le iscrizioni',async()=>{await rpc('teacher',f.open?'pause-enrollment':'resume-enrollment',{id:s.id},token);await refresh();},actions);
  roster(s,row,s.code===justCreated);
 }
 const results=el('div',null,row);results.className='results';
 const tools=el('div',null,row);tools.className='actions';
 btn('Progressi degli studenti',()=>progress(s,results),tools,'primary-action');
 if(live)btn('Chiudi sessione',async()=>{if(confirm('Chiudere la sessione? Gli studenti non potranno più entrare né salvare i progressi.')){await rpc('teacher','close',{id:s.id},token);await refresh();}},tools);
 else btn('Elimina sessione',async()=>{if(confirm('Eliminare la sessione e i progressi registrati?')){await rpc('teacher','delete',{id:s.id},token);await refresh();}},tools);
}

// Codici studente: link e QR personali con il codice già compilato. L'elenco resta solo su questo dispositivo
// (localStorage): nel database entra soltanto il codice che lo studente usa quando apre il suo QR.
const rosterKey=code=>'guerra:roster:'+code;
function parseCodes(text){
 const codes=[...new Set(String(text).split('\n').map(x=>x.trim()).filter(Boolean))];
 const bad=codes.filter(c=>c.length>24||/[\u0000-\u001f]/.test(c));
 if(bad.length)throw Error('Codici troppo lunghi (massimo 24 caratteri): '+bad.join(', '));
 if(codes.length>60)throw Error('Al massimo 60 studenti per sessione.');
 return codes;
}
const prefixOf=label=>String(label).trim().split(/\s+/)[0].replace(/[^\p{L}\p{N}]/gu,'').slice(0,6).toUpperCase();
const series=(prefix,n)=>Array.from({length:Math.max(1,Math.min(60,Number(n)||1))},(_,i)=>(prefix.trim()||'S')+'-'+String(i+1).padStart(2,'0')).join('\n');
function roster(s,row,focus){
 const saved=localStorage.getItem(rosterKey(s.code))??'';
 const panel=el('details',null,row);panel.className='roster';panel.open=Boolean(saved)&&focus;
 el('summary',saved?'Studenti e QR personali ('+parseCodes(saved).length+')':'Aggiungi studenti con QR personali',panel);
 el('p','Un codice per riga (pseudonimi, non nomi e cognomi). Ogni studente riceve un QR con il suo codice già inserito: lo inquadra ed entra.',panel).className='hint';
 const area=el('textarea',null,panel);area.rows=6;area.value=saved;area.setAttribute('aria-label','Codici studente, uno per riga');
 const gen=el('div',null,panel);gen.className='actions';
 btn('Genera 25 codici',()=>{area.value=series(prefixOf(s.label),25);},gen);
 const out=el('div',null,panel);out.className='cards';
 const build=()=>{
  const codes=parseCodes(area.value);
  localStorage.setItem(rosterKey(s.code),codes.join('\n'));
  out.replaceChildren();
  for(const c of codes){const card=el('figure',null,out);card.className='card';qr(classLink(s.code,c),'QR di '+c,card,3);el('figcaption',c,card);el('small',s.label,card);}
  return codes.length;
 };
 btn('Crea le schede con i QR',()=>say(build()+' schede pronte: stampale e ritagliale.'),gen,'primary-action');
 btn('Stampa schede',()=>{panel.open=true;if(!out.children.length)build();document.body.classList.add('printing');row.classList.add('print-target');print();},gen);
 if(saved&&focus)build();
}
addEventListener('afterprint',()=>{document.body.classList.remove('printing');document.querySelectorAll('.print-target').forEach(n=>n.classList.remove('print-target'));});

async function progress(s,box){
 const {rows}=await rpc('teacher','board',{id:s.id},token);
 box.replaceChildren();
 if(!rows.length){el('p','Ancora nessuno studente entrato.',box).className='empty';return;}
 const ended=rows.filter(p=>p.status==='ended').length;
 el('p',rows.length+' studenti · '+ended+' hanno finito',box).className='session-state';
 const table=el('table',null,box);const head=el('tr',null,el('thead',null,table));
 for(const h of ['Codice','Turno','Stato',''])el('th',h,head);
 const body=el('tbody',null,table);
 for(const p of rows){
  const tr=el('tr',null,body);el('td',p.alias,tr);
  const turn=el('td',null,tr);el('span',p.cycle+'/20',turn);const bar=el('progress',null,turn);bar.max=20;bar.value=p.cycle;
  el('td',STATUS[p.status]??p.status,tr);
  const cell=el('td',null,tr);
  btn('Rimuovi',async()=>{if(confirm('Rimuovere '+p.alias+' dalla sessione?')){await rpc('teacher','remove-player',{id:s.id,player:p.player},token);await progress(s,box);}},cell,'small');
 }
 const tools=el('div',null,box);tools.className='actions';
 btn('Aggiorna',()=>progress(s,box),tools);
 btn('Scarica CSV',()=>{
  const safe=v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
  const csv=['codice,turno,stato',...rows.map(p=>[safe(p.alias),p.cycle,p.status].join(','))].join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='progressi-'+s.label.replace(/\W+/g,'-')+'.csv';a.click();URL.revokeObjectURL(a.href);
 },tools);
}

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
  await rpc('teacher','create',{label,code,days:7,seed:crypto.getRandomValues(new Uint32Array(1))[0]},token);
  if(codes.length)localStorage.setItem(rosterKey(code),codes.join('\n'));
  justCreated=code;e.target.reset();await refresh();
  say(codes.length?'Sessione creata con '+codes.length+' schede studente: stampale con «Stampa schede».':'Sessione creata: il QR della classe è pronto qui sotto.');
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
