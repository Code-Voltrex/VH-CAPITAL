'use strict';
const $ = s => document.querySelector(s), raiz = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const num = (n, d = 0) => n.toLocaleString('es-CL', { maximumFractionDigits: d, minimumFractionDigits: 0 });
// CLP en palabras simples: 57,3 millones.
const clp = n => n >= 1e9 ? '$' + num(n / 1e6) + ' millones' : n >= 1e6 ? '$' + num(n / 1e6, n < 1e8 ? 1 : 0) + ' millones' : '$' + num(Math.round(n / 1000) * 1000);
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
  $('#cielo').setAttribute('aria-label', `Wall Street está ${ab ? 'abierto' : 'cerrado'}. Cambiar a ${dia ? 'noche' : 'día'}`);
}
$('#cielo').onclick = () => { manual = raiz.dataset.cielo !== 'dia'; cielo(); };
cielo(); noche = nocheMeta; setInterval(cielo, 60000);

/* ═════════ LA CARTERA: cálculo ═════════ */
// Ocho sectores, uno por terreno: peso de ejemplo, color y posición en la manzana.
const S = [
  { n: 'Tecnología', w: 1.5, c: 0x4C96FF, x: 1, z: -1 }, { n: 'Salud', w: 1.1, c: 0xFF7B8A, x: 0, z: -1 },
  { n: 'Energía', w: .8, c: 0x56D4C4, x: -1, z: 1 }, { n: 'Consumo', w: .9, c: 0xFFB74D, x: 0, z: 1 },
  { n: 'Finanzas', w: 1.25, c: 0xE3C65A, x: -1, z: -1 }, { n: 'Industria', w: .7, c: 0xFF8A5B, x: 1, z: 0 },
  { n: 'Materiales', w: .75, c: 0xC58A5C, x: 1, z: 1 }, { n: 'Comunicación', w: .95, c: 0xB79CFF, x: -1, z: 0 }];
S.forEach((s, i) => s.on = [0, 1, 2, 3, 4].includes(i));
const ap = $('#ap'), an = $('#an'), re = $('#re');
let elegido = -1, t = 0, anim = null;                        // t = año que se está mostrando
const aporte = () => { const v = 20000 * Math.pow(50, ap.value / 100), k = v < 1e5 ? 5000 : v < 3e5 ? 10000 : 50000; return Math.round(v / k) * k; }; // 20 mil a 1 millón
function valor(anos) {
  const m = Math.round(anos * 12), r = Math.pow(1 + re.value / 100, 1 / 12) - 1, a = aporte();
  return { p: a * m, v: r ? a * (Math.pow(1 + r, m) - 1) / r : a * m };
}
const peso = s => s.w / S.filter(x => x.on).reduce((a, x) => a + x.w, 0);
const REF = 100000 * 12 * 20 * 2.4;
function alturas() {
  const N = +an.value, fin = valor(N), y = valor(t);
  // La altura es proporcional al dinero dentro de tu plan; entre planes distintos se comprime para que quepa.
  let tot = 33 * Math.pow(fin.v / REF, .2);
  const mx = Math.max(...S.filter(s => s.on).map(peso)); tot = Math.min(tot, 14 / mx);
  return { azul: tot * y.p / fin.v, verde: tot * (y.v - y.p) / fin.v };
}
function pintarPanel() {
  [ap, an, re].forEach(pinta);
  $('#vAp').textContent = '$' + num(aporte()); $('#vAn').textContent = an.value + (an.value == 1 ? ' año' : ' años'); $('#vRe').textContent = re.value + ' %';
  const a = Math.round(t), y = valor(t);
  $('#rA').textContent = t >= +an.value ? `En ${an.value} ${an.value == 1 ? 'año' : 'años'} tendrías` : `Año ${a}`;
  $('#rT').textContent = clp(y.v); $('#rP').textContent = clp(y.p); $('#rG').textContent = clp(Math.max(0, y.v - y.p));
  $('#rB').style.width = (y.v ? y.p / y.v * 100 : 100) + '%';
}
function crecer() {
  cancelAnimationFrame(anim); const N = +an.value;
  if (quieto) { t = N; return pintarPanel(); }
  const t0 = performance.now(), dur = 1800 + N * 130; $('#jugar').textContent = 'Creciendo…';
  (function f(now) { const k = Math.min(1, (now - t0) / dur); t = N * k; pintarPanel(); if (k < 1) anim = requestAnimationFrame(f); else $('#jugar').textContent = 'Volver a verla crecer'; })(t0);
}
[ap, an, re].forEach(e => e.addEventListener('input', () => { cancelAnimationFrame(anim); $('#jugar').textContent = 'Ver crecer la ciudad'; t = +an.value; pintarPanel(); }));
$('#jugar').onclick = crecer;
function barrios() {
  $('#barrios').innerHTML = S.map((s, i) => `<button type="button" data-i="${i}" aria-pressed="${s.on}">${s.n}</button>`).join('');
}
function cambiar(i) { const s = S[i]; if (s.on && S.filter(x => x.on).length === 1) return; s.on = !s.on; elegido = s.on ? i : -1; const b = $('#barrios').children[i]; b.setAttribute('aria-pressed', s.on); }
barrios(); $('#barrios').onclick = e => { const b = e.target.closest('button'); if (b) cambiar(+b.dataset.i); };

/* ═════════ LA CIUDAD 3D ═════════ */
(function () {
  const cv = $('#ciudad'), hero = $('#inicio'), T = window.THREE; let R;
  try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { cv.remove(); return; }
  R.setPixelRatio(Math.min(devicePixelRatio, 1.75)); R.outputEncoding = T.sRGBEncoding;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const E = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 200), G = new T.Group(); E.add(G);
  const hemi = new T.HemisphereLight(0xffffff, 0x6b7a94, .8), sol = new T.DirectionalLight(0xffffff, 1);
  sol.position.set(-14, 26, 12); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.0015;
  Object.assign(sol.shadow.camera, { left: -17, right: 17, top: 20, bottom: -17, far: 70 }); E.add(hemi, sol);
  const M = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o });
  const caja = (w, h, d, m, x = 0, y = 0, z = 0, p = G) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y + h / 2, z); b.castShadow = b.receiveShadow = true; p.add(b); return b; };
  const cil = (a, b, h, m, x, y, z, p, n = 14) => { const c = new T.Mesh(new T.CylinderGeometry(a, b, h, n), m); c.position.set(x, y + h / 2, z); c.castShadow = true; p.add(c); return c; };
  // Maqueta: base, calles, veredas y pasto.
  const calle = M(0x3A455A), vereda = M(0xC9D3E0), pasto = M(0x57A663), linea = M(0xF2F5FA), tronco = M(0x7A5A43), hoja = M(0x3E8F52), hoja2 = M(0x66B06C);
  caja(21, .7, 21, M(0x1D2740), 0, -1.15, 0); caja(20.4, .45, 20.4, calle, 0, -.45, 0);
  const P = 6.3;
  for (const q of [-P / 2, P / 2]) for (let k = -9; k <= 9; k += 1.5) { caja(.7, .02, .09, linea, k, 0, q).castShadow = false; caja(.09, .02, .7, linea, q, 0, k).castShadow = false; }
  const arbol = (x, z, e, p) => { cil(.07, .09, .5 * e, tronco, x, .2, z, p, 6); const a = new T.Mesh(new T.IcosahedronGeometry(.46 * e, 0), x * z > 0 ? hoja : hoja2); a.position.set(x, .2 + .85 * e, z); a.castShadow = true; p.add(a); };
  // Parque central con un monumento: flecha que sube.
  const pq = new T.Group(); G.add(pq); caja(4.9, .12, 4.9, vereda, 0, 0, 0, pq); caja(4.4, .1, 4.4, pasto, 0, .1, 0, pq);
  [[-1.7, -1.7], [1.7, -1.6], [-1.6, 1.7], [1.7, 1.7], [-1.8, .1], [.2, -1.8]].forEach(([x, z], i) => arbol(x, z, .8 + i % 3 * .18, pq));
  cil(1.05, 1.15, .22, vereda, 0, .2, 0, pq, 24); cil(.9, .9, .05, M(0x67B7F0), 0, .4, 0, pq, 24);
  { const v = M(0x3FB950, { emissive: 0x3FB950, emissiveIntensity: .25 }), f = new T.Group(); f.position.set(0, .5, 0); pq.add(f);
    [[-.5, .35], [-.15, .7], [.2, 1.1], [.55, 1.6]].forEach(([x, h]) => caja(.24, h, .24, v, x, 0, 0, f)); }
  // Ventanas: textura de día y brillo de noche.
  function tex(brillo) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    g.fillStyle = brillo ? '#000' : '#fff'; g.fillRect(0, 0, 128, 256);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const l = r(); g.fillStyle = brillo ? (l > .42 ? (l > .75 ? '#fff' : '#b9b9b9') : '#0a0a0a') : (l > .5 ? '#5F7392' : '#7C90AE'); g.fillRect(x * 32 + 7, y * 32 + 7, 18, 18); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (!brillo) t.encoding = T.sRGBEncoding; return t;
  }
  const t1 = tex(false), t2 = tex(true);
  const mAzul = new T.MeshLambertMaterial({ color: 0x8DBBFF, map: t1, emissive: 0x6FB0FF, emissiveMap: t2 }), mVerde = new T.MeshLambertMaterial({ color: 0x7FDB92, map: t1, emissive: 0x5DF07E, emissiveMap: t2 });
  const ANC = 3.1, PISO = .62;
  const bloque = (m, p) => { const g = new T.BoxGeometry(ANC, 1, ANC); g.translate(0, .5, 0); const uv = g.attributes.uv, b = new T.Mesh(g, [m, m, M(0xDCE5F0), M(0xDCE5F0), m, m]); b.userData.uv = uv.array.slice(); b.castShadow = b.receiveShadow = true; p.add(b); return b; };
  const estirar = (b, y, h) => {
    b.visible = h > .02; b.position.y = y; b.scale.y = Math.max(h, .001); const uv = b.geometry.attributes.uv, o = b.userData.uv;
    for (let i = 0; i < uv.count; i++) { uv.array[i * 2] = o[i * 2] * 1; uv.array[i * 2 + 1] = o[i * 2 + 1] * h / (PISO * 8); } uv.needsUpdate = true;
  };
  // Techo propio de cada sector, para reconocerlo de un vistazo.
  const techo = {
    'Tecnología': (g, m) => { cil(.05, .09, 2.1, linea, .6, .3, .5, g, 6); caja(1.3, .5, 1.1, m, -.5, .3, -.4, g); const b = new T.Mesh(new T.SphereGeometry(.15, 10, 8), m); b.position.set(.6, 2.45, .5); g.add(b); },
    'Salud': (g, m) => { caja(.5, 1.5, .42, m, 0, .3, 0, g); caja(1.5, .5, .42, m, 0, .8, 0, g); },
    'Energía': (g, m) => { cil(.07, .12, 2.1, linea, 0, .3, 0, g, 8); const h = new T.Group(); h.position.set(0, 2.45, .2); g.add(h); for (let i = 0; i < 3; i++) { const a = new T.Group(); a.rotation.z = i * 2.0944; h.add(a); caja(.16, 1.25, .05, m, 0, 0, 0, a); } g.userData.gira = h; },
    'Consumo': (g, m) => { for (let i = 0; i < 6; i++) caja(.5, .16, 3.5, i % 2 ? linea : m, -1.25 + i * .5, .3, 0, g); caja(1.7, .7, .9, m, 0, .46, 0, g); },
    'Finanzas': (g, m) => { caja(2.7, .2, 2.7, linea, 0, .3, 0, g); for (const x of [-1, -.34, .34, 1]) for (const z of [-1, 1]) cil(.13, .13, .9, linea, x, .5, z, g, 10); const c = new T.Mesh(new T.ConeGeometry(2, .8, 4), m); c.rotation.y = Math.PI / 4; c.position.y = 1.8; c.castShadow = true; g.add(c); },
    'Industria': (g, m) => { [[-.7, 1.7], [.1, 1.3], [.8, 1.9]].forEach(([x, h]) => { cil(.24, .32, h, m, x, .3, -.4, g); cil(.26, .26, .18, linea, x, .3 + h * .8, -.4, g); }); caja(2.4, .5, .9, linea, 0, .3, .8, g); },
    'Materiales': (g, m) => { caja(.22, 2.2, .22, m, -.7, .3, 0, g); caja(3, .18, .2, m, .3, 2.3, 0, g); caja(.04, 1, .04, linea, 1.5, 1.3, 0, g); caja(.5, .4, .5, m, 1.5, .9, 0, g); },
    'Comunicación': (g, m) => { cil(.1, .16, .9, linea, 0, .3, 0, g); const d = new T.Mesh(new T.SphereGeometry(.95, 18, 8, 0, 6.2832, 0, 1.15), M(m.color, { side: T.DoubleSide })); d.rotation.set(2.2, 0, .5); d.position.set(0, 2, -.2); d.castShadow = true; g.add(d); }
  };
  const toca = [];
  S.forEach((s, i) => {
    const g = s.g = new T.Group(); g.position.set(s.x * P, 0, s.z * P); G.add(g); s.h1 = s.h2 = 0;
    const b = caja(4.9, .12, 4.9, vereda, 0, 0, 0, g); b.userData.i = i; toca.push(b);
    s.lote = new T.Group(); g.add(s.lote); const q = caja(4.4, .08, 4.4, pasto, 0, .12, 0, s.lote); q.userData.i = i; toca.push(q);
    [[-1.5, -1.4], [1.5, 1.3], [-1.3, 1.5]].forEach(([x, z], k) => arbol(x, z, .75 + k * .12, s.lote));
    caja(1.1, .05, .3, linea, .2, .2, -.2, s.lote); caja(.3, .05, 1.1, linea, .2, .2, -.2, s.lote);
    s.ed = new T.Group(); g.add(s.ed); s.a = bloque(mAzul, s.ed); s.b = bloque(mVerde, s.ed); s.a.position.y = .12; [s.a, s.b].forEach(x => { x.userData.i = i; toca.push(x); });
    s.te = new T.Group(); s.ed.add(s.te); const m = M(s.c, { emissive: s.c, emissiveIntensity: .12 }); caja(ANC + .25, .3, ANC + .25, m, 0, 0, 0, s.te); techo[s.n](s.te, m);
    const e = s.eti = document.createElement('div'); e.className = 'eti'; $('#etis').append(e);
  });
  // Autos: la vida de la ciudad.
  const autos = [0xFFFFFF, 0xFFB74D, 0x4C96FF, 0xFF7B72, 0x7FDB92].map((c, i) => {
    const a = new T.Group(); caja(.95, .24, .46, M(c), 0, .08, 0, a); caja(.5, .2, .4, M(0x26324A), -.05, .32, 0, a); G.add(a);
    return { a, l: (i % 2 ? 9.35 : P / 2) , v: .9 + i * .17, f: i * .21, s: i % 2 ? 1 : -1 };
  });
  function mover(o, s) { const L = o.l, k = ((o.f + s * o.v * .018 * o.s * 3.15 / L * 2) % 1 + 1) % 1 * 4, i = Math.floor(k), u = (k - i) * 2 - 1, c = [[u, -1], [1, u], [-u, 1], [-1, -u]][i], d = .3 * o.s; o.a.position.set(c[0] * (L + d), 0, c[1] * (L + d)); o.a.rotation.y = i % 2 ? Math.PI / 2 : 0; }
  // Cámara y gestos.
  let giro = .72, gMeta = .72, drag = null, W, H, ancho, libre = 0;
  function medir() {
    ancho = innerWidth > 1060; if (!ancho) hero.style.setProperty('--ct', $('.h .t').offsetTop + $('.h .t').offsetHeight - 10 + 'px');
    W = cv.clientWidth; H = cv.clientHeight; R.setSize(W, H, false); cam.aspect = W / H; cam.fov = 26;
    // Deja la ciudad en el espacio entre el texto y el panel.
    const caben = ancho ? Math.min(1, (W - 2 * Math.max(20, (W - 1560) / 2) - 690) / H / .93) : Math.min(1, W / H / .98); cam.userData.d = (ancho ? 64 : 58) / Math.max(.45, caben);
    if (ancho) cam.setViewOffset(W, H, -W * .004, 0, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix();
  }
  new ResizeObserver(medir).observe(hero); medir();
  cv.onpointerdown = e => { drag = { x: e.clientX, g: gMeta, m: 0 }; };
  addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.x; drag.m = Math.max(drag.m, Math.abs(d)); gMeta = drag.g + d * .007; libre = performance.now(); });
  addEventListener('pointerup', () => { if (drag) setTimeout(() => drag = null); }); addEventListener('pointercancel', () => drag = null);
  const rayo = new T.Raycaster();
  cv.onclick = e => {
    if (drag && drag.m > 6) return; const r = cv.getBoundingClientRect();
    rayo.setFromCamera(new T.Vector2((e.clientX - r.left) / W * 2 - 1, 1 - (e.clientY - r.top) / H * 2), cam);
    const k = rayo.intersectObjects(toca.filter(o => S[o.userData.i].on ? o.parent.parent !== S[o.userData.i].g || o.parent === S[o.userData.i].ed : o.parent !== S[o.userData.i].ed))[0];
    if (!k) { elegido = -1; return; } const i = k.object.userData.i; if (S[i].on) elegido = elegido === i ? -1 : i; else cambiar(i);
  };
  const v3 = new T.Vector3(), cDia = new T.Color(0xFFF3DC), cNoche = new T.Color(0x8FB4FF), c1 = new T.Color(0x8DBBFF), c2 = new T.Color(0x7FDB92), c3 = new T.Color(0x4A66A0); let ver = true, antes = 0;
  new IntersectionObserver(e => ver = e[0].isIntersecting).observe(cv);
  function cuadro(now) {
    const dt = Math.min(.05, (now - antes) / 1000); antes = now; const k = quieto ? 1 : 1 - Math.exp(-dt * 7);
    noche += (nocheMeta - noche) * (quieto ? 1 : 1 - Math.exp(-dt * 3));
    hemi.intensity = .9 - noche * .62; sol.intensity = .95 - noche * .62; sol.color.copy(cDia).lerp(cNoche, noche); mAzul.emissiveIntensity = mVerde.emissiveIntensity = noche * .9; mAzul.color.copy(c1).lerp(c3, noche); mVerde.color.copy(c2).lerp(c3, noche);
    if (!quieto && !drag && now - libre > 2500) gMeta += dt * .035; giro += (gMeta - giro) * k;
    const d = cam.userData.d, a = .47; cam.position.set(Math.sin(giro) * d * Math.cos(a), d * Math.sin(a) + 4, Math.cos(giro) * d * Math.cos(a)); cam.lookAt(0, ancho ? 4.4 : 4.6, 0);
    const al = alturas(), cr = cv.offsetTop;
    S.forEach((s, i) => {
      const w = s.on ? peso(s) : 0; s.h1 += (al.azul * w - s.h1) * k; s.h2 += (al.verde * w - s.h2) * k; const h = s.h1 + s.h2;
      s.ed.visible = s.on || h > .08; s.lote.visible = !s.ed.visible;
      estirar(s.a, .12, s.h1); estirar(s.b, .12 + s.h1, s.h2); s.te.position.y = .12 + h;
      if (s.te.userData.gira && !quieto) s.te.userData.gira.rotation.z -= dt * 2.2;
      const act = elegido === i, mostrar = s.on && (act || (ancho && elegido < 0)); s.eti.hidden = !mostrar; s.eti.style.zIndex = act ? 3 : 2;
      if (mostrar) {
        v3.set(0, .12 + h + 3.1, 0); s.g.localToWorld(v3).project(cam); const px = W >= 700 ? 0 : 74;
        s.eti.style.left = Math.min(ancho ? $('.pan').offsetLeft - (act ? 118 : 60) : W - px, Math.max(px, (v3.x + 1) / 2 * W)) + 'px'; s.eti.style.top = cr + (1 - v3.y) / 2 * H + 'px';
        const tx = act ? `${s.n}<small>${num(w * 100)} % de tu ciudad · ${clp(valor(t).v * w)}</small>` : s.n; if (s.tx !== tx) s.eti.innerHTML = s.tx = tx;
      }
    });
    autos.forEach(o => mover(o, quieto ? 0 : now / 1000)); R.render(E, cam);
  }
  window.__cuadro = cuadro;
  (function bucle(now) { if (ver && !window.__pausa) cuadro(now); requestAnimationFrame(bucle); })(performance.now());
})();
pintarPanel(); crecer();

/* ═════════ GALERÍA CURVA ═════════ */
{
  const A = [['guia', 'Te recibe y te guía', 'Seis pasos cortos la primera vez. Puedes volver a verlos cuando quieras.'],
    ['inicio', 'Inicio', 'Cuánto vale tu cartera y cuánto has ganado por día, mes, año o desde que partiste.'],
    ['cartera', 'Cartera', 'Cada acción con su peso, su ganancia y su cambio de hoy. Toca una para ver su gráfico.'],
    ['aporte', 'Aporte', 'Escribe cuánto inviertes al mes y mira cuánto podrías tener en el futuro.'],
    ['motor', 'Motor V.H.', 'Pregúntale lo que quieras sobre tu cartera, una acción o un término.'],
    ['ranking', 'Ranking', 'Acciones ordenadas según calidad, precio y momento, con el motivo a la vista.'],
    ['gatillos', 'Gatillos', 'Las señales del negocio que te harían cambiar de opinión, escritas de antemano.'],
    ['historial', 'Historial', 'Todas tus compras, ventas y dividendos, y si seguiste tu propio plan.']];
  const ti = $('#tira'); ti.innerHTML = A.map(([f, n], i) => `<button type="button" data-i="${i}" aria-label="${n}"><img src="capturas/${f}.jpg" alt="Pantalla ${n} de la app" width="412" height="880" draggable="false"></button>`).join('');
  const B = [...ti.children]; let ac = -1;
  function curva() {
    const c = ti.scrollLeft + ti.clientWidth / 2; let m = 1e9, j = 0;
    const X = B.map(b => b.offsetLeft - ti.offsetLeft + b.offsetWidth / 2 - c);
    B.forEach((b, i) => { const d = X[i] / 620; if (Math.abs(X[i]) < m) { m = Math.abs(X[i]); j = i; } const q = Math.max(-1.3, Math.min(1.3, d)); b.firstChild.style.transform = quieto ? '' : `perspective(1300px) rotateY(${-q * 34}deg) scale(${.94 + q * q * .13})`; });
    if (j !== ac) { ac = j; $('#cT').textContent = A[j][1]; $('#cP').textContent = A[j][2]; }
  }
  const ir = (i, s = true) => { const b = B[(i + B.length) % B.length]; ti.scrollTo({ left: b.offsetLeft - ti.offsetLeft + b.offsetWidth / 2 - ti.clientWidth / 2, behavior: s && !quieto ? 'smooth' : 'instant' }); };
  ti.addEventListener('scroll', () => requestAnimationFrame(curva), { passive: true });
  // Arrastre con el mouse (en el teléfono se desliza con el dedo).
  let g = null; ti.onpointerdown = e => { if (e.pointerType === 'mouse') g = { x: e.clientX, s: ti.scrollLeft, m: 0 }; };
  addEventListener('pointermove', e => { if (!g) return; const d = e.clientX - g.x; g.m = Math.max(g.m, Math.abs(d)); if (g.m > 4) { ti.style.scrollSnapType = 'none'; ti.scrollLeft = g.s - d; } });
  addEventListener('pointerup', () => { if (!g) return; const m = g.m; g = null; if (m > 4) { curva(); ir(ac); setTimeout(() => ti.style.scrollSnapType = '', 500); ti.dataset.m = 1; setTimeout(() => delete ti.dataset.m, 50); } });
  ti.onclick = e => { const b = e.target.closest('button'); if (b && !ti.dataset.m) ir(+b.dataset.i); };
  ti.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); ir(ac + d); } };
  $('#ant').onclick = () => ir(ac - 1); $('#sig').onclick = () => ir(ac + 1);
  const roT = new ResizeObserver(() => { ir(ac < 0 ? 2 : ac, false); curva(); }); roT.observe(ti);
}

/* ═════════ ¿QUÉ HACES CUANDO TODO CAE? ═════════ */
{
  // 120 meses: 8 % anual, caída de 35 % en 4 meses desde el mes 60 y recuperación en 30.
  const g = Math.pow(1.08, 1 / 12), ix = [1];
  for (let m = 1; m <= 120; m++) ix.push(m <= 60 ? ix[m - 1] * g : m <= 64 ? ix[60] * Math.pow(.65, (m - 60) / 4) : m <= 94 ? ix[60] * .65 * Math.pow(1 / .65, (m - 64) / 30) : ix[m - 1] * g);
  const camino = modo => { let acc = 0, caja = 0; const o = [0]; for (let m = 1; m <= 120; m++) { if (modo === 'v' && m === 64) { caja += acc * ix[m]; acc = 0; } if (modo === 'v' && m >= 64 && m < 94) caja += 100; else if (modo === 'e' && m > 64 && m <= 94) caja += 100; else acc += 100 / ix[m]; if (m === 94) { acc += caja / ix[m]; caja = 0; } o.push(acc * ix[m] + caja); } return o; };
  const O = [['v', 'Vendo todo y vuelvo cuando se calme', 'var(--rojo)', 'Vender en el fondo convirtió una caída temporal en una pérdida real.'], ['e', 'No vendo, pero guardo mis aportes', 'var(--azul)', 'Aguantaste y te recuperaste. Solo dejaste pasar los precios bajos.'], ['s', 'No vendo y sigo aportando igual', 'var(--verde)', 'Compraste barato durante la caída. Fue lo más difícil y lo que más rindió.']].map(([k, n, c, v]) => ({ k, n, c, v, d: camino(k), visto: false }));
  const sv = $('#graf'), m5 = O[0].d[60]; let sel = -1, pr = 0, an2;
  const mx = Math.max(...O.flatMap(o => o.d)) * 1.04;
  function dib() {
    const W = sv.clientWidth, H = sv.clientHeight, X = m => m / 120 * (W - 8), Y = v => H - 30 - v / mx * (H - 50), L = (d, a, b) => d.slice(a, b + 1).map((v, i) => `${i ? 'L' : 'M'}${X(a + i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
    const ult = 64 + Math.round(56 * pr), base = O[2].d;
    let h = `<path d="${L(base, 0, 64)}L${X(64)} ${H - 30}L0 ${H - 30}Z" fill="var(--azul)" opacity=".13"/><path d="M0 ${H - 30}H${W}" stroke="var(--line)" stroke-width="2"/><path d="${L(base, 0, 64)}" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/>`;
    O.forEach((o, i) => { if (o.visto || i === sel) h += `<path d="${L(o.d, 64, i === sel ? ult : 120)}" fill="none" stroke="${o.c}" stroke-width="${i === sel ? 5 : 2.5}" opacity="${i === sel ? 1 : .6}" stroke-linejoin="round"/>`; });
    const e = sel < 0 ? [64, base[64], 'var(--rojo)'] : [ult, O[sel].d[ult], O[sel].c];
    h += `<circle cx="${X(e[0])}" cy="${Y(e[1])}" r="8" fill="${e[2]}" stroke="var(--panel)" stroke-width="3"/>`;
    if (sel < 0) h += `<text x="${X(64) + 18}" y="${Y(e[1]) + 5}" style="font-size:17px;font-weight:700;fill:var(--ink)">Estás aquí</text>`;
    sv.innerHTML = h + (W < 560 ? [0, 60, 120] : [0, 24, 48, 72, 96, 120]).map(m => `<text x="${X(m)}" y="${H - 8}" text-anchor="${m ? m > 119 ? 'end' : 'middle' : 'start'}">${m ? 'Año ' + m / 12 : 'Hoy'}</text>`).join('');
  }
  const bot = () => $('#op').innerHTML = O.map((o, i) => `<button type="button" data-i="${i}" aria-pressed="${i === sel}" style="--c:${o.c}">${o.n}<b>${o.visto ? clp(o.d[120] * 1000) : ''}</b></button>`).join('');
  $('#op').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; sel = +b.dataset.i; cancelAnimationFrame(an2); const foco = sel, o = O[sel]; $('#vered').textContent = 'Pasan 5 años…';
    [...$('#op').children].forEach((x, i) => x.setAttribute('aria-pressed', i === sel)); const t0 = performance.now(), D = quieto ? 1 : 1900;
    (function f(n) { pr = Math.min(1, Math.max(0, (n - t0) / D)); dib(); if (pr < 1) an2 = requestAnimationFrame(f); else { o.visto = true; $('#vered').textContent = `Terminas con ${clp(o.d[120] * 1000)} tras aportar $12 millones. ${o.v}`; bot(); $('#op').children[foco].focus({ preventScroll: true }); } })(t0);
  };
  bot(); const roG = new ResizeObserver(dib); roG.observe(sv);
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
