// BREAKAWAY 3D: 3D view of the same live 1v1 server game as /play (game.js).
// Server space: W=1000 x H=600, side 0 attacks x=W, side 1 attacks x=0.
// World space: X = (sx - 500) * 0.1 (pitch 100 wide), Z = (sy - 300) * 0.1 (pitch 60 deep), Y up.
import * as THREE from "/vendor/three.module.min.js";

const SW = 1000, SH = 600;
const RENDER_DELAY = 100;            // ms behind the newest snapshot
const HOME = 0xFFCD57, AWAY = 0x5AB0FF, BG = 0x131720;
const toX = (sx) => (sx - 500) * 0.1;
const toZ = (sy) => (sy - 300) * 0.1;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const wrapAngle = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

const $ = (id) => document.getElementById(id);
const ui = {
  lobby: $("lobby"), game: $("game"), name: $("name"), code: $("code"), lobbyMsg: $("lobbyMsg"),
  online: $("online"), games: $("games"), stage: $("stage"),
  nameL: $("nameL"), nameR: $("nameR"), score: $("score"), clock: $("clock"),
  ovWait: $("ovWait"), waitText: $("waitText"), waitCode: $("waitCode"), shareLine: $("shareLine"),
  ovGoal: $("ovGoal"), goalSub: $("goalSub"),
  ovEnd: $("ovEnd"), endTitle: $("endTitle"), endSub: $("endSub"),
  ovLost: $("ovLost"), lostText: $("lostText"),
  touchUi: $("touchUi"), joy: $("joy"), knob: $("knob"), kick: $("kick"),
};

// ---------- session + input state ----------
const sess = {
  active: false, mode: "quick", code: "", lastMode: "quick", lastCode: "",
  ws: null, started: false, ended: false, side: 0,
  names: ["Home", "Away"], snaps: [],
};
const keys = Object.create(null);
const touch = { f: 0, r: 0, kick: false };
let kickUntil = 0;
let goalTimer = 0;
let g = null;                        // three.js state, only while a match view exists

// ---------- storage / helpers ----------
function loadName() {
  try { return localStorage.getItem("pl_name") || ""; } catch (e) { return ""; }
}
function saveName(n) {
  try { localStorage.setItem("pl_name", n); } catch (e) { /* private mode */ }
}
function getName() {
  const n = (ui.name.value || "").replace(/[^A-Za-z0-9 _-]/g, "").trim().slice(0, 16) || "Player";
  ui.name.value = n;
  saveName(n);
  return n;
}
function normCode(s) {
  return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
}
function genCode() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)];
  return s;
}
function lobbyMsg(t) { ui.lobbyMsg.textContent = t || ""; }
function showView(v) {
  ui.lobby.hidden = v !== "lobby";
  ui.game.hidden = v !== "game";
}
function showOv(el, on) { el.classList.toggle("on", !!on); }

// ---------- lobby ----------
$("seg2d").href = "/play" + location.search;
ui.name.value = loadName();
$("btnQuick").onclick = () => startSession("quick", "");
$("btnBot").onclick = () => startSession("bot", "");
$("btnRoom").onclick = () => startSession("room", genCode());
$("btnJoin").onclick = () => {
  const c = normCode(ui.code.value);
  if (c.length !== 4) { lobbyMsg("Enter the 4-character room code."); return; }
  startSession("room", c);
};
ui.code.addEventListener("keydown", (e) => { if (e.key === "Enter") $("btnJoin").click(); });
$("btnLeave").onclick = () => toLobby("");
$("btnCancel").onclick = () => toLobby("");
$("btnBack").onclick = () => toLobby("");
$("btnLost").onclick = () => toLobby("");
$("btnAgain").onclick = () => {
  const code = sess.lastMode === "room" ? sess.lastCode : "";
  startSession(sess.lastMode, code);
};

async function pollStats() {
  try {
    const r = await fetch("/api/stats", { cache: "no-store" });
    const j = await r.json();
    ui.online.textContent = (j.online ?? 0).toLocaleString();
    ui.games.textContent = (j.games ?? 0).toLocaleString();
  } catch (e) { /* keep "—" */ }
}
pollStats();
setInterval(pollStats, 5000);

// ---------- keyboard + touch ----------
window.addEventListener("keydown", (e) => {
  if (!sess.active) return;
  const t = e.target;
  if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
  keys[k] = true;
  if (k === " " || k === "k") kickUntil = performance.now() + 160;
});
window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
window.addEventListener("blur", () => {
  for (const k in keys) keys[k] = false;
  touch.f = touch.r = 0; touch.kick = false;
});

function setKnob(dx, dy) {
  ui.knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
}
function resetJoy() {
  touch.f = 0; touch.r = 0; setKnob(0, 0);
}
let joyId = null;
function moveJoy(e) {
  const rect = ui.joy.getBoundingClientRect();
  const R = rect.width / 2 * 0.8;
  let dx = e.clientX - (rect.left + rect.width / 2);
  let dy = e.clientY - (rect.top + rect.height / 2);
  const d = Math.hypot(dx, dy);
  if (d > R) { dx *= R / d; dy *= R / d; }
  setKnob(dx, dy);
  touch.r = dx / R;       // screen right
  touch.f = -dy / R;      // screen up = forward
}
ui.joy.addEventListener("pointerdown", (e) => {
  joyId = e.pointerId;
  ui.joy.setPointerCapture(e.pointerId);
  moveJoy(e);
});
ui.joy.addEventListener("pointermove", (e) => { if (e.pointerId === joyId) moveJoy(e); });
const endJoy = (e) => { if (e.pointerId !== joyId) return; joyId = null; resetJoy(); };
ui.joy.addEventListener("pointerup", endJoy);
ui.joy.addEventListener("pointercancel", endJoy);
ui.kick.addEventListener("pointerdown", (e) => { touch.kick = true; ui.kick.setPointerCapture(e.pointerId); });
const endKick = () => { touch.kick = false; };
ui.kick.addEventListener("pointerup", endKick);
ui.kick.addEventListener("pointercancel", endKick);
ui.kick.addEventListener("contextmenu", (e) => e.preventDefault());
if (window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window) ui.touchUi.classList.add("on");

// Camera-relative input. f = forward (toward the goal you attack, W/up), r = screen right (D/right).
// Side 0's camera looks along server +x with screen-right = server +y, so the raw mapping is x=f, y=r.
// Side 1's camera looks the other way (rotated 180 degrees), so both axes are inverted before sending.
function inputVec() {
  let f = ((keys.w || keys.arrowup) ? 1 : 0) - ((keys.s || keys.arrowdown) ? 1 : 0);
  let r = ((keys.d || keys.arrowright) ? 1 : 0) - ((keys.a || keys.arrowleft) ? 1 : 0);
  f += touch.f;
  r += touch.r;
  const len = Math.hypot(f, r);
  if (len > 1) { f /= len; r /= len; }
  let x = f, y = r;
  if (sess.side === 1) { x = -x; y = -y; }
  return { x, y };
}
function kickHeld() {
  return !!(keys[" "] || keys.k || touch.kick || performance.now() < kickUntil);
}

// Send input at ~30 Hz while a match is running.
setInterval(() => {
  const w = sess.ws;
  if (!w || w.readyState !== 1 || !sess.started) return;
  const v = inputVec();
  w.send(JSON.stringify({ t: "in", x: +v.x.toFixed(2), y: +v.y.toFixed(2), k: kickHeld() }));
}, 33);
setInterval(() => {
  const w = sess.ws;
  if (w && w.readyState === 1) w.send(JSON.stringify({ t: "ping" }));
}, 15000);

// ---------- session lifecycle ----------
function startSession(mode, code) {
  teardown();
  sess.active = true;
  sess.mode = mode;
  sess.code = code || "";
  sess.lastMode = mode;
  sess.lastCode = sess.code;
  sess.started = false;
  sess.ended = false;
  sess.side = 0;
  sess.snaps = [];
  lobbyMsg("");
  showView("game");
  try {
    buildScene();
  } catch (e) {
    teardown();
    showView("lobby");
    lobbyMsg("WebGL is not available in this browser. Try the 2D game at /play.");
    return;
  }
  setNames("—", "—");
  setScore([0, 0]);
  setClock(90);
  showOv(ui.ovEnd, false); showOv(ui.ovGoal, false); showOv(ui.ovLost, false);
  ui.waitText.textContent = "Connecting…";
  ui.waitCode.textContent = "";
  ui.shareLine.hidden = true;
  showOv(ui.ovWait, true);

  const name = getName();
  const proto = location.protocol === "https:" ? "wss" : "ws";
  const url = `${proto}://${location.host}/ws?mode=${encodeURIComponent(mode)}&name=${encodeURIComponent(name)}&code=${encodeURIComponent(sess.code)}`;
  let ws;
  try {
    ws = new WebSocket(url);
  } catch (e) {
    toLobby("Could not connect to the server.");
    return;
  }
  sess.ws = ws;
  ws.onmessage = (ev) => {
    if (sess.ws !== ws) return;
    let m;
    try { m = JSON.parse(ev.data); } catch (e) { return; }
    onMsg(m);
  };
  ws.onclose = () => {
    if (sess.ws !== ws) return;
    sess.ws = null;
    sess.started = false;
    if (!sess.ended && !ui.ovLost.classList.contains("on")) {
      lost("Connection closed.");
    }
  };
  ws.onerror = () => { /* onclose follows */ };
}

function teardown() {
  sess.active = false;
  sess.started = false;
  const w = sess.ws;
  sess.ws = null;
  if (w) {
    w.onmessage = null; w.onclose = null; w.onerror = null;
    try { w.close(); } catch (e) { /* already closed */ }
  }
  clearTimeout(goalTimer);
  disposeScene();
  for (const k in keys) keys[k] = false;
  kickUntil = 0;
  touch.kick = false;
  resetJoy();
}

function toLobby(msg) {
  teardown();
  showView("lobby");
  ui.name.value = loadName();
  lobbyMsg(msg);
  try { history.replaceState(null, "", "/play3d"); } catch (e) { /* ignore */ }
}

function lost(msg) {
  ui.lostText.textContent = msg;
  showOv(ui.ovWait, false);
  showOv(ui.ovGoal, false);
  showOv(ui.ovEnd, false);
  showOv(ui.ovLost, true);
}

function onMsg(m) {
  switch (m.t) {
    case "hello":
      if (typeof m.online === "number") ui.online.textContent = m.online.toLocaleString();
      if (typeof m.games === "number") ui.games.textContent = m.games.toLocaleString();
      break;
    case "wait":
      showWaiting(m.mode || sess.mode, m.code || sess.code);
      break;
    case "start":
      onStart(m);
      break;
    case "s":
      onSnap(m);
      break;
    case "goal":
      onGoal(m);
      break;
    case "end":
      onEnd(m);
      break;
    case "error":
      lost(m.msg || "Error.");
      break;
    default:
      break;
  }
}

function showWaiting(mode, code) {
  showOv(ui.ovWait, true);
  if (mode === "room" && code) {
    ui.waitText.textContent = "Waiting for opponent…";
    ui.waitCode.textContent = code;
    ui.shareLine.textContent = `Share: /play3d?room=${code}`;
  } else {
    ui.waitText.textContent = "Looking for an opponent…";
    ui.waitCode.textContent = "";
    ui.shareLine.textContent = "A CPU joins after 8 seconds if nobody else does.";
  }
  ui.shareLine.hidden = false;
}

function onStart(m) {
  if (!g) return;
  sess.started = true;
  sess.ended = false;
  sess.side = m.side === 1 ? 1 : 0;
  sess.names = Array.isArray(m.names) ? m.names : ["Home", "Away"];
  sess.snaps = [];
  showOv(ui.ovWait, false);
  showOv(ui.ovEnd, false);
  showOv(ui.ovGoal, false);
  const zTop = toZ(m.goalTop ?? 210), zBot = toZ(m.goalBot ?? 390);
  setupMatch(zTop, zBot);
  setNames(
    sess.names[0] + (sess.side === 0 ? " · you" : ""),
    sess.names[1] + (sess.side === 1 ? " · you" : "")
  );
  setScore([0, 0]);
  setClock(m.dur ?? 90);
  g.snapCam = true;
}

function onSnap(m) {
  if (!m.p || !m.b) return;
  sess.snaps.push({ t: performance.now(), p: m.p, b: m.b });
  if (sess.snaps.length > 60) sess.snaps.shift();
  if (m.sc) setScore(m.sc);
  if (typeof m.tm === "number") setClock(m.tm);
}

function onGoal(m) {
  if (m.sc) setScore(m.sc);
  const by = sess.names[m.by] || (m.by === 0 ? "Home" : "Away");
  ui.goalSub.textContent = m.by === sess.side ? `${by} scores. Nice.` : `${by} scores.`;
  showOv(ui.ovGoal, true);
  clearTimeout(goalTimer);
  goalTimer = setTimeout(() => showOv(ui.ovGoal, false), 1400);
}

function onEnd(m) {
  sess.ended = true;
  sess.started = false;
  clearTimeout(goalTimer);
  showOv(ui.ovGoal, false);
  if (m.sc) setScore(m.sc);
  const title = m.winner === sess.side ? "You win" : (m.winner === -1 ? "Draw" : "You lose");
  const reason = { score: "First to five.", time: "Time's up.", forfeit: "Opponent left the match." }[m.reason] || "";
  ui.endTitle.textContent = title;
  ui.endSub.textContent = `${m.sc ? m.sc[0] : 0} – ${m.sc ? m.sc[1] : 0}  ·  ${reason}`;
  showOv(ui.ovEnd, true);
  // Keep the socket until the server closes it after 2 s, then drop it.
}

// ---------- HUD ----------
function setNames(a, b) { ui.nameL.textContent = a; ui.nameR.textContent = b; }
function setScore(sc) { ui.score.textContent = `${sc[0]} – ${sc[1]}`; }
function setClock(t) {
  const v = Math.max(0, Math.ceil(t));
  ui.clock.textContent = `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`;
}

// ---------- three.js scene ----------
function makePitchTexture(renderer) {
  const c = document.createElement("canvas");
  c.width = 1200; c.height = 720;               // 12 px per world unit
  const x = c.getContext("2d");
  const N = 14, sw = 1200 / N;
  for (let i = 0; i < N; i++) {
    x.fillStyle = i % 2 ? "#1d4630" : "#225236";
    x.fillRect(i * sw, 0, sw, 720);
  }
  const pz = (wz) => (wz + 30) * 12;
  x.strokeStyle = "rgba(250,250,250,0.9)";
  x.fillStyle = "rgba(250,250,250,0.9)";
  x.lineWidth = 3;
  x.strokeRect(1.5, 1.5, 1197, 717);
  x.beginPath(); x.moveTo(600, 0); x.lineTo(600, 720); x.stroke();
  x.beginPath(); x.arc(600, 360, 108, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(600, 360, 4.5, 0, Math.PI * 2); x.fill();
  x.strokeRect(0, pz(-18), 192, 432);           // penalty boxes
  x.strokeRect(1008, pz(-18), 192, 432);
  x.strokeRect(0, pz(-8), 60, 192);             // six-yard boxes
  x.strokeRect(1140, pz(-8), 60, 192);
  x.beginPath(); x.arc(132, 360, 4, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(1068, 360, 4, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.arc(132, 360, 108, -0.97, 0.97); x.stroke();          // penalty arcs
  x.beginPath(); x.arc(1068, 360, 108, Math.PI - 0.97, Math.PI + 0.97); x.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

function pentagon(x, cx, cy, r) {
  x.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * 2 * Math.PI / 5;
    const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a);
    if (i) x.lineTo(px, py); else x.moveTo(px, py);
  }
  x.closePath();
  x.fill();
}
function makeBallTexture() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 256;
  const x = c.getContext("2d");
  x.fillStyle = "#f4f4f1";
  x.fillRect(0, 0, 512, 256);
  x.fillStyle = "#1d2230";
  [[64, 64], [192, 40], [320, 80], [448, 60], [120, 170], [256, 140], [392, 180], [64, 220], [448, 220]]
    .forEach(([cx, cy]) => pentagon(x, cx, cy, 30));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function makeBlobTexture() {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 128;
  const x = c.getContext("2d");
  const grd = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(0,0,0,0.85)");
  grd.addColorStop(0.5, "rgba(0,0,0,0.35)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = grd;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
function makeLabel(text, mine) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 64;
  const x = c.getContext("2d");
  x.fillStyle = "rgba(19,23,32,0.8)";
  x.beginPath();
  x.moveTo(30, 6); x.lineTo(226, 6); x.quadraticCurveTo(250, 6, 250, 30);
  x.lineTo(250, 34); x.quadraticCurveTo(250, 58, 226, 58); x.lineTo(30, 58);
  x.quadraticCurveTo(6, 58, 6, 34); x.lineTo(6, 30); x.quadraticCurveTo(6, 6, 30, 6);
  x.closePath(); x.fill();
  x.font = "700 28px system-ui, sans-serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillStyle = mine ? "#FFCD57" : "#FAFAFA";
  x.fillText(String(text).slice(0, 16), 128, 33);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, sizeAttenuation: false }));
  sp.scale.set(0.16, 0.04, 1);
  return sp;
}
function makePlayer(i, name, mine) {
  const color = i === 0 ? HOME : AWAY;
  const grp = new THREE.Group();
  const jersey = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xe8c3a0, roughness: 0.7 });
  const trim = new THREE.MeshStandardMaterial({ color: 0xf4f4f1, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.0, 1.4, 6, 12), jersey);
  body.position.y = 1.7;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 12), skin);
  head.position.y = 3.95;
  head.castShadow = true;
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.12), trim); // front stripe shows facing
  chest.position.set(0, 2.2, 1.0);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.7, 2.3, 48),
    new THREE.MeshBasicMaterial({ color: 0xFFCD57, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  ring.visible = mine;
  const label = makeLabel(name, mine);
  label.position.y = 6.0;
  grp.add(body, head, chest, ring, label);
  grp.position.set(toX(i === 0 ? 250 : 750), 0, 0);
  const ang = i === 0 ? Math.PI / 2 : -Math.PI / 2;   // face the goal each side attacks
  grp.rotation.y = ang;
  return { grp, body, ring, ang, target: ang, phase: 0 };
}

function buildGoal(sign, zTop, zBot) {
  const grp = new THREE.Group();
  const zc = (zTop + zBot) / 2, zw = zBot - zTop;
  const depth = 3.2, h = 4.5;
  const X = sign * 50;
  const postMat = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.4, metalness: 0.1 });
  const addBox = (w, hh, d, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), postMat);
    m.position.set(x, y, z);
    m.castShadow = true;
    grp.add(m);
  };
  addBox(0.4, h, 0.4, X, h / 2, zTop);
  addBox(0.4, h, 0.4, X, h / 2, zBot);
  addBox(0.4, 0.4, zw + 0.4, X, h, zc);
  addBox(depth, 0.4, 0.4, X + sign * depth / 2, h, zTop);
  addBox(depth, 0.4, 0.4, X + sign * depth / 2, h, zBot);
  addBox(0.4, 0.4, zw + 0.4, X + sign * depth, h, zc);
  addBox(0.4, h, 0.4, X + sign * depth, h / 2, zTop);
  addBox(0.4, h, 0.4, X + sign * depth, h / 2, zBot);
  const pos = new THREE.Vector3(X + sign * depth / 2, h / 2, zc);
  const net = new THREE.Mesh(
    new THREE.BoxGeometry(depth, h, zw),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide })
  );
  net.position.copy(pos);
  const wire = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.BoxGeometry(depth, h, zw, 8, 6, 12)),
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false })
  );
  wire.position.copy(pos);
  grp.add(net, wire);
  return grp;
}

function buildScene() {
  disposeScene();
  const stage = ui.stage;
  const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(BG, 1);
  stage.insertBefore(renderer.domElement, stage.firstChild);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 120, 260);

  // Floodlight feel: cool hemisphere fill, warm key light with shadows, gold rim.
  scene.add(new THREE.HemisphereLight(0x8fa6d4, 0x14201a, 0.9));
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
  sun.position.set(-30, 70, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 50, bottom: -50, near: 10, far: 200 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  const rim = new THREE.DirectionalLight(0xFFCD57, 0.7);
  rim.position.set(60, 25, -45);
  scene.add(rim);

  // Pitch + surround.
  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 60),
    new THREE.MeshStandardMaterial({ map: makePitchTexture(renderer), roughness: 0.9, metalness: 0 })
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.receiveShadow = true;
  scene.add(pitch);
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), new THREE.MeshStandardMaterial({ color: 0x1B212C, roughness: 1 }));
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -0.05;
  apron.receiveShadow = true;
  scene.add(apron);

  // Floodlight pylons.
  const pylonMat = new THREE.MeshStandardMaterial({ color: 0x2a3142, roughness: 0.7 });
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff3c8, emissive: 0xfff3c8, emissiveIntensity: 1.2 });
  for (const [px, pz] of [[-64, -40], [64, -40], [-64, 40], [64, 40]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 24, 8), pylonMat);
    pole.position.set(px, 12, pz);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(5, 1.6, 2.4), lampMat);
    lamp.position.set(px, 24.5, pz);
    scene.add(pole, lamp);
  }

  // Ball + soft blob shadow.
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(1, 28, 20),
    new THREE.MeshStandardMaterial({ map: makeBallTexture(), roughness: 0.45, metalness: 0 })
  );
  ball.castShadow = true;
  ball.position.set(0, 1, 0);
  const ballShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 4.2),
    new THREE.MeshBasicMaterial({ map: makeBlobTexture(), transparent: true, depthWrite: false, opacity: 0.6 })
  );
  ballShadow.rotation.x = -Math.PI / 2;
  ballShadow.position.y = 0.03;
  scene.add(ball, ballShadow);

  const camera = new THREE.PerspectiveCamera(50, w / h, 0.5, 400);
  g = {
    renderer, scene, camera, ball, ballShadow,
    players: [], goals: null,
    camPos: new THREE.Vector3(-70, 36, 70),
    camLook: new THREE.Vector3(0, 0, 0),
    camTgtPos: new THREE.Vector3(),
    camTgtLook: new THREE.Vector3(),
    snapCam: false, idleT: 0, ballPrev: null,
    last: performance.now(), raf: 0, ro: null,
  };
  g.ro = new ResizeObserver(resize);
  g.ro.observe(stage);
  g.raf = requestAnimationFrame(frame);
}

function setupMatch(zTop, zBot) {
  if (!g) return;
  for (const p of g.players) g.scene.remove(p.grp);
  if (g.goals) g.scene.remove(g.goals);
  g.goals = new THREE.Group();
  g.goals.add(buildGoal(-1, zTop, zBot), buildGoal(1, zTop, zBot));
  g.scene.add(g.goals);
  g.players = [];
  for (let i = 0; i < 2; i++) {
    const p = makePlayer(i, sess.names[i] || (i === 0 ? "Home" : "Away"), i === sess.side);
    g.players.push(p);
    g.scene.add(p.grp);
  }
  g.ball.position.set(0, 1, 0);
  g.ballShadow.position.set(0, 0.03, 0);
  g.ballPrev = null;
}

function disposeScene() {
  if (!g) return;
  cancelAnimationFrame(g.raf);
  if (g.ro) g.ro.disconnect();
  g.scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of mats) {
      if (m.map) m.map.dispose();
      m.dispose();
    }
  });
  g.renderer.dispose();
  if (g.renderer.forceContextLoss) g.renderer.forceContextLoss();
  g.renderer.domElement.remove();
  g = null;
}

function resize() {
  if (!g) return;
  const w = ui.stage.clientWidth, h = ui.stage.clientHeight;
  if (!w || !h) return;
  g.renderer.setSize(w, h, false);
  g.camera.aspect = w / h;
  g.camera.updateProjectionMatrix();
}

// Newest-to-oldest bracket search: returns the two snapshots around render time rt.
function sample(rt) {
  const S = sess.snaps, n = S.length;
  if (!n) return null;
  if (rt <= S[0].t) return { a: S[0], b: S[0], k: 0 };
  for (let i = n - 1; i >= 1; i--) {
    if (S[i - 1].t <= rt) {
      const a = S[i - 1], b = S[i];
      const span = b.t - a.t;
      return { a, b, k: span > 0 ? clamp((rt - a.t) / span, 0, 1) : 1 };
    }
  }
  return { a: S[0], b: S[0], k: 0 };
}

function applyState(s, dt, now) {
  const { a, b, k } = s;
  for (let i = 0; i < 2; i++) {
    const P = g.players[i];
    const pa = a.p[i], pb = b.p[i];
    const sx = lerp(pa[0], pb[0], k), sy = lerp(pa[1], pb[1], k);
    const vx = (pb[0] - pa[0]) * 0.1, vz = (pb[1] - pa[1]) * 0.1;
    const moving = Math.hypot(vx, vz) > 0.01;
    if (moving) P.target = Math.atan2(vx, vz);
    P.ang += wrapAngle(P.target - P.ang) * Math.min(1, dt * 10);
    P.grp.position.set(toX(sx), 0, toZ(sy));
    P.grp.rotation.y = P.ang;
    P.phase += dt * (moving ? 13 : 0);
    P.body.position.y = 1.7 + (moving ? Math.abs(Math.sin(P.phase)) * 0.14 : 0);
    if (P.ring.visible) P.ring.material.opacity = 0.6 + 0.35 * Math.sin(now / 160);
  }
  const wx = toX(lerp(a.b[0], b.b[0], k));
  const wz = toZ(lerp(a.b[1], b.b[1], k));
  if (g.ballPrev) {
    // Roll: rotate about the axis perpendicular to travel, by distance / radius (radius 1).
    const dx = wx - g.ballPrev.x, dz = wz - g.ballPrev.z;
    const d = Math.hypot(dx, dz);
    if (d > 1e-4) g.ball.rotateOnWorldAxis(new THREE.Vector3(dz / d, 0, -dx / d), d);
  }
  g.ballPrev = { x: wx, z: wz };
  g.ball.position.set(wx, 1, wz);
  g.ballShadow.position.set(wx, 0.03, wz);
}

function updateCamera(dt) {
  if (sess.snaps.length && g.players.length) {
    // Broadcast cam: behind and above my player, looking toward the goal I attack.
    const att = sess.side === 0 ? 1 : -1;
    const me = g.players[sess.side].grp.position;
    const bp = g.ball.position;
    g.camTgtPos.set(me.x - att * 19, 10, me.z);
    g.camTgtLook.set(lerp(me.x, bp.x, 0.35) + att * 9, 1.5, lerp(me.z, bp.z, 0.35));
  } else {
    // Idle orbit before the match starts.
    const a = g.idleT * 0.12;
    g.camTgtPos.set(Math.sin(a) * 84, 38, Math.cos(a) * 84);
    g.camTgtLook.set(0, 0, 0);
  }
  if (g.snapCam) {
    g.camPos.copy(g.camTgtPos);
    g.camLook.copy(g.camTgtLook);
    g.snapCam = false;
  } else {
    const k = 1 - Math.exp(-dt * (sess.snaps.length ? 5 : 1.5));
    g.camPos.lerp(g.camTgtPos, k);
    g.camLook.lerp(g.camTgtLook, k);
  }
  g.camera.position.copy(g.camPos);
  g.camera.lookAt(g.camLook);
}

function frame(now) {
  if (!g) return;
  g.raf = requestAnimationFrame(frame);
  const dt = clamp((now - g.last) / 1000, 0, 0.1);
  g.last = now;
  g.idleT += dt;
  if (g.players.length && sess.snaps.length) {
    const s = sample(now - RENDER_DELAY);
    if (s) applyState(s, dt, now);
  }
  updateCamera(dt);
  g.renderer.render(g.scene, g.camera);
}

// ---------- start ----------
// Open the game view straight away when a room code is in the URL.
const roomParam = normCode(new URLSearchParams(location.search).get("room") || "");
if (roomParam.length === 4) {
  startSession("room", roomParam);
} else {
  showView("lobby");
}
