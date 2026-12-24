'use strict';
/* ═════════ NAVEGACIÓN: una página a la vez ═════════ */
const ORDEN = ['inicio', 'simulador', 'empresas', 'bolsa', 'app', 'aprende', 'nosotros', 'ayuda', 'contacto', 'descargar'], ALIAS = { caidas: 'bolsa', tiempo: 'bolsa', simple: 'aprende', preguntas: 'ayuda', calculadora: 'simulador' };
const AL_VER = {}; let vista = null;
function mostrar(primera) {
  const h = location.hash.slice(1), v = ORDEN.includes(h) ? h : ALIAS[h] || 'inicio'; document.body.classList.remove('abierto'); $('#menu').setAttribute('aria-expanded', false); if (v === vista) { if (!primera && ALIAS[h]) AL_VER[v](h); return; }
  raiz.style.setProperty('--dir', ORDEN.indexOf(v) < ORDEN.indexOf(vista) ? -1 : 1);
  const cambio = () => { vista = v; document.querySelectorAll('.pag').forEach(p => p.classList.toggle('ver', p.id === 'v-' + v)); document.querySelectorAll('#nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); document.title = $('#v-' + v).dataset.t + ' · V.H. Capital'; scrollTo(0, 0); AL_VER[v] && AL_VER[v](h); };
  if (primera || quieto || !document.startViewTransition || document.hidden) cambio(); else document.startViewTransition(cambio);
  if (!primera) $('#v-' + v + ' [tabindex="-1"]').focus({ preventScroll: true });
}
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', document.body.classList.toggle('abierto'));
addEventListener('keydown', e => { if (e.key === 'Escape') { document.body.classList.remove('abierto'); $('#menu').setAttribute('aria-expanded', false); } });
const botones = (el, L, k, f) => { el.innerHTML = L.map(([id, t]) => `<button type="button" data-k="${id}" aria-pressed="${id === k}">${t}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (!b) return; [...el.children].forEach(x => x.setAttribute('aria-pressed', x === b)); f(b.dataset.k); }; };
const anios = n => n === 1 ? '1 año' : n + ' años';

/* ═════════ INICIO: qué hace la app, con sus pantallas reales ═════════ */
{
  const cv = $('#mar'), N = 160, K = 26; let sx = 0, mx = 0, t0 = 0, Q = [], raf;
  const preparaMar = () => { const l = X.tr.map(Math.log), a = l[0], b = Math.max(...l); Q = Array.from({ length: N + 1 }, (_, i) => (l[Math.round(i / N * (X.n - 1))] - a) / (b - a)); };
  // De fondo, la curva real de la bolsa desde 1871 con sus ecos.
  function dibuja(t) {
    const [g, W, H] = lienzo(cv); if (!W) return; const s = quieto ? 0 : t / 1000, ease = quieto ? 1 : 1 - Math.pow(1 - Math.min(1, (t - t0) / 1700), 3), base = H * .93, alto = H * .74, col = g.createLinearGradient(0, 0, W, 0); col.addColorStop(0, '#2F81F7'); col.addColorStop(1, '#3FB950'); g.strokeStyle = col; g.lineJoin = 'round';
    for (let z = K; z >= 0; z--) { const f = Math.pow(1 - z / (K + 1), 1.18) * ease; g.beginPath(); for (let i = 0; i <= N; i += z ? 2 : 1) { const q = i / N, o = (Math.sin(q * 8 + z * .34 - s * .7) * .03 + Math.sin(q * 19 - z * .5 + s * .45) * .011) * Math.min(1, z / 7) * (.35 + q), x = -10 + q * (W + 20) + (q - .5) * z * W * .004 - sx * z * 2.6, y = base + z * H * .004 - (Q[i] * f + o) * alto; g[i ? 'lineTo' : 'moveTo'](x, y); } if (z) { g.globalAlpha = .06 + .34 * Math.pow(1 - z / (K + 1), 1.5); g.lineWidth = 1.3; g.stroke(); } else { g.globalAlpha = .1; g.lineWidth = 22; g.stroke(); g.globalAlpha = .7; g.lineWidth = 4; g.stroke(); } } g.globalAlpha = 1;
  }
  const cuadro = t => { if (vista !== 'inicio') return; sx += (mx - sx) * .06; dibuja(t); raf = requestAnimationFrame(cuadro); }, tel = $('#tel');
  $('#v-inicio').onpointermove = e => { if (e.pointerType !== 'mouse' || quieto) return; mx = e.clientX / innerWidth * 2 - 1; tel.style.setProperty('--x', mx); tel.style.setProperty('--y', e.clientY / innerHeight * 2 - 1); };
  const P = [['inicio', '¿Cuánto tengo?'], ['cartera', '¿En qué invertí?'], ['aporte', '¿Cuánto podría juntar?'], ['motor', '¿Qué significa cada palabra?']], a = $('#tA'), b = $('#tB'); let act = a, rel; b.classList.add('fu');
  const ver = (k, solo) => { const o = act === a ? b : a, i = P.findIndex(x => x[0] === k); o.src = `capturas/${k}.jpg?v=5`; o.alt = 'La app responde: ' + P[i][1]; const c = () => { o.classList.remove('fu'); act.classList.add('fu'); act = o; }; o.decode ? o.decode().then(c, c) : c(); if (solo) [...$('#pr').children].forEach((x, j) => x.setAttribute('aria-pressed', j === i)); else clearInterval(rel); };
  botones($('#pr'), P, 'inicio', k => ver(k));
  AL_VER.inicio = () => { cancelAnimationFrame(raf); t0 = performance.now(); dibuja(t0 + (document.hidden ? 1e4 : 0)); if (!quieto) raf = requestAnimationFrame(cuadro); clearInterval(rel); let i = [...$('#pr').children].findIndex(x => x.getAttribute('aria-pressed') === 'true'); if (!quieto) rel = setInterval(() => { if (vista !== 'inicio') return clearInterval(rel); if (document.hidden) return; i = (i + 1) % P.length; ver(P[i][0], true); }, 4200); };
  preparaMar(); addEventListener('datos', preparaMar); new ResizeObserver(() => { if (vista === 'inicio') dibuja(performance.now() + 1e4); }).observe(cv);
}

/* ═════════ SIMULADOR: cuatro preguntas y un resultado que cualquiera puede repetir con la tasa que se muestra ═════════ */
const tiempo = k => { const a = Math.floor(k / 12), m = k % 12; return [a ? anios(a) : '', m ? m + (m === 1 ? ' mes' : ' meses') : ''].filter(Boolean).join(' y ') || '0 meses'; };
{
  const cu = $('#cu'), an = $('#an'), mo = $('#mo'), ta = $('#ta'), T = $('#total'), O = $('#esce'); let caso = 1, vis = 0, raf, M = [], meta = 'casa', memo = {};
  // Enter en un campo no recarga la página.
  $('#v-simulador form').addEventListener('submit', e => e.preventDefault());
  mo.innerHTML = opciones(['CLP', 'US$', '€', 'MXN', 'ARS', 'COP', 'PEN', '$']);
  // Veces que crece cada aporte de fin de mes durante k meses, con rendimiento mensual m.
  const veces = (m, k) => Math.abs(m) < 1e-12 ? k : (Math.pow(1 + m, k) - 1) / m, mensual = r => Math.pow(1 + r, 1 / 12) - 1;
  // Prueba el mismo plan partiendo en cada mes desde 1871 y devuelve tres rendimientos al año (casos 10 %, 50 % y 90 %), redondeados a dos decimales
  // para que el resultado calce justo con la tasa que se ve en pantalla. Con más de 60 años usa los de 60.
  function casos(k) {
    const n = Math.max(1, Math.min(720, k)); if (memo[n]) return memo[n]; const S = [0]; X.tr.forEach((v, i) => S.push(S[i] + 1 / v)); const l = []; for (let i = 0; i + n < X.n; i++) l.push(X.tr[i + n] * (S[i + n + 1] - S[i + 1])); l.sort((a, b) => a - b);
    return memo[n] = [.1, .5, .9].map(q => { const f = l[Math.round(q * (l.length - 1))]; let a = -.9, b = 1; for (let i = 0; i < 90; i++) { const c = (a + b) / 2; veces(c, n) < f ? a = c : b = c; } return Math.round((Math.pow(1 + (a + b) / 2, 12) - 1) * 1e4) / 1e4; });
  }
  addEventListener('datos', () => { memo = {}; if (vista === 'simulador') cambiar(false); });
  const plata = v => dinero(v, mo.value);
  // Lee el plan completo; null si falta algún dato.
  const plan = () => { const a = leer(cu.value), k = Math.round(leer(an.value) * 12), o = leer(ta.value) / 100; if (!isFinite(a) || a < 0 || !isFinite(k) || k < 1) return null; const R = casos(k), r = caso === 3 ? o : R[caso]; return isFinite(r) && r > -1 ? { a, k, R, r, m: mensual(r) } : null; };
  function cambiar(animar = true) {
    const p = plan(); if (!p) { cancelAnimationFrame(raf); vis = 0; T.textContent = ''; $('#rT').textContent = caso === 3 && !(leer(ta.value) > -100) ? 'Escribe un rendimiento mayor que −100 %.' : 'Escribe cuánto puedes poner y por cuánto tiempo.'; $('#rR').textContent = $('#cuad').textContent = ''; $('#ley').innerHTML = ''; return; }
    const { a, k, R, r, m } = p, puso = a * k, fin = a * veces(m, k), gana = fin - puso, g = $('#reg'), q = isFinite(fin) && fin > 0 ? Math.min(puso, fin) / Math.max(puso, fin) : 0;
    $('#rT').textContent = `Si pones ${plata(a)} cada mes, en ${tiempo(k)} podrías tener`; $('#rR').innerHTML = `con un rendimiento de <strong>${pct2(r)} al año</strong>${r > 0 ? ' e interés compuesto: lo que ganas se reinvierte y también gana.' : r < 0 ? ': tu dinero perdería valor cada año.' : ': tu dinero ni gana ni pierde.'}`;
    g.classList.toggle('mal', gana < 0); g.children[0].style.flexGrow = Math.max(.002, q); g.children[1].style.flexGrow = Math.max(.002, 1 - q);
    $('#ley').innerHTML = `<span><i style="background:${CG.azul}"></i>Lo que tú pones<b>${plata(puso)}</b><small>${k} ${k === 1 ? 'aporte' : 'aportes'} de ${plata(a)}</small></span><span><i style="background:${gana < 0 ? CG.rojo : CG.verde}"></i>${gana < 0 ? 'Lo que pierde tu dinero' : 'Lo que gana tu dinero'}<b>${plata(Math.abs(gana))}</b><small>${isFinite(gana / puso) ? pct2(Math.abs(gana / puso)) + ' de lo que pones' : ''}</small></span>`;
    // Columnas: una por año (o por mes si son dos años o menos); máximo 30.
    const cada = k <= 24 ? 1 : 12, tot = Math.ceil(k / cada), salto = Math.ceil(tot / 30); M = []; for (let i = salto; i < tot; i += salto) M.push(i * cada); M.push(k);
    const C = $('#cols'); while (C.children.length > M.length) C.lastChild.remove(); while (C.children.length < M.length) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i style="height:0"></i><i style="height:0"></i>'; C.append(b); } C.offsetHeight;
    const mx = Math.max(puso, fin); M.forEach((c, i) => { const b = C.children[i], x = a * c, f = a * veces(m, c), h = v => (isFinite(mx) && mx ? v / mx : Math.pow((i + 1) / M.length, 6)) * 100 + '%'; b.classList.toggle('mal', f < x); b.children[0].style.height = h(Math.abs(f - x)); b.children[1].style.height = h(Math.min(f, x)); b.setAttribute('aria-label', `En ${tiempo(c)}: ${plata(f)}`); });
    mirar(M.length - 1, p);
    [...O.children].forEach((b, i) => { if (i < 3) { b.setAttribute('aria-pressed', i === caso); b.lastChild.textContent = pct2(R[i]); } else b.classList.toggle('si', caso === 3); });
    const per = `En períodos de ${k > 720 ? '60 años (el máximo que comparamos)' : tiempo(k)}, `;
    $('#tasaP').textContent = [per + 'la bolsa de Estados Unidos rindió menos que esto solo 1 de cada 10 veces.', per + 'la bolsa de Estados Unidos rindió más que esto la mitad de las veces.', per + 'la bolsa de Estados Unidos rindió más que esto solo 1 de cada 10 veces.', 'Elegiste tu propio rendimiento. Compáralo con los otros tres: son reales.'][caso];
    $('#notaH').textContent = `Los rendimientos malo, normal y bueno no son inventados. Probamos tu mismo plan partiendo en cada mes desde enero de 1871, con la historia real de la bolsa de Estados Unidos: el índice S&P 500 y sus antecesores, con los dividendos reinvertidos. Fuente: Robert Shiller. El aporte entra al final de cada mes. ${pct2(r)} al año equivale a ${fijo(m * 100, 4).replace('-', '−')} % al mes. ${mo.value === 'US$' ? '' : 'La historia está en dólares: en otra moneda también influye cómo cambie el dólar. '}El pasado no asegura el futuro.`;
    const de = vis, tx = v => { const t = plata(v); T.textContent = t; T.classList.toggle('lar', t.length > 17); }; cancelAnimationFrame(raf); vis = fin; try { localStorage.setItem('vh_plan3', JSON.stringify({ cu: cu.value, an: an.value, mo: mo.value, ta: ta.value, caso, meta })); } catch (_) {}
    if (quieto || !animar || document.hidden || !isFinite(fin) || !isFinite(de)) return tx(fin); let t0; raf = requestAnimationFrame(function f(t) { t0 ??= t; const u = Math.min(1, (t - t0) / 600); tx(u < 1 ? de + (fin - de) * (1 - Math.pow(1 - u, 3)) : fin); if (u < 1) raf = requestAnimationFrame(f); });
  }
  function mirar(i, p = plan()) {
    if (!p) return; const { a, k, R, m } = p, c = M[i]; [...$('#cols').children].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    $('#cuad').innerHTML = i < M.length - 1 ? `En <b>${tiempo(c)}</b> habrías puesto <b>${plata(a * c)}</b> y tendrías <b>${plata(a * veces(m, c))}</b>.` : caso === 1 ? `Si el rendimiento es malo, tendrías <b>${plata(a * veces(mensual(R[0]), k))}</b>. Si es bueno, <b>${plata(a * veces(mensual(R[2]), k))}</b>.` : `Toca una columna para ver cómo crece ${M[0] < 12 ? 'mes a mes' : 'año a año'}.`;
  }
  const col = e => { const b = e.target.closest('button'); if (b && (e.type === 'click' || e.pointerType === 'mouse')) mirar([...$('#cols').children].indexOf(b)); }; $('#cols').onclick = $('#cols').onpointerover = $('#cols').onfocusin = col; $('#cols').onpointerleave = e => { if (e.pointerType === 'mouse') mirar(M.length - 1); };
  O.onclick = e => { const b = e.target.closest('button'); if (b) { caso = +b.dataset.i; cambiar(); } }; ta.onfocus = () => { if (!ta.value.trim()) ta.value = '8'; caso = 3; cambiar(); ta.select(); }; ta.oninput = () => { caso = 3; cambiar(); }; ta.onblur = () => { const v = leer(ta.value); ta.value = isFinite(v) ? num(v, 2) : '8'; cambiar(false); };
  const marca = () => [...$('#met').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === meta));
  $('#met').onclick = e => { const b = e.target.closest('button'); if (b) { meta = b.dataset.k; an.value = b.dataset.n; marca(); cambiar(); } };
  const SUG = { CLP: 50000, COP: 200000, ARS: 50000, MXN: 1000 }, seguro = (v, d) => isFinite(v) ? v : d, pas = v => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, v))))); return v >= p * 5 ? p : Math.max(1, p / 2); };
  document.querySelectorAll('.num button').forEach(b => b.onclick = () => { if (b.dataset.c) { const v = seguro(leer(cu.value), 0); cu.value = num(Math.max(0, v + b.dataset.c * pas(v)), 2); } else an.value = num(Math.max(1, seguro(leer(an.value), 10) + +b.dataset.a), 2); cambiar(); });
  let mAnt = mo.value; mo.onchange = () => { if (leer(cu.value) === (SUG[mAnt] || 50)) cu.value = num(SUG[mo.value] || 50); mAnt = mo.value; cambiar(); }; [cu, an].forEach(e => { e.oninput = () => cambiar(); e.onfocus = () => e.select(); e.onblur = () => { const v = leer(e.value); if (isFinite(v)) e.value = num(v, 2); }; });
  try { const s = JSON.parse(localStorage.getItem('vh_plan3')); if (s && leer(s.cu) >= 0 && leer(s.an) > 0 && MON[s.mo]) { cu.value = s.cu; an.value = s.an; mo.value = mAnt = s.mo; ta.value = s.ta || ''; caso = [0, 1, 2].includes(s.caso) || (s.caso === 3 && s.ta) ? s.caso : 1; meta = s.meta; } } catch (_) {}
  marca(); AL_VER.simulador = () => { vis = 0; $('#cols').querySelectorAll('i').forEach(i => i.style.height = 0); cambiar(); };
}

/* ═════════ EMPRESAS ═════════ */
const PUENTE = 'https://zwqejyxzgpjrubewletw.supabase.co/functions/v1/mercado';
{
  const E = [['AAPL', 'Apple'], ['MSFT', 'Microsoft'], ['GOOGL', 'Google'], ['AMZN', 'Amazon'], ['NVDA', 'Nvidia'], ['TSLA', 'Tesla'], ['KO', 'Coca-Cola'], ['MCD', "McDonald's"], ['DIS', 'Disney'], ['NKE', 'Nike'], ['NFLX', 'Netflix'], ['INTC', 'Intel']], NOM = Object.fromEntries(E), D = {}, PAL = [CG.verde, CG.azul, CG.oro], col = {}, em = $('#emp'), G = new Grafico($('#gEmp'), 'Cómo cambió tu dinero en las empresas elegidas'); let sel = ['AAPL', 'KO'], per = 5, turno = 0; const MT = () => { const v = leer($('#emM').value); return isFinite(v) && v > 0 ? v : 1000; };
  const traer = t => D[t] ? Promise.resolve() : fetch(PUENTE + '?diaria=' + t).then(r => r.ok ? r.json() : Promise.reject()).then(j => { D[t] = j.serie; });
  em.innerHTML = E.map(([t, n]) => `<button type="button" data-t="${t}" aria-label="${n}" title="${n}"><img alt="" src="${PUENTE}?img=${encodeURIComponent(t === 'GOOGL' ? 'https://financialmodelingprep.com/image-stock/GOOGL.png' : 'https://static2.finnhub.io/file/publicdatany/finnhubimage/stock_logo/' + t + '.png')}"></button>`).join('');
  em.querySelectorAll('img').forEach((m, i) => m.onerror = () => m.replaceWith(E[i][1]));
  const marca = () => { sel.forEach(t => col[t] ??= PAL.find(c => !sel.some(x => col[x] === c))); [...em.children].forEach(b => { const s = sel.includes(b.dataset.t); b.setAttribute('aria-pressed', s); if (s) b.style.setProperty('--c', col[b.dataset.t]); }); };
  function ver(animar = true) {
    const yo = ++turno; marca(); return Promise.all(sel.map(traer)).then(() => {
      if (yo !== turno) return;
      // Parte en el último día de bolsa en o antes de la misma fecha de hace 1, 3 o 5 años.
      const mt = MT(), L = D[sel[0]], q = new Date(L[L.length - 1][0] * 1000); q.setUTCFullYear(q.getUTCFullYear() - per); let i0 = 0; while (i0 + 1 < L.length && L[i0 + 1][0] * 1000 <= q.getTime()) i0++;
      const largo = Math.min(L.length - i0, ...sel.map(t => D[t].length)), n = largo - 1, S = sel.map(t => { const l = D[t].slice(-largo), b = l[0][1]; return { t, f: l.map(x => x[0]), v: l.map(x => x[1] / b * mt) }; }), fe = S[0].f, todos = S.flatMap(s => s.v), mn = Math.min(...todos, mt), mx = Math.max(...todos, mt), h = mx - mn || 1;
      const di = i => new Date(fe[Math.max(0, Math.min(n, Math.round(i)))] * 1000), dia = i => { const d = di(i); return `${d.getUTCDate()} de ${MES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`; }, val = (s, x) => { const i = Math.min(n - 1, Math.floor(x)); return s.v[i] + (s.v[i + 1] - s.v[i]) * (x - i); };
      $('#emF').textContent = `el ${dia(0)}`; $('#emN').textContent = `Precios al ${dia(n)}, de Yahoo Finance.`;
      $('#res').innerHTML = [...S].sort((a, b) => b.v[n] - a.v[n]).map(s => { const f = s.v[n], g = f - mt; return `<div><i style="background:${col[s.t]}"></i>${NOM[s.t]}<b>${dinero(f)}</b><span class="${g >= 0 ? 'v' : 'r'}">${g >= 0 ? 'Ganancia' : 'Pérdida'}: ${dinero(Math.abs(g))} (${pct2(Math.abs(g / mt))})</span>${per > 1 ? `<small>Rendimiento: ${pct2(Math.pow(f / mt, 1 / per) - 1)} al año</small>` : ''}</div>`; }).join('');
      const xt = []; for (let i = 1; i <= n; i++) { const a = di(i - 1), b = di(i); if (per > 1 ? a.getUTCFullYear() !== b.getUTCFullYear() : a.getUTCMonth() !== b.getUTCMonth() && b.getUTCMonth() % 3 === 0) xt.push(i); }
      G.pon({ x0: 0, x1: n, y0: Math.max(0, mn - h * .12), y1: mx + h * .1, base: mt, xt, fx: i => per > 1 ? String(di(i).getUTCFullYear()) : MES[di(i).getUTCMonth()] + ' de ' + di(i).getUTCFullYear(), fy: v => 'US$\u00a0' + num(v, 2), series: S.map(s => ({ y: x => val(s, x), c: col[s.t], area: S.length === 1 ? .38 : .12 })), resumen: $('#res').innerText.replace(/\n/g, ' '), info: x => { const i = Math.round(x); return `<strong>${dia(i)}</strong>` + S.map(s => [s.v[i], s]).sort((a, b) => b[0] - a[0]).map(([v, s]) => `<i style="background:${col[s.t]}"></i>${NOM[s.t]} <b>${dinero(v)}</b>`).join('<br>'); } }, animar);
    }).catch(() => { $('#res').textContent = 'No pudimos traer los precios. Revisa tu conexión y toca otra empresa.'; });
  }
  em.onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = b.dataset.t; if (sel.includes(t)) { if (sel.length === 1) return; sel = sel.filter(x => x !== t); delete col[t]; } else { if (sel.length === 3) delete col[sel.shift()]; sel.push(t); } ver(); };
  botones($('#emR'), [[1, '1 año'], [3, '3 años'], [5, '5 años']], 5, k => { per = +k; ver(); }); $('#emM').oninput = () => ver(); $('#emM').onfocus = e => e.target.select(); $('#emM').onblur = e => { e.target.value = num(MT(), 2); }; marca(); AL_VER.empresas = () => { G.ant = []; ver(); };
}

/* ═════════ LA BOLSA: caídas y tiempo, con datos reales ═════════ */
{
  const C = [['1929', mesDe(1929, 1), mesDe(1930, 1), 'La Gran Depresión'], ['1973', mesDe(1972, 6), mesDe(1973, 6), 'La crisis del petróleo'], ['2000', mesDe(2000, 1), mesDe(2001, 1), 'La burbuja de internet'], ['2008', mesDe(2007, 1), mesDe(2008, 1), 'La crisis financiera'], ['2020', mesDe(2019, 10), mesDe(2020, 3), 'La pandemia'], ['2022', mesDe(2021, 8), mesDe(2022, 2), 'La inflación y el alza de tasas']], G = new Grafico($('#gCri'), 'Caída y recuperación de la bolsa'); let k = 3, modo = 'hoy';
  const datos = c => { let p = c[1]; for (let i = c[1]; i <= c[2]; i++) if (X.tr[i] > X.tr[p]) p = i; let m = p, q = p + 1; while (q < X.n && X.tr[q] < X.tr[p]) { if (X.tr[q] < X.tr[m]) m = q; q++; } return { p, m, q: Math.min(q, X.n - 1), ok: q < X.n }; };
  function caida(an = true) {
    const d = datos(C[k]), a = Math.max(0, d.p - 8), largo = d.q - d.p, b = Math.min(X.n - 1, d.q + Math.max(10, Math.round(largo * .3))), y = x => { const i = Math.min(X.n - 2, Math.floor(x)); return (X.tr[i] + (X.tr[i + 1] - X.tr[i]) * (x - i)) / X.tr[d.p] * 1000; }; let mn = 1e9, mx = 0; for (let i = a; i <= b; i++) { mn = Math.min(mn, y(i)); mx = Math.max(mx, y(i)); }
    $('#dic').innerHTML = `${C[k][3]}: cayó <span class="r">${pct2(1 - y(d.m) / 1000)}</span>. ${d.ok ? `En <span class="v">${tiempo(largo)}</span> recuperó todo.` : 'Todavía no se recupera.'}`;
    G.pon({ x0: a, x1: b, y0: Math.max(0, mn - (mx - mn) * .28), y1: mx + (mx - mn) * .26, base: 1000, trazo: an, fx: i => fecha(Math.round(i)), fy: v => 'US$\u00a0' + num(v, 2), series: [{ y, c: CG.verde, area: .34, tramos: [[a, d.p, CG.azul], [d.p, d.m, CG.rojo], [d.m, b, CG.verde]] }], marcas: [{ x: d.m, y: y(d.m), c: CG.rojo, t: 'El peor momento', abajo: 1 }, ...(d.ok ? [{ x: d.q, y: y(d.q), c: CG.verde, t: 'Recuperado' }] : [])], resumen: $('#dic').textContent, info: x => { const i = Math.round(x), d = y(i) / 1000 - 1; return `<strong>${fecha(i)}</strong>Tenías <b>${dinero(y(i))}</b><br>${Math.abs(d) < 5e-5 ? 'Lo mismo que pusiste' : `${pct2(Math.abs(d))} ${d < 0 ? 'menos' : 'más'} de lo que pusiste`}`; } }, an);
  }
  const es = $('#esp'), P = $('#pun'); P.innerHTML = Array.from({ length: 100 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
  const gana = (d, a) => { let g = 0, n = 0; for (let i = 0; i + a * 12 < X.n; i++) { n++; if (d[i + a * 12] > d[i]) g++; } return g / n * 100; }, ent = v => v > 99 && v < 100 ? 99 : Math.round(v);
  const ver = () => { const a = +es.value, g = ent(gana(X.tr, a)); pinta(es); $('#espV').textContent = anios(a); $('#gana').innerHTML = gana(X.tr, a) === 100 ? 'Quien esperó este tiempo <span class="v">siempre terminó ganando</span>.' : `Quien invirtió y esperó ${anios(a)} ganó dinero el <span class="v">${pct2(gana(X.tr, a) / 100)}</span> de las veces.`; [...P.children].forEach((e, i) => e.classList.toggle('g', i < g)); $('#espN').textContent = `Contamos cada mes en que se pudo empezar desde 1871. Si descontamos la subida de los precios (inflación), ganó el ${pct2(gana(X.real, a) / 100)} de las veces. De los 100 puntos, ${g} son verdes. El pasado no asegura el futuro.`; };
  const pon = m => { modo = m; $('#b-hoy').hidden = m !== 'hoy'; $('#b-caidas').hidden = m !== 'caidas'; $('#b-tiempo').hidden = m !== 'tiempo'; [...$('#bSeg').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.b === m)); $('#boN').textContent = m === 'hoy' ? '' : 'Historia real de la bolsa de Estados Unidos (índice S&P 500 y sus antecesores), con dividendos reinvertidos. Fuente: Robert Shiller.' + (m === 'caidas' ? ' Usa el promedio de cada mes: en algunos días la caída fue mayor.' : ''); m === 'caidas' ? caida() : m === 'tiempo' && ver(); };
  $('#bSeg').onclick = e => { const b = e.target.closest('button'); if (b) pon(b.dataset.b); }; botones($('#eli'), C.map((c, i) => [i, c[0]]), 3, i => { k = +i; G.pos = null; caida(); }); es.oninput = ver; addEventListener('datos', () => { if (vista === 'bolsa') pon(modo); }); AL_VER.bolsa = h => pon(h === 'tiempo' || h === 'caidas' ? h : modo);
}

/* ═════════ LA APP EN 360° ═════════ */
{
  const A = [['inicio', 'Inicio', 'Cuánto tienes y cuánto has ganado, de un vistazo.'], ['cartera', 'Cartera', 'Cada inversión con su logo, su peso y su ganancia.'], ['aporte', 'Aporte', 'Escribe cuánto inviertes al mes y mira tu futuro.'], ['motor', 'Motor V.H.', 'Pregúntale por tu cartera, una acción o un término.'], ['ranking', 'Ranking', 'Acciones ordenadas por calidad, precio y momento.'], ['gatillos', 'Gatillos', 'Las señales que te harían vender, escritas antes.'], ['historial', 'Historial', 'Tus compras, ventas y dividendos en orden.'], ['cuenta', 'Mi cuenta', 'Tu perfil y tu identidad confirmada en dos pasos.']], n = A.length, P = 360 / n;
  const es = $('#esc'), aro = $('#aro'), lu = $('#lupa'); let ang = 60, meta = 0, inc = -7, vel = 0, g = null, ac = -1, quietoHasta = 0, rad = 0;
  aro.innerHTML = A.map(([f, t], i) => `<button type="button" data-i="${i}" tabindex="-1" aria-label="${t}"><img src="capturas/${f}.jpg?v=5" alt="Pantalla ${t} de la app" draggable="false"><span class="at" aria-hidden="true"><img src="icono.png" alt="" draggable="false"></span></button>`).join('');
  const B = [...aro.children], medir = () => { rad = innerWidth < 700 ? 300 : 400; B.forEach((b, i) => b.style.transform = `rotateY(${i * P}deg) translateZ(${rad}px)`); }, frente = () => ((Math.round(-ang / P) % n) + n) % n, ir = d => { meta = Math.round(meta / P) * P - d * P; vel = 0; quietoHasta = performance.now() + 6000; };
  function cuadro(t) {
    if (vista !== 'app') return;
    if (!g) { if (Math.abs(vel) > .02) { meta += vel; vel *= .95; if (Math.abs(vel) <= .02) meta = Math.round(meta / P) * P; } else if (!quieto && t > quietoHasta && !lu.open) meta -= .12; }
    ang += (meta - ang) * (quieto ? 1 : .1); aro.style.transform = `translateZ(${-rad * .92}px) rotateX(${inc}deg) rotateY(${ang}deg)`; const f = frente(); if (f !== ac) { ac = f; $('#cT').textContent = A[f][1]; $('#cP').textContent = A[f][2]; } requestAnimationFrame(cuadro);
  }
  es.onpointerdown = e => { g = { x: e.clientX, y: e.clientY, a: meta, i: inc, m: 0, u: e.clientX, b: e.target.closest('button') }; vel = 0; };
  addEventListener('pointermove', e => { if (!g) return; const d = e.clientX - g.x; g.m = Math.max(g.m, Math.abs(d)); meta = g.a + d * .28; vel = (e.clientX - g.u) * .28; g.u = e.clientX; if (e.pointerType === 'mouse') inc = Math.max(-32, Math.min(18, g.i - (e.clientY - g.y) * .1)); });
  addEventListener('pointerup', () => { if (!g) return; const { m, b } = g; g = null; quietoHasta = performance.now() + 6000; if (m < 6 && b) { const i = +b.dataset.i; if (i === frente()) { lu.firstChild.src = `capturas/${A[i][0]}.jpg?v=5`; lu.firstChild.alt = A[i][1]; lu.showModal(); } else { let d = ((i - frente()) % n + n) % n; if (d > n / 2) d -= n; ir(d); } } else if (Math.abs(vel) < .3) { vel = 0; meta = Math.round(meta / P) * P; } });
  addEventListener('pointercancel', () => { g = null; }); lu.onclick = () => lu.close(); es.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); ir(d); } }; $('#ant').onclick = () => ir(-1); $('#sig').onclick = () => ir(1); addEventListener('resize', medir); medir();
  AL_VER.app = () => { ang = meta + 70; quietoHasta = performance.now() + 2500; requestAnimationFrame(cuadro); };
}

/* ═════════ APRENDE: cada idea con su dibujo vivo ═════════ */
{
  const V = '#3FB950', R = '#FF6B63', A = '#2F81F7', tx = (x, y, t, c = '', an = 'middle') => `<text x="${x}" y="${y}" text-anchor="${an}" class="${c}">${t}</text>`, caja = (x, y, w, h, c, r = 14) => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${Math.min(r, w / 2, h / 2)}" fill="${c}"/>`;
  const C = [
    ['Dividendo', 'Un dividendo es dinero que algunas empresas reparten a sus dueños, normalmente cada 3 meses.', 'La empresa te reparte', 10, 500, 100, v => dinero(v), v => `Recibes <span class="v">${dinero(v * .85)}</span>.`, v => `Los otros ${dinero(v * .15)} son un impuesto. Estados Unidos cobra 15 % de cada dividendo a quien vive en Chile, y tu bróker lo descuenta antes de pagarte. Para no pagar 30 %, firma en tu bróker el formulario W-8BEN. En Chile, además, los dividendos se declaran en tu renta anual. En otros países el porcentaje puede cambiar.`, () => V,
      v => caja(20, 78, 480, 72, A) + tx(260, 60, 'La empresa reparte') + tx(260, 123, dinero(v), 'g') + `<path d="M224 160v34M464 160v34" stroke="#5B7090" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>` + caja(20, 204, 403, 72, V) + caja(429, 204, 71, 72, R) + tx(221, 249, dinero(v * .85), 'g') + tx(464, 247, '15 %', 'g2') + tx(20, 308, 'Recibes tú', '', 'start') + tx(500, 308, 'Impuesto: ' + dinero(v * .15), '', 'end')],
    ['¿Barata o cara?', 'Compara el precio de hoy con lo que la acción debería valer según su análisis.', 'Debería valer US$ 100,00 y hoy cuesta', 50, 130, 70, v => dinero(v), v => v < 100 ? `La compras con <span class="v">${100 - v} % de descuento</span>.` : v == 100 ? 'Pagas justo lo que vale.' : `Pagas <span class="r">${v - 100} % de más</span>.`, v => v < 100 ? `Pagas ${dinero(v)} por algo que debería valer US$ 100,00.` : v == 100 ? 'No hay descuento: si el análisis se equivoca, no tienes margen.' : `Pagas ${dinero(v)} por algo que debería valer US$ 100,00.`, v => v < 100 ? V : v > 100 ? R : A,
      v => { const k = 1.75, b = 290; return `<path d="M30 ${b - 100 * k}H490" stroke="#6FB3FF" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>` + caja(50, b - 100 * k, 190, 100 * k, '#21406E') + tx(145, b - 100 * k + 46, 'US$ 100,00', 'g') + caja(280, b - v * k, 190, v * k, v < 100 ? V : v > 100 ? R : A) + tx(375, b - v * k + 46, dinero(v), 'g') + tx(145, 322, 'Debería valer') + tx(375, 322, 'Cuesta hoy'); }],
    ['Precio y ganancias', 'Muestra cuántos años de ganancias de la empresa pagas al comprar su acción.', 'Gana US$ 5,00 al año por acción y la acción cuesta', 25, 250, 100, v => dinero(v), v => `Pagas <span class="a">${num(v / 5)} años</span> de sus ganancias.`, v => `Es ${dinero(v)} dividido por US$ 5,00. Se compara con empresas parecidas. En inglés se llama «price to earnings» y lo verás escrito como P/E.`, () => A,
      v => { const n = Math.round(v / 5); let s = tx(260, 36, 'Cada cuadro azul es un año de ganancias'); for (let i = 0; i < 50; i++) { const x = 25 + i % 10 * 47.5, y = 62 + Math.floor(i / 10) * 50; s += `<rect x="${x}" y="${y}" width="41" height="42" rx="10" fill="${i < n ? A : '#1A2333'}"/>`; } return s; }],
    ['Riesgo', 'La «beta» mide cuánto se mueve una acción comparada con la bolsa. Con 1 se mueve igual; con 2, el doble.', 'Beta de la acción', 2, 30, 15, v => fijo(v / 10, 1), v => `Si la bolsa baja 10 %, esta acción suele bajar cerca de <span class="a">${num(v)} %</span>.`, v => v > 10 ? 'También suele subir más cuando la bolsa sube.' : v == 10 ? 'Se mueve igual que la bolsa.' : 'También suele subir menos cuando la bolsa sube.', () => A,
      v => { const on = k => { let s = ''; for (let i = 0; i <= 120; i++) { const q = i / 120, y = 155 - (Math.sin(q * 11) * 26 + Math.sin(q * 25 + 1) * 13) * k; s += (i ? 'L' : 'M') + (20 + q * 480).toFixed(1) + ' ' + y.toFixed(1); } return s; }; return `<path d="${on(v / 10)}" fill="none" stroke="${A}" stroke-opacity=".22" stroke-width="15" stroke-linecap="round"/><path d="${on(v / 10)}" fill="none" stroke="${A}" stroke-width="5" stroke-linecap="round"/><path d="${on(1)}" fill="none" stroke="#E6EAF2" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/><circle cx="130" cy="316" r="7" fill="${A}"/>` + tx(146, 322, 'Esta acción', '', 'start') + `<circle cx="310" cy="316" r="7" fill="#E6EAF2"/>` + tx(326, 322, 'La bolsa', '', 'start'); }]];
  const r = $('#lR'), va = C.map(c => c[5]); let k = 0;
  const ver = () => { const c = C[k], v = +r.value; va[k] = v; $('#lV').textContent = c[6](v); $('#lO').innerHTML = c[7](v); $('#lE').textContent = c[8](v); r.style.setProperty('--c', c[9](v)); $('#dib').innerHTML = c[10](v); pinta(r); }, abrir = i => { k = +i; const c = C[k]; $('#lT').textContent = c[1]; $('#lN').textContent = c[2]; r.min = c[3]; r.max = c[4]; r.value = va[k]; ver(); };
  botones($('#tabs'), C.map((c, i) => [i, c[0]]), 0, abrir); r.oninput = ver; abrir(0);
}

/* ═════════ NOSOTROS: el camino avanza con cada idea ═════════ */
{
  const T = [['mision', 'Misión', 'Que <em>cualquier persona</em> pueda invertir entendiendo lo que hace.', 'Quitamos los enredos: pocas palabras, gráficos claros y datos reales con su fuente. Gratis y sin publicidad.'],
    ['vision', 'Visión', 'Una generación que <em>construye su futuro</em> con paciencia.', 'Queremos ser el lugar donde la gente de habla hispana aprende a invertir a largo plazo, sin miedo y sin promesas fáciles.'],
    ['valores', 'Valores', 'Claridad, paciencia, honestidad y <em>tu privacidad primero</em>.', 'Explicamos en simple. Pensamos en años, no en días. Mostramos también lo que sale mal. Y tus montos son solo tuyos.'],
    ['quien', 'Creador', 'Víctor Henríquez, inversionista, <em>desde Concepción</em>.', 'Creó V.H. Capital para ordenar sus propias inversiones a largo plazo. Hoy la abre para que cualquiera pueda usarla.']];
  const cv = $('#rum'); let k = 0, av = 0, raf;
  const dibuja = t => { const [g, W, H] = lienzo(cv); if (!W) return; const s = quieto ? 0 : t / 1000; for (let z = 9; z >= 0; z--) { const N = 120, n = Math.max(2, Math.round(N * Math.min(1, av + z * .012))), P = i => { const q = i / N; return [W * (q * 1.02 - .01), H * (.98 - z * .016) - Math.pow(q, 2.3) * H * (.86 - z * .05) - Math.sin(q * 8 + z * .5 + s * .6) * (6 + z * 2.2)]; }; g.beginPath(); for (let i = 0; i <= n; i++) { const p = P(i); g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } const c = g.createLinearGradient(0, 0, W, 0); c.addColorStop(0, '#2F81F7'); c.addColorStop(1, '#3FB950'); g.strokeStyle = c; g.lineCap = 'round'; if (z) { g.globalAlpha = .34 * (1 - z / 10); g.lineWidth = 1.4; g.stroke(); } else { g.globalAlpha = .13; g.lineWidth = 24; g.stroke(); g.globalAlpha = .8; g.lineWidth = 4.5; g.stroke(); const p = P(n); g.globalAlpha = .25; g.fillStyle = '#6FE08A'; g.beginPath(); g.arc(p[0], p[1], 20, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(p[0], p[1], 8, 0, 7); g.fill(); } g.globalAlpha = 1; } };
  const meta = () => [.5, .68, .83, .95][k], cuadro = t => { if (vista !== 'nosotros') return; av += (meta() - av) * .05; dibuja(t); raf = requestAnimationFrame(cuadro); };
  const ver = i => { k = T.findIndex(x => x[0] === i); const e = $('#noT'), p = $('#noP'); e.innerHTML = T[k][2]; p.textContent = T[k][3]; if (!quieto) [e, p].forEach((x, j) => x.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: j * 70, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' })); if (quieto || document.hidden) { av = meta(); dibuja(0); } };
  botones($('#noS'), T, 'mision', ver); ver('mision'); AL_VER.nosotros = () => { cancelAnimationFrame(raf); av = quieto || document.hidden ? meta() : 0; dibuja(0); if (!quieto) raf = requestAnimationFrame(cuadro); }; new ResizeObserver(() => dibuja(0)).observe(cv);
}

/* ═════════ TE AYUDAMOS ═════════ */
{
  const F = [...document.querySelectorAll('#faq details')], q = $('#bq'); let tema = 'empezar'; const li = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const ver = () => { const p = li(q.value).split(/\s+/).filter(x => x.length > 2); let n = 0; F.forEach(d => { const ok = p.length ? p.every(x => li(d.textContent).includes(x)) : d.dataset.k === tema; d.hidden = !ok; d.open = ok && !n; if (ok) n++; }); $('#noHay').hidden = n > 0; [...$('#bT').children].forEach(b => b.setAttribute('aria-pressed', !p.length && b.dataset.k === tema)); };
  botones($('#bT'), [['empezar', 'Empezar'], ['cartera', 'Mi cartera'], ['seguridad', 'Seguridad'], ['instalar', 'Instalar']], tema, k => { tema = k; q.value = ''; ver(); }); q.oninput = ver; ver();
}

/* ═════════ CONTÁCTANOS: arma el mensaje y lo deja listo para pegar ═════════ */
{
  const M = { ayuda: ['Necesito ayuda', 'Hola, necesito ayuda con la app V.H. Capital: '], idea: ['Tengo una idea', 'Hola, tengo una idea para V.H. Capital: '], error: ['Algo falla', 'Hola, encontré un error en V.H. Capital. Estaba haciendo: '], alianza: ['Trabajemos juntos', 'Hola, quiero conversar sobre una colaboración con V.H. Capital: '] }, x = $('#mX'), s = $('#mS'); let k = 'ayuda'; x.value = M.ayuda[1];
  botones($('#mT'), Object.entries(M).map(([a, b]) => [a, b[0]]), k, n => { const v = x.value, b = M[k][1]; x.value = M[n][1] + (v.startsWith(b) ? v.slice(b.length) : v); k = n; x.focus(); });
  const copiar = async () => { try { await navigator.clipboard.writeText(x.value); } catch (_) { x.select(); document.execCommand('copy'); } };
  $('#mC').onclick = async () => { await copiar(); s.textContent = 'Mensaje copiado. Pégalo donde quieras enviarlo.'; }; $('#mI').onclick = async () => { await copiar(); s.textContent = 'Mensaje copiado. Pégalo en el chat de Instagram que se abrió.'; open('https://ig.me/m/l_voltrex_l', '_blank', 'noopener'); };
}

/* ═════════ DESCARGAS, PRECIOS DE HOY Y SESIÓN ═════════ */
{
  const u = navigator.userAgent; $('#' + (/Android/.test(u) ? 'dA' : /Windows/.test(u) ? 'dW' : 'dN0')).classList.add('tuyo'); if (/iPhone|iPad/.test(u)) $('#dN').textContent = 'En iPhone entra con Safari y, en Compartir, elige «Añadir a inicio».';
}
fetch('descargas/version.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject()).then(v => { const mb = n => num(n / 1e6, 1) + ' megabytes'; $('#dV').textContent = `Versión ${v.version}, del ${v.fecha}.`; $('#sW').textContent = 'Instalador de ' + mb(v.windows); $('#sA').textContent = 'Archivo de instalación de ' + mb(v.android); }).catch(() => {});
fetch(PUENTE + '?hoy=1').then(r => r.ok ? r.json() : Promise.reject()).then(j => {
  const L = (j.hoy || []).filter(x => x.precio > 0); $('#hy').innerHTML = L.map(() => '<div></div>').join('');
  // Nombre claro y qué mide cada número.
  const Q = { 'Bolsa de EE.UU.': ['Bolsa de Estados Unidos', 'Puntos del índice S&P 500: 500 grandes empresas'], 'Tecnológicas': ['Empresas tecnológicas', 'Puntos del índice Nasdaq Composite'], Oro: ['Oro', 'Precio de una onza, en dólares'], Bitcoin: ['Bitcoin', 'Precio de un bitcoin, en dólares'] };
  L.forEach((x, i) => { const e = $('#hy').children[i], c = x.cambio, n = Q[x.nombre] || [x.nombre, '']; e.innerHTML = '<span></span><b></b><small></small><p></p>'; e.children[0].textContent = n[0]; e.children[1].textContent = (x.antes || '') + fijo(x.precio); if (c != null) { e.children[2].textContent = Math.abs(c) < 5e-5 ? 'Sin cambio' : `${c > 0 ? 'Sube' : 'Baja'} ${pct2(Math.abs(c))}`; e.children[2].className = c >= 0 ? 'v' : 'r'; } const f = x.hora && new Date(x.hora * 1000); e.children[3].textContent = n[1] + (f ? `. Actualizado el ${f.getDate()} de ${MES[f.getMonth()]} a las ${f.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false })}.` : '.'); });
  $('#hyN').textContent = 'El porcentaje compara con el cierre del día de bolsa anterior. Fuente: Yahoo Finance.';
}).catch(() => { $('#hyN').textContent = 'No pudimos traer los precios de hoy. Vuelve a abrir la página en un momento.'; });
try { if (localStorage.getItem('flutter.vh_mantener') === '"1"' && localStorage.getItem('sb-zwqejyxzgpjrubewletw-auth-token')) document.querySelectorAll('[data-entrar]').forEach(b => b.textContent = b.closest('.top') ? 'Mi cartera' : 'Abrir mi cartera'); } catch (_) {}
addEventListener('hashchange', () => mostrar()); mostrar(true);

/* ═════════ LISTA DE ESPERA ═════════ */
{
  const F = $('#esF'), C = $('#esC'), S = $('#esS'), base = S.innerHTML, L = 'https://zwqejyxzgpjrubewletw.supabase.co/rest/v1/rpc/vh_anotarme', K = 'sb_publishable_F_jugEq-p2L9fYUs-nTfQg_CCW33lex'; let correo = '', acepta = false;
  // Desde dónde llegó: la dirección trae ?de=instagram, por ejemplo.
  const de = new URLSearchParams(location.search).get('de'), origen = ['instagram', 'tiktok', 'linkedin', 'youtube', 'charla', 'amigo', 'calculadora', 'bitacora'].includes(de) ? de : null;
  const manda = d => fetch(L, { method: 'POST', headers: { apikey: K, 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).then(r => { if (!r.ok) throw 0; });
  F.onsubmit = e => {
    e.preventDefault(); correo = C.value.trim(); if (!C.checkValidity() || !/\.[^.@\s]+$/.test(correo)) { S.textContent = 'Revisa tu correo: parece incompleto.'; C.focus(); return; }
    const b = F.querySelector('button'); b.disabled = true; S.textContent = 'Anotando…';
    acepta = $('#esN').checked; manda({ p_correo: correo, p_novedades: acepta, p_origen: origen }).then(() => { if (acepta) fetch('https://zwqejyxzgpjrubewletw.supabase.co/functions/v1/lista', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accion: 'bienvenida', correo }), keepalive: true }).catch(() => {}); F.hidden = true; $('#esQ').hidden = false; S.innerHTML = base; }).catch(() => { S.textContent = 'No pudimos anotarte. Revisa tu conexión y vuelve a intentarlo.'; }).finally(() => { b.disabled = false; });
  };
  $('#esO').innerHTML = [['planilla', 'En una planilla'], ['app', 'En la app de mi bróker'], ['brokers', 'En varios brókers'], ['nada', 'No llevo registro']].map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join('');
  $('#esO').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('#esQ').innerHTML = `<p>Gracias. Te escribiremos cuando abra${acepta ? ' y una vez al mes' : ''}.</p>`; manda({ p_correo: correo, p_como: b.dataset.k }).catch(() => {}); };
}
