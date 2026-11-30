// pitchlab take-on game client. Networking, input, interpolation, HUD, local practice sim, sound, renderer switching.

const W = 680, H = 525;
const GOAL_L = 303.5, GOAL_R = 376.5;
const BOX_X0 = 138.5, BOX_X1 = 541.5, BOX_Y1 = 165;
const SPOT_X = 340, CHECK_X = 340, CHECK_Y = 430, CLEAR_Y = 330;
const GREEN = [0.74, 0.84];
const TICK = 1 / 30;
const INTERP_MS = 100;
const TEAM_COL = ['#FFCD57', '#5AB0FF'];
const RED = '#E5484D';
const MODES = ['queue', 'cpu', 'room', 'practice', 'learn'];
const MOVE = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};
const BTN = { Space: 1, KeyJ: 2, KeyK: 4, KeyL: 8, KeyI: 16, KeyU: 32 };

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const lerpAng = (a, b, t) => {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
};
const pad2 = (n) => String(n).padStart(2, '0');
const fmtClock = (sec) => {
  sec = Math.max(0, Math.floor(Number(sec) || 0));
  return `${Math.floor(sec / 60)}:${pad2(sec % 60)}`;
};
const inBox = (x, y) => x >= BOX_X0 && x <= BOX_X1 && y <= BOX_Y1;

// ---- URL params -----------------------------------------------------------
const P = new URLSearchParams(location.search);
const mode = MODES.includes(P.get('mode')) ? P.get('mode') : 'practice';
const size = [1, 2, 3].includes(Number(P.get('size'))) ? Number(P.get('size')) : 1;
const codeIn = (P.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
let viewKind = P.get('view') === '3d' ? '3d' : '2d';
const ONLINE = mode === 'queue' || mode === 'cpu' || mode === 'room';
const LEARN = mode === 'learn';
const DEFAULT_TARGET = size === 1 ? 11 : 16;

// ---- storage (always guarded) --------------------------------------------
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
function cleanName(s) { return String(s || '').replace(/[^A-Za-z0-9 _-]/g, '').trim().slice(0, 16); }
const myName = cleanName(lsGet('pl_name')) || 'Player';
let sfxOn = lsGet('pl_sfx') !== '0';

// ---- DOM ------------------------------------------------------------------
const el = {};
for (const id of [
  'stage', 'back', 'viewBtn', 'fsBtn', 'sfxBtn', 'chatBtn', 'aDot', 'aLabel', 'aScore', 'bLabel', 'bScore',
  'clk', 'clkTo', 'barA', 'barB', 'perf', 'hint', 'chip', 'keys', 'keyRole', 'wait', 'waitTitle', 'waitTimer',
  'waitNote', 'roomBox', 'roomCode', 'copyLink', 'startNow', 'cancel', 'chatp', 'chatLog', 'chatForm', 'chatIn',
  'chatSend', 'chatClose', 'end', 'endTitle', 'endScore', 'endElo', 'again', 'toast', 'joy', 'knob',
  'bShoot', 'bLeft', 'bRight', 'bDrag', 'bDrive', 'bPass',
]) el[id] = $(id);
const keycaps = [...document.querySelectorAll('#keys .k')];
const touchBtns = [...document.querySelectorAll('[data-bit]')].filter((b) => b.classList.contains('tb'));

function setText(node, v) {
  const s = String(v);
  if (node && node.textContent !== s) node.textContent = s;
}

function showToast(msg, ms = 2600) {
  el.toast.textContent = msg;
  el.toast.hidden = false;
  clearTimeout(showToast.t);
  showToast.t = setTimeout(() => { el.toast.hidden = true; }, ms);
}

// ---- state ----------------------------------------------------------------
const S = {
  started: false, waiting: false, waitSec: 0, ended: false, left: false,
  you: 0, youTeam: 0, players: [], target: DEFAULT_TARGET, ranked: false,
  snaps: [], shots: [], sc: [0, 0], off: 0, clr: 0, pc: 12, gc: 0, ping: null, lastPts: 1,
};

// local practice sim (waiting / practice / learn). One player, ball, goal. No defenders.
const L = {
  x: CHECK_X, y: CHECK_Y, vx: 0, vy: 0, face: -Math.PI / 2,
  dash: null, cool: { cross: 0, drag: 0, drive: 0 },
  charging: false, held: 0, dead: 0, flight: null,
};
let pendingEdges = 0;
const kbd = new Set();
const touch = { x: 0, y: 0, b: 0 };

// ---- sound ----------------------------------------------------------------
let AC = null;
function audio() {
  if (!sfxOn) return null;
  try {
    if (!AC) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      AC = new C();
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  } catch (e) { return null; }
}
function tone(freq, dur, type, vol, slide) {
  const ac = audio();
  if (!ac) return;
  try {
    const t = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* audio unavailable */ }
}
const sfxKick = () => tone(150, 0.12, 'sine', 0.3, 0.35);
const sfxWhistle = () => {
  tone(2600, 0.22, 'sine', 0.12);
  setTimeout(() => tone(2600, 0.38, 'sine', 0.12), 260);
};
const sfxSteal = () => tone(520, 0.14, 'triangle', 0.15);
function sfxFor(k) {
  if (k === 'GOAL' || k === '+2') sfxWhistle();
  else if (k === 'STRIPPED' || k === 'SLIDE!') sfxSteal();
  else if (k === 'GREEN' || k === 'EARLY' || k === 'LATE') sfxKick();
}
function paintSfx() {
  el.sfxBtn.classList.toggle('off', !sfxOn);
  el.sfxBtn.setAttribute('aria-pressed', String(sfxOn));
}

// ---- renderer -------------------------------------------------------------
let renderer = null, rKind = '', rSeq = 0;

function fxAdd(k, x, y, pts) {
  try { if (renderer) renderer.fx({ k, x, y, pts: pts || 0 }); } catch (e) { console.error(e); }
}

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) { return false; }
}

async function useRenderer(kind) {
  const seq = ++rSeq;
  if (kind === '3d' && !webglOK()) {
    showToast('WebGL is not available. Showing 2D.');
    kind = '2d';
  }
  let made = null;
  try {
    const mod = await import(kind === '3d' ? '/render3d.js' : '/render2d.js');
    made = mod.createRenderer(el.stage, { W, H, size });
    if (!made) throw new Error('createRenderer returned nothing');
  } catch (e) {
    console.error('renderer ' + kind, e);
    if (seq !== rSeq) return;
    if (kind === '3d') {
      showToast('3D is unavailable. Showing 2D.');
      return useRenderer('2d');
    }
    showToast('The pitch failed to load.');
    return;
  }
  if (seq !== rSeq) { try { made.destroy(); } catch (e) { /* ignore */ } return; }
  if (renderer) { try { renderer.destroy(); } catch (e) { /* ignore */ } }
  renderer = made;
  rKind = kind;
  viewKind = kind;
  setText(el.viewBtn, kind === '3d' ? '2D' : '3D');
}

// ---- local practice sim ---------------------------------------------------
function placeCheck() {
  L.x = CHECK_X; L.y = CHECK_Y; L.vx = 0; L.vy = 0;
  L.face = -Math.PI / 2; L.dash = null;
}

function trimShots() { while (S.shots.length > 30) S.shots.shift(); }

function localShoot(m) {
  const sx = L.x, sy = L.y;
  const d = Math.hypot(sx - SPOT_X, sy);
  const base = clamp(0.95 - d / 600, 0.15, 0.9);
  const q = 1 - Math.min(1, Math.abs(m - 0.79) / 0.35);
  const green = m >= GREEN[0] && m <= GREEN[1];
  let p = base * (0.45 + 0.55 * q);
  if (green) p = Math.min(0.97, p + 0.35);
  const made = Math.random() < p;
  const pts = inBox(sx, sy) ? 1 : 2;
  fxAdd(green ? 'GREEN' : m < GREEN[0] ? 'EARLY' : 'LATE', sx, sy);
  let tx, zPeak = 0;
  if (made) {
    tx = GOAL_L + 6 + Math.random() * (GOAL_R - GOAL_L - 12);
    zPeak = 2 + Math.random() * 18;
  } else if (Math.random() < 0.5) {
    tx = Math.random() < 0.5 ? GOAL_L - 8 - Math.random() * 32 : GOAL_R + 8 + Math.random() * 32;
  } else {
    tx = GOAL_L + 4 + Math.random() * (GOAL_R - GOAL_L - 8);
    zPeak = 30 + Math.random() * 15;
  }
  const ty = -6;
  const dist = Math.hypot(tx - sx, ty - sy);
  L.flight = { sx, sy, tx, ty, made, pts, zPeak, over: !made && zPeak > 0, t: 0, dur: Math.max(0.05, dist / 520) };
  L.charging = false;
  L.held = 0;
  sfxKick();
}

function localLand(f) {
  S.shots.push({ x: f.sx, y: f.sy, made: f.made, pts: f.pts });
  trimShots();
  placeCheck();
  if (f.made) {
    S.sc[S.youTeam] += f.pts;
    if (f.pts === 2) fxAdd('+2', SPOT_X, 20);
    else fxAdd('GOAL', SPOT_X, 20, 1);
    sfxWhistle();
    L.dead = 1.2;
  } else {
    fxAdd('MISS', f.tx, Math.max(6, f.ty));
    L.dead = 1.0;
  }
}

function localBall() {
  if (L.flight) {
    const f = L.flight;
    const u = clamp(f.t / f.dur, 0, 1);
    const z = f.over ? f.zPeak * Math.sin((u * Math.PI) / 2) : 4 * f.zPeak * u * (1 - u);
    return { x: f.sx + (f.tx - f.sx) * u, y: f.sy + (f.ty - f.sy) * u, z, owner: -1 };
  }
  return { x: L.x + Math.cos(L.face) * 12, y: L.y + Math.sin(L.face) * 12, z: 0, owner: 0 };
}

function localTick(dt, inp, edges) {
  const hold = inp.b;
  for (const k of Object.keys(L.cool)) L.cool[k] = Math.max(0, L.cool[k] - dt);
  if (L.dead > 0) L.dead -= dt;
  if (L.flight) {
    L.flight.t += dt;
    if (L.flight.t >= L.flight.dur) {
      const f = L.flight;
      L.flight = null;
      localLand(f);
    }
  }
  const live = L.dead <= 0 && !L.flight;
  if (live) {
    if ((edges & 1) && !L.charging) { L.charging = true; L.held = 0; L.dash = null; }
    if (L.charging) {
      if (hold & 1) L.held += dt;
      else {
        L.charging = false;
        if (L.held >= 0.15) localShoot(Math.min(1, L.held / 0.9));
      }
    }
    if (!L.charging) {
      if ((edges & 2) && L.cool.cross <= 0) { L.dash = { vx: -210, vy: 0, t: 0.22, st: 2 }; L.cool.cross = 0.7; }
      else if ((edges & 8) && L.cool.cross <= 0) { L.dash = { vx: 210, vy: 0, t: 0.22, st: 2 }; L.cool.cross = 0.7; }
      if ((edges & 4) && L.cool.drag <= 0) { L.dash = { vx: 0, vy: 230, t: 0.22, st: 3 }; L.cool.drag = 0.9; }
      if ((edges & 16) && L.cool.drive <= 0) {
        const mg = Math.hypot(inp.x, inp.y);
        const ux = mg > 0.01 ? inp.x / mg : 0, uy = mg > 0.01 ? inp.y / mg : -1;
        L.dash = { vx: ux * 175, vy: uy * 175, t: 1.0, st: 1 };
        L.cool.drive = 2.5;
      }
    }
  }
  const frozen = L.dead > 0;
  if (L.dash) {
    L.vx = L.dash.vx; L.vy = L.dash.vy;
    L.dash.t -= dt;
    if (L.dash.t <= 0) L.dash = null;
  } else {
    const spd = L.charging ? 60 : 120;
    const tvx = frozen ? 0 : inp.x * spd, tvy = frozen ? 0 : inp.y * spd;
    L.vx += (tvx - L.vx) * 0.25;
    L.vy += (tvy - L.vy) * 0.25;
  }
  L.x = clamp(L.x + L.vx * dt, 8, W - 8);
  L.y = clamp(L.y + L.vy * dt, 6, H - 8);
  if (Math.hypot(L.vx, L.vy) > 5) L.face = Math.atan2(L.vy, L.vx);
}

function buildLocalView(now) {
  const ball = localBall();
  return {
    now,
    players: [{
      i: 0, x: L.x, y: L.y, vx: L.vx, vy: L.vy, face: L.face,
      st: L.dash ? L.dash.st : L.charging ? 8 : 0,
      team: 0, name: myName, you: true, carrier: ball.owner === 0, bot: false,
    }],
    ball, off: 0, clr: 0,
    meter: L.charging ? { i: 0, m: Math.min(1, L.held / 0.9) } : null,
    green: GREEN, shots: S.shots, youTeam: 0,
  };
}

// ---- online snapshots -----------------------------------------------------
function sampleSnaps(rt) {
  const A = S.snaps, n = A.length;
  if (!n) return null;
  if (rt <= A[0].t) return { a: A[0], b: A[0], t: 0 };
  if (rt >= A[n - 1].t) return { a: A[n - 1], b: A[n - 1], t: 0 };
  for (let i = n - 1; i > 0; i--) {
    if (A[i - 1].t <= rt) {
      const span = A[i].t - A[i - 1].t;
      return { a: A[i - 1], b: A[i], t: span > 0 ? (rt - A[i - 1].t) / span : 0 };
    }
  }
  return { a: A[0], b: A[0], t: 0 };
}

const EMPTY_PL = [0, 0, 0, 0, 0, 0];
function buildOnlineView(now) {
  const smp = sampleSnaps(now - INTERP_MS);
  if (!smp) return null;
  const { a, b, t } = smp;
  const players = S.players.map((p, i) => {
    const pb = b.pl[i] || a.pl[i] || EMPTY_PL;
    const pa = a.pl[i] || pb;
    return {
      i, x: lerp(pa[0], pb[0], t), y: lerp(pa[1], pb[1], t),
      vx: pb[2], vy: pb[3], face: lerpAng(pa[5] || 0, pb[5] || 0, t),
      st: pb[4] | 0, team: (p.tm | 0), name: p.n, you: i === S.you,
      carrier: b.b[3] === i, bot: !!p.bot,
    };
  });
  const ball = {
    x: lerp(a.b[0], b.b[0], t), y: lerp(a.b[1], b.b[1], t), z: lerp(a.b[2], b.b[2], t),
    owner: b.b[3],
  };
  return {
    now, players, ball, off: b.off, clr: b.clr,
    meter: b.cm >= 0 && b.b[3] >= 0 ? { i: b.b[3], m: b.cm } : null,
    green: GREEN, shots: S.shots, youTeam: S.youTeam,
  };
}

function onSnap(m) {
  const now = performance.now();
  S.snaps.push({ t: now, pl: m.pl || [], b: m.b || [0, 0, 0, -1] });
  while (S.snaps.length > 3 && S.snaps[1].t < now - 600) S.snaps.shift();
  if (Array.isArray(m.sc)) S.sc = m.sc;
  S.off = m.off | 0;
  S.clr = m.clr | 0;
  if (typeof m.pc === 'number') S.pc = m.pc;
  if (typeof m.gc === 'number') S.gc = m.gc;
}

// ---- input ----------------------------------------------------------------
function currentInput() {
  let x = touch.x, y = touch.y, b = touch.b;
  for (const c of kbd) {
    const m = MOVE[c];
    if (m) { x += m[0]; y += m[1]; }
    const bb = BTN[c];
    if (bb) b |= bb;
  }
  x = clamp(x, -1, 1);
  y = clamp(y, -1, 1);
  const mg = Math.hypot(x, y);
  if (mg > 1) { x /= mg; y /= mg; }
  return { x, y, b };
}

function isTyping(e) {
  const t = e.target;
  return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
}

window.addEventListener('keydown', (e) => {
  if (isTyping(e)) return;
  if (e.code === 'Escape') { setChat(false); return; }
  const isGame = !!MOVE[e.code] || BTN[e.code] !== undefined;
  if (!isGame) return;
  e.preventDefault();
  audio();
  if (BTN[e.code] !== undefined && !e.repeat && !kbd.has(e.code)) pendingEdges |= BTN[e.code];
  kbd.add(e.code);
});
window.addEventListener('keyup', (e) => { kbd.delete(e.code); });
window.addEventListener('blur', () => { kbd.clear(); touch.b = 0; touch.x = 0; touch.y = 0; });

// touch joystick
const JR = 44;
let joyId = null, joyCx = 0, joyCy = 0;
function moveJoy(e) {
  let dx = e.clientX - joyCx, dy = e.clientY - joyCy;
  const m = Math.hypot(dx, dy);
  if (m > JR) { dx = (dx / m) * JR; dy = (dy / m) * JR; }
  touch.x = dx / JR;
  touch.y = dy / JR;
  el.knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
}
function endJoy(e) {
  if (e.pointerId !== joyId) return;
  joyId = null;
  touch.x = 0; touch.y = 0;
  el.knob.style.transform = 'translate(-50%, -50%)';
}
el.joy.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audio();
  joyId = e.pointerId;
  el.joy.setPointerCapture(e.pointerId);
  const r = el.joy.getBoundingClientRect();
  joyCx = r.left + r.width / 2;
  joyCy = r.top + r.height / 2;
  moveJoy(e);
});
el.joy.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) moveJoy(e); });
el.joy.addEventListener('pointerup', endJoy);
el.joy.addEventListener('pointercancel', endJoy);

// touch buttons map to the same bits as the keyboard
for (const btn of touchBtns) {
  const bit = Number(btn.dataset.bit);
  let pid = null;
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio();
    pid = e.pointerId;
    try { btn.setPointerCapture(pid); } catch (err) { /* ignore */ }
    touch.b |= bit;
    pendingEdges |= bit;
    btn.classList.add('on');
  });
  const up = (e) => {
    if (e.pointerId !== pid) return;
    pid = null;
    touch.b &= ~bit;
    btn.classList.remove('on');
  };
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointercancel', up);
}

// ---- networking -----------------------------------------------------------
let ws = null, wsOpen = false, pingTimer = 0, inputTimer = 0;

function send(o) {
  try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); } catch (e) { /* closed */ }
}

function sendInput() {
  if (!wsOpen) return;
  const i = currentInput();
  send({ t: 'in', x: Math.round(i.x * 100) / 100, y: Math.round(i.y * 100) / 100, b: i.b });
}

function leaveTo(url) {
  S.left = true;
  send({ t: 'leave' });
  try { if (ws) ws.close(); } catch (e) { /* ignore */ }
  location.href = url;
}

function connect() {
  const q = new URLSearchParams({ mode, size: String(size), name: myName });
  if (mode === 'room') q.set('code', codeIn);
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  try {
    ws = new WebSocket(`${proto}//${location.host}/ws?${q.toString()}`);
  } catch (e) {
    showToast('Could not connect.');
    return;
  }
  ws.onopen = () => {
    wsOpen = true;
    send({ t: 'ping', c: performance.now() });
    pingTimer = setInterval(() => send({ t: 'ping', c: performance.now() }), 2000);
    inputTimer = setInterval(sendInput, 33);
  };
  ws.onmessage = (ev) => {
    let m;
    try { m = JSON.parse(ev.data); } catch (e) { return; }
    if (m && typeof m.t === 'string') onMsg(m);
  };
  ws.onclose = () => {
    wsOpen = false;
    clearInterval(pingTimer);
    clearInterval(inputTimer);
    if (!S.ended && !S.left) {
      S.waiting = false;
      el.wait.hidden = true;
      showToast('Disconnected. Reload to rejoin.', 60000);
    }
  };
}

function oppName() {
  const p = S.players.find((q) => (q.tm | 0) !== S.youTeam);
  return p && p.n ? p.n : 'Them';
}

function showWait(m) {
  S.waiting = true;
  S.waitSec = m.sec | 0;
  const isRoom = mode === 'room';
  const host = m.host === true || (typeof m.host === 'string' && m.host === myName);
  el.waitTitle.textContent = isRoom ? 'Waiting for friends' : 'Finding an opponent';
  el.waitNote.textContent = `Bots fill empty seats after 15 s · ${m.humans | 0} of ${m.need | 0} players here`;
  const code = m.code || codeIn;
  el.roomBox.hidden = !(isRoom && code);
  el.roomCode.textContent = code || '';
  el.startNow.hidden = !(isRoom && host);
  el.wait.hidden = false;
}

function onStart(m) {
  S.players = Array.isArray(m.players) ? m.players : [];
  S.you = m.you | 0;
  S.youTeam = ((S.players[S.you] && S.players[S.you].tm) | 0) || 0;
  S.target = m.target || DEFAULT_TARGET;
  S.ranked = !!m.ranked;
  S.snaps = [];
  S.shots = [];
  S.sc = [0, 0];
  S.off = 0; S.clr = 0; S.pc = 12; S.gc = 0;
  S.started = true;
  S.waiting = false;
  el.wait.hidden = true;
  if (S.ranked) showToast('Ranked match', 1800);
}

function renderChatLine(n, text) {
  const row = document.createElement('div');
  row.className = 'msg';
  const who = document.createElement('b');
  who.textContent = (n || '?') + ' ';
  const body = document.createElement('span');
  body.textContent = text;
  row.append(who, body);
  el.chatLog.appendChild(row);
  while (el.chatLog.children.length > 200) el.chatLog.firstChild.remove();
  el.chatLog.scrollTop = el.chatLog.scrollHeight;
}

function onEnd(m) {
  S.ended = true;
  S.waiting = false;
  el.wait.hidden = true;
  const sc = Array.isArray(m.sc) ? m.sc : S.sc;
  S.sc = sc;
  const mine = sc[S.youTeam] | 0, theirs = sc[1 - S.youTeam] | 0;
  el.endTitle.textContent = m.winner == null || m.winner === -1 ? 'Draw' : m.winner === S.youTeam ? 'You win' : 'You lose';
  el.endScore.textContent = `${mine} – ${theirs}`;
  if (m.ranked && m.elo) {
    const d = m.elo.after - m.elo.before;
    el.endElo.textContent = `${m.elo.before} → ${m.elo.after} (${d >= 0 ? '+' : ''}${d})`;
    el.endElo.hidden = false;
  } else {
    el.endElo.hidden = true;
  }
  el.end.hidden = false;
}

function sfxOrFx(m) { sfxFor(m.k); }

function onMsg(m) {
  switch (m.t) {
    case 'hello': break;
    case 'chatlog':
      el.chatLog.textContent = '';
      for (const it of (m.items || [])) renderChatLine(it.n, it.text);
      break;
    case 'chat': renderChatLine(m.n, m.text); break;
    case 'wait': showWait(m); break;
    case 'start': onStart(m); break;
    case 's': onSnap(m); break;
    case 'fx':
      fxAdd(String(m.k || ''), Number(m.x) || 0, Number(m.y) || 0, m.k === 'GOAL' ? S.lastPts : 0);
      sfxOrFx(m);
      break;
    case 'shot':
      S.shots.push({ x: m.x, y: m.y, made: !!m.made, pts: m.pts | 0 });
      trimShots();
      break;
    case 'score':
      if (Array.isArray(m.sc)) S.sc = m.sc;
      S.lastPts = (m.pts | 0) || 1;
      break;
    case 'end': onEnd(m); break;
    case 'pong':
      if (typeof m.c === 'number') S.ping = Math.max(0, Math.round(performance.now() - m.c));
      break;
    case 'error': {
      const msg = String(m.msg || 'Something went wrong.');
      showToast(msg, 4000);
      if (/full/i.test(msg)) setTimeout(() => leaveTo('/play'), 2500);
      break;
    }
    default: break;
  }
}

// ---- chat -----------------------------------------------------------------
let lastChatAt = 0;
function setChat(open) {
  el.chatp.hidden = !open;
  el.chatBtn.classList.toggle('on', open);
  if (open && !el.chatIn.disabled) el.chatIn.focus();
}
el.chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = el.chatIn.value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 140);
  if (!text || !wsOpen) return;
  const now = Date.now();
  if (now - lastChatAt < 1000) { showToast('One message per second.', 1500); return; }
  lastChatAt = now;
  send({ t: 'chat', text });
  el.chatIn.value = '';
});

// ---- HUD ------------------------------------------------------------------
const HINT = {
  carrier: 'WASD move · SPACE hold shoot · tap fake · J / L cross · K drag-back · I drive',
  offball: 'WASD move · I sprint · U call for it',
  defense: 'WASD move · J tackle · SPACE / L / I block · K slide',
};
function applyRole(role) {
  let hint = HINT[role];
  if (role === 'carrier' && ONLINE && size > 1) hint += ' · U pass';
  setText(el.hint, hint);
  setText(el.keyRole, role === 'defense' ? 'DEFENSE' : 'OFFENSE');
  const defense = role === 'defense';
  const labels = defense
    ? { bShoot: 'Block', bLeft: 'Tackle', bRight: 'Block', bDrag: 'Slide', bDrive: 'Block' }
    : { bShoot: 'Shoot', bLeft: 'Cross ←', bRight: 'Cross →', bDrag: 'Drag', bDrive: 'Drive' };
  for (const k of Object.keys(labels)) setText(el[k], labels[k]);
  el.bPass.hidden = defense || !ONLINE || size < 2;
}

let lastRoleKey = '';
function updateHud(view) {
  const local = !S.started;
  const you = S.youTeam;
  setText(el.aScore, S.sc[you] | 0);
  setText(el.bScore, S.sc[1 - you] | 0);
  setText(el.aLabel, local || size === 1 ? 'YOU' : 'Your team');
  setText(el.bLabel, !local && size === 1 ? oppName() : 'Them');
  el.aDot.style.background = TEAM_COL[you];
  setText(el.clk, local ? '–' : Math.max(0, Math.ceil(S.pc)));
  setText(el.clkTo, local ? `To ${S.target}` : `To ${S.target} · ${fmtClock(S.gc)}`);
  const mine = S.off === you;
  el.barA.style.background = mine ? '#FFFFFF' : 'transparent';
  el.barB.style.background = mine ? 'transparent' : RED;
  setText(el.perf, `${fps} fps · ${ONLINE && S.ping != null ? S.ping + ' ms' : 'local'}`);

  const owner = view ? view.ball.owner : -1;
  const youIdx = local ? 0 : S.you;
  const role = S.off !== you ? 'defense' : owner === youIdx ? 'carrier' : 'offball';
  const key = role + (local ? 'l' : 'o');
  if (key !== lastRoleKey) { lastRoleKey = key; applyRole(role); }

  el.chip.hidden = !(S.waiting && !S.started);
  if (!el.chip.hidden) {
    setText(el.chip, `${mode === 'room' ? 'Waiting' : 'Searching'} ${fmtClock(S.waitSec)} · Move to play`);
  }
  if (S.waiting) setText(el.waitTimer, fmtClock(S.waitSec));

  if (LEARN) {
    for (const k of keycaps) {
      const codes = (k.dataset.code || '').split(' ');
      const bit = Number(k.dataset.bit) || 0;
      const on = codes.some((c) => kbd.has(c)) || (bit && (touch.b & bit) !== 0);
      k.classList.toggle('on', on);
    }
  }
}

// ---- main loop ------------------------------------------------------------
let fps = 0, fpsN = 0, fpsT = performance.now(), last = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  fpsN++;
  if (now - fpsT >= 500) {
    fps = Math.round((fpsN * 1000) / (now - fpsT));
    fpsN = 0;
    fpsT = now;
  }
  let view;
  if (!S.started) {
    acc += dt;
    const inp = currentInput();
    const edges = pendingEdges;
    let n = 0;
    while (acc >= TICK && n < 5) {
      localTick(TICK, inp, n === 0 ? edges : 0);
      acc -= TICK;
      n++;
    }
    if (n === 5) acc = 0;
    if (n > 0) pendingEdges = 0;
    view = buildLocalView(now);
  } else {
    pendingEdges = 0;
    view = buildOnlineView(now);
  }
  if (view && renderer) {
    try { renderer.frame(view); } catch (e) { console.error(e); }
  }
  updateHud(view);
}

// ---- boot -----------------------------------------------------------------
function paintBoot() {
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) document.body.classList.add('is-touch');
  el.keys.hidden = !LEARN;
  if (LEARN) document.body.classList.add('learn');
  el.chatIn.disabled = !ONLINE;
  el.chatSend.disabled = !ONLINE;
  el.chatIn.placeholder = ONLINE ? 'Say something' : 'Chat is online only';
  paintSfx();
}

el.back.addEventListener('click', (e) => { e.preventDefault(); leaveTo('/play'); });
el.cancel.addEventListener('click', () => leaveTo('/play'));
el.again.addEventListener('click', () => location.reload());
el.chatBtn.addEventListener('click', () => setChat(el.chatp.hidden));
el.chatClose.addEventListener('click', () => setChat(false));
el.sfxBtn.addEventListener('click', () => {
  sfxOn = !sfxOn;
  lsSet('pl_sfx', sfxOn ? '1' : '0');
  paintSfx();
  if (sfxOn) tone(880, 0.08, 'sine', 0.08);
});
el.fsBtn.addEventListener('click', () => {
  try {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  } catch (e) { /* unsupported */ }
});
el.viewBtn.addEventListener('click', () => {
  const next = rKind === '3d' ? '2d' : '3d';
  P.set('view', next);
  try { history.replaceState(null, '', `${location.pathname}?${P.toString()}`); } catch (e) { /* ignore */ }
  useRenderer(next);
});
el.copyLink.addEventListener('click', async () => {
  const url = `${location.origin}/game?mode=room&size=${size}&code=${encodeURIComponent(el.roomCode.textContent)}&view=${rKind || viewKind}`;
  let ok = false;
  try { await navigator.clipboard.writeText(url); ok = true; } catch (e) { /* no clipboard */ }
  setText(el.copyLink, ok ? 'Link copied' : 'Copy invite link');
  if (!ok) showToast(url, 6000);
  setTimeout(() => setText(el.copyLink, 'Copy invite link'), 1800);
});
el.startNow.addEventListener('click', () => send({ t: 'go' }));
window.addEventListener('pagehide', () => { if (ws && !S.left) send({ t: 'leave' }); });

paintBoot();
if (mode === 'queue' || mode === 'room') showWait({ sec: 0, humans: 0, need: size * 2 });
if (ONLINE) connect();
useRenderer(viewKind);
requestAnimationFrame(frame);
