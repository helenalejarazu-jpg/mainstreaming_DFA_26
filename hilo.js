// Hebra de lana dibujada en canvas: se traza, ondea y se aparta del puntero
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HILO = (() => {
  const C = [[0, 112, 48, 214], [.3, 150, 34, 176], [.52, 208, 26, 112], [.76, 238, 84, 74], [1, 251, 155, 33]];
  const color = (t, k = 1) => { t = Math.max(0, Math.min(1, t)); let i = 1; while (i < C.length - 1 && C[i][0] < t) i++; const a = C[i - 1], b = C[i], f = (t - a[0]) / (b[0] - a[0]);
    return 'rgb(' + [1, 2, 3].map(j => Math.min(255, Math.round((a[j] + (b[j] - a[j]) * f) * k))).join() + ')'; };
  // curva suave por los puntos de control
  function curva(P, paso = 6) { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c, n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / paso));
      for (let j = 0; j < n; j++) { const t = j / n, u = t * t, v = u * t; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v))); } }
    o.push(P[P.length - 1]); return o; }
  const lazo = (cx, cy, r) => [[cx - r * .15, cy + r * 1.02], [cx + r * .72, cy + r * .66], [cx + r, cy - r * .05], [cx + r * .66, cy - r * .78], [cx - r * .05, cy - r], [cx - r * .76, cy - r * .7], [cx - r, cy + r * .02], [cx - r * .6, cy + r * .76], [cx + r * .3, cy + r * 1.12]];
  const az = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
  function hebra(g, P, {r = 6, a = 1, sombra = 1, c0 = 0, c1 = 1, pelo = 1} = {}) {
    let L = 0; const S = [0]; for (let i = 1; i < P.length; i++) S.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const fin = L * a; if (fin < 2) return null; const ds = Math.max(1.4, r * .42); let k = 1, ult = P[0];
    const en = s => { while (k < P.length - 1 && S[k] < s) k++; const f = (s - S[k - 1]) / (S[k] - S[k - 1] || 1), p = P[k - 1], q = P[k], dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1; return [p[0] + dx * f, p[1] + dy * f, dx / m, dy / m]; };
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (sombra) for (const [w, al] of [[3.4, .1], [2.5, .14], [1.7, .2]]) { g.beginPath(); for (let i = 0; i < P.length && S[i] <= fin; i++) g[i ? 'lineTo' : 'moveTo'](P[i][0] + r * .3, P[i][1] + r * 1.5); g.strokeStyle = `rgba(4,0,8,${al * sombra})`; g.lineWidth = r * w; g.stroke(); }
    const giro = r * 1.75;
    for (let s = 0; s <= fin; s += ds) { const [x, y, tx, ty] = en(s), t = c0 + (c1 - c0) * s / L, nx = -ty, ny = tx, f = (s % giro) / giro, luz = .66 + .4 * Math.sin(f * Math.PI);
      g.strokeStyle = color(t, luz); g.lineWidth = ds * 1.9; g.beginPath(); g.moveTo(x - nx * r - tx * r * .75, y - ny * r - ty * r * .75); g.quadraticCurveTo(x - tx * r * .1, y - ty * r * .1, x + nx * r + tx * r * .75, y + ny * r + ty * r * .75); g.stroke();
      if (r > 3 && f > .35 && f < .62) { g.strokeStyle = color(t, 1.35); g.globalAlpha = .3; g.lineWidth = r * .2; g.beginPath(); g.moveTo(x - nx * r * .75 - tx * r * .5, y - ny * r * .75 - ty * r * .5); g.lineTo(x + nx * r * .1, y + ny * r * .1); g.stroke(); g.globalAlpha = 1; }
      ult = [x, y]; }
    if (pelo && r > 3) { k = 1; g.lineWidth = .7; let i = 0; for (let s = 6; s <= fin; s += 7, i++) { const [x, y, tx, ty] = en(s), q = az(i) > .5 ? 1 : -1, l = r * (1.3 + az(i + 9) * 1.7), an = (az(i + 5) - .5) * 1.8, nx = -ty * q + tx * an, ny = tx * q + ty * an;
        g.globalAlpha = .12 + az(i + 3) * .3; g.strokeStyle = color(c0 + (c1 - c0) * s / L, 1.15); g.beginPath(); g.moveTo(x + nx * r * .6, y + ny * r * .6); g.quadraticCurveTo(x + nx * l, y + ny * l, x + nx * l + tx * l * (az(i + 7) - .5) * 1.6, y + ny * l + ty * l * (az(i + 7) - .5) * 1.6); g.stroke(); } g.globalAlpha = 1; }
    return ult;
  }
  // lienzos activos: solo se dibujan los que se ven
  const L = new Set(); let raf = 0; const pt = {x: -9e3, y: -9e3, t: 0};
  addEventListener('pointermove', e => { pt.x = e.clientX; pt.y = e.clientY; pt.t = performance.now(); }, {passive: true});
  document.documentElement.addEventListener('pointerleave', () => { pt.x = pt.y = -9e3; });
  const io = new IntersectionObserver(es => { es.forEach(e => { const o = [...L].find(o => o.el === e.target); if (o) o.ve = e.isIntersecting; }); vivo(); });
  function mide(o) { const b = o.el.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!b.width) return false; if (o.w !== b.width || o.h !== b.height) { o.w = b.width; o.h = b.height; o.el.width = b.width * d; o.el.height = b.height * d; o.d = d; o.P = o.R = null; } o.b = b; return true; }
  function cuadro(t) { raf = 0; let sigue = false; for (const o of L) { if (!o.el.isConnected) { L.delete(o); io.unobserve(o.el); continue; } if (!o.ve || !mide(o)) continue; sigue = true; const g = o.el.getContext('2d'); g.setTransform(o.d, 0, 0, o.d, 0, 0); g.clearRect(0, 0, o.w, o.h); o.t0 ??= t; o.dib(g, o, t - o.t0); } if (sigue && !QUIETO) raf = requestAnimationFrame(cuadro); }
  function vivo() { if (!raf) raf = requestAnimationFrame(cuadro); }
  if (QUIETO) { addEventListener('scroll', vivo, {passive: true}); addEventListener('resize', vivo); }
  function pon(el, dib) { const o = {el, dib, ve: true}; L.add(o); io.observe(el); vivo(); return o; }
  // desplaza los puntos: ondulación propia y respuesta al puntero
  function mueve(o, base, t, {onda = 5, alcance = 130, fuerza = 46} = {}) {
    if (QUIETO) return base; if (!o.R || o.R.length !== base.length) o.R = base.map(() => [0, 0, 0, 0]);
    const mx = pt.x - o.b.left, my = pt.y - o.b.top, R = o.R;
    for (let i = 0; i < base.length; i++) { const q = R[i], x = base[i][0] + q[0], y = base[i][1] + q[1], dx = x - mx, dy = y - my, d = Math.hypot(dx, dy) || 1; let fx = -q[0] * .05, fy = -q[1] * .05;
      if (d < alcance) { const f = (1 - d / alcance) ** 2 * fuerza * .06; fx += dx / d * f; fy += dy / d * f; }
      const a = R[i - 1] || q, b = R[i + 1] || q; fx += (a[0] + b[0] - 2 * q[0]) * .22; fy += (a[1] + b[1] - 2 * q[1]) * .22; q[2] = (q[2] + fx) * .9; q[3] = (q[3] + fy) * .9; }
    return base.map((p, i) => { const q = R[i]; q[0] += q[2]; q[1] += q[3]; return [p[0] + q[0], p[1] + q[1] + Math.sin(t / 1400 + p[0] / 210) * onda]; });
  }
  return {curva, lazo, hebra, pon, mueve, color};
})();
