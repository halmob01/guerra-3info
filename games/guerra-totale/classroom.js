export const url='https://zzzstnkdclqormjqfexy.supabase.co';
const key='sb_publishable_7SVSu0Yog-gxhglQbGzWcQ__i1AKLZd';
export async function request(path,data,token){const response=await fetch(url+path,{method:'POST',headers:{apikey:key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data)});const result=await response.json().catch(()=>({}));if(!response.ok||result.ok===false)throw Error(result.error||result.msg||result.error_description||result.message||('Errore '+response.status));return result;}
export const rpc=(role,op,data,token)=>request('/rest/v1/rpc/guerra_'+role,{p_game:'guerra-totale',p_version:1,p_op:op,p_data:data},token);
export const code= new URLSearchParams(location.search).get('classe');
// Con la chiave personale del QR (studente creato dal docente) l'identità è quella; altrimenti se ne crea una su questo dispositivo.
export const ticket=new URLSearchParams(location.search).get('chiave');
export async function join(alias){const k='guerra:identity:'+code;let identity=JSON.parse(localStorage.getItem(k)||'null');if(ticket&&identity?.secret!==ticket)identity={alias,secret:ticket};if(!identity)identity={alias,secret:crypto.randomUUID()};localStorage.setItem(k,JSON.stringify(identity));const result=await rpc('student','join',{code,...identity});return {...identity,...result};}
// La revisione cresce sempre (anche dopo Ricomincia); il turno può tornare a 0 solo con restart.
// save: {rules, commands} della partita in corso, per riprenderla da un altro dispositivo.
export async function sync(identity,cycle,ended=cycle===20,revision=cycle,save=null){return rpc('student','update',{code,secret:identity.secret,revision,cycle,score:0,status:ended?'ended':'playing',...(save?{save}:{})});}
// Nuova partita in classe: il server azzera il turno, conserva i progressi precedenti per il docente e restituisce la nuova revisione.
export async function restart(identity){return rpc('student','restart',{code,secret:identity.secret});}
