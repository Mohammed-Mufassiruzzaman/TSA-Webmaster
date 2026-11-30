/* pitchlab · Breakaway 1v1 client.
   The server is authoritative. This file sends input, buffers snapshots, interpolates and draws. */
(() => {
  "use strict";

  const W = 1000;
  const H = 600;
  const MATCH_SECS = 90;
  const GOAL_TOP = 210;
  const GOAL_BOT = 390;
  const R_PLAYER = 18;
  const R_BALL = 10;
  const RENDER_DELAY = 100; // ms behind the newest snapshot
  const SEND_MS = 33; // about 30 Hz input
  const MAX_SNAPS = 60;
  const GOAL_FLASH_MS = 1400;
  const ROOM_RE = /^[A-Z0-9]{4}$/;
  const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const LEFT_KEYS = ["ArrowLeft", "KeyA"];
  const RIGHT_KEYS = ["ArrowRight", "KeyD"];
  const UP_KEYS = ["ArrowUp", "KeyW"];
  const DOWN_KEYS = ["ArrowDown", "KeyS"];
  const KICK_KEYS = ["Space", "KeyK"];
  const MOVE_KEYS = new Set([...LEFT_KEYS, ...RIGHT_KEYS, ...UP_KEYS, ...DOWN_KEYS]);
  const PITCH_A = "#17322f";
  const PITCH_B = "#1b3a36";

  const $ = (id) => document.getElementById(id);
  const el = {
    name: $("name"),
    joinCode: $("joinCode"),
    lobby: $("lobby"),
    lobbyMsg: $("lobbyMsg"),
    btnQuick: $("btnQuick"),
    btnBot: $("btnBot"),
    btnCreate: $("btnCreate"),
    btnJoin: $("btnJoin"),
    online: $("online"),
    games: $("games"),
    game: $("game"),
    canvas: $("pitch"),
    nmHome: $("nmHome"),
    nmAway: $("nmAway"),
    scHome: $("scHome"),
    scAway: $("scAway"),
    clock: $("clock"),
    ovWait: $("ovWait"),
    waitTitle: $("waitTitle"),
    waitInfo: $("waitInfo"),
    btnCopy: $("btnCopy"),
    btnCancel: $("btnCancel"),
    ovGoal: $("ovGoal"),
    goalBy: $("goalBy"),
    ovEnd: $("ovEnd"),
    endTitle: $("endTitle"),
    endSub: $("endSub"),
    btnAgain: $("btnAgain"),
    btnBack: $("btnBack"),
    btnLeave: $("btnLeave"),
    touch: $("touch"),
    joy: $("joy"),
    knob: $("knob"),
    kick: $("kick"),
  };
  const ctx = el.canvas.getContext("2d");

  const store = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        /* storage blocked: the name just is not remembered */
      }
    },
  };

  function cssVar(name, fallback) {
    try {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
    } catch (e) {
      return fallback;
    }
  }
  const COLORS = [cssVar("--home", "#FFCD57"), cssVar("--away", "#5AB0FF")];
  const TEXT_HI = cssVar("--text-hi", "#FAFAFA");

  const isTouch = (() => {
    try {
      return (
        "ontouchstart" in window ||
        (navigator.maxTouchPoints || 0) > 0 ||
        window.matchMedia("(pointer: coarse)").matches
      );
    } catch (e) {
      return false;
    }
  })();

  const state = {
    view: "lobby", // lobby | wait | play | end
    ws: null,
    side: 0,
    names: ["Home", "Away"],
    snaps: [],
    score: [0, 0],
    clock: MATCH_SECS,
    last: null,
    code: "",
    keys: new Set(),
    kickPulse: false,
    touchKick: false,
    joy: { x: 0, y: 0, active: false },
    goalTimer: 0,
    pendingRoom: "",
  };

  // ---------------------------------------------------------------- views

  function setView(view) {
    state.view = view;
    el.lobby.hidden = view !== "lobby";
    el.game.hidden = view === "lobby";
    el.ovWait.hidden = view !== "wait";
    el.ovEnd.hidden = view !== "end";
    if (view !== "play") el.ovGoal.hidden = true;
    el.touch.classList.toggle("on", isTouch && view === "play");
  }

  function showLobby(msg) {
    closeSocket();
    state.keys.clear();
    state.kickPulse = false;
    state.touchKick = false;
    resetJoy();
    setView("lobby");
    el.lobbyMsg.textContent = msg || "";
  }

  function setWait(title, code, note) {
    el.waitTitle.textContent = title;
    el.waitInfo.textContent = code ? `Room code ${code}. Share this link: /play?room=${code}` : note || "";
    el.btnCopy.hidden = !code;
  }

  function setCounts(online, games) {
    if (typeof online === "number") el.online.textContent = online.toLocaleString();
    if (typeof games === "number") el.games.textContent = games.toLocaleString();
  }

  function fmtClock(t) {
    const s = Math.max(0, Math.ceil(t));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  function updateScoreDom() {
    el.scHome.textContent = String(state.score[0]);
    el.scAway.textContent = String(state.score[1]);
    el.clock.textContent = fmtClock(state.clock);
  }

  // ---------------------------------------------------------------- socket

  function closeSocket() {
    const ws = state.ws;
    state.ws = null;
    if (!ws) return;
    ws.onmessage = null;
    ws.onclose = null;
    try {
      ws.close();
    } catch (e) {
      /* already closed */
    }
  }

  function connect(query) {
    const proto = location.protocol === "https:" ? "wss" : "ws";
    let ws;
    try {
      ws = new WebSocket(`${proto}://${location.host}/ws?${new URLSearchParams(query).toString()}`);
    } catch (e) {
      showLobby("Could not open a connection.");
      return;
    }
    state.ws = ws;
    ws.onmessage = (ev) => {
      if (state.ws === ws) onMessage(ev.data);
    };
    ws.onclose = () => {
      if (state.ws !== ws) return;
      state.ws = null;
      if (state.view === "wait" || state.view === "play") showLobby("Connection lost. Try again.");
    };
  }

  function onMessage(raw) {
    let m;
    try {
      m = JSON.parse(raw);
    } catch (e) {
      return;
    }
    if (!m || typeof m !== "object") return;
    switch (m.t) {
      case "hello":
        setCounts(m.online, m.games);
        break;
      case "wait":
        if (state.view !== "wait") break;
        if (m.mode === "room") setWait("Waiting for opponent…", m.code || state.code);
        else setWait("Searching for opponent…", "", "No one around? A bot joins after 8 seconds.");
        break;
      case "start":
        beginMatch(m);
        break;
      case "s":
        pushSnap(m);
        break;
      case "goal":
        onGoal(m);
        break;
      case "end":
        onEnd(m);
        break;
      case "error":
        showLobby(String(m.msg || "Something went wrong."));
        break;
      default:
        break;
    }
  }

  // ---------------------------------------------------------------- match flow

  function nameValue() {
    return (el.name.value || "").replace(/[^A-Za-z0-9 _-]/g, "").slice(0, 16).trim();
  }

  function makeCode() {
    let code = "";
    for (let i = 0; i < 4; i++) code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return code;
  }

  function startMode(mode, code) {
    closeSocket();
    store.set("pl_name", (el.name.value || "").trim().slice(0, 16));
    const name = nameValue() || "Player";
    state.last = { mode, code: code || "" };
    state.code = code || "";
    state.snaps = [];
    state.keys.clear();
    state.kickPulse = false;
    state.touchKick = false;
    resetJoy();
    el.lobbyMsg.textContent = "";
    setWait(mode === "room" ? "Waiting for opponent…" : "Connecting…", code || "");
    setView("wait");

    const query = { mode, name };
    if (code) query.code = code;
    connect(query);
  }

  function joinRoom(raw) {
    const code = String(raw || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 4);
    if (!ROOM_RE.test(code)) {
      showLobby("Room codes are 4 letters or digits.");
      return;
    }
    el.joinCode.value = code;
    startMode("room", code);
  }

  function beginMatch(m) {
    state.side = m.side === 1 ? 1 : 0;
    const names = Array.isArray(m.names) ? m.names : [];
    state.names = [String(names[0] || "Home").slice(0, 16), String(names[1] || "Away").slice(0, 16)];
    state.snaps = [];
    state.score = [0, 0];
    state.clock = Number(m.dur) || MATCH_SECS;
    el.nmHome.textContent = state.names[0] + (state.side === 0 ? " (you)" : "");
    el.nmAway.textContent = state.names[1] + (state.side === 1 ? " (you)" : "");
    updateScoreDom();
    setView("play");
  }

  function pushSnap(m) {
    if (!Array.isArray(m.p) || m.p.length < 2 || !Array.isArray(m.b)) return;
    state.snaps.push({ t: performance.now(), p: m.p, b: m.b });
    if (state.snaps.length > MAX_SNAPS) state.snaps.splice(0, state.snaps.length - MAX_SNAPS);
    if (Array.isArray(m.sc)) state.score = [m.sc[0] | 0, m.sc[1] | 0];
    if (typeof m.tm === "number") state.clock = m.tm;
    if (state.view === "play") updateScoreDom();
  }

  function onGoal(m) {
    const by = m.by === 1 ? 1 : 0;
    if (Array.isArray(m.sc)) state.score = [m.sc[0] | 0, m.sc[1] | 0];
    updateScoreDom();
    el.goalBy.textContent = by === state.side ? "You score" : `${state.names[by]} scores`;
    el.ovGoal.hidden = false;
    clearTimeout(state.goalTimer);
    state.goalTimer = setTimeout(() => {
      el.ovGoal.hidden = true;
    }, GOAL_FLASH_MS);
  }

  function onEnd(m) {
    if (Array.isArray(m.sc)) state.score = [m.sc[0] | 0, m.sc[1] | 0];
    updateScoreDom();
    let title;
    if (m.winner === -1) title = "Draw";
    else if (m.winner === state.side) title = "You win";
    else title = "You lose";
    const reasons = {
      score: "First to five.",
      time: "Ninety seconds are up.",
      forfeit: "Your opponent left the match.",
    };
    el.endTitle.textContent = title;
    el.endSub.textContent =
      `${state.names[0]} ${state.score[0]} – ${state.score[1]} ${state.names[1]}. ${reasons[m.reason] || ""}`.trim();
    setView("end");
  }

  // ---------------------------------------------------------------- input

  function resetJoy() {
    state.joy.active = false;
    state.joy.x = 0;
    state.joy.y = 0;
    el.knob.style.transform = "";
  }

  function keyDown(codes) {
    return codes.some((c) => state.keys.has(c));
  }

  function currentInput() {
    let x = (keyDown(RIGHT_KEYS) ? 1 : 0) - (keyDown(LEFT_KEYS) ? 1 : 0);
    let y = (keyDown(DOWN_KEYS) ? 1 : 0) - (keyDown(UP_KEYS) ? 1 : 0);
    if (state.joy.active) {
      x = state.joy.x;
      y = state.joy.y;
    }
    const k = keyDown(KICK_KEYS) || state.touchKick || state.kickPulse;
    state.kickPulse = false;
    return { x, y, k };
  }

  setInterval(() => {
    const ws = state.ws;
    if (!ws || ws.readyState !== 1 || state.view !== "play") return;
    const i = currentInput();
    try {
      ws.send(JSON.stringify({ t: "in", x: Math.round(i.x * 100) / 100, y: Math.round(i.y * 100) / 100, k: i.k }));
    } catch (e) {
      /* socket closing; the close handler takes over */
    }
  }, SEND_MS);

  function isTyping(e) {
    const t = e.target;
    return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
  }

  window.addEventListener("keydown", (e) => {
    if (isTyping(e) || state.view !== "play") return;
    if (MOVE_KEYS.has(e.code) || KICK_KEYS.includes(e.code)) e.preventDefault();
    if (KICK_KEYS.includes(e.code) && !e.repeat) state.kickPulse = true;
    state.keys.add(e.code);
  });

  window.addEventListener("keyup", (e) => {
    state.keys.delete(e.code);
  });

  function clearHeldInput() {
    state.keys.clear();
    state.touchKick = false;
    resetJoy();
  }
  window.addEventListener("blur", clearHeldInput);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearHeldInput();
  });
  window.addEventListener("pagehide", closeSocket);

  function joyFromEvent(e) {
    const r = el.joy.getBoundingClientRect();
    const half = r.width / 2 || 1;
    let dx = (e.clientX - (r.left + half)) / half;
    let dy = (e.clientY - (r.top + r.height / 2)) / half;
    const mag = Math.hypot(dx, dy);
    if (mag > 1) {
      dx /= mag;
      dy /= mag;
    }
    if (Math.hypot(dx, dy) < 0.12) {
      dx = 0;
      dy = 0;
    }
    state.joy.x = dx;
    state.joy.y = dy;
    el.knob.style.transform = `translate(calc(-50% + ${(dx * 40).toFixed(1)}px), calc(-50% + ${(dy * 40).toFixed(1)}px))`;
  }

  el.joy.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    state.joy.active = true;
    try {
      el.joy.setPointerCapture(e.pointerId);
    } catch (err) {
      /* capture not supported */
    }
    joyFromEvent(e);
  });
  el.joy.addEventListener("pointermove", (e) => {
    if (state.joy.active) joyFromEvent(e);
  });
  const joyEnd = () => resetJoy();
  el.joy.addEventListener("pointerup", joyEnd);
  el.joy.addEventListener("pointercancel", joyEnd);
  el.joy.addEventListener("lostpointercapture", joyEnd);

  el.kick.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    state.touchKick = true;
    state.kickPulse = true;
    try {
      el.kick.setPointerCapture(e.pointerId);
    } catch (err) {
      /* capture not supported */
    }
  });
  const kickEnd = () => {
    state.touchKick = false;
  };
  el.kick.addEventListener("pointerup", kickEnd);
  el.kick.addEventListener("pointercancel", kickEnd);
  el.kick.addEventListener("lostpointercapture", kickEnd);

  // ---------------------------------------------------------------- rendering

  function lerpPair(a, b, f) {
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }

  // Positions at (now - RENDER_DELAY), interpolated between the two snapshots around it.
  function sample(now) {
    const buf = state.snaps;
    if (!buf.length) return null;
    const rt = now - RENDER_DELAY;
    if (rt <= buf[0].t) return buf[0];
    const last = buf[buf.length - 1];
    if (rt >= last.t) return last;
    let i = buf.length - 2;
    while (i > 0 && buf[i].t > rt) i--;
    const a = buf[i];
    const b = buf[i + 1];
    const f = b.t > a.t ? (rt - a.t) / (b.t - a.t) : 0;
    return {
      p: [lerpPair(a.p[0], b.p[0], f), lerpPair(a.p[1], b.p[1], f)],
      b: lerpPair(a.b, b.b, f),
    };
  }

  function drawPitch() {
    const stripes = 10;
    const sw = W / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 ? PITCH_A : PITCH_B;
      ctx.fillRect(i * sw, 0, sw + 1, H);
    }

    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 3;

    // touchlines and goal lines, with the goal mouths left open
    ctx.beginPath();
    ctx.moveTo(0, GOAL_TOP);
    ctx.lineTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, GOAL_TOP);
    ctx.moveTo(W, GOAL_BOT);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.lineTo(0, GOAL_BOT);
    ctx.stroke();

    // halfway line and centre circle
    ctx.beginPath();
    ctx.moveTo(W / 2, 0);
    ctx.lineTo(W / 2, H);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 70, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 4, 0, Math.PI * 2);
    ctx.fill();

    // penalty areas
    ctx.strokeRect(0, 150, 150, 300);
    ctx.strokeRect(W - 150, 150, 150, 300);

    // goal nets and posts
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(0, GOAL_TOP, 12, GOAL_BOT - GOAL_TOP);
    ctx.fillRect(W - 12, GOAL_TOP, 12, GOAL_BOT - GOAL_TOP);
    ctx.strokeStyle = TEXT_HI;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, GOAL_TOP);
    ctx.lineTo(12, GOAL_TOP);
    ctx.lineTo(12, GOAL_BOT);
    ctx.lineTo(0, GOAL_BOT);
    ctx.moveTo(W, GOAL_TOP);
    ctx.lineTo(W - 12, GOAL_TOP);
    ctx.lineTo(W - 12, GOAL_BOT);
    ctx.lineTo(W, GOAL_BOT);
    ctx.stroke();
  }

  function drawPlayer(x, y, color, ring, name) {
    ctx.beginPath();
    ctx.arc(x, y, R_PLAYER, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(0,0,0,0.45)";
    ctx.stroke();

    if (ring) {
      ctx.beginPath();
      ctx.arc(x, y, R_PLAYER + 6, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = TEXT_HI;
      ctx.stroke();
    }

    ctx.font = "700 15px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    const ly = Math.max(16, y - R_PLAYER - 10);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(19,23,32,0.85)";
    const hw = ctx.measureText(name).width / 2 + 4;
    const lx = Math.min(Math.max(x, hw), W - hw);
    ctx.strokeText(name, lx, ly);
    ctx.fillStyle = TEXT_HI;
    ctx.fillText(name, lx, ly);
  }

  function drawBall(x, y) {
    ctx.beginPath();
    ctx.arc(x, y, R_BALL, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.stroke();
  }

  function frame() {
    requestAnimationFrame(frame);
    if (state.view === "lobby") return;
    drawPitch();
    const s = sample(performance.now());
    if (!s) return;
    for (let i = 0; i < 2; i++) {
      drawPlayer(s.p[i][0], s.p[i][1], COLORS[i], i === state.side, state.names[i]);
    }
    drawBall(s.b[0], s.b[1]);
  }

  // ---------------------------------------------------------------- lobby

  async function pollStats() {
    try {
      const r = await fetch("/api/stats", { cache: "no-store" });
      if (!r.ok) return;
      const j = await r.json();
      setCounts(j.online, j.games);
    } catch (e) {
      /* offline: keep the last numbers */
    }
  }

  function tryPendingRoom() {
    if (state.pendingRoom && nameValue()) {
      const code = state.pendingRoom;
      state.pendingRoom = "";
      joinRoom(code);
    }
  }

  el.btnQuick.addEventListener("click", () => startMode("quick"));
  el.btnBot.addEventListener("click", () => startMode("bot"));
  el.btnCreate.addEventListener("click", () => startMode("room", makeCode()));
  el.btnJoin.addEventListener("click", () => joinRoom(el.joinCode.value));
  el.joinCode.addEventListener("keydown", (e) => {
    if (e.key === "Enter") joinRoom(el.joinCode.value);
  });
  el.name.addEventListener("change", () => {
    store.set("pl_name", el.name.value.trim().slice(0, 16));
    tryPendingRoom();
  });
  el.name.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      store.set("pl_name", el.name.value.trim().slice(0, 16));
      tryPendingRoom();
    }
  });

  el.btnCancel.addEventListener("click", () => showLobby(""));
  el.btnLeave.addEventListener("click", () => showLobby(""));
  el.btnBack.addEventListener("click", () => showLobby(""));
  el.btnAgain.addEventListener("click", () => {
    const last = state.last || { mode: "quick", code: "" };
    if (last.mode === "room") startMode("room", makeCode());
    else startMode(last.mode);
  });
  el.btnCopy.addEventListener("click", async () => {
    const url = `${location.origin}/play?room=${state.code}`;
    try {
      await navigator.clipboard.writeText(url);
      el.waitInfo.textContent = "Link copied. Waiting for your opponent…";
    } catch (e) {
      el.waitInfo.textContent = `Share this link: ${url}`;
    }
  });

  // ---------------------------------------------------------------- init

  el.name.value = store.get("pl_name") || "";
  setView("lobby");
  setCounts(undefined, undefined);
  pollStats();
  setInterval(pollStats, 5000);
  requestAnimationFrame(frame);

  const roomParam = (new URLSearchParams(location.search).get("room") || "").toUpperCase();
  if (ROOM_RE.test(roomParam)) {
    el.joinCode.value = roomParam;
    if (nameValue()) {
      joinRoom(roomParam);
    } else {
      state.pendingRoom = roomParam;
      el.lobbyMsg.textContent = `Enter a name to join room ${roomParam}.`;
      el.name.focus();
    }
  }
})();
