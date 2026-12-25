
import assert from 'node:assert/strict';
import {derive,random,b64,seal,rotateArchive} from './vault.mjs';
const uid='fictional-test-owner',email='fictional@example.invalid';
let accountPassword='fictional-account-secret-83!',archivePassword='fictional-archive-passphrase-42!',salt=random(16);
const records=[{id:crypto.randomUUID(),year:2006,month:0,type:'salary',value:1234.56}];
let row={user_id:uid,crypto_version:1,revision:1,salt:b64(salt),...await seal(await derive(archivePassword,salt),uid,1,records)};
let authenticated=false;
globalThis.fetch=async (url,options)=>{
 const reply=(value,status=200)=>new Response(status===204?null:JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
 if(url.includes('/auth/v1/token?grant_type=password')){
  const p=JSON.parse(options.body);if(p.email!==email||p.password!==accountPassword)return reply({error_code:'invalid_credentials'},400);
  authenticated=true;return reply({user:{id:uid,email},access_token:'fictional-token',refresh_token:'fictional-refresh',expires_at:Math.floor(Date.now()/1000)+3600});
 }
 if(url.includes('/auth/v1/logout')){authenticated=false;return reply(null,204);}
 if(url.includes('/rest/v1/myincome_vault')){assert(authenticated);assert.equal(options.headers.Authorization,'Bearer fictional-token');return reply([row]);}
 throw Error('Unexpected mocked route');
};
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
function node(){
 return {hidden:false,value:'',checked:false,disabled:false,required:false,open:false,children:[],dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},listeners:{},addEventListener(k,f){this.listeners[k]=f;},querySelector(){return node()},querySelectorAll(){return []},getAnimations(){return []},replaceChildren(){this.innerHTML=''},blur(){},close(){this.open=false},showModal(){this.open=true}};
}
const elements=new Map(),select=s=>{if(!elements.has(s))elements.set(s,node());return elements.get(s)};
globalThis.document={documentElement:node(),querySelector:select,querySelectorAll:()=>[],getElementById:()=>null,listeners:{},addEventListener(k,f){this.listeners[k]=f;}};
globalThis.window={addEventListener(){},scrollTo(){},scrollY:0};
globalThis.matchMedia=()=>({matches:true});globalThis.requestAnimationFrame=()=>0;
globalThis.confirm=()=>true;globalThis.setInterval=()=>0;
await import('./app.mjs');
const get=id=>select('#'+id),submit=()=>get('unlock').listeners.submit({preventDefault(){}});
const login=async(pass=accountPassword)=>{get('email').value=email;get('accountPassword').value=pass;await submit()};
const archive=async(pass=archivePassword,remember=false)=>{get('password').value=pass;get('rememberDevice').checked=remember;await submit()};
const lock=()=>get('lock').onclick();
const storageKey='myincome-trusted-device-v1:'+uid;
const click=async id=>document.listeners.click({target:{closest:()=>({id,dataset:{}})}});
const open=()=>assert.equal(get('app').hidden,false),locked=()=>assert.equal(get('app').hidden,true);
await login();locked();assert.equal(get('vaultFields').hidden,false);assert.equal(get('rememberDevice').checked,false);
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
lock();accountPassword='short-password';await login();locked();assert.equal(get('rememberDevice').disabled,true);await archive(archivePassword,true);open();assert(!storage.has(storageKey));
console.log('PASS: mocked full login flow, opt-in, repeated account-only login, wrong passwords, forget, corruption, account/vault rotation, device storage clearing, weak account restriction.');
