/* 계정·전문가 네트워크 시연 서버(127.0.0.1:4175)는 이 컴퓨터 안에서만 열린다.
   휴대폰 앱, 공개 도메인, 파일로 직접 연 화면에서는 그 링크를 보여 주지 않는다. */
function noLocalNet(){
 if(globalThis.MINDTREE_PERSONAL_LOCAL||globalThis.MINDTREE_PUBLIC_SITE)return true;
 if(typeof NATIVE!=='undefined'&&NATIVE)return true;
 if(typeof location==='undefined'||!location.protocol)return false;
 return !(location.protocol==='http:'&&/^(127\.0\.0\.1|localhost)$/.test(location.hostname));
}

const CH={
 mori:s=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><ellipse cx="50" cy="56" rx="38" ry="36" fill="#d9c2a5"/><ellipse cx="50" cy="66" rx="26" ry="23" fill="#fbf3e6"/><circle cx="37" cy="46" r="4.5" fill="#2a2118"/><circle cx="63" cy="46" r="4.5" fill="#2a2118"/><path d="M45 54l5 6 5-6z" fill="#e8963c"/><circle cx="30" cy="57" r="5" fill="#f5b5a3" opacity=".7"/><circle cx="70" cy="57" r="5" fill="#f5b5a3" opacity=".7"/><path d="M82 60l14 6-13 6z" fill="#b89a7a"/></svg>`,
 dori:s=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="22" cy="28" r="10" fill="#8a6846"/><circle cx="78" cy="28" r="10" fill="#8a6846"/><ellipse cx="50" cy="55" rx="38" ry="35" fill="#9b7653"/><ellipse cx="50" cy="65" rx="22" ry="17" fill="#ecd9c0"/><circle cx="36" cy="48" r="4.5" fill="#2a2118"/><circle cx="64" cy="48" r="4.5" fill="#2a2118"/><ellipse cx="50" cy="58" rx="6" ry="4.5" fill="#2a2118"/><path d="M44 67q6 6 12 0" stroke="#2a2118" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`,
 lulu:s=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M12 38l8-26 20 14z" fill="#c9602e"/><path d="M88 38l-8-26-20 14z" fill="#c9602e"/><path d="M17 33l5-14 11 8z" fill="#fff"/><path d="M83 33l-5-14-11 8z" fill="#fff"/><ellipse cx="50" cy="57" rx="39" ry="34" fill="#de7a40"/><ellipse cx="28" cy="62" rx="12" ry="10" fill="#fff"/><ellipse cx="72" cy="62" rx="12" ry="10" fill="#fff"/><ellipse cx="50" cy="66" rx="14" ry="11" fill="#fff"/><circle cx="36" cy="50" r="4.5" fill="#2a2118"/><circle cx="64" cy="50" r="4.5" fill="#2a2118"/><ellipse cx="50" cy="61" rx="5" ry="3.5" fill="#2a2118"/></svg>`,
 bami:s=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M50 8l8 12 12-8 2 14 14-2-5 14 13 6-11 9 8 12-14 2 2 14-13-5-6 13-10-10-10 10-6-13-13 5 2-14-14-2 8-12-11-9 13-6-5-14 14 2 2-14 12 8z" fill="#7a5c45"/><ellipse cx="50" cy="60" rx="27" ry="25" fill="#f4e3cc"/><circle cx="40" cy="55" r="4" fill="#2a2118"/><circle cx="60" cy="55" r="4" fill="#2a2118"/><ellipse cx="50" cy="64" rx="4.5" ry="3.5" fill="#2a2118"/><circle cx="33" cy="64" r="4" fill="#f5b5a3" opacity=".7"/><circle cx="67" cy="64" r="4" fill="#f5b5a3" opacity=".7"/></svg>`
};
const CNAME={mori:"뱁새 모리",dori:"수달 도리",lulu:"레서판다 루루",bami:"고슴도치 밤이"};
const CATS=[["🌿","마음·심리","일요일 밤만 되면 가슴이 답답해요"],["🩺","건강·의료","잠을 자도 피곤한데 어디서부터 확인할까요?"],["💼","직장·업무","요즘 날씨가 어두워서 기분이 축 처져요"],["🤝","인간관계","팀장님과 대화가 자꾸 어긋나요"],["👨‍👩‍👧","가족·양육","아이 등원 전쟁으로 아침마다 지쳐요"],["⚖️","법률·노무","퇴직금 중간정산이 가능한가요?"],["💰","재무·경제","대출 이자가 부담돼서 잠이 안 와요"],["☕","일상","쉬는 날에도 쉬는 것 같지 않아요"]];
/* 홈 대화 예시에 넣는 위기 상황 문장. CRISIS에 걸려 일반 대화 대신 109·119·112 안내가 나온다. */
const S={scr:"home",field:null,sent:false,delAsk:false,pay:false,paid:false,pick:null,region:"",more:false,
 chat:{log:[],step:-1,ans:[],busy:false,mode:"main",context:{}}};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---------- screens ---------- */
function home(){
 return `<h2 class="t">${S.name?esc(S.name)+" 님, ":""}AI 비서 Dearomi와 이야기해요</h2>
 <p class="sub">궁금한 점을 물어보거나 오늘 있었던 일을 편하게 적어 주세요.</p>
 <form class="home-input" id="home-form"><label for="home-question">궁금한 점이나 오늘 있었던 일</label><textarea id="home-question" rows="2" maxlength="2000" placeholder="예: 오늘 할 일을 정리하고 싶어요"></textarea><button class="btn full" type="submit">대화 시작</button></form>
 <div class="quick-start" aria-label="대화 예시">${CATS.slice(0,5).map(c=>c[2]).map(q=>`<button class="chip" data-act="ask" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>
 ${S.chat.log.length?'<button class="btn ghost full" data-go="chat">이전 대화 이어하기</button>':''}
 <p class="note">${globalThis.MINDTREE_PERSONAL_LOCAL?'이 브라우저의 개인 모드입니다. 대화·기록은 이 기기에만 저장되며, 다른 기기와 동기화되지 않아요. 실제 AI와 전문가 예약은 연결되지 않았습니다. 공용 기기에는 기록을 남기지 마세요.':'로그인 없이 시연할 수 있어요. 대화·기록은 이 브라우저에만 저장되고 회사에 전달되지 않아요. 실제 AI는 아직 연결되지 않았습니다.'+(noLocalNet()?'':' <a href="http://127.0.0.1:4175/account">개인 계정·회사 연결</a>')}</p>`;
}

const FLOW=[
 {q:"이런 기분은 주로 언제 더 느껴지세요?",o:["피곤한 날에 더 그래요","스트레스가 많은 날이요","일요일 밤이나 월요일 아침이요"]},
 {q:"그럴 때 가장 마음에 걸리는 건 무엇인가요?",o:["해야 할 업무가 너무 많아요","사람과의 관계요","집안일·돈 문제요"]},
 {q:"그때 머릿속에 어떤 생각이 드나요?",o:["시간이 부족해 마감을 못 할까 걱정돼요","내가 부족한 건가 싶어요","열심히 해도 소용없다는 생각이요"]},
 {q:"그래서 요즘은 어떻게 하고 계세요?",o:["급한 일부터 하고 나머지는 미뤄요","늦게까지 남아서 해요","그냥 버티고 있어요"]},
 {q:"그러고 나면 몸이나 마음은 어떤가요?",o:["미룬 일이 계속 마음에 남고 지쳐요","잠을 잘 못 자요","무기력해져요"]}
];
const EXTRA=["잘 모르겠어요","이 얘기는 그만할래요"];
const FIRST={
 "요즘 날씨가 어두워서 기분이 축 처져요":"해가 짧아지는 계절에는 많은 분들이 비슷하게 느껴요. 낮에 10분이라도 바깥 빛을 쬐거나, 점심 후 가볍게 걷는 것이 도움이 될 수 있어요.",
 "일요일 밤만 되면 가슴이 답답해요":"한 주가 시작되기 전날 밤에 그런 느낌을 받는 분들이 적지 않아요. 일요일 저녁에 '내일 할 일 3가지'만 미리 적어 두거나, 잠들기 전 천천히 숨을 내쉬는 것이 도움이 될 수 있어요.\n다만 가슴 통증이나 숨참이 심하면 먼저 병원에서 몸 상태를 확인해 보세요.",
 _:"이야기해 주셔서 고마워요. 우선 지금 할 수 있는 작은 것부터 같이 살펴볼게요. 잠깐 숨을 고르고, 가장 급한 것 한 가지만 정해 보는 것이 도움이 될 수 있어요."
};
const CRISIS=/죽고\s*싶|자살|자해|사라지고\s*싶|죽이고|극단적/;
function botSay(html,opts,cls){S.chat.log.push({w:"bot",html,opts,cls});persistChat()}
function chatStart(q){
 S.chat={log:[],step:-1,ans:[],busy:false,mode:"main",context:{},ended:false};
 const g=greet();botSay(g[0],g[1]);
 if(q)userSay(q);
}
function userSay(t,detail){
 const C=S.chat; if(C.busy||!t)return;
 C.log.forEach(m=>m.opts=null);
 C.ended=false;C.log.push({w:"me",html:esc(t),raw:t,detail:detail||null}); C.busy=true;persistChat();render();
 setTimeout(()=>{if(C!==S.chat)return;C.busy=false;reply(t,detail);persistChat();render();if(S.scr==="chat")$("ti")?.focus()},300);
}
function primaryAnswer(t){
 if(/할\s*일|일정|우선순위|업무.*정리/.test(t))return "할 일을 모두 적고, 오늘 꼭 필요한 일과 나중에 해도 되는 일을 나눠 보세요. 오늘 할 일은 세 가지 이내로 줄이고, 가장 중요한 일의 첫 단계부터 시작해 보세요.";
 if(/퇴직금|해고|연차|노무|법률|계약|소송/.test(t))return "이 질문은 구체적인 상황과 관련 자료를 확인해야 해요. 지금의 시연 챗봇은 법률·노무 판단을 할 수 없어요. 궁금한 점과 관련 날짜·문서를 정리해 전문가에게 확인해 주세요. 아래 전문가 안내에서 문의 방법을 볼 수 있어요.";
 if(/대출|이자|투자|재무/.test(t))return "개인별 금융 판단은 이 시연 챗봇에서 제공하지 않아요. 확인하고 싶은 조건과 질문을 적어 두고 해당 금융기관이나 자격을 갖춘 전문가에게 문의해 주세요.";
 if(/팀장|대화.*어긋|인간관계/.test(t))return "전달할 내용을 ‘실제로 있었던 일 → 필요한 것 → 구체적인 요청’ 순서로 짧게 적어 보세요. 예를 들어 ‘오늘 두 업무의 마감이 겹칩니다. 어느 일을 먼저 할지 정해 주실 수 있나요?’처럼 요청할 수 있어요.";
 if(/잠|피곤|건강|통증/.test(t))return "언제부터 불편했는지, 일상에 어떤 영향을 주는지 기록해 두면 상담에 도움이 돼요. 이 시연 챗봇은 몸 상태를 판단하지 않아요. 증상이 지속되거나 걱정되면 의료 전문가에게 확인해 주세요.";
 if(/등원|양육/.test(t))return "아침에 할 준비를 전날 나눠 두고, 아이가 직접 고를 수 있는 작은 선택지를 준비해 보세요. 모든 일을 한 번에 바꾸기보다 가장 힘든 준비 한 가지부터 조정해 보세요.";
 if(FIRST[t])return FIRST[t];
 return "말씀을 읽었어요. 지금은 정해진 안내만 제공하는 시연 버전이라 이 질문에 맞는 답을 충분히 드리기 어려워요. 원하시면 몇 가지 질문으로 직접 말씀하신 내용을 정리하거나, 전문가 문의 방법을 안내해 드릴 수 있어요.";
}
const BURDENS=["업무 부담","인간관계","가족 문제","경제적 문제","건강 문제","미래에 대한 불안","기타"];
function previousRecord(){
 const rows=S.records.filter(r=>r&&typeof r.topic==="string").slice(0,20);
 if(!rows.length)return "아직 저장한 자기보고 기록이 없어요. 이전에 하지 않은 이야기를 기억하는 것처럼 말하지 않을게요.";
 const last=rows[0];const term=["업무","상사","가족","잠","돈","불안"].find(x=>rows.filter(r=>r.topic.includes(x)).length>=2);
 return `저장된 자기보고 ${rows.length}건 중 최근에는 “${esc(last.topic)}”라고 적으셨어요.${term?` “${term}” 관련 표현이 두 번 이상 있어요. 실제로 연결되는 경험인지 직접 판단해 주세요.`:" 반복되는 주제라고 판단할 만큼의 기록은 아직 없어요."}`;
}
function solution(){
 const C=S.chat,topic=C.context.eap?"EAP 상담 회기가 끝난 뒤의 불편":(C.topic||"지금 이야기한 상황");
 const steps=C.context.eap
  ?["회사 EAP 담당 창구에 추가 지원 가능 여부와 계약 범위를 확인하기","본인이 원하면 별도 상담의 방법·비용을 직접 문의하기","오늘은 불편한 순간과 도움이 된 행동을 한 줄로 적기"]
  :C.context.workload?["오늘 맡은 일과 마감 시간을 적고 우선순위를 확인하기","관리자에게 ‘마감이 겹친 두 업무 중 무엇을 먼저 할까요?’처럼 조정 요청하기","휴식 시간과 회사의 업무 조정·지원 제도를 확인하기","원하면 AI건강루틴에서 휴식 알림 시간 정하기"]:[/업무|상사|직장/.test(topic)?"오늘 처리할 일과 상대에게 확인할 질문을 각각 한 가지 적기":"오늘 조절할 수 있는 작은 행동 한 가지 고르기","도움이 필요한 부분과 직접 할 수 있는 부분을 나눠 적기","원하면 AI건강루틴에서 알림 시간 정하기"];
 botSay(`<b>지금 해볼 수 있는 방법 · 시연 안내</b><p>${esc(topic)}</p><ol class="res">${steps.map(x=>`<li>${esc(x)}</li>`).join("")}</ol><p class="sub">지원 범위·비용·효과는 이 화면에서 확인되지 않았어요. 한 가지를 고르고 직접 맞는지 살펴보세요.</p>`,["조금 더 이야기할래요","오늘의 내용을 정리해줘","AI건강루틴 보기"],"wide");
}
function careDraftFromMessage(text){
 const t=String(text||'').trim();
 if(!/(AI\s*건강\s*루틴|건강\s*루틴|자동\s*케어|알림|케어|루틴)/i.test(t))return null;
 const kinds=[['morning',/아침\s*컨디션(?:\s*확인)?/],['break',/업무\s*중\s*휴식|휴식/],['stretch',/스트레칭|몸\s*움직이기/],['water',/물\s*마시기|수분/],['work',/업무\s*정리/],['evening',/저녁\s*자기보고/],['weekly',/주간\s*(발견|요약)/],['checkin',/먼저\s*안부|안부\s*묻기/],['followup',/실천\s*후\s*다시\s*보기|재점검/]];
 const kind=kinds.find(([,pattern])=>pattern.test(t))?.[0];
 if(!kind)return null;
 if(/끄|중단|일시\s*정지|해제|철회|취소/.test(t))return {kind,manage:true};
 if(!/설정|바꿔|변경|맞춰|등록|켜|추가/.test(t))return null;
 const match=t.match(/(오전|오후)?\s*(\d{1,2})(?::(\d{2})|시(?:\s*(\d{1,2})분?)?)/);
 if(!match)return null;
 let hour=Number(match[2]);const minute=Number(match[3]??match[4]??0);
 if(match[1]){if(hour<1||hour>12)return null;hour=hour%12+(match[1]==='오후'?12:0)}
 if(hour>23||minute>59)return null;
 const day=t.match(/([일월화수목금토])요일/);
 return {kind,time:`${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`,weekday:day&&kind!=='followup'?'일월화수목금토'.indexOf(day[1]):undefined};
}
function reply(t,detail){
 const C=S.chat,ctx=C.context||(C.context={});
 if(CRISIS.test(t)){C.mode="safe";botSay(`<b>일반 대화는 잠시 멈출게요.</b><p>지금 바로 사람의 도움을 받아 주세요.</p><ul class="res"><li><b>109</b> 자살예방 상담전화</li><li><b>119</b> 응급 상황</li><li><b>112</b> 즉각적인 위협</li></ul><div class="note">이 앱은 자동으로 연락하지 않아요. 직접 전화하시거나 곁에 있는 사람에게 알려 주세요.</div>`,["조금 진정됐어요, 다시 이야기할게요"],"wide safe");return;}
 if(C.mode==="safe"){C.mode="main";botSay("천천히, 하고 싶은 이야기부터 적어 주세요.");return;}
 if(/^(이 얘기는 그만할래요|괜찮아요, 정보만 필요해요|여기서 마칠게요|그만|그만할래요|마음 이야기는 싫어요|상담은 원하지 않아요)[.!?]?$/.test(t)){
  C.ended=true;botSay("여기서 멈출게요. 언제든 이 대화를 다시 이어가거나 새 대화를 시작할 수 있어요.");return;
 }
 if(t==="전문가 문의 방법 보기"||t==="전문가의 도움을 받고 싶어요"){go("expert");return;}
 if(["AI건강루틴 보기","AI건강루틴 시작","나의 자동케어 보기","자동케어에 추가할래요"].includes(t)){go("automation");return;}
 if(/^(?:나의\s*)?(?:AI\s*)?(?:건강\s*루틴|자동\s*케어)(?:\s*(?:보기|시작|설정|관리|추가))?[!?]?$/.test(t)){go("automation");return;}
 const careDraft=careDraftFromMessage(t);
 if(careDraft&&typeof MindTreeAutomationUI!=='undefined'){
  botSay(careDraft.manage?'AI건강루틴 설정에서 해당 루틴을 확인한 뒤 직접 바꿔 주세요. 지금은 변경하지 않았어요.':'AI건강루틴 설정안을 열게요. 반복 주기와 알림 수신 여부를 확인하고, 별도 동의 후 저장해 주세요. 아직 켜거나 변경하지 않았어요.');
  MindTreeAutomationUI.prepareFromChat(careDraft);return;
 }
 if(t==="오늘의 내용을 정리해줘"||t==="내 이야기 정리하기"){result();return;}
 if(t==="해결 방법을 알고 싶어요"){solution();return;}
 if(t==="조금 더 이야기할래요"){botSay("네, 이어서 말씀해 주세요. 지금 가장 마음에 걸리는 부분부터 이야기해도 좋아요.");return;}
 if(t==="직접 이야기할게요"){botSay("편하게 적어 주세요. 선택지를 고르지 않아도 돼요.");return;}
 if(t==="오늘 있었던 일"){botSay("오늘 있었던 일 중 이야기하고 싶은 장면부터 적어 주세요. 좋은 일이든 어려운 일이든 괜찮아요.");return;}
 if(t==="직장생활 고민"){botSay("직장에서 어떤 일이 마음에 걸리시나요? 업무 자체인지, 사람과의 관계인지 편한 만큼 이야기해 주세요.");return;}
 if(t==="지난 이야기 이어하기"){
  botSay(S.patternConsent?previousRecord():"저장된 자기보고를 참고하려면 별도 동의가 필요해요. 내 기록에서 ‘이전 기록 참고’를 켠 뒤 다시 요청해 주세요.",S.patternConsent?["조금 더 이야기할래요","오늘의 내용을 정리해줘"]:null);return;
 }
 if(/상담.*(회기|횟수|지원).*(끝|소진)|EAP.*(끝|소진)|상담.*(끝났|다 썼|다 사용|더 이상|안 된대)/.test(t)){
  ctx.eap=true;ctx.eapAsked=true;C.topic=t;
  botSay("상담 회기가 끝나서 다음을 어떻게 해야 할지 막막하실 수 있겠어요. 이전 상담에서 어떤 도움이 있었고, 지금은 어떤 점이 가장 아쉬운지 말씀해 주실래요? 기업의 추가 지원 여부는 실제 계약을 확인해야 해요.",["지금도 불안한 순간이 있어요","비용이 걱정돼요","직접 이야기할게요"]);return;
 }
 if(ctx.eap&&ctx.eapAsked&&!ctx.eapExplained){
  ctx.eapExplained=true;
  botSay(`말씀하신 “${esc(t)}” 부분을 더 살펴볼 수 있겠어요. 지금 필요한 것이 당장 스스로 해볼 방법인지, 지원 범위를 확인하는 일인지 고를 수 있어요. 비용이나 잔여 회기는 이 시연에서 확인할 수 없어요.`,["해결 방법을 알고 싶어요","전문가 문의 방법 보기","조금 더 이야기할래요"]);return;
 }
 if(/퇴사|이직|새로운 회사|새 회사|우리 회사.*상담|회사.*EAP|회사.*지원.*상담|남은 회기/.test(t)){
  const topic=/퇴사/.test(t)?'퇴사 뒤에는 회사 EAP 자격만 별도로 종료하고 개인 계정은 유지할 수 있어요. 실제 퇴사 여부는 자동으로 판단하지 않습니다.':/이직|새로운 회사|새 회사/.test(t)?'새 회사의 고객사 코드와 별도 자격 확인이 필요해요. 이전 회사의 지원 회기는 옮기지 않습니다.':'회사 지원 여부와 잔여 회기는 인증된 소속과 실제 계약 기록을 확인해야 해요. 이 대화는 계약 DB와 연결되지 않아 수치를 답할 수 없습니다.';
  botSay(`${topic}${noLocalNet()?'':`<p><a href="http://127.0.0.1:4175/account">내 계정에서 회사·기관 연결 상태 확인</a></p>`}<p class="sub">이 화면에서 실제 자격·예약·비용을 확인할 수 없어요. 필요하면 Dearomi 고객지원에 직접 문의해 주세요.</p>`,["조금 더 이야기할래요","전문가 문의 방법 보기"]);return;
 }
 if(t==="마음이 복잡해요"||t==="여러 가지가 겹쳐 있어요"||/여러.*(부담|겹쳐)/.test(t)){
  C.topic=C.topic||t;botSay("최근 어떤 부분이 부담되셨나요? 해당하는 항목을 여러 개 골라도 되고, 아래에 직접 적어도 돼요.",{type:"multiple",items:BURDENS});return;
 }
 if(detail?.type==="multiple"){
  ctx.lastSelection=detail.items;C.topic=C.topic||detail.items.join(" · ");
  botSay(`고른 항목은 ${detail.items.map(esc).join(" · ")||"없음"}이에요.${detail.note?` 추가 설명은 “${esc(detail.note)}”예요.`:""} 이 중 오늘 먼저 이야기하고 싶은 부분은 무엇인가요?`,["해결 방법을 알고 싶어요","오늘의 내용을 정리해줘","직접 이야기할게요"]);return;
 }
 if(/회사.*속상|속상.*회사/.test(t)){C.topic=C.topic||t;ctx.workHurt=true;botSay("회사에서 속상한 일이 있었군요. 어떤 일이 있었는지 편하게 이야기해 주실래요?");return;}
 if(/야근|업무량|마감|과로|일이 너무 많/.test(t)&&!ctx.workloadAsked){C.topic=C.topic||t;ctx.workload=true;ctx.workloadAsked=true;botSay("계속 늦게까지 일한다고 말씀하셨어요. 지금 맡은 일의 양이나 마감을 조정할 여지가 있는지부터 살펴볼까요?",["업무량을 조정하기 어려워요","우선순위를 정해 볼 수 있어요","직접 이야기할게요"]);return;}
 if(ctx.workloadAsked&&!ctx.workloadExplained){ctx.workloadExplained=true;botSay("말씀하신 상황에서 직접 조절할 수 있는 일과 관리자·조직의 조정이 필요한 일을 나눠 볼 수 있어요. 원하시면 구체적인 요청 문장과 작은 실천을 함께 정리할게요.",["해결 방법을 알고 싶어요","조금 더 이야기할래요","전문가 문의 방법 보기"]);return;}
 if(ctx.workHurt&&/상사|인정/.test(t)){ctx.workRepeat=true;botSay("노력한 일이 인정받지 못했다고 느끼셨군요. 오늘 처음 있었던 일인가요, 비슷한 일이 반복되었나요?");return;}
 if(ctx.workRepeat&&/자주|반복|계속/.test(t)){ctx.workRepeat=false;botSay("반복되는 경험이라고 말씀하셨어요. 상사의 반응과 인정받지 못한 느낌 중 어느 부분이 더 힘든지, 두 가지 모두인지도 이야기해 주셔도 돼요.",["해결 방법을 알고 싶어요","조금 더 이야기할래요"]);return;}
 if(/^(네|응|맞아|그래|잘 모르겠어요|모르겠어요)[.!?]?$/.test(t)){botSay("짧게 답해 주셔도 괜찮아요. 더 말하고 싶은 부분이 있으면 이어서 적어 주세요.",["조금 더 이야기할래요","해결 방법을 알고 싶어요"]);return;}
 C.topic=C.topic||t;
 botSay(primaryAnswer(t),["조금 더 이야기할래요","해결 방법을 알고 싶어요","오늘의 내용을 정리해줘"]);
}

function result(){
 const C=S.chat;
 const commands=["오늘의 내용을 정리해줘","내 이야기 정리하기","조금 더 이야기할래요","해결 방법을 알고 싶어요","AI건강루틴 보기","나의 자동케어 보기","전문가 문의 방법 보기","직접 이야기할게요","지난 이야기 이어하기","여기서 마칠게요"];
 const said=C.log.filter(m=>m.w==="me"&&m.raw&&!commands.includes(m.raw)).map(m=>m.raw).slice(-5);
 if(!said.length){botSay("아직 정리할 이야기가 없어요. 먼저 편하게 이야기해 주세요.");return;}
 const fingerprint=said.join("\n");if(C.lastSummary===fingerprint){botSay("같은 내용은 이미 내 기록에 저장했어요. 더 이야기한 뒤 다시 정리할 수 있어요.");return;}C.lastSummary=fingerprint;
 S.acorn+=3;S.done.chat=1;S.sessions++;
 S.records.unshift({id:Date.now(),seg:seg(),org:seg()==="employee"?S.org:"",topic:said[0],ans:said.slice(1),hyp:null,version:3});
 botSay(`<b>오늘의 자기보고</b><div class="sec">직접 말한 내용</div><ul class="res">${said.map(x=>`<li>“${esc(x)}”</li>`).join("")}</ul><p class="sub">최근 말씀한 내용만 옮겼어요. 원인·진단을 추정하지 않았습니다.</p><button class="btn full" data-go="me">저장된 기록 보기</button>`,["조금 더 이야기할래요","여기서 마칠게요"],"wide");
 C.step=-1;C.mode="main";save();
}

function visibleBotHtml(html){
 // Historical bot greetings are relabeled only when rendered. Saved user words stay untouched.
 return String(html).replace(/안녕하세요\. 저는 몸과 마음, 일상을 함께 돌보는 AI 비서 (?:디어로미|모아)예요\./g,'안녕하세요. 저는 몸과 마음, 일상을 함께 돌보는 AI 비서 Dearomi예요.');
}
function chat(){
 if(!S.chat.log.length)chatStart();
 const C=S.chat;
 const who=`<div class="who">${pet(22)} ${petName()}</div>`;
 const choice=m=>!m.opts?"":Array.isArray(m.opts)?`<div class="opts">${m.opts.map(o=>`<button class="chip" data-act="say">${esc(o)}</button>`).join("")}</div>`:
  `<div class="chat-multiple" role="group" aria-label="여러 개 선택할 수 있어요"><b class="multi-title">여러 개 선택할 수 있어요</b>${m.opts.items.map(o=>`<label><input type="checkbox" name="chat-burden" value="${esc(o)}" ${C.selected?.includes(o)?"checked":""}>${esc(o)}</label>`).join("")}<label for="multi-note">추가 설명 (선택)</label><textarea id="multi-note" rows="2" maxlength="500" placeholder="선택지에 없는 이야기도 적어 주세요">${esc(C.multiNote||"")}</textarea></div>`;
 const pendingMulti=C.log.at(-1)?.opts?.type==="multiple";
 return `<div class="chatwrap"><div class="chat-head"><div><img class="brand-symbol" src="assets/dearomi/dearomi_symbol_transparent_512.png" alt=""><b>AI 비서 Dearomi</b><span class="pill">${globalThis.MINDTREE_PERSONAL_LOCAL?'규칙 기반 안내 · 실제 AI 미연결':'규칙 기반 시연 · 실제 AI 미연결'}</span></div><div class="chat-links"><button data-act="newchat">새 대화</button></div></div><div class="msgs" id="msgs" role="log" aria-live="polite" aria-label="대화 내용">${C.log.map(m=>m.w==="me"?`<div class="m me">${m.html}</div>`:`${who}<div class="m bot ${m.cls||""}">${visibleBotHtml(m.html)}</div>${choice(m)}`).join("")}${C.busy?`<div class="typing">시연 안내를 찾는 중…</div>`:""}</div>
 ${pendingMulti?'<div class="multi-footer"><button class="btn" type="button" data-act="multi-submit">선택 완료</button></div>':""}<form class="inp" id="f"><input id="ti" aria-label="메시지" maxlength="2000" placeholder="선택지와 관계없이 자유롭게 적어 주세요" autocomplete="off" enterkeyhint="send" value="${esc(S.draft||"")}"><button class="btn" ${C.busy?"disabled":""}>보내기</button></form></div>`;
}

const MISSIONS=[["feel","😊","오늘 감정 고르기","30초"],["good","✨","좋았던 일 하나","1분"],["rest","🫧","숨 고르기","1분"],["talk","🗣️","거절 연습 한 문장","3분"]];
const STK=["🌱","🍄","🪵","🌼","🏮","🪺","🧣","⭐"];
const CAPS=["오늘은 '충분히 했다'고 말해도 되는 날이에요.","물 한 잔 마시는 것도 나를 돌보는 일이에요.","미룬 일은 내일의 내가 도와줄 거예요.","잘하지 않아도 괜찮아요. 하고 있잖아요.","지금 어깨에 힘이 들어가 있진 않나요?"];
function forest(){return `<h2 class="t">Dearomi와 잠깐 쉬어가기</h2><div class="nest"><div class="c">${pet(96)}</div></div>
 <p class="sub">${eggLine()}</p>${stage()===2?'<button class="btn full" data-act="hatch">친구 만나기</button>':""}
 <div class="card"><b>화면 움직임</b><p class="sub">친구와 호흡 안내의 움직임을 직접 조절해요.</p><button class="btn ghost" data-act="motion" aria-pressed="${!S.motion}">${S.motion?'움직임 줄이기':'움직임 켜기'}</button></div>
 <div class="card"><h3 class="s">잠시 호흡에 집중해 보세요</h3><p>편안한 속도로 숨을 쉬며 잠깐 쉬어가세요. 불편하면 언제든 멈춰도 괜찮아요.</p><button class="btn full" data-act="breath">호흡 안내 시작</button></div>
 <p class="note">며칠 쉬어도 친구는 그대로 기다려요. 출석 벌점이나 연속 출석 조건은 없어요.</p><button class="btn ghost full" data-go="home">홈으로</button>`;}

const HM=[[1,0,0,0,0,0,0],[0,1,0,1,0,0,0],[0,0,1,0,0,0,1],[0,0,0,0,0,0,3]];
function rhythm(){return `<h2 class="t">쉬어가기 알림</h2>
 <p class="note">기록을 분석해 자동으로 정한 시간이 아니에요. 아래 시간을 직접 선택해서 이용하는 알림이에요.</p>
 ${NATIVE?`<div class="card"><b>매주 일요일 ${S.lead===30?"오후 8시 30분":"오후 8시"}</b><p class="sub">잠깐 쉬어갈 시간이에요 🌿</p><button class="btn full" data-act="alarm">알림 ${S.alarm?"끄기":"켜기"}</button><p class="sub">현재: ${S.alarm?"켜짐":"꺼짐"}</p><div>${[30,60].map(v=>`<button class="chip" aria-pressed="${S.lead===v}" data-act="lead" data-v="${v}">${v===30?"오후 8시 30분":"오후 8시"}</button>`).join("")}</div></div>`:'<div class="card"><b>웹에서는 알림을 보내지 않아요</b><p>휴대폰 앱에서 사용할 수 있는 기능입니다. 여기서 따로 설정할 필요는 없어요.</p></div>'}
 <button class="btn ghost full" data-go="me">내 기록으로 돌아가기</button>`;}

const FIELDS=[["psy","🌿","심리상담"],["med","🩺","의료"],["law","⚖️","법률"],["labor","📄","노무"],["fin","💰","재무"],["fam","👨‍👩‍👧","가족상담"]];
function expert(){return `<h2 class="t">Dearomi 전문가 안내</h2><p class="sub">필요한 도움이 있다면 분야와 문의 방법을 직접 선택해 보세요.</p>
 ${globalThis.MINDTREE_CARE_SERVER?`<div class="card"><b>도움이 필요한 분야 고르기</b><p>분야를 고른 뒤 지역과 상담 방식을 직접 선택해 보세요. 검색은 로그인 없이 가능하며, 가상 승인·공개된 전문가만 표시됩니다. 실제 자격·예약·비용은 확인되지 않았어요.</p><div class="fld expert-fields">${FIELDS.map(f=>`<a href="http://127.0.0.1:4175/?field=${f[0]==="fam"?"family":f[0]}">${f[1]} ${f[2]}</a>`).join("")}</div><p class="sub">일부 분야는 공개 가능한 가상 승인 전문가가 없을 수 있어요. 그때는 Dearomi 고객지원에 문의해 주세요. 전문가 네트워크 로컬 서버가 켜져 있어야 검색할 수 있어요.</p></div>`:''}
 ${globalThis.MINDTREE_CARE_SERVER?'<div class="card"><b>6개 분야 전문가 연결 시연</b><p>분야 선택·별도 동의·가상 접수·담당자 배정·상태 확인을 체험하세요. 실제 외부 신청은 아닙니다.</p><a class="btn full" href="referral.html">Mock 신청 및 상태 확인</a></div>':''}
 <div class="card contact-card"><img class="contact-logo" src="assets/dearomi/dearomi_by_MINDTREE_transparent.png" alt="Dearomi by MINDTREE"><b>Dearomi by MINDTREE · 고객 문의</b><p>희망하는 상담 분야와 이용 방법을 물어보시면 지원 범위와 비용을 확인한 뒤 안내해 드려요.</p><a class="btn full" href="tel:0317787462">전화 문의 031-778-7462</a><a class="btn ghost full" href="mailto:growth@mindtree7.com">이메일 문의 growth@mindtree7.com</a><p class="sub">운영사: (주)마인드트리</p></div>
 <div class="note">이 화면에서 실제 신청·예약·결제는 접수되지 않아요. 가상 네트워크의 요청과 시간 선택도 실제 예약이 아닙니다. 회사 지원 여부와 비용은 문의 시 확인해 주세요.</div>
 <div class="card"><b>문의할 때 이렇게 말씀해 주세요</b><p>“${seg()==="employee"?"회사·기관 지원으로":"개인으로"} 상담을 이용하고 싶어요. 이용 방법과 비용을 알려주세요.”</p><p class="sub">대화 원문이나 건강 기록을 보낼 필요는 없어요. 필요한 정보는 안내를 받은 뒤 직접 선택해 전달하세요.</p></div>
 <details><summary>기존 참고 목록 (등록·승인 검증 전)</summary><p class="sub">이 목록은 가상 승인 검색과 별개인 참고 자료입니다. 자격·운영 여부를 검증하지 않았으므로 추천이나 예약 가능 목록으로 사용하지 마세요.</p><div class="fld">${FIELDS.filter(f=>["psy","fam"].includes(f[0])).map(f=>`<button data-act="field" data-f="${f[0]}" class="${S.field===f[0]?"on":""}">${f[2]}</button>`).join("")}</div>${S.field?expList():""}</details>`;}

/* ---------- render ---------- */
/* ---------- 저장 (시연 단계: 이 기기의 브라우저에만 저장) ---------- */
const KEY="mindtree.v1";
const KEEP=["onb","name","seg","org","ch","hatched","petName","sessions","used","src","health","acorn","done","alarm","confirmed","lead","records","patternConsent","motion"];
const DEF={onb:false,name:"",seg:"",org:"",ch:"mori",hatched:false,petName:"",sessions:0,used:0,src:{},health:{},acorn:0,done:{},alarm:false,confirmed:false,lead:30,records:[],patternConsent:false,motion:true};
const CHAT_KEY="mindtree.chat.session.v1";
function persistChat(){try{sessionStorage.setItem(CHAT_KEY,JSON.stringify({...S.chat,busy:false,log:S.chat.log.slice(-60)}))}catch(e){}}
function load(){Object.assign(S,JSON.parse(JSON.stringify(DEF)));try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}try{const c=JSON.parse(sessionStorage.getItem(CHAT_KEY)||"null");if(c&&Array.isArray(c.log)){S.chat={...S.chat,...c,busy:false,context:c.context||{}}}}catch(e){}}
function save(){let saved=true;try{const o={};KEEP.forEach(k=>o[k]=S[k]);localStorage.setItem(KEY,JSON.stringify(o))}catch(e){saved=false}persistChat();nativeSync();return saved}
const LAB=["언제","마음에 걸리는 것","드는 생각","하고 있는 행동","그 뒤의 몸·마음"];

/* ---------- 처음 안내 ---------- */
/* ---------- 내 기록 ---------- */
function me(){
 const recs=S.records.map(r=>`<div class="card"><div class="row"><b class="grow"><span class="pill">${SEGN[r.seg||"personal"]}${r.org?" · "+esc(r.org):""}</span> ${new Date(r.id).toLocaleDateString("ko-KR",{month:"long",day:"numeric",weekday:"short"})}</b><button class="sub" data-act="delrec" data-id="${r.id}" style="text-decoration:underline">삭제</button></div>
 ${S.deleteRecord===String(r.id)?`<div class="note">이 기록을 지울까요? 되돌릴 수 없어요.<button class="btn ghost full" data-act="cancel-record">취소</button><button class="btn full" data-act="confirm-record" data-id="${r.id}">이 기록 지우기</button></div>`:""}
 <div class="sec">내가 직접 말한 것</div><ul class="res"><li>"${esc(r.topic)}"</li>${r.ans.map((a,i)=>a&&a!=="잘 모르겠어요"?`<li>${r.version>=3?"":`<span class="sub">${LAB[i]}</span> — `}"${esc(a)}"</li>`:"").join("")}</ul>
 <p class="sub">직접 말씀하신 내용을 저장한 기록이에요. 진단이나 원인 분석이 아닙니다.</p></div>`).join("");
 return `<h2 class="t">내 자기이해 기록</h2>
 <div class="note" style="margin:0 0 12px">${globalThis.MINDTREE_PERSONAL_LOCAL?'이 기록은 이 브라우저에만 남아요. 다른 사용자나 기기에는 동기화되지 않으며, 공용 기기에서는 사용하지 마세요.':'이 기록은 나만 볼 수 있어요. 회사(인사 담당자)는 볼 수 없어요. 지금은 시연 단계라 이 기기에만 저장돼요.'}</div>
 ${!globalThis.MINDTREE_PERSONAL_LOCAL&&typeof PersonalCareUI!=='undefined'&&PersonalCareUI.reportPanel?`<section><h3 class="s">기간별 자기보고 · AI건강루틴</h3><p class="sub">AI건강루틴에 직접 입력한 가상 기록만 표시해요. 아래 대화 정리 카드와는 아직 합쳐지지 않았습니다.</p><div id="personal-care-report">${PersonalCareUI.reportPanel()}</div><div class="row"><button class="btn ghost" data-go="automation">AI건강루틴 설정</button><button class="btn ghost" data-go="chat">대화 이어하기</button></div></section>`:''}
 <h3 class="s">대화에서 저장한 내용</h3>
 ${recs||`<div class="card"><b>아직 기록이 없어요</b><div class="sub">마음대화를 마치면 자기이해 카드가 여기에 쌓여요.</div><button class="btn full" data-go="chat">마음대화 시작</button></div>`}
 <h3 class="s">설정</h3>
 <div class="card"><div class="row"><div class="grow"><b>이용 유형</b><div class="sub">${SEGN[seg()]}${seg()==="employee"&&S.org?" · 과거 시연 입력 "+esc(S.org):""} · 이 화면의 선택만으로 EAP 자격이 인증되지 않아요</div></div></div></div>
 <div class="card"><b>이전 자기보고 참고 (선택)</b><p class="sub">내가 저장한 카드만 참고해 비슷한 표현이 있는지 확인해요. 시연 대화는 이 탭을 닫으면 지워지고, 분석 결과는 사실로 단정하지 않아요.</p><button class="btn ghost full" data-act="${S.patternConsent?"pattern-off":"pattern-on"}">${S.patternConsent?"이전 기록 참고 끄기":"이전 기록 참고 허용"}</button></div>
 ${globalThis.MINDTREE_PERSONAL_LOCAL?`<div class="card private-backup"><b>내 자기보고 카드 백업</b><p class="sub">이 브라우저에 저장된 자기보고 카드만 암호화 파일로 보관하거나 가져올 수 있어요. 기존 카드는 지우지 않고 합칩니다. 대화 내용·AI건강루틴 설정은 포함되지 않아요.</p><label for="backup-pass">백업 암호 (12자 이상)</label><input id="backup-pass" type="password" minlength="12" autocomplete="new-password" placeholder="본인만 기억할 암호"><button class="btn ghost full" data-act="backup-export">암호화 파일 저장</button><label for="backup-file">가져올 암호화 파일</label><input id="backup-file" type="file" accept=".json,application/json"><button class="btn ghost full" data-act="backup-import">파일에서 카드 가져오기</button><p class="sub">암호를 잊으면 파일을 복구할 수 없어요. 파일과 암호를 함께 보관하지 마세요. 서버로 전송하지 않습니다.</p></div>`:''}
 <div class="card"><b>다른 기능</b>${noLocalNet()?'':'<a class="btn ghost full" href="http://127.0.0.1:4175/account">내 계정 · 회사 연결</a>'}<button class="btn ghost full" data-go="expert">전문가 안내</button><button class="btn ghost full" data-go="forest">마인드숲 · 쉬어가기</button></div>
 ${NATIVE?`<div class="card"><b>휴대폰 기능 (선택)</b><button class="btn ghost full" data-go="data">건강 데이터 관리</button><button class="btn ghost full" data-go="rhythm">쉬어가기 알림 설정</button></div>`:""}
 <div class="card"><div class="row"><div class="grow"><b>Dearomi의 성장</b><div class="sub">${S.hatched&&S.petName?petName()+' · ':''}${eggLine()}</div></div>${S.hatched?`<button class="btn ghost" data-act="hatch">바꾸기</button>`:""}</div></div>

 <div class="card">${S.delAsk?`<b>모든 기록과 설정을 지울까요?</b><div class="sub">자기이해 기록과 자동화·동의·실행 이력도 지워져요. 되돌릴 수 없어요.</div><div style="margin-top:8px"><button class="btn" data-act="delall">모두 지우기</button> <button class="btn ghost" data-act="delcancel">취소</button></div>`:`<div class="row"><div class="grow"><b>내 기록 모두 지우기</b><div class="sub">대화 기록, 자동화·동의·실행 이력, 친구와 설정을 처음 상태로</div></div><button class="btn ghost" data-act="delask">지우기</button></div>`}</div>`;
}

/* ---------- 설정값 (운영 정책 확정 후 바꾸는 곳) ---------- */
const HATCH={crack:1,hatch:3};                       // 상담 몇 회에 알에 금이 가고, 몇 회에 깨어나는지
const DEMO={sleep:[5.2,6.1,4.8,7.0,5.5,6.3,5.1],hr:[71,74,78,69,73,72,77],act:[4.2,6.8,3.1,8.4,5.0,7.2,3.9],usage:[1.2,0.4,1.8,0.3,1.1,0.6,1.6]};
const SOURCES=[
 {k:"sleep",ic:"🌙",n:"수면",how:"Apple 건강 · 헬스 커넥트",unit:"시간",d:"잠든 시간과 깬 시간"},
 {k:"hr",ic:"💓",n:"심박수",how:"워치·밴드 → Apple 건강 · 헬스 커넥트",unit:"회/분",d:"안정 시 심박"},
 {k:"act",ic:"👟",n:"걸음·활동",how:"Apple 건강 · 헬스 커넥트",unit:"천 걸음",d:"걸음 수, 운동 시간"},
 {k:"usage",ic:"📱",n:"늦은 밤 휴대폰 사용",how:"안드로이드만 가능 (사용 기록 접근 허용)",unit:"시간",d:"밤 11시 이후 사용 시간"},
 {k:"search",ic:"🔎",n:"검색 기록",no:"다른 앱의 검색 기록은 휴대폰이 접근을 막아요.",alt:"이 앱 안에서 묻고 찾아본 내용만 사용해요."},
 {k:"shop",ic:"🛒",n:"쇼핑 기록",no:"쇼핑 앱의 구매 내역은 가져올 수 없어요.",alt:"\"요즘 소비가 늘었나요?\" 같은 질문에 직접 답하는 방식으로 대신해요."}];
const avg=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);

/* ---------- 알과 친구 (보상) ---------- */
const EGG=(s,st)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><ellipse cx="50" cy="56" rx="30" ry="38" fill="#fff6e8" stroke="#e8d5bd" stroke-width="2"/><circle cx="40" cy="42" r="5" fill="#fbe0d6"/><circle cx="60" cy="68" r="6" fill="#d9efe9"/><circle cx="59" cy="34" r="3" fill="#fde9b8"/>${st>0?'<path d="M28 54l8 6 7-8 8 8 7-7 10 6" fill="none" stroke="#b89a7a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>':""}${st>1?'<path d="M43 52l-3-11 6-6M58 53l4-10" fill="none" stroke="#b89a7a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>':""}</svg>`;
function stage(){return S.hatched?3:S.sessions>=HATCH.hatch?2:S.sessions>=HATCH.crack?1:0}
function pet(s){return S.hatched?CH[S.ch](s):EGG(s,stage())}
function petName(){return S.hatched&&S.petName?esc(['디어로미','모아'].includes(S.petName)?'Dearomi':S.petName):"Dearomi"}
const STAGE_LABELS=['처음 만난 Dearomi','익숙해지는 Dearomi','함께하는 Dearomi','성장하는 Dearomi'];
function eggLine(){const st=stage();
 if(st===3)return `${STAGE_LABELS[st]} · 함께한 대화 정리 ${S.sessions}회`;
 if(st===2)return `${STAGE_LABELS[st]} · 알이 깨어나려 해요!`;
 if(st===1)return `${STAGE_LABELS[st]} · 알에 금이 갔어요. 대화 정리 ${HATCH.hatch-S.sessions}회 더 하면 깨어나요`;
 return `${STAGE_LABELS[st]} · 대화 정리 ${HATCH.crack}회를 마치면 알에 금이 가요`}
function homeEgg(){return `<div class="sub" style="text-align:center;margin:-6px 0 4px">${eggLine()}${stage()===2?` <button class="btn" data-act="hatch" style="margin-left:6px;padding:6px 12px">알 깨우기</button>`:""}</div>`}
function rewardNote(){
 if(S.hatched)return "";
 if(S.sessions>=HATCH.hatch)return `<div class="note">🐣 <b>보상 2</b> · 알이 깨어났어요! <button data-act="hatch" style="text-decoration:underline;font-weight:700">만나러 가기</button></div>`;
 if(S.sessions>=HATCH.crack)return `<div class="note">🥚 <b>보상 1</b> · 알에 금이 가기 시작했어요. 대화 정리 ${HATCH.hatch-S.sessions}회 더 하면 깨어나요.</div>`;
 return ""}
function hatchUI(){
 $("ov").innerHTML=`<div class="ov"><div style="max-width:340px;width:100%"><div style="opacity:.85">${S.hatched?"친구 정보 바꾸기":"대화 정리 "+HATCH.hatch+"회 달성"}</div><b style="font-size:21px">${S.hatched?"이름과 모습을 바꿀 수 있어요":"알이 깨어났어요!"}</b><div style="margin:6px 0 12px;opacity:.85">누가 나왔는지 고르고 이름을 지어 주세요</div>
 <div class="row" style="gap:4px;justify-content:center">${Object.keys(CH).map(k=>`<button data-act="hpick" data-k="${k}" style="border-radius:14px;padding:6px 4px;background:${S.ch===k?"rgba(255,255,255,.28)":"transparent"}">${CH[k](58)}<div style="font-size:11px">${CNAME[k].split(" ")[0]}</div></button>`).join("")}</div>
 <input id="pname" maxlength="8" placeholder="이름 (8자 이내)" value="${esc(['디어로미','모아'].includes(S.petName)?'Dearomi':S.petName||'')}" autocomplete="off" style="margin-top:14px;width:100%;padding:11px 14px;border-radius:99px;border:0;font:inherit;text-align:center">
 <button class="btn full" data-act="hdone" style="background:#fff;color:#2b2523">이 이름으로 할게요</button><button class="btn ghost full" data-act="close">나중에 할게요</button></div></div>`}
function widgetBlock(){
 const line=stage()===3?"오늘 3분 미션, 같이 할까요?":eggLine();
 return `<h3 class="s">폰 홈 화면 위젯 <span class="sub">(미리보기)</span></h3>
 <div class="wdg"><div class="wbox">${pet(54)}<div><b>${petName()}</b><div>${line}</div></div></div></div>
 <div class="sub" style="margin-top:6px">앱을 열지 않아도 홈 화면에서 알과 친구의 상태를 볼 수 있어요. 고민 내용은 위젯에 나오지 않아요. ${NATIVE?"홈 화면을 길게 눌러 위젯에서 Dearomi를 추가해 보세요.":"실제 위젯은 휴대폰 앱에 들어 있어요."}</div>`}

/* ---------- 처음 안내 ---------- */
function onboard(){
 const segb=(v,t,s)=>`<button class="chip ${S.seg===v?"on":""}" data-act="seg" data-v="${v}" style="flex:1;border-radius:14px;margin:0;padding:11px 12px"><b>${t}</b><br><span class="sub">${s}</span></button>`;
 return `<div class="welcome-icon">${EGG(44,0)}</div>
 <h2 class="t" style="text-align:center">이용 방식을 선택해 주세요</h2><p class="sub" style="text-align:center">나중에 선택해도 바로 대화할 수 있어요.</p>
 <div class="card" style="padding:6px 14px">
  <div class="cope"><i>1</i><div><b>진단하지 않아요</b><div class="sub">내가 말한 내용을 함께 정리하는 자기보고예요. 정확한 이해는 전문가와 함께할 때 가능해요.</div></div></div>
  <div class="cope"><i>2</i><div><b>회사는 볼 수 없어요</b><div class="sub">대화와 기록은 나만 볼 수 있어요. 인사 담당자에게 전달되지 않아요.</div></div></div>
  <div class="cope"><i>3</i><div><b>급할 때는 바로 전화하세요</b><div class="sub">자살예방 상담 109 · 응급 119 · 위협 112. 이 앱은 자동으로 연락하지 않아요.</div></div></div>
 </div>
 <h3 class="s">어떻게 이용하시나요?</h3>
 <div class="row" style="gap:8px;align-items:stretch">${segb("personal","개인으로 이용","누구나 바로 시작")}${segb("employee","회사·기관 직원","EAP 자격은 별도 인증")}</div>
 ${S.seg==="employee"?`<p class="sub">회사·기관 지원은 개인 계정에서 고객사 코드와 별도 자격 인증 후 확인할 수 있어요. 지금은 대화를 바로 시작할 수 있습니다.</p>`:""}
 <h3 class="s">뭐라고 불러드릴까요? <span class="sub">(선택)</span></h3>
 <div class="inp" style="border:0;padding:0"><input id="nick" maxlength="10" placeholder="별명 (10자 이내)" value="${esc(S.name)}" autocomplete="off"></div>
 <p class="note">시연 버전 · 이 화면의 대화·기록은 별도 개인 계정에 아직 동기화되지 않고 예약도 확정되지 않아요. 이 브라우저에만 기록이 저장되므로 공용 기기에서는 이용을 피해주세요.</p>
 <button class="btn full" data-act="start" ${S.seg?"":"disabled"} style="margin-top:8px;padding:13px;${S.seg?"":"opacity:.4"}">${S.seg?"이 방식으로 이용하기":"이용 방법을 골라 주세요"}</button><button class="btn ghost full" data-go="home">나중에 선택하기</button>`;
}

/* ---------- 건강·생활 데이터 연결 ---------- */
function data(){
 if(!NATIVE)return `<h2 class="t">건강 데이터</h2><div class="card"><b>웹에서는 건강 데이터를 연결하지 않아요</b><p>연결 없이도 마음대화와 기록을 사용할 수 있어요.</p></div><button class="btn ghost full" data-go="me">내 기록으로 돌아가기</button>`;
 const bars=(a)=>{const mx=Math.max(...a);return `<div class="bars">${a.map(v=>`<i style="height:${Math.round(v/mx*100)}%"></i>`).join("")}</div>`};
 return `<h2 class="t">건강·생활 데이터 연결</h2>
 <div class="note" style="margin:0 0 12px">연결은 선택이에요. 항목마다 따로 켜고 끌 수 있고, 끄면 가져온 데이터도 지워요. 나만 볼 수 있고 회사에 전달되지 않아요.${NATIVE?"":"<br><b>시연 화면</b>이라 실제 휴대폰 데이터가 아닌 예시 값이 보여요."}</div>
 ${SOURCES.filter(s=>!s.no).map(s=>s.no?`<div class="card"><div class="row"><span style="font-size:22px">${s.ic}</span><div class="grow"><b>${s.n}</b> <span class="pill" style="color:var(--sub)">가져올 수 없음</span><div class="sub">${s.no}</div></div></div><div class="note">대신: ${s.alt}</div></div>`
 :`<div class="card"><div class="row"><span style="font-size:22px">${s.ic}</span><div class="grow"><b>${s.n}</b><div class="sub">${s.d} · ${s.how}</div></div><button class="sw2 ${S.src[s.k]?"on":""}" data-act="src" data-k="${s.k}" aria-label="${s.n} 연결"></button></div>
 ${S.src[s.k]?(series(s.k).length?`${bars(series(s.k))}<div class="sub">최근 7일 평균 ${avg(series(s.k))} ${s.unit}${NATIVE?"":` <span class="pill">예시</span>`}</div>`:`<div class="note">아직 가져온 기록이 없어요. 워치나 건강 앱에 기록이 쌓이면 여기에 보여요.</div>`):""}</div>`).join("")}
 <h3 class="s">이 데이터는 이렇게 써요</h3>
 <div class="card" style="padding:6px 14px">
  <div class="cope"><i>1</i><div><b>대화의 실마리로만</b><div class="sub">"어젯밤 잠이 짧았네요, 오늘은 어떠세요?"처럼 묻는 데 써요. 숫자만 보고 마음 상태를 판단하지 않아요.</div></div></div>
  <div class="cope"><i>2</i><div><b>자기이해 카드의 참고 정보로</b><div class="sub">내가 말한 것과 구분해서 따로 보여드려요.</div></div></div>
  <div class="cope"><i>3</i><div><b>전문가에게는 내가 고른 것만</b><div class="sub">신청할 때 전달 여부를 직접 선택해요.</div></div></div>
 </div>`;
}
function greet(){return [`안녕하세요. 저는 몸과 마음, 일상을 함께 돌보는 AI 비서 Dearomi예요.\n\n오늘 있었던 일을 이야기해도 좋고, 마음에 걸리는 일이나 건강에 관한 이야기를 나눠도 좋아요.\n\n어떤 이야기부터 시작해 볼까요?`,["오늘 있었던 일","마음이 복잡해요","몸이 피곤해요","직장생활 고민","직접 이야기할게요"]];}

function dataNote(){
 const on=SOURCES.filter(s=>!s.no&&S.src[s.k]&&series(s.k).length);if(!on.length)return "";
 return `<div class="sec">④ 연결한 데이터 (참고)</div><div style="font-size:13px">최근 7일 평균 — ${on.map(s=>`${s.n} ${avg(series(s.k))} ${s.unit}`).join(" · ")}. 참고용 숫자이며, 지금 마음의 원인이라고 단정하지 않아요.</div>`}

/* ---------- 이용 유형과 전문가 연결 비용 ---------- */
const SEGN={personal:"개인 이용",employee:"회사·기관 소속 선택 · 자격 미인증"};
function seg(){return S.seg||"personal"}
function expList(){
 const all=(typeof EXPERTS==="undefined"?[]:EXPERTS).filter(e=>e.fields.includes(S.field));
 if(!all.length)return `<h3 class="s">이 분야 전문가</h3><div class="card"><b>운영자가 찾아 연결해 드려요</b><div class="sub">이 분야는 아직 앱에 목록이 없어요. 신청하시면 마인드트리 운영자가 맞는 전문가를 확인해 안내해 드려요.</div></div>`;
 const regions=[...new Set(all.map(e=>e.region))];
 const list=all.filter(e=>!S.region||e.region===S.region),n=S.more?list.length:5;
 return `<h3 class="s">전국상담센터 <span class="sub">(고르지 않아도 돼요)</span></h3>
 <select id="rg" class="sel" aria-label="지역 선택"><option value="">전체 지역</option>${regions.map(r=>`<option ${S.region===r?"selected":""}>${esc(r)}</option>`).join("")}</select>
 <div class="card" style="padding:4px 14px">${list.slice(0,n).map(e=>`<button class="pro" data-act="pick" data-id="${esc(e.id)}" style="width:100%;text-align:left"><div class="av" style="${S.pick===e.id?"background:var(--pri);color:#fff":""}">${S.pick===e.id?"✓":esc(e.name.slice(0,1))}</div><div class="grow"><small>${esc(e.region)} ${esc(e.area)}${S.pick===e.id?" · 상세 정보":""}</small><div><b>${esc(e.name)}</b></div><div class="sub">${esc(e.topics.slice(0,5).join(" · "))}</div>${S.pick===e.id&&e.intro?`<div class="sub" style="margin-top:4px;color:var(--ink)">${esc(e.intro)}</div>`:""}</div></button>`).join("")||`<div class="sub" style="padding:12px 0">이 지역에는 아직 등록된 곳이 없어요.</div>`}</div>
 ${list.length>n?`<button class="btn ghost full" data-act="more">더 보기</button>`:""}`}

/* ---------- 화면 그리기 ---------- */
function automation(){return MindTreeAutomationUI.screen()}
const SCR={home,chat,forest,rhythm,expert,me,data,automation,welcome:onboard};
const NAV=[["home","💬","Dearomi"],["automation","⏰","AI건강루틴"],["me","👤","나의 기록"]];
const WM=`<div class="wm"><img class="brand-logo" src="assets/dearomi/dearomi_logo_transparent.png" alt="Dearomi"></div>`;
function render(){
 if(typeof document!=='undefined'&&document.body?.classList)document.body.classList.toggle('motion-off',S.motion===false);
 const scr=$("scr");
 if(S.scr==="welcome"){$("hdr").innerHTML=WM;$("nav").innerHTML="";$("side").innerHTML=WM;scr.className="scr onboarding";scr.innerHTML=onboard();scr.dataset.s="welcome";return}
 const top=scr.scrollTop,same=scr.dataset.s===S.scr;
 scr.className="scr"+(S.scr==="chat"?" chatmode":"");
 scr.innerHTML=SCR[S.scr]();scr.dataset.s=S.scr;scr.scrollTop=same?top:0;
 const ms=$("msgs");if(ms){ms.scrollTop=ms.scrollHeight;const multi=ms.querySelector(".chat-multiple");if(multi){const prompt=multi.previousElementSibling;if(prompt)ms.scrollTop+=prompt.getBoundingClientRect().top-ms.getBoundingClientRect().top-6}}
 const title={home:"",chat:"Dearomi와 대화",forest:"Dearomi와 쉬어가기",rhythm:"쉬어가기 알림",expert:"전문가 안내",me:"나의 기록",data:"데이터 연결",automation:"AI건강루틴"}[S.scr];
 $("hdr").innerHTML=`${S.scr==="home"?WM:`<button class="bk" data-go="home" aria-label="홈으로">‹</button>`}<div class="ttl">${title}</div><details class="moremenu"><summary>더보기</summary><div>${noLocalNet()?'':'<a href="http://127.0.0.1:4175/account">내 계정</a>'}<button data-go="welcome">이용 방식 안내</button><button data-go="expert">전문가 안내</button><button data-go="forest">마인드숲</button>${globalThis.MINDTREE_PERSONAL_LOCAL?'':'<a href="referral.html">신청 상태</a>'}</div></details>`;
 const items=NAV.map(n=>`<button class="${S.scr===n[0]||(S.scr==="chat"&&n[0]==="home")?"on":""}" data-go="${n[0]}"><em>${n[1]}</em>${n[2]}</button>`).join("");
 $("nav").innerHTML=items;
 $("side").innerHTML=WM+`<div class="sidenav">${items}</div><div class="sidefoot">급할 때는 109 · 119 · 112<br>문의 031-778-7462</div>`;
 if(S.onb)save();
}
document.addEventListener("input",e=>{if(e.target.id==="nick")S.name=e.target.value.slice(0,10);if(e.target.id==="org")S.org=e.target.value.slice(0,12);if(e.target.id==="pname")S.petName=e.target.value.slice(0,8);if(e.target.id==="ti")S.draft=e.target.value;if(e.target.id==="multi-note"){S.chat.multiNote=e.target.value;persistChat()}});
function go(s){S.scr=s;render()}
function toast(html){$("ov").innerHTML=`<div class="ov"><div>${html}<br><button class="btn" data-act="close" style="margin-top:18px;background:#8ee6c8;color:#0e1615">닫기</button></div></div>`}
let backupBusy=false;
async function backupAction(mode){
 if(!globalThis.MINDTREE_PERSONAL_LOCAL||!globalThis.DearomiPrivateBackup||backupBusy)return;
 const pass=$("backup-pass"),file=$("backup-file")?.files?.[0],secret=pass?.value||'';
 if(secret.length<12){toast('백업 암호를 12자 이상 입력해 주세요.');return}
 if(mode==='import'&&!file){toast('가져올 암호화 파일을 선택해 주세요.');return}
 backupBusy=true;
 try{
  if(mode==='export'){
   const content=await DearomiPrivateBackup.encrypt(S.records,secret),url=URL.createObjectURL(new Blob([content],{type:'application/json'}));
   const link=document.createElement('a');link.href=url;link.download='Dearomi-자기보고-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
   toast('암호화 파일을 저장했습니다. 다운로드한 파일을 안전한 곳에 보관해 주세요.');
  }else{
   if(file.size>3*1024*1024)throw Error('INVALID_BACKUP');
   const restored=await DearomiPrivateBackup.decrypt(await file.text(),secret),merged=DearomiPrivateBackup.merge(S.records,restored),old=S.records;
   S.records=merged.records;if(!save()){S.records=old;throw Error('SAVE_FAILED')}
   render();toast('자기보고 카드 '+merged.added+'건을 가져왔습니다. 기존 카드는 유지했어요.');
  }
 }catch(error){
  toast(error.message==='DECRYPT_FAILED'?'암호가 다르거나 파일이 손상됐어요.':error.message==='SAVE_FAILED'?'이 브라우저에 저장하지 못했어요. 저장 공간을 확인해 주세요.':'백업 파일이나 기록을 확인해 주세요.');
 }finally{if(pass)pass.value='';if(mode==='import'&&$("backup-file"))$("backup-file").value='';backupBusy=false}
}
document.addEventListener("click",e=>{
 const t=e.target.closest("[data-go],[data-act]");if(!t)return;
 if(t.dataset.go)return go(t.dataset.go);
 const a=t.dataset.act;
 if(a==="backup-export"||a==="backup-import")return backupAction(a.slice(7));
 if(a==="ask"){S.onb=true;S.scr="chat";chatStart(t.dataset.q);return render()}
 if(a==="pickchat"){S.ch=t.dataset.k;S.scr="chat";chatStart();return render()}
 if(a==="say")return userSay(t.textContent);
 if(a==="multi-submit"){
  const items=[...document.querySelectorAll('input[name="chat-burden"]:checked')].map(i=>i.value),note=$("multi-note")?.value.trim()||"";
  if(!items.length&&!note){$("multi-note")?.focus();return}
  return userSay([...items,note].filter(Boolean).join(" · "),{type:"multiple",items,note});
 }
 if(a==="newchat"){chatStart();return render()}
 if(a==="pattern-on"){S.patternConsent=true;return render()}
 if(a==="pattern-off"){S.patternConsent=false;return render()}
 if(a==="motion"){S.motion=!S.motion;return render()}
 if(a==="start"){if(!S.seg)return;S.onb=true;S.scr="home";S.name=S.name.trim();S.org="";return render()}
 if(a==="seg"){S.seg=t.dataset.v;return render()}
 if(a==="hatch")return hatchUI();
 if(a==="hpick"){S.ch=t.dataset.k;return hatchUI()}
 if(a==="hdone"){S.hatched=true;S.petName=(S.petName||"").trim();$("ov").innerHTML="";return render()}
 if(a==="src")return toggleSrc(t.dataset.k);
 if(a==="pick"){S.pick=S.pick===t.dataset.id?null:t.dataset.id;render();const d=$("scr").querySelector("details");if(d)d.open=true;return;}
 if(a==="more"){S.more=true;render();const d=$("scr").querySelector("details");if(d)d.open=true;return;}
 if(a==="delrec"){S.deleteRecord=t.dataset.id;return render()}
 if(a==="cancel-record"){S.deleteRecord=null;return render()}
 if(a==="confirm-record"){if(S.deleteRecord!==t.dataset.id)return;S.records=S.records.filter(r=>String(r.id)!==t.dataset.id);S.deleteRecord=null;return render()}
 if(a==="delask"){S.delAsk=true;return render()}
 if(a==="delcancel"){S.delAsk=false;return render()}
 if(a==="delall")return resetAllData();
 if(a==="hyp"){if(S.records[0]){S.records[0].hyp=t.dataset.v;save()}const h=$("hyp");h.outerHTML=`<div class="note">${t.dataset.v==="y"?"✓ 내가 확인한 내용으로 저장했어요.":"알겠어요. 이 짐작은 지웠어요. 내 기록에서 직접 고쳐 쓸 수 있어요."}</div>`;S.chat.log[S.chat.log.length-1].html=$("msgs").querySelector(".m.wide:last-of-type").innerHTML;return}
 if(a==="capsule")return toast(`<div style="font-size:44px">🎁</div><div style="font-size:17px;margin-top:10px;font-weight:700">"${CAPS[Math.floor(Math.random()*CAPS.length)]}"</div>`);
 if(a==="mission"){const m=t.dataset.m;if(m==="rest"&&!S.done[m])return breath(m);if(!S.done[m]){S.done[m]=1;S.acorn+=3;toast(`<div style="font-size:44px">🌰</div><div style="font-size:17px;margin-top:8px;font-weight:700">미션 완료! 도토리 +3</div><div style="opacity:.8;margin-top:6px">둥지에 새 소품이 놓였어요</div>`)}return render()}
 if(a==="breath")return breath();
 if(a==="close"){$("ov").innerHTML="";return render()}
 if(a==="bdone"){if(t.dataset.m){S.done[t.dataset.m]=1;S.acorn+=3}$("ov").innerHTML="";return render()}
 if(a==="char"){S.ch=t.dataset.k;return render()}
 if(a==="confirm"){S.confirmed=true;S.alarm=true;return render()}
 if(a==="deny"){S.confirmed=false;S.alarm=false;toast("알겠어요. 이 시간은 반복 시간에서 뺐어요.<br>알림도 보내지 않을게요.");return}
 if(a==="unconfirm"){S.confirmed=false;return render()}
 if(a==="alarm"){S.alarm=!S.alarm;return render()}
 if(a==="lead"){S.lead=+t.dataset.v;return render()}
 if(a==="field"){S.field=t.dataset.f;S.pick=null;S.more=false;render();const d=$("scr").querySelector("details");if(d)d.open=true;return;}
 if(a==="resetx"){S.sent=false;S.pay=false;S.field=null;S.pick=null;S.more=false;return render()}
});
document.addEventListener("submit",e=>{
 if(e.target.id==="automation-form"||e.target.id==="auto-preset-form")return;
 e.preventDefault();
 if(e.target.id==="home-form"){const input=$("home-question");const q=input.value.trim();if(!q){input.focus();return;}S.onb=true;S.scr="chat";chatStart(q);return render();}
 const i=$("ti");if(i&&i.value.trim()&&!S.chat.busy){const value=i.value.trim();S.draft="";userSay(value);}
});
function breath(m){$("ov").innerHTML=`<div class="ov"><div><b style="font-size:17px">4초 들이쉬고, 6초 내쉬어요</b><div class="breath"></div><div style="opacity:.8">원이 커질 때 들이쉬고, 작아질 때 내쉬세요</div><button class="btn" data-act="bdone" ${m?`data-m="${m}"`:""} style="margin-top:18px;background:#8ee6c8;color:#0e1615">마쳤어요</button></div></div>`}
load();
render();
if(typeof MindTreeAutomationUI!=="undefined")MindTreeAutomationUI.start({isReady:()=>true,isActive:()=>S.scr==="automation",refresh:render,go});

async function resetAllData(){
 // Invalidate an in-flight chat response before clearing either store.
 const oldChat=S.chat;S.chat={log:[],step:-1,ans:[],busy:false,mode:"main"};
 try{
  if(typeof MindTreeAutomationUI!=="undefined")await MindTreeAutomationUI.clearAll();
  localStorage.removeItem(KEY);sessionStorage.removeItem(CHAT_KEY);
 }catch(e){oldChat.busy=false;S.chat=oldChat;toast("일부 기록을 지우지 못했어요. 자동화 저장소 지원과 저장 공간을 확인한 뒤 다시 시도해 주세요.");return;}
 load();S.delAsk=false;S.deleteRecord=null;S.scr="home";render();
}
document.addEventListener("change",e=>{if(e.target.id==="rg"){S.region=e.target.value;S.more=false;render();const d=$("scr").querySelector("details");if(d)d.open=true}if(e.target.name==="chat-burden"){S.chat.selected=[...document.querySelectorAll('input[name="chat-burden"]:checked')].map(i=>i.value);persistChat()}});


