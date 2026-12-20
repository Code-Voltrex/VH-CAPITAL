'use strict';
const $ = s => document.querySelector(s), raiz = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const num = (n, d = 0) => n.toLocaleString('es-CL', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const pinta = r => r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%');

raiz.dataset.cielo = 'noche'; // siempre con los colores de la app
