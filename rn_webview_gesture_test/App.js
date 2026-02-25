import React, { useRef } from 'react';
import { SafeAreaView, StatusBar, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

const GESTURE_TEST_HTML = `
<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">
<title>RN WebView Gesture Test</title>
<style>
:root {
  --bg: #0f1117;
  --surface: #1a1d27;
  --surface2: #242836;
  --text: #e4e6f0;
  --text2: #8b8fa3;
  --green: #22c55e;
  --red: #ef4444;
  --yellow: #eab308;
  --blue: #6366f1;
  --orange: #f97316;
  --border: #2d3148;
}
* { margin:0; padding:0; box-sizing:border-box; }
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
  background: var(--bg); color: var(--text);
  font-size: 14px; overflow-x: hidden;
}

/* Dashboard */
.dashboard {
  position: sticky; top: 0; z-index: 100;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  padding: 12px 16px;
  display: flex; gap: 8px; align-items: center; flex-wrap: wrap;
}
.badge {
  padding: 4px 10px; border-radius: 20px;
  font-weight: 700; font-size: 12px;
  display: flex; align-items: center; gap: 4px;
}
.badge.rn { background: #61dafb20; color: #61dafb; }
.badge.ok { background: #22c55e20; color: var(--green); }
.badge.fail { background: #ef444420; color: var(--red); }
.badge.partial { background: #eab30820; color: var(--yellow); }
.badge.total { background: #6366f120; color: var(--blue); }
.title { font-size: 15px; font-weight: 700; flex: 1; }
.reset-btn {
  background: var(--surface2); border: 1px solid var(--border);
  color: var(--text2); padding: 6px 14px; border-radius: 8px;
  cursor: pointer; font-size: 12px;
}

/* Category */
.category { padding: 8px 16px; }
.cat-title {
  font-size: 11px; text-transform: uppercase; letter-spacing: 1px;
  color: var(--text2); margin: 12px 0 8px; font-weight: 600;
}

/* Gesture Cards */
.cards { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.card {
  background: var(--surface); border: 1px solid var(--border);
  border-radius: 10px; padding: 12px; min-height: 90px;
  position: relative; transition: border-color 0.3s;
  touch-action: none;
}
.card.detected { border-color: var(--green); }
.card.partial-state { border-color: var(--yellow); }
.card .name { font-size: 13px; font-weight: 600; margin-bottom: 4px; }
.card .desc { font-size: 11px; color: var(--text2); margin-bottom: 6px; }
.card .status {
  font-size: 11px; font-weight: 700; padding: 2px 8px;
  border-radius: 4px; display: inline-block;
}
.card .status.waiting { background: var(--surface2); color: var(--text2); }
.card .status.ok { background: #22c55e30; color: var(--green); }
.card .status.partial-s { background: #eab30830; color: var(--yellow); }
.card .count { position: absolute; top: 8px; right: 10px; font-size: 11px; color: var(--text2); }
.card .info { font-size: 10px; color: var(--text2); margin-top: 4px; word-break: break-all; }
.card.full { grid-column: 1 / -1; min-height: 120px; }

/* Event Log */
.log-section {
  margin: 12px 16px; background: var(--surface);
  border: 1px solid var(--border); border-radius: 10px;
  overflow: hidden;
}
.log-header {
  padding: 10px 14px; font-weight: 700; font-size: 13px;
  border-bottom: 1px solid var(--border);
  display: flex; justify-content: space-between; align-items: center;
}
.log-body {
  max-height: 200px; overflow-y: auto; padding: 8px;
  font-family: 'SF Mono', Monaco, monospace; font-size: 11px;
}
.log-entry { padding: 3px 6px; border-radius: 4px; margin: 2px 0; }
.log-entry:nth-child(odd) { background: var(--surface2); }
.log-time { color: var(--blue); margin-right: 8px; }

/* Selectable text area */
.selectable {
  -webkit-user-select: text; user-select: text;
  background: var(--surface2); padding: 10px; border-radius: 6px;
  font-size: 13px; line-height: 1.6;
}

/* Nested scroll */
.scroll-outer {
  height: 100px; overflow-y: auto; background: var(--surface2);
  border-radius: 6px; padding: 8px;
}
.scroll-inner {
  height: 100px; overflow-y: auto; background: var(--bg);
  border-radius: 4px; padding: 8px; margin-top: 4px;
}
.scroll-content { height: 300px; }

/* Input area */
.input-area input {
  background: var(--surface2); border: 1px solid var(--border);
  color: var(--text); padding: 8px 12px; border-radius: 6px;
  width: 100%; font-size: 14px; outline: none;
}
.input-area input:focus { border-color: var(--blue); }
</style>
</head>
<body>

<!-- Dashboard -->
<div class="dashboard">
  <span class="badge rn">React Native</span>
  <span class="title">WebView Gesture Test</span>
  <span class="badge ok" id="okCount">✓ 0</span>
  <span class="badge fail" id="failCount">✗ 0</span>
  <span class="badge partial" id="partialCount">◐ 0</span>
  <span class="badge total" id="totalCount">Σ 0</span>
  <button class="reset-btn" onclick="resetAll()">Reset All</button>
</div>

<!-- Basic Gestures -->
<div class="category">
  <div class="cat-title">🖐 Basic Gestures</div>
  <div class="cards">
    <div class="card" id="card-tap" ontouchend="detect('tap', event)">
      <div class="name">Single Tap</div>
      <div class="desc">화면을 한 번 탭</div>
      <div class="count" id="count-tap">0</div>
      <div class="status waiting" id="status-tap">대기중</div>
    </div>
    <div class="card" id="card-doubletap">
      <div class="name">Double Tap</div>
      <div class="desc">빠르게 두 번 탭</div>
      <div class="count" id="count-doubletap">0</div>
      <div class="status waiting" id="status-doubletap">대기중</div>
    </div>
    <div class="card" id="card-longpress">
      <div class="name">Long Press</div>
      <div class="desc">길게 누르기 (500ms+)</div>
      <div class="count" id="count-longpress">0</div>
      <div class="status waiting" id="status-longpress">대기중</div>
    </div>
    <div class="card" id="card-forcetap">
      <div class="name">Force Touch</div>
      <div class="desc">세게 누르기 (3D Touch)</div>
      <div class="count" id="count-forcetap">0</div>
      <div class="status waiting" id="status-forcetap">대기중</div>
      <div class="info" id="info-forcetap"></div>
    </div>
  </div>
</div>

<!-- Swipe Gestures -->
<div class="category">
  <div class="cat-title">👆 Swipe Gestures</div>
  <div class="cards">
    <div class="card" id="card-swipeup">
      <div class="name">Swipe Up ↑</div>
      <div class="desc">위로 스와이프</div>
      <div class="count" id="count-swipeup">0</div>
      <div class="status waiting" id="status-swipeup">대기중</div>
    </div>
    <div class="card" id="card-swipedown">
      <div class="name">Swipe Down ↓</div>
      <div class="desc">아래로 스와이프</div>
      <div class="count" id="count-swipedown">0</div>
      <div class="status waiting" id="status-swipedown">대기중</div>
    </div>
    <div class="card" id="card-swipeleft">
      <div class="name">Swipe Left ←</div>
      <div class="desc">왼쪽으로 스와이프</div>
      <div class="count" id="count-swipeleft">0</div>
      <div class="status waiting" id="status-swipeleft">대기중</div>
    </div>
    <div class="card" id="card-swiperight">
      <div class="name">Swipe Right →</div>
      <div class="desc">오른쪽으로 스와이프</div>
      <div class="count" id="count-swiperight">0</div>
      <div class="status waiting" id="status-swiperight">대기중</div>
    </div>
  </div>
</div>

<!-- Multi-touch Gestures -->
<div class="category">
  <div class="cat-title">🤏 Multi-touch Gestures</div>
  <div class="cards">
    <div class="card" id="card-pinchzoom">
      <div class="name">Pinch Zoom</div>
      <div class="desc">두 손가락으로 줌</div>
      <div class="count" id="count-pinchzoom">0</div>
      <div class="status waiting" id="status-pinchzoom">대기중</div>
      <div class="info" id="info-pinchzoom"></div>
    </div>
    <div class="card" id="card-twofinger">
      <div class="name">Two-finger Scroll</div>
      <div class="desc">두 손가락 스크롤</div>
      <div class="count" id="count-twofinger">0</div>
      <div class="status waiting" id="status-twofinger">대기중</div>
    </div>
    <div class="card" id="card-rotate">
      <div class="name">Rotation</div>
      <div class="desc">두 손가락 회전</div>
      <div class="count" id="count-rotate">0</div>
      <div class="status waiting" id="status-rotate">대기중</div>
      <div class="info" id="info-rotate"></div>
    </div>
    <div class="card" id="card-multitouch">
      <div class="name">Multi-touch (3+)</div>
      <div class="desc">3개 이상 동시 터치</div>
      <div class="count" id="count-multitouch">0</div>
      <div class="status waiting" id="status-multitouch">대기중</div>
      <div class="info" id="info-multitouch"></div>
    </div>
  </div>
</div>

<!-- Edge & System Gestures -->
<div class="category">
  <div class="cat-title">📱 Edge & System Gestures</div>
  <div class="cards">
    <div class="card" id="card-edgeleft">
      <div class="name">Edge Swipe Left</div>
      <div class="desc">왼쪽 가장자리에서 스와이프</div>
      <div class="count" id="count-edgeleft">0</div>
      <div class="status waiting" id="status-edgeleft">대기중</div>
    </div>
    <div class="card" id="card-edgeright">
      <div class="name">Edge Swipe Right</div>
      <div class="desc">오른쪽 가장자리에서 스와이프</div>
      <div class="count" id="count-edgeright">0</div>
      <div class="status waiting" id="status-edgeright">대기중</div>
    </div>
    <div class="card" id="card-edgetop">
      <div class="name">Edge Swipe Top</div>
      <div class="desc">상단에서 아래로 스와이프</div>
      <div class="count" id="count-edgetop">0</div>
      <div class="status waiting" id="status-edgetop">대기중</div>
    </div>
    <div class="card" id="card-edgebottom">
      <div class="name">Edge Swipe Bottom</div>
      <div class="desc">하단에서 위로 스와이프</div>
      <div class="count" id="count-edgebottom">0</div>
      <div class="status waiting" id="status-edgebottom">대기중</div>
    </div>
  </div>
</div>

<!-- Scroll & Momentum -->
<div class="category">
  <div class="cat-title">📜 Scroll & Momentum</div>
  <div class="cards">
    <div class="card" id="card-momentum">
      <div class="name">Momentum Scroll</div>
      <div class="desc">관성 스크롤 (빠르게 플릭)</div>
      <div class="count" id="count-momentum">0</div>
      <div class="status waiting" id="status-momentum">대기중</div>
      <div class="info" id="info-momentum"></div>
    </div>
    <div class="card" id="card-pullrefresh">
      <div class="name">Pull to Refresh</div>
      <div class="desc">맨 위에서 아래로 당기기</div>
      <div class="count" id="count-pullrefresh">0</div>
      <div class="status waiting" id="status-pullrefresh">대기중</div>
    </div>
    <div class="card full" id="card-nested">
      <div class="name">Nested Scroll</div>
      <div class="desc">중첩 스크롤 영역 (안쪽/바깥쪽 독립 스크롤)</div>
      <div class="count" id="count-nested">0</div>
      <div class="status waiting" id="status-nested">대기중</div>
      <div class="scroll-outer" id="scroll-outer">
        <div>바깥 스크롤 영역</div>
        <div class="scroll-inner" id="scroll-inner">
          <div class="scroll-content">
            <p>안쪽 스크롤 영역</p>
            <p style="margin-top:10px">↕ 스크롤해보세요</p>
            <p style="margin-top:60px">중간</p>
            <p style="margin-top:60px">아래쪽</p>
            <p style="margin-top:60px">맨 아래</p>
          </div>
        </div>
        <div style="margin-top:200px">바깥 스크롤 하단</div>
      </div>
    </div>
  </div>
</div>

<!-- Text & Input -->
<div class="category">
  <div class="cat-title">✏️ Text & Input</div>
  <div class="cards">
    <div class="card full" id="card-textselect">
      <div class="name">Text Selection</div>
      <div class="desc">텍스트를 길게 눌러 선택</div>
      <div class="count" id="count-textselect">0</div>
      <div class="status waiting" id="status-textselect">대기중</div>
      <div class="selectable" id="selectable-text">
        Flutter WebView와 React Native WebView에서 텍스트 선택이 정상 작동하는지 테스트합니다.
        이 문장을 길게 눌러서 선택해보세요. 드래그로 범위를 조절할 수 있어야 합니다.
        복사/붙여넣기 컨텍스트 메뉴도 나타나야 합니다.
      </div>
    </div>
    <div class="card full" id="card-keyboard">
      <div class="name">Keyboard Dismiss</div>
      <div class="desc">입력 필드 밖을 탭하여 키보드 닫기</div>
      <div class="count" id="count-keyboard">0</div>
      <div class="status waiting" id="status-keyboard">대기중</div>
      <div class="input-area">
        <input type="text" id="test-input" placeholder="여기 탭해서 키보드 열기 → 밖 탭해서 닫기" />
      </div>
    </div>
  </div>
</div>

<!-- Drag & Special -->
<div class="category">
  <div class="cat-title">🎯 Drag & Special</div>
  <div class="cards">
    <div class="card" id="card-drag">
      <div class="name">Touch & Drag</div>
      <div class="desc">누르고 끌기</div>
      <div class="count" id="count-drag">0</div>
      <div class="status waiting" id="status-drag">대기중</div>
      <div class="info" id="info-drag"></div>
    </div>
    <div class="card" id="card-rapidtap">
      <div class="name">Rapid Taps</div>
      <div class="desc">연속 빠른 탭 (3회+)</div>
      <div class="count" id="count-rapidtap">0</div>
      <div class="status waiting" id="status-rapidtap">대기중</div>
    </div>
  </div>
</div>

<!-- Event Log -->
<div class="log-section">
  <div class="log-header">
    <span>📋 Event Log</span>
    <button class="reset-btn" onclick="clearLog()">Clear</button>
  </div>
  <div class="log-body" id="log-body"></div>
</div>

<div style="height:40px"></div>

<script>
// State
const gestures = {};
const gestureNames = [
  'tap','doubletap','longpress','forcetap',
  'swipeup','swipedown','swipeleft','swiperight',
  'pinchzoom','twofinger','rotate','multitouch',
  'edgeleft','edgeright','edgetop','edgebottom',
  'momentum','pullrefresh','nested',
  'textselect','keyboard',
  'drag','rapidtap'
];
gestureNames.forEach(n => gestures[n] = { count: 0, detected: false });
let logEntries = [];

function now() {
  const d = new Date();
  return d.toLocaleTimeString('ko-KR', {hour:'2-digit',minute:'2-digit',second:'2-digit',fractionalSecondDigits:1});
}

function detect(name, extra) {
  const g = gestures[name];
  if (!g) return;
  g.count++;
  g.detected = true;
  document.getElementById('count-' + name).textContent = g.count;
  const card = document.getElementById('card-' + name);
  card.classList.add('detected');
  const status = document.getElementById('status-' + name);
  status.className = 'status ok';
  status.textContent = '감지됨 ✓';
  if (extra) {
    const info = document.getElementById('info-' + name);
    if (info) info.textContent = extra;
  }
  addLog(name, extra);
  updateDashboard();
}

function detectPartial(name, msg) {
  const g = gestures[name];
  if (!g) return;
  g.count++;
  if (!g.detected) {
    const card = document.getElementById('card-' + name);
    card.classList.add('partial-state');
    const status = document.getElementById('status-' + name);
    status.className = 'status partial-s';
    status.textContent = '부분 감지 ◐';
  }
  document.getElementById('count-' + name).textContent = g.count;
  addLog(name + ' (partial)', msg);
  updateDashboard();
}

function addLog(name, detail) {
  const entry = { time: now(), msg: name + (detail ? ': ' + detail : '') };
  logEntries.unshift(entry);
  if (logEntries.length > 100) logEntries.pop();
  renderLog();
}

function renderLog() {
  const body = document.getElementById('log-body');
  body.innerHTML = logEntries.slice(0, 50).map(e =>
    '<div class="log-entry"><span class="log-time">' + e.time + '</span>' + e.msg + '</div>'
  ).join('');
}

function clearLog() {
  logEntries = [];
  document.getElementById('log-body').innerHTML = '';
}

function updateDashboard() {
  let ok = 0, fail = 0, partial = 0;
  gestureNames.forEach(n => {
    const g = gestures[n];
    if (g.detected) ok++;
    else if (g.count > 0) partial++;
    else fail++;
  });
  document.getElementById('okCount').textContent = '✓ ' + ok;
  document.getElementById('failCount').textContent = '✗ ' + fail;
  document.getElementById('partialCount').textContent = '◐ ' + partial;
  document.getElementById('totalCount').textContent = 'Σ ' + gestureNames.length;
}

function resetAll() {
  gestureNames.forEach(n => {
    gestures[n] = { count: 0, detected: false };
    document.getElementById('count-' + n).textContent = '0';
    const card = document.getElementById('card-' + n);
    card.classList.remove('detected', 'partial-state');
    const status = document.getElementById('status-' + n);
    status.className = 'status waiting';
    status.textContent = '대기중';
    const info = document.getElementById('info-' + n);
    if (info) info.textContent = '';
  });
  clearLog();
  updateDashboard();
}

// ===== GESTURE DETECTION =====

// Double tap
let lastTapTime = 0;
const dtCard = document.getElementById('card-doubletap');
dtCard.addEventListener('touchend', e => {
  const t = Date.now();
  if (t - lastTapTime < 300) {
    detect('doubletap');
    lastTapTime = 0;
  } else {
    lastTapTime = t;
  }
});

// Long press
let lpTimer = null;
const lpCard = document.getElementById('card-longpress');
lpCard.addEventListener('touchstart', e => {
  lpTimer = setTimeout(() => detect('longpress'), 500);
});
lpCard.addEventListener('touchend', () => clearTimeout(lpTimer));
lpCard.addEventListener('touchmove', () => clearTimeout(lpTimer));

// Force touch
const ftCard = document.getElementById('card-forcetap');
ftCard.addEventListener('touchstart', e => {
  if (e.touches[0] && e.touches[0].force > 0) {
    detect('forcetap', 'force: ' + e.touches[0].force.toFixed(2));
  }
});
ftCard.addEventListener('touchforcechange', e => {
  if (e.changedTouches[0] && e.changedTouches[0].force > 0.5) {
    detect('forcetap', 'force: ' + e.changedTouches[0].force.toFixed(2));
  }
});

// Swipe detection on swipe cards
['swipeup','swipedown','swipeleft','swiperight'].forEach(dir => {
  const card = document.getElementById('card-' + dir);
  let sx, sy;
  card.addEventListener('touchstart', e => {
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  });
  card.addEventListener('touchend', e => {
    const ex = e.changedTouches[0].clientX;
    const ey = e.changedTouches[0].clientY;
    const dx = ex - sx, dy = ey - sy;
    const ax = Math.abs(dx), ay = Math.abs(dy);
    if (Math.max(ax, ay) < 30) return;
    let detected;
    if (ax > ay) detected = dx > 0 ? 'swiperight' : 'swipeleft';
    else detected = dy > 0 ? 'swipedown' : 'swipeup';
    if (detected === dir) detect(dir);
  });
});

// Pinch Zoom
const pzCard = document.getElementById('card-pinchzoom');
let initDist = 0;
pzCard.addEventListener('touchstart', e => {
  if (e.touches.length === 2) {
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    initDist = Math.hypot(dx, dy);
  }
});
pzCard.addEventListener('touchmove', e => {
  if (e.touches.length === 2 && initDist > 0) {
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    const dist = Math.hypot(dx, dy);
    const scale = (dist / initDist).toFixed(2);
    detect('pinchzoom', 'scale: ' + scale);
    e.preventDefault();
  }
}, { passive: false });

// Two-finger scroll
const tfCard = document.getElementById('card-twofinger');
tfCard.addEventListener('touchmove', e => {
  if (e.touches.length === 2) {
    detect('twofinger');
  }
});

// Rotation
const rotCard = document.getElementById('card-rotate');
let initAngle = null;
rotCard.addEventListener('touchstart', e => {
  if (e.touches.length === 2) {
    initAngle = Math.atan2(
      e.touches[1].clientY - e.touches[0].clientY,
      e.touches[1].clientX - e.touches[0].clientX
    );
  }
});
rotCard.addEventListener('touchmove', e => {
  if (e.touches.length === 2 && initAngle !== null) {
    const angle = Math.atan2(
      e.touches[1].clientY - e.touches[0].clientY,
      e.touches[1].clientX - e.touches[0].clientX
    );
    const deg = ((angle - initAngle) * 180 / Math.PI).toFixed(1);
    if (Math.abs(parseFloat(deg)) > 5) {
      detect('rotate', deg + '°');
    }
  }
});
rotCard.addEventListener('touchend', () => { initAngle = null; });

// Multi-touch 3+
document.addEventListener('touchstart', e => {
  if (e.touches.length >= 3) {
    detect('multitouch', e.touches.length + ' fingers');
  }
});

// Edge swipes (detect touches starting near edges)
const EDGE = 30;
document.addEventListener('touchstart', e => {
  const t = e.touches[0];
  const w = window.innerWidth, h = window.innerHeight;
  if (t.clientX < EDGE) edgeTrack = { edge: 'edgeleft', x: t.clientX, y: t.clientY };
  else if (t.clientX > w - EDGE) edgeTrack = { edge: 'edgeright', x: t.clientX, y: t.clientY };
  else if (t.clientY < EDGE) edgeTrack = { edge: 'edgetop', x: t.clientX, y: t.clientY };
  else if (t.clientY > h - EDGE) edgeTrack = { edge: 'edgebottom', x: t.clientX, y: t.clientY };
  else edgeTrack = null;
});
let edgeTrack = null;
document.addEventListener('touchend', e => {
  if (!edgeTrack) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - edgeTrack.x;
  const dy = t.clientY - edgeTrack.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 50) detect(edgeTrack.edge);
  edgeTrack = null;
});

// Momentum scroll
let lastScrollTime = 0, scrollVelocities = [];
window.addEventListener('scroll', e => {
  const now = Date.now();
  if (now - lastScrollTime < 50) {
    scrollVelocities.push(now - lastScrollTime);
    if (scrollVelocities.length > 5) {
      const avg = scrollVelocities.reduce((a,b) => a+b) / scrollVelocities.length;
      if (avg < 30) detect('momentum', 'avg interval: ' + avg.toFixed(0) + 'ms');
    }
  } else {
    scrollVelocities = [];
  }
  lastScrollTime = now;
});

// Pull to refresh
let pullStartY = 0;
document.addEventListener('touchstart', e => {
  if (window.scrollY === 0) pullStartY = e.touches[0].clientY;
  else pullStartY = 0;
});
document.addEventListener('touchmove', e => {
  if (pullStartY > 0 && window.scrollY === 0) {
    const dy = e.touches[0].clientY - pullStartY;
    if (dy > 80) detect('pullrefresh');
  }
});

// Nested scroll
const scrollOuter = document.getElementById('scroll-outer');
const scrollInner = document.getElementById('scroll-inner');
if (scrollOuter) scrollOuter.addEventListener('scroll', () => detectPartial('nested', 'outer scrolled'));
if (scrollInner) scrollInner.addEventListener('scroll', () => detect('nested', 'inner scrolled'));

// Text selection
document.addEventListener('selectionchange', () => {
  const sel = window.getSelection();
  if (sel && sel.toString().length > 0) {
    detect('textselect', '"' + sel.toString().slice(0, 30) + '..."');
  }
});

// Keyboard dismiss
const testInput = document.getElementById('test-input');
if (testInput) {
  testInput.addEventListener('focus', () => {
    addLog('keyboard', 'opened');
  });
  testInput.addEventListener('blur', () => {
    detect('keyboard', 'dismissed');
  });
}

// Drag
const dragCard = document.getElementById('card-drag');
let dragStart = null;
dragCard.addEventListener('touchstart', e => {
  dragStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
});
dragCard.addEventListener('touchmove', e => {
  if (!dragStart) return;
  const dx = (e.touches[0].clientX - dragStart.x).toFixed(0);
  const dy = (e.touches[0].clientY - dragStart.y).toFixed(0);
  if (Math.hypot(dx, dy) > 10) {
    detect('drag', 'Δ(' + dx + ',' + dy + ')');
  }
  e.preventDefault();
}, { passive: false });
dragCard.addEventListener('touchend', () => { dragStart = null; });

// Rapid tap
let rapidTaps = [], rapidTimer = null;
const rapidCard = document.getElementById('card-rapidtap');
rapidCard.addEventListener('touchend', e => {
  rapidTaps.push(Date.now());
  clearTimeout(rapidTimer);
  rapidTimer = setTimeout(() => {
    if (rapidTaps.length >= 3) {
      const span = rapidTaps[rapidTaps.length-1] - rapidTaps[0];
      if (span < 1000) detect('rapidtap', rapidTaps.length + ' taps in ' + span + 'ms');
    }
    rapidTaps = [];
  }, 400);
});

// Init dashboard
updateDashboard();
</script>
</body>
</html>
`;

export default function App() {
  const webviewRef = useRef(null);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f1117" />
      <WebView
        ref={webviewRef}
        source={{ html: GESTURE_TEST_HTML }}
        style={styles.webview}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowsInlineMediaPlayback={true}
        scalesPageToFit={true}
        startInLoadingState={false}
        originWhitelist={['*']}
        scrollEnabled={true}
        bounces={true}
        allowsBackForwardNavigationGestures={false}
        setBuiltInZoomControls={true}
        setDisplayZoomControls={false}
        overScrollMode="always"
        textZoom={100}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f1117',
  },
  webview: {
    flex: 1,
    backgroundColor: '#0f1117',
  },
});
