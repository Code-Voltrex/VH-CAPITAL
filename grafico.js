'use strict';
/* ═════════ GRÁFICO V.H.: un solo motor para toda la página (ejes, brillo, lectura al pasar el dedo y animación) ═════════ */
const CG = { verde: '#3FB950', azul: '#4C96FF', rojo: '#FF6B63', oro: '#E3B341', mut: '#A9B8CC', lin: '#1C2636' };
const alfa = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
// Cortes «redondos» para los ejes: 0, 25, 50…
function cortes(a, b, n) { const d = (b - a) / n; if (!(d > 0) || !isFinite(d)) return []; const p = Math.pow(10, Math.floor(Math.log10(d))), m = d / p, s = (m < 1.5 ? 1 : m < 2.3 ? 2 : m < 3.5 ? 2.5 : m < 7.5 ? 5 : 10) * p, l = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + s * 1e-6; v += s) l.push(Math.abs(v) < s * 1e-9 ? 0 : v); return l; }
class Grafico {
  // c = { x0, x1, y0, y1, fx, fy, xt, series: [{ y(x), c, area, tramos }], base, marcas, info(x), trazo }
  constructor(el, nombre) {
    this.el = el; this.cv = document.createElement('canvas'); this.tip = document.createElement('div'); this.tip.className = 'tip'; el.append(this.cv, this.tip); el.tabIndex = 0; el.setAttribute('role', 'img'); this.nombre = nombre; this.N = 240; this.pos = null; this.ant = []; this.k = 1;
    const mv = e => { const r = el.getBoundingClientRect(); this.pos = Math.max(0, Math.min(1, (e.clientX - r.left - this.L) / (r.width - this.L - this.R))); this.pintar(); };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerdown', mv); el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { this.pos = this.fija ?? null; this.pintar(); } });
    el.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); this.pos = Math.max(0, Math.min(1, (this.pos ?? .5) + d * .02)); this.pintar(); } });
    new ResizeObserver(() => this.pintar()).observe(el); document.fonts && document.fonts.ready.then(() => this.pintar());
  }
  pon(c, animar = true) {
    const viejo = this.ant; this.c = c; const N = this.N, h = c.y1 - c.y0 || 1;
    this.fin = c.series.map(s => Array.from({ length: N + 1 }, (_, i) => { const v = (s.y(c.x0 + (c.x1 - c.x0) * i / N) - c.y0) / h; return isFinite(v) ? Math.max(-.05, Math.min(1.2, v)) : 1.2; }));
    const piso = Math.max(0, ((c.base ?? c.y0) - c.y0) / h), de = this.fin.map((f, i) => viejo[i] || f.map(() => piso)); cancelAnimationFrame(this.raf); this.el.setAttribute('aria-label', this.nombre + (c.resumen ? '. ' + c.resumen : ''));
    if (quieto || !animar || document.hidden) { this.ant = this.fin; this.k = 1; return this.pintar(); }
    let t0; const dur = c.trazo ? 1500 : 750, paso = t => { t0 ??= t; const q = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - q, 3); if (c.trazo) { this.ant = this.fin; this.k = e; } else { this.k = 1; this.ant = this.fin.map((f, i) => f.map((v, j) => de[i][j] + (v - de[i][j]) * e)); } this.pintar(); if (q < 1) this.raf = requestAnimationFrame(paso); }; this.raf = requestAnimationFrame(paso);
  }
  pintar() {
    const c = this.c; if (!c || !this.el.clientWidth) return; const [g, W, H] = lienzo(this.cv), N = this.N, T = 26, Bj = 34; g.font = '600 14px Onest,sans-serif';
    const yt = cortes(c.y0, c.y1, H > 380 ? 5 : 4), et = yt.map(c.fy); this.L = 4; this.R = Math.max(20, ...et.map(t => g.measureText(t).width + 14)); const iw = W - this.L - this.R, ih = H - T - Bj, px = u => this.L + u * iw, py = v => T + (1 - v) * ih, ux = x => (x - c.x0) / (c.x1 - c.x0), uy = y => (y - c.y0) / (c.y1 - c.y0);
    // Ejes
    g.lineWidth = 1; g.textBaseline = 'middle'; yt.forEach((v, i) => { const y = py(uy(v)); g.strokeStyle = CG.lin; g.beginPath(); g.moveTo(this.L, y); g.lineTo(W - this.R, y); g.stroke(); g.fillStyle = CG.mut; g.textAlign = 'left'; g.fillText(et[i], W - this.R + 10, y); });
    g.textBaseline = 'alphabetic'; let ult = -99; (c.xt || cortes(c.x0, c.x1, Math.max(3, Math.floor(W / 130)))).forEach(x => { const t = c.fx(x), a = g.measureText(t).width, p = Math.max(this.L + a / 2, Math.min(W - this.R - a / 2, px(ux(x)))); if (p - a / 2 < ult + 12) return; ult = p + a / 2; g.fillStyle = CG.mut; g.textAlign = 'center'; g.fillText(t, p, H - 8); });
    if (c.base != null) { g.strokeStyle = '#5B7090'; g.setLineDash([2, 7]); g.lineCap = 'round'; g.lineWidth = 2; g.beginPath(); g.moveTo(this.L, py(uy(c.base))); g.lineTo(W - this.R, py(uy(c.base))); g.stroke(); g.setLineDash([]); }
    const tope = Math.max(1, Math.round(N * this.k)); g.save(); g.beginPath(); g.rect(0, 0, W - this.R + 12, H - Bj + 2); g.clip(); g.lineJoin = g.lineCap = 'round';
    c.series.forEach((s, k) => {
      const A = this.ant[k], ruta = (a, b) => { g.beginPath(); for (let i = a; i <= Math.min(b, tope); i++) g[i === a ? 'moveTo' : 'lineTo'](px(i / N), py(A[i])); }, tr = s.tramos ? s.tramos.map(([a, b, q]) => [Math.round(ux(a) * N), Math.round(ux(b) * N), q]) : [[0, N, s.c]];
      tr.forEach(([a, b, q]) => {
        if (a >= tope) return; const b2 = Math.min(b, tope); if (s.area) { ruta(a, b2); g.lineTo(px(b2 / N), py(0)); g.lineTo(px(a / N), py(0)); g.closePath(); const d = g.createLinearGradient(0, T, 0, T + ih); d.addColorStop(0, alfa(q, s.area)); d.addColorStop(1, alfa(q, s.area * .04)); g.fillStyle = d; g.fill(); }
        ruta(a, b2); g.strokeStyle = alfa(q, .2); g.lineWidth = 14; g.stroke(); g.strokeStyle = alfa(q, .28); g.lineWidth = 8; g.stroke(); g.strokeStyle = q; g.lineWidth = 3.5; g.stroke();
      });
      if (this.pos == null || this.k < 1) { const q = tr[tr.length - 1][2], x = px(tope / N), y = py(A[tope]); g.fillStyle = alfa(q, .25); g.beginPath(); g.arc(x - 2, y, 12, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 2, y, 5, 0, 7); g.fill(); }
    });
    g.restore();
    // Hitos con nombre
    g.font = '680 15px Onest,sans-serif'; (this.pos == null ? c.marcas || [] : []).forEach(m => { const u = ux(m.x); if (u * N > tope + 1) return; const x = px(u), y = py(uy(m.y)), a = g.measureText(m.t).width / 2 + 12, tx = Math.max(this.L + a, Math.min(W - this.R - a, x)), ty = Math.max(T - 8, Math.min(H - Bj - 18, m.abajo ? y + 36 : y - 34)); g.strokeStyle = alfa(m.c, .7); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, ty); g.stroke(); g.fillStyle = '#1A2334'; g.strokeStyle = m.c; g.beginPath(); g.roundRect(tx - a, ty - 15, a * 2, 30, 15); g.fill(); g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m.t, tx, ty + 1); g.fillStyle = m.c; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.strokeStyle = '#0B0E14'; g.lineWidth = 3; g.stroke(); });
    // Lectura en el punto elegido
    if (this.pos == null || this.k < 1) { this.tip.classList.remove('on'); return; }
    const i = Math.round(this.pos * N), x = px(i / N); let alto = H; g.strokeStyle = '#7E95B5'; g.lineWidth = 1.5; g.setLineDash([4, 5]); g.beginPath(); g.moveTo(x, T); g.lineTo(x, H - Bj); g.stroke(); g.setLineDash([]);
    c.series.forEach((s, k) => { const y = py(this.ant[k][i]); alto = Math.min(alto, y); const q = s.tramos ? (s.tramos.find(([a, b]) => { const v = c.x0 + (c.x1 - c.x0) * i / N; return v >= a && v <= b; }) || s.tramos[0])[2] : s.c; g.fillStyle = alfa(q, .3); g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = q; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); });
    this.tip.innerHTML = c.info(c.x0 + (c.x1 - c.x0) * i / N); const w = this.tip.offsetWidth, h = this.tip.offsetHeight, l = x - w - 20 > 0 ? x - w - 20 : Math.min(W - w, x + 20); this.tip.style.transform = `translate(${l}px,${Math.max(0, Math.min(H - h - Bj, alto - h / 2))}px)`; this.tip.classList.add('on');
  }
}
