// Accesso dello studente con codice e PIN: il server restituisce classe e chiave personale,
// poi si entra nel gioco o nel percorso esattamente come con il link o il QR personale.
import {request} from './classroom.js?v=rc14';
import {translator,applyLanguage} from '../../src/i18n/index.js';

const dictionaries=Object.fromEntries(await Promise.all(['it','ar'].map(async l=>[l,await (await fetch('./locales/'+l+'.json?v=rc17')).json()])));
const LANG='guerra-3info:login:lang';
const after=new URLSearchParams(location.search).get('dopo');
const root=document.querySelector('#login');
let lang='it',t,done=null;
try{lang=localStorage.getItem(LANG)==='ar'?'ar':'it';}catch{/* ignorato */}

const el=(tag,txt,parent=root)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;parent.append(e);return e;};
function linkTo(page,r){const u=new URL(page,location.href);u.searchParams.set('classe',r.code);u.searchParams.set('codice',r.alias);u.searchParams.set('chiave',r.secret);return u.href;}

function render(){
 t=translator(dictionaries,lang);applyLanguage(document.documentElement,lang);
 for(const l of ['it','ar'])document.querySelector('#'+l).setAttribute('aria-pressed',String(lang===l));
 root.replaceChildren();
 const p=el('section',null);p.className='join-page';
 el('h1',t('login.title'),p);
 if(done){
  el('p',t('login.hello',{alias:done.alias}),p);
  const nav=el('div',null,p);nav.className='login-choices';
  const play=el('a',t('login.play'),nav);play.className='button primary';play.href=linkTo('./',done);
  const path=el('a',t('login.percorso'),nav);path.className='button';path.href=linkTo('percorso.html',done);
  const other=el('button',t('login.other'),p);other.type='button';other.className='link-button';other.onclick=()=>{done=null;render();};
  return;
 }
 el('p',t('login.body'),p);
 const form=el('form',null,p);form.className='join-form';
 const a=el('label',t('login.alias'),form);const alias=el('input',null,a);alias.maxLength=24;alias.required=true;alias.autocomplete='username';alias.name='codice';
 const b=el('label',t('login.pin'),form);const pin=el('input',null,b);pin.maxLength=12;pin.required=true;pin.autocomplete='current-password';pin.name='pin';
 pin.autocapitalize='characters';pin.spellcheck=false;pin.className='pin-field';
 const go=el('button',t('login.go'),form);go.className='primary';go.type='submit';
 const status=el('p','',p);status.setAttribute('role','status');
 form.onsubmit=async e=>{
  e.preventDefault();go.disabled=true;status.textContent=t('login.wait');
  try{
   const r=await request('/rest/v1/rpc/guerra_login',{p_data:{alias:alias.value.trim(),pin:pin.value}});
   try{localStorage.setItem('guerra:identity:'+r.code,JSON.stringify({alias:r.alias,secret:r.secret}));}catch{/* ignorato */}
   if(after==='percorso'){location.replace(linkTo('percorso.html',r));return;}
   if(after==='gioco'){location.replace(linkTo('./',r));return;}
   done=r;render();
  }catch(err){const k='login.error.'+err.message;status.textContent=dictionaries[lang][k]?t(k):t('login.error.generic');go.disabled=false;}
 };
}
for(const l of ['it','ar'])document.querySelector('#'+l).onclick=()=>{lang=l;try{localStorage.setItem(LANG,l);}catch{/* ignorato */}render();};
render();
