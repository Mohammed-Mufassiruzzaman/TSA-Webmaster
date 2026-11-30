// render2d.js: top-down 2D renderer for pitchlab take-on.
// Exports createRenderer(container, info) with the shared interface: frame(view), fx(evt), resize(), destroy().

const W = 680, H = 525;
const GOAL_L = 303.5, GOAL_R = 376.5, NET_D = 18;
const BOX_X0 = 138.5, BOX_X1 = 541.5, BOX_Y1 = 165;
const SIX_X0 = 248.5, SIX_X1 = 431.5, SIX_Y1 = 55;
const SPOT_X = 340, SPOT_Y = 110, ARC_R = 91.5, CLEAR_Y = 330;
const PLAYER_R = 9, BALL_R = 3.5;

const TEAM = ['#FFCD57', '#5AB0FF'];
const SHORTS = ['#B88A1A', '#2A5C9E'];
const GOLD = '#FFCD57';
const LINE = 'rgba(201,162,39,0.7)';
const CYAN = '#3DD9EB', RED = '#E5484D', GREEN = '#22C55E', AMBER = '#F5A524';
const TAU = Math.PI * 2;
const VX0 = -40, VX1 = W + 40, VY0 = -46, VY1 = H + 16;
const FX_LIFE = 900, TRAIL_N = 45, FX_MAX = 24;
const FX_COL = {
  'ANKLES!': RED, WALLED: RED, STRIPPED: RED,
  GREEN: GREEN, EARLY: AMBER, LATE: AMBER,
  GOAL: GOLD, '+2': GOLD,
};
const FONT = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export function createRenderer(container, info) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const fxList = [];
  const trails = new Map();
  let cssW = 0, cssH = 0, dpr = 1, s = 1, ox = 0, oy = 0;
  let fitW = -1, fitH = -1;

  function fit() {
    cssW = Math.max(1, container.clientWidth);
    cssH = Math.max(1, container.clientHeight);
    fitW = container.clientWidth;
    fitH = container.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const pad = 14;
    s = Math.min((cssW - pad * 2) / (VX1 - VX0), (cssH - pad * 2) / (VY1 - VY0));
    ox = (cssW - (VX1 - VX0) * s) / 2 - VX0 * s;
    oy = (cssH - (VY1 - VY0) * s) / 2 - VY0 * s;
  }

  function ensureFit() {
    if (container.clientWidth !== fitW || container.clientHeight !== fitH) fit();
  }

  function pitch() {
    ctx.fillStyle = '#16191F';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.018)';
    for (let y = 0; y < H; y += 44) ctx.fillRect(0, y, W, 22);
    const g = ctx.createRadialGradient(W / 2, H * 0.42, W * 0.1, W / 2, H * 0.42, W * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function lines() {
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'butt';
    // touchlines, goal line and halfway line
    ctx.strokeRect(1.1, 1.1, W - 2.2, H - 2.2);
    // penalty box and six-yard box (open at the goal line)
    ctx.beginPath();
    ctx.moveTo(BOX_X0, 0); ctx.lineTo(BOX_X0, BOX_Y1); ctx.lineTo(BOX_X1, BOX_Y1); ctx.lineTo(BOX_X1, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(SIX_X0, 0); ctx.lineTo(SIX_X0, SIX_Y1); ctx.lineTo(SIX_X1, SIX_Y1); ctx.lineTo(SIX_X1, 0);
    ctx.stroke();
    // penalty spot
    ctx.fillStyle = LINE;
    ctx.beginPath(); ctx.arc(SPOT_X, SPOT_Y, 2.6, 0, TAU); ctx.fill();
    // arc outside the box only (y > BOX_Y1)
    const th = Math.asin((BOX_Y1 - SPOT_Y) / ARC_R);
    ctx.beginPath(); ctx.arc(SPOT_X, SPOT_Y, ARC_R, th, Math.PI - th); ctx.stroke();
    // center circle, half above the halfway line
    ctx.beginPath(); ctx.arc(SPOT_X, H, ARC_R, Math.PI, TAU); ctx.stroke();
  }

  function goal() {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(GOAL_L, -NET_D, GOAL_R - GOAL_L, NET_D);
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let x = GOAL_L; x <= GOAL_R + 0.1; x += 6) { ctx.moveTo(x, -NET_D); ctx.lineTo(x, 0); }
    for (let y = -NET_D; y <= 0.1; y += 6) { ctx.moveTo(GOAL_L, y); ctx.lineTo(GOAL_R, y); }
    ctx.stroke();
    ctx.strokeStyle = '#F4F4F4';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(GOAL_L, 0); ctx.lineTo(GOAL_L, -NET_D);
    ctx.moveTo(GOAL_R, 0); ctx.lineTo(GOAL_R, -NET_D);
    ctx.moveTo(GOAL_L, -NET_D); ctx.lineTo(GOAL_R, -NET_D);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.strokeStyle = '#F4F4F4';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(GOAL_L, 0); ctx.lineTo(GOAL_R, 0); ctx.stroke();
  }

  function brand() {
    ctx.fillStyle = GOLD;
    ctx.font = `700 ${13 / s}px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('pitchlab take-on', 0, -26);
  }

  function drawTrails(players) {
    const seen = new Set();
    for (const p of players) {
      seen.add(p.i);
      let t = trails.get(p.i);
      if (!t) { t = []; trails.set(p.i, t); }
      const last = t[t.length - 1];
      if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 0.4) {
        t.push({ x: p.x, y: p.y });
        if (t.length > TRAIL_N) t.shift();
      }
    }
    for (const i of [...trails.keys()]) if (!seen.has(i)) trails.delete(i);
    for (const p of players) {
      const t = trails.get(p.i);
      if (!t || t.length < 2) continue;
      const col = p.team ? RED : '#E6E6E6';
      ctx.strokeStyle = col;
      ctx.lineCap = 'round';
      for (let j = 1; j < t.length; j++) {
        const a = t[j - 1], b = t[j];
        if (Math.hypot(b.x - a.x, b.y - a.y) > 60) continue;
        const k = j / (t.length - 1);
        ctx.globalAlpha = k * 0.45;
        ctx.lineWidth = 1 + 2.4 * k;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.lineCap = 'butt';
  }

  function star(x, y, r, col) {
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rr = k % 2 === 0 ? r : r * 0.42;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = 'rgba(14,17,23,0.7)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  function drawShots(shots) {
    for (const sh of shots || []) {
      if (sh.made) star(sh.x, sh.y, 7, GOLD);
      else {
        ctx.fillStyle = RED;
        ctx.beginPath(); ctx.arc(sh.x, sh.y, 3.2, 0, TAU); ctx.fill();
      }
    }
  }

  function clearLine(clr) {
    if (!clr) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(229,72,77,0.85)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(0, CLEAR_Y); ctx.lineTo(W, CLEAR_Y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = RED;
    ctx.font = `800 ${11 / s}px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('CLEAR IT', W - 10, CLEAR_Y - 8);
    ctx.restore();
  }

  function tri(x, y, col, r) {
    ctx.beginPath();
    ctx.moveTo(x - r, y - r * 0.8);
    ctx.lineTo(x + r, y - r * 0.8);
    ctx.lineTo(x, y + r * 0.6);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  function drawPlayer(p) {
    // Drawn about twice the collision radius so figures read like the reference's big sprites.
    const R = PLAYER_R * 1.9, x = p.x, y = p.y;
    const team = p.team ? 1 : 0;
    const st = p.st | 0;
    const stunned = st === 7;
    const shirt = stunned ? '#8A8F98' : TEAM[team];
    const shorts = stunned ? '#4A4F57' : SHORTS[team];
    const skin = stunned ? '#B59A84' : '#E8C39E';

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(x, y + 2, R * 1.15, R * 0.85, 0, 0, TAU); ctx.fill();
    if (p.you) {
      ctx.strokeStyle = CYAN;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(x, y, R + 4, 0, TAU); ctx.stroke();
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((p.face || 0) + (stunned ? 0.5 : 0));
    if (st === 5) ctx.scale(1.5, 0.7);

    // arms: out to the sides when blocking, forward when charging, relaxed otherwise
    ctx.fillStyle = skin;
    if (st === 6) {
      ctx.beginPath(); ctx.ellipse(R * 0.1, -R * 1.35, R * 0.55, R * 0.22, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(R * 0.1, R * 1.35, R * 0.55, R * 0.22, 0, 0, TAU); ctx.fill();
    } else if (st === 8) {
      ctx.beginPath(); ctx.ellipse(R * 0.6, -R * 0.6, R * 0.5, R * 0.2, -0.5, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(R * 0.6, R * 0.6, R * 0.5, R * 0.2, 0.5, 0, TAU); ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(-R * 0.05, -R * 0.92, R * 0.42, R * 0.2, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-R * 0.05, R * 0.92, R * 0.42, R * 0.2, 0, 0, TAU); ctx.fill();
    }
    // shorts
    ctx.fillStyle = shorts;
    ctx.beginPath(); ctx.ellipse(-R * 0.4, 0, R * 0.5, R * 0.78, 0, 0, TAU); ctx.fill();
    // torso
    ctx.fillStyle = shirt;
    ctx.beginPath(); ctx.ellipse(0, 0, R * 0.62, R * 0.92, 0, 0, TAU); ctx.fill();
    // head and hair
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(R * 0.3, 0, R * 0.42, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3A2A1E';
    ctx.beginPath(); ctx.arc(R * 0.22, 0, R * 0.3, 0, TAU); ctx.fill();
    ctx.restore();

    // shirt number, upright
    ctx.fillStyle = team ? '#FFFFFF' : '#0E1117';
    ctx.font = `800 ${8}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String((p.i % 11) + 1), x - R * 0.1, y);

    if (p.you) tri(x, y - R * 1.75, '#FFFFFF', 5);
    else if (p.carrier) tri(x, y - R * 1.55, TEAM[team], 4.2);
  }

  function drawBall(b) {
    if (!b) return;
    const z = b.z || 0;
    ctx.fillStyle = `rgba(0,0,0,${Math.max(0.2, 0.5 - z * 0.012)})`;
    ctx.beginPath();
    ctx.ellipse(b.x, b.y + 0.5, BALL_R * (1 + z * 0.04), BALL_R * 0.6 * (1 + z * 0.02), 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(b.x, b.y - z, BALL_R, 0, TAU); ctx.fill(); ctx.stroke();
  }

  function drawMeter(view) {
    if (!view.meter) return;
    const p = view.players.find((q) => q.i === view.meter.i);
    if (!p) return;
    const m = Math.max(0, Math.min(1, view.meter.m || 0));
    const g0 = view.green ? view.green[0] : 0.74, g1 = view.green ? view.green[1] : 0.84;
    const w = 6 / s, h = 40 / s;
    const bx = p.x + PLAYER_R * 1.9 + 8 / s, by = p.y - h / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(bx, by, w, h);
    ctx.fillStyle = 'rgba(34,197,94,0.55)';
    ctx.fillRect(bx, by + h * (1 - g1), w, h * (g1 - g0));
    const inWin = m >= g0 && m <= g1;
    ctx.fillStyle = inWin ? GREEN : '#E6E6E6';
    ctx.fillRect(bx, by + h * (1 - m), w, h * m);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(bx - 2 / s, by + h * (1 - m) - 0.8 / s, w + 4 / s, 1.6 / s);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1 / s;
    ctx.strokeRect(bx, by, w, h);
  }

  function drawFx(now) {
    for (let i = fxList.length - 1; i >= 0; i--) {
      const f = fxList[i];
      const age = (now - f.t) / FX_LIFE;
      if (age >= 1) { fxList.splice(i, 1); continue; }
      const e = 1 - (1 - age) * (1 - age);
      const alpha = age < 0.7 ? 1 : (1 - age) / 0.3;
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `italic 900 ${16 / s}px ${FONT}`;
      ctx.lineJoin = 'round';
      const y = f.y - 30 * e;
      ctx.lineWidth = 4 / s;
      ctx.strokeStyle = 'rgba(14,17,23,0.9)';
      ctx.strokeText(f.k, f.x, y);
      ctx.fillStyle = FX_COL[f.k] || '#FFFFFF';
      ctx.fillText(f.k, f.x, y);
      if (f.k === 'GOAL' && f.pts) {
        ctx.font = `italic 900 ${34 / s}px ${FONT}`;
        const by = 60 - 14 * e;
        ctx.lineWidth = 5 / s;
        ctx.strokeText('+' + f.pts, f.x, by);
        ctx.fillStyle = GOLD;
        ctx.fillText('+' + f.pts, f.x, by);
      }
      ctx.globalAlpha = 1;
    }
  }

  function frame(view) {
    ensureFit();
    const now = typeof view.now === 'number' ? view.now : performance.now();
    const players = view.players || [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0E1117';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);

    pitch();
    lines();
    goal();
    brand();
    clearLine(view.clr);
    drawTrails(players);
    drawShots(view.shots);

    const order = players.slice().sort((a, b) => a.y - b.y);
    for (const p of order) drawPlayer(p);
    drawBall(view.ball);
    drawMeter(view);
    drawFx(now);
    ctx.textBaseline = 'alphabetic';
  }

  function fx(evt) {
    if (!evt) return;
    fxList.push({
      k: String(evt.k || '').toUpperCase(),
      x: Number(evt.x) || 0,
      y: Number(evt.y) || 0,
      pts: Number(evt.pts) || 0,
      t: performance.now(),
    });
    while (fxList.length > FX_MAX) fxList.shift();
  }

  fit();

  return {
    frame,
    fx,
    resize() { fit(); },
    destroy() {
      try { canvas.remove(); } catch (e) {}
      fxList.length = 0;
      trails.clear();
    },
  };
}
