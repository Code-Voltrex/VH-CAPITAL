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
  const P = [['inicio', '¿Cuánto tengo?'], ['cartera', '¿En qué está mi plata?'], ['aporte', '¿Cuánto podría juntar?'], ['motor', '¿Qué significa esto?']], a = $('#tA'), b = $('#tB'); let act = a, rel; b.classList.add('fu');
  const ver = (k, solo) => { const o = act === a ? b : a, i = P.findIndex(x => x[0] === k); o.src = `capturas/${k}.jpg?v=3`; o.alt = 'La app responde: ' + P[i][1]; const c = () => { o.classList.remove('fu'); act.classList.add('fu'); act = o; }; o.decode ? o.decode().then(c, c) : c(); if (solo) [...$('#pr').children].forEach((x, j) => x.setAttribute('aria-pressed', j === i)); else clearInterval(rel); };
  botones($('#pr'), P, 'inicio', k => ver(k));
  AL_VER.inicio = () => { cancelAnimationFrame(raf); t0 = performance.now(); dibuja(t0 + (document.hidden ? 1e4 : 0)); if (!quieto) raf = requestAnimationFrame(cuadro); clearInterval(rel); let i = [...$('#pr').children].findIndex(x => x.getAttribute('aria-pressed') === 'true'); if (!quieto) rel = setInterval(() => { if (vista !== 'inicio') return clearInterval(rel); if (document.hidden) return; i = (i + 1) % P.length; ver(P[i][0], true); }, 4200); };
  preparaMar(); addEventListener('datos', preparaMar); new ResizeObserver(() => { if (vista === 'inicio') dibuja(performance.now() + 1e4); }).observe(cv);
}

/* ═════════ SIMULADOR: lo que de verdad le pasó a quien invirtió cada mes ═════════ */
{
  const cu = $('#cu'), an = $('#an'), mo = $('#mo'), T = $('#total'); let caso = 1, foco = -1, vis = 0, raf, M = [], meta = 'casa';
  const NOM = [['Si le va mal', 'A 1 de cada 10 le fue peor'], ['Lo normal', 'A la mitad le fue mejor'], ['Si le va bien', 'A 1 de cada 10 le fue mejor']];
  // Veces que crece cada peso aportado a fin de mes durante k meses, con tasa mensual m.
  const veces = (m, k) => Math.abs(m) < 1e-12 ? k : (Math.pow(1 + m, k) - 1) / m;
  let memo = {};
  // Prueba el mismo plan partiendo en cada mes desde 1871 y elige los casos 10 %, 50 % y 90 %. Con más de 60 años usa la tasa de 60.
  function casos(k) {
    const n = Math.max(1, Math.min(720, k)); if (memo[n]) return memo[n]; const S = [0]; X.tr.forEach((v, i) => S.push(S[i] + 1 / v)); const l = []; for (let i = 0; i + n < X.n; i++) l.push(X.tr[i + n] * (S[i + n + 1] - S[i + 1])); l.sort((a, b) => a - b);
    return memo[n] = [.1, .5, .9].map(q => { const f = l[Math.round(q * (l.length - 1))]; let a = -.9, b = 1; for (let i = 0; i < 90; i++) { const c = (a + b) / 2; veces(c, n) < f ? a = c : b = c; } return (a + b) / 2; });
  }
  addEventListener('datos', () => { memo = {}; cambiar(false); });
  const plata = v => dinero(v, mo.value), anual = m => pct2(Math.pow(1 + m, 12) - 1), dur = k => { const a = Math.floor(k / 12), m = k % 12; return [a ? anios(a) : '', m ? m + (m === 1 ? ' mes' : ' meses') : ''].filter(Boolean).join(' y ') || '0 meses'; };
  function cambiar(animar = true) {
    const a = leer(cu.value), k = Math.round(leer(an.value) * 12); if (!isFinite(a) || a < 0 || !isFinite(k) || k < 1) { T.textContent = '…'; return; }
    const R = casos(k), m = R[caso], puso = a * k, fin = a * veces(m, k), gana = fin - puso, g = $('#reg');
    $('#rT').textContent = `Si pones ${plata(a)} cada mes, en ${dur(k)} podrías tener`; g.classList.toggle('mal', gana < 0); const p = isFinite(fin) && fin > 0 ? Math.min(puso, fin) / Math.max(puso, fin) : 0; g.children[0].style.flexGrow = Math.max(.002, p); g.children[1].style.flexGrow = Math.max(.002, 1 - p);
    $('#ley').innerHTML = `<span><i style="background:${CG.azul}"></i>Lo que tú pones<b></b></span><span><i style="background:${gana < 0 ? CG.rojo : CG.verde}"></i>${gana < 0 ? 'Lo que pierdes' : 'Lo que gana tu dinero'}<b></b></span>`; const bs = $('#ley').querySelectorAll('b'); bs[0].textContent = plata(puso); bs[1].textContent = `${plata(Math.abs(gana))} (${gana < 0 ? '−' : '+'}${isFinite(gana / puso) ? pct2(Math.abs(gana / puso)) : '…'})`;
    // Columnas: una por año (o por mes si es poco tiempo); máximo 30.
    const cada = k <= 24 ? 1 : 12, tot = Math.ceil(k / cada), salto = Math.ceil(tot / 30); M = []; for (let i = salto; i < tot; i += salto) M.push(i * cada); M.push(k); foco = M.length - 1;
    const C = $('#cols'); while (C.children.length > M.length) C.lastChild.remove(); while (C.children.length < M.length) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i style="height:0"></i><i style="height:0"></i>'; C.append(b); } C.offsetHeight;
    const mx = Math.max(puso, fin); M.forEach((q, i) => { const b = C.children[i], x = a * q, f = a * veces(m, q), h = v => (isFinite(mx) && mx ? v / mx : Math.pow(i / M.length, 6)) * 100 + '%'; b.classList.toggle('mal', f < x); b.children[0].style.height = h(Math.abs(f - x)); b.children[1].style.height = h(Math.min(f, x)); b.setAttribute('aria-label', `En ${dur(q)}: ${plata(f)}`); });
    mirar(foco, a, m);
    $('#esce').innerHTML = R.map((r, i) => `<button type="button" data-i="${i}" aria-pressed="${i === caso}"><b>${NOM[i][0]}</b><span></span>${NOM[i][1]}</button>`).join(''); R.forEach((r, i) => { $('#esce').children[i].children[1].textContent = plata(a * veces(r, k)); });
    $('#notaH').textContent = `No inventamos una tasa: probamos tu plan partiendo en cada mes desde 1871 con los datos reales de la bolsa de EE.UU. (S&P 500 con dividendos). Este caso equivale a ${anual(m)} al año. Aportes a fin de mes, sin impuestos, comisiones ni inflación. ${k > 720 ? 'Para más de 60 años usamos la tasa de 60. ' : ''}El pasado no asegura el futuro.`;
    const de = vis, tx = v => { const s = plata(v); T.textContent = s; T.classList.toggle('lar', s.length > 17); }; cancelAnimationFrame(raf); vis = fin; try { localStorage.setItem('vh_plan2', JSON.stringify([cu.value, an.value, mo.value, caso, meta])); } catch (_) {}
    if (quieto || !animar || document.hidden || !isFinite(fin) || !isFinite(de)) return tx(fin); let t0; raf = requestAnimationFrame(function f(t) { t0 ??= t; const q = Math.min(1, (t - t0) / 600); tx(q < 1 ? de + (fin - de) * (1 - Math.pow(1 - q, 3)) : fin); if (q < 1) raf = requestAnimationFrame(f); });
  }
  function mirar(i, a = leer(cu.value), m = casos(M[M.length - 1])[caso]) { foco = i; [...$('#cols').children].forEach((b, j) => b.setAttribute('aria-pressed', j === i)); const q = M[i], x = a * q, f = a * veces(m, q); $('#cuad').innerHTML = '<b></b> habrías puesto <b></b> y tendrías <b></b>. <span></span>'; const b = $('#cuad').children; b[0].textContent = `En ${dur(q)}`; b[1].textContent = plata(x); b[2].textContent = plata(f); b[3].textContent = i === M.length - 1 ? 'Toca una columna para ver otro momento.' : ''; }
  $('#cols').onclick = $('#cols').onpointerover = e => { const b = e.target.closest('button'); if (b && (e.type === 'click' || e.pointerType === 'mouse')) mirar([...$('#cols').children].indexOf(b)); }; $('#cols').onpointerleave = e => { if (e.pointerType === 'mouse') mirar(M.length - 1); };
  $('#esce').onclick = e => { const b = e.target.closest('button'); if (b) { caso = +b.dataset.i; cambiar(); $('#esce').children[caso].focus({ preventScroll: true }); } };
  const marca = () => [...$('#met').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === meta));
  $('#met').onclick = e => { const b = e.target.closest('button'); if (b) { meta = b.dataset.k; an.value = b.dataset.n; marca(); cambiar(); } };
  const SUG = { CLP: 50000, COP: 200000, ARS: 50000, MXN: 1000 }, pas = () => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, leer(cu.value)))))); return leer(cu.value) >= p * 5 ? p : p / 2 < 1 ? 1 : p / 2; };
  document.querySelectorAll('.num button').forEach(b => b.onclick = () => { if (b.dataset.c) cu.value = num(Math.max(0, leer(cu.value) + b.dataset.c * pas()), 2); else an.value = num(Math.max(1, leer(an.value) + +b.dataset.a), 2); cambiar(); });
  let mAnt = mo.value; mo.onchange = () => { if (leer(cu.value) === (SUG[mAnt] || 50)) cu.value = num(SUG[mo.value] || 50); mAnt = mo.value; cambiar(); }; [cu, an].forEach(e => { e.oninput = () => cambiar(); e.onfocus = () => e.select(); e.onblur = () => { const v = leer(e.value); if (isFinite(v)) e.value = num(v, 2); }; });
  try { const s = JSON.parse(localStorage.getItem('vh_plan2')); if (s && leer(s[0]) >= 0 && leer(s[1]) > 0) { cu.value = s[0]; an.value = s[1]; mo.value = mAnt = s[2]; caso = [0, 1, 2].includes(s[3]) ? s[3] : 1; meta = s[4]; } } catch (_) {}
  marca(); AL_VER.simulador = () => { vis = 0; [...$('#cols').querySelectorAll('i')].forEach(i => i.style.height = 0); cambiar(); };
}

/* ═════════ EMPRESAS ═════════ */
const PUENTE = 'https://zwqejyxzgpjrubewletw.supabase.co/functions/v1/mercado';
{
  const E = [['AAPL', 'Apple'], ['MSFT', 'Microsoft'], ['GOOGL', 'Google'], ['AMZN', 'Amazon'], ['NVDA', 'Nvidia'], ['TSLA', 'Tesla'], ['KO', 'Coca-Cola'], ['MCD', "McDonald's"], ['DIS', 'Disney'], ['NKE', 'Nike'], ['NFLX', 'Netflix'], ['INTC', 'Intel']], NOM = Object.fromEntries(E), D = {}, PAL = [CG.verde, CG.azul, CG.oro], col = {}, em = $('#emp'), G = new Grafico($('#gEmp'), 'US$ 1.000 invertidos en las empresas elegidas'); let sel = ['AAPL', 'KO'], per = 60, turno = 0; const MT = () => { const v = leer($('#emM').value); return isFinite(v) && v > 0 ? v : 1000; };
  const traer = t => D[t] ? Promise.resolve() : fetch(PUENTE + '?empresa=' + t).then(r => r.ok ? r.json() : Promise.reject()).then(j => { D[t] = j.serie; });
  em.innerHTML = E.map(([t, n]) => `<button type="button" data-t="${t}" aria-label="${n}" title="${n}"><img alt="" src="${PUENTE}?img=${encodeURIComponent(t === 'GOOGL' ? 'https://financialmodelingprep.com/image-stock/GOOGL.png' : 'https://static2.finnhub.io/file/publicdatany/finnhubimage/stock_logo/' + t + '.png')}"></button>`).join('');
  em.querySelectorAll('img').forEach((m, i) => m.onerror = () => m.replaceWith(E[i][1]));
  const marca = () => { sel.forEach(t => col[t] ??= PAL.find(c => !sel.some(x => col[x] === c))); [...em.children].forEach(b => { const s = sel.includes(b.dataset.t); b.setAttribute('aria-pressed', s); if (s) b.style.setProperty('--c', col[b.dataset.t]); }); };
  function ver(animar = true) {
    const yo = ++turno; marca(); return Promise.all(sel.map(traer)).then(() => {
      if (yo !== turno) return; const mt = MT(), S = sel.map(t => { const l = D[t].slice(-per - 1), b = l[0][1]; return { t, f: l.map(q => q[0]), v: l.map(q => q[1] / b * mt) }; }), n = Math.min(...S.map(s => s.v.length)) - 1, fe = S[0].f, todos = S.flatMap(s => s.v), mn = Math.min(...todos, mt), mx = Math.max(...todos, mt), h = mx - mn || 1;
      const dia = i => { const d = new Date(fe[Math.max(0, Math.min(n, Math.round(i)))] * 1000); return MES[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }, val = (s, x) => { const i = Math.min(n - 1, Math.floor(x)); return s.v[i] + (s.v[i + 1] - s.v[i]) * (x - i); };
      $('#emF').textContent = `en ${dia(0)}`; $('#res').innerHTML = [...S].sort((a, b) => b.v[n] - a.v[n]).map(s => `<div><i style="background:${col[s.t]}"></i>${NOM[s.t]}<b>${dinero(s.v[n])}</b><span class="${s.v[n] >= mt ? 'v' : 'r'}">${s.v[n] >= mt ? 'Ganancia' : 'Pérdida'} de ${pct2(Math.abs(s.v[n] / mt - 1))}</span></div>`).join('');
      const xt = []; for (let i = 0; i <= n; i++) { const m = new Date(fe[i] * 1000).getUTCMonth(); if (per > 12 ? m === 0 : m % 3 === 0) xt.push(i); }
      G.pon({ x0: 0, x1: n, y0: Math.max(0, mn - h * .12), y1: mx + h * .1, base: mt, xt, fx: i => per > 12 ? String(new Date(fe[i] * 1000).getUTCFullYear()) : dia(i), fy: v => 'US$ ' + num(v, 2), series: S.map(s => ({ y: x => val(s, x), c: col[s.t], area: S.length === 1 ? .38 : .12 })), info: x => { const i = Math.round(x); return `<strong>${dia(i)}</strong>` + S.map(s => [s.v[i], s]).sort((a, b) => b[0] - a[0]).map(([v, s]) => `<i style="background:${col[s.t]}"></i>${NOM[s.t]} <b>${dinero(v)}</b> (${por(v / mt - 1)})`).join('<br>'); } }, animar);
    }).catch(() => { $('#res').textContent = 'No pudimos traer los precios. Revisa tu conexión y toca otra empresa.'; });
  }
  em.onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = b.dataset.t; if (sel.includes(t)) { if (sel.length === 1) return; sel = sel.filter(x => x !== t); delete col[t]; } else { if (sel.length === 3) delete col[sel.shift()]; sel.push(t); } ver(); };
  botones($('#emR'), [[12, '1 año'], [36, '3 años'], [60, '5 años']], 60, k => { per = +k; ver(); }); $('#emM').oninput = () => ver(); $('#emM').onfocus = e => e.target.select(); $('#emM').onblur = e => { e.target.value = num(MT(), 2); }; marca(); AL_VER.empresas = () => { G.ant = []; ver(); };
}

/* ═════════ LA BOLSA: caídas y tiempo, con datos reales ═════════ */
{
  const C = [['1929', mesDe(1929, 1), mesDe(1930, 1), 'La Gran Depresión'], ['1973', mesDe(1972, 6), mesDe(1973, 6), 'La crisis del petróleo'], ['2000', mesDe(2000, 1), mesDe(2001, 1), 'La burbuja de internet'], ['2008', mesDe(2007, 1), mesDe(2008, 1), 'La crisis financiera'], ['2020', mesDe(2019, 10), mesDe(2020, 3), 'La pandemia'], ['2022', mesDe(2021, 8), mesDe(2022, 2), 'La inflación y el alza de tasas']], G = new Grafico($('#gCri'), 'Caída y recuperación de la bolsa'); let k = 3, modo = 'hoy';
  const datos = c => { let p = c[1]; for (let i = c[1]; i <= c[2]; i++) if (X.tr[i] > X.tr[p]) p = i; let m = p, q = p + 1; while (q < X.n && X.tr[q] < X.tr[p]) { if (X.tr[q] < X.tr[m]) m = q; q++; } return { p, m, q: Math.min(q, X.n - 1), ok: q < X.n }; };
  const tiempo = n => { const a = Math.floor(n / 12), m = n % 12, A = a ? anios(a) : '', M = m ? m + (m === 1 ? ' mes' : ' meses') : ''; return A && M ? A + ' y ' + M : A || M; };
  function caida(an = true) {
    const d = datos(C[k]), a = Math.max(0, d.p - 8), largo = d.q - d.p, b = Math.min(X.n - 1, d.q + Math.max(10, Math.round(largo * .3))), y = x => { const i = Math.min(X.n - 2, Math.floor(x)); return (X.tr[i] + (X.tr[i + 1] - X.tr[i]) * (x - i)) / X.tr[d.p] * 1000; }; let mn = 1e9, mx = 0; for (let i = a; i <= b; i++) { mn = Math.min(mn, y(i)); mx = Math.max(mx, y(i)); }
    $('#dic').innerHTML = `${C[k][3]}: cayó <span class="r">${pct2(1 - y(d.m) / 1000)}</span>. ${d.ok ? `En <span class="v">${tiempo(largo)}</span> recuperó todo.` : 'Todavía no se recupera.'}`;
    G.pon({ x0: a, x1: b, y0: Math.max(0, mn - (mx - mn) * .28), y1: mx + (mx - mn) * .26, base: 1000, trazo: an, fx: i => fecha(Math.round(i)), fy: v => 'US$ ' + num(v, 2), series: [{ y, c: CG.verde, area: .34, tramos: [[a, d.p, CG.azul], [d.p, d.m, CG.rojo], [d.m, b, CG.verde]] }], marcas: [{ x: d.m, y: y(d.m), c: CG.rojo, t: 'El peor momento', abajo: 1 }, ...(d.ok ? [{ x: d.q, y: y(d.q), c: CG.verde, t: 'Recuperado' }] : [])], resumen: $('#dic').textContent, info: x => { const i = Math.round(x); return `<strong>${fecha(i)}</strong>Tus US$ 1.000,00 valían<br><b>${dinero(y(i))}</b><br>${por(y(i) / 1000 - 1)}`; } }, an);
  }
  const es = $('#esp'), P = $('#pun'); P.innerHTML = Array.from({ length: 100 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
  const gana = (d, a) => { let g = 0, n = 0; for (let i = 0; i + a * 12 < X.n; i++) { n++; if (d[i + a * 12] > d[i]) g++; } return g / n * 100; }, ent = v => v > 99 && v < 100 ? 99 : Math.round(v);
  const ver = () => { const a = +es.value, g = ent(gana(X.tr, a)); pinta(es); $('#espV').textContent = anios(a); $('#gana').innerHTML = gana(X.tr, a) === 100 ? 'Quien esperó este tiempo <span class="v">siempre terminó ganando</span>.' : `Quien invirtió y esperó ${anios(a)} ganó el <span class="v">${pct2(gana(X.tr, a) / 100)}</span> de las veces.`; [...P.children].forEach((e, i) => e.classList.toggle('g', i < g)); $('#espN').textContent = `Verde: terminó ganando. Rojo: terminó perdiendo. Contamos todos los meses en que se pudo empezar desde 1871. Descontando la inflación, ganó el ${pct2(gana(X.real, a) / 100)}. El pasado no asegura el futuro.`; };
  const pon = m => { modo = m; $('#b-hoy').hidden = m !== 'hoy'; $('#b-caidas').hidden = m !== 'caidas'; $('#b-tiempo').hidden = m !== 'tiempo'; [...$('#bSeg').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.b === m)); m === 'caidas' ? caida() : ver(); };
  $('#bSeg').onclick = e => { const b = e.target.closest('button'); if (b) pon(b.dataset.b); }; botones($('#eli'), C.map((c, i) => [i, c[0]]), 3, i => { k = +i; G.pos = null; caida(); }); es.oninput = ver; addEventListener('datos', () => { if (vista === 'bolsa') modo === 'caidas' ? caida(false) : ver(); }); AL_VER.bolsa = h => pon(h === 'tiempo' || h === 'caidas' ? h : modo);
}

/* ═════════ LA APP EN 360° ═════════ */
{
  const A = [['inicio', 'Inicio', 'Cuánto tienes y cuánto has ganado, de un vistazo.'], ['cartera', 'Cartera', 'Cada inversión con su logo, su peso y su ganancia.'], ['aporte', 'Aporte', 'Escribe cuánto inviertes al mes y mira tu futuro.'], ['motor', 'Motor V.H.', 'Pregúntale por tu cartera, una acción o un término.'], ['ranking', 'Ranking', 'Acciones ordenadas por calidad, precio y momento.'], ['gatillos', 'Gatillos', 'Las señales que te harían vender, escritas antes.'], ['historial', 'Historial', 'Tus compras, ventas y dividendos en orden.'], ['cuenta', 'Mi cuenta', 'Tu perfil y tu identidad confirmada en dos pasos.']], n = A.length, P = 360 / n;
  const es = $('#esc'), aro = $('#aro'), lu = $('#lupa'); let ang = 60, meta = 0, inc = -7, vel = 0, g = null, ac = -1, quietoHasta = 0, rad = 0;
  aro.innerHTML = A.map(([f, t], i) => `<button type="button" data-i="${i}" tabindex="-1" aria-label="${t}"><img src="capturas/${f}.jpg?v=3" alt="Pantalla ${t} de la app" draggable="false"><span class="at" aria-hidden="true"><img src="icono.png" alt="" draggable="false"></span></button>`).join('');
  const B = [...aro.children], medir = () => { rad = innerWidth < 700 ? 300 : 400; B.forEach((b, i) => b.style.transform = `rotateY(${i * P}deg) translateZ(${rad}px)`); }, frente = () => ((Math.round(-ang / P) % n) + n) % n, ir = d => { meta = Math.round(meta / P) * P - d * P; vel = 0; quietoHasta = performance.now() + 6000; };
  function cuadro(t) {
    if (vista !== 'app') return;
    if (!g) { if (Math.abs(vel) > .02) { meta += vel; vel *= .95; if (Math.abs(vel) <= .02) meta = Math.round(meta / P) * P; } else if (!quieto && t > quietoHasta && !lu.open) meta -= .12; }
    ang += (meta - ang) * (quieto ? 1 : .1); aro.style.transform = `translateZ(${-rad * .92}px) rotateX(${inc}deg) rotateY(${ang}deg)`; const f = frente(); if (f !== ac) { ac = f; $('#cT').textContent = A[f][1]; $('#cP').textContent = A[f][2]; } requestAnimationFrame(cuadro);
  }
  es.onpointerdown = e => { g = { x: e.clientX, y: e.clientY, a: meta, i: inc, m: 0, u: e.clientX, b: e.target.closest('button') }; vel = 0; };
  addEventListener('pointermove', e => { if (!g) return; const d = e.clientX - g.x; g.m = Math.max(g.m, Math.abs(d)); meta = g.a + d * .28; vel = (e.clientX - g.u) * .28; g.u = e.clientX; if (e.pointerType === 'mouse') inc = Math.max(-32, Math.min(18, g.i - (e.clientY - g.y) * .1)); });
  addEventListener('pointerup', () => { if (!g) return; const { m, b } = g; g = null; quietoHasta = performance.now() + 6000; if (m < 6 && b) { const i = +b.dataset.i; if (i === frente()) { lu.firstChild.src = `capturas/${A[i][0]}.jpg?v=3`; lu.firstChild.alt = A[i][1]; lu.showModal(); } else { let d = ((i - frente()) % n + n) % n; if (d > n / 2) d -= n; ir(d); } } else if (Math.abs(vel) < .3) { vel = 0; meta = Math.round(meta / P) * P; } });
  addEventListener('pointercancel', () => { g = null; }); lu.onclick = () => lu.close(); es.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); ir(d); } }; $('#ant').onclick = () => ir(-1); $('#sig').onclick = () => ir(1); addEventListener('resize', medir); medir();
  AL_VER.app = () => { ang = meta + 70; quietoHasta = performance.now() + 2500; requestAnimationFrame(cuadro); };
}

/* ═════════ APRENDE: cada idea con su dibujo vivo ═════════ */
{
  const V = '#3FB950', R = '#FF6B63', A = '#2F81F7', tx = (x, y, t, c = '', an = 'middle') => `<text x="${x}" y="${y}" text-anchor="${an}" class="${c}">${t}</text>`, caja = (x, y, w, h, c, r = 14) => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${Math.min(r, w / 2, h / 2)}" fill="${c}"/>`;
  const C = [
    ['Dividendo', 'Es dinero que algunas empresas reparten a sus dueños, normalmente cada 3 meses. Si inviertes desde fuera de EE.UU., se descuenta un impuesto: en Chile suele ser 15 %.', 'Una empresa te reparte', 10, 500, 100, v => 'US$ ' + v, v => `Recibes <span class="v">US$ ${fijo(v * .85)}</span> y US$ ${fijo(v * .15)} son impuesto.`, () => V,
      v => { const w = 190 + v / 500 * 270, x = 260 - w / 2; return tx(260, 44, 'Lo que reparten') + caja(x, 62, w, 74, A) + tx(260, 110, 'US$ ' + fijo(v), 'g') + `<path d="M${260 - w * .075} 150v44M${x + w - w * .06} 150v44" stroke="#5B7090" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>` + caja(x, 206, w * .85 - 5, 74, V) + caja(x + w * .85, 206, w * .15, 74, R, 10) + tx(x + w * .425, 254, fijo(v * .85), 'g') + tx(x + w * .425, 312, 'Para ti') + tx(x + w * .925, 312, 'Impuesto'); }],
    ['¿Barata o cara?', 'Compara el precio de hoy con lo que la acción debería valer según su análisis.', 'Debería valer US$ 100 y hoy cuesta', 50, 130, 70, v => 'US$ ' + v, v => v < 100 ? `La compras con <span class="v">${100 - v}&nbsp;% de descuento</span>.` : v == 100 ? 'Pagas justo lo que vale.' : `Pagas <span class="r">${v - 100}&nbsp;% de más</span>.`, v => v < 100 ? V : v > 100 ? R : A,
      v => { const k = 1.75, b = 290; return `<path d="M30 ${b - 100 * k}H490" stroke="#6FB3FF" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>` + tx(34, b - 100 * k - 14, 'Debería valer US$ 100', '', 'start') + caja(90, b - 100 * k, 130, 100 * k, '#21406E') + caja(300, b - v * k, 130, v * k, v <= 100 ? V : R) + tx(365, b - v * k + 46, 'US$ ' + v, 'g') + tx(155, 322, 'Valor') + tx(365, 322, 'Precio de hoy'); }],
    ['P/E', 'Cuántos años de ganancias pagas al comprar. Se compara con empresas parecidas.', 'Gana US$ 5 por acción y cuesta', 25, 250, 100, v => 'US$ ' + v, v => `Pagas <span class="a">${num(v / 5)} años</span> de sus ganancias.`, () => A,
      v => { const n = Math.round(v / 5); let s = tx(260, 36, 'Cada cuadro es un año de ganancias'); for (let i = 0; i < 50; i++) { const x = 25 + i % 10 * 47.5, y = 62 + Math.floor(i / 10) * 50; s += `<rect x="${x}" y="${y}" width="41" height="42" rx="10" fill="${i < n ? A : '#1A2333'}"/>`; } return s; }],
    ['Beta', 'Cuánto se mueve la acción frente al mercado. 1 es igual que el mercado; 2 es el doble.', 'Beta de la acción', 2, 30, 15, v => num(v / 10, 1), v => `Si el mercado cae 10 %, suele caer cerca de <span class="${v > 10 ? 'r' : 'v'}">${num(v)} %</span>.`, v => v > 13 ? R : V,
      v => { const on = k => { let s = ''; for (let i = 0; i <= 120; i++) { const q = i / 120, y = 165 - (Math.sin(q * 11) * 26 + Math.sin(q * 25 + 1) * 13) * k; s += (i ? 'L' : 'M') + (20 + q * 480).toFixed(1) + ' ' + y.toFixed(1); } return s; }; return `<path d="${on(v / 10)}" fill="none" stroke="${v > 13 ? R : V}" stroke-opacity=".22" stroke-width="15" stroke-linecap="round"/><path d="${on(v / 10)}" fill="none" stroke="${v > 13 ? R : V}" stroke-width="5" stroke-linecap="round"/><path d="${on(1)}" fill="none" stroke="#6FB3FF" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/><circle cx="130" cy="316" r="7" fill="#6FB3FF"/>` + tx(146, 322, 'Mercado', '', 'start') + `<circle cx="300" cy="316" r="7" fill="${v > 13 ? R : V}"/>` + tx(316, 322, 'Tu acción', '', 'start'); }]];
  const r = $('#lR'), va = C.map(c => c[5]); let k = 0;
  const ver = () => { const c = C[k], v = +r.value; va[k] = v; $('#lV').textContent = c[6](v); $('#lO').innerHTML = c[7](v); r.style.setProperty('--c', c[8](v)); $('#dib').innerHTML = c[9](v); pinta(r); }, abrir = i => { k = +i; const c = C[k]; $('#lT').textContent = c[1]; $('#lN').textContent = c[2]; r.min = c[3]; r.max = c[4]; r.value = va[k]; ver(); };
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
fetch('descargas/version.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject()).then(v => { const mb = n => num(n / 1e6, 1) + ' MB'; $('#dV').textContent = `Versión ${v.version}, del ${v.fecha}.`; $('#sW').textContent = 'Instalador de ' + mb(v.windows); $('#sA').textContent = 'Archivo APK de ' + mb(v.android); }).catch(() => {});
fetch(PUENTE + '?hoy=1').then(r => r.ok ? r.json() : Promise.reject()).then(j => {
  const L = (j.hoy || []).filter(x => x.precio > 0); $('#hy').innerHTML = L.map(() => '<div><span></span><b></b><small></small></div>').join('');
  L.forEach((x, i) => { const e = $('#hy').children[i], c = x.cambio; e.children[0].textContent = x.nombre; e.children[1].textContent = (x.antes || '') + fijo(x.precio); if (c != null) { e.children[2].textContent = `${c >= 0 ? 'Sube' : 'Baja'} ${pct2(Math.abs(c))}`; e.children[2].className = c >= 0 ? 'v' : 'r'; } });
  $('#hyN').textContent = 'Último precio disponible y cambio frente al cierre anterior. Fuente: Yahoo Finance.';
}).catch(() => { $('#hyN').textContent = 'No pudimos traer los precios de hoy. Vuelve a abrir la página en un momento.'; });
try { if (localStorage.getItem('flutter.vh_mantener') === '"1"' && localStorage.getItem('sb-zwqejyxzgpjrubewletw-auth-token')) document.querySelectorAll('[data-entrar]').forEach(b => b.textContent = b.closest('.top') ? 'Mi cartera' : 'Abrir mi cartera'); } catch (_) {}
addEventListener('hashchange', () => mostrar()); mostrar(true);
