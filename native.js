/* 휴대폰 앱(Capacitor)으로 실행될 때만 동작하는 연결 코드.
   웹 브라우저에서는 NATIVE 가 false 라서 예시 값(DEMO)과 미리보기로 동작한다. */
const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const Mind = NATIVE ? window.Capacitor.Plugins.Mind : null;
const LN = NATIVE ? window.Capacitor.Plugins.LocalNotifications : null;
const HEALTH_KEYS = ["sleep", "hr", "act"];

/* 화면에 보여 줄 최근 7일 값: 앱에서는 실제 값, 웹에서는 예시 값 */
function series(k) { return NATIVE ? ((S.health && S.health[k]) || []) : DEMO[k]; }

async function refreshHealth() {
  if (!NATIVE) return;
  S.health = S.health || {};
  try {
    if (HEALTH_KEYS.some(k => S.src[k])) {
      const r = await Mind.healthRead({ days: 7 });
      HEALTH_KEYS.forEach(k => { if (S.src[k]) S.health[k] = r[k] || []; });
    }
    if (S.src.usage) S.health.usage = (await Mind.usageRead({ days: 7 })).usage || [];
  } catch (e) { /* 권한이 거둬졌거나 헬스 커넥트가 없는 경우: 값 없이 둔다 */ }
  render();
}

/* 데이터 연결 켜기/끄기 */
async function toggleSrc(k) {
  if (S.src[k]) {                       // 끄기: 가져온 값도 지운다
    S.src[k] = false; if (S.health) delete S.health[k];
    return render();
  }
  if (!NATIVE) { S.src[k] = true; return render(); }
  try {
    if (k === "usage") {
      if (!(await Mind.usageStatus()).granted) {
        await Mind.usageOpenSettings();
        return toast("설정 화면에서 Dearomi의 '사용 기록 접근'을 허용한 뒤<br>다시 켜 주세요.");
      }
    } else {
      const st = await Mind.healthStatus();
      if (!st.available) return toast(st.needsUpdate ? "헬스 커넥트를 업데이트한 뒤 다시 시도해 주세요." : "이 휴대폰에서는 헬스 커넥트를 쓸 수 없어요.");
      const g = await Mind.healthRequest({ types: [k] });
      if (!g[k]) return toast("허용하지 않으셨어요.<br>원하실 때 다시 켤 수 있어요.");
    }
    S.src[k] = true;
    await refreshHealth();
  } catch (e) { toast("연결하지 못했어요. 잠시 뒤 다시 시도해 주세요."); }
}

/* 위젯과 리듬 알림을 현재 상태에 맞춘다 (값이 바뀔 때만 휴대폰에 전달) */
let _w = "", _a = "";
function nativeSync() {
  if (!NATIVE) return;
  const w = JSON.stringify({ stage: stage(), ch: S.ch, name: S.hatched && S.petName ? (['디어로미','모아'].includes(S.petName)?'Dearomi':S.petName) : "Dearomi", line: stage() === 3 ? "" : eggLine() });
  if (w !== _w) { _w = w; Mind.widgetUpdate(JSON.parse(w)).catch(() => {}); }
  const a = S.alarm ? "on" + S.lead : "off";
  if (a !== _a) { _a = a; syncAlarm(); }
}
async function syncAlarm() {
  try {
    await LN.cancel({ notifications: [{ id: 1 }] });
    if (!S.alarm) return;
    let p = await LN.checkPermissions();
    if (p.display !== "granted") p = await LN.requestPermissions();
    if (p.display !== "granted") { S.alarm = false; _a = "off"; render(); return toast("알림 권한이 없어 알림을 켜지 못했어요."); }
    // 예시 반복 시간(일요일 밤 9시) 기준. 잠금화면에 고민 내용이 드러나지 않는 문구만 쓴다.
    const min = 21 * 60 - S.lead;
    await LN.schedule({ notifications: [{ id: 1, title: "Dearomi", body: "잠깐 쉬어갈 시간이에요 🌿",
      schedule: { on: { weekday: 1, hour: Math.floor(min / 60), minute: min % 60 }, allowWhileIdle: true } }] });
  } catch (e) { /* 알림을 쓸 수 없는 환경 */ }
}
if (NATIVE) {
  document.addEventListener("DOMContentLoaded", () => setTimeout(refreshHealth, 300));
  LN.addListener("localNotificationActionPerformed", () => go("rhythm"));
}
