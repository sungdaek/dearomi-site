/* Fictional-data demonstration. The existing automation engine remains separate. */
(function(root){
 'use strict';
 if(!root.MINDTREE_CARE_SERVER){root.PersonalCareUI={panel:()=>'',start:()=>{}};return;}
 let data=null,editing=null,recording=null,period='week',anchor=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Seoul'}),message='',busy=false,started=false;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const repeat={daily:'매일',weekly:'매주',monthly:'매월',yearly:'매년',custom:'며칠마다'}, periods={day:'일간',week:'주간',month:'월간',year:'연간',custom:'기간 선택'};
 const reminderStatus={pending:'대기',retry_wait:'재시도 대기',succeeded:'완료',failed:'실패',missed:'시간 지나 생략',cancelled:'취소'};
 const errors={DEMO_TEXT_REQUIRED:'시연 단계에서는 목적과 목표를 [가상]으로 시작해 주세요.',INVALID_ENTRY:'가상 기록의 날짜와 입력값을 확인해 주세요. 한 줄 경험은 [가상]으로 시작합니다.',INVALID_DATE:'기록 날짜와 관리 기간을 확인해 주세요.',STALE_VERSION:'다른 화면에서 설정이 바뀌었습니다. 새로고침한 뒤 다시 시도해 주세요.',CONSENT_REQUIRED:'저장 동의를 선택해 주세요.'};
 const option=(values,current)=>values.map(([v,label])=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(label)}</option>`).join('');
 async function api(input,query=''){
  const url=input?'/api/personal-care/action':'/api/personal-care/state'+query;
  const response=await fetch(url,input?{method:'POST',headers:{'Content-Type':'application/json','X-Care-Token':root.MINDTREE_CARE_SERVER.csrf},body:JSON.stringify(input)}:{}),value=await response.json();
  if(!response.ok)throw Error(value.error||'REQUEST_FAILED');return value;
 }
 function redraw(){const el=document.getElementById('personal-care-root');if(el)el.innerHTML=panel();const report=document.getElementById('personal-care-report');if(report)report.innerHTML=reportPanel();}
 async function refresh(){try{const from=new Date(Date.parse(anchor+'T00:00:00Z')-6*86400000).toISOString().slice(0,10),params=new URLSearchParams({period,anchor,...(period==='custom'?{from,to:anchor}:{})});data=await api(null,'?'+params);redraw();}catch(e){message='기록을 불러오지 못했어요. 시연 서버를 확인해 주세요.';redraw();}}
 async function act(input,success){if(busy)return;busy=true;try{const result=await api(input);data=result;message=success;editing=null;recording=null;await refresh();}catch(e){message=errors[e.message]||'처리하지 못했어요. 입력과 시연 서버 상태를 확인해 주세요.';redraw();}finally{busy=false;}}
 function topicForm(t){const today=anchor;
  return `<form id="personal-topic-form" class="auto-form"><h4>${t?'관리 항목 수정':'관리 항목 추가'}</h4>
  <label>관리 항목<select name="category">${option(data.categories.map(c=>[c,c]),t?.category||'수면')}</select></label>
  <label>관리 목적<input name="purpose" maxlength="80" value="${esc(t?.purpose||'가상 자기돌봄')}" placeholder="가상 관리 목적"></label>
  <label>관리 목표<input name="goal" maxlength="80" value="${esc(t?.goal||'[가상] 짧게 기록하기')}" placeholder="[가상] 목표"></label>
  <div class="auto-grid"><label>기록 주기<select name="repeat">${option(Object.entries(repeat),t?.repeat||'daily')}</select></label><label>알림 시간<input name="reminder_time" type="time" required value="${esc(t?.reminder_time||'21:00')}"></label></div>
  <label>사용자 지정 간격 (일)<input name="interval_days" type="number" min="1" max="365" value="${esc(t?.interval_days||7)}"></label>
  <label>분석 확인 주기<select name="analysis_repeat">${option(Object.entries(periods).filter(x=>x[0]!=='custom'),t?.analysis_repeat||'week')}</select></label>
  <div class="auto-grid"><label>시작일<input name="start_date" type="date" required value="${esc(t?.start_date||today)}"></label><label>종료일 (선택)<input name="end_date" type="date" value="${esc(t?.end_date||'')}"></label></div>
  <label class="auto-consent"><input name="action_enabled" type="checkbox" ${t?.action_enabled===0?'':'checked'}>실천 과제 제안 받기</label>
  <label class="auto-consent"><input name="notify" type="checkbox" ${t?.notify===0?'':'checked'}>앱 내 알림 받기 (꺼도 실행 이력은 남습니다)</label>
  <label class="auto-consent"><input name="expert_suggestion" type="checkbox" ${t?.expert_suggestion?'checked':''}>필요할 때 전문가 분야 안내 보기</label>
  <label class="auto-consent"><input name="consent" type="checkbox" required>가상 자기보고 설정과 기록을 이 컴퓨터의 시연 DB에 저장하는 데 동의합니다. 실제 민감정보를 입력하지 않습니다.</label>
  <p class="sub">이 항목의 알림은 시연 서버가 켜져 있을 때 정한 시각에 앱 내 알림함에 남습니다. 휴대폰 푸시나 외부 발송은 하지 않습니다.</p>
  <div class="auto-actions"><button class="btn" type="submit">${t?'다시 동의하고 저장':'동의하고 추가'}</button><button class="btn ghost" type="button" data-personal="cancel">취소</button></div></form>`;
 }
 function recordForm(t){return `<form id="personal-record-form" class="auto-form"><h4>${esc(t.category)} · 가상 기록</h4><input type="hidden" name="id" value="${esc(t.id)}">
  <label>기록 날짜<input name="reported_date" type="date" required max="${esc(anchor)}" value="${esc(anchor)}"></label>
  <label>오늘의 느낌 (선택)<select name="mood">${option([['','선택 안 함'],...['편안함','기쁨','보통','불안함','우울감','답답함','피곤함'].map(x=>[x,x])],'')}</select></label>
  <label>스트레스 체감 (선택)<select name="stress">${option([['','선택 안 함'],...['없음','조금','보통','많음'].map(x=>[x,x])],'')}</select></label>
  <label>수면 시간 (선택)<input name="sleep_hours" type="number" min="0" max="24" step="0.5"></label>
  <label>경험 한 줄 (선택)<input name="experience" maxlength="240" placeholder="[가상] 오늘 산책했어요"></label>
  <p class="sub">1~3개만 답해도 됩니다. 감정과 스트레스는 이용자가 직접 고른 표현이며 위험도 점수가 아닙니다. 자유 입력은 [가상]으로 시작해야 합니다.</p>
  <div class="auto-actions"><button class="btn" type="button" data-personal="save-record">가상 기록 저장</button><button class="btn ghost" type="button" data-personal="cancel">취소</button></div></form>`;}
 function timelineView(r){
  const line=(title,items,value)=>`<div class="personal-line"><b>${title}</b>${items.length?items.map(x=>`<p>${esc(x.date)} · ${esc(value(x))}</p>`).join(''):'<p class="sub">이 기간에 직접 보고한 값이 없습니다.</p>'}</div>`;
  const sleep=r.sleep_timeline.length?`<div class="personal-line"><b>수면 시간 (직접 입력)</b>${r.sleep_timeline.map(x=>`<p>${esc(x.date)} · ${x.hours}시간</p><div class="personal-meter"><i style="width:${Math.min(100,x.hours/24*100)}%"></i></div>`).join('')}</div>`:'';
  const start=Date.parse(r.start+'T00:00:00Z'),end=Date.parse(r.end+'T00:00:00Z'),days=Math.round((end-start)/86400000)+1;
  const calendar=days<=31?`<details><summary>감정 기록 달력</summary><div class="personal-calendar">${Array.from({length:days},(_,i)=>{const date=new Date(start+i*86400000).toISOString().slice(0,10),values=r.calendar[date]||[];return `<span>${esc(date.slice(5))}<br>${values.length?esc(values.join(' · ')):'기록 없음'}</span>`;}).join('')}</div></details>`:'';
  return `<details><summary>직접 보고한 변화 보기</summary><p class="sub">범주를 점수로 바꾸거나 서로 다른 항목을 합산하지 않습니다. 수면 막대의 전체 길이는 24시간입니다.</p>${line('감정·기분 흐름',r.mood_timeline,x=>x.value)}${line('스트레스 체감 흐름',r.stress_timeline,x=>x.value)}${sleep}${calendar}<p class="sub">이전 같은 길이 기간: ${esc(r.previous_period.start)}~${esc(r.previous_period.end)} · 기록 ${r.previous_period.recorded_days}일. 기록 횟수의 차이를 상태 개선이나 악화로 해석하지 않습니다.</p>${r.positive.length?`<p>긍정적으로 직접 고른 경험: ${r.positive.map(x=>esc(x.date+' '+x.mood)).join(' · ')}</p>`:''}</details>`;
 }
 function reportView(r){const entries=r.entries||[];return `<div class="card"><h3>나의 기록 살펴보기</h3><div class="auto-actions">${Object.entries(periods).map(([p,label])=>`<button class="btn ${period===p?'':'ghost'}" data-personal="period" data-period="${p}">${label}</button>`).join('')}</div>
  <label>기준 날짜 <input type="date" id="personal-anchor" value="${esc(anchor)}"></label>
  ${period==='custom'?'<div class="auto-grid"><label>시작일<input id="personal-from" type="date"></label><label>종료일<input id="personal-to" type="date"></label></div>':''}
  <button class="btn ghost" data-personal="analyze">이 기간 보기</button><p>${esc(r.start)} ~ ${esc(r.end)} · 기록 ${r.recorded_days}일 · 미기록 ${r.missing_days}일</p>
  <p class="note">${esc(r.message)}</p>${entries.length?`<div class="personal-chart" aria-label="영역별 자기보고 건수">${Object.entries(r.by_category).map(([k,v])=>`<div><span>${esc(k)} ${v}건</span><i style="width:${Math.min(100,v/Math.max(1,entries.length)*100)}%"></i></div>`).join('')}</div>`:''}
  ${timelineView(r)}${entries.map(e=>`<div class="auto-log"><b>${esc(e.reported_date)} · ${esc(e.category)}</b><p>${[e.mood&&'느낌: '+e.mood,e.stress&&'스트레스 체감: '+e.stress,e.sleep_hours!==null&&'수면: '+e.sleep_hours+'시간',e.experience].filter(Boolean).map(esc).join(' · ')}</p><small>직접 보고 · 가상 시연</small> <button class="btn ghost" data-personal="delete-entry" data-id="${esc(e.id)}">이 기록 삭제</button></div>`).join('')}
  <p class="sub">${esc(r.disclaimer)} 반복되는 문제가 발생하거나 압박이 심하다고 느낄 때는 전문가의 도움을 선택할 수 있습니다.</p></div>`;}
 function reportPanel(){return data?reportView(data.report):'<div class="card">가상 자기보고를 불러오는 중입니다.</div>';}
 function panel(){if(!data)return `<section class="card"><h3>관리하고 싶은 항목</h3><p>${esc(message||'가상 기록을 불러오는 중입니다.')}</p></section>`;
  return `<section class="personal-care"><h3 class="s">관리하고 싶은 항목</h3><p class="sub">필요한 항목만 추가하세요. 이 기능은 가상 기록 시연이며 실제 개인 기록·AI 대화를 읽지 않습니다.</p>${message?`<p class="auto-success" role="status">${esc(message)}</p>`:''}
  ${editing?topicForm(editing==='new'?null:editing):`<button class="btn ghost" data-personal="new">관리 항목 추가</button>`}
  ${data.topics.map(t=>`<div class="card"><div class="row"><b class="grow">${esc(t.category)}</b><span class="pill">${t.status==='enabled'?'켜짐':t.status==='paused'?'일시중지':'동의 철회'}</span></div><p class="sub">${esc(t.goal||t.purpose||'가상 자기돌봄')} · ${esc(repeat[t.repeat])} ${esc(t.reminder_time)} · 분석 ${esc(periods[t.analysis_repeat])}</p><p class="sub">알림 수신: ${t.notify?'켜짐':'꺼짐'} · 마지막 실행: ${data.reminders.find(r=>r.topic_id===t.id)?esc(reminderStatus[data.reminders.find(r=>r.topic_id===t.id).status]||'상태 변경')+' · '+new Date(data.reminders.find(r=>r.topic_id===t.id).scheduled_at).toLocaleString('ko-KR'):'아직 없음'}</p><div class="auto-actions"><button class="btn ghost" data-personal="record" data-id="${esc(t.id)}" ${t.status!=='enabled'?'disabled':''}>기록하기</button>${t.action_enabled&&t.status==='enabled'?`<button class="btn ghost" data-personal="add-action" data-id="${esc(t.id)}">5분 기록 실천 추가</button>`:''}<button class="btn ghost" data-personal="edit" data-id="${esc(t.id)}">수정</button>${t.status!=='revoked'?`<button class="btn ghost" data-personal="status" data-id="${esc(t.id)}" data-version="${t.version}" data-status="${t.status==='enabled'?'paused':'enabled'}">${t.status==='enabled'?'일시중지':'재시작'}</button><button class="btn ghost" data-personal="status" data-id="${esc(t.id)}" data-version="${t.version}" data-status="revoked">동의 철회</button>`:''}<button class="btn ghost" data-personal="delete-topic" data-id="${esc(t.id)}" data-version="${t.version}">삭제</button></div>${recording===t.id?recordForm(t):''}</div>`).join('')||'<div class="card">추가한 관리 항목이 없습니다.</div>'}
  <div class="card"><h3>관리 항목 알림함</h3><p class="sub">서버가 실행된 동안 만든 앱 내 알림입니다. 지난 시간의 알림은 뒤늦게 보내지 않습니다.</p>${data.inbox.map(i=>`<p class="auto-log">${esc(i.message)} · ${new Date(i.created_at).toLocaleString('ko-KR')} ${i.read_at?'· 읽음':`<button class="btn ghost" data-personal="read-reminder" data-id="${esc(i.id)}">읽음</button>`}</p>`).join('')||'<p class="sub">아직 알림이 없습니다.</p>'}<details><summary>실행 이력</summary>${data.reminders.map(r=>`<p class="auto-log">${new Date(r.scheduled_at).toLocaleString('ko-KR')} · ${esc(reminderStatus[r.status]||'상태 변경')} · ${r.attempts}회 시도 ${['pending','retry_wait'].includes(r.status)?`<button class="btn ghost" data-personal="cancel-reminder" data-id="${esc(r.id)}">취소</button>`:''}</p>`).join('')||'<p>이력이 없습니다.</p>'}</details></div>
  ${reportView(data.report)}<div class="card"><h3>선택한 실천</h3>${data.actions.map(a=>`<p class="auto-log">${esc(a.label)} · ${a.minutes}분 · ${esc(repeat[a.repeat])} · ${a.status==='completed'?'완료':'계획'} ${a.status==='planned'?`<button class="btn ghost" data-personal="complete-action" data-id="${esc(a.id)}">실천함</button>`:''}</p>`).join('')||'<p class="sub">아직 등록한 실천이 없습니다.</p>'}</div></section>`;}
 function start(){if(started||!root.MINDTREE_CARE_SERVER)return;started=true;refresh();
  document.addEventListener('click',e=>{const t=e.target.closest('[data-personal]');if(!t)return;const {personal,id,status,version}=t.dataset;
   if(personal==='new'){editing='new';redraw();}else if(personal==='edit'){editing=data.topics.find(x=>x.id===id);redraw();}else if(personal==='record'){recording=id;redraw();}else if(personal==='cancel'){editing=null;recording=null;redraw();}
   else if(personal==='status')act({action:'status',id,version:+version,status},'상태를 변경했어요.');
   else if(personal==='delete-entry'){if(confirm('이 가상 기록을 삭제할까요?'))act({action:'delete_entry',id},'기록을 삭제했어요.');}
   else if(personal==='delete-topic'){if(confirm('이 관리 항목과 관련 가상 기록·알림을 모두 삭제할까요?'))act({action:'delete_topic',id,version:+version,confirm:true},'관리 항목과 관련 기록을 삭제했어요.');}
   else if(personal==='complete-action')act({action:'complete_action',id},'실천 완료로 기록했어요.');
   else if(personal==='read-reminder')act({action:'read_reminder',id},'읽음으로 표시했어요.');
   else if(personal==='cancel-reminder')act({action:'cancel_reminder',id},'대기 중인 알림을 취소했어요.');
   else if(personal==='add-action')act({action:'add_action',id,label:'[가상] '+(data.topics.find(x=>x.id===id)?.category||'자기돌봄')+' 짧게 기록하기',minutes:5,repeat:'daily'},'선택한 실천을 추가했어요.');
   else if(personal==='save-record'){const form=t.closest('form');if(!form.reportValidity())return;const v=Object.fromEntries(new FormData(form));act({action:'record',id:v.id,reported_date:v.reported_date,mood:v.mood,stress:v.stress,sleep_hours:v.sleep_hours,experience:v.experience},'가상 자기보고를 저장했어요.');}
   else if(personal==='period'){period=t.dataset.period;refresh();}
   else if(personal==='analyze'){anchor=document.getElementById('personal-anchor').value;const from=document.getElementById('personal-from')?.value,to=document.getElementById('personal-to')?.value;const qs=new URLSearchParams({period,anchor,...(period==='custom'?{from,to}:{})});api(null,'?'+qs).then(value=>{data=value;redraw();}).catch(()=>{message='기간을 확인해 주세요.';redraw();});}
  });
  document.addEventListener('submit',e=>{if(!['personal-topic-form','personal-record-form'].includes(e.target.id))return;e.preventDefault();const f=new FormData(e.target),v=Object.fromEntries(f);
   if(e.target.id==='personal-topic-form'){const input={action:editing==='new'?'create_topic':'update_topic',category:v.category,purpose:v.purpose,goal:v.goal,repeat:v.repeat,interval_days:Number(v.interval_days),reminder_time:v.reminder_time,analysis_repeat:v.analysis_repeat,start_date:v.start_date,end_date:v.end_date,action_enabled:f.has('action_enabled'),notify:f.has('notify'),expert_suggestion:f.has('expert_suggestion'),consent:f.has('consent'),...(editing==='new'?{}:{id:editing.id,version:editing.version})};act(input,'관리 항목을 저장했어요.');}
   else act({action:'record',id:v.id,reported_date:v.reported_date,mood:v.mood,stress:v.stress,sleep_hours:v.sleep_hours,experience:v.experience},'가상 자기보고를 저장했어요.');
  });
 }
 root.PersonalCareUI={panel,reportPanel,start,refresh};
})(typeof globalThis!=='undefined'?globalThis:this);
