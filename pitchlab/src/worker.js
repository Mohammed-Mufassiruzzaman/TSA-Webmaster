// pitchlab Worker: static site + Take-On half-pitch multiplayer (see SPEC2.md).
// build.mjs prepends `const ASSETS = { "/path": "text", ... };` to this file.

// --- geometry (units ~ 0.1 m; y grows down; goal at top y=0) ---------------
const W = 680;
const H = 525;
const GOAL_L = 303.5;
const GOAL_R = 376.5;
const BOX = { x0: 138.5, x1: 541.5, y1: 165 };
const CLEAR_Y = 330;
const CHECK = { x: 340, y: 430 };
const GOAL_MID = { x: 340, y: 0 };
const PLAYER_R = 9;

// --- tuning -----------------------------------------------------------------
const DT = 1 / 30;
const TICK_MS = 1000 / 30;
const WALK = 120;
const CARRIER_MUL = 0.92;
const LERP = 0.25;
const SHOT_SPEED = 520;
const PASS_SPEED = 400;
const SHOT_CLOCK = 12;
const GAME_SECS = 360;
const TARGET = { 1: 11, 2: 16, 3: 16 };
const FILL_AFTER = 15;
const GOAL_DEAD = 1.2;
const MISS_DEAD = 1.0;
const K_ELO = 24;
const DEFAULT_ELO = 1200;
const CHAT_KEEP = 30;
const LEADERS_KEEP = 20;
const BOT_NAMES = ["Rookie", "Pitchbot", "Nutmeg", "Rabona", "Volley", "Trivela"];
const BTN = { SPACE: 1, J: 2, K: 4, L: 8, I: 16, U: 32 };
const ST = { normal: 0, drive: 1, cross: 2, drag: 3, tackle: 4, slide: 5, block: 6, stun: 7, charge: 8, lock: 9 };
const ACT = {
  cross: { dur: 0.22, v: 210, cd: 0.7, st: ST.cross },
  drag: { dur: 0.22, v: 230, cd: 0.9, st: ST.drag },
  drive: { dur: 1.0, v: 175, cd: 2.5, st: ST.drive },
  tackle: { dur: 0.18, v: 240, cd: 1.2, st: ST.tackle },
  slide: { dur: 0.4, v: 270, cd: 2.0, st: ST.slide },
  block: { dur: 0.45, v: 0, cd: 0.7, st: ST.block },
};

const SECURITY = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
};

const TYPES = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "application/javascript; charset=utf-8",
  svg: "image/svg+xml",
  json: "application/json; charset=utf-8",
  txt: "text/plain; charset=utf-8",
};

export default {
  async fetch(request, env) {
    try {
      return await route(request, env);
    } catch (err) {
      console.log("worker error", err && err.stack);
      return new Response("Internal error", { status: 500, headers: SECURITY });
    }
  },
};

function arenaStub(env) {
  return env.ARENA.get(env.ARENA.idFromName("global"));
}

async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/api/stats" || path === "/api/leaders") {
    if (request.method !== "GET") {
      return new Response("Method not allowed", { status: 405, headers: { allow: "GET", ...SECURITY } });
    }
    return arenaStub(env).fetch(request);
  }

  if (path === "/ws") {
    if ((request.headers.get("Upgrade") || "").toLowerCase() !== "websocket") {
      return new Response("Expected WebSocket upgrade", { status: 426, headers: SECURITY });
    }
    return arenaStub(env).fetch(request);
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD", ...SECURITY } });
  }
  if (path === "/play3d") {
    return new Response(null, { status: 302, headers: { location: "/play?view=3d", ...SECURITY } });
  }
  return serveStatic(path, request.method);
}

function resolveAsset(path) {
  const has = (k) => Object.prototype.hasOwnProperty.call(ASSETS, k);
  if (path === "/") return has("/index.html") ? "/index.html" : null;
  if (has(path)) return path;
  if (!/\.[a-z0-9]+$/i.test(path)) {
    const k = path.replace(/\/+$/, "") + ".html";
    if (has(k)) return k;
  }
  return null;
}

function serveStatic(path, method) {
  const key = resolveAsset(path);
  if (!key) return notFound(method);
  const ext = key.slice(key.lastIndexOf(".") + 1).toLowerCase();
  return new Response(method === "HEAD" ? null : ASSETS[key], {
    headers: {
      "content-type": TYPES[ext] || "application/octet-stream",
      "cache-control": "public, max-age=0, must-revalidate",
      ...SECURITY,
    },
  });
}

function notFound(method) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Not found · pitchlab</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#1B212C;color:#B0B5BF;font-family:ui-sans-serif,system-ui,sans-serif}main{text-align:center;padding:16px}h1{color:#FAFAFA;font-size:28px;margin:0 0 8px;letter-spacing:.04em;text-transform:uppercase}a{color:#FFCD57;font-weight:700}</style></head><body><main><h1>Page not found</h1><p>That page is off the pitch. <a href="/">Back to pitchlab</a></p></main></body></html>`;
  return new Response(method === "HEAD" ? null : html, {
    status: 404,
    headers: { "content-type": TYPES.html, ...SECURITY },
  });
}

// ---------------------------------------------------------------------------
// Arena: one global Durable Object for sockets, matchmaking and live matches.
// ---------------------------------------------------------------------------

export class Arena {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.games = 0;
    this.leaders = [];
    this.sockets = new Set();
    this.queues = { 1: [], 2: [], 3: [] };
    this.queueSince = { 1: 0, 2: 0, 3: 0 };
    this.rooms = new Map();
    this.matches = new Set();
    this.chat = [];
    this.elo = new Map();
    this.heartbeat = null;
    this.hbCount = 0;
    this.ready = Promise.all([
      Promise.resolve().then(() => ctx.storage.get("games")),
      Promise.resolve().then(() => ctx.storage.get("leaders")),
    ])
      .then(([g, l]) => {
        this.games = typeof g === "number" ? g : 0;
        this.leaders = Array.isArray(l) ? l : [];
      })
      .catch(() => {});
  }

  async fetch(request) {
    await this.ready;
    const url = new URL(request.url);

    if (url.pathname === "/api/stats") return json(this.statsBody());
    if (url.pathname === "/api/leaders") return json(this.leaders.slice(0, LEADERS_KEEP));
    if (url.pathname !== "/ws") return new Response("Not found", { status: 404, headers: SECURITY });
    if ((request.headers.get("Upgrade") || "").toLowerCase() !== "websocket") {
      return new Response("Expected WebSocket upgrade", { status: 426, headers: SECURITY });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    server.accept();

    const p = {
      ws: server,
      alive: true,
      name: sanitizeName(url.searchParams.get("name")),
      mode: url.searchParams.get("mode") || "lobby",
      size: clampInt(url.searchParams.get("size"), 1, 3, 1),
      code: String(url.searchParams.get("code") || "").toUpperCase(),
      pl: null, // player record while in a match
      match: null,
      room: null,
      queued: false,
      lastChat: 0,
    };

    this.sockets.add(p);
    server.addEventListener("message", (ev) => this.onMessage(p, ev.data));
    server.addEventListener("close", () => this.drop(p));
    server.addEventListener("error", () => this.drop(p));
    this.ensureElo(p.name);
    this.ensureHeartbeat();

    this.safe(() => this.send(p, { t: "hello", online: this.sockets.size, games: this.games, you: p.name }));
    this.safe(() => this.send(p, { t: "chatlog", items: this.chat.slice(-CHAT_KEEP) }));
    this.safe(() => this.route(p));

    return new Response(null, { status: 101, webSocket: client });
  }

  route(p) {
    if (p.mode === "lobby") return;
    if (p.mode === "queue") return this.joinQueue(p);
    if (p.mode === "cpu") return this.createMatch(p.size, [p], { cpu: true });
    if (p.mode === "room") {
      if (!/^[A-Z0-9]{4}$/.test(p.code)) return this.fail(p, "Room codes are 4 letters or digits.");
      return this.joinRoom(p);
    }
    return this.fail(p, "Unknown mode.");
  }

  statsBody() {
    return {
      online: this.sockets.size,
      games: this.games,
      queue: { 1: this.queues[1].length, 2: this.queues[2].length, 3: this.queues[3].length },
    };
  }

  // --- socket plumbing ------------------------------------------------------

  onMessage(p, raw) {
    this.safe(() => {
      if (!p.alive || typeof raw !== "string" || raw.length > 1024) return;
      const msg = JSON.parse(raw);
      if (!msg || typeof msg !== "object") return;
      switch (msg.t) {
        case "in":
          return this.onInput(p, msg);
        case "ping":
          return this.send(p, { t: "pong", c: msg.c });
        case "go":
          return this.onGo(p);
        case "chat":
          return this.onChat(p, msg.text);
        case "leave":
          return this.drop(p);
        default:
          return;
      }
    });
  }

  onInput(p, msg) {
    if (!p.pl) return;
    const inp = p.pl.input;
    inp.x = clampUnit(msg.x);
    inp.y = clampUnit(msg.y);
    inp.b = Number.isInteger(msg.b) ? msg.b & 63 : 0;
  }

  onGo(p) {
    const room = p.room ? this.rooms.get(p.room) : null;
    if (!room || room.host !== p || room.match || room.members.length < 1) return;
    this.createMatch(room.size, room.members.slice(), { room: room.code });
  }

  onChat(p, raw) {
    const now = Date.now();
    if (now - p.lastChat < 1000) return this.send(p, { t: "error", msg: "Slow down." });
    const text = String(raw == null ? "" : raw)
      .replace(/[\u0000-\u001f\u007f]/g, "")
      .trim()
      .slice(0, 140);
    if (!text) return;
    p.lastChat = now;
    this.chat.push({ n: p.name, text, ts: now });
    if (this.chat.length > CHAT_KEEP) this.chat.splice(0, this.chat.length - CHAT_KEEP);
    this.broadcastAll({ t: "chat", n: p.name, text, ts: now });
  }

  send(p, obj) {
    this.sendRaw(p, JSON.stringify(obj));
  }

  sendRaw(p, str) {
    if (!p || !p.alive) return;
    try {
      p.ws.send(str);
    } catch (err) {
      this.drop(p);
    }
  }

  broadcastAll(obj) {
    const str = JSON.stringify(obj);
    for (const s of this.sockets) this.sendRaw(s, str);
  }

  fail(p, msg) {
    this.safe(() => this.send(p, { t: "error", msg }));
    this.drop(p);
  }

  drop(p) {
    if (!p || !p.alive) return;
    p.alive = false;
    this.sockets.delete(p);
    this.removeWaiting(p);
    if (p.pl) this.humanLeft(p);
    this.safe(() => p.ws.close(1000, "bye"));
  }

  removeWaiting(p) {
    if (p.queued) {
      const q = this.queues[p.size];
      const idx = q.indexOf(p);
      if (idx >= 0) q.splice(idx, 1);
      p.queued = false;
    }
    if (p.room) {
      const room = this.rooms.get(p.room);
      if (room) {
        room.members = room.members.filter((m) => m !== p);
        if (room.host === p) room.host = room.members[0] || null;
        if (room.members.length === 0 && !room.match) this.rooms.delete(room.code);
      }
      p.room = null;
    }
  }

  humanLeft(p) {
    const pl = p.pl;
    const m = p.match;
    p.pl = null;
    p.match = null;
    if (!m || m.ended) return;
    pl.h = null;
    pl.bot = newBot();
    pl.input = { x: 0, y: 0, b: 0, prev: 0 };
    pl.left = true;
    fx(m, "LEFT", pl.x, pl.y - 14);
    if (m.ranked && !pl.eloDone) this.applyElo(m, pl, 0);
    this.flush(m);
    if (m.pl.some((q) => q.h)) return;
    this.endMatch(m, -1, "abandon");
  }

  // --- matchmaking ----------------------------------------------------------

  joinQueue(p) {
    if (p.match || p.room) return;
    const N = p.size;
    const q = this.queues[N];
    if (!q.length) this.queueSince[N] = Date.now();
    q.push(p);
    p.queued = true;
    if (q.length >= 2 * N) {
      const humans = q.splice(0, 2 * N);
      this.createMatch(N, humans, {});
    }
    this.sendWaits();
  }

  joinRoom(p) {
    let room = this.rooms.get(p.code);
    if (!room) {
      room = { code: p.code, size: p.size, host: p, members: [], match: null, since: Date.now() };
      this.rooms.set(p.code, room);
    }
    if (room.match || room.members.length >= 2 * room.size) return this.fail(p, "Room full");
    room.members.push(p);
    p.room = p.code;
    if (room.members.length >= 2 * room.size) {
      this.createMatch(room.size, room.members.slice(), { room: room.code });
      return;
    }
    this.sendWaits();
  }

  ensureHeartbeat() {
    if (this.heartbeat) return;
    this.heartbeat = setInterval(() => this.lobbyTick(), 1000);
  }

  lobbyTick() {
    this.safe(() => {
      if (this.sockets.size === 0) {
        clearInterval(this.heartbeat);
        this.heartbeat = null;
        return;
      }
      this.hbCount += 1;
      this.sendWaits();
      if (this.hbCount % 5 === 0) this.broadcastAll({ t: "stats", ...this.statsBody() });
    });
  }

  sendWaits() {
    const now = Date.now();
    for (const N of [1, 2, 3]) {
      const q = this.queues[N];
      if (q.length && now - this.queueSince[N] >= FILL_AFTER * 1000) {
        const humans = q.splice(0, 2 * N);
        if (q.length) this.queueSince[N] = now;
        this.createMatch(N, humans, {});
      }
      const sec = q.length ? Math.floor((now - this.queueSince[N]) / 1000) : 0;
      for (const p of q) {
        this.safe(() =>
          this.send(p, { t: "wait", mode: "queue", size: N, sec, humans: q.length, need: Math.max(0, 2 * N - q.length) }),
        );
      }
    }
    for (const room of this.rooms.values()) {
      if (room.match) continue;
      const sec = Math.floor((now - room.since) / 1000);
      for (const p of room.members) {
        this.safe(() =>
          this.send(p, {
            t: "wait",
            mode: "room",
            size: room.size,
            sec,
            humans: room.members.length,
            need: Math.max(0, 2 * room.size - room.members.length),
            code: room.code,
            host: room.host === p,
          }),
        );
      }
    }
  }

  // --- Elo and leaders (DO storage) ----------------------------------------

  ensureElo(name) {
    const k = eloKey(name);
    if (this.elo.has(k)) return;
    Promise.resolve()
      .then(() => this.ctx.storage.get(k))
      .then((v) => {
        if (typeof v === "number" && !this.elo.has(k)) this.elo.set(k, v);
      })
      .catch(() => {});
  }

  getElo(name) {
    const v = this.elo.get(eloKey(name));
    return typeof v === "number" ? v : DEFAULT_ELO;
  }

  setElo(name, v) {
    const k = eloKey(name);
    this.elo.set(k, v);
    Promise.resolve()
      .then(() => this.ctx.storage.put(k, v))
      .catch(() => {});
  }

  noteLeader(name, elo) {
    const key = name.toLowerCase();
    const rest = this.leaders.filter((l) => l.name.toLowerCase() !== key);
    rest.push({ name, elo });
    rest.sort((a, b) => b.elo - a.elo);
    this.leaders = rest.slice(0, LEADERS_KEEP);
    Promise.resolve()
      .then(() => this.ctx.storage.put("leaders", this.leaders))
      .catch(() => {});
  }

  saveGames() {
    Promise.resolve()
      .then(() => this.ctx.storage.put("games", this.games))
      .catch(() => {});
  }

  applyElo(m, pl, score) {
    const e = expected(m.rating[pl.team], m.rating[1 - pl.team]);
    const before = pl.elo;
    const after = Math.max(100, Math.round(before + K_ELO * (score - e)));
    pl.elo = after;
    pl.eloDone = true;
    this.setElo(pl.name, after);
    this.noteLeader(pl.name, after);
    return { before, after };
  }

  safe(fn) {
    try {
      return fn();
    } catch (err) {
      console.log("arena error", err && err.stack);
      return undefined;
    }
  }

  // --- match lifecycle ----------------------------------------------------

  createMatch(N, humans, opts) {
    const m = {
      N,
      target: TARGET[N],
      ranked: false,
      room: opts.room || null,
      t: 0,
      gc: GAME_SECS,
      sc: [0, 0],
      off: Math.random() < 0.5 ? 0 : 1,
      clr: false,
      pc: SHOT_CLOCK,
      dead: 0,
      ball: { x: 0, y: 0, z: 0, vx: 0, vy: 0, owner: -1, fl: null, last: -1, lastT: -10, lastTeam: -1 },
      pl: [],
      events: [],
      k: 0,
      rating: [DEFAULT_ELO, DEFAULT_ELO],
      cmWall: -10,
      timer: null,
      ended: false,
      over: null,
    };

    // place humans alternately (fewer humans first), then fill with bots
    const counts = [0, 0];
    const byTeam = [[], []];
    for (const h of humans) {
      let t = counts[0] <= counts[1] ? 0 : 1;
      if (counts[t] >= N) t = 1 - t;
      counts[t] += 1;
      byTeam[t].push(h);
    }
    m.ranked = counts[0] > 0 && counts[1] > 0;

    const taken = new Set(humans.map((h) => h.name));
    const botNames = BOT_NAMES.filter((n) => !taken.has(n));
    shuffle(botNames);
    let bi = 0;
    for (let t = 0; t < 2; t++) {
      for (let k = 0; k < N; k++) {
        const h = byTeam[t][k] || null;
        const pl = makePlayer(t * N + k, t, h ? h.name : botNames[bi++ % botNames.length] || "Pitchbot", h ? this.getElo(h.name) : DEFAULT_ELO, h);
        m.pl.push(pl);
        if (h) {
          h.pl = pl;
          h.match = m;
          h.queued = false;
          h.room = null;
          h.input = pl.input;
        }
      }
    }
    for (let t = 0; t < 2; t++) {
      const team = m.pl.filter((q) => q.team === t);
      m.rating[t] = team.reduce((s, q) => s + q.elo, 0) / team.length;
    }

    if (m.room) {
      const room = this.rooms.get(m.room);
      if (room) {
        room.match = m;
        room.members = [];
      }
    }

    placeForRestart(m);
    this.matches.add(m);

    const players = m.pl.map((q) => ({ n: q.name, tm: q.team, bot: !q.h, elo: q.elo }));
    for (const pl of m.pl) {
      if (!pl.h) continue;
      this.safe(() =>
        this.send(pl.h, {
          t: "start",
          you: pl.i,
          size: N,
          target: m.target,
          ranked: m.ranked,
          winProb: expected(m.rating[pl.team], m.rating[1 - pl.team]),
          W,
          H,
          players,
        }),
      );
    }

    m.timer = setInterval(() => this.runTick(m), TICK_MS);
    return m;
  }

  runTick(m) {
    if (m.ended) return;
    try {
      stepMatch(m);
      this.flush(m);
      if (m.over) return this.endMatch(m, m.over.winner, m.over.reason);
      this.broadcastState(m);
    } catch (err) {
      console.log("tick error", err && err.stack);
      this.endMatch(m, winnerOf(m), "time");
    }
  }

  flush(m) {
    for (const ev of m.events) this.broadcastMatch(m, ev);
    m.events.length = 0;
  }

  broadcastMatch(m, obj) {
    const str = JSON.stringify(obj);
    for (const pl of m.pl) if (pl.h) this.sendRaw(pl.h, str);
  }

  broadcastState(m) {
    const B = m.ball;
    const c = B.owner >= 0 ? m.pl[B.owner] : null;
    const cm = c && c.charge !== null ? r2(Math.min(1, (m.t - c.charge) / 0.9)) : -1;
    m.k += 1;
    const msg = JSON.stringify({
      t: "s",
      k: m.k,
      pl: m.pl.map((q) => [r1(q.x), r1(q.y), r1(q.vx), r1(q.vy), q.st, r2(q.face)]),
      b: [r1(B.x), r1(B.y), r1(B.z), B.owner],
      sc: [m.sc[0], m.sc[1]],
      off: m.off,
      clr: m.clr ? 1 : 0,
      pc: r1(Math.max(0, m.pc)),
      gc: r1(Math.max(0, m.gc)),
      cm,
    });
    for (const pl of m.pl) if (pl.h) this.sendRaw(pl.h, msg);
  }

  endMatch(m, winner, reason) {
    if (m.ended) return;
    m.ended = true;
    clearInterval(m.timer);
    m.timer = null;
    this.matches.delete(m);
    if (m.room) {
      const room = this.rooms.get(m.room);
      if (room && room.match === m) this.rooms.delete(m.room);
    }

    const counted = reason !== "abandon";
    if (counted) {
      this.games += 1;
      this.saveGames();
    }

    const sc = [m.sc[0], m.sc[1]];
    for (const pl of m.pl) {
      const h = pl.h;
      if (!h) continue;
      const msg = { t: "end", sc, winner, ranked: m.ranked };
      if (m.ranked && counted && !pl.eloDone) msg.elo = this.applyElo(m, pl, scoreFor(pl.team, winner));
      h.pl = null;
      h.match = null;
      this.safe(() => this.send(h, msg));
    }
  }
}

// ---------------------------------------------------------------------------
// Match simulation (pure functions over the match record).
// ---------------------------------------------------------------------------

function makePlayer(i, team, name, elo, h) {
  return {
    i,
    team,
    name,
    elo,
    h, // socket or null (bot)
    bot: h ? null : newBot(),
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    face: -Math.PI / 2,
    st: 0,
    act: null,
    charge: null, // match time when SPACE was pressed (carrier)
    stunEnd: 0,
    lockEnd: 0,
    cd: {},
    blockT: -10,
    callT: -10,
    eloDone: false,
    left: false,
    input: { x: 0, y: 0, b: 0, prev: 0 },
  };
}

function newBot() {
  return { next: 0, tx: 0, ty: 0, pulse: 0, hold: 0, shootEnd: 0 };
}

// Advances one 30 Hz step. Sets m.over when the match is decided.
function stepMatch(m) {
  m.t += DT;
  m.gc -= DT;
  if (m.gc <= 0) {
    m.gc = 0;
    m.over = { winner: winnerOf(m), reason: "time" };
    return;
  }
  if (m.dead > 0) {
    m.dead -= DT;
    if (m.dead < 0) m.dead = 0;
    freezePlayers(m);
    if (m.ball.owner >= 0) positionBallWithCarrier(m);
    return;
  }

  for (const pl of m.pl) if (!pl.h) botThink(m, pl);
  for (const pl of m.pl) handleButtons(m, pl);
  for (const pl of m.pl) movePlayer(m, pl);
  separatePlayers(m);
  stepBall(m);
  if (m.over || m.dead > 0) return;
  checkCarrier(m);
  if (m.over || m.dead > 0) return;
  shotClock(m);
}

function freezePlayers(m) {
  for (const pl of m.pl) {
    pl.vx = 0;
    pl.vy = 0;
    pl.act = null;
    pl.charge = null;
    pl.st = stateOf(m, pl);
  }
}

// Places both teams for a restart: carrier at CHECK, offense mates at (340+-120, 400)
// (k=1 left, k=2 right), defenders at (340 + spread, 330). Ball goes to the carrier.
function placeForRestart(m) {
  const N = m.N;
  for (let t = 0; t < 2; t++) {
    for (let k = 0; k < N; k++) {
      const pl = m.pl[t * N + k];
      pl.vx = 0;
      pl.vy = 0;
      pl.act = null;
      pl.charge = null;
      pl.stunEnd = 0;
      pl.lockEnd = 0;
      pl.face = -Math.PI / 2;
      if (t === m.off) {
        if (k === 0) {
          pl.x = CHECK.x;
          pl.y = CHECK.y;
        } else {
          pl.x = k === 1 ? 220 : 460;
          pl.y = 400;
        }
      } else {
        pl.x = 340 + (k - (N - 1) / 2) * 90;
        pl.y = 330;
      }
      pl.st = stateOf(m, pl);
    }
  }
  const carrier = m.pl[m.off * N];
  const B = m.ball;
  B.fl = null;
  B.vx = 0;
  B.vy = 0;
  B.z = 0;
  B.owner = carrier.i;
  B.lastTeam = m.off;
  B.last = -1;
  positionBallWithCarrier(m);
}

function restart(m, off, dur) {
  m.off = off;
  m.clr = false;
  m.pc = SHOT_CLOCK;
  m.dead = dur;
  placeForRestart(m);
}

function positionBallWithCarrier(m) {
  const B = m.ball;
  const c = m.pl[B.owner];
  if (!c) return;
  B.x = c.x + Math.cos(c.face) * 12;
  B.y = c.y + Math.sin(c.face) * 12;
  B.z = 0;
}

function stateOf(m, pl) {
  if (pl.stunEnd > m.t) return ST.stun;
  if (pl.act) return pl.act.st;
  if (pl.charge !== null) return ST.charge;
  if (pl.lockEnd > m.t) return ST.lock;
  return ST.normal;
}

function isStunned(m, pl) {
  return pl.stunEnd > m.t;
}

function stun(m, pl, dur, label) {
  pl.stunEnd = m.t + dur;
  pl.act = null;
  pl.charge = null;
  fx(m, label, pl.x, pl.y - 14);
}

function winnerOf(m) {
  if (m.sc[0] > m.sc[1]) return 0;
  if (m.sc[1] > m.sc[0]) return 1;
  return -1;
}

function scoreFor(team, winner) {
  if (winner === -1) return 0.5;
  return winner === team ? 1 : 0;
}

function fx(m, k, x, y) {
  m.events.push({ t: "fx", k, x: r1(x), y: r1(y) });
}

// --- buttons and actions ----------------------------------------------------

function handleButtons(m, pl) {
  const inp = pl.input;
  const b = inp.b;
  const pressed = b & ~inp.prev;
  const released = inp.prev & ~b;
  inp.prev = b;

  if (pl.charge !== null && (m.ball.owner !== pl.i || isStunned(m, pl))) pl.charge = null;
  if (isStunned(m, pl)) return;
  if (released & BTN.SPACE && pl.charge !== null) releaseCharge(m, pl);
  if (!pressed) return;

  if (pl.team !== m.off) {
    defenderButtons(m, pl, pressed);
  } else if (m.ball.owner === pl.i) {
    carrierButtons(m, pl, pressed);
  } else {
    offBallButtons(m, pl, pressed);
  }
}

function defenderButtons(m, pl, pressed) {
  if (pressed & (BTN.SPACE | BTN.L | BTN.I)) {
    pl.blockT = m.t;
    tryAct(m, pl, "block", { x: 0, y: 0 });
  }
  if (pressed & BTN.J) {
    const B = m.ball;
    const dir = unitTo(pl, B, { x: 0, y: -1 });
    tryAct(m, pl, "tackle", dir);
  }
  if (pressed & BTN.K) {
    const dir = moveDir(pl) || unitTo(pl, m.ball, { x: 0, y: -1 });
    if (tryAct(m, pl, "slide", dir)) {
      // slide contact is checked every tick while the slide is active
    }
  }
}

function carrierButtons(m, pl, pressed) {
  if (pressed & BTN.SPACE) pl.charge = m.t;
  if (pressed & BTN.J) crossKick(m, pl, -1);
  if (pressed & BTN.L) crossKick(m, pl, 1);
  if (pressed & BTN.K) dragBack(m, pl);
  if (pressed & BTN.I) tryAct(m, pl, "drive", moveDir(pl) || { x: 0, y: -1 });
  if (pressed & BTN.U && m.N > 1) passBall(m, pl, passTargetFromInput(m, pl));
}

function offBallButtons(m, pl, pressed) {
  if (pressed & BTN.I) tryAct(m, pl, "drive", moveDir(pl) || { x: 0, y: -1 });
  if (pressed & BTN.U) pl.callT = m.t;
}

function tryAct(m, pl, kind, dir) {
  const spec = ACT[kind];
  if (pl.act || isStunned(m, pl) || pl.lockEnd > m.t) return false;
  if ((pl.cd[kind] || 0) > m.t) return false;
  pl.act = { kind, st: spec.st, end: m.t + spec.dur, v: spec.v, dir: { x: dir.x, y: dir.y }, hit: false };
  pl.cd[kind] = m.t + spec.cd;
  return true;
}

function endAct(m, pl) {
  const a = pl.act;
  pl.act = null;
  if (!a) return;
  if (a.kind === "tackle") {
    resolveTackle(m, pl);
  } else if (a.kind === "slide") {
    if (!a.hit) fx(m, "WHIFF", pl.x, pl.y - 14);
    pl.stunEnd = m.t + 0.7;
  }
}

function resolveTackle(m, pl) {
  const B = m.ball;
  const ownerTeam = B.owner >= 0 ? m.pl[B.owner].team : -1;
  if (dist(pl, B) < 20 && ownerTeam !== pl.team) {
    const carrierCharging = B.owner >= 0 && m.pl[B.owner].charge !== null;
    if (Math.random() < (carrierCharging ? 0.85 : 0.6)) {
      takeBall(m, pl, "STRIPPED");
      return;
    }
  }
  pl.lockEnd = m.t + 0.5;
}

function crossKick(m, pl, dir) {
  if (!tryAct(m, pl, "cross", { x: dir, y: 0 })) return;
  for (const d of defendersOf(m, pl.team)) {
    if (isStunned(m, d)) continue;
    if (dist(d, pl) > 45) continue;
    const low = d.act !== null && (d.act.kind === "tackle" || d.act.kind === "slide");
    const opposite = d.vx * dir < 0 && Math.abs(d.vx) > 40;
    if (low || opposite) stun(m, d, 0.9, "ANKLES!");
  }
}

function dragBack(m, pl) {
  const nd = nearestTo(pl, defendersOf(m, pl.team));
  let dir = { x: 0, y: 1 };
  if (nd) {
    const d = dist(pl, nd) || 1;
    dir = { x: (pl.x - nd.x) / d, y: (pl.y - nd.y) / d };
  }
  tryAct(m, pl, "drag", dir);
}

function passTargetFromInput(m, pl) {
  const mates = m.pl.filter((q) => q.team === pl.team && q !== pl);
  if (!mates.length) return null;
  const mag = Math.hypot(pl.input.x, pl.input.y);
  if (mag <= 0.2) return nearestTo(pl, mates);
  const ux = pl.input.x / mag;
  const uy = pl.input.y / mag;
  let best = null;
  let bestDot = -Infinity;
  for (const q of mates) {
    const d = dist(pl, q) || 1;
    const dot = ((q.x - pl.x) / d) * ux + ((q.y - pl.y) / d) * uy;
    if (dot > bestDot) {
      bestDot = dot;
      best = q;
    }
  }
  return best;
}

function passBall(m, pl, target) {
  const B = m.ball;
  if (!target || B.owner !== pl.i) return;
  pl.charge = null;
  B.fl = { kind: "pass", team: pl.team, from: pl.i, to: target.i, tx: target.x, ty: target.y };
  B.owner = -1;
  B.vx = 0;
  B.vy = 0;
  B.last = pl.i;
  B.lastT = m.t;
  B.lastTeam = pl.team;
}

// --- shooting ---------------------------------------------------------------

function releaseCharge(m, pl) {
  const held = m.t - pl.charge;
  pl.charge = null;
  if (m.ball.owner !== pl.i) return;
  if (held < 0.15) {
    shotFake(m, pl);
    return;
  }
  if (m.clr) {
    fx(m, "CLEAR IT", pl.x, pl.y - 14);
    return;
  }
  resolveShot(m, pl, held);
}

function shotFake(m, pl) {
  for (const d of defendersOf(m, pl.team)) {
    if (m.t - d.blockT <= 0.35) stun(m, d, 0.6, "BIT");
  }
}

function resolveShot(m, pl, held) {
  const B = m.ball;
  const mm = Math.min(held / 0.9, 1);
  const d = dist(pl, GOAL_MID);
  const base = clamp(0.95 - d / 600, 0.15, 0.9);
  const gl = Math.hypot(GOAL_MID.x - pl.x, GOAL_MID.y - pl.y) || 1;
  const gx = (GOAL_MID.x - pl.x) / gl;
  const gy = (GOAL_MID.y - pl.y) / gl;

  let nd = null;
  let c = Infinity;
  for (const o of defendersOf(m, pl.team)) {
    const dd = dist(o, pl);
    if (dd < c) {
      c = dd;
      nd = o;
    }
  }
  let contestF = 1;
  if (nd) {
    const dot = ((nd.x - pl.x) * gx + (nd.y - pl.y) * gy) / (c || 1);
    if (dot > 0.5) contestF = clamp(1 - ((60 - c) / 60) * 0.7, 0.3, 1);
  }

  const green = mm >= 0.74 && mm <= 0.84;
  const label = green ? "GREEN" : mm < 0.74 ? "EARLY" : "LATE";
  const q = 1 - Math.min(1, Math.abs(mm - 0.79) / 0.35);
  let p = base * contestF * (0.45 + 0.55 * q);
  if (green) p = Math.min(0.97, p + 0.35);
  const pts = inBox(pl) ? 1 : 2;

  fx(m, label, pl.x, pl.y - 14);
  m.pc = SHOT_CLOCK;
  B.owner = -1;
  B.last = pl.i;
  B.lastT = m.t;
  B.lastTeam = pl.team;

  const blocker = findBlocker(m, pl, gx, gy);
  if (blocker && Math.random() < 0.75) {
    emitShot(m, pl, false, pts);
    fx(m, green ? "SWATTED" : "BLOCKED", blocker.x, blocker.y - 14);
    const bd = dist(blocker, GOAL_MID) || 1;
    B.x = blocker.x;
    B.y = blocker.y;
    B.vx = ((blocker.x - GOAL_MID.x) / bd) * 150;
    B.vy = ((blocker.y - GOAL_MID.y) / bd) * 150;
    B.fl = null;
    return;
  }

  const made = Math.random() < p;
  let tx;
  let peak;
  let mode;
  if (made) {
    tx = GOAL_L + 6 + Math.random() * (GOAL_R - GOAL_L - 12);
    peak = 2 + Math.random() * 18;
    mode = "made";
  } else if (Math.random() < 0.5) {
    tx = Math.random() < 0.5 ? GOAL_L - 8 - Math.random() * 32 : GOAL_R + 8 + Math.random() * 32;
    peak = 2 + Math.random() * 18;
    mode = "wide";
  } else {
    tx = GOAL_L + Math.random() * (GOAL_R - GOAL_L);
    peak = 30 + Math.random() * 15;
    mode = "over";
  }
  const ty = -6;
  const dur = Math.max(0.05, Math.hypot(tx - pl.x, ty - pl.y) / SHOT_SPEED);
  B.fl = { kind: "shot", sx: pl.x, sy: pl.y, tx, ty, t: 0, dur, peak, mode, made, pts, team: pl.team, shooter: pl.i };
}

function emitShot(m, pl, made, pts) {
  m.events.push({ t: "shot", x: r1(pl.x), y: r1(pl.y), made, pts, tm: r1(m.gc) });
}

function findBlocker(m, pl, gx, gy) {
  for (const d of defendersOf(m, pl.team)) {
    if (d.act === null || d.act.kind !== "block") continue;
    const dd = dist(d, pl);
    if (dd >= 26 || dd === 0) continue;
    const dot = ((d.x - pl.x) * gx + (d.y - pl.y) * gy) / dd;
    if (dot > 0.6) return d;
  }
  return null;
}

// --- movement ---------------------------------------------------------------

function movePlayer(m, pl) {
  const t = m.t;
  if (pl.act && t >= pl.act.end) endAct(m, pl);
  if (isStunned(m, pl)) {
    pl.vx = 0;
    pl.vy = 0;
  } else if (pl.act && pl.act.v) {
    pl.vx = pl.act.dir.x * pl.act.v;
    pl.vy = pl.act.dir.y * pl.act.v;
  } else {
    let ix = pl.input.x;
    let iy = pl.input.y;
    const mag = Math.hypot(ix, iy);
    if (mag > 1) {
      ix /= mag;
      iy /= mag;
    }
    let mult = 1;
    if (pl.act && pl.act.kind === "block") mult *= 0.4;
    if (pl.lockEnd > t) mult *= 0.3;
    if (pl.charge !== null) mult *= 0.5;
    if (m.ball.owner === pl.i) mult *= CARRIER_MUL;
    pl.vx += (ix * WALK * mult - pl.vx) * LERP;
    pl.vy += (iy * WALK * mult - pl.vy) * LERP;
  }
  pl.x += pl.vx * DT;
  pl.y += pl.vy * DT;
  clampPlayer(pl);
  if (Math.hypot(pl.vx, pl.vy) > 1) pl.face = Math.atan2(pl.vy, pl.vx);
  if (pl.act && pl.act.kind === "slide" && !pl.act.hit) slideContact(m, pl);
  pl.st = stateOf(m, pl);
}

function slideContact(m, pl) {
  const B = m.ball;
  if (B.fl || dist(pl, B) >= 15) return;
  const ownerTeam = B.owner >= 0 ? m.pl[B.owner].team : -1;
  if (ownerTeam === pl.team) return;
  pl.act.hit = true;
  if (B.owner >= 0) {
    B.last = B.owner;
    B.lastT = m.t;
    B.owner = -1;
  }
  B.vx = pl.act.dir.x * 160;
  B.vy = pl.act.dir.y * 160;
  fx(m, "SLIDE!", B.x, B.y - 14);
}

function separatePlayers(m) {
  const P = m.pl;
  const car = m.ball.owner;
  for (let a = 0; a < P.length; a++) {
    for (let b = a + 1; b < P.length; b++) {
      const A = P[a];
      const Q = P[b];
      const dx = Q.x - A.x;
      const dy = Q.y - A.y;
      const d = Math.hypot(dx, dy);
      const minD = 2 * PLAYER_R;
      if (d >= minD) continue;

      if (car === A.i || car === Q.i) {
        const cr = car === A.i ? A : Q;
        const other = car === A.i ? Q : A;
        if (
          other.team !== cr.team &&
          Math.hypot(cr.vx, cr.vy) > 80 &&
          Math.hypot(other.vx, other.vy) < 35 &&
          !isStunned(m, other) &&
          m.t - m.cmWall >= 1.5
        ) {
          cr.vx = 0;
          cr.vy = 0;
          m.cmWall = m.t;
          fx(m, "WALLED", cr.x, cr.y - 14);
        }
      }

      const nx = d > 0 ? dx / d : 1;
      const ny = d > 0 ? dy / d : 0;
      const push = (minD - d) / 2;
      A.x -= nx * push;
      A.y -= ny * push;
      Q.x += nx * push;
      Q.y += ny * push;
      clampPlayer(A);
      clampPlayer(Q);
    }
  }
}

// --- ball -------------------------------------------------------------------

function stepBall(m) {
  const B = m.ball;
  if (B.fl) {
    if (B.fl.kind === "shot") advanceShot(m, B);
    else advancePass(m, B);
    return;
  }
  if (B.owner >= 0) {
    positionBallWithCarrier(m);
    return;
  }
  B.x += B.vx * DT;
  B.y += B.vy * DT;
  B.vx *= 0.96;
  B.vy *= 0.96;
  B.z = 0;
  if (B.y < -6 && (B.x >= GOAL_L && B.x <= GOAL_R)) {
    B.y = -6;
    B.vy = 0;
  }
  pickupLoose(m);
  if (B.owner < 0 && !B.fl && outside(B.x, B.y)) {
    fx(m, "OUT", B.x, B.y - 14);
    const lastTeam = B.lastTeam >= 0 ? B.lastTeam : m.off;
    restart(m, 1 - lastTeam, MISS_DEAD);
  }
}

function advanceShot(m, B) {
  const f = B.fl;
  f.t += DT;
  const p = Math.min(1, f.t / f.dur);
  B.x = f.sx + (f.tx - f.sx) * p;
  B.y = f.sy + (f.ty - f.sy) * p;
  B.z = f.mode === "over" ? f.peak * p : 4 * f.peak * p * (1 - p);
  if (p < 1) return;

  B.fl = null;
  B.z = 0;
  B.x = f.tx;
  B.y = f.ty;
  m.events.push({ t: "shot", x: r1(f.sx), y: r1(f.sy), made: f.made, pts: f.pts, tm: r1(m.gc) });
  if (f.made) {
    m.sc[f.team] += f.pts;
    m.events.push({ t: "score", sc: [m.sc[0], m.sc[1]], by: f.team, pts: f.pts });
    fx(m, f.pts === 2 ? "+2" : "GOAL", GOAL_MID.x, 20);
    if (m.sc[f.team] >= m.target) {
      m.over = { winner: f.team, reason: "score" };
      return;
    }
    restart(m, f.team, GOAL_DEAD);
  } else {
    fx(m, "MISS", B.x, 30);
    restart(m, 1 - f.team, MISS_DEAD);
  }
}

function advancePass(m, B) {
  const f = B.fl;
  const dx = f.tx - B.x;
  const dy = f.ty - B.y;
  const d = Math.hypot(dx, dy);
  const step = PASS_SPEED * DT;
  let arrived = false;
  if (d <= step) {
    B.x = f.tx;
    B.y = f.ty;
    arrived = true;
  } else {
    B.x += (dx / d) * step;
    B.y += (dy / d) * step;
  }
  B.z = 0;

  for (const o of m.pl) {
    if (o.team === f.team || isStunned(m, o)) continue;
    const reach = o.act && o.act.kind === "block" ? 16 : 14;
    if (dist(o, B) <= reach) {
      B.fl = null;
      takeBall(m, o, null);
      return;
    }
  }

  const tgt = m.pl[f.to];
  if (tgt && !isStunned(m, tgt) && dist(tgt, B) <= 14) {
    B.fl = null;
    giveBall(m, tgt);
    return;
  }

  if (arrived) {
    B.fl = null;
    B.vx = 0;
    B.vy = 0;
    B.last = f.from;
    B.lastT = m.t;
    B.lastTeam = f.team;
  }
}

function pickupLoose(m) {
  const B = m.ball;
  let best = null;
  let bd = 13;
  for (const pl of m.pl) {
    if (isStunned(m, pl)) continue;
    if (pl.i === B.last && m.t - B.lastT < 0.4) continue;
    const d = dist(pl, B);
    if (d <= bd) {
      bd = d;
      best = pl;
    }
  }
  if (best) takeBall(m, best, null);
}

function takeBall(m, pl, label) {
  if (label) fx(m, label, pl.x, pl.y - 14);
  if (pl.team === m.off) giveBall(m, pl);
  else liveTurnover(m, pl.team, pl);
}

function giveBall(m, pl) {
  const B = m.ball;
  B.owner = pl.i;
  B.fl = null;
  B.vx = 0;
  B.vy = 0;
  B.lastTeam = pl.team;
  for (const o of m.pl) if (o !== pl) o.charge = null;
  pl.charge = null;
}

// Possession changed in live play: the new offense must clear before a shot counts.
function liveTurnover(m, team, pl) {
  m.off = team;
  m.clr = true;
  m.pc = SHOT_CLOCK;
  giveBall(m, pl);
}

function checkCarrier(m) {
  const B = m.ball;
  if (B.owner < 0) return;
  const c = m.pl[B.owner];
  if (m.clr && c.team === m.off && c.y > CLEAR_Y) {
    m.clr = false;
    fx(m, "CLEARED", c.x, c.y - 14);
  }
  if (outside(c.x, c.y)) {
    fx(m, "OUT", c.x, c.y - 14);
    restart(m, 1 - c.team, MISS_DEAD);
  }
}

function shotClock(m) {
  if (m.ball.fl || m.pc > 0) {
    m.pc -= DT;
    return;
  }
  const B = m.ball;
  fx(m, "CLOCK", B.x, B.y - 14);
  restart(m, 1 - m.off, MISS_DEAD);
}

function outside(x, y) {
  return x < 0 || x > W || y > H || (y < 0 && (x < GOAL_L || x > GOAL_R));
}

// --- bot AI (reacts every ~0.2 s, moves at 90% speed) ----------------------

function botThink(m, pl) {
  const bt = pl.bot;
  if (!bt) return;
  if (m.t >= bt.next) {
    bt.next = m.t + 0.2 + Math.random() * 0.05;
    decideBot(m, pl, bt);
  }
  if (bt.hold && m.t >= bt.shootEnd) bt.hold = 0;
  const inp = pl.input;
  const dx = bt.tx - pl.x;
  const dy = bt.ty - pl.y;
  const d = Math.hypot(dx, dy);
  if (d > 3) {
    inp.x = (dx / d) * 0.9;
    inp.y = (dy / d) * 0.9;
  } else {
    inp.x = 0;
    inp.y = 0;
  }
  inp.b = bt.pulse | bt.hold;
  bt.pulse = 0;
}

function decideBot(m, pl, bt) {
  bt.pulse = 0;
  if (pl.team !== m.off) return decideDefender(m, pl, bt);
  if (m.ball.owner === pl.i) return decideCarrier(m, pl, bt);
  return decideOffBall(m, pl, bt);
}

function decideCarrier(m, pl, bt) {
  const defs = defendersOf(m, pl.team);
  const nd = nearestTo(pl, defs);
  const dd = nd ? dist(nd, pl) : Infinity;

  if (m.clr) {
    bt.tx = pl.x;
    bt.ty = 360;
    return;
  }
  bt.tx = 340 + Math.sin(m.t * 1.3 + pl.i) * 40;
  bt.ty = 70;

  if (nd && dd < 35 && Math.random() < 0.06) {
    bt.pulse = nd.x < pl.x ? BTN.L : BTN.J; // cross away from the defender's side
  } else if (nd && dd < 35 && Math.random() < 0.03) {
    bt.pulse = BTN.K;
  } else if (!laneBlocked(pl, defs) && Math.random() < 0.3) {
    bt.pulse = BTN.I;
  }

  const between = defs.some((d) => dist(d, pl) < 30 && inFront(pl, d));
  if (pl.charge === null && bt.hold === 0 && (inBox(pl) && !between || dist(pl, GOAL_MID) < 120 || m.pc < 3)) {
    const mTarget = clamp(0.79 + gauss() * 0.07, 0.5, 1);
    bt.hold = BTN.SPACE;
    bt.shootEnd = m.t + mTarget * 0.9;
  }

  if (m.N > 1 && pl.charge === null) {
    const caller = m.pl.find((q) => q.team === pl.team && q !== pl && m.t - q.callT <= 0.5);
    if (caller) {
      passBall(m, pl, caller);
      return;
    }
    if (nd && dd < 35 && Math.random() < 0.25) {
      const open = openMate(m, pl);
      if (open) passBall(m, pl, open);
    }
  }
}

function decideOffBall(m, pl, bt) {
  const B = m.ball;
  const defs = defendersOf(m, pl.team);
  if (B.owner < 0 && !B.fl) {
    const mates = m.pl.filter((q) => q.team === pl.team);
    if (nearestTo(B, mates) === pl) {
      bt.tx = B.x;
      bt.ty = B.y;
      return;
    }
  }
  let best = { x: 340, y: 200 };
  let bestScore = -1;
  for (let k = 0; k < 3; k++) {
    const sx = 200 + Math.random() * 280;
    const sy = 120 + Math.random() * 180;
    let md = Infinity;
    for (const d of defs) md = Math.min(md, Math.hypot(d.x - sx, d.y - sy));
    if (md > bestScore) {
      bestScore = md;
      best = { x: sx, y: sy };
    }
  }
  bt.tx = best.x;
  bt.ty = best.y;
  if (Math.random() < 0.1) bt.pulse = BTN.U; // call for the ball
}

function decideDefender(m, pl, bt) {
  const B = m.ball;
  const car = B.owner >= 0 ? m.pl[B.owner] : null;
  if (!car || car.team === pl.team) {
    bt.tx = B.x;
    bt.ty = B.y;
    return;
  }
  const defs = defendersOf(m, pl.team);
  if (nearestTo(car, defs) === pl) {
    const g = unitTo(car, GOAL_MID);
    bt.tx = car.x + g.x * 24;
    bt.ty = car.y + g.y * 24;
    const dd = dist(pl, car);
    if (car.charge !== null && dd < 40) {
      bt.pulse = BTN.SPACE; // block stance
    } else if (dd < 20 && Math.random() < 0.088) {
      bt.pulse = BTN.J; // tackle (1.5 % per tick)
    } else if (dd < 30 && Math.random() < 0.018) {
      bt.pulse = BTN.K; // slide (0.3 % per tick)
    }
    return;
  }
  const targets = m.pl.filter((q) => q.team === car.team && q !== car);
  const a = nearestTo(pl, targets);
  if (!a) {
    bt.tx = car.x;
    bt.ty = car.y;
    return;
  }
  const g = unitTo(a, GOAL_MID);
  bt.tx = a.x + g.x * 24;
  bt.ty = a.y + g.y * 24;
}

// --- helpers ----------------------------------------------------------------

function defendersOf(m, team) {
  return m.pl.filter((q) => q.team !== team);
}

function openMate(m, pl) {
  const defs = defendersOf(m, pl.team);
  const mates = m.pl.filter((q) => q.team === pl.team && q !== pl && defs.every((d) => dist(d, q) >= 40));
  return nearestTo(pl, mates);
}

function laneBlocked(pl, defs) {
  return defs.some((d) => d.y < pl.y && Math.abs(d.x - pl.x) < 30 && pl.y - d.y < 80);
}

function inFront(pl, d) {
  const g = unitTo(pl, GOAL_MID);
  const dl = dist(pl, d) || 1;
  return ((d.x - pl.x) * g.x + (d.y - pl.y) * g.y) / dl > 0.5;
}

function nearestTo(pt, arr) {
  let best = null;
  let bd = Infinity;
  for (const q of arr) {
    const d = dist(pt, q);
    if (d < bd) {
      bd = d;
      best = q;
    }
  }
  return best;
}

function unitTo(a, b, fallback) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  if (d < 1e-6) return fallback || { x: 0, y: -1 };
  return { x: dx / d, y: dy / d };
}

function moveDir(pl) {
  const mag = Math.hypot(pl.input.x, pl.input.y);
  if (mag <= 0.2) return null;
  return { x: pl.input.x / mag, y: pl.input.y / mag };
}

function inBox(pt) {
  return pt.x >= BOX.x0 && pt.x <= BOX.x1 && pt.y <= BOX.y1;
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clampPlayer(pl) {
  pl.x = clamp(pl.x, -12, W + 12);
  pl.y = clamp(pl.y, -12, H + 12);
}

function gauss() {
  const u = Math.random() || 1e-9;
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = arr[i];
    arr[i] = arr[j];
    arr[j] = t;
  }
  return arr;
}

function expected(ra, rb) {
  return 1 / (1 + Math.pow(10, (rb - ra) / 400));
}

function eloKey(name) {
  return "elo:" + String(name || "").toLowerCase();
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function clampInt(v, lo, hi, def) {
  const n = parseInt(v, 10);
  if (!Number.isFinite(n)) return def;
  return clamp(n, lo, hi);
}

function clampUnit(v) {
  return typeof v === "number" && Number.isFinite(v) ? clamp(v, -1, 1) : 0;
}

function r1(v) {
  return Math.round(v * 10) / 10;
}

function r2(v) {
  return Math.round(v * 100) / 100;
}

function json(obj) {
  return new Response(JSON.stringify(obj), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...SECURITY },
  });
}

function sanitizeName(v) {
  const s = String(v == null ? "" : v)
    .replace(/[^A-Za-z0-9 _-]/g, "")
    .trim()
    .slice(0, 16)
    .trim();
  return s || "Player";
}
