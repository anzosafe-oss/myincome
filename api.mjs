import {URL,PUBLISHABLE_KEY} from './config.mjs';
let session=null, refreshPromise=null, generation=0;
async function request(path,options={},token=null){
 const r=await fetch(URL+path,{method:options.method||'GET',headers:{apikey:PUBLISHABLE_KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(options.headers||{})},body:options.body===undefined?undefined:JSON.stringify(options.body),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok){let code='';try{const body=await r.json();code=body.error_code||body.code||'';}catch{}let message='Conexiunea cu arhiva nu a reușit.';if(path.includes('/auth/v1/token?grant_type=password')){if(code==='email_not_confirmed')message='Adresa de e-mail nu a fost confirmată în Supabase.';else if(r.status===429)message='Prea multe încercări. Așteaptă câteva minute.';else if(code==='invalid_credentials'||code==='user_not_found'||[400,401,403].includes(r.status))message='E-mail sau parolă incorectă. La prima utilizare, contul dedicat trebuie creat în Supabase.';else message='Serviciul de autentificare nu este disponibil momentan.';}else if(r.status===409)message='Conflict de sincronizare. Actualizează înainte de a salva.';else if(r.status===401||r.status===403)message='Acces refuzat. Verifică autentificarea.';const e=new Error(message);e.status=r.status;throw e;}
 return r.status===204?null:await r.json();
}
export async function login(email,password){const g=++generation;const s=await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}}); if(g!==generation)throw Error('Sesiune închisă.');if(!s.user?.id||!s.access_token||!s.refresh_token)throw Error('Autentificare incompletă.'); session=s;return s.user.id;}
export async function clear(){const token=session?.access_token; generation++;session=null;refreshPromise=null;if(token)try{await request('/auth/v1/logout?scope=local',{method:'POST'},token)}catch{}}
async function token(){if(!session)throw Error('Autentifică-te din nou.');if(Date.now()/1000 < (session.expires_at||0)-60)return session.access_token;if(!refreshPromise){const g=generation,rt=session.refresh_token;refreshPromise=request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:rt}}).then(s=>{if(g!==generation)throw Error('Sesiune închisă.');session=s;return s.access_token;}).finally(()=>{if(g===generation)refreshPromise=null;});}return refreshPromise;}
function path(uid){return '/rest/v1/myincome_vault?user_id=eq.'+encodeURIComponent(uid);}
export async function read(uid){const rows=await request(path(uid)+'&select=user_id,salt,iv,ciphertext,revision,crypto_version',{},await token());if(!Array.isArray(rows)||rows.length>1)throw Error('Răspuns invalid.');return rows[0]||null;}
export async function insert(row){const rows=await request('/rest/v1/myincome_vault',{method:'POST',headers:{Prefer:'return=representation'},body:row},await token());if(rows?.length!==1)throw Error('Arhiva nu a fost creată.');return rows[0];}
export async function update(uid,rev,row){const rows=await request(path(uid)+'&revision=eq.'+rev,{method:'PATCH',headers:{Prefer:'return=representation'},body:row},await token());if(rows?.length!==1)throw Error('Arhiva s-a schimbat pe alt dispozitiv. Apasă actualizează și reîncearcă.');return rows[0];}
// The current account password is verified by a fresh Auth sign-in, never by the vault.
export async function changeAccountPassword(currentPassword,newPassword){
 if(!session?.user?.email||!session?.user?.id)throw Error('Autentifică-te din nou.');
 const email=session.user.email,uid=session.user.id,g=generation;
 let fresh;try{fresh=await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password:currentPassword}})}catch{throw Error('Parola actuală a contului este incorectă sau autentificarea nu este disponibilă.');}
 if(g!==generation||fresh.user?.id!==uid||!fresh.access_token)throw Error('Sesiune schimbată.');
 const oldToken=session.access_token;session=fresh;
 try{await request('/auth/v1/user',{method:'PUT',body:{password:newPassword,current_password:currentPassword}},fresh.access_token);}
 catch(e){throw Error('Parola contului nu a putut fi schimbată. Verifică cerințele Supabase și încearcă din nou.');}
 finally{if(oldToken&&oldToken!==fresh.access_token)try{await request('/auth/v1/logout?scope=local',{method:'POST'},oldToken)}catch{}}
}
