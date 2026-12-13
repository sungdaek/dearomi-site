(function(root){
 'use strict';
 if(!root.MINDTREE_CARE_SERVER)return;
 let cache={schema_version:1,rules:[],executions:[],consents:[],inbox:[],audit:[],connected_data_sources:[]},pending;
 async function request(endpoint,input){
  const options=input===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json','X-Care-Token':root.MINDTREE_CARE_SERVER.csrf},body:JSON.stringify(input)};
  let response,data;try{response=await fetch('/api/care/'+endpoint,options);data=await response.json()}catch(_){throw {code:'SERVER_UNAVAILABLE'}}
  if(!response.ok)throw {code:data.error||'SERVER_UNAVAILABLE'};cache=data;return data;
 }
 function refresh(){if(!pending)pending=request('state').finally(()=>{pending=null});return pending;}
 root.MindTreeCareClient={snapshot:()=>cache,supported:()=>true,serverMode:true,refresh,scheduleDue:refresh,executePending:async()=>cache,
  health:input=>request('health',input),saveRule:(rule,options)=>request('rules',{rule,options}),saveCarePreset:(plan,options)=>request('preset',{plan,options}),setStatus:(id,status,version)=>request('status',{id,status,version}),cancelExecution:id=>request('cancel',{id}),markRead:id=>request('read',{id}),clearAll:()=>request('reset',{confirm:true}),demo:input=>request('demo',input)};
})(typeof globalThis!=='undefined'?globalThis:this);
