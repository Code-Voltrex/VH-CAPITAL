'use strict';
const $ = s => document.querySelector(s), raiz = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const num = (n, d = 0) => n.toLocaleString('es-CL', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const pinta = r => r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%');

/* ═════════ CLARO U OSCURO (se recuerda en este navegador) ═════════ */
function cielo(dia) {
  raiz.dataset.cielo = dia ? 'dia' : 'noche'; const b = $('#cielo'); b.setAttribute('aria-label', dia ? 'Usar fondo oscuro' : 'Usar fondo claro'); b.title = b.getAttribute('aria-label');
  b.firstElementChild.innerHTML = dia ? '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>' : '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>'; dispatchEvent(new Event('cielo'));
}
let claro = true; try { claro = localStorage.getItem('vh_cielo') !== 'noche'; } catch (_) {}
cielo(claro); $('#cielo').onclick = () => { claro = !claro; cielo(claro); try { localStorage.setItem('vh_cielo', claro ? 'dia' : 'noche'); } catch (_) {} };

