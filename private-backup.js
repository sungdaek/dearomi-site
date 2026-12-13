(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 root.DearomiPrivateBackup=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const FORMAT='dearomi-records-v1',ITERATIONS=600000,MAX_BYTES=1024*1024;
 const encoder=new TextEncoder(),decoder=new TextDecoder();
 function bytesToBase64(bytes){
  if(typeof Buffer!=='undefined')return Buffer.from(bytes).toString('base64');
  let out='';for(const byte of bytes)out+=String.fromCharCode(byte);return btoa(out);
 }
 function base64ToBytes(value){
  if(typeof value!=='string'||!/^[A-Za-z0-9+/]*={0,2}$/.test(value)||value.length>3*MAX_BYTES)return null;
  try{return typeof Buffer!=='undefined'?new Uint8Array(Buffer.from(value,'base64')):Uint8Array.from(atob(value),c=>c.charCodeAt(0))}catch(_){return null}
 }
 function cleanRecords(input){
  if(!Array.isArray(input)||input.length>2000)throw Error('INVALID_RECORDS');
  return input.map(row=>{
   if(!row||typeof row!=='object'||!Number.isSafeInteger(row.id)||row.id<0||typeof row.topic!=='string'||row.topic.length>2000||!Array.isArray(row.ans)||row.ans.length>10||row.ans.some(x=>typeof x!=='string'||x.length>2000))throw Error('INVALID_RECORDS');
   return {id:row.id,seg:row.seg==='employee'?'employee':'personal',org:typeof row.org==='string'?row.org.slice(0,100):'',topic:row.topic,ans:row.ans,version:Number.isSafeInteger(row.version)?row.version:3,hyp:row.hyp==='y'?'y':null};
  });
 }
 function keyMaterial(secret){if(typeof secret!=='string'||secret.length<12)throw Error('SHORT_PASSWORD');return secret}
 async function key(secret,salt,usage,cryptoApi,iterations){
  const material=await cryptoApi.subtle.importKey('raw',encoder.encode(keyMaterial(secret)),'PBKDF2',false,['deriveKey']);
  return cryptoApi.subtle.deriveKey({name:'PBKDF2',salt,iterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,[usage]);
 }
 async function encrypt(records,secret,cryptoApi=globalThis.crypto){
  const payload=encoder.encode(JSON.stringify({records:cleanRecords(records)}));
  if(payload.length>MAX_BYTES)throw Error('TOO_LARGE');
  if(!cryptoApi?.subtle||!cryptoApi.getRandomValues)throw Error('CRYPTO_UNAVAILABLE');
  const salt=cryptoApi.getRandomValues(new Uint8Array(16)),iv=cryptoApi.getRandomValues(new Uint8Array(12));
  const cipher=await cryptoApi.subtle.encrypt({name:'AES-GCM',iv},await key(secret,salt,'encrypt',cryptoApi,ITERATIONS),payload);
  return JSON.stringify({format:FORMAT,kdf:'PBKDF2-SHA256',iterations:ITERATIONS,salt:bytesToBase64(salt),iv:bytesToBase64(iv),ciphertext:bytesToBase64(new Uint8Array(cipher))});
 }
 async function decrypt(file,secret,cryptoApi=globalThis.crypto){
  if(typeof file!=='string'||file.length>3*MAX_BYTES)throw Error('INVALID_BACKUP');
  let packageData;try{packageData=JSON.parse(file)}catch(_){throw Error('INVALID_BACKUP')}
  if(!packageData||packageData.format!==FORMAT||packageData.kdf!=='PBKDF2-SHA256'||![310000,ITERATIONS].includes(packageData.iterations))throw Error('INVALID_BACKUP');
  const salt=base64ToBytes(packageData.salt),iv=base64ToBytes(packageData.iv),ciphertext=base64ToBytes(packageData.ciphertext);
  if(salt?.length!==16||iv?.length!==12||!ciphertext?.length||ciphertext.length>MAX_BYTES+16)throw Error('INVALID_BACKUP');
  if(!cryptoApi?.subtle)throw Error('CRYPTO_UNAVAILABLE');
  let plain;try{plain=await cryptoApi.subtle.decrypt({name:'AES-GCM',iv},await key(secret,salt,'decrypt',cryptoApi,packageData.iterations),ciphertext)}catch(_){throw Error('DECRYPT_FAILED')}
  let data;try{data=JSON.parse(decoder.decode(plain))}catch(_){throw Error('INVALID_BACKUP')}
  return cleanRecords(data?.records);
 }
 function merge(current,restored){
  const existing=cleanRecords(current),incoming=cleanRecords(restored),seen=new Set(existing.map(r=>JSON.stringify([r.topic,r.ans,r.id]))),ids=new Set(existing.map(r=>r.id));
  let next=Math.max(Date.now(),...ids)+1,added=0;
  for(const row of incoming){const fingerprint=JSON.stringify([row.topic,row.ans,row.id]);if(seen.has(fingerprint))continue;seen.add(fingerprint);if(ids.has(row.id))row.id=next++;ids.add(row.id);existing.push(row);added++}
  if(existing.length>2000)throw Error('TOO_LARGE');
  existing.sort((a,b)=>b.id-a.id);return {records:existing,added};
 }
 return {encrypt,decrypt,merge};
});
