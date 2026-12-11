(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('yr').textContent = new Date().getFullYear();

  // Duplicate ticker items so the marquee loops seamlessly (copies hidden from screen readers)
  const track = document.getElementById('ticker');
  if (track && !reduce) {
    [...track.children].forEach(el => {
      const c = el.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c);
    });
  }

  // Typed research focus
  const typed = document.getElementById('typed');
  if (typed && !reduce) {
    const words = typed.dataset.words.split('|');
    let w = 0, i = words[0].length, del = true;
    const tick = () => {
      const word = words[w];
      if (del) { i--; if (i <= 0) { del = false; w = (w + 1) % words.length; } }
      else { i++; if (i >= words[w].length) { del = true; typed.textContent = words[w]; return setTimeout(tick, 2200); } }
      typed.textContent = words[w].slice(0, Math.max(i, 0)) || '​';
      setTimeout(tick, del ? 28 : 55);
    };
    setTimeout(tick, 2600);
  }

  // Hero neural-net field: drifting nodes, links between near neighbours
  const cv = document.getElementById('net');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let W, H, nodes = [], dpr = Math.min(devicePixelRatio || 1, 2);
  const resize = () => {
    const r = cv.getBoundingClientRect();
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, (W * H) / 14000));
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25,
      r: Math.random() * 1.4 + .6, hot: Math.random() < .12
    }));
  };
  const LINK = 130;
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (const p of nodes) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++) {
      const p = nodes[a], q = nodes[b], d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < LINK) {
        ctx.strokeStyle = `rgba(56,225,255,${(1 - d / LINK) * .18})`;
        ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
    }
    for (const p of nodes) {
      ctx.fillStyle = p.hot ? 'rgba(167,139,250,.9)' : 'rgba(56,225,255,.55)';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.hot ? p.r + .8 : p.r, 0, Math.PI * 2); ctx.fill();
    }
  };
  let raf = 0, onScreen = true;
  const loop = () => { draw(); raf = requestAnimationFrame(loop); };
  const sync = () => {
    const want = onScreen && !document.hidden;
    if (want && !raf) raf = requestAnimationFrame(loop);
    if (!want && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  resize(); addEventListener('resize', () => { resize(); if (reduce) draw(); });
  if (reduce) { draw(); return; }
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }).observe(cv);
  sync();
})();
