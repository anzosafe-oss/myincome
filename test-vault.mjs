import assert from 'node:assert/strict';
import {derive,random,b64,seal,open} from './vault.mjs';
const uid='fictional-test-owner',salt=random(16),key=await derive('fictional-long-passphrase',salt),wrong=await derive('different-long-passphrase',salt);
const records=[{id:crypto.randomUUID(),year:2006,month:0,type:'salary',value:1234.56}];
const row={...await seal(key,uid,1,records),crypto_version:1,revision:1,salt:b64(salt)};
assert.deepEqual(await open(key,uid,row),records); assert(!row.ciphertext.includes('1234.56'));
assert.notEqual((await seal(key,uid,1,records)).iv,row.iv);
await assert.rejects(open(wrong,uid,row)); await assert.rejects(open(key,'other',row)); await assert.rejects(open(key,uid,{...row,revision:2}));
let changed=row.ciphertext[0]==='A'?'B':'A';await assert.rejects(open(key,uid,{...row,ciphertext:changed+row.ciphertext.slice(1)}));
assert.deepEqual(await open(key,uid,{...await seal(key,uid,2,[]),revision:2,crypto_version:1}),[]);
console.log('PASS: encrypted round-trip, unique IV, wrong key, wrong owner, revision/tamper rejection, empty vault');
const {rotateArchive}=await import('./vault.mjs');
const rotated=await rotateArchive(uid,row,'fictional-long-passphrase','new-fictional-passphrase-2');
assert.equal(rotated.row.revision,2);assert.notEqual(rotated.row.salt,row.salt);assert.notEqual(rotated.row.ciphertext,row.ciphertext);assert.deepEqual(await open(rotated.key,uid,rotated.row),records);
await assert.rejects(open(key,uid,rotated.row));await assert.rejects(rotateArchive(uid,row,'wrong-incorrect-passphrase','new-fictional-passphrase-2'));
assert.deepEqual(await open(key,uid,row),records);console.log('PASS: password rotation preserves data; old key rejected by new vault; old backup remains readable with old key');

const {deriveDeviceKey,wrapDeviceArchive,unwrapDeviceArchive}=await import('./vault.mjs');
const deviceSalt=b64(random(16)),accountPassword='fictional-account-secret-83!',deviceKey=await deriveDeviceKey(accountPassword,deviceSalt);
const envelope=await wrapDeviceArchive('fictional-long-passphrase',uid,row.salt,deviceSalt,deviceKey);
assert.equal(Object.keys(envelope).sort().join(','),'archiveSalt,deviceSalt,iv,version,wrapped');
assert(!JSON.stringify(envelope).includes(accountPassword));assert(!JSON.stringify(envelope).includes('fictional-long-passphrase'));
const unlocked=await unwrapDeviceArchive(envelope,uid,row.salt,deviceKey);assert.equal(unlocked.extractable,false);
assert.deepEqual(await open(unlocked,uid,row),records);
const nextDevice=await deriveDeviceKey(accountPassword,deviceSalt);assert.deepEqual(await open(await unwrapDeviceArchive(envelope,uid,row.salt,nextDevice),uid,row),records);
const badAccount=await deriveDeviceKey('different-account-secret-29!',deviceSalt);
await assert.rejects(unwrapDeviceArchive(envelope,uid,row.salt,badAccount));
await assert.rejects(unwrapDeviceArchive(envelope,'other-owner',row.salt,deviceKey));
await assert.rejects(unwrapDeviceArchive(envelope,uid,rotated.row.salt,deviceKey));
const altered=envelope.wrapped[0]==='A'?'B':'A';await assert.rejects(unwrapDeviceArchive({...envelope,wrapped:altered+envelope.wrapped.slice(1)},uid,row.salt,deviceKey));
await assert.rejects(unwrapDeviceArchive({...envelope,version:2},uid,row.salt,deviceKey));
await assert.rejects(deriveDeviceKey('short',deviceSalt));
assert.notEqual((await wrapDeviceArchive('fictional-long-passphrase',uid,row.salt,deviceSalt,deviceKey)).iv,envelope.iv);
console.log('PASS: trusted-device envelope, repeat login, wrong account password, owner/salt/version/tamper rejection, unique IV, strong-password minimum and non-extractable runtime key');

// Verify compatibility with an envelope produced by the 1.0.5 wrapKey API.
const enc=new TextEncoder(),material=await crypto.subtle.importKey('raw',enc.encode(accountPassword),'PBKDF2',false,['deriveKey']);
const legacyDevice=await crypto.subtle.deriveKey({name:'PBKDF2',salt:Uint8Array.from(atob(deviceSalt),c=>c.charCodeAt(0)),iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['wrapKey']);
const archiveMaterial=await crypto.subtle.importKey('raw',enc.encode('fictional-long-passphrase'),'PBKDF2',false,['deriveKey']);
const legacyArchive=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},archiveMaterial,{name:'AES-GCM',length:256},true,['encrypt','decrypt']);
const legacyIv=random(12),legacyWrapped=await crypto.subtle.wrapKey('raw',legacyArchive,legacyDevice,{name:'AES-GCM',iv:legacyIv,additionalData:enc.encode(JSON.stringify(['MyIncome:trusted-device:v1',uid,row.salt,deviceSalt])),tagLength:128});
assert.deepEqual(await open(await unwrapDeviceArchive({version:1,archiveSalt:row.salt,deviceSalt,iv:b64(legacyIv),wrapped:b64(new Uint8Array(legacyWrapped))},uid,row.salt,deviceKey),uid,row),records);
console.log('PASS: v1.0.5 envelope compatibility');

const partRecords=[{...records[0],salaryPart:'advance'},{...records[0],id:crypto.randomUUID(),salaryPart:'settlement'},{...records[0],id:crypto.randomUUID(),type:'bonus',note:'<exemplu> & text'}];const partRow={...row,...await seal(key,uid,1,partRecords)};assert.deepEqual(await open(key,uid,partRow),partRecords);assert(!partRow.ciphertext.includes('exemplu'));assert.deepEqual(await open(key,uid,row),records);const {valid}=await import('./vault.mjs');assert.throws(()=>valid([{...records[0],salaryPart:'wrong'}]));assert.throws(()=>valid([{...records[0],note:'not a reward'}]));assert.throws(()=>valid([{...records[0],type:'prime',note:'a'.repeat(301)}]));console.log('PASS: salary parts, encrypted reward notes, backwards compatibility and validation');
