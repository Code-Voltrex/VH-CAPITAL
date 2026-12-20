'use strict';
/* ═════════ UNA FRASE Y UN GRÁFICO ═════════ */
{
  const cu = $('#cu'), an = $('#an'), mo = $('#mo'), ola = $('#ola'), sv = $('#olaS'), glo = $('#glo'), NP = 90; let r = 8, pos = .72, A = null, B = null, raf, vis = 0;
  const plan = () => { const a = leer(cu.value), n = leer(an.value); if (!isFinite(a) || !isFinite(n) || n <= 0) return null; const m = Math.pow(1 + r / 100, 1 / 12) - 1, f = t => { const k = t * 12; return Math.abs(m) < 1e-12 ? a * k : a * (Math.pow(1 + m, k) - 1) / m; }; return { n, f, p: t => a * 12 * t }; };
  const plata = v => mo.value + ' ' + grande(v);
  function forma(o) { const M = o.f(o.n), z = []; for (let i = 0; i <= NP; i++) { const t = o.n * i / NP, v = o.f(t); z.push([isFinite(M) && M ? o.p(t) / Math.max(M, o.p(o.n)) : i / NP * .04, isFinite(M) && M ? v / Math.max(M, o.p(o.n)) : Math.pow(i / NP, 9)]); } return z; }
  function pintar() {
    const W = ola.clientWidth, H = ola.clientHeight; if (!A || !W) return; const y = v => H - 10 - Math.max(0, v) * (H - 70), L = k => A.map((q, i) => `${i ? 'L' : 'M'}${(i / NP * W).toFixed(1)} ${y(q[k]).toFixed(1)}`).join(''), i = pos * NP, j = Math.min(NP - 1, Math.floor(i)), v = A[j][1] + (A[j + 1][1] - A[j][1]) * (i - j), x = pos * W;
    sv.setAttribute('viewBox', `0 0 ${W} ${H}`); sv.innerHTML = `<path d="${L(1)}L${W} ${H}L0 ${H}Z" fill="var(--verde)" opacity=".9"/><path d="${L(0)}L${W} ${H}L0 ${H}Z" fill="var(--azul)"/><path d="M${x} ${y(v)}V${H}" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 6" opacity=".85"/><circle cx="${x}" cy="${y(v)}" r="13" fill="#fff" stroke="var(--verde)" stroke-width="5"/>`;
    const o = plan(); if (!o) return; const t = o.n * pos, f = o.f(t), p = o.p(t); glo.innerHTML = `<strong></strong><i style="background:var(--azul)"></i>Pones <b></b><br><i style="background:var(--verde)"></i>${f >= p ? 'Gana' : 'Pierde'} <b></b>`; const an0 = o.n >= 3 ? Math.round(t) : num(t, 1); glo.children[0].textContent = `En ${an0} ${an0 == 1 ? 'año' : 'años'}`; glo.querySelectorAll('b')[0].textContent = plata(p); glo.querySelectorAll('b')[1].textContent = plata(Math.abs(f - p)); const w = glo.offsetWidth, h = glo.offsetHeight; glo.style.left = Math.max(12, Math.min(W - w - 12, x - w - 22 > 12 ? x - w - 22 : x + 22)) + 'px'; glo.style.top = Math.max(0, Math.min(H - h - 12, y(v) - h - 4)) + 'px';
  }
  function cambiar(animar = true) {
    [cu, an].forEach(e => e.style.width = Math.max(2.6, e.value.length * .62 + 1.1) + 'em'); const o = plan(), T = $('#total'); if (!o) { T.textContent = '…'; return; } B = forma(o); const fin = o.f(o.n), de = vis, A0_ = A || B.map(() => [0, 0]); cancelAnimationFrame(raf); let t0;
    const texto = v => { const s = plata(v); T.textContent = s; T.classList.toggle('lar', s.length > 13); };
    if (quieto || !animar || document.hidden) { A = B; vis = fin; texto(fin); return pintar(); }
    (function f(n) { t0 ??= n; const k = Math.min(1, (n - t0) / 700), e = 1 - Math.pow(1 - k, 3); A = B.map((q, i) => [A0_[i][0] + (q[0] - A0_[i][0]) * e, A0_[i][1] + (q[1] - A0_[i][1]) * e]); vis = k < 1 && isFinite(fin) && isFinite(de) ? de + (fin - de) * e : fin; texto(vis); pintar(); if (k < 1) raf = requestAnimationFrame(f); })(performance.now());
    try { localStorage.setItem('vh_frase', JSON.stringify([cu.value, an.value, mo.value, r])); } catch (_) {}
  }
  const R = [['Con calma', 5], ['Promedio', 8], ['Con viento a favor', 10]], rit = $('#rit');
  rit.innerHTML = R.map(([t, v]) => `<button type="button" data-r="${v}">${t}, ${v} %</button>`).join('') + '<label for="otro">Otro <input id="otro" inputmode="decimal" placeholder="%" aria-label="Otro porcentaje anual"></label>';
  const marca = () => rit.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === r));
  rit.onclick = e => { const v = e.target.dataset.r; if (v) { r = +v; $('#otro').value = ''; marca(); cambiar(); } }; $('#otro').oninput = e => { const v = leer(e.target.value); if (e.target.value && isFinite(v) && v > -100) { r = v; marca(); cambiar(); } };
  [cu, an].forEach(e => { e.oninput = () => cambiar(); e.onfocus = () => e.select(); }); mo.onchange = () => cambiar();
  let g = false; const mover = e => { pos = Math.max(.02, Math.min(1, (e.clientX - ola.getBoundingClientRect().left) / ola.clientWidth)); pintar(); }; ola.onpointerdown = e => { g = true; mover(e); }; ola.onpointermove = e => { if (g || e.pointerType === 'mouse') mover(e); }; addEventListener('pointerup', () => g = false);
  try { const s = JSON.parse(localStorage.getItem('vh_frase')); if (s) { cu.value = s[0]; an.value = s[1]; mo.value = s[2]; r = +s[3] || 8; if (!R.some(x => x[1] === r)) $('#otro').value = r; } } catch (_) {}
  const nota = () => { const n = X.n - 1; $('#notaH').textContent = `Es una estimación, no una promesa. La bolsa de EE.UU. ha rendido ${num((Math.pow(X.tr[n] / X.tr[0], 12 / n) - 1) * 100, 1)} % al año desde 1871, con años muy buenos y otros muy malos. Sin descontar impuestos ni inflación.`; };
  marca(); nota(); addEventListener('datos', nota); cambiar(false); const roO = new ResizeObserver(pintar); roO.observe(ola); document.fonts && document.fonts.ready.then(pintar);
}

/* ═════════ ¿Y SI LA BOLSA CAE? Datos reales del S&P 500 con dividendos ═════════ */
{
  const C = [['1929', mesDe(1929, 1), mesDe(1930, 1), 'La Gran Depresión'], ['1973', mesDe(1972, 6), mesDe(1973, 6), 'La crisis del petróleo'], ['2000', mesDe(2000, 1), mesDe(2001, 1), 'La burbuja de internet'], ['2008', mesDe(2007, 1), mesDe(2008, 1), 'La crisis financiera'], ['2020', mesDe(2019, 10), mesDe(2020, 3), 'La pandemia'], ['2022', mesDe(2021, 8), mesDe(2022, 2), 'La inflación y el alza de tasas']], sv = $('#cri'); let k = 3, raf, f = 1;
  const datos = c => { let p = c[1]; for (let i = c[1]; i <= c[2]; i++) if (X.tr[i] > X.tr[p]) p = i; let m = p, q = p + 1; while (q < X.n && X.tr[q] < X.tr[p]) { if (X.tr[q] < X.tr[m]) m = q; q++; } return { p, m, q: Math.min(q, X.n - 1), ok: q < X.n }; };
  const tiempo = n => { const a = Math.floor(n / 12), m = n % 12, A = a ? a + (a === 1 ? ' año' : ' años') : '', M = m ? m + (m === 1 ? ' mes' : ' meses') : ''; return A && M ? A + ' y ' + M : A || M; };
  function pintar() {
    const W = sv.clientWidth, H = sv.clientHeight; if (!W) return; const d = datos(C[k]), a = Math.max(0, d.p - 8), largo = d.q - d.p, b = Math.min(X.n - 1, d.q + Math.max(10, Math.round(largo * .3))), v = []; for (let i = a; i <= b; i++) v.push(X.tr[i] / X.tr[d.p]); const mn = Math.min(...v), mx = Math.max(...v), x = i => 12 + (i - a) / (b - a) * (W - 24), y = q => 30 + (mx - q) / (mx - mn) * (H - 74), n = Math.max(1, Math.round((b - a) * f)), P = (i0, i1) => { let s = ''; for (let i = i0; i <= Math.min(i1, a + n); i++) s += (s ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v[i - a]).toFixed(1); return s; };
    const t = (i, q, c, s, an = 'middle') => a + n >= i ? `<circle cx="${x(i)}" cy="${y(q)}" r="9" fill="${c}" stroke="var(--bg)" stroke-width="4"/><text x="${x(i)}" y="${y(q) + (c === 'var(--rojo)' ? 32 : -18)}" text-anchor="${x(i) < 90 ? 'start' : x(i) > W - 90 ? 'end' : an}">${s}</text>` : '';
    sv.innerHTML = `<path d="M0 ${y(1)}H${W}" stroke="var(--line)" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/><g fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="${P(a, d.p)}" stroke="var(--mut)"/><path d="${P(d.p, d.m)}" stroke="var(--rojo)"/>${a + n > d.m ? `<path d="${P(d.m, b)}" stroke="var(--verde)"/>` : ''}</g>${t(d.p, 1, 'var(--ink)', fecha(d.p))}${t(d.m, X.tr[d.m] / X.tr[d.p], 'var(--rojo)', fecha(d.m))}${d.ok ? t(d.q, v[d.q - a], 'var(--verde)', fecha(d.q)) : ''}`;
  }
  function abrir(i, an = true) { k = i; [...$('#eli').children].forEach((b, j) => b.setAttribute('aria-pressed', j === i)); const d = datos(C[i]); $('#dic').innerHTML = `${C[i][3]}: la bolsa cayó <span class="r">${num((1 - X.tr[d.m] / X.tr[d.p]) * 100)} %</span>. ${d.ok ? `En <span class="v">${tiempo(d.q - d.p)}</span> ya había recuperado todo.` : 'Todavía no se recupera.'}`; cancelAnimationFrame(raf); if (quieto || !an) { f = 1; return pintar(); } let t0; (function g(n) { t0 ??= n; f = Math.min(1, (n - t0) / 1400); pintar(); if (f < 1) raf = requestAnimationFrame(g); })(performance.now()); }
  $('#eli').innerHTML = C.map((c, i) => `<button type="button" data-i="${i}">${c[0]}</button>`).join(''); $('#eli').onclick = e => { const i = e.target.dataset.i; if (i) abrir(+i); }; abrir(3, false); const roC = new ResizeObserver(pintar); roC.observe(sv); addEventListener('datos', () => abrir(k, false));
  const vio = new IntersectionObserver(e => { if (e[0].isIntersecting) { abrir(k); vio.disconnect(); } }, { threshold: .5 }); vio.observe(sv);
}

/* ═════════ EL TIEMPO A FAVOR ═════════ */
{
  const es = $('#esp'), P = $('#pun'); P.innerHTML = '<i></i>'.repeat(100);
  const gana = (d, a) => { let g = 0, n = 0; for (let i = 0; i + a * 12 < X.n; i++) { n++; if (d[i + a * 12] > d[i]) g++; } return g / n * 100; }, ent = v => v > 99 && v < 100 ? 99 : Math.round(v);
  const ver = () => { const a = +es.value, g = ent(gana(X.tr, a)), r = ent(gana(X.real, a)); pinta(es); $('#espV').textContent = a === 1 ? '1 año' : a + ' años'; $('#gra').innerHTML = g === 100 ? 'Quien esperó este tiempo <b>siempre terminó ganando</b>.' : `De cada 100 veces, quien invirtió terminó ganando <b>${g}</b>.`; [...P.children].forEach((e, i) => e.classList.toggle('g', i < g)); $('#espN').textContent = `Cuenta todos los meses en que se pudo empezar desde 1871 en la bolsa de EE.UU. Descontando la inflación, ganó ${r} de cada 100. El pasado no asegura el futuro.`; };
  es.oninput = ver; addEventListener('datos', ver); ver();
}

/* ═════════ EMPRESAS QUE YA CONOCES: US$ 1.000 hace 5 años ═════════ */
{
  const B = 'https://zwqejyxzgpjrubewletw.supabase.co/functions/v1/mercado', E = [['AAPL', 'Apple'], ['MSFT', 'Microsoft'], ['GOOGL', 'Google'], ['AMZN', 'Amazon'], ['NVDA', 'Nvidia'], ['TSLA', 'Tesla'], ['KO', 'Coca-Cola'], ['MCD', "McDonald's"], ['DIS', 'Disney'], ['NKE', 'Nike'], ['NFLX', 'Netflix'], ['INTC', 'Intel']], G = {}, sv = $('#ser'); let sel = 0, raf, f = 1;
  const pintar = () => {
    const l = G[E[sel][0]], W = sv.clientWidth, H = sv.clientHeight; if (!l || !W) return; const v = l.map(q => q[1] / l[0][1] * 1000), mn = Math.min(...v, 1000) * .95, mx = Math.max(...v, 1000), x = i => 10 + i / (v.length - 1) * (W - 20), y = q => 22 + (mx - q) / (mx - mn) * (H - 40), n = Math.max(1, Math.round((v.length - 1) * f)), c = v[v.length - 1] >= 1000 ? 'var(--verde)' : 'var(--rojo)';
    sv.innerHTML = `<path d="M0 ${y(1000)}H${W}" stroke="var(--line)" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/><path d="${v.slice(0, n + 1).map((q, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(q).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x(n)}" cy="${y(v[n])}" r="9" fill="${c}" stroke="var(--bg)" stroke-width="4"/>`;
  };
  const traer = t => G[t] ? Promise.resolve() : fetch(B + '?empresa=' + t).then(r => r.ok ? r.json() : Promise.reject()).then(j => { G[t] = j.serie; });
  function abrir(i, an = true) {
    sel = i; [...$('#emp').children].forEach((b, j) => b.setAttribute('aria-pressed', j === i)); const [t, n] = E[i];
    return traer(t).then(() => { if (sel !== i) return; const l = G[t], v = l[l.length - 1][1] / l[0][1] * 1000; $('#eDic').innerHTML = `En ${n} hoy tendrías <span class="${v >= 1000 ? 'v' : 'r'}">US$ ${num(v)}</span>.`; cancelAnimationFrame(raf); if (quieto || !an || document.hidden) { f = 1; return pintar(); } let t0; (function g(m) { t0 ??= m; f = Math.min(1, (m - t0) / 900); pintar(); if (f < 1) raf = requestAnimationFrame(g); })(performance.now()); }).catch(() => { if (sel === i && i) $('#eDic').textContent = 'No pudimos traer ese dato. Toca otra empresa.'; else if (!i) throw 0; });
  }
  $('#emp').innerHTML = E.map(([t, n], i) => `<button type="button" data-i="${i}" aria-label="${n}" title="${n}"><img alt="" loading="lazy" src="${B}?img=${encodeURIComponent(t === 'GOOGL' ? 'https://financialmodelingprep.com/image-stock/GOOGL.png' : 'https://static2.finnhub.io/file/publicdatany/finnhubimage/stock_logo/' + t + '.png')}"></button>`).join('');
  $('#emp').querySelectorAll('img').forEach((m, i) => m.onerror = () => { m.replaceWith(E[i][1]); });
  $('#emp').onclick = e => { const b = e.target.closest('button'); if (b) abrir(+b.dataset.i); };
  // La sección aparece solo si el servidor responde.
  abrir(0, false).then(() => { $('#empresas').hidden = false; pintar(); }).catch(() => {}); new ResizeObserver(pintar).observe(sv);
}

/* ═════════ HOY EN EL MERCADO (puente de precios en Supabase) ═════════ */
fetch('https://zwqejyxzgpjrubewletw.supabase.co/functions/v1/mercado?hoy=1').then(r => r.ok ? r.json() : Promise.reject()).then(j => {
  const L = (j.hoy || []).filter(x => x.precio > 0); if (L.length < 3) return; $('#hy').innerHTML = L.map(() => '<div><span></span><b></b><small></small></div>').join('');
  L.forEach((x, i) => { const e = $('#hy').children[i], c = x.cambio; e.children[0].textContent = x.nombre; e.children[1].textContent = (x.antes || '') + num(x.precio, x.precio < 100 ? 2 : 0); e.children[2].textContent = c == null ? '' : `${c >= 0 ? 'Sube' : 'Baja'} ${num(Math.abs(c) * 100, 1)} %`; e.children[2].style.color = `var(--${c >= 0 ? 'verde' : 'rojo'})`; });
  $('#hyN').textContent = 'Último precio disponible y cambio frente al cierre anterior. Fuente: Yahoo Finance.'; $('#hoy').hidden = false;
}).catch(() => {});
