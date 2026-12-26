const enc = new TextEncoder(), dec = new TextDecoder('utf-8', {fatal:true});
export const ITERATIONS=600000;
export const b64 = a => {let s=''; for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192)); return btoa(s);};
export const unb64 = s => Uint8Array.from(atob(s),x=>x.charCodeAt(0));
export const random = n => crypto.getRandomValues(new Uint8Array(n));
async function deriveArchiveKey(passphrase,salt,extractable=false){
 if(typeof passphrase!=='string'||passphrase.length<16||salt.length!==16) throw Error('Parola arhivei trebuie să aibă minimum 16 caractere.');
 const material=await crypto.subtle.importKey('raw',enc.encode(passphrase),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITERATIONS,hash:'SHA-256'},material,{name:'AES-GCM',length:256},extractable,['encrypt','decrypt']);
}
export const derive=(passphrase,salt)=>deriveArchiveKey(passphrase,salt);
const aad=(uid,rev)=>enc.encode(`MyIncome:v1:${uid}:${rev}`);
export async function seal(key,uid,revision,records){
 const iv=random(12);
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(uid,revision),tagLength:128},key,enc.encode(JSON.stringify({version:1,records})));
 return {iv:b64(iv),ciphertext:b64(new Uint8Array(cipher))};
}
export function valid(records){
 const types=['salary','prime','bonus','vouchers','other'];
 if(!Array.isArray(records)||records.length>25000)throw Error('Arhiva nu are formatul acceptat.');
 const ids=new Set();
 for(const r of records){if(!r||typeof r.id!=='string'||!/^[-0-9a-f]{36}$/i.test(r.id)||ids.has(r.id)||!Number.isInteger(r.year)||r.year<2006||r.year>2100||!Number.isInteger(r.month)||r.month<0||r.month>11||!types.includes(r.type)||!Number.isFinite(r.value)||r.value<=0||r.value>1e10||Math.abs(r.value*100-Math.round(r.value*100))>0.001)throw Error('Înregistrare invalidă.');if(r.salaryPart!==undefined&&(r.type!=='salary'||!['advance','settlement'].includes(r.salaryPart)))throw Error('Tip de salariu invalid.');if(r.note!==undefined&&(!['prime','bonus'].includes(r.type)||typeof r.note!=='string'||r.note.length>300))throw Error('Descriere invalidă.');ids.add(r.id);}
 return records;
}
export async function open(key,uid,row){
 if(row.crypto_version!==1||!Number.isSafeInteger(row.revision)||row.revision<1)throw Error('Versiune necunoscută.');
 const iv=unb64(row.iv); if(iv.length!==12)throw Error('Arhivă invalidă.');
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad(uid,row.revision),tagLength:128},key,unb64(row.ciphertext));
 const payload=JSON.parse(dec.decode(bytes)); if(payload.version!==1)throw Error('Versiune necunoscută.'); return valid(payload.records);
}
// Re-encrypt the latest authenticated archive under a fresh salt and key.
// This does not mutate the existing row. The caller must commit with a revision check.
export async function rotateArchive(uid,row,currentPass,newPass){
 if(currentPass===newPass)throw Error('Alege o parolă diferită.');
 const currentKey=await derive(currentPass,unb64(row.salt));
 let records;try{records=await open(currentKey,uid,row)}catch{throw Error('Parola actuală a arhivei este incorectă.');}
 const salt=random(16),key=await derive(newPass,salt),revision=row.revision+1;
 if(!Number.isSafeInteger(revision))throw Error('Revizie invalidă.');
 const encrypted=await seal(key,uid,revision,records);
 const candidate={...row,...encrypted,salt:b64(salt),revision};
 // Verify the exact candidate before the server-side compare-and-swap.
 await open(key,uid,candidate);
 return {key,records,row:candidate};
}

/* Trusted device: password-protected local envelope, never a plaintext key or password. */
function fixedB64(value, bytes){
 if(typeof value!=='string'||value.length!==4*Math.ceil(bytes/3))throw Error('Format local invalid.');
 const decoded=unb64(value);
 if(decoded.length!==bytes||b64(decoded)!==value)throw Error('Format local invalid.');
 return decoded;
}
export async function deriveDeviceKey(accountPassword,deviceSalt){
 if(typeof accountPassword!=='string'||accountPassword.length<16)throw Error('Pentru memorare, parola contului trebuie să aibă minimum 16 caractere.');
 return derive(accountPassword,fixedB64(deviceSalt,16));
}
const deviceAad=(uid,archiveSalt,deviceSalt)=>enc.encode(JSON.stringify(['MyIncome:trusted-device:v1',uid,archiveSalt,deviceSalt]));
export async function wrapDeviceArchive(archivePassword,uid,archiveSalt,deviceSalt,deviceKey){
 const exportable=await deriveArchiveKey(archivePassword,fixedB64(archiveSalt,16),true);
 fixedB64(deviceSalt,16);
 const iv=random(12);
 const raw=new Uint8Array(await crypto.subtle.exportKey('raw',exportable));
 try{
  const wrapped=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:deviceAad(uid,archiveSalt,deviceSalt),tagLength:128},deviceKey,raw);
  return {version:1,archiveSalt,deviceSalt,iv:b64(iv),wrapped:b64(new Uint8Array(wrapped))};
 }finally{raw.fill(0);}
}
export async function unwrapDeviceArchive(record,uid,archiveSalt,deviceKey){
 if(!record||record.version!==1||record.archiveSalt!==archiveSalt)throw Error('Autorizare locală expirată.');
 fixedB64(archiveSalt,16);fixedB64(record.deviceSalt,16);
 const iv=fixedB64(record.iv,12),wrapped=fixedB64(record.wrapped,48);
 const raw=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:deviceAad(uid,archiveSalt,record.deviceSalt),tagLength:128},deviceKey,wrapped));
 try{if(raw.length!==32)throw Error('Cheie locală invalidă.');return await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);}finally{raw.fill(0);}
}
