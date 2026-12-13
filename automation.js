/* Local-only deterministic scheduler. No AI, personal records, network or native APIs. */
(function(root){
 'use strict';
 const KEY='mindtree.automation.v1', LOCK=KEY, DAY=86400000, GRACE=300000;
 const KINDS=Object.freeze({
  morning:{label:'아침 컨디션 확인',message:'AI건강루틴 알림 · Dearomi가 알려드려요. 오늘의 작은 실천을 선택해 보세요.',route:'me'},
  break:{label:'업무 중 휴식',message:'AI건강루틴 알림 · Dearomi가 알려드려요. 잠깐 쉬어갈 시간이에요.',route:'forest'},
  stretch:{label:'가볍게 몸 움직이기',message:'AI건강루틴 알림 · Dearomi가 알려드려요. 편안한 범위에서 가볍게 움직여 보세요.',route:'forest'},
  water:{label:'물 마시기',message:'AI건강루틴 알림 · Dearomi가 알려드려요. 물 한 잔과 함께 잠깐 쉬어가세요.',route:'home'},
  work:{label:'업무 정리',message:'AI건강루틴 알림 · Dearomi가 알려드려요. 오늘 할 일 중 먼저 할 한 가지를 골라 보세요.',route:'chat'},
  evening:{label:'저녁 자기보고',message:'AI건강루틴 알림 · Dearomi가 알려드려요. 오늘의 경험을 돌아볼 시간이에요.',route:'me'},
  weekly:{label:'나의 주간 발견',message:'AI건강루틴 알림 · Dearomi가 알려드려요. 이번 주에 남긴 기록을 직접 살펴보세요.',route:'me'},
  checkin:{label:'먼저 안부 묻기',message:'Dearomi예요. 오늘은 어떻게 지내고 계신가요?',route:'chat'},
  followup:{label:'실천 후 다시 보기',message:'AI건강루틴 알림 · Dearomi가 알려드려요. 선택한 실천을 돌아볼 시간이에요.',route:'me'}
 });
 const REPEATS=['daily','weekdays','weekly','once'];
 const STATUSES=['enabled','disabled','paused','revoked'];
 const PENDING=['pending','retry_wait'];
 const CONSENT_TEXT='정한 시간에 앱 내 알림을 만드는 데 동의합니다. 일정과 실행 이력만 이 브라우저에 저장하며 대화·건강·검색 기록은 읽거나 전송하지 않습니다. 앱이 닫히면 실행되지 않을 수 있습니다. 언제든 끄거나 동의를 철회할 수 있습니다.';
 function fail(code){const e=new Error(code);e.code=code;throw e;}
 function uid(){return root.crypto&&root.crypto.randomUUID?root.crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);}
 function empty(){return {schema_version:1,rules:[],executions:[],consents:[],inbox:[],audit:[],connected_data_sources:[]};}
 function clone(v){return JSON.parse(JSON.stringify(v));}
 function koreaDate(ms){return new Date(ms+9*3600000).toISOString().slice(0,10);}
 function dateValid(d){return typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;}
 function config(input){
  if(!input||!Object.prototype.hasOwnProperty.call(KINDS,input.kind))fail('INVALID_KIND');
  if(!REPEATS.includes(input.repeat)||typeof input.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.time))fail('INVALID_SCHEDULE');
  if(input.timezone!=='Asia/Seoul'||input.channel!=='in_app'||input.data_scope!=='schedule_only')fail('UNSUPPORTED_SCOPE');
  if(input.notify!==undefined&&typeof input.notify!=='boolean')fail('INVALID_NOTIFICATION');
  const out={kind:input.kind,time:input.time,repeat:input.repeat,timezone:'Asia/Seoul',channel:'in_app',data_scope:'schedule_only',notify:input.notify!==false};
  if(input.repeat==='weekly'){if(!Number.isInteger(input.weekday)||input.weekday<0||input.weekday>6)fail('INVALID_WEEKDAY');out.weekday=input.weekday;}
  if(input.repeat==='once'){if(!dateValid(input.date))fail('INVALID_DATE');out.date=input.date;}
  // Never accept additional data scopes, recipients, payloads or executable code.
  if(input.connected_source_id||input.recipient||input.payload||input.script||input.scopes)fail('UNSUPPORTED_SCOPE');
  return out;
 }
 function nextAt(rule,after){
  config(rule);
  if(rule.repeat==='once'){const t=Date.parse(rule.date+'T'+rule.time+':00+09:00');return t>after?t:null;}
  const midnight=Date.parse(koreaDate(after)+'T00:00:00Z');
  for(let i=0;i<8;i++){
   const d=new Date(midnight+i*DAY),day=d.getUTCDay();
   if(rule.repeat==='weekdays'&&(day===0||day===6)||rule.repeat==='weekly'&&day!==rule.weekday)continue;
   const at=Date.parse(d.toISOString().slice(0,10)+'T'+rule.time+':00+09:00');
   if(at>after)return at;
  }
  return null;
 }
 function validStore(s){
  if(!s||s.schema_version!==1)fail('INVALID_STORAGE');
  for(const k of ['rules','executions','consents','inbox','audit','connected_data_sources'])if(!Array.isArray(s[k]))fail('INVALID_STORAGE');
  if(s.rules.length>20||s.connected_data_sources.length)fail('INVALID_STORAGE');
  const ids=new Set();
  for(const r of s.rules){
   try{config(r);}catch(_){fail('INVALID_STORAGE');}
   if(typeof r.id!=='string'||ids.has(r.id)||r.owner!=='browser_local'||!Number.isInteger(r.version)||r.version<1||!STATUSES.includes(r.status)||!Number.isFinite(r.cursor)||!Number.isFinite(r.created_at)||typeof r.consent_id!=='string')fail('INVALID_STORAGE');
   ids.add(r.id);
  }
  for(const e of s.executions)if(!e||typeof e.id!=='string'||typeof e.rule_id!=='string'||!Number.isFinite(e.scheduled_at)||!Number.isInteger(e.attempts)||!['pending','retry_wait','succeeded','failed','missed','cancelled'].includes(e.status))fail('INVALID_STORAGE');
  for(const c of s.consents)if(!c||typeof c.id!=='string'||typeof c.rule_id!=='string'||!Number.isFinite(c.granted_at)||!(c.revoked_at===null||Number.isFinite(c.revoked_at)))fail('INVALID_STORAGE');
  for(const item of s.inbox)if(!item||typeof item.id!=='string'||typeof item.message!=='string'||!['home','chat','me','forest'].includes(item.route))fail('INVALID_STORAGE');
  return s;
 }
 function consentOK(s,r){return s.consents.some(c=>c.id===r.consent_id&&c.rule_id===r.id&&c.rule_version===r.version&&c.revoked_at===null&&c.scope==='schedule_only'&&c.purpose==='personal_reminder'&&c.text_version===1);}
 function createService({storage,locks,clock=Date.now,makeMessage,makeResult}={}){
  function read(){
   let raw;try{raw=storage.getItem(KEY);}catch(_){fail('STORAGE_UNAVAILABLE');}
   if(raw===null)return empty();
   let parsed;try{parsed=JSON.parse(raw);}catch(_){fail('INVALID_STORAGE');}
   return validStore(parsed);
  }
  function record(s,action,now,detail={}){s.audit.push({id:uid(),at:now,actor:action.startsWith('execution')||action==='offline_gap'?'local_scheduler':'local_user',action,...detail});}
  function trim(s){
   s.audit=s.audit.slice(-1000);s.inbox=s.inbox.slice(-100);
   // Outstanding jobs and the consent version they need must never be pruned.
   const activeIds=new Set(s.rules.map(r=>r.consent_id));
   const old=s.consents.filter(c=>!activeIds.has(c.id)).slice(-Math.max(0,500-activeIds.size));
   s.consents=[...old,...s.consents.filter(c=>activeIds.has(c.id))];
   const pending=s.executions.filter(e=>PENDING.includes(e.status));
   s.executions=[...s.executions.filter(e=>!PENDING.includes(e.status)).sort((a,b)=>a.scheduled_at-b.scheduled_at).slice(-Math.max(0,500-pending.length)),...pending];
  }
  async function transaction(fn){
   if(!locks||typeof locks.request!=='function')fail('LOCKS_UNAVAILABLE');
   return locks.request(LOCK,async()=>{
    const s=read(),before=JSON.stringify(s),now=clock();
    const result=fn(s,now);trim(s);validStore(s);
    const after=JSON.stringify(s);
    if(after!==before){try{storage.setItem(KEY,after);}catch(_){fail('SAVE_FAILED');}}
    return clone(result===undefined?s:result);
   });
  }
  function find(s,id,version){const r=s.rules.find(r=>r.id===id);if(!r)fail('NOT_FOUND');if(version!==undefined&&r.version!==version)fail('STALE_VERSION');return r;}
  function cancelPending(s,id,now,reason){for(const e of s.executions)if(e.rule_id===id&&PENDING.includes(e.status)){e.status='cancelled';e.processed_at=now;e.reason=reason;record(s,'execution_cancelled',now,{rule_id:id,execution_id:e.id,reason});}}
  function revokeConsent(s,r,now){const c=s.consents.find(c=>c.id===r.consent_id);if(c&&c.revoked_at===null)c.revoked_at=now;}
  async function saveRule(input,{id,expectedVersion,consent=false}={}){
   const cfg=config(input);if(consent!==true)fail('CONSENT_REQUIRED');
   return transaction((s,now)=>{
    if(cfg.repeat==='once'&&!nextAt(cfg,now))fail('PAST_DATE');
    let r;
    if(id){r=find(s,id,expectedVersion);if(expectedVersion===undefined)fail('STALE_VERSION');cancelPending(s,id,now,'rule_changed');revokeConsent(s,r,now);r.version++;}
    else{if(s.rules.length>=20)fail('RULE_LIMIT');r={id:uid(),version:1,created_at:now,owner:'browser_local'};s.rules.push(r);}
    delete r.date;delete r.weekday;
    Object.assign(r,cfg,{status:'enabled',updated_at:now,cursor:now,consent_id:uid()});
    s.consents.push({id:r.consent_id,rule_id:r.id,rule_version:r.version,purpose:'personal_reminder',scope:'schedule_only',text_version:1,granted_at:now,revoked_at:null});
    record(s,id?'rule_changed':'rule_created',now,{rule_id:r.id});record(s,'consent_granted',now,{rule_id:r.id});return r;
   });
  }
  async function saveCarePreset({date,time='19:00'}={}, {consent=false}={}){
   if(consent!==true)fail('CONSENT_REQUIRED');
   const base={timezone:'Asia/Seoul',channel:'in_app',data_scope:'schedule_only',notify:true};
   const configs=[
    {kind:'morning',time:'08:00',repeat:'daily'},
    {kind:'break',time:'15:00',repeat:'daily'},
    {kind:'evening',time:'21:00',repeat:'daily'},
    {kind:'weekly',time:'19:00',repeat:'weekly',weekday:0},
    {kind:'followup',time,repeat:'once',date}
   ].map(item=>config({...base,...item}));
   return transaction((s,now)=>{
    if(!nextAt(configs[4],now))fail('PAST_DATE');
    for(const cfg of configs)if(s.rules.filter(r=>r.kind===cfg.kind).length>1)fail('PRESET_CONFLICT');
    if(s.rules.length+configs.filter(cfg=>!s.rules.some(r=>r.kind===cfg.kind)).length>20)fail('RULE_LIMIT');
    const applied=[];
    for(const cfg of configs){
     let r=s.rules.find(r=>r.kind===cfg.kind),existing=!!r;
     if(existing){cancelPending(s,r.id,now,'rule_changed');revokeConsent(s,r,now);r.version++;delete r.date;delete r.weekday;Object.assign(r,cfg,{status:'enabled',updated_at:now,cursor:now,consent_id:uid()});}
     else{r={id:uid(),version:1,created_at:now,owner:'browser_local',...cfg,status:'enabled',updated_at:now,cursor:now,consent_id:uid()};s.rules.push(r);}
     s.consents.push({id:r.consent_id,rule_id:r.id,rule_version:r.version,purpose:'personal_reminder',scope:'schedule_only',text_version:1,granted_at:now,revoked_at:null});
     record(s,existing?'rule_changed':'rule_created',now,{rule_id:r.id});record(s,'consent_granted',now,{rule_id:r.id});applied.push(r);
    }
    return applied;
   });
  }
  async function setStatus(id,status,version){
   if(!STATUSES.includes(status))fail('INVALID_STATUS');
   return transaction((s,now)=>{
    const r=find(s,id,version);if(version===undefined)fail('STALE_VERSION');
    if(status==='enabled'&&!consentOK(s,r))fail('CONSENT_REQUIRED');
    if(r.status==='revoked'&&status!=='revoked')fail('CONSENT_REQUIRED');
    if(r.status===status)return r;
    cancelPending(s,id,now,status==='revoked'?'consent_revoked':'rule_stopped');
    if(status==='revoked'){revokeConsent(s,r,now);record(s,'consent_revoked',now,{rule_id:id});}
    r.status=status;r.updated_at=now;r.cursor=now;record(s,'rule_'+status,now,{rule_id:id});return r;
   });
  }
  async function scheduleDue(){return transaction((s,now)=>{
   for(const r of s.rules){
    if(r.status!=='enabled'||!consentOK(s,r))continue;
    if(r.repeat!=='once'&&r.cursor<now-31*DAY){record(s,'offline_gap',now,{rule_id:r.id,from:r.cursor,to:now-31*DAY});r.cursor=now-31*DAY;}
    let due=nextAt(r,r.cursor),n=0;
    while(due!==null&&due<=now&&n++<33){
     const id=r.id+':'+r.version+':'+due;
     if(!s.executions.some(e=>e.id===id)){
      const missed=now-due>GRACE;
      s.executions.push({id,rule_id:r.id,rule_version:r.version,consent_id:r.consent_id,scheduled_at:due,status:missed?'missed':'pending',attempts:0,next_attempt_at:due,processed_at:missed?now:null,reason:missed?'late_window':null});
      record(s,missed?'execution_missed':'execution_queued',now,{rule_id:r.id,execution_id:id});
     }
     r.cursor=due;due=nextAt(r,r.cursor);
    }
   }
  });}
  async function executePending(){return transaction((s,now)=>{
   for(const e of s.executions){
    if(!PENDING.includes(e.status))continue;
    const r=s.rules.find(r=>r.id===e.rule_id);
    if(!r||r.status!=='enabled'||r.version!==e.rule_version||r.consent_id!==e.consent_id||!consentOK(s,r)){
     e.status='cancelled';e.reason='permission_changed';e.processed_at=now;record(s,'execution_cancelled',now,{execution_id:e.id,rule_id:e.rule_id,reason:e.reason});continue;
    }
    if(now-e.scheduled_at>GRACE){e.status='missed';e.reason='late_window';e.processed_at=now;record(s,'execution_missed',now,{execution_id:e.id,rule_id:r.id});continue;}
    if(now<e.next_attempt_at||now<e.scheduled_at)continue;
    config(r);e.attempts++;
    try{
     // Adapter is a pure synchronous formatter, not an I/O executor.
     const message=makeMessage?makeMessage(r):KINDS[r.kind].message;
     if(typeof message!=='string'||message.length>200)throw Error('invalid message');
     const result=makeResult?makeResult(r,now):null;
     if(result)e.result=clone(result);
     if(r.notify!==false&&!s.inbox.some(i=>i.id===e.id))s.inbox.push({id:e.id,created_at:now,message,route:KINDS[r.kind].route,read_at:null});
     e.notification_status=r.notify===false?'disabled':'in_app';
     e.status='succeeded';e.processed_at=now;e.reason=null;record(s,'execution_succeeded',now,{execution_id:e.id,rule_id:r.id});
    }catch(_){
     e.reason='local_execution_failed';e.processed_at=now;
     e.status=e.attempts>=3?'failed':'retry_wait';e.next_attempt_at=now+e.attempts*60000;
     record(s,'execution_'+e.status,now,{execution_id:e.id,rule_id:r.id,reason:e.reason});
    }
   }
  });}
  async function cancelExecution(id){return transaction((s,now)=>{const e=s.executions.find(e=>e.id===id);if(!e)fail('NOT_FOUND');if(!PENDING.includes(e.status))fail('NOT_CANCELLABLE');e.status='cancelled';e.processed_at=now;e.reason='user_cancelled';record(s,'execution_cancelled',now,{actor:'local_user',execution_id:id,rule_id:e.rule_id,reason:e.reason});});}
  async function markRead(id){return transaction((s,now)=>{const item=s.inbox.find(i=>i.id===id);if(!item)fail('NOT_FOUND');item.read_at=now;});}
  async function clearAll(){
   if(!locks||typeof locks.request!=='function'){
    // An older browser may clear legacy records if no automation has been saved.
    try{if(storage.getItem(KEY)===null)return;}catch(_){fail('STORAGE_UNAVAILABLE');}
    fail('LOCKS_UNAVAILABLE');
   }
   return locks.request(LOCK,()=>{try{storage.removeItem(KEY);}catch(_){fail('SAVE_FAILED');}});
  }
  return Object.freeze({snapshot:()=>clone(read()),saveRule,saveCarePreset,setStatus,scheduleDue,executePending,cancelExecution,markRead,clearAll,supported:()=>!!(locks&&typeof locks.request==='function')});
 }
 const API=Object.freeze({KEY,GRACE,KINDS,CONSENT_TEXT,createService,nextAt,koreaDate,config});
 root.MindTreeAutomation=API;
 if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);
