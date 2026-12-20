'use strict';
const $ = s => document.querySelector(s), raiz = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const num = (n, d = 0) => n.toLocaleString('es-CL', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const pinta = r => r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%');

/* ═════════ DÍA O NOCHE según Wall Street ═════════ */
// Feriados y cierres anticipados de la bolsa de Nueva York (actualizar cada año).
const FERIADOS = ['2026-12-25', '2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31', '2027-06-18', '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24'];
const CORTOS = ['2026-12-24', '2027-11-26'];
function bolsaAbierta(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value]));
  const f = `${p.year}-${p.month}-${p.day}`, m = +p.hour * 60 + +p.minute;
  return !/Sat|Sun/.test(p.weekday) && !FERIADOS.includes(f) && m >= 570 && m < (CORTOS.includes(f) ? 780 : 960);
}
let manual = null, noche = 1, nocheMeta = 1;
function cielo() {
  const ab = bolsaAbierta(), dia = manual ?? ab;
  raiz.dataset.cielo = dia ? 'dia' : 'noche'; nocheMeta = dia ? 0 : 1;
  $('#cielo span').textContent = 'Wall Street ' + (ab ? 'abierto' : 'cerrado');
  $('#cielo svg').innerHTML = dia ? '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>' : '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>';
  dispatchEvent(new Event('cielo')); $('#cielo').setAttribute('aria-label', `Wall Street está ${ab ? 'abierto' : 'cerrado'}. Cambiar a ${dia ? 'noche' : 'día'}`);
}
$('#cielo').onclick = () => { manual = raiz.dataset.cielo !== 'dia'; cielo(); };
cielo(); noche = nocheMeta; setInterval(cielo, 60000);

/* ═════════ LA APP EN 360° ═════════ */
{
  const A = [['guia', 'Te recibe y te guía', 'Seis pasos cortos la primera vez. Puedes volver a verlos cuando quieras.'],
    ['inicio', 'Inicio', 'Cuánto vale tu cartera y cuánto has ganado por día, mes, año o desde que partiste.'],
    ['cartera', 'Cartera', 'Cada acción con su peso, su ganancia y su cambio de hoy. Toca una para ver su gráfico.'],
    ['aporte', 'Aporte', 'Escribe cuánto inviertes al mes y mira cuánto podrías tener en el futuro.'],
    ['motor', 'Motor V.H.', 'Pregúntale lo que quieras sobre tu cartera, una acción o un término.'],
    ['ranking', 'Ranking', 'Acciones ordenadas según calidad, precio y momento, con el motivo a la vista.'],
    ['gatillos', 'Gatillos', 'Las señales del negocio que te harían cambiar de opinión, escritas de antemano.'],
    ['historial', 'Historial', 'Todas tus compras, ventas y dividendos, y si seguiste tu propio plan.']], n = A.length, P = 360 / n;
  const es = $('#esc'), aro = $('#aro'), lu = $('#lupa'); let ang = -P, meta = -P, inc = -7, vel = 0, g = null, ac = -1, quietoHasta = 0, vis = false;
  aro.innerHTML = A.map(([f, t], i) => `<button type="button" data-i="${i}" tabindex="-1" aria-label="${t}"><img src="capturas/${f}.jpg" alt="Pantalla ${t} de la app" draggable="false"><span class="at" aria-hidden="true"><img src="icono.png" alt="" draggable="false"></span></button>`).join('');
  const B = [...aro.children]; let rad = 0;
  const medir = () => { rad = innerWidth < 700 ? 330 : 480; B.forEach((b, i) => b.style.transform = `rotateY(${i * P}deg) translateZ(${rad}px)`); };
  const frente = () => ((Math.round(-ang / P) % n) + n) % n;
  const ir = d => { meta = Math.round(meta / P) * P - d * P; vel = 0; quietoHasta = performance.now() + 6000; };
  function cuadro(t) {
    if (vis) {
      if (!g) { if (Math.abs(vel) > .02) { meta += vel; vel *= .95; if (Math.abs(vel) <= .02) meta = Math.round(meta / P) * P; } else if (!quieto && t > quietoHasta && !lu.open) meta -= .12; }
      ang += (meta - ang) * (quieto ? 1 : .12); aro.style.transform = `translateZ(${-rad * .92}px) rotateX(${inc}deg) rotateY(${ang}deg)`;
      const f = frente(); if (f !== ac) { ac = f; $('#cT').textContent = A[f][1]; $('#cP').textContent = A[f][2]; }
    } requestAnimationFrame(cuadro);
  }
  es.onpointerdown = e => { g = { x: e.clientX, y: e.clientY, a: meta, i: inc, m: 0, u: e.clientX, b: e.target.closest('button') }; vel = 0; };
  addEventListener('pointermove', e => { if (!g) return; const d = e.clientX - g.x; g.m = Math.max(g.m, Math.abs(d)); meta = g.a + d * .28; vel = (e.clientX - g.u) * .28; g.u = e.clientX; if (e.pointerType === 'mouse') inc = Math.max(-32, Math.min(18, g.i - (e.clientY - g.y) * .1)); });
  addEventListener('pointerup', () => { if (!g) return; const { m, b } = g; g = null; quietoHasta = performance.now() + 6000; if (m < 6 && b) { const i = +b.dataset.i; if (i === frente()) { lu.firstChild.src = `capturas/${A[i][0]}.jpg`; lu.firstChild.alt = A[i][1]; lu.showModal(); } else { let d = ((i - frente()) % n + n) % n; if (d > n / 2) d -= n; ir(d); } } else if (Math.abs(vel) < .3) { vel = 0; meta = Math.round(meta / P) * P; } });
  addEventListener('pointercancel', () => { g = null; });
  lu.onclick = () => lu.close(); es.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); ir(d); } };
  $('#ant').onclick = () => ir(-1); $('#sig').onclick = () => ir(1); addEventListener('resize', medir); medir();
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(es); requestAnimationFrame(cuadro);
}

/* ═════════ EN SIMPLE (mismas explicaciones que trae la app) ═════════ */
{
  const C = [
    ['RSI', 'Mide si el precio subió o bajó muy rápido en las últimas semanas. Sobre 70: se «calentó» (cuidado al comprar). Bajo 30: cayó mucho.', 'RSI de la acción', 0, 100, 45, v => v, v => v >= 70 ? 'Subió muy rápido. Mejor no apurarse a comprar.' : v <= 30 ? 'Cayó mucho. Averigua por qué antes de decidir.' : v <= 50 ? 'Tranquila: zona cómoda para evaluar una compra.' : 'Viene subiendo, sin estar sobrecalentada.', 'Cayó mucho', 'Muy caliente', v => v >= 70 || v <= 30 ? 'var(--rojo)' : 'var(--verde)'],
    ['Descuento', 'Diferencia entre lo que debería valer la acción según el análisis y su precio de hoy.', 'Una acción que debería valer US$100 hoy cuesta', 50, 130, 70, v => 'US$' + v, v => v < 100 ? `La compras con ${100 - v} % de descuento.` : v == 100 ? 'Pagas justo lo que vale: sin margen para equivocarte.' : `Pagas ${v - 100} % más de lo que debería valer.`, 'Barata', 'Cara', v => v <= 80 ? 'var(--verde)' : v < 100 ? 'var(--azul)' : 'var(--rojo)'],
    ['P/E', 'Precio dividido por la ganancia por acción: cuántos años de ganancias pagas al comprar. Se compara con empresas parecidas.', 'La empresa gana US$5 por acción y cuesta', 25, 250, 100, v => 'US$' + v, v => `Pagas ${num(v / 5)} años de sus ganancias de hoy.`, 'Menos años', 'Más años', () => 'var(--azul)'],
    ['Beta', 'Cuánto se mueve la acción frente al mercado. 1 es igual que el mercado; 2 es el doble, con más riesgo.', 'Beta de la acción', 2, 30, 15, v => num(v / 10, 1), v => `Si el mercado cae 10 %, esta suele caer cerca de ${num(v)} %.`, 'Más tranquila', 'Más movida', v => v > 13 ? 'var(--rojo)' : 'var(--verde)'],
    ['Dividendos', 'Pagos en efectivo que algunas empresas reparten a sus accionistas, normalmente cada 3 meses. A los inversionistas en Chile se les suele descontar un impuesto de EE.UU. de 15 %.', 'Una empresa te reparte', 10, 500, 100, v => 'US$' + v, v => `Te llegan US$${num(v * .85, 2)} y US$${num(v * .15, 2)} quedan en impuesto de EE.UU.`, 'Poco', 'Mucho', () => 'var(--verde)']];
  const r = $('#lR'); let k = 0; const va = C.map(c => c[5]);
  function ver() { const c = C[k], v = +r.value; va[k] = v; $('#lV').textContent = c[6](v); $('#lO').textContent = c[7](v); r.style.setProperty('--c', c[10](v)); pinta(r); }
  function abrir(i) { k = i; const c = C[i]; [...$('#tabs').children].forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; }); $('#lT').textContent = c[1]; $('#lN').textContent = c[2]; $('#lA').textContent = c[8]; $('#lB').textContent = c[9]; r.min = c[3]; r.max = c[4]; r.value = va[i]; ver(); }
  $('#tabs').innerHTML = C.map(c => `<button type="button" role="tab">${c[0]}</button>`).join('');
  [...$('#tabs').children].forEach((b, i) => { b.onclick = () => abrir(i); b.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const j = (i + d + C.length) % C.length; abrir(j); $('#tabs').children[j].focus(); } }; });
  r.oninput = ver; abrir(0);
}

/* ═════════ PRIVACIDAD ═════════ */
{
  const L = [['Nube Austral', 34, '#4C96FF'], ['Pacífico Salud', 28, '#FF7B8A'], ['Andes Energía', 22, '#56D4C4'], ['Trigo Dorado', 16, '#FFB74D']], T = 4200000, b = [...$('#sw').children];
  const ver = yo => { b.forEach((x, i) => x.setAttribute('aria-pressed', (i === 0) === yo)); $('#pT').textContent = yo ? '$' + num(T) : '+14,2 %'; $('#pS').textContent = yo ? 'Ganancia de $522.000 (+14,2 %)' : 'Rentabilidad. El monto no se muestra.'; $('#pL').innerHTML = L.map(([n, p, c]) => `<div class="pos"><span>${n}</span><b>${yo ? '$' + num(T * p / 100) + ' · ' : ''}${p} %</b><i style="--w:${p}%;--c:${c}"></i></div>`).join(''); };
  b.forEach((x, i) => x.onclick = () => ver(i === 0)); ver(true);
}

/* ═════════ COPIAR Y DESCARGAR ═════════ */
$('#cop').onclick = async e => {
  const b = e.currentTarget, x = $('#msj').textContent; let ok = true;
  try { await navigator.clipboard.writeText(x); } catch (_) { const s = getSelection(), r = document.createRange(); r.selectNodeContents($('#msj')); s.removeAllRanges(); s.addRange(r); ok = document.execCommand('copy'); }
  b.textContent = ok ? 'Copiado. Pégalo en el chat de tu bróker' : 'Selecciona el texto y cópialo'; setTimeout(() => b.textContent = 'Copiar mensaje para mi bróker', 3500);
};
{
  const u = navigator.userAgent, id = /Android/.test(u) ? 'dA' : /Windows/.test(u) ? 'dW' : null;
  if (id) $('#' + id).classList.add('tuyo');
  if (/iPhone|iPad/.test(u)) $('#dN').textContent = 'Todavía no hay versión para iPhone. Puedes instalarla en un computador con Windows o en un teléfono Android.';
}
// Versión, fecha y tamaño de los instaladores: los escribe GitHub en cada versión nueva.
fetch('descargas/version.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject()).then(v => {
  const mb = n => num(n / 1e6, 1) + ' MB';
  $('#dV').textContent = `Versión ${v.version}, del ${v.fecha}.`; $('#sW').textContent = 'Instalador de ' + mb(v.windows); $('#sA').textContent = 'Archivo APK de ' + mb(v.android);
}).catch(() => {});
// ¿Ya hay una sesión abierta en este navegador? El botón lo dice.
try { if (localStorage.getItem('flutter.vh_mantener') === '"1"' && localStorage.getItem('sb-zwqejyxzgpjrubewletw-auth-token')) document.querySelectorAll('[data-entrar]').forEach(b => b.textContent = b.closest('.top') ? 'Mi terminal' : 'Abrir mi terminal'); } catch (_) {}
