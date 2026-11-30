// Take-On 3D renderer (spec v2, "3D renderer" section). Owned by worker C.
// Interface: createRenderer(container, info) -> { frame(view), fx(evt), resize(), destroy() }.

import * as THREE from "/vendor/three.module.min.js";

const W = 680, H = 525;
const GOAL_L = 303.5, GOAL_R = 376.5, Z_BAR = 24;
const BOX_X0 = 138.5, BOX_X1 = 541.5, BOX_Y1 = 165;
const SIX_X0 = 248.5, SIX_X1 = 431.5, SIX_Y1 = 55;
const SPOT = [340, 110], ARC_R = 91.5, CLEAR_Y = 330, CHECK = [340, 430];
const TEAM_HEX = ["#FFCD57", "#5AB0FF"];
const YOU_HEX = "#3DD9EB";
const RED = "#E5484D", GREEN = "#22C55E", AMBER = "#FFB020", GOLD = "#FFCD57";
const FX_HEX = { ANKLES: RED, WALLED: RED, STRIPPED: RED, GREEN, EARLY: AMBER, LATE: AMBER, GOAL: GOLD, "+2": GOLD, "+1": GOLD };
const TAU = Math.PI * 2;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const PX = 2;                       // canvas pixels per pitch unit
const TAG_H = 0.034;                // name tag height as a fraction of viewport height
const BALL_R = 0.35;

// pitch (x, y) -> three (X, Z); pitch z -> three Y
const mx = (x) => x / 10 - 34;
const mz = (y) => y / 10 - 26.25;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
function lerpAng(a, b, k) {
  let d = b - a;
  while (d > Math.PI) d -= TAU;
  while (d < -Math.PI) d += TAU;
  return a + d * k;
}

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
  g.closePath();
}

function pentagon(g, cx, cy, r) {
  g.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * TAU) / 5;
    const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a);
    if (i) g.lineTo(px, py); else g.moveTo(px, py);
  }
  g.closePath();
  g.fill();
}

function mulberry(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRenderer(container, info) {
  // ---- capability check: clear error so game-core can fall back to 2D ----
  const probe = document.createElement("canvas");
  let gl = null;
  try {
    gl = probe.getContext("webgl2") || probe.getContext("webgl") || probe.getContext("experimental-webgl");
  } catch (e) {
    gl = null;
  }
  if (!gl) throw new Error("WebGL is not available in this browser");
  try { gl.getExtension("WEBGL_lose_context")?.loseContext(); } catch (e) { /* ignore */ }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch (e) {
    throw new Error("Could not start the WebGL renderer: " + (e && e.message ? e.message : e));
  }

  let destroyed = false;
  const canvas = renderer.domElement;
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none";
  if (getComputedStyle(container).position === "static") container.style.position = "relative";
  container.appendChild(canvas);
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setClearColor(0x9fd3f2, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 1, 400);

  // Everything GPU-side we create goes into `owned` so destroy() can free it.
  const owned = new Set();
  const own = (o) => { owned.add(o); return o; };
  const release = (o) => { if (!o) return; try { o.dispose(); } catch (e) { /* ignore */ } owned.delete(o); };
  const geo = (g) => own(g);
  const lamb = (opts) => own(new THREE.MeshLambertMaterial(opts));
  const basic = (opts) => own(new THREE.MeshBasicMaterial(opts));
  const canvasTex = (c) => {
    const t = own(new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const mkCanvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

  // ---- sky ----
  {
    const c = mkCanvas(4, 256);
    const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#4FA8EC");
    gr.addColorStop(0.7, "#A9DBF7");
    gr.addColorStop(1, "#E4F4FC");
    g.fillStyle = gr;
    g.fillRect(0, 0, 4, 256);
    scene.background = canvasTex(c);
  }

  // ---- lights ----
  scene.add(new THREE.HemisphereLight(0xdff1ff, 0x5b7a3a, 1.05));
  {
    const sun = new THREE.DirectionalLight(0xfff4e0, 1.15);
    sun.position.set(-18, 40, 26);
    scene.add(sun);
  }

  // ---- ground, apron, pitch ----
  const ground = new THREE.Mesh(geo(new THREE.PlaneGeometry(260, 260)), lamb({ color: 0xa9adb0 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  scene.add(ground);

  const apron = new THREE.Mesh(geo(new THREE.PlaneGeometry(72, 66)), lamb({ color: 0x3a7f3a }));
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(0, 0.0, 0);
  scene.add(apron);

  const pitchCanvas = mkCanvas(W * PX, H * PX);
  {
    const g = pitchCanvas.getContext("2d");
    const N = 8, sw = (W / N) * PX;
    for (let i = 0; i < N; i++) {
      g.fillStyle = i % 2 ? "#3F9443" : "#4AA24E";
      g.fillRect(i * sw, 0, sw + 1, H * PX);
    }
    const P = (v) => v * PX;
    g.strokeStyle = "#F4F7F2";
    g.fillStyle = "#F4F7F2";
    g.lineWidth = 2.6;
    g.lineJoin = "miter";
    g.strokeRect(1.3, 1.3, W * PX - 2.6, H * PX - 2.6);       // touchlines, goal line, halfway line
    g.beginPath();                                             // penalty box
    g.moveTo(P(BOX_X0), 0); g.lineTo(P(BOX_X0), P(BOX_Y1)); g.lineTo(P(BOX_X1), P(BOX_Y1)); g.lineTo(P(BOX_X1), 0);
    g.stroke();
    g.beginPath();                                             // six-yard box
    g.moveTo(P(SIX_X0), 0); g.lineTo(P(SIX_X0), P(SIX_Y1)); g.lineTo(P(SIX_X1), P(SIX_Y1)); g.lineTo(P(SIX_X1), 0);
    g.stroke();
    g.beginPath();                                             // penalty arc, only outside the box (y > 165)
    const a = Math.asin((BOX_Y1 - SPOT[1]) / ARC_R);
    g.arc(P(SPOT[0]), P(SPOT[1]), ARC_R * PX, a, Math.PI - a);
    g.stroke();
    g.beginPath();                                             // halfway circle, upper half
    g.arc(P(340), P(H), ARC_R * PX, Math.PI, TAU);
    g.stroke();
    g.beginPath(); g.arc(P(SPOT[0]), P(SPOT[1]), 2.6 * PX, 0, TAU); g.fill();
    g.beginPath(); g.arc(P(340), P(H), 2.6 * PX, 0, TAU); g.fill();
    g.beginPath(); g.arc(P(CHECK[0]), P(CHECK[1]), 2.2 * PX, 0, TAU); g.fill();
  }
  const pitch = new THREE.Mesh(
    geo(new THREE.PlaneGeometry(W / 10, H / 10)),
    lamb({ map: canvasTex(pitchCanvas) })
  );
  pitch.rotation.x = -Math.PI / 2;     // local +y (top of texture, goal) -> -Z
  pitch.position.y = 0.01;
  scene.add(pitch);

  // ---- clear line (dashed, only while clr) ----
  const clearGroup = new THREE.Group();
  {
    const c = mkCanvas(64, 16);
    const g = c.getContext("2d");
    g.fillStyle = GOLD;
    g.fillRect(0, 4, 36, 8);
    const t = canvasTex(c);
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set((W / 10) / 2, 1);
    const line = new THREE.Mesh(geo(new THREE.PlaneGeometry(W / 10, 0.28)), basic({ map: t, transparent: true, depthWrite: false }));
    line.rotation.x = -Math.PI / 2;
    line.position.set(0, 0.03, mz(CLEAR_Y));
    clearGroup.add(line);
    clearGroup.visible = false;
    scene.add(clearGroup);
  }

  // ---- stands: pale stone tiers, gold trim, crowd ----
  const stoneMat = lamb({ color: 0xece7da });
  const trimMat = lamb({ color: 0xffcd57, emissive: 0x3a2a00 });
  const TIER_D = 2.4, TIER_H = 0.9, TIERS = 6, IN_SIDE = 37, IN_END = -31;
  const crowdSpots = [];
  const crowdRand = mulberry(1977);
  const crowdPalette = ["#E8453C", "#2D6CDF", "#F5F5F0", "#FFCD57", "#1F8A70", "#8E44AD", "#F28C28", "#3B4A5A"];
  const tierBox = (w, h, d, x, y, z) => {
    const m = new THREE.Mesh(geo(new THREE.BoxGeometry(w, h, d)), stoneMat);
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  };
  const trimBox = (w, h, d, x, y, z) => {
    const m = new THREE.Mesh(geo(new THREE.BoxGeometry(w, h, d)), trimMat);
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  };
  for (const sx of [-1, 1]) {
    const len = 65, zc = 1.5;
    for (let k = 0; k < TIERS; k++) {
      const h = TIER_H * (k + 1);
      const inner = IN_SIDE + TIER_D * k;
      tierBox(TIER_D, h, len, sx * (inner + TIER_D / 2), h / 2, zc);
      trimBox(0.14, 0.1, len, sx * inner, h + 0.05, zc);
      for (let n = 0; n < 60; n++) {
        crowdSpots.push([sx * (inner + 0.35 + crowdRand() * (TIER_D - 0.7)), h + 0.27, IN_END + 1 + crowdRand() * (len - 2)]);
      }
    }
  }
  {
    const len = 74;
    for (let k = 0; k < TIERS; k++) {
      const h = TIER_H * (k + 1);
      const inner = -(-IN_END + TIER_D * k);     // z of the tier's inner edge (negative)
      tierBox(len, h, TIER_D, 0, h / 2, inner - TIER_D / 2);
      trimBox(len, 0.1, 0.14, 0, h + 0.05, inner);
      for (let n = 0; n < 70; n++) {
        crowdSpots.push([-IN_SIDE + 0.5 + crowdRand() * (len - 1), TIER_H * (k + 1) + 0.27, inner - 0.35 - crowdRand() * (TIER_D - 0.7)]);
      }
    }
  }
  {
    const crowd = new THREE.InstancedMesh(geo(new THREE.BoxGeometry(0.32, 0.5, 0.32)), lamb({ color: 0xffffff }), crowdSpots.length);
    const m4 = new THREE.Matrix4();
    const col = new THREE.Color();
    crowdSpots.forEach(([x, y, z], i) => {
      m4.makeTranslation(x, y, z);
      crowd.setMatrixAt(i, m4);
      col.set(crowdPalette[Math.floor(crowdRand() * crowdPalette.length)]);
      crowd.setColorAt(i, col);
    });
    crowd.instanceMatrix.needsUpdate = true;
    if (crowd.instanceColor) crowd.instanceColor.needsUpdate = true;
    scene.add(crowd);
  }
  // floodlight towers
  {
    const poleMat = lamb({ color: 0x9aa3ad });
    const panelMat = basic({ color: 0xfbfbf6 });
    const poleG = geo(new THREE.CylinderGeometry(0.3, 0.42, 22, 8));
    const panelG = geo(new THREE.BoxGeometry(4, 2.2, 0.4));
    for (const [x, z] of [[-44, -44], [44, -44], [-44, 36], [44, 36]]) {
      const pole = new THREE.Mesh(poleG, poleMat);
      pole.position.set(x, 11, z);
      scene.add(pole);
      const panel = new THREE.Mesh(panelG, panelMat);
      panel.position.set(x, 21, z);
      panel.lookAt(0, 0, 0);
      scene.add(panel);
    }
  }

  // ---- goal with net, mouth on y = 0 (Z = mz(0)) ----
  const goalZ = mz(0);
  const goalMat = lamb({ color: 0xf4f4f0 });
  const goalX = (mx(GOAL_L) + mx(GOAL_R)) / 2;   // 0
  const postHalf = (mx(GOAL_R) - mx(GOAL_L)) / 2; // 3.65
  const barH = Z_BAR / 10;
  const postG = geo(new THREE.CylinderGeometry(0.12, 0.12, barH, 12));
  for (const sx of [-1, 1]) {
    const p = new THREE.Mesh(postG, goalMat);
    p.position.set(goalX + sx * postHalf, barH / 2, goalZ);
    scene.add(p);
  }
  {
    const bar = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.12, 0.12, postHalf * 2 + 0.24, 12)), goalMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(goalX, barH, goalZ);
    scene.add(bar);
  }
  const netTex = (rx, ry) => {
    const c = mkCanvas(64, 64);
    const g = c.getContext("2d");
    g.strokeStyle = "rgba(255,255,255,0.85)";
    g.lineWidth = 3;
    for (let i = 0; i <= 64; i += 16) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(64, i); g.stroke();
    }
    const t = canvasTex(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    return t;
  };
  const netDepth = 2.0;
  const netMat = (rx, ry) => own(new THREE.MeshBasicMaterial({
    map: netTex(rx, ry), transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false,
  }));
  {
    const back = new THREE.Mesh(geo(new THREE.PlaneGeometry(postHalf * 2, barH)), netMat(postHalf * 2 / 0.5, barH / 0.5));
    back.position.set(goalX, barH / 2, goalZ - netDepth);
    scene.add(back);
    const top = new THREE.Mesh(geo(new THREE.PlaneGeometry(postHalf * 2, netDepth)), netMat(postHalf * 2 / 0.5, netDepth / 0.5));
    top.rotation.x = Math.PI / 2;
    top.position.set(goalX, barH, goalZ - netDepth / 2);
    scene.add(top);
    for (const sx of [-1, 1]) {
      const side = new THREE.Mesh(geo(new THREE.PlaneGeometry(netDepth, barH)), netMat(netDepth / 0.5, barH / 0.5));
      side.rotation.y = Math.PI / 2;
      side.position.set(goalX + sx * postHalf, barH / 2, goalZ - netDepth / 2);
      scene.add(side);
    }
  }

  // ---- ball ----
  const ballMesh = (() => {
    const c = mkCanvas(512, 256);
    const g = c.getContext("2d");
    g.fillStyle = "#f4f4f1";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#1d2230";
    [[64, 64], [192, 40], [320, 80], [448, 60], [120, 170], [256, 140], [392, 180], [64, 220], [448, 220]]
      .forEach(([cx, cy]) => pentagon(g, cx, cy, 30));
    const mesh = new THREE.Mesh(
      geo(new THREE.SphereGeometry(BALL_R, 24, 16)),
      lamb({ map: canvasTex(c) })
    );
    scene.add(mesh);
    return mesh;
  })();
  const blobTex = (() => {
    const c = mkCanvas(128, 128);
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(0,0,0,0.85)");
    grd.addColorStop(0.5, "rgba(0,0,0,0.35)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return canvasTex(c);
  })();
  const BLOB = basic({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.6 });
  const blobG = geo(new THREE.CircleGeometry(0.8, 24));
  const ballShadow = new THREE.Mesh(blobG, BLOB);
  ballShadow.rotation.x = -Math.PI / 2;
  ballShadow.position.y = 0.012;
  scene.add(ballShadow);
  let prevBall = null;

  // ---- shot meter (sprite) ----
  const meterCanvas = mkCanvas(48, 256);
  const meterTex = canvasTex(meterCanvas);
  const meterSprite = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: meterTex, transparent: true, depthTest: false, depthWrite: false })));
  meterSprite.scale.set(0.36, 2.2, 1);
  meterSprite.visible = false;
  scene.add(meterSprite);
  let meterKey = -1;
  function drawMeter(m) {
    const key = Math.round(m * 200);
    if (key === meterKey) return;
    meterKey = key;
    const g = meterCanvas.getContext("2d");
    const w = 48, h = 256;
    g.clearRect(0, 0, w, h);
    rr(g, 0, 0, w, h, 12);
    g.fillStyle = "rgba(14,17,23,0.82)";
    g.fill();
    const yOf = (v) => h - 12 - v * (h - 24);
    g.fillStyle = "rgba(34,197,94,0.6)";
    g.fillRect(10, yOf(0.84), w - 20, yOf(0.74) - yOf(0.84));
    g.fillStyle = m < 0.74 ? GOLD : m <= 0.84 ? GREEN : RED;
    g.fillRect(10, yOf(m), w - 20, yOf(0) - yOf(m));
    g.fillStyle = "#FFFFFF";
    g.fillRect(5, yOf(m) - 2, w - 10, 4);
    meterTex.needsUpdate = true;
  }

  // ---- shot markers ----
  const shotGroup = new THREE.Group();
  scene.add(shotGroup);
  const starShape = (() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.3 : 0.72;
      const a = -Math.PI / 2 + (i * TAU) / 10;
      if (i) s.lineTo(r * Math.cos(a), r * Math.sin(a)); else s.moveTo(r * Math.cos(a), r * Math.sin(a));
    }
    s.closePath();
    return geo(new THREE.ShapeGeometry(s));
  })();
  const starMat = basic({ color: GOLD });
  const discG = geo(new THREE.CircleGeometry(0.42, 20));
  const discMat = basic({ color: RED });
  let shotKey = "";

  // ---- athletes (created lazily by player index) ----
  const SKIN = ["#F1C7A5", "#D9A27B", "#A8704B", "#7A4A2E"].map((c) => lamb({ color: c }));
  const HAIR = ["#2B1D14", "#6B4426", "#E8C27A"].map((c) => lamb({ color: c }));
  const SHIRT = TEAM_HEX.map((c) => lamb({ color: c }));
  const SHORTS = [lamb({ color: 0xf4f6f8 }), lamb({ color: 0x1d2b4a })];
  const SHOE = lamb({ color: 0x1b1b1f });
  const EYE = basic({ color: 0x1b1b1f });
  const legG = geo(new THREE.CylinderGeometry(0.1, 0.085, 0.8, 8).translate(0, -0.4, 0));
  const shoeG = geo(new THREE.BoxGeometry(0.2, 0.1, 0.34));
  const shortsG = geo(new THREE.BoxGeometry(0.46, 0.3, 0.3));
  const torsoG = geo(new THREE.BoxGeometry(0.5, 0.62, 0.3));
  const armG = geo(new THREE.CylinderGeometry(0.065, 0.058, 0.62, 8).translate(0, -0.31, 0));
  const headG = geo(new THREE.SphereGeometry(0.19, 16, 12));
  const hairG = geo(new THREE.SphereGeometry(0.205, 16, 10, 0, TAU, 0, 0.95));
  const eyeG = geo(new THREE.BoxGeometry(0.045, 0.045, 0.03));
  const ringG = geo(new THREE.RingGeometry(0.86, 1.04, 40));
  const ringMat = basic({ color: YOU_HEX, transparent: true, opacity: 0.95, depthWrite: false });
  const athletes = new Map();

  function makeTag(name, you, team) {
    const label = you ? "YOU" : String(name || "Player").slice(0, 16);
    const c = mkCanvas(64, 64);
    const g0 = c.getContext("2d");
    g0.font = `800 40px ${FONT}`;
    const tw = Math.ceil(g0.measureText(label).width);
    c.width = tw + 44;
    c.height = 64;
    const g = c.getContext("2d");
    g.font = `800 40px ${FONT}`;
    g.textBaseline = "middle";
    rr(g, 0, 0, c.width, c.height, 18);
    g.fillStyle = you ? YOU_HEX : "rgba(14,17,23,0.78)";
    g.fill();
    if (!you) {
      g.beginPath();
      g.arc(20, 32, 9, 0, TAU);
      g.fillStyle = TEAM_HEX[team] || TEAM_HEX[0];
      g.fill();
    }
    g.fillStyle = you ? "#0E1117" : "#FFFFFF";
    g.fillText(label, you ? 22 : 38, 34);
    const tex = canvasTex(c);
    const mat = own(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false }));
    const sp = new THREE.Sprite(mat);
    sp.scale.set((c.width / c.height) * TAG_H, TAG_H, 1);
    sp.renderOrder = 10;
    return sp;
  }

  function buildAthlete(p) {
    const team = p.team === 1 ? 1 : 0;
    const tone = Math.abs(p.i | 0) % SKIN.length;
    const root = new THREE.Group();
    const tilt = new THREE.Group();
    root.add(tilt);

    const legL = new THREE.Group();
    legL.position.set(0.13, 0.85, 0);
    legL.add(new THREE.Mesh(legG, SKIN[tone]));
    const shoeL = new THREE.Mesh(shoeG, SHOE);
    shoeL.position.set(0, -0.76, 0.04);
    legL.add(shoeL);
    const legR = new THREE.Group();
    legR.position.set(-0.13, 0.85, 0);
    legR.add(new THREE.Mesh(legG, SKIN[tone]));
    const shoeR = new THREE.Mesh(shoeG, SHOE);
    shoeR.position.set(0, -0.76, 0.04);
    legR.add(shoeR);
    tilt.add(legL, legR);

    const shorts = new THREE.Mesh(shortsG, SHORTS[team]);
    shorts.position.set(0, 0.85, 0);
    tilt.add(shorts);

    const upper = new THREE.Group();
    upper.position.set(0, 0.85, 0);
    tilt.add(upper);
    const torso = new THREE.Mesh(torsoG, SHIRT[team]);
    torso.position.set(0, 0.46, 0);
    upper.add(torso);

    const head = new THREE.Group();
    head.position.set(0, 0.95, 0);
    head.add(new THREE.Mesh(headG, SKIN[tone]));
    const hair = new THREE.Mesh(hairG, HAIR[(tone * 7) % HAIR.length]);
    head.add(hair);
    for (const ex of [-0.065, 0.065]) {
      const eye = new THREE.Mesh(eyeG, EYE);
      eye.position.set(ex, 0.02, 0.18);
      head.add(eye);
    }
    upper.add(head);

    const armL = new THREE.Group();
    armL.position.set(0.31, 0.7, 0);
    armL.add(new THREE.Mesh(armG, SKIN[tone]));
    const armR = new THREE.Group();
    armR.position.set(-0.31, 0.7, 0);
    armR.add(new THREE.Mesh(armG, SKIN[tone]));
    upper.add(armL, armR);

    const blob = new THREE.Mesh(blobG, BLOB);
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.01;
    blob.scale.set(1.1, 1.1, 1);
    root.add(blob);

    const ring = new THREE.Mesh(ringG, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    ring.visible = !!p.you;
    root.add(ring);

    const tag = makeTag(p.name, !!p.you, team);
    tag.position.set(0, 2.3, 0);
    root.add(tag);

    const f = Number.isFinite(p.face) ? p.face : 0;
    return {
      key: `${team}|${p.name}|${p.you ? 1 : 0}`,
      root, tilt, upper, legL, legR, armL, armR, ring, tag,
      heading: Math.PI / 2 - f,
      phase: 0,
      cur: { tilt: 0, lift: 0, up: 0, arms: 0, bend: 0, kick: 0 },
    };
  }

  function removeAthlete(i) {
    const a = athletes.get(i);
    if (!a) return;
    scene.remove(a.root);
    const m = a.tag.material;
    if (m.map) release(m.map);
    release(m);
    athletes.delete(i);
  }

  const POSE = {
    //        tilt   lift  upper  arms  bend  kick
    0: [0,    0,    0,     0,    0,    0],
    1: [0,    0,    0.12,  0,    0,    0],   // drive
    2: [0,    0,    0.08,  0,    0,    0],   // cross
    3: [0,    0,   -0.22,  0,    0,    0],   // drag-back
    4: [0,    0,    0.42,  0,    0,    1],   // tackle lunge
    5: [1.2,  0.2,  0,     0,    0,    0],   // slide, low and forward
    6: [0,    0,   -0.05,  1,    0,    0],   // block stance
    7: [-1.4, 0.2,  0,     0.6,  0,    0],   // stunned, down
    8: [0,    0,    0.14,  0,    1,    0],   // charging the shot
    9: [0,    0,    0.15,  0,    0,    0],   // lockout
  };

  function syncPlayers(list, dt, now) {
    const seen = new Set();
    for (const p of list || []) {
      seen.add(p.i);
      let a = athletes.get(p.i);
      const key = `${p.team === 1 ? 1 : 0}|${p.name}|${p.you ? 1 : 0}`;
      if (a && a.key !== key) { removeAthlete(p.i); a = null; }
      if (!a) {
        a = buildAthlete(p);
        athletes.set(p.i, a);
        scene.add(a.root);
        a.root.position.set(mx(p.x), 0, mz(p.y));
      }
      const vx = p.vx || 0, vy = p.vy || 0;
      const spd = Math.min(1, Math.hypot(vx, vy) / 120);
      a.phase += dt * (4 + 10 * spd);
      const f = Number.isFinite(p.face) ? p.face : 0;
      a.heading = lerpAng(a.heading, Math.PI / 2 - f, 1 - Math.exp(-dt * 14));
      a.root.position.set(mx(p.x), 0, mz(p.y));
      a.root.rotation.y = a.heading;
      a.ring.visible = !!p.you;

      const pose = POSE[p.st] || POSE[0];
      const k = 1 - Math.exp(-dt * 12);
      const c = a.cur;
      c.tilt = lerp(c.tilt, pose[0], k);
      c.lift = lerp(c.lift, pose[1], k);
      c.up = lerp(c.up, pose[2], k);
      c.arms = lerp(c.arms, pose[3], k);
      c.bend = lerp(c.bend, pose[4], k);
      c.kick = lerp(c.kick, pose[5], k);

      const swing = Math.sin(a.phase) * 0.7 * spd * (1 - Math.min(1, Math.abs(c.tilt)));
      const bob = Math.abs(Math.sin(a.phase)) * 0.05 * spd;
      a.tilt.rotation.x = c.tilt;
      a.tilt.position.y = c.lift + bob;
      a.upper.rotation.x = c.up;
      a.legL.rotation.x = swing + c.bend * 0.4;
      a.legR.rotation.x = -swing + c.bend * 0.4 - c.kick * 1.2;
      const armUp = c.arms * -1.5;
      a.armL.rotation.x = -swing * 0.7 + armUp + c.bend * 0.6;
      a.armR.rotation.x = swing * 0.7 + armUp + c.bend * 0.6;
      a.armL.rotation.z = 0.05 + c.arms * 0.3;
      a.armR.rotation.z = -0.05 - c.arms * 0.3;
    }
    for (const i of [...athletes.keys()]) if (!seen.has(i)) removeAthlete(i);
  }

  // ---- ball ----
  function updateBall(b) {
    const X = mx(b.x), Z = mz(b.y), Y = b.z / 10 + BALL_R;
    ballMesh.position.set(X, Y, Z);
    if (prevBall) {
      const dx = X - prevBall.x, dz = Z - prevBall.z;
      const d = Math.hypot(dx, dz);
      if (d > 1e-5 && d < 3) ballMesh.rotateOnWorldAxis(new THREE.Vector3(dz / d, 0, -dx / d), d / BALL_R);
    }
    prevBall = { x: X, z: Z };
    const s = clamp(1 - b.z / 60, 0.4, 1) * 0.9;
    ballShadow.position.set(X, 0.012, Z);
    ballShadow.scale.set(s, s, 1);
  }

  // ---- meter ----
  function updateMeter(m) {
    if (!m) { meterSprite.visible = false; return; }
    const a = athletes.get(m.i);
    if (!a) { meterSprite.visible = false; return; }
    meterSprite.visible = true;
    meterSprite.position.set(a.root.position.x + 1.15, 1.2, a.root.position.z);
    drawMeter(clamp(m.m || 0, 0, 1));
  }

  // ---- shots ----
  function syncShots(list) {
    const arr = (list || []).slice(-30);
    const key = arr.map((s) => `${s.x},${s.y},${s.made ? 1 : 0}`).join("|");
    if (key === shotKey) return;
    shotKey = key;
    while (shotGroup.children.length) shotGroup.remove(shotGroup.children[0]);
    for (const s of arr) {
      const m = new THREE.Mesh(s.made ? starShape : discG, s.made ? starMat : discMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(mx(s.x), 0.05, mz(s.y));
      shotGroup.add(m);
    }
  }

  // ---- fx labels: a fixed pool of sprites, redrawn per event ----
  const FX_POOL = 8;
  const fxPool = [];
  for (let i = 0; i < FX_POOL; i++) {
    const c = mkCanvas(512, 128);
    const tex = canvasTex(c);
    const mat = own(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    const sp = new THREE.Sprite(mat);
    sp.visible = false;
    scene.add(sp);
    fxPool.push({ sprite: sp, canvas: c, tex, born: 0, y0: 0, live: false });
  }
  function drawFx(slot, text, color, big) {
    const c = slot.canvas;
    const g = c.getContext("2d");
    g.clearRect(0, 0, c.width, c.height);
    g.font = `italic 900 84px ${FONT}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    g.lineWidth = 14;
    g.strokeStyle = "rgba(8,10,14,0.85)";
    g.strokeText(text, 256, 66);
    g.fillStyle = color;
    g.fillText(text, 256, 66);
    slot.tex.needsUpdate = true;
    const s = big ? 1.3 : 1;
    slot.sprite.scale.set(6.2 * s, 1.55 * s, 1);
  }

  // ---- camera ----
  // Close broadcast cam: sits behind the play (toward the halfway line) and looks past the ball at the goal.
  let camX = 0, camZ = 8, dolly = 0.3;
  function updateCamera(ballX, dt, ballZ) {
    const k = 1 - Math.exp(-dt * 2.2);
    camX = lerp(camX, clamp(ballX * 0.6, -14, 14), k);
    camZ = lerp(camZ, clamp(ballZ, -14, 22), k);
    camera.position.set(camX * 0.85, 6.5 + 7 * dolly, Math.min(camZ + 15 + 12 * dolly, 40));
    camera.lookAt(camX * 0.9, 0.8, camZ - 9);
  }
  const onWheel = (e) => {
    e.preventDefault();
    dolly = clamp(dolly + e.deltaY * 0.0012, 0, 1);
  };
  canvas.addEventListener("wheel", onWheel, { passive: false });

  // ---- sizing ----
  function resize() {
    if (destroyed) return;
    const w = Math.max(1, container.clientWidth || 1), h = Math.max(1, container.clientHeight || 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  let ro = null;
  if (typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(() => resize());
    ro.observe(container);
  } else {
    window.addEventListener("resize", resize);
  }
  resize();

  // ---- main ----
  let lastNow = null;
  let ballX = 0, ballZ = 8;

  function frame(view) {
    if (destroyed || !view) return;
    const now = typeof view.now === "number" ? view.now : performance.now();
    const dt = lastNow == null ? 1 / 60 : clamp((now - lastNow) / 1000, 0, 0.1);
    lastNow = now;

    syncPlayers(view.players, dt, now);
    if (view.ball) { updateBall(view.ball); ballX = mx(view.ball.x); ballZ = view.ball.y / 10 - 26.25; }
    updateMeter(view.meter);
    syncShots(view.shots);
    clearGroup.visible = !!view.clr;

    const t0 = performance.now();
    for (const slot of fxPool) {
      if (!slot.live) continue;
      const t = (t0 - slot.born) / 900;
      if (t >= 1) { slot.live = false; slot.sprite.visible = false; continue; }
      slot.sprite.position.y = slot.y0 + t * 1.2;
      slot.sprite.material.opacity = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
    }

    updateCamera(ballX, dt, ballZ);
    renderer.render(scene, camera);
  }

  function fx(evt) {
    if (destroyed || !evt) return;
    let slot = fxPool.find((f) => !f.live);
    if (!slot) slot = fxPool.reduce((a, b) => (b.born < a.born ? b : a));
    const k = String(evt.k || "");
    drawFx(slot, k, FX_HEX[k] || "#FFFFFF", k === "GOAL" || k === "+2");
    slot.y0 = 2.6;
    slot.born = performance.now();
    slot.live = true;
    slot.sprite.visible = true;
    slot.sprite.material.opacity = 1;
    slot.sprite.position.set(mx(evt.x || 0), slot.y0, mz(evt.y || 0));
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    if (ro) ro.disconnect();
    else window.removeEventListener("resize", resize);
    canvas.removeEventListener("wheel", onWheel);
    for (const i of [...athletes.keys()]) removeAthlete(i);
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        for (const key in m) { const v = m[key]; if (v && v.isTexture) v.dispose(); }
        m.dispose();
      });
    });
    for (const o of owned) { try { o.dispose(); } catch (e) { /* ignore */ } }
    owned.clear();
    try { renderer.dispose(); } catch (e) { /* ignore */ }
    try { renderer.forceContextLoss(); } catch (e) { /* ignore */ }
    canvas.remove();
  }

  return { frame, fx, resize, destroy };
}
