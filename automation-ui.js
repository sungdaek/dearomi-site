/* Browser-local controls; never starts a rule without an explicit form submission. */
(function(root){
 'use strict';
 const A=root.MindTreeAutomation;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const labels={enabled:'켜짐',disabled:'꺼짐',paused:'일시중지',revoked:'동의 철회',pending:'대기',retry_wait:'재시도 대기',succeeded:'실행 완료',failed:'실패',missed:'시간 지나 생략',cancelled:'취소'};
 const repeatNames={daily:'매일',weekdays:'월~금',weekly:'매주',once:'한 번'};
 const weekdays=['일','월','화','수','목','금','토'];
 const errors={CONSENT_REQUIRED:'알림 실행에 동의해 주세요. 철회한 규칙은 다시 동의해야 켤 수 있어요.',LOCKS_UNAVAILABLE:'이 브라우저에서는 안전한 중복 방지 기능을 사용할 수 없어 자동화를 실행하거나 변경하지 않아요. 최신 크롬의 HTTPS 또는 로컬 미리보기에서 이용해 주세요.',STORAGE_UNAVAILABLE:'브라우저 저장소를 사용할 수 없어요. 설정을 저장하거나 실행하지 않았어요.',SAVE_FAILED:'저장에 실패했어요. 완료로 처리하지 않았습니다. 저장 공간과 브라우저 설정을 확인해 주세요.',INVALID_STORAGE:'저장 자료를 읽을 수 없어 자동화를 중단했어요. 기존 자료를 덮어쓰지 않았습니다.',STALE_VERSION:'다른 화면에서 규칙이 바뀌었어요. 취소 후 최신 규칙을 다시 열어 주세요.',NOT_FOUND:'이 항목은 다른 화면에서 삭제되었어요. 목록을 다시 확인해 주세요.',INVALID_KIND:'활동을 선택해 주세요.',INVALID_SCHEDULE:'실행 시간과 반복 주기를 확인해 주세요.',INVALID_WEEKDAY:'요일을 선택해 주세요.',INVALID_DATE:'올바른 날짜를 선택해 주세요.',PAST_DATE:'한 번 실행할 알림은 미래의 날짜와 시간으로 정해 주세요.',UNSUPPORTED_SCOPE:'이번 버전은 일정 정보만 사용하는 앱 내 알림만 지원해요.',RULE_LIMIT:'알림은 최대 20개까지 보관할 수 있어요.',NOT_CANCELLABLE:'이미 처리된 실행은 취소할 수 없어요. 앞으로의 실행은 규칙을 꺼 주세요.'};
 let service,setup={},editor=null,busy=false,message='',error='',timer=null,lastView='',lastAnnounced='',started=false,checking=false;
 Object.assign(errors,{SERVER_UNAVAILABLE:'시연 서버에 연결하지 못했어요. 서버가 실행 중인지 확인해 주세요.',NOT_EMPTY:'이미 규칙이 있어 가상 시연 규칙을 추가하지 않았어요.',PRESET_CONFLICT:'같은 종류의 케어가 여러 개 있어 한 번에 변경하지 않았어요. 개별 설정을 이용해 주세요.',CSRF_DENIED:'서버 연결 정보가 바뀌었어요. 페이지를 새로고침해 주세요.',INVALID_NOTIFICATION:'알림 수신 설정을 확인해 주세요.'});
 function getService(){if(!service)service=root.MindTreeCareClient||A.createService({storage:{getItem:k=>root.localStorage.getItem(k),setItem:(k,v)=>root.localStorage.setItem(k,v),removeItem:k=>root.localStorage.removeItem(k)},locks:root.navigator&&root.navigator.locks});return service;}
 function serverMode(){return !!getService().serverMode;}
 function currentTime(){return serverMode()?(snapshot()?.server?.now||Date.now()):Date.now();}
 function defaultRule(kind){const at=currentTime()+3*86400000;return {kind,time:{morning:'08:00',break:'15:00',evening:'21:00',weekly:'19:00',checkin:'19:00',followup:'19:00'}[kind]||'14:00',repeat:kind==='followup'?'once':kind==='weekly'||kind==='checkin'?'weekly':'daily',weekday:0,date:A.koreaDate(at),notify:true};}
 function careChoices(){const kinds=root.MINDTREE_PERSONAL_LOCAL?['morning','break','water','evening','weekly','followup']:['morning','break','evening','weekly','followup'];return `<div class="auto-care-choices">${kinds.map(kind=>`<button type="button" class="card" data-auto="new" data-kind="${kind}"><b>${esc(A.KINDS[kind].label)}</b><p class="sub">루틴 설정하기</p></button>`).join('')}</div>`;}
 function presetPanel(s){return `<section class="card auto-form auto-preset"><h3>AI건강루틴 기본 설정안</h3><p class="sub">필요한 항목만 켜거나 시간을 바꾸려면 아래 ‘개별 설정하기’를 이용하세요.</p><ul><li>아침 컨디션 확인 · 매일 오전 8:00</li><li>업무 중 휴식 · 매일 오후 3:00</li><li>저녁 자기보고 · 매일 오후 9:00</li><li>나의 주간 발견 · 매주 일요일 오후 7:00</li><li>실천 후 다시 보기 · 직접 선택한 날짜와 시간에 한 번</li></ul><form id="auto-preset-form"><div class="auto-grid"><div><label for="auto-preset-date">다시 볼 날짜</label><input id="auto-preset-date" type="date" min="${A.koreaDate(currentTime())}" required></div><div><label for="auto-preset-time">다시 볼 시간 (한국 기준)</label><input id="auto-preset-time" type="time" value="19:00" required></div></div><label class="auto-consent"><input id="auto-preset-consent" type="checkbox" required><span>${esc(serverMode()?root.MINDTREE_CARE_SERVER.consentText:A.CONSENT_TEXT)}</span></label><button type="submit" class="btn" ${busy?'disabled':''}>${s.rules.length?'이 시간으로 5개 루틴 변경·켜기':'선택한 날짜로 5개 루틴 켜기'}</button></form><p class="sub">${s.rules.length?'기존 같은 종류의 규칙은 새 시간으로 바뀌고, 대기 중 실행은 취소돼요. 다른 종류의 규칙은 그대로 둡니다.':'설정하기 전에는 실행되지 않아요.'} 켠 뒤에도 항목마다 끄기·일시중지·동의 철회가 가능해요.</p></section>`;}
 function demoPanel(s){return serverMode()?`<details><summary>가상 자료로 시연하기</summary><p class="note">실제 사용자 정보가 아닙니다. 현재 시연 시간: ${time(s.server?.now)}. 실행 결과는 이 컴퓨터의 SQLite DB에 저장돼요.</p><div class="auto-actions">${s.rules.length?'':button('demo-seed','가상 규칙 5개 만들기')}${button('demo-advance','시연 시간 1분 이동','1')}${button('demo-advance','5분 이동','5')}${button('demo-advance','1일 이동','1440')}</div><p class="sub">가상 규칙은 1~5분 뒤 차례로 실행됩니다. ‘1분 이동’으로 진행하세요. 실패 체험은 규칙의 상세 화면에서 선택한 뒤 예정 시각을 지나면 볼 수 있어요. 이동한 시간은 시연 DB에만 적용돼요.</p>${s.server?.error?'<p class="auto-error">서버 스케줄러가 처리에 실패했어요. 이력을 확인해 주세요.</p>':''}</details>`:'';}
 function snapshot(){try{return getService().snapshot();}catch(e){error=errors[e.code]||'자동화 상태를 확인하지 못했어요.';return null;}}
 function time(at){if(!Number.isFinite(at))return '없음';return new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(at));}
 function schedule(r){return (r.repeat==='once'?r.date:r.repeat==='weekly'?'매주 '+weekdays[r.weekday]+'요일':repeatNames[r.repeat])+' '+r.time+' (한국 시간)';}
 function button(action,label,id='',version=''){return `<button type="button" class="btn ghost" data-auto="${action}" data-id="${esc(id)}" data-version="${esc(version)}" ${busy?'disabled':''}>${label}</button>`;}
 function notice(){return serverMode()?`<details class="auto-notice"><summary>가상 시연 범위와 데이터 사용</summary><p>이 컴퓨터의 서버가 켜져 있으면 브라우저를 닫아도 일정을 처리해요. 컴퓨터나 서버를 끄면 실행되지 않아요. 실제 사용자 대화·건강 기록은 서버로 보내지 않아요.</p><p>알림 수신을 켠 작업만 앱 내 알림함에 표시돼요. 알림을 꺼도 케어 실행 결과는 남아요. 외부 서비스·휴대폰 푸시·이메일·문자는 연결하지 않아요.</p></details>`:`<details class="auto-notice"><summary>알림 실행 조건과 데이터 사용</summary><p>이 화면 또는 앱의 다른 화면을 보고 있을 때만 시간을 확인해요. 앱 종료·백그라운드·절전 중에는 알림을 보장하지 않아요. 예정 시각에서 5분이 지나면 뒤늦게 보내지 않고 이력에 남겨요.</p><p>${root.MINDTREE_PERSONAL_LOCAL?'알림 일정과 실행 이력은 이 브라우저에만 저장됩니다. 외부 전송이나 휴대폰 푸시는 하지 않아요.':'서버 시연은 server/care-server.cjs로 실행합니다. 지금은 브라우저 저장 모드이며 가상 요약 결과는 서버 모드에서만 만들어져요.'}</p></details>`;}
 function form(){
  const r=editor.rule||{kind:'morning',time:'08:00',repeat:'daily',weekday:0,date:A.koreaDate(currentTime()+86400000)};
  const selected=(value,current)=>value===current?'selected':'';
  return `<section class="card auto-form"><h3>${editor.id?'AI건강루틴 변경 및 다시 동의':'AI건강루틴 추가'}</h3>${editor.fromChat?'<p class="note">대화에서 요청한 시간만 설정안에 옮겼어요. 반복 주기와 날짜를 직접 확인해 주세요. 아직 저장하거나 실행하지 않았습니다.</p>':''}
  <form id="automation-form">
   <label for="auto-kind">어떤 루틴을 관리할까요?</label><select id="auto-kind" required>${Object.entries(A.KINDS).map(([k,v])=>`<option value="${k}" ${selected(k,r.kind)}>${esc(v.label)}</option>`).join('')}</select>
   <p class="sub">${serverMode()?'가상 자기보고를 사용한 실행 결과만 생성해요. 실제 건강 데이터 수집이나 AI 판단은 하지 않아요.':'직접 기록을 살펴보도록 알려주는 기능이에요. 자동 수집이나 AI 요약은 아직 하지 않아요.'}</p>
   <div class="auto-grid"><div><label for="auto-time">시간 (한국 기준)</label><input id="auto-time" type="time" required value="${esc(r.time)}"></div>
   <div><label for="auto-repeat">반복</label><select id="auto-repeat">${Object.entries(repeatNames).map(([k,v])=>`<option value="${k}" ${selected(k,r.repeat)}>${v}</option>`).join('')}</select></div></div>
   <div id="auto-weekday-row" ${r.repeat==='weekly'?'':'hidden'}><label for="auto-weekday">요일</label><select id="auto-weekday">${weekdays.map((v,i)=>`<option value="${i}" ${selected(i,r.weekday)}>매주 ${v}요일</option>`).join('')}</select></div>
   <div id="auto-date-row" ${r.repeat==='once'?'':'hidden'}><label for="auto-date">날짜</label><input id="auto-date" type="date" value="${esc(r.date||A.koreaDate(Date.now()+86400000))}" ${r.repeat==='once'?'required':''}></div>
   <label class="auto-consent"><input id="auto-notify" type="checkbox" ${r.notify===false?'':'checked'}><span>앱 내 알림 받기 — 끄면 실행 결과만 이력에 남아요.</span></label>
   <div class="note"><b>알림 방식:</b> 앱 내 알림함<br><b>저장 범위:</b> 일정·동의·실행 이력${serverMode()?'·가상 결과 (이 컴퓨터의 시연 DB)':''}<br>실제 대화·감정·건강·검색 기록은 사용하지 않아요.</div>
   <label class="auto-consent"><input id="auto-consent" type="checkbox" required><span>${esc(serverMode()?root.MINDTREE_CARE_SERVER.consentText:A.CONSENT_TEXT)}</span></label>
   <div class="auto-actions"><button type="submit" class="btn" ${busy?'disabled':''}>${busy?'저장 중…':'동의하고 루틴 켜기'}</button>${button('close-editor','취소')}</div>
  </form></section>`;
 }
 function ruleCard(r,s){
  const last=s.executions.filter(e=>e.rule_id===r.id).sort((a,b)=>b.scheduled_at-a.scheduled_at)[0];
  const next=r.status==='enabled'?A.nextAt(r,Math.max(currentTime(),r.cursor)):null;
  return `<article class="card auto-rule"><div class="row"><b class="grow">${esc(A.KINDS[r.kind].label)}</b><span class="pill">${labels[r.status]}</span></div><p>${esc(schedule(r))}</p>
   <p class="sub">알림 수신: ${r.notify===false?'꺼짐 (결과만 기록)':'켜짐 (앱 내 알림함)'}<br>다음 예정: ${next?time(next):'없음'}<br>마지막 실행: ${last?labels[last.status]+' · '+time(last.processed_at||last.scheduled_at):'아직 실행되지 않았어요'}</p>${last?.result?`<p class="note">${esc(last.result.summary)}</p>`:''}
   <div class="auto-actions">${r.status==='revoked'?button('edit','다시 동의하고 설정',r.id,r.version):`${button('edit','루틴 변경',r.id,r.version)}${r.status==='enabled'?button('disable','루틴 끄기',r.id,r.version)+button('pause','루틴 일시정지',r.id,r.version):button('enable',r.status==='paused'?'루틴 재시작':'루틴 켜기',r.id,r.version)}${button('revoke','동의 철회',r.id,r.version)}`}</div>
   <details><summary>동의와 사용 범위 보기</summary><p>${serverMode()?'가상 자료로 케어 실행 · 이 컴퓨터의 DB에 결과 저장':'앱 내 알림만 실행 · 일정 정보만 저장'} · 외부 연결 없음</p><p class="sub">설정 버전 ${r.version}. 끄기/일시중지는 대기 중 작업도 취소해요. 동의를 철회하면 다시 동의하기 전까지 실행할 수 없어요.</p>${serverMode()?button('demo-fail','다음 실행 실패 2회 체험',r.id):''}</details></article>`;
 }
 function history(s){
  const reasons={late_window:'예정 시각에서 5분이 지나 실행하지 않았어요.',rule_changed:'일정이 수정되어 이전 작업을 취소했어요.',rule_stopped:'규칙이 꺼지거나 일시중지되었어요.',consent_revoked:'동의가 철회되었어요.',permission_changed:'규칙 또는 동의가 바뀌었어요.',user_cancelled:'사용자가 이 실행을 취소했어요.',local_execution_failed:'로컬 처리에 실패했어요. 허용된 시간 안에서 최대 3회 시도해요.'};
  return `<details class="auto-history"><summary>실행 이력 (${s.executions.length}건 보관)</summary><p class="sub">최근 500건까지 보관하며, 여기에는 최근 50건을 보여요. 완료는 결과 저장을 뜻해요. 알림 수신을 켠 경우에만 알림함에도 추가해요. 외부 발송이 아니에요.</p>
  ${s.executions.slice().sort((a,b)=>b.scheduled_at-a.scheduled_at).slice(0,50).map(e=>{const r=s.rules.find(r=>r.id===e.rule_id);return `<article class="auto-log"><b>${esc(r?A.KINDS[r.kind].label:'이전 알림')} · ${labels[e.status]}</b><p>예정 ${time(e.scheduled_at)} · 처리 ${time(e.processed_at)} · ${e.attempts}회 시도</p>${e.result?`<p class="note">${esc(e.result.summary)}</p>`:''}${e.notification_status==='disabled'?'<p class="sub">알림 수신 꺼짐 · 결과만 저장</p>':''}${e.reason?`<p class="sub">${esc(reasons[e.reason]||'상태가 변경되었어요.')}</p>`:''}${['pending','retry_wait'].includes(e.status)?button('cancel-execution','이번 실행 취소',e.id):''}</article>`}).join('')||'<p>실행 이력이 없어요.</p>'}</details>`;
 }
 function audit(s){
  const actions={rule_created:'알림 생성',rule_changed:'알림 수정',consent_granted:'동의',consent_revoked:'동의 철회',rule_enabled:'켜기',rule_disabled:'끄기',rule_paused:'일시중지',rule_revoked:'철회 적용',execution_queued:'실행 대기',execution_missed:'시간 경과로 생략',execution_cancelled:'실행 취소',execution_succeeded:'실행 완료',execution_retry_wait:'실패 후 재시도 대기',execution_failed:'최종 실패',offline_gap:'장기 미접속 구간 생략'};
  return `<details><summary>설정·실행 감사 이력</summary><p class="sub">최근 1,000건 보관, 최근 50건 표시. 이 기기에서 삭제/변경 가능한 기록이며 운영용 보안 감사로그가 아니에요.</p>${s.audit.slice(-50).reverse().map(e=>`<p class="auto-log">${time(e.at)} · ${esc(actions[e.action]||'상태 변경')}${e.action==='offline_gap'?`<br>개별 실행 기록이 없는 구간: ${time(e.from)}~${time(e.to)}`:''}</p>`).join('')||'<p>아직 이력이 없어요.</p>'}</details>`;
 }
 function inbox(s){return `<section class="card"><h3>앱 내 알림함</h3><p class="sub">이 화면 안에서만 표시해요. 최근 100건을 보관해요.</p>${s.inbox.slice().reverse().slice(0,20).map(i=>`<article class="auto-log"><b>${esc(i.message)}</b><p class="sub">${time(i.created_at)} · ${i.read_at?'읽음':'읽지 않음'}</p><div class="auto-actions">${button('open-item','관련 화면 보기',i.id)}${!i.read_at?button('read','읽음 표시',i.id):''}</div></article>`).join('')||'<p>아직 도착한 알림이 없어요.</p>'}</section>`;}
 function overview(s){
  const now=currentTime(),start=Date.parse(A.koreaDate(now)+'T00:00:00+09:00'),end=start+86400000;
  const active=s.rules.filter(r=>r.status==='enabled');
  const completed=x=>s.executions.some(e=>e.rule_id===x.rule.id&&e.scheduled_at===x.at&&e.status==='succeeded');
  const today=active.map(r=>({rule:r,at:A.nextAt(r,start-1)})).filter(x=>x.at!==null&&x.at<end&&(x.at>=Math.max(x.rule.created_at||0,x.rule.updated_at||0)||completed(x))).sort((a,b)=>a.at-b.at);
  const done=today.filter(completed).length,remaining=today.filter(x=>x.at>=now&&!completed(x)).length;
  const next=active.map(r=>({rule:r,at:A.nextAt(r,Math.max(now,r.cursor||0))})).filter(x=>x.at!==null).sort((a,b)=>a.at-b.at)[0];
  return `<section class="card auto-overview" aria-label="오늘의 AI건강루틴"><div class="auto-overview-grid"><div><span>오늘 실천할 루틴</span><strong>${today.length}개</strong></div><div><span>다음 알림</span><strong>${next?esc(A.KINDS[next.rule.kind].label)+' · '+time(next.at):'예정 없음'}</strong></div><div><span>오늘 처리된 알림</span><strong>${done}개</strong></div><div><span>남은 알림</span><strong>${remaining}개</strong></div></div><p class="sub">알림 처리와 실제 실천은 달라요. 실천 여부를 자동으로 판단하지 않아요.</p><div class="auto-actions"><a class="btn" href="#routine-choices">루틴 추가</a><a class="btn ghost" href="#routine-list">루틴 설정·일시정지</a><a class="btn ghost" href="#routine-history">실행 이력</a><button class="btn ghost" data-go="me">나의 실천 기록</button></div>${today.length?`<div class="auto-today-list">${today.map(x=>`<p><b>${esc(A.KINDS[x.rule.kind].label)}</b><span>${esc(x.rule.time)} · ${completed(x)?'알림 처리됨':x.at<now?'알림 시간 지남':'예정'}</span></p>`).join('')}</div>`:'<p class="sub">오늘 예정된 루틴이 없어요. 필요한 항목을 아래에서 선택해 주세요.</p>'}</section>`;
 }
 function screen(){
  const s=snapshot(),supported=getService().supported();
  return `<section class="automation"><h2 class="t auto-brand-title"><img class="brand-symbol" src="assets/dearomi/dearomi_symbol_transparent_512.png" alt="">AI건강루틴</h2><p class="sub auto-intro">Dearomi와 함께 몸과 마음을 건강하게 관리해요.</p>${s&&!editor?overview(s):''}${notice()}<div id="auto-feedback" role="status" aria-live="polite">${error?`<p class="auto-error">${esc(error)}</p>`:message?`<p class="auto-success">${esc(message)}</p>`:''}</div>
  ${!supported?`<p class="auto-error">${esc(errors.LOCKS_UNAVAILABLE)}</p>`:''}
  ${s?`${editor?form():`<details><summary>기본 루틴 5개 한 번에 설정</summary>${presetPanel(s)}</details><h3 class="s" id="routine-choices">루틴 추가</h3>${careChoices()}<details class="card"><summary>먼저 안부 묻기 (선택)</summary><p class="sub">직접 켜고 시간을 고르면 중립적인 안부를 앱 안에서만 보냅니다. 기록에서 불안·우울 등을 자동 추정하거나 상담 필요성을 판단하지 않아요. 기본 케어와 별도로 끌 수 있어요.</p>${button('new','안부 시간 정하기')}</details>${root.MINDTREE_PERSONAL_LOCAL?'':`<details class="card"><summary>약·물 가상 관리</summary><div id="wellness-root">${root.WellnessUI?root.WellnessUI.panel():''}</div></details>`}<h3 class="s" id="routine-list">AI건강루틴 설정 (${s.rules.length}/20)</h3>${s.rules.map(r=>ruleCard(r,s)).join('')||'<div class="card">아직 켠 루틴이 없어요. 위에서 관리할 항목을 선택해 주세요.</div>'}${root.MINDTREE_PERSONAL_LOCAL?'':`<details><summary>관리 항목·자기보고·기간별 기록</summary><div id="personal-care-root">${root.PersonalCareUI?root.PersonalCareUI.panel():''}</div></details>`}<details id="routine-history"><summary>알림함·실행 이력</summary>${inbox(s)}${history(s)}${audit(s)}${s.rules.length?button('check','실행 상태 확인'):''}</details>${demoPanel(s)}${root.MINDTREE_PERSONAL_LOCAL?'':healthPanel(s)}
  <details><summary>외부 연결·데이터 범위</summary><p>AI건강루틴에 연결된 외부 서비스는 없어요. 연결·전송·건강 데이터 읽기는 이번 버전에서 지원하지 않아요.</p>${root.MINDTREE_PERSONAL_LOCAL?'':'<p>기존 휴대폰 건강 연결과 알림은 별도 기능이며 여기서 동의하거나 철회해도 그 권한은 바뀌지 않아요. 기존 연결은 ‘내 기록 → 휴대폰 기능’에서 관리해 주세요.</p>'}</details>
  <p class="sub">${root.MINDTREE_PERSONAL_LOCAL?'이 브라우저에만 저장되는 개인 모드입니다. 공용 기기에서는 사용하지 마세요. 브라우저를 닫으면 알림을 실행하지 못해요.':'로그인 없는 기기 내 시연입니다. 공용 기기 사용은 피해주세요.'} 전체 삭제는 내 기록의 ‘모두 지우기’에서 할 수 있어요. 개인 알림 동의는 조직 분석 동의가 아닙니다.</p>`}`:''}</section>`;
 }
 function healthPanel(s){return !s.health?'':`<details class="card"><summary>건강·생활 데이터 가상 연결 (선택)</summary><p class="note">실제 건강정보 연결이 아닙니다. 항목별로 허용한 가상 자료만 버튼을 누를 때 읽고 이 컴퓨터에 저장해요. 철회하면 저장된 해당 값도 지워요. 자동·백그라운드 읽기와 심리 판단은 하지 않아요. 케어 실행 결과에는 아직 반영하지 않아요.</p>${s.health.items.map(i=>`<article class="auto-log"><b>${esc(i.label)} · ${i.allowed?'가상 접근 허용':'접근 안 함'}</b><div class="auto-actions">${button(i.allowed?'health-revoke':'health-grant',i.allowed?'철회하고 값 삭제':'가상 자료 접근 허용',i.kind)}${i.allowed?button('health-read','가상 자료 읽기',i.kind)+button('health-missing','자료 없음 체험',i.kind):''}</div>${i.sample?`<p>${i.sample.missing?'자료 없음 (결측, 0으로 처리하지 않음)':esc(i.sample.value)+' '+esc(i.sample.unit)}<br>출처: ${esc(i.sample.source_app)}<br>측정: ${i.sample.missing?'없음':time(i.sample.measurement_start)+' ~ '+time(i.sample.measurement_end)}<br>읽은 시각: ${time(i.sample.read_at)}</p>`:'<p class="sub">아직 읽은 자료가 없어요.</p>'}</article>`).join('')}${button('health-disconnect','가상 연결 모두 해제')}</details>`;}
 function refresh(){if(setup.isActive&&setup.isActive()&&setup.refresh)setup.refresh();}
 async function prepareFromChat(draft){
  if(!draft||!A.KINDS[draft.kind])return;
  editor=null;message='';error='';
  if(draft.manage){setup.go('automation');return;}
  try{
   if(typeof getService().refresh==='function')await getService().refresh();
   const matches=snapshot().rules.filter(r=>r.kind===draft.kind);
   if(matches.length>1){error='같은 종류의 알림이 여러 개 있어요. 변경할 항목의 수정 버튼을 직접 선택해 주세요.';setup.go('automation');return;}
   const base=matches.length?matches[0]:defaultRule(draft.kind);
   editor={id:matches.length?base.id:null,version:base.version,rule:{...base,time:draft.time,repeat:draft.weekday===undefined?base.repeat:'weekly',weekday:draft.weekday===undefined?base.weekday:draft.weekday,date:matches.length?base.date:draft.kind==='followup'?'':base.date},fromChat:true};
  }catch(e){error=errors[e.code]||'설정안을 열지 못했어요. 목록에서 직접 선택해 주세요.';}
  setup.go('automation');
 }
 function announce(){
  const box=document.getElementById('auto-announcement');if(!box)return;
  const s=snapshot();if(!s)return;const unread=s.inbox.filter(i=>!i.read_at);
  if(!unread.length){box.hidden=true;return;}
  const latest=unread[unread.length-1].id;
  if(latest!==lastAnnounced){lastAnnounced=latest;document.getElementById('auto-announcement-text').textContent='확인할 알림이 '+unread.length+'개 있어요.';box.hidden=false;}
 }
 async function act(fn,success){if(busy)return;busy=true;error='';message='';try{await fn();message=success||'';}catch(e){error=errors[e.code]||'처리하지 못했어요. 잠시 후 다시 확인해 주세요.';}finally{busy=false;announce();refresh();}}
 async function check(){
  if(checking||!setup.isReady||!setup.isReady()||root.document.visibilityState==='hidden')return;
  checking=true;
  try{const svc=getService();if(!svc.supported())return;await svc.scheduleDue();await svc.executePending();announce();const s=svc.snapshot(),view=JSON.stringify([s.rules,s.executions,s.inbox]);if(view!==lastView){lastView=view;if(!editor&&!busy)refresh();}}
  catch(e){error=errors[e.code]||'자동화 실행 상태를 확인하지 못했어요.';if(!editor&&!busy)refresh();}
  finally{checking=false;}
 }
 function start(options){
  setup=options;if(started)return;started=true;
  if(root.PersonalCareUI)root.PersonalCareUI.start();
  if(root.WellnessUI)root.WellnessUI.start();
  document.addEventListener('click',e=>{
   const t=e.target.closest('[data-auto]');if(!t||busy)return;
   const {auto:action,id,version}=t.dataset;
   if(action.startsWith('health-')){const input=action==='health-disconnect'?{action:'disconnect'}:action==='health-grant'||action==='health-revoke'?{action:'permission',kind:id,allowed:action==='health-grant'}:{action:'read',kind:id,scenario:action==='health-missing'?'missing':'present'};act(()=>getService().health(input),'가상 연결 설정을 반영했어요.');return;}
   if(action==='dismiss-banner'){document.getElementById('auto-announcement').hidden=true;return;}
   if(action==='new'){const kind=t.dataset.kind||'checkin';editor={id:null,rule:defaultRule(kind)};message='';error='';refresh();return;}
   if(action==='demo-seed'){act(()=>getService().demo({action:'seed',consent:true}),'가상 규칙을 만들었어요. 시연 시간을 1분씩 이동해 확인해 주세요.');return;}
   if(action==='demo-advance'){act(()=>getService().demo({action:'advance',minutes:Number(id)}),'시연 시간을 이동했어요.');return;}
   if(action==='demo-fail'){act(()=>getService().demo({action:'fail-next',id}),'다음 실행은 두 번 실패한 뒤 재시도합니다.');return;}
   if(action==='close-editor'){editor=null;error='';refresh();return;}
   if(action==='edit'){const s=snapshot(),r=s&&s.rules.find(r=>r.id===id);if(!r){error=errors.NOT_FOUND;refresh();return;}editor={id:r.id,version:r.version,rule:r};message='';error='';refresh();return;}
   if(action==='check'){act(async()=>{await getService().scheduleDue();await getService().executePending();},'예정 시각이 된 항목만 확인했어요.');return;}
   if(['enable','disable','pause','revoke'].includes(action)){act(()=>getService().setStatus(id,{enable:'enabled',disable:'disabled',pause:'paused',revoke:'revoked'}[action],Number(version)),action==='revoke'?'동의를 철회하고 대기 중 작업을 취소했어요.':'알림 상태를 변경했어요.');return;}
   if(action==='cancel-execution'){act(()=>getService().cancelExecution(id),'이번 실행을 취소했어요.');return;}
   if(action==='read'){act(()=>getService().markRead(id),'읽음으로 표시했어요.');return;}
   if(action==='open-item'){act(async()=>{const item=getService().snapshot().inbox.find(i=>i.id===id);if(!item)throw {code:'NOT_FOUND'};await getService().markRead(id);setup.go(item.route);});}
  });
  document.addEventListener('change',e=>{if(e.target.id==='auto-repeat'){const value=e.target.value;document.getElementById('auto-weekday-row').hidden=value!=='weekly';document.getElementById('auto-date-row').hidden=value!=='once';document.getElementById('auto-date').required=value==='once';}});
  document.addEventListener('submit',e=>{
   if(e.target.id==='auto-preset-form'){
    e.preventDefault();if(busy)return;
    const plan={date:document.getElementById('auto-preset-date').value,time:document.getElementById('auto-preset-time').value};
    const options={consent:document.getElementById('auto-preset-consent').checked};
    act(()=>getService().saveCarePreset(plan,options),'동의한 5개 루틴을 켰어요. 항목별로 언제든 바꿀 수 있어요.');return;
   }
   if(e.target.id!=='automation-form')return;e.preventDefault();if(busy||!editor)return;
   const value=id=>document.getElementById(id).value;
   const input={kind:value('auto-kind'),time:value('auto-time'),repeat:value('auto-repeat'),weekday:Number(value('auto-weekday')),date:value('auto-date'),timezone:'Asia/Seoul',channel:'in_app',data_scope:'schedule_only',notify:document.getElementById('auto-notify').checked};
   const options={id:editor.id||undefined,expectedVersion:editor.version,consent:document.getElementById('auto-consent').checked};
   editor.rule=input;
   act(async()=>{await getService().saveRule(input,options);editor=null;},serverMode()?'동의한 루틴을 켰어요. 서버가 실행 중일 때 처리됩니다.':'동의한 루틴을 켰어요. 앱이 보이는 동안만 실행됩니다.');
  });
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='hidden')check();});
  root.addEventListener('storage',e=>{if(e.key===A.KEY){lastView='';if(!editor)refresh();}});
  timer=root.setInterval(check,15000);check();
 }
 async function clearAll(){
  const svc=getService();await svc.clearAll();editor=null;message='';error='';lastView='';lastAnnounced='';const box=document.getElementById('auto-announcement');if(box)box.hidden=true;
 }
 root.MindTreeAutomationUI=Object.freeze({screen,start,clearAll,check,prepareFromChat});
})(typeof globalThis!=='undefined'?globalThis:this);
