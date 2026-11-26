// Hero background: a small neural network drawn on a canvas. Signals travel
// from the input layer on the left to the output on the right, and each node
// lights up as a signal reaches it. It is decoration, so it stops when the
// hero is off screen and draws one still frame under reduced motion.

const LAYERS = [4, 6, 7, 6, 3];

export default function init(canvas) {
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent-hi").trim() || "#7da2ff";
  let w = 0;
  let h = 0;
  let nodes = [];
  let edges = [];
  let pulses = [];
  let visible = true;
  let pointer = null;

  function layout() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const box = canvas.getBoundingClientRect();
    w = box.width;
    h = box.height;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    nodes = [];
    edges = [];
    const padX = Math.max(40, w * 0.08);
    LAYERS.forEach((count, layer) => {
      const x = padX + ((w - padX * 2) * layer) / (LAYERS.length - 1);
      for (let i = 0; i < count; i += 1) {
        const y = h * 0.14 + ((h * 0.72) * (i + 0.5)) / count;
        nodes.push({ x, y, layer, glow: 0, phase: Math.random() * Math.PI * 2 });
      }
    });
    nodes.forEach((a, ai) => {
      nodes.forEach((b, bi) => {
        if (b.layer === a.layer + 1) edges.push({ a: ai, b: bi });
      });
    });
  }

  function spawn() {
    const starts = edges.filter((e) => nodes[e.a].layer === 0);
    const edge = starts[Math.floor(Math.random() * starts.length)];
    pulses.push({ edge, t: 0, speed: 0.012 + Math.random() * 0.01 });
  }

  function step(now) {
    ctx.clearRect(0, 0, w, h);

    // Lines between layers.
    ctx.lineWidth = 1;
    edges.forEach((e) => {
      const a = nodes[e.a];
      const b = nodes[e.b];
      ctx.strokeStyle = "rgba(255, 255, 255, 0.085)";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    });

    // Signals moving along the lines.
    pulses = pulses.filter((p) => {
      p.t += p.speed;
      const a = nodes[p.edge.a];
      const b = nodes[p.edge.b];
      if (p.t >= 1) {
        b.glow = 1;
        const next = edges.filter((e) => e.a === p.edge.b);
        if (next.length) {
          const pick = next[Math.floor(Math.random() * next.length)];
          pulses.push({ edge: pick, t: 0, speed: p.speed });
        }
        return false;
      }
      const x = a.x + (b.x - a.x) * p.t;
      const y = a.y + (b.y - a.y) * p.t;
      const tail = Math.max(0, p.t - 0.22);
      const grad = ctx.createLinearGradient(a.x + (b.x - a.x) * tail, a.y + (b.y - a.y) * tail, x, y);
      grad.addColorStop(0, "rgba(125, 162, 255, 0)");
      grad.addColorStop(1, accent);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(a.x + (b.x - a.x) * tail, a.y + (b.y - a.y) * tail);
      ctx.lineTo(x, y);
      ctx.stroke();
      return true;
    });

    // Nodes. They breathe slightly, brighten when hit, and react to the pointer.
    nodes.forEach((n) => {
      n.glow *= 0.955;
      let near = 0;
      if (pointer) {
        const d = Math.hypot(pointer.x - n.x, pointer.y - n.y);
        near = Math.max(0, 1 - d / 160);
      }
      const lift = Math.max(n.glow, near);
      const r = 3 + Math.sin(now / 1400 + n.phase) * 0.5 + lift * 3;
      if (lift > 0.02) {
        const halo = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 26);
        halo.addColorStop(0, `rgba(93, 135, 255, ${0.45 * lift})`);
        halo.addColorStop(1, "rgba(93, 135, 255, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = `rgba(255, 255, 255, ${0.34 + lift * 0.66})`;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  let last = 0;
  function loop(now) {
    if (visible) {
      if (now - last > 260) {
        spawn();
        last = now;
      }
      step(now);
    }
    requestAnimationFrame(loop);
  }

  layout();
  window.addEventListener("resize", layout);
  if (reduced) {
    step(0);
    return;
  }
  new IntersectionObserver((entries) => (visible = entries[0].isIntersecting)).observe(canvas);
  const host = canvas.parentElement;
  host.addEventListener("pointermove", (event) => {
    const box = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
  });
  host.addEventListener("pointerleave", () => (pointer = null));
  requestAnimationFrame(loop);
}
