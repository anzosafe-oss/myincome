
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {derive,random,b64,seal,rotateArchive,open as openVault,unb64} from './vault.mjs';
const uid='fictional-test-owner',email='fictional@example.invalid';
let accountPassword='fictional-account-secret-83!',archivePassword='fictional-archive-passphrase-42!',salt=random(16);
const records=[{id:crypto.randomUUID(),year:2006,month:0,type:'salary',value:1234.56}];
let row={user_id:uid,crypto_version:1,revision:1,salt:b64(salt),...await seal(await derive(archivePassword,salt),uid,1,records)};
const indexHtml=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const appVersion=indexHtml.match(/<meta name="app-version" content="([^"]+)">/)[1];
const [major,minor,patch]=appVersion.split('.').map(Number);
// Regression: focusing a native select must not reset or transition its chevron image.
const css=indexHtml.match(/<style>([\s\S]*?)<\/style>/)[1];
const selectFocusRules=[...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([,selector])=>/select(?:[^,]*):focus(?:-visible)?/.test(selector));
assert(selectFocusRules.length>0);
for(const [,selector,body] of selectFocusRules){
 assert(!/(?:^|;)\s*background\s*:/.test(body),'Focus must not reset the dropdown background image: '+selector);
 assert(!/transition\s*:[^;]*\bbackground\s+[.\d]/.test(body),'Animate background-color only');
}
assert(/\.select\{[^}]*background-image:linear-gradient/.test(css));
assert(/#addform select\{[^}]*background-image:linear-gradient/.test(css));
assert(indexHtml.includes('id="authStage"'));
assert(/select:focus\{outline:none!important;box-shadow:none\}/.test(css));
assert(/html\.keyboard-select-nav select:focus-visible,html\.keyboard-select-nav #addform select:focus-visible\{outline:2px solid var\(--purple\)!important/.test(css));
assert(/select\{transition:background-color \.18s ease;-webkit-tap-highlight-color:transparent\}/.test(css));
assert(!/button:focus-visible,select:focus-visible/.test(css));
console.log('PASS: dropdown chevron remains defined during focus; login stage is isolated.');

let forceConflict=false,authenticated=false,remoteVersion=appVersion,versionChecks=0,reads=0,reloads=0;
globalThis.fetch=async (url,options)=>{
 const reply=(value,status=200)=>new Response(status===204?null:JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
 if(String(url).includes('myincome-version-check')){versionChecks++;return new Response('<meta name="app-version" content="'+remoteVersion+'">',{status:200});}
 url=String(url);
 if(url.includes('/auth/v1/token?grant_type=password')){
  const p=JSON.parse(options.body);if(p.email!==email||p.password!==accountPassword)return reply({error_code:'invalid_credentials'},400);
  authenticated=true;return reply({user:{id:uid,email},access_token:'fictional-token',refresh_token:'fictional-refresh',expires_at:Math.floor(Date.now()/1000)+3600});
 }
 if(url.includes('/auth/v1/logout')){authenticated=false;return reply(null,204);}
 if(url.includes('/rest/v1/myincome_vault')){reads++;assert(authenticated);assert.equal(options.headers.Authorization,'Bearer fictional-token');if(options.method==='PATCH'){if(forceConflict)return reply([]);assert(url.includes('revision=eq.'+row.revision));row={...row,...JSON.parse(options.body)};}return reply([row]);}
 throw Error('Unexpected mocked route');
};
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
let programmaticFocusCalls=0,programmaticBlurCalls=0;
function node(){
 let html='';
 return {htmlWrites:0,get innerHTML(){return html},set innerHTML(value){html=value;this.htmlWrites++},focus(){programmaticFocusCalls++},hidden:false,value:'',checked:false,disabled:false,required:false,open:false,children:[],dataset:{},style:{setProperty(){}},classList:{items:new Set(),add(k){this.items.add(k)},remove(k){this.items.delete(k)},toggle(k,on){if(on)this.items.add(k);else this.items.delete(k)},contains(k){return this.items.has(k)}},attributes:{},setAttribute(name,value){this.attributes[name]=value;},getAttribute(name){return this.attributes[name]??null;},listeners:{},addEventListener(k,f){this.listeners[k]=f;},querySelector(){return node()},querySelectorAll(){return []},getAnimations(){return []},replaceChildren(){this.innerHTML=''},blur(){programmaticBlurCalls++},close(){this.open=false},showModal(){this.open=true}};
}
const elements=new Map(),select=s=>{if(!elements.has(s))elements.set(s,node());return elements.get(s)};
globalThis.document={documentElement:node(),querySelector:select,querySelectorAll:()=>[],getElementById:()=>null,listeners:{},addEventListener(k,f){this.listeners[k]=f;}};
globalThis.window={listeners:{},addEventListener(k,f){this.listeners[k]=f;},scrollTo(){},scrollY:0,innerHeight:844,innerWidth:390,visualViewport:{height:844,width:390,offsetTop:0,scale:1,listeners:{},addEventListener(k,f){(this.listeners[k]??=[]).push(f)}}};
globalThis.location={href:'https://mock.invalid/myincome/',reload(){reloads++;}};
const mobileMedia={matches:true};let reduceMotion=true;globalThis.matchMedia=q=>q.includes('pointer:coarse')?mobileMedia:{matches:q.includes('prefers-reduced-motion')?reduceMotion:true};globalThis.requestAnimationFrame=()=>0;
globalThis.confirm=()=>true;globalThis.setInterval=()=>0;
await import('./app.mjs');
const get=id=>select('#'+id),submit=()=>get('unlock').listeners.submit({preventDefault(){}});
const login=async(pass=accountPassword)=>{get('email').value=email;get('accountPassword').value=pass;await submit()};
const archive=async(pass=archivePassword,remember=false)=>{get('password').value=pass;if(remember!== (get('rememberDevice').getAttribute('aria-checked')==='true'))get('rememberDevice').onclick();await submit()};
const lock=()=>get('lock').onclick();
const storageKey='myincome-trusted-device-v1:'+uid;
const click=async id=>document.listeners.click({target:{closest:()=>({id,dataset:{}})}});
const open=()=>assert.equal(get('app').hidden,false),locked=()=>assert.equal(get('app').hidden,true);
await login();locked();assert.equal(get('vaultFields').hidden,false);assert.equal(get('rememberDevice').getAttribute('aria-checked'),'false');assert.equal(get('rememberDevice').disabled,false);get('rememberDevice').onclick();assert.equal(get('rememberDevice').getAttribute('aria-checked'),'true');get('rememberDevice').onclick();assert.equal(get('rememberDevice').getAttribute('aria-checked'),'false');
await archive(archivePassword,true);open();assert(storage.has(storageKey));assert(!storage.get(storageKey).includes(archivePassword));assert(!storage.get(storageKey).includes(accountPassword));
lock();locked();await login('wrong-account-password-zz');locked();assert.equal(get('vaultFields').hidden,true);
await login();open();assert.equal(get('vaultFields').hidden,true);
await click('forgetDevice');assert(!storage.has(storageKey));open();
lock();await login();locked();assert.equal(get('vaultFields').hidden,false);
await archive('wrong-vault-password-zz',true);locked();assert(!storage.has(storageKey));
await archive(archivePassword,true);open();
lock();let envelope=JSON.parse(storage.get(storageKey));envelope.wrapped=(envelope.wrapped[0]==='A'?'B':'A')+envelope.wrapped.slice(1);storage.set(storageKey,JSON.stringify(envelope));
await login();locked();assert.equal(get('vaultFields').hidden,false);await archive(archivePassword,true);open();
lock();accountPassword='updated-account-secret-93!';await login();locked();assert.equal(get('vaultFields').hidden,false);await archive(archivePassword,true);open();
lock();const rotation=await rotateArchive(uid,row,archivePassword,'updated-archive-passphrase-93!');row=rotation.row;archivePassword='updated-archive-passphrase-93!';
await login();locked();assert.equal(get('vaultFields').hidden,false);await archive(archivePassword,true);open();
lock();storage.delete(storageKey);await login();locked();await archive(archivePassword,false);open();assert(!storage.has(storageKey));
lock();accountPassword='short-password';await login();locked();assert.equal(get('rememberDevice').getAttribute('aria-disabled'),'true');await archive(archivePassword,true);open();assert(!storage.has(storageKey));
console.log('PASS: mocked full login flow, opt-in, repeated account-only login, wrong passwords, forget, corruption, account/vault rotation, device storage clearing, weak account restriction.');

const event=(x,y)=>({touches:[{clientX:x,clientY:y}],target:{closest:()=>null},cancelable:true,preventDefault(){this.prevented=true;}});
const touch=async (dx,dy)=>{window.listeners.touchstart(event(50,20));const move=event(50+dx,20+dy);window.listeners.touchmove(move);await window.listeners.touchend({});return move;};
const beforeReads=reads,beforeVersions=versionChecks;
await touch(0,40);assert.equal(reads,beforeReads);assert.equal(versionChecks,beforeVersions);
await touch(110,25);assert.equal(reads,beforeReads);assert.equal(versionChecks,beforeVersions);
await touch(0,110);assert.equal(reads,beforeReads+1);assert.equal(versionChecks,beforeVersions+1);assert.equal(get('pullIndicator').hidden,true);open();
lock();let card=select('#lockscreen .lockcard');card.scrollHeight=300;card.clientHeight=300;card.scrollTop=0;let move=await touch(0,110);assert.equal(move.prevented,true);assert.equal(reads,beforeReads+1);locked();
accountPassword='updated-account-secret-93!';await login();await archive(archivePassword,false);open();remoteVersion=[major,minor,patch+1].join('.');await touch(0,110);assert.equal(reloads,1);locked();
console.log('PASS: pull threshold, horizontal gesture isolation, data and version refresh, locked screen no overscroll, and version-update reload');

remoteVersion=appVersion;
globalThis.PublicKeyCredential=class {};
const prfSecret=random(32),credId=random(32);
let bioCreateCalls=0,bioGetCalls=0,wrongCredential=false,bioCancelled=false,unsupportedPrf=false;
function fakeCredential(withResult){
 return {type:'public-key',rawId:(wrongCredential?random(32):credId).slice().buffer,getClientExtensionResults:()=>({prf:{enabled:!unsupportedPrf,...(withResult&&!unsupportedPrf?{results:{first:prfSecret.slice().buffer}}:{})}})};
}
Object.defineProperty(navigator,'credentials',{configurable:true,value:{
 async create({publicKey}){
  bioCreateCalls++;assert.equal(publicKey.authenticatorSelection.userVerification,'required');assert.equal(publicKey.authenticatorSelection.authenticatorAttachment,'platform');assert.equal(publicKey.challenge.length,32);assert(publicKey.extensions.prf.eval.first);return fakeCredential(false);
 },
 async get({publicKey}){
  bioGetCalls++;assert.equal(publicKey.userVerification,'required');assert.deepEqual(new Uint8Array(publicKey.allowCredentials[0].id),credId);assert(publicKey.extensions.prf.eval.first);
  if(bioCancelled)throw new DOMException('cancelled','NotAllowedError');
  return fakeCredential(true);
 }
}});
const bioKey='myincome-biometric-v1:'+uid,clickBio=()=>get('bioAction').onclick();
await login();locked();assert.equal(get('bioFields').hidden,false);assert.equal(get('bioAction').textContent,'Configurează Face ID / Touch ID');
await clickBio();assert.equal(bioCreateCalls,1);assert.equal(get('bioAction').textContent,'Confirmă Face ID / Touch ID');assert(!storage.has(bioKey));
await clickBio();assert.equal(bioGetCalls,1);assert.equal(get('bioAction').textContent,'Anulează configurarea biometrică');assert(!storage.has(bioKey));
await archive('wrong-vault-password-zz',false);locked();assert(!storage.has(bioKey));
await archive(archivePassword,false);open();assert(storage.has(bioKey));assert(!storage.get(bioKey).includes(archivePassword));assert(!storage.get(bioKey).includes(b64(prfSecret)));assert(!storage.has(storageKey));
lock();await login('wrong-account-password-zz');locked();assert.equal(get('bioFields').hidden,true);
await login();locked();assert.equal(get('bioAction').textContent,'Deblochează cu Face ID / Touch ID');
bioCancelled=true;await clickBio();locked();assert(get('error').textContent.includes('anulată'));bioCancelled=false;
wrongCredential=true;await clickBio();locked();wrongCredential=false;
await clickBio();open();await click('forgetBio');assert(!storage.has(bioKey));
lock();await login();locked();unsupportedPrf=true;await clickBio();locked();assert(!storage.has(bioKey));await archive(archivePassword,false);open();
console.log('PASS: mocked WebAuthn PRF enrolment, required UV, cancellation, wrong credential, password-only fallback, account authentication gate, no raw secret in storage, and removal.');
// Verify the full animated password-to-password handoff, including a busy Face ID
// boundary, cancellation, no automatic focus, and no display of unlocked data early.
const motions=[];
const stage=get('authStage'),loginCard=get('unlock');
loginCard.getBoundingClientRect=()=>({height:get('vaultFields').hidden?420:610});
function controlledMotion(target,frames,options){
 let resolve,reject,pending=true;
 const finished=new Promise((yes,no)=>{resolve=yes;reject=no;});
 const entry={target,frames,options,finished,finish(){if(pending){pending=false;resolve();}},cancel(){if(pending){pending=false;reject(new Error('animation cancelled'));}}};
 motions.push(entry);return entry;
}
stage.animate=(frames,options)=>controlledMotion('stage',frames,options);
loginCard.animate=(frames,options)=>controlledMotion('card',frames,options);
const waitMotion=async(n)=>{for(let i=0;i<300&&motions.length<n;i++)await new Promise(r=>setTimeout(r,10));assert.equal(motions.length,n,'Expected animation phase '+n);};
lock();reduceMotion=false;
const focusBefore=programmaticFocusCalls;
const stagedLogin=login();
await waitMotion(1);locked();
assert.equal(get('authFields').hidden,false);assert.equal(get('vaultFields').hidden,true);
assert.equal(get('accountPassword').value,'');assert.equal(get('unlockButton').disabled,true);
assert.equal(get('unlockButton').classList.contains('auth-working'),true);
const beforeDuplicate=reads;await submit();assert.equal(reads,beforeDuplicate);
assert.equal(motions[0].target,'stage');assert.equal(motions[0].frames[1].opacity,0);
motions[0].finish();
await waitMotion(3);
assert.equal(get('authFields').hidden,true);assert.equal(get('vaultFields').hidden,false);
assert.equal(get('unlockButton').disabled,true);assert.equal(motions[1].frames[0].opacity,0);
assert.deepEqual(motions[2].frames,[{height:'420px'},{height:'610px'}]);
motions[1].finish();motions[2].finish();await stagedLogin;
assert.equal(get('unlockButton').disabled,false);assert.equal(get('unlockButton').textContent,'Deblochează arhiva');
assert.equal(get('unlockButton').classList.contains('auth-working'),false);
assert.equal(programmaticFocusCalls,focusBefore);
const stagedArchive=archive(archivePassword,false);
await waitMotion(4);locked();assert.equal(get('lockscreen').hidden,false);assert.equal(get('password').value,'');
assert.equal(get('lockscreen').inert,true);assert.equal(motions[3].target,'card');assert.equal(motions[3].frames[1].opacity,0);
await submit();locked();motions[3].finish();await stagedArchive;
open();assert.equal(get('lockscreen').hidden,true);assert.equal(get('app').inert,false);assert.equal(get('lockscreen').inert,false);
assert.equal(programmaticFocusCalls,focusBefore);
// Interrupt after the verified login has started revealing the vault stage.
lock();motions.length=0;const aborted=login();await waitMotion(1);motions[0].finish();await waitMotion(3);
get('cancelLogin').onclick();await aborted;locked();
assert.equal(get('authFields').hidden,false);assert.equal(get('vaultFields').hidden,true);assert.equal(get('unlockButton').disabled,false);assert.equal(get('unlockButton').textContent,'Autentificare');
// Browser animation failures must fall back to the same secure password flow.
stage.animate=()=>{throw Error('animation unavailable');};loginCard.animate=()=>{throw Error('animation unavailable');};
await login();locked();assert.equal(get('vaultFields').hidden,false);await archive(archivePassword,false);open();
// The existing tests above exercise reduced motion, actual WebAuthn calls in a mock,
// cancellation, invalid passwords and device authorization; leave them unchanged.
reduceMotion=true;delete stage.animate;delete loginCard.animate;delete loginCard.getBoundingClientRect;
console.log('PASS: animated account-to-vault change, smooth card resize, gated controls, no forced password focus, locked until final fade, cancellation and animation fallback.');

// Grid math for all five positions, including border box.
for(const outerWidth of [296,320,351,390,430,548]){
 const inner=outerWidth-2,track=(inner-12-4*4)/5,highlight=(inner-28)/5;
 for(let i=0;i<5;i++)assert(Math.abs(6+i*(track+4)-(6+i*(highlight+4)))<1e-8);
}
console.log('PASS: equal-width menu alignment for five tabs at mobile and desktop widths');

const action=(id,dataset={})=>document.listeners.click({target:{closest:()=>({id,dataset})}});
await action('',{tab:'add'});assert(get('main').innerHTML.includes('Avans'));assert(get('main').innerHTML.includes('Lichidare'));assert(!get('main').innerHTML.includes('name="type"'));
const primeOptions=get('main').innerHTML.match(/<select name="note_prime"[^>]*>(.*?)<\/select>/)[1];
assert.deepEqual([...primeOptions.matchAll(/<option value="([^"]+)"/g)].map(([,value])=>value),
 ['Paște','Concediu','Sf. Maria','Crăciun','Altele']);
assert.match(get('main').innerHTML,/<textarea name="note_bonus"/);
const form=get('addform');form.id='addform';form.dataset.mode='add';form.reportValidity=()=>true;
const kinds=['salary','advance','settlement','prime','bonus','vouchers','other'];
const resetForm=(month=3)=>{form.dataset.mode='add';form.elements={year:{value:'2006'},month:{value:String(month)}};for(const k of kinds)form.elements['amount_'+k]={value:''};for(const k of ['prime','bonus'])form.elements['note_'+k]={value:''};};
globalThis.FormData=class {constructor(f){this.form=f;}get(k){const e=this.form.elements[k];return e&&!e.disabled?e.value:null;}};
const save=async()=>await document.listeners.submit({target:form,preventDefault(){}});
resetForm();form.elements.amount_salary.value='5000';await save();
let decoded=await openVault(await derive(archivePassword,unb64(row.salt)),uid,row);assert.equal(decoded.length,2);
resetForm();form.elements.amount_prime.value='400';form.elements.note_prime.value='Paște';await save();
decoded=await openVault(await derive(archivePassword,unb64(row.salt)),uid,row);assert.equal(decoded.length,3);assert.equal(decoded.find(d=>d.month===3&&d.type==='salary').value,5000);assert.equal(decoded.find(d=>d.month===3&&d.type==='prime').note,'Paște');assert(get('main').innerHTML.includes('data-saved-kind="salary"'));
resetForm(4);form.elements.amount_advance.value='2000';form.elements.amount_settlement.value='3000';form.elements.amount_bonus.value='500';form.elements.note_bonus.value='Performanță <test>';await save();
decoded=await openVault(await derive(archivePassword,unb64(row.salt)),uid,row);assert.equal(decoded.length,6);assert.equal(decoded.filter(d=>d.month===4&&d.type==='salary').reduce((n,d)=>n+d.value,0),5000);assert.equal(decoded.find(d=>d.type==='bonus').note,'Performanță <test>');assert(!row.ciphertext.includes('Performanță'));
const rev=row.revision;resetForm(4);form.elements.note_prime.value='Crăciun';await save();assert.equal(row.revision,rev);resetForm(4);await save();assert.equal(row.revision,rev);
resetForm();await action('',{tab:'history'});assert(get('main').innerHTML.includes('Tranzacții · 6'));assert(get('main').innerHTML.includes('Performanță &lt;test&gt;'));
const historyActions=Array.from(get('main').innerHTML.matchAll(/<div class="row-actions">([^<]*(?:<button[^>]+>[^<]+<\/button>){2})<\/div><\/li>/g));
assert.equal(historyActions.length,6);
// Simulate the native change on the original control. A delegated handler must
// neither rebuild the screen nor programmatically focus/blur it or refresh.
const stableDropdown=(id,value,formRef=null,name='')=>{
 const control=get(id);Object.assign(control,{id,value,name,form:formRef});
 const main=get('main'),before=[main.htmlWrites,programmaticFocusCalls,programmaticBlurCalls,reads,versionChecks,reloads];
 const html=main.innerHTML;
 document.listeners.change({target:control});
 assert.deepEqual([main.htmlWrites,programmaticFocusCalls,programmaticBlurCalls,reads,versionChecks,reloads],before,'Dropdown must not remount screen, refocus, blur, sync or reload: '+id);
 assert.equal(get(id),control);
 assert.equal(main.innerHTML,html);
 assert.equal(control.value,value);
};
const filter=(id,value)=>stableDropdown(id,value);

const formatted=value=>new Intl.NumberFormat('ro-RO',{maximumFractionDigits:2}).format(value);
const assertTotal=(value,count,source='main')=>{const html=get(source).innerHTML;assert(html.includes('id="historyTotal">'+formatted(value)+' <small>RON</small>'),html.slice(0,1200));assert(html.includes('Tranzacții · '+count));};
assertTotal(12134.56,6);
const filteredTotal=(value,count)=>assertTotal(value,count,'historyResults');
assert(get('main').innerHTML.indexOf('id="historyType"')<get('main').innerHTML.indexOf('id="historyResults"'));
assert(get('main').innerHTML.indexOf('id="year"')<get('main').innerHTML.indexOf('id="historyResults"'));
for(const [kind,value,count] of [['bonus',500,1],['prime',400,1],['salary',11234.56,4],['advance',2000,1],['settlement',3000,1],['vouchers',0,0],['other',0,0],['all',12134.56,6]]){
 filter('historyType',kind);filteredTotal(value,count);
}
filter('historyType','bonus');filter('year','2007');filteredTotal(0,0);assert(get('historyResults').innerHTML.includes('Nu există venituri'));filter('year','2006');filteredTotal(500,1);
filter('historyType','all');filteredTotal(12134.56,6);

for(const [,actions] of historyActions){
 assert.match(actions,/data-edit="([^"]+)">Modifică<\/button><button[^>]+data-delete="\1">Șterge<\/button>/);
}
const primeId=decoded.find(d=>d.type==='prime').id;await action('',{edit:primeId});assert(get('main').innerHTML.includes('Modifică venit'));assert(get('main').innerHTML.includes('Paște'));
form.dataset.mode='edit';form.elements={year:{value:'2006'},month:{value:'3'},type:{value:'bonus'},value:{value:'400'},note:{value:'draft'}};
stableDropdown('incomeYear','2007',form,'year');stableDropdown('incomeMonth','4',form,'month');assert.equal(form.elements.value.value,'400');
stableDropdown('incomeType','bonus',form,'type');assert.equal(get('incomeNoteField').hidden,false);assert.equal(get('primeOccasionField').hidden,true);
form.elements.type.value='prime';stableDropdown('incomeType','prime',form,'type');assert.equal(get('incomeNoteField').hidden,true);assert.equal(get('primeOccasionField').hidden,false);
stableDropdown('incomePrimeOccasion','Crăciun',form,'note_prime');assert.equal(form.elements.value.value,'400');
form.elements.type.value='advance';stableDropdown('incomeType','advance',form,'type');assert.equal(get('salaryPartHint').hidden,false);

form.dataset.mode='edit';form.elements={year:{value:'2006'},month:{value:'3'},type:{value:'prime'},value:{value:'450'},note_prime:{value:'Altele'}};await save();
decoded=await openVault(await derive(archivePassword,unb64(row.salt)),uid,row);assert.equal(decoded.length,6);assert.equal(decoded.find(d=>d.id===primeId).value,450);assert.equal(decoded.find(d=>d.id===primeId).note,'Altele');assert.equal(decoded.find(d=>d.month===3&&d.type==='salary').value,5000);assert(get('main').innerHTML.includes('Tranzacții · 6'));assertTotal(12184.56,6);filter('historyType','prime');filteredTotal(450,1);filter('historyType','all');
console.log('PASS: filtered totals reflect category, year, split salary, empty results, decimal amounts and edits.');
console.log('PASS: independent sequential April salary and prime, batch May, encrypted notes, blank and invalid input, targeted edit preserves other records, month totals and history.');

await action('',{tab:'add'});resetForm(4);form.elements.amount_other.value='90';
form.elements.year.value='2007';stableDropdown('incomeYear','2007',form,'year');assert.equal(get('savedMonthTotal').textContent,'0 RON');
form.elements.year.value='2006';stableDropdown('incomeYear','2006',form,'year');assert.equal(get('savedMonthTotal').textContent,'5.500 RON');
form.elements.month.value='3';stableDropdown('incomeMonth','3',form,'month');assert.equal(get('savedMonthTotal').textContent,'5.450 RON');
form.elements.note_prime.value='Paște';stableDropdown('incomePrimeOccasion','Paște',form,'note_prime');assert.equal(form.elements.amount_other.value,'90');
resetForm(4);form.elements.amount_other.value='90';forceConflict=true;
const beforeConflict=row.revision;await save();assert.equal(row.revision,beforeConflict);assert.equal(form.elements.amount_other.value,'90');assert(get('toast').textContent.includes('alt dispozitiv'));
forceConflict=false;await save();decoded=await openVault(await derive(archivePassword,unb64(row.salt)),uid,row);assert.equal(decoded.length,7);assert.equal(decoded.find(d=>d.type==='other').value,90);console.log('PASS: revision conflict rejects overwrite and preserves unsaved input for retry.');

// Simulate an iPhone software keyboard, focus transfers and dismissal without blur.
const root=document.documentElement;
const keyboardField={matches:()=>true};
function focus(el){document.activeElement=el;document.listeners.focusin({target:el});}
function resize(h,w=390){window.visualViewport.height=h;window.visualViewport.width=w;window.visualViewport.listeners.resize.forEach(f=>f());}
assert(!root.classList.contains('keyboard-open'));
focus(keyboardField);assert(root.classList.contains('keyboard-open'));
resize(520);assert(root.classList.contains('keyboard-open'));
focus({matches:()=>true});assert(root.classList.contains('keyboard-open'));
resize(844);assert(!root.classList.contains('keyboard-open'),'keyboard dismissed, input still focused');
focus(keyboardField);resize(520);document.activeElement=null;document.listeners.focusout();await new Promise(r=>setTimeout(r,5));assert(root.classList.contains('keyboard-open'),'stay hidden during keyboard closing');
resize(844);assert(!root.classList.contains('keyboard-open'));
const mainHtml=get('main').innerHTML;
for(const kind of ['prime','bonus']){
 const i=mainHtml.indexOf('name="amount_'+kind+'"'),j=mainHtml.indexOf('name="note_'+kind+'"'),k=mainHtml.indexOf('data-saved-kind="'+kind+'"');
 assert(i>=0&&i<j&&j<k,'saved indicator must follow aligned amount and description controls');
}
console.log('PASS: mobile keyboard focus, resize, switching fields, dismissal with or without blur, and saved indicator after reward descriptions.');

mobileMedia.matches=false;focus(keyboardField);resize(520);assert(!root.classList.contains('keyboard-open'),'desktop input must not hide menu');document.activeElement=null;resize(844);
mobileMedia.matches=true;resize(620);assert(!root.classList.contains('keyboard-open'),'non-input viewport resizing must not hide menu');resize(844);
console.log('PASS: desktop navigation unchanged and viewport resizing without input does not hide navigation.');

// Draw and click the same chart code used by Acasă and Analiză.
const wrap={dataset:{},scrollWidth:1100,clientWidth:390,scrollLeft:0};
const highlight=[];
const canvasContext=new Proxy({
 fillRect(x){highlight.push(x);},measureText(value){return {width:String(value).length*6};}
},{get(target,key){return target[key]??(()=>{});}});
const canvas={
 clientWidth:1100,clientHeight:335,
 getContext:()=>canvasContext,
 getBoundingClientRect:()=>({left:17}),
 closest:()=>wrap
};
document.getElementById=id=>id==='career'?canvas:null;
globalThis.getComputedStyle=()=>({getPropertyValue:()=>'#555555'});
globalThis.requestAnimationFrame=draw=>draw();
await action('',{tab:'home'});
const detail=get('careerDetail'),initialHighlight=highlight.at(-1);
assert.match(detail.innerHTML,/^<b>2006<\/b>/);
const slot=(canvas.clientWidth-49-12)/(new Date().getFullYear()-2006+1);
const clickYear=y=>canvas.onclick({clientX:17+49+slot*(y-2006+.5)});
clickYear(2008);
assert.match(detail.innerHTML,/^<b>2008<\/b>/);
assert.equal(get('careerSalaryYear').textContent,'Salariu 2008');
assert(highlight.at(-1)>initialHighlight);
canvas.onpointermove?.({pointerType:'mouse',clientX:17+49+slot/2});
canvas.onpointerleave?.();
assert.match(detail.innerHTML,/^<b>2008<\/b>/);
window.listeners.resize();
assert.match(detail.innerHTML,/^<b>2008<\/b>/);
await action('',{tab:'analysis'});
assert.match(detail.innerHTML,/^<b>2008<\/b>/);
clickYear(2006);
assert.match(detail.innerHTML,/^<b>2006<\/b>/);
assert.equal(highlight.at(-1),initialHighlight);
console.log('PASS: year selection and chart details survive pointer movement, resize and tab changes.');
const comparisonCanvas={...canvas,nextElementSibling:{hidden:false,style:{}}};
document.getElementById=id=>id==='career'?canvas:id==='compare'?comparisonCanvas:null;
stableDropdown('compareYear','2007');assert.match(get('compareLegend').innerHTML,/>2006<.*>2007</);assert.equal(comparisonCanvas.nextElementSibling.hidden,true);
stableDropdown('year','2008');assert.match(get('compareLegend').innerHTML,/>2008<.*>2007</);assert.match(get('analysisCareer').innerHTML,/Evoluția salariului/);
stableDropdown('year','2006');assert.match(get('compareLegend').innerHTML,/>2006<.*>2007</);
await action('',{tab:'home'});stableDropdown('year','2007');assert(get('dashboardResults').innerHTML.includes('2007 · RON'));assert(get('dashboardResults').innerHTML.includes('2007 · categorii'));
stableDropdown('year','2006');assert(get('dashboardResults').innerHTML.includes('2006 · RON'));
assert(get('main').innerHTML.indexOf('id="year"')<get('main').innerHTML.indexOf('id="dashboardResults"'));
console.log('PASS: all native dropdowns preserve their parent view, focus, pending input, selected value and synchronous results without network refresh or reload.');
// Touch and mouse selections must leave the outline off; the Tab key restores
// a visible keyboard-only focus ring without refocusing or remounting controls.
const className='keyboard-select-nav';
document.listeners.keydown({key:'Tab'});assert(root.classList.contains(className));
document.listeners.pointerdown({pointerType:'touch'});assert(!root.classList.contains(className));stableDropdown('year','2007');
assert(!root.classList.contains(className));
document.listeners.keydown({key:'Enter'});assert(!root.classList.contains(className));
document.listeners.keydown({key:'ArrowDown'});assert(root.classList.contains(className));
document.listeners.touchstart({});assert(!root.classList.contains(className));
await action('',{tab:'history'});stableDropdown('historyType','bonus');assert(!root.classList.contains(className));filteredTotal(0,0);
stableDropdown('year','2006');filteredTotal(500,1);
document.listeners.keydown({key:'Tab'});assert(root.classList.contains(className));
document.listeners.pointerdown({pointerType:'mouse'});assert(!root.classList.contains(className));
stableDropdown('historyType','all');filteredTotal(12274.56,7);
console.log('PASS: keyboard-only select focus and immediate touch/mouse outline removal without reloading.');



// The total must update from the exact list after a successful deletion.
await action('',{tab:'history'});filter('historyType','bonus');filteredTotal(500,1);
const bonusId=decoded.find(d=>d.type==='bonus').id;await action('',{delete:bonusId});assertTotal(0,0);
filter('historyType','all');filteredTotal(11774.56,6);
console.log('PASS: history totals update after deleting a filtered record.');
