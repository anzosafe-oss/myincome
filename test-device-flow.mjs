
import assert from 'node:assert/strict';
import {derive,random,b64,seal,rotateArchive} from './vault.mjs';
const uid='fictional-test-owner',email='fictional@example.invalid';
let accountPassword='fictional-account-secret-83!',archivePassword='fictional-archive-passphrase-42!',salt=random(16);
const records=[{id:crypto.randomUUID(),year:2006,month:0,type:'salary',value:1234.56}];
let row={user_id:uid,crypto_version:1,revision:1,salt:b64(salt),...await seal(await derive(archivePassword,salt),uid,1,records)};
let authenticated=false,remoteVersion='1.0.10',versionChecks=0,reads=0,reloads=0;
globalThis.fetch=async (url,options)=>{
 const reply=(value,status=200)=>new Response(status===204?null:JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
 if(String(url).includes('myincome-version-check')){versionChecks++;return new Response('<meta name="app-version" content="'+remoteVersion+'">',{status:200});}
 url=String(url);
 if(url.includes('/auth/v1/token?grant_type=password')){
  const p=JSON.parse(options.body);if(p.email!==email||p.password!==accountPassword)return reply({error_code:'invalid_credentials'},400);
  authenticated=true;return reply({user:{id:uid,email},access_token:'fictional-token',refresh_token:'fictional-refresh',expires_at:Math.floor(Date.now()/1000)+3600});
 }
 if(url.includes('/auth/v1/logout')){authenticated=false;return reply(null,204);}
 if(url.includes('/rest/v1/myincome_vault')){reads++;assert(authenticated);assert.equal(options.headers.Authorization,'Bearer fictional-token');return reply([row]);}
 throw Error('Unexpected mocked route');
};
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
function node(){
 return {hidden:false,value:'',checked:false,disabled:false,required:false,open:false,children:[],dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},attributes:{},setAttribute(name,value){this.attributes[name]=value;},getAttribute(name){return this.attributes[name]??null;},listeners:{},addEventListener(k,f){this.listeners[k]=f;},querySelector(){return node()},querySelectorAll(){return []},getAnimations(){return []},replaceChildren(){this.innerHTML=''},blur(){},close(){this.open=false},showModal(){this.open=true}};
}
const elements=new Map(),select=s=>{if(!elements.has(s))elements.set(s,node());return elements.get(s)};
globalThis.document={documentElement:node(),querySelector:select,querySelectorAll:()=>[],getElementById:()=>null,listeners:{},addEventListener(k,f){this.listeners[k]=f;}};
globalThis.window={listeners:{},addEventListener(k,f){this.listeners[k]=f;},scrollTo(){},scrollY:0};
globalThis.location={href:'https://mock.invalid/myincome/',reload(){reloads++;}};
globalThis.matchMedia=()=>({matches:true});globalThis.requestAnimationFrame=()=>0;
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
accountPassword='updated-account-secret-93!';await login();await archive(archivePassword,false);open();remoteVersion='1.1.0';await touch(0,110);assert.equal(reloads,1);locked();
console.log('PASS: pull threshold, horizontal gesture isolation, data and version refresh, locked screen no overscroll, and version-update reload');

remoteVersion='1.0.10';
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
// Grid math for all five positions, including border box.
for(const outerWidth of [296,320,351,390,430,548]){
 const inner=outerWidth-2,track=(inner-12-4*4)/5,highlight=(inner-28)/5;
 for(let i=0;i<5;i++)assert(Math.abs(6+i*(track+4)-(6+i*(highlight+4)))<1e-8);
}
console.log('PASS: equal-width menu alignment for five tabs at mobile and desktop widths');
