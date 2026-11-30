/* Take-On lobby (/play). Plain browser JS, no dependencies.
 * Chat and stats come from the lobby websocket; counts also poll /api/stats every 5 s.
 * Every piece of server text is written with textContent, never innerHTML.
 */
(function () {
  'use strict';

  var CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  var DEFAULT_ELO = 1200;
  var MAX_MSGS = 100;

  var state = {
    name: 'Player',
    opp: 'online',
    size: 2,
    view: '2d',
    room: ''
  };

  var ws = null;
  var wsGen = 0;
  var backoff = 1000;
  var retryTimer = null;
  var lastSent = 0;
  var statsTimer = null;
  var leadersTimer = null;

  function $(id) { return document.getElementById(id); }

  // ---- storage (per-viewer conveniences only; every access guarded) ----
  function load(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function save(key, val) {
    try { window.localStorage.setItem(key, val); } catch (e) { /* private mode */ }
  }

  function cleanName(s) {
    return String(s || '').replace(/[^A-Za-z0-9 _-]/g, '').slice(0, 16).trim();
  }

  function newCode() {
    var out = '';
    for (var i = 0; i < 4; i++) {
      out += CODE_CHARS.charAt(Math.floor(Math.random() * CODE_CHARS.length));
    }
    return out;
  }

  function initState() {
    var name = cleanName(load('pl_name'));
    state.name = name || 'Player';

    var opp = load('pl_lobby_opp');
    if (opp === 'cpu' || opp === 'online' || opp === 'room') state.opp = opp;

    var size = parseInt(load('pl_lobby_size'), 10);
    if (size === 1 || size === 2 || size === 3) state.size = size;

    var view = PLQ('view') || load('pl_lobby_view');
    state.view = view === '3d' ? '3d' : '2d';

    var room = (load('pl_lobby_room') || '').toUpperCase();
    state.room = /^[A-Z0-9]{4}$/.test(room) ? room : newCode();
    save('pl_lobby_room', state.room);
  }

  function PLQ(k) {
    try { return new URLSearchParams(window.location.search).get(k); } catch (e) { return null; }
  }

  // ---- links ----
  function gameUrl(mode, extra) {
    var q = 'mode=' + mode;
    if (extra) q += '&' + extra;
    q += '&view=' + state.view;
    return '/game?' + q;
  }

  function inviteUrl() {
    return gameUrl('room', 'size=' + state.size + '&code=' + state.room);
  }

  function fullUrl(path) {
    return window.location.origin + path;
  }

  // ---- render ----
  function setPressed(selector, attr, value) {
    var btns = document.querySelectorAll(selector);
    for (var i = 0; i < btns.length; i++) {
      var on = String(btns[i].getAttribute(attr)) === String(value);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function render() {
    setPressed('[data-opp]', 'data-opp', state.opp);
    setPressed('[data-size]', 'data-size', state.size);
    setPressed('[data-view]', 'data-view', state.view);

    var s = state.size;
    var hint = $('hint');
    var primary = $('primary');
    var label;
    var href;

    if (state.opp === 'cpu') {
      hint.textContent = 'Co-op against bots. Unranked, and it starts right away.';
      label = 'Play CPU';
      href = gameUrl('cpu', 'size=' + s);
    } else if (state.opp === 'room') {
      hint.textContent = 'Send your friend the link. The host can start early and bots fill any open seat.';
      label = 'Create room';
      href = gameUrl('room', 'size=' + s + '&code=' + state.room);
    } else {
      hint.textContent = 'Ranked on the ' + s + 's ladder. The matchmaker fills the open seats.';
      label = 'Find ' + s + 's';
      href = gameUrl('queue', 'size=' + s);
    }
    primary.textContent = label;
    primary.setAttribute('href', href);

    // Side links that carry the view
    var games = document.querySelectorAll('[data-game]');
    for (var i = 0; i < games.length; i++) {
      games[i].setAttribute('href', gameUrl(games[i].getAttribute('data-game')));
    }

    // Invite card
    $('code').textContent = state.room;
    $('link').value = fullUrl(inviteUrl());

    // Your team
    var initial = state.name.charAt(0).toUpperCase() || 'P';
    $('avatar').textContent = initial;
    if ($('name').value !== state.name) $('name').value = state.name;
    showElo();
  }

  var leaders = null; // [{name, elo}] once loaded

  function showElo() {
    var elo = DEFAULT_ELO;
    if (leaders) {
      var me = state.name.toLowerCase();
      for (var i = 0; i < leaders.length; i++) {
        if (String(leaders[i].name).toLowerCase() === me) {
          elo = Number(leaders[i].elo) || DEFAULT_ELO;
          break;
        }
      }
    }
    var box = $('elo');
    box.textContent = '';
    box.appendChild(document.createTextNode('Elo '));
    var b = document.createElement('b');
    b.textContent = String(elo);
    box.appendChild(b);
  }

  // ---- stats ----
  function showStats(j) {
    if (!j) return;
    if (j.online != null) $('st-online').textContent = Number(j.online).toLocaleString('en-US');
    if (j.games != null) $('st-games').textContent = Number(j.games).toLocaleString('en-US');
    if (j.queue) {
      $('st-q').textContent = '1s ' + (j.queue['1'] || 0) + ' · 2s ' + (j.queue['2'] || 0) + ' · 3s ' + (j.queue['3'] || 0);
    }
  }

  function pollStats() {
    try {
      fetch('/api/stats', { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('status'); return r.json(); })
        .then(showStats)
        .catch(function () { /* keep last values */ });
    } catch (e) { /* ignore */ }
  }

  // ---- rankings ----
  function loadLeaders() {
    try {
      fetch('/api/leaders', { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('status'); return r.json(); })
        .then(function (arr) {
          leaders = Array.isArray(arr) ? arr.slice(0, 20) : [];
          renderLeaders();
          showElo();
        })
        .catch(function () {
          leaders = leaders || null;
          $('leaders-note').textContent = 'Rankings are not available right now.';
        });
    } catch (e) { /* ignore */ }
  }

  function renderLeaders() {
    var ol = $('leaders');
    ol.textContent = '';
    if (!leaders || !leaders.length) {
      var empty = document.createElement('li');
      empty.textContent = 'No ranked matches yet.';
      empty.style.gridTemplateColumns = '1fr';
      ol.appendChild(empty);
      return;
    }
    var me = state.name.toLowerCase();
    leaders.forEach(function (p, i) {
      var li = document.createElement('li');
      if (String(p.name).toLowerCase() === me) li.className = 'me';
      var rk = document.createElement('span');
      rk.className = 'rk';
      rk.textContent = String(i + 1);
      var nm = document.createElement('span');
      nm.className = 'nm';
      nm.textContent = String(p.name);
      var el = document.createElement('span');
      el.className = 'el';
      el.textContent = String(p.elo);
      li.appendChild(rk);
      li.appendChild(nm);
      li.appendChild(el);
      ol.appendChild(li);
    });
  }

  // ---- tabs ----
  function selectTab(which) {
    var chat = which !== 'rankings';
    $('tab-chat').setAttribute('aria-selected', chat ? 'true' : 'false');
    $('tab-ranks').setAttribute('aria-selected', chat ? 'false' : 'true');
    $('panel-chat').hidden = !chat;
    $('panel-ranks').hidden = chat;
    if (!chat) loadLeaders();
  }

  // ---- chat ----
  function setChatStatus(text, live) {
    var el = $('chat-status');
    el.textContent = text;
    el.setAttribute('data-state', live ? 'live' : 'off');
  }

  function addLine(n, text, ts, sys) {
    var log = $('chat-log');
    var atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
    var p = document.createElement('p');
    p.className = sys ? 'msg sys' : 'msg';
    if (!sys) {
      var who = document.createElement('span');
      who.className = 'n';
      who.textContent = String(n || 'Player');
      p.appendChild(who);
      var when = formatTime(ts);
      if (when) {
        var t = document.createElement('span');
        t.className = 't';
        t.textContent = when;
        p.appendChild(t);
      }
    }
    p.appendChild(document.createTextNode(String(text == null ? '' : text)));
    log.appendChild(p);
    while (log.childNodes.length > MAX_MSGS) log.removeChild(log.firstChild);
    if (atBottom) log.scrollTop = log.scrollHeight;
  }

  function formatTime(ts) {
    var d = new Date(Number(ts));
    if (!ts || isNaN(d.getTime())) return '';
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    return hh + ':' + mm;
  }

  function clearChat() {
    $('chat-log').textContent = '';
  }

  function handleMessage(raw) {
    var msg;
    try { msg = JSON.parse(raw.data != null ? raw.data : raw); } catch (e) { return; }
    if (!msg || typeof msg !== 'object') return;

    switch (msg.t) {
      case 'hello':
        showStats({ online: msg.online, games: msg.games });
        break;
      case 'chatlog':
        clearChat();
        (msg.items || []).forEach(function (it) { addLine(it.n, it.text, it.ts, false); });
        break;
      case 'chat':
        addLine(msg.n, msg.text, msg.ts, false);
        break;
      case 'stats':
        showStats(msg);
        break;
      case 'error':
        addLine(null, 'Chat: ' + (msg.msg || 'something went wrong'), 0, true);
        break;
      default:
        break;
    }
  }

  function wsUrl() {
    var proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return proto + '//' + window.location.host + '/ws?mode=lobby&name=' + encodeURIComponent(state.name);
  }

  function connect() {
    clearTimeout(retryTimer);
    var gen = ++wsGen;
    if (ws) {
      try { ws.close(); } catch (e) { /* ignore */ }
    }
    setChatStatus('Connecting…', false);
    var sock;
    try {
      sock = new WebSocket(wsUrl());
    } catch (e) {
      setChatStatus('Chat is offline. Retrying…', false);
      scheduleRetry();
      return;
    }
    ws = sock;

    sock.onopen = function () {
      if (gen !== wsGen) return;
      backoff = 1000;
      setChatStatus('Live', true);
    };
    sock.onmessage = function (ev) {
      if (gen !== wsGen) return;
      handleMessage(ev);
    };
    sock.onclose = function () {
      if (gen !== wsGen) return;
      ws = null;
      setChatStatus('Disconnected. Reconnecting…', false);
      scheduleRetry();
    };
    sock.onerror = function () { /* onclose follows */ };
  }

  function scheduleRetry() {
    clearTimeout(retryTimer);
    retryTimer = setTimeout(connect, backoff);
    backoff = Math.min(backoff * 2, 15000);
  }

  function sendChat(text) {
    var t = String(text || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 140);
    if (!t) return;
    var input = $('chat-input');
    if (!ws || ws.readyState !== 1) {
      setChatStatus('Not connected yet. Try again in a moment.', false);
      return;
    }
    var now = Date.now();
    if (now - lastSent < 1000) {
      setChatStatus('Wait a second between messages.', false);
      return;
    }
    try {
      ws.send(JSON.stringify({ t: 'chat', text: t }));
      lastSent = now;
      input.value = '';
      setChatStatus('Live', true);
    } catch (e) {
      setChatStatus('Could not send. Retrying the connection.', false);
    }
  }

  // ---- join / invite ----
  function joinRoom(raw) {
    var code = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    var err = $('join-err');
    if (code.length !== 4) {
      err.textContent = 'Codes are 4 letters or numbers.';
      return;
    }
    err.textContent = '';
    window.location.href = gameUrl('room', 'size=' + state.size + '&code=' + code);
  }

  function copyLink() {
    var text = $('link').value;
    var note = $('copy-note');
    function done(ok) {
      note.textContent = ok ? 'Link copied.' : 'Select the link and copy it.';
      setTimeout(function () { note.textContent = ''; }, 2500);
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallbackCopy(done); });
        return;
      }
    } catch (e) { /* fall through */ }
    fallbackCopy(done);
  }

  function fallbackCopy(done) {
    var link = $('link');
    try {
      link.focus();
      link.select();
      done(document.execCommand && document.execCommand('copy'));
    } catch (e) {
      done(false);
    }
  }

  // ---- wiring ----
  function bind() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      var el;

      el = t.closest && t.closest('[data-opp]');
      if (el) { state.opp = el.getAttribute('data-opp'); save('pl_lobby_opp', state.opp); render(); return; }

      el = t.closest && t.closest('[data-size]');
      if (el) { state.size = parseInt(el.getAttribute('data-size'), 10); save('pl_lobby_size', String(state.size)); render(); return; }

      el = t.closest && t.closest('[data-view]');
      if (el) { state.view = el.getAttribute('data-view'); save('pl_lobby_view', state.view); render(); return; }

      el = t.closest && t.closest('[data-side]');
      if (el) {
        var side = el.getAttribute('data-side');
        if (side === 'rankings') { selectTab('rankings'); e.preventDefault(); $('party').scrollIntoView({ block: 'start' }); }
        if (side === 'party') { e.preventDefault(); selectTab('chat'); $('party').scrollIntoView({ block: 'start' }); }
        return;
      }
    });

    $('new-code').addEventListener('click', function () {
      state.room = newCode();
      save('pl_lobby_room', state.room);
      render();
    });

    $('copy').addEventListener('click', copyLink);

    $('name').addEventListener('input', function () {
      var clean = cleanName(this.value);
      if (this.value !== clean) this.value = clean;
    });
    $('name').addEventListener('change', function () {
      var name = cleanName(this.value) || 'Player';
      this.value = name;
      if (name === state.name) return;
      state.name = name;
      save('pl_name', name);
      render();
      renderLeaders();
      connect(); // reconnect the lobby socket under the new name
    });

    $('join-form').addEventListener('submit', function (e) {
      e.preventDefault();
      joinRoom($('join-code').value);
    });
    $('join-code').addEventListener('input', function () {
      this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    });

    $('tab-chat').addEventListener('click', function () { selectTab('chat'); });
    $('tab-ranks').addEventListener('click', function () { selectTab('rankings'); });

    $('chat-form').addEventListener('submit', function (e) {
      e.preventDefault();
      sendChat($('chat-input').value);
    });
  }

  function start() {
    initState();
    bind();
    render();
    pollStats();
    statsTimer = setInterval(pollStats, 5000);
    loadLeaders();
    leadersTimer = setInterval(loadLeaders, 30000);
    connect();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
