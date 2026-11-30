// pitchlab Worker: static site + Breakaway 1v1 multiplayer.
// build.mjs prepends `const ASSETS = { "/path": "text", ... };` to this file.

const W = 1000;
const H = 600;
const GOAL_TOP = 210;
const GOAL_BOT = 390;
const R_P = 18;
const R_B = 10;
const MAX_SPEED = 300;
const ACCEL = 2400;
const BALL_MAX = 1100;
const BALL_DAMP = 0.985;
const KICK_SPEED = 750;
const KICK_RANGE = R_P + R_B + 14;
const KICK_COOLDOWN = 300;
const DT = 1 / 30;
const TICK_MS = 1000 / 30;
const MATCH_SECS = 90;
const GOAL_TARGET = 5;
const GOAL_PAUSE_MS = 1500;
const QUICK_BOT_MS = 8000;
const END_CLOSE_MS = 2000;
const BOT_SPEED = 0.85;
const BOT_NAME = "Pitchbot";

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

  if (path === "/api/stats") {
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
// Arena: one global Durable Object that owns matchmaking and every live match.
// ---------------------------------------------------------------------------

export class Arena {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.games = 0;
    this.players = new Set(); // open human sockets
    this.quickWait = null; // player waiting in the quick queue
    this.rooms = new Map(); // code -> { members: Set<player>, match }
    this.matches = new Set();
    this.ready = Promise.resolve(ctx.storage.get("games"))
      .then((v) => {
        this.games = typeof v === "number" ? v : 0;
      })
      .catch(() => {});
  }

  async fetch(request) {
    await this.ready;
    const url = new URL(request.url);

    if (url.pathname === "/api/stats") {
      return new Response(JSON.stringify({ online: this.players.size, games: this.games }), {
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...SECURITY },
      });
    }

    if (url.pathname !== "/ws") return new Response("Not found", { status: 404 });
    if ((request.headers.get("Upgrade") || "").toLowerCase() !== "websocket") {
      return new Response("Expected WebSocket upgrade", { status: 426 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    server.accept();

    const mode = url.searchParams.get("mode") || "quick";
    const p = {
      ws: server,
      alive: true,
      name: sanitizeName(url.searchParams.get("name")),
      mode,
      input: { x: 0, y: 0, k: false },
      match: null,
      side: -1,
      room: null,
      waitTimer: null,
    };

    server.addEventListener("message", (ev) => this.onMessage(p, ev.data));
    server.addEventListener("close", () => this.drop(p));
    server.addEventListener("error", () => this.drop(p));

    this.players.add(p);
    this.send(p, { t: "hello", online: this.players.size, games: this.games });

    try {
      this.route(p, mode, url.searchParams.get("code"));
    } catch (err) {
      console.log("route error", err && err.stack);
      this.fail(p, "Server error. Try again.");
    }

    return new Response(null, { status: 101, webSocket: client });
  }

  route(p, mode, codeParam) {
    if (mode === "quick") return this.joinQuick(p);
    if (mode === "bot") return this.createMatch(p, null, null);
    if (mode === "room") {
      const code = String(codeParam || "").toUpperCase();
      if (!/^[A-Z0-9]{4}$/.test(code)) return this.fail(p, "Room codes are 4 letters or digits.");
      return this.joinRoom(p, code);
    }
    return this.fail(p, "Unknown mode.");
  }

  // --- socket plumbing ------------------------------------------------------

  onMessage(p, raw) {
    try {
      if (!p.alive || typeof raw !== "string" || raw.length > 512) return;
      const msg = JSON.parse(raw);
      if (!msg || typeof msg !== "object") return;
      if (msg.t === "ping") return this.send(p, { t: "pong" });
      if (msg.t === "in") {
        p.input.x = clampUnit(msg.x);
        p.input.y = clampUnit(msg.y);
        p.input.k = msg.k === true;
      }
    } catch (err) {
      // malformed frame: ignore
    }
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

  fail(p, msg) {
    this.send(p, { t: "error", msg });
    this.drop(p);
  }

  drop(p) {
    if (!p || !p.alive) return;
    p.alive = false;
    this.players.delete(p);
    clearTimeout(p.waitTimer);
    p.waitTimer = null;
    if (this.quickWait === p) this.quickWait = null;

    if (p.room) {
      const room = this.rooms.get(p.room);
      if (room) {
        room.members.delete(p);
        if (room.members.size === 0 && !room.match) this.rooms.delete(p.room);
      }
      p.room = null;
    }

    const m = p.match;
    p.match = null;
    if (m && !m.ended) this.endMatch(m, 1 - p.side, "forfeit", p);

    try {
      p.ws.close(1000, "bye");
    } catch (err) {
      // already closed
    }
  }

  // --- matchmaking ----------------------------------------------------------

  joinQuick(p) {
    const other = this.quickWait;
    if (other && other.alive && !other.match && other !== p) {
      this.quickWait = null;
      clearTimeout(other.waitTimer);
      other.waitTimer = null;
      this.createMatch(other, p, null);
      return;
    }
    this.quickWait = p;
    this.send(p, { t: "wait", mode: "quick" });
    p.waitTimer = setTimeout(() => {
      p.waitTimer = null;
      if (this.quickWait === p && p.alive) {
        this.quickWait = null;
        this.createMatch(p, null, null);
      }
    }, QUICK_BOT_MS);
  }

  joinRoom(p, code) {
    let room = this.rooms.get(code);
    if (!room) {
      room = { members: new Set(), match: null };
      this.rooms.set(code, room);
    }
    if (room.match || room.members.size >= 2) return this.fail(p, "Room full");

    room.members.add(p);
    p.room = code;
    if (room.members.size === 2) {
      const [a, b] = room.members;
      this.createMatch(a, b, code);
      return;
    }
    this.send(p, { t: "wait", mode: "room", code });
  }

  createMatch(a, b, code) {
    const m = {
      humans: [a, b], // null slot = bot
      names: [a ? a.name : BOT_NAME, b ? b.name : BOT_NAME],
      pos: [
        { x: 250, y: 300, vx: 0, vy: 0 },
        { x: 750, y: 300, vx: 0, vy: 0 },
      ],
      ball: { x: 500, y: 300, vx: 0, vy: 0 },
      inputs: [a ? a.input : { x: 0, y: 0, k: false }, b ? b.input : { x: 0, y: 0, k: false }],
      bot: [
        { t: 0, x: 0, y: 0 },
        { t: 0, x: 0, y: 0 },
      ],
      lastKick: [-1e9, -1e9],
      sc: [0, 0],
      clock: MATCH_SECS,
      resetAt: 0,
      ended: false,
      room: code,
      timer: null,
      closeTimer: null,
    };

    for (let s = 0; s < 2; s++) {
      const h = m.humans[s];
      if (!h) continue;
      h.match = m;
      h.side = s;
      h.input.x = 0;
      h.input.y = 0;
      h.input.k = false;
      clearTimeout(h.waitTimer);
      h.waitTimer = null;
      this.send(h, {
        t: "start",
        side: s,
        names: m.names,
        W,
        H,
        goalTop: GOAL_TOP,
        goalBot: GOAL_BOT,
        dur: MATCH_SECS,
      });
    }

    if (code) {
      const room = this.rooms.get(code);
      if (room) room.match = m;
    }
    this.matches.add(m);
    m.timer = setInterval(() => this.runTick(m), TICK_MS);
  }

  endMatch(m, winner, reason, skip) {
    if (m.ended) return;
    m.ended = true;
    clearInterval(m.timer);
    m.timer = null;
    this.matches.delete(m);

    if (m.room) {
      const room = this.rooms.get(m.room);
      if (room && room.match === m) this.rooms.delete(m.room);
    }

    this.games += 1;
    this.saveGames();

    const msg = JSON.stringify({ t: "end", sc: [m.sc[0], m.sc[1]], winner, reason });
    for (const h of m.humans) {
      if (!h) continue;
      h.match = null;
      if (h !== skip) this.sendRaw(h, msg);
    }

    m.closeTimer = setTimeout(() => {
      m.closeTimer = null;
      for (const h of m.humans) if (h) this.drop(h);
    }, END_CLOSE_MS);
  }

  saveGames() {
    Promise.resolve()
      .then(() => this.ctx.storage.put("games", this.games))
      .catch(() => {});
  }

  // --- match loop -----------------------------------------------------------

  runTick(m) {
    try {
      this.tick(m);
    } catch (err) {
      console.log("tick error", err && err.stack);
      this.endMatch(m, winnerOf(m), "time");
    }
  }

  tick(m) {
    if (m.ended) return;
    const now = Date.now();

    for (let s = 0; s < 2; s++) if (!m.humans[s]) botThink(m, s, now);

    if (m.resetAt) {
      if (now >= m.resetAt) {
        resetPositions(m);
        m.resetAt = 0;
      }
    } else {
      const scorer = stepPhysics(m, now);
      if (scorer >= 0) {
        m.sc[scorer] += 1;
        m.resetAt = now + GOAL_PAUSE_MS;
        this.broadcast(m, { t: "goal", by: scorer, sc: [m.sc[0], m.sc[1]] });
        if (m.sc[scorer] >= GOAL_TARGET) {
          this.endMatch(m, scorer, "score");
          return;
        }
      } else {
        m.clock -= DT;
        if (m.clock <= 0) {
          m.clock = 0;
          this.endMatch(m, winnerOf(m), "time");
          return;
        }
      }
    }

    this.broadcastState(m);
  }

  broadcastState(m) {
    const a = m.pos[0];
    const b = m.pos[1];
    this.broadcastRaw(
      m,
      JSON.stringify({
        t: "s",
        p: [
          [r1(a.x), r1(a.y)],
          [r1(b.x), r1(b.y)],
        ],
        b: [r1(m.ball.x), r1(m.ball.y)],
        sc: [m.sc[0], m.sc[1]],
        tm: r1(Math.max(0, m.clock)),
      }),
    );
  }

  broadcast(m, obj) {
    this.broadcastRaw(m, JSON.stringify(obj));
  }

  broadcastRaw(m, str) {
    for (const h of m.humans) if (h) this.sendRaw(h, str);
  }
}

// ---------------------------------------------------------------------------
// Physics and bot (pure functions over match state).
// ---------------------------------------------------------------------------

function resetPositions(m) {
  m.pos[0] = { x: 250, y: 300, vx: 0, vy: 0 };
  m.pos[1] = { x: 750, y: 300, vx: 0, vy: 0 };
  m.ball = { x: W / 2, y: H / 2, vx: 0, vy: 0 };
}

// Advances one 30 Hz step. Returns the side that scored (0|1) or -1.
function stepPhysics(m, now) {
  const P = m.pos;
  const B = m.ball;

  for (let s = 0; s < 2; s++) {
    const pl = P[s];
    const inp = m.inputs[s];
    let ix = inp.x;
    let iy = inp.y;
    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    const maxDv = ACCEL * DT;
    pl.vx += clamp(ix * MAX_SPEED - pl.vx, -maxDv, maxDv);
    pl.vy += clamp(iy * MAX_SPEED - pl.vy, -maxDv, maxDv);
    pl.x += pl.vx * DT;
    pl.y += pl.vy * DT;
    clampPlayer(pl);
  }

  // player vs player
  const ax = P[1].x - P[0].x;
  const ay = P[1].y - P[0].y;
  const dd = Math.hypot(ax, ay);
  const minPP = 2 * R_P;
  if (dd < minPP) {
    const nx = dd > 0 ? ax / dd : 1;
    const ny = dd > 0 ? ay / dd : 0;
    const push = (minPP - dd) / 2;
    P[0].x -= nx * push;
    P[0].y -= ny * push;
    P[1].x += nx * push;
    P[1].y += ny * push;
    clampPlayer(P[0]);
    clampPlayer(P[1]);
  }

  // kicks and player vs ball
  for (let s = 0; s < 2; s++) {
    const pl = P[s];
    const dx = B.x - pl.x;
    const dy = B.y - pl.y;
    const d = Math.hypot(dx, dy);
    const nx = d > 0 ? dx / d : s === 0 ? 1 : -1;
    const ny = d > 0 ? dy / d : 0;

    if (m.inputs[s].k && d < KICK_RANGE && now - m.lastKick[s] >= KICK_COOLDOWN) {
      B.vx = nx * KICK_SPEED;
      B.vy = ny * KICK_SPEED;
      m.lastKick[s] = now;
    }

    const minBP = R_P + R_B;
    if (d < minBP) {
      const push = minBP - d;
      B.x += nx * push;
      B.y += ny * push;
      const vn = pl.vx * nx + pl.vy * ny;
      if (vn > 0) {
        B.vx += nx * vn;
        B.vy += ny * vn;
      }
    }
  }

  // ball motion
  B.vx *= BALL_DAMP;
  B.vy *= BALL_DAMP;
  const sp = Math.hypot(B.vx, B.vy);
  if (sp > BALL_MAX) {
    B.vx *= BALL_MAX / sp;
    B.vy *= BALL_MAX / sp;
  }
  B.x += B.vx * DT;
  B.y += B.vy * DT;

  if (B.y < R_B) {
    B.y = R_B;
    B.vy = -B.vy * 0.8;
  } else if (B.y > H - R_B) {
    B.y = H - R_B;
    B.vy = -B.vy * 0.8;
  }

  const inMouth = B.y >= GOAL_TOP && B.y <= GOAL_BOT;
  if (inMouth && B.x > W) return 0; // side 0 attacks the right goal
  if (inMouth && B.x < 0) return 1; // side 1 attacks the left goal
  if (!inMouth) {
    if (B.x < R_B) {
      B.x = R_B;
      B.vx = -B.vx * 0.8;
    } else if (B.x > W - R_B) {
      B.x = W - R_B;
      B.vx = -B.vx * 0.8;
    }
  }
  return -1;
}

function botThink(m, s, now) {
  const me = m.pos[s];
  const ball = m.ball;
  const inp = m.inputs[s];
  const bot = m.bot[s];
  const goalX = s === 0 ? W : 0;

  if (now >= bot.t) {
    bot.t = now + 250 + Math.random() * 250;
    bot.x = (Math.random() - 0.5) * 24;
    bot.y = (Math.random() - 0.5) * 24;
  }

  // unit vector from the goal it attacks toward the ball
  let gx = ball.x - goalX;
  let gy = ball.y - H / 2;
  const gl = Math.hypot(gx, gy) || 1;
  gx /= gl;
  gy /= gl;

  // get behind the ball (away from the goal), then go through it
  const behindX = ball.x + gx * 34 + bot.x;
  const behindY = ball.y + gy * 34 + bot.y;
  const toBehind = Math.hypot(behindX - me.x, behindY - me.y);
  const tx = toBehind > 14 ? behindX : ball.x;
  const ty = toBehind > 14 ? behindY : ball.y;

  const dx = tx - me.x;
  const dy = ty - me.y;
  const dl = Math.hypot(dx, dy);
  if (dl > 3) {
    inp.x = (dx / dl) * BOT_SPEED;
    inp.y = (dy / dl) * BOT_SPEED;
  } else {
    inp.x = 0;
    inp.y = 0;
  }

  // kick when in range and roughly lined up toward the goal
  const ex = ball.x - me.x;
  const ey = ball.y - me.y;
  const el = Math.hypot(ex, ey);
  const facing = el > 0 ? -((ex / el) * gx + (ey / el) * gy) : 0;
  inp.k = el < KICK_RANGE - 2 && facing > 0.5;
}

function clampPlayer(pl) {
  if (pl.x < R_P) {
    pl.x = R_P;
    pl.vx = 0;
  } else if (pl.x > W - R_P) {
    pl.x = W - R_P;
    pl.vx = 0;
  }
  if (pl.y < R_P) {
    pl.y = R_P;
    pl.vy = 0;
  } else if (pl.y > H - R_P) {
    pl.y = H - R_P;
    pl.vy = 0;
  }
}

function winnerOf(m) {
  if (m.sc[0] > m.sc[1]) return 0;
  if (m.sc[1] > m.sc[0]) return 1;
  return -1;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function clampUnit(v) {
  return typeof v === "number" && Number.isFinite(v) ? clamp(v, -1, 1) : 0;
}

function r1(v) {
  return Math.round(v * 10) / 10;
}

function sanitizeName(v) {
  const s = String(v == null ? "" : v)
    .replace(/[^A-Za-z0-9 _-]/g, "")
    .trim()
    .slice(0, 16)
    .trim();
  return s || "Player";
}
