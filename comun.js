'use strict';
/* ═════════ DATOS Y UTILIDADES que comparten la portada y el modo avanzado ═════════ */
const A0 = 1871, MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const mesDe = (a, m = 1) => (a - A0) * 12 + m - 1, fecha = i => MES[((i % 12) + 12) % 12] + ' de ' + (A0 + Math.floor(i / 12));
const fijo = (n, d = 2) => n.toLocaleString('es-CL', { minimumFractionDigits: d, maximumFractionDigits: d });
// Montos exactos: pesos sin centavos (no existen) y el resto con dos decimales.
// Monedas: código → [nombre, símbolo, decimales]. En pantalla solo se ven el nombre y el símbolo.
const MON = { CLP: ['Pesos chilenos', '$', 0], 'US$': ['Dólares', 'US$\u00a0', 2], '€': ['Euros', '€\u00a0', 2], MXN: ['Pesos mexicanos', '$', 2], ARS: ['Pesos argentinos', '$', 2], COP: ['Pesos colombianos', '$', 0], PEN: ['Soles peruanos', 'S/\u00a0', 2], UF: ['Unidades de fomento', 'UF\u00a0', 2], $: ['Otra moneda', '$', 2] };
const dinero = (v, k = 'US$', [, m, d] = MON[k] || MON.$) => !isFinite(v) || Math.abs(v) >= 1e15 ? m + grande(v) : (v < 0 ? '−' : '') + m + fijo(Math.abs(v), Math.abs(v) >= 1e13 ? 0 : d);
const opciones = L => L.map(k => `<option value="${k}">${MON[k][0]}</option>`).join('');
const pct2 = x => (Math.abs(x) >= 1e11 ? grande(x * 100) : fijo(x * 100)).replace('-', '−') + '\u00a0%';
const por = (x, d = 2) => x == null || !isFinite(x) ? '—' : (x > 0 ? '+' : x < 0 ? '−' : '') + fijo(Math.abs(x) * 100, d) + '\u00a0%', pc = (x, d = 2) => x == null || !isFinite(x) ? '—' : fijo(x * 100, d).replace('-', '−') + '\u00a0%';
let X = {};
function preparar(S) {
  const n = S.p.length, tr = [100], real = [], inf = [], dd = [], dy = []; let d = S.d[0], m = 0;
  for (let i = 0; i < n; i++) { if (S.d[i] != null) d = S.d[i]; if (i) tr.push(tr[i - 1] * (S.p[i] + d / 12) / S.p[i - 1]); real.push(tr[i] / S.c[i] * S.c[n - 1]); inf.push(i > 11 ? S.c[i] / S.c[i - 12] - 1 : null); m = Math.max(m, tr[i]); dd.push(tr[i] / m - 1); dy.push(d / S.p[i]); }
  const b = real[0]; X = { n, p: S.p, c: S.c, tr, real: real.map(v => v / b * 100), inf, dd, dy, cape: S.e, tasa: S.r.map(v => v == null ? null : v / 100) };
}
const densa = S => Object.fromEntries(Object.entries(S).map(([k, a]) => [k, Array.from(a, v => v === undefined ? null : v)]));
preparar(densa(COPIA));
const color = v => getComputedStyle(raiz).getPropertyValue(v).trim();
// Prepara un lienzo nítido y devuelve su tamaño.
function lienzo(cv) { const W = cv.clientWidth, H = cv.clientHeight, k = Math.min(devicePixelRatio || 1, 2), g = cv.getContext('2d'); if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = W * k; cv.height = H * k; } g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.font = '13px Onest,sans-serif'; return [g, W, H]; }
const calor = (v, t) => { const k = Math.min(1, Math.abs(v) / t), a = v >= 0 ? [22, 130, 66] : [196, 44, 52], z = raiz.dataset.cielo === 'dia' ? [120, 136, 158] : [44, 56, 78]; return `rgb(${a.map((c, i) => Math.round(z[i] + (c - z[i]) * (.25 + .75 * k))).join()})`; };

// Entiende 1500, 1.500, 1.500,50 y 1,500.50.
const leer = t => { let s = String(t).replace(/[^\d.,\-]/g, ''); const c = s.lastIndexOf(','), p = s.lastIndexOf('.'); if (c >= 0 && p >= 0) s = c > p ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, ''); else if (c >= 0) s = (s.match(/,/g).length > 1) ? s.replace(/,/g, '') : s.replace(',', '.'); else if (p >= 0 && /^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); return s === '' ? 0 : +s; };
const grande = n => { if (!isFinite(n)) return 'más de 10³⁰⁸'; const a = Math.abs(n); if (a >= 1e15) { const e = Math.floor(Math.log10(a)); return num(n / Math.pow(10, e), 2) + ' × 10' + String(e).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); } return fijo(n, a >= 1e13 ? 0 : 2); };
// Versión del mes desde la fuente; si falla o viene incompleta, queda la copia local.
fetch('https://raw.githubusercontent.com/datasets/s-and-p-500/main/data/data.csv').then(r => r.ok ? r.text() : Promise.reject()).then(t => {
  const f = t.trim().split(/\r?\n/), k = f[0].split(','), col = n => k.indexOf(n), q = [col('SP500'), col('Dividend'), col('Consumer Price Index'), col('Long Interest Rate'), col('PE10')], S = { p: [], d: [], c: [], r: [], e: [] }; if (q.includes(-1) || !f[1].startsWith('1871-01')) return;
  f.slice(1).forEach(l => { const v = l.split(','); ['p', 'd', 'c', 'r', 'e'].forEach((n, i) => S[n].push(v[q[i]] === '' || v[q[i]] == null || isNaN(v[q[i]]) ? null : +v[q[i]])); }); if (S.p.length <= X.n || S.p.some(v => !(v > 0)) || S.c.some(v => !(v > 0))) return; preparar(S); dispatchEvent(new Event('datos'));
}).catch(() => {});
