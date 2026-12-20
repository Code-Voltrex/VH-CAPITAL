'use strict';
/* ═════════ CALCULADORA SIN LÍMITES ═════════ */
var calcular;
{
  const v = id => $('#' + id), C = ['kI', 'kA', 'kG', 'kC', 'kN', 'kR', 'kF', 'kD', 'kH']; let modo = 'fut', R = null;
  v('kC').innerHTML = opciones(['US$', 'CLP', '€', 'MXN', 'ARS', 'COP', 'PEN', 'UF', '$']); const mon = n => dinero(n, v('kC').value);
  function calcularPlan() {
    const i0 = leer(v('kI').value), a = leer(v('kA').value), g = leer(v('kG').value) / 100; if ([i0, a, g].some(isNaN)) return { e: 'Revisa los montos: usa solo números.' }; const F = []; let val = i0, ap = i0, cuota = a;
    if (modo === 'fut') {
      const N = leer(v('kN').value), r = leer(v('kR').value) / 100, inf = leer(v('kF').value) / 100; if ([N, r, inf].some(isNaN) || N <= 0) return { e: 'Escribe cuántos años quieres invertir.' }; if (r <= -1 || inf <= -1) return { e: 'El porcentaje anual debe ser mayor que −100 %.' }; if (N > 100000) return { e: 'Con más de 100.000 años ningún número cabe en la pantalla.' };
      const m = Math.pow(1 + r, 1 / 12) - 1, M = Math.max(1, Math.round(N * 12)); F.push({ t: 0, v: val, a: ap, x: val }); let hechos = 0, y = 0;
      while (hechos < M) { const k = Math.min(12, M - hechos), f = Math.pow(1 + m, k); val = val * f + (Math.abs(m) < 1e-12 ? cuota * k : cuota * (f - 1) / m); ap += cuota * k; hechos += k; y = hechos / 12; F.push({ t: y, v: val, a: ap, x: val / Math.pow(1 + inf, y) }); cuota *= 1 + g; }
      return { F, n: t => t ? 'Año ' + num(t, 1) : 'Hoy', nota: `Estimación con un rendimiento constante de ${fijo(r * 100)} % al año, con interés compuesto: lo que ganas se reinvierte. La bolsa sube y baja: no es un pronóstico. No incluye impuestos ni comisiones.` };
    }
    const ult = A0 + Math.floor((X.n - 1) / 12), d = leer(v('kD').value), h = leer(v('kH').value); if (!(d >= A0 && d <= ult) || !(h >= d && h <= ult)) return { e: `Hay datos reales de ${A0} a ${ult}. Para otros años usa «Hacia el futuro».` };
    const i = mesDe(d), f = Math.min(X.n - 1, mesDe(h, 12)); let q = i0 / X.tr[i]; F.push({ t: d, v: i0, a: i0, x: i0 }); for (let k = i; k <= f; k++) { if (k > i && (k - i) % 12 === 0) cuota *= 1 + g; q += cuota / X.tr[k]; ap += cuota; if ((k - i) % 12 === 11 || k === f) F.push({ t: A0 + Math.floor(k / 12) + 1, v: q * X.tr[k], a: ap, x: q * X.tr[k] / X.c[k] * X.c[i] }); }
    return { F, ba: d, n: (t, j) => j ? String(t - 1) : 'Inicio', nota: `S&P 500 con dividendos reinvertidos, promedio mensual (Robert Shiller), de enero de ${d} a ${fecha(f)}. El índice está en dólares: no incluye tipo de cambio, impuestos ni comisiones. El pasado no asegura el futuro.` };
  }
  let sobre = null;
  function grafico() {
    const [g, W, H] = lienzo(v('g5')); if (!R || W < 50) return; const F = R.F, iz = 4, ab = 26, t0 = F[0].t, t1 = F[F.length - 1].t, mx = Math.max(...F.map(f => isFinite(f.v) ? Math.max(f.v, f.a) : 0)) * 1.05 || 1, de = Math.max(60, g.measureText(mon(mx)).width + 16), x = t => iz + (t - t0) / (t1 - t0 || 1) * (W - iz - de), y = q => H - ab - Math.min(1.02, Math.max(0, q / mx)) * (H - ab - 8), mut = color('--mut');
    g.textBaseline = 'middle'; g.fillStyle = mut; g.strokeStyle = color('--line'); for (let k = 0; k <= 4; k++) { const q = mx / 1.05 * k / 4; g.beginPath(); g.moveTo(iz, y(q)); g.lineTo(W - de, y(q)); g.stroke(); g.textAlign = 'left'; g.fillText(mon(q), W - de + 8, y(q)); }
    const P = F.length > 1500 ? F.filter((_, i) => i % Math.ceil(F.length / 1500) === 0 || i === F.length - 1) : F, area = (k, c, op) => { g.beginPath(); g.moveTo(x(t0), y(0)); P.forEach(f => g.lineTo(x(f.t), y(isFinite(f[k]) ? f[k] : mx))); g.lineTo(x(t1), y(0)); g.closePath(); g.globalAlpha = op; g.fillStyle = c; g.fill(); g.globalAlpha = 1; g.beginPath(); P.forEach((f, i) => g[i ? 'lineTo' : 'moveTo'](x(f.t), y(isFinite(f[k]) ? f[k] : mx))); g.strokeStyle = c; g.lineWidth = 2.5; g.stroke(); g.lineWidth = 1; };
    area('v', color('--verde'), .22); area('a', color('--azul'), .3); g.setLineDash([5, 5]); g.beginPath(); P.forEach((f, i) => g[i ? 'lineTo' : 'moveTo'](x(f.t), y(isFinite(f.x) ? f.x : mx))); g.strokeStyle = color('--ink'); g.stroke(); g.setLineDash([]);
    g.fillStyle = mut; const n = Math.min(F.length - 1, Math.max(2, Math.floor(W / 130))); for (let k = 0; k <= n; k++) { const j = Math.round(k * (F.length - 1) / n), f = F[j]; g.textAlign = k ? k === n ? 'right' : 'center' : 'left'; g.fillText(R.n(f.t, j), x(f.t), H - 10); }
    if (sobre != null) { const f = F[sobre]; g.strokeStyle = mut; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(x(f.t), 0); g.lineTo(x(f.t), H - ab); g.stroke(); g.setLineDash([]); } R.x = x; R.W = W;
  }
  function pintar() {
    document.querySelectorAll('[data-de]').forEach(e => e.hidden = e.dataset.de !== modo); document.querySelectorAll('#fm .dd[data-de]').forEach(e => e.style.display = e.hidden ? 'none' : ''); [...v('modo').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.m === modo));
    const r = calcularPlan(); v('kM').textContent = r.e || ''; if (r.e) return; R = r; sobre = null; const f = r.F[r.F.length - 1], gan = f.v - f.a;
    v('kr').innerHTML = [['Tendrías', mon(f.v), 'm'], ['Lo que tú pones', mon(f.a)], [gan >= 0 ? 'Lo que gana tu dinero' : 'Lo que pierde tu dinero', mon(Math.abs(gan))], [modo === 'fut' ? 'En dinero de hoy' : `En dinero de ${r.ba}`, mon(f.x)]].map(([t, n, c]) => `<div class="${c || ''}">${t}<b></b></div>`).join(''); [mon(f.v), mon(f.a), mon(Math.abs(gan)), mon(f.x)].forEach((t, i) => v('kr').children[i].querySelector('b').textContent = t);
    const sal = Math.max(1, Math.ceil(r.F.length / 400)), fil = r.F.map((f, i) => [f, i]).filter(([, i]) => i % sal === 0 || i === r.F.length - 1); v('kt').innerHTML = '<thead><tr><th>Período</th><th>Lo que pusiste</th><th>Lo que tendrías</th><th>En dinero del inicio</th></tr></thead><tbody>' + fil.map(([f, i]) => `<tr><td>${r.n(f.t, i)}</td><td>${mon(f.a)}</td><td>${mon(f.v)}</td><td>${mon(f.x)}</td></tr>`).join('') + '</tbody>';
    v('kn').textContent = 'Verde: lo que tendrías. Azul: lo que tú pones. Línea punteada: lo que tendrías descontando la inflación. ' + r.nota; grafico(); try { localStorage.setItem('vh_plan', JSON.stringify({ modo, ...Object.fromEntries(C.map(c => [c, v(c).value])) })); } catch (_) {}
  }
  const cv = v('g5'), tip = v('t5'); cv.onpointermove = e => { if (!R) return; const r = cv.getBoundingClientRect(), q = e.clientX - r.left; let m = 1e9; R.F.forEach((f, i) => { const d = Math.abs(R.x(f.t) - q); if (d < m) { m = d; sobre = i; } }); const f = R.F[sobre]; tip.hidden = false; tip.textContent = ''; const b = document.createElement('b'); b.textContent = mon(f.v); tip.append(b, `${R.n(f.t, sobre)}. Pusiste ${mon(f.a)}`); tip.style.left = Math.max(4, Math.min(R.W - 250, R.x(f.t) + 12)) + 'px'; tip.style.top = '8px'; grafico(); }; cv.onpointerleave = () => { tip.hidden = true; sobre = null; grafico(); };
  v('modo').onclick = e => { const m = e.target.dataset.m; if (m) { modo = m; pintar(); } }; C.forEach(c => v(c).addEventListener('input', pintar));
  v('csv').onclick = () => { if (!R) return; const t = '\ufeffPeríodo;Lo que pusiste;Lo que tendrías;En dinero del inicio\n' + R.F.map((f, i) => [R.n(f.t, i), f.a, f.v, f.x].map(x => typeof x === 'number' ? (Math.round(x * 100) / 100).toString().replace('.', ',') : x).join(';')).join('\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = 'plan-vh-capital.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  calcular = o => { modo = o.m; if (o.a != null) v('kA').value = o.a; if (o.d) v('kD').value = o.d; if (o.m === 'pas') v('kH').value = o.h || A0 + Math.floor((X.n - 1) / 12); if (o.n) v('kN').value = o.n; if (o.r != null) v('kR').value = o.r; pintar(); v('calculadora').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); };
  try { const s = JSON.parse(localStorage.getItem('vh_plan')); if (s) { if (!MON[s.kC]) s.kC = 'US$'; modo = s.modo === 'pas' ? 'pas' : 'fut'; C.forEach(c => { if (s[c] != null) v(c).value = s[c]; }); } } catch (_) {}
  new ResizeObserver(grafico).observe(cv.parentElement); addEventListener('cielo', grafico); addEventListener('datos', pintar); pintar();
}
