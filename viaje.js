'use strict';
/* ═════════ EL VIAJE: montaña rusa con la historia real del S&P 500 ═════════ */
(function () {
  const us = n => 'US$' + num(Math.round(n)), MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const im = (a, m) => (a - 1970) * 12 + m - 1;                       // año y mes → posición en SP
  const CRISIS = [[im(1974, 9), 'Crisis del petróleo', 'El petróleo se disparó, la inflación también, y la bolsa lleva casi dos años cayendo.'], [im(1987, 11), 'Lunes Negro', 'El 19 de octubre la bolsa cayó 20 % en un solo día.'],
    [im(2002, 10), 'Estalla la burbuja puntocom', 'Las empresas de internet se derrumbaron. La bolsa lleva más de dos años cayendo.'], [im(2008, 11), 'Crisis financiera', 'Quebró Lehman Brothers y los bancos tambalean. Todos hablan de otra Gran Depresión.'],
    [im(2020, 3), 'Pandemia de COVID-19', 'El mundo se cierra. La bolsa cae más rápido que nunca.'], [im(2022, 10), 'Inflación y alza de tasas', 'Los precios suben como no pasaba en 40 años y la Fed sube las tasas con fuerza.']];
  // Cuánto subieron los precios en EE.UU. desde enero de cada año hasta diciembre de 2026 (IPC, misma fuente).
  const IPC = {1970: 8.94, 1980: 4.344, 1990: 2.653, 2000: 2.002, 2010: 1.56};
  const ANOS = [1970, 1980, 1990, 2000, 2010]; let ano = 2000, i0, N, u = 0, modo = 'intro', vel = 1, pausa = false, ev = {}, vistos, R1, R0;
  const aporte = () => $('#usd').value * 25;
  // Cartera mes a mes según tus decisiones. ev[mes] = 'out' vende todo, 'in' vuelve a entrar.
  function simular(e) { const a = aporte(), v = [], pr = [], de = []; let q = 0, c = 0, d = true, mx = 0, peor = 0; for (let k = 0; k < N; k++) { const p = SP[i0 + k]; if (e[k] === 'out' && d) { c += q * p; q = 0; d = false; } if (e[k] === 'in' && !d) { q = c / p; c = 0; d = true; } if (d) q += a / p; else c += a; v.push(q * p + c); pr.push(a * (k + 1)); de.push(d); } return { v, pr, de }; }
  // Caída del mercado desde su máximo (para el color de los rieles y las cartas).
  const DD = []; { let m = 0; SP.forEach(p => { m = Math.max(m, p); DD.push(p / m - 1); }); }
  const rehacer = () => { R1 = simular(ev); R0 = simular({}); };

  /* ── Mundo 3D ── */
  const T = window.THREE, cv = $('#mundo'), caja = $('#inicio'); let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { cv.remove(); }
  const S = 1.2, K = 15; let alt = [], E, cam, via, tren, monedas, barras, geoB, piso, W = 1, H = 1, yaw = 0, yawM = 0, drag = null, cp, ct, sac = 0;
  const alturaEn = x => { x = Math.max(0, Math.min(N - 1.001, x)); const i = Math.floor(x), f = x - i, a = alt[Math.max(0, i - 1)], b = alt[i], c = alt[i + 1], d = alt[Math.min(N - 1, i + 2)]; return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
  const zEn = x => Math.sin(x * .021) * 9 + Math.sin(x * .053) * 3;
  const pos = x => new T.Vector3(x * S, alturaEn(x), zEn(x));
  const letrero = (t, c, f, w) => { const k = document.createElement('canvas'); k.width = w; k.height = 96; const g = k.getContext('2d'); g.font = '700 58px Onest,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (f) { g.fillStyle = f; g.beginPath(); g.moveTo(24, 0); g.arcTo(w, 0, w, 96, 24); g.arcTo(w, 96, 0, 96, 24); g.arcTo(0, 96, 0, 0, 24); g.arcTo(0, 0, w, 0, 24); g.fill(); } g.fillStyle = c; g.fillText(t, w / 2, 52); const x = new T.CanvasTexture(k); x.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: x, fog: false, depthWrite: false })); s.scale.set(w / 96 * 2.1, 2.1, 1); return s; };
  if (R) {
    R.setPixelRatio(Math.min(devicePixelRatio, 1.6)); R.outputEncoding = T.sRGBEncoding; E = new T.Scene(); E.fog = new T.Fog(0x23407E, 40, 190); cam = new T.PerspectiveCamera(50, 1, .5, 420); cp = new T.Vector3(); ct = new T.Vector3();
    const sol = new T.DirectionalLight(0xffffff, .9); sol.position.set(-20, 40, 30); E.add(new T.HemisphereLight(0xffffff, 0x8090b0, .75), sol);
    piso = new T.GridHelper(600, 150, 0x4C96FF, 0x4C96FF); piso.material.transparent = true; piso.material.opacity = .28; E.add(piso);
    // Vagón con monedas: la pila crece con tu dinero.
    tren = new T.Group(); E.add(tren); const M = (c, o = {}) => new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: .35, metalness: .3, ...o }), C = (w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); tren.add(b); return b; };
    const az = M(0x2F81F7, { emissive: 0x1B57B5, emissiveIntensity: .5 }), bl = M(0xF2F6FC), os = M(0x1A2233);
    C(3.1, .22, 1.7, os, 0, .5, 0); C(3.1, .85, .16, az, 0, 1, .82); C(3.1, .85, .16, az, 0, 1, -.82); C(.16, .85, 1.7, az, -1.5, 1, 0); C(.16, 1.05, 1.7, bl, 1.5, 1.1, 0); C(3.3, .12, .2, bl, 0, 1.45, .84); C(3.3, .12, .2, bl, 0, 1.45, -.84);
    for (const x of [-1, 1]) for (const z of [-.75, .75]) { const r = new T.Mesh(new T.CylinderGeometry(.34, .34, .16, 18), bl); r.rotation.x = Math.PI / 2; r.position.set(x, .3, z); tren.add(r); }
    const oro = new T.MeshStandardMaterial({ color: new T.Color(0xFFC21A).convertSRGBToLinear(), emissive: new T.Color(0xE09A00).convertSRGBToLinear(), emissiveIntensity: .55, roughness: .3, metalness: .6 }); monedas = new T.InstancedMesh(new T.CylinderGeometry(.3, .3, .1, 16), oro, 150); tren.add(monedas);
    let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647, m4 = new T.Matrix4(), e = new T.Euler(), q = new T.Quaternion(), v = new T.Vector3(), un = new T.Vector3(1, 1, 1);
    for (let i = 0; i < 150; i++) { const h = i / 150, w = h > .5 ? 1 - (h - .5) * 1.5 : 1; e.set((r() - .5) * .7, 0, (r() - .5) * .7); monedas.setMatrixAt(i, m4.compose(v.set((r() - .5) * 2.4 * w, .72 + h * 1.9, (r() - .5) * 1.2 * w), q.setFromEuler(e), un)); }
    luzBarras(); window.addEventListener('cielo', luzBarras);
  }
  function luzBarras() { const dia = raiz.dataset.cielo === 'dia', f = getComputedStyle(raiz).getPropertyValue('--cielo2').trim(); E.fog.color.set(f).convertSRGBToLinear(); piso.material.opacity = dia ? .4 : .28; if (!geoB) return; const p = geoB.attributes.position, c = geoB.attributes.color; for (let i = 0; i < p.count; i++) { const b = p.getY(i) > .5 ? 1 : dia ? .5 : .012; c.setXYZ(i, b, b, b); } c.needsUpdate = true; }
  function construir() {
    i0 = im(ano, 1); N = SP.length - i0; rehacer(); vistos = new Set(); if (!R) return; let mn = 1e9; alt = []; for (let k = 0; k < N; k++) { const h = K * Math.log(SP[i0 + k] / SP[i0]); alt.push(h); mn = Math.min(mn, h); } alt = alt.map(h => h - mn + 7);
    if (via) { E.remove(via); via.traverse(o => { o.geometry && o.geometry.dispose(); o.material && (o.material.map && o.material.map.dispose(), o.material.dispose()); }); } via = new T.Group(); E.add(via);
    const ver = new T.Color(0x5CFF9A).convertSRGBToLinear(), roj = new T.Color(0xFF5A5A).convertSRGBToLinear(), col = x => DD[i0 + Math.min(N - 1, Math.round(x))] < -.12 ? roj : ver;
    // Dos rieles: cinta cuadrada que sigue la curva.
    for (const lado of [-.75, .75]) { const P = [], C = [], I = [], pasos = N * 2 - 2, g = .13; for (let j = 0; j <= pasos; j++) { const x = j / 2, p = pos(x), n = pos(x + .3).sub(pos(Math.max(0, x - .3))).normalize(), ox = -n.z * lado, oz = n.x * lado, c = col(x); for (const [a, b] of [[-g, -g], [g, -g], [g, g], [-g, g]]) { P.push(p.x + ox, p.y + b, p.z + oz + a); C.push(c.r, c.g, c.b); } if (j < pasos) for (let f = 0; f < 4; f++) { const a = j * 4 + f, b = j * 4 + (f + 1) % 4; I.push(a, b, a + 4, b, b + 4, a + 4); } } const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(C, 3)); geo.setIndex(I); via.add(new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))); }
    const o = new T.Object3D(), tr = new T.InstancedMesh(new T.BoxGeometry(.28, .12, 2.1), new T.MeshLambertMaterial({ color: 0xDCE6F5 }), N * 2); for (let k = 0; k < N * 2; k++) { const x = k / 2, p = pos(x), a = pos(x + .3); o.position.set(p.x, p.y - .2, p.z); o.lookAt(a.x, a.y - .2, a.z); o.rotateY(Math.PI / 2); o.updateMatrix(); tr.setMatrixAt(k, o.matrix); } via.add(tr);
    // Barras: cada fila es un mes real. Verde si subió, rojo si bajó.
    geoB = new T.BoxGeometry(.82, 1, 1.9); geoB.translate(0, .5, 0); geoB.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(geoB.attributes.position.count * 3), 3)); luzBarras();
    const F = 12; barras = new T.InstancedMesh(geoB, new T.MeshBasicMaterial({ vertexColors: true }), N * F); const c = new T.Color(); let n = 0, sd = 11; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    for (let k = 0; k < N; k++) { const s = k ? SP[i0 + k] / SP[i0 + k - 1] - 1 : 0, z = zEn(k), b = alt[k]; for (let f = 0; f < F; f++) { const l = f % 2 ? 1 : -1, j = Math.floor(f / 2), zz = z + l * (4.6 + j * 2.7) * (l > 0 ? 1.15 : 1), h = b * (l < 0 ? .5 + j * .085 : .42 - j * .06) * (.72 + .28 * Math.sin(k * .35 + f * 1.7)) + r() * 1.6; o.rotation.set(0, 0, 0); o.position.set(k * S, 0, zz); o.scale.set(1, Math.max(.4, h), 1); o.updateMatrix(); barras.setMatrixAt(n, o.matrix); c.set(s >= 0 ? 0x2BD46F : 0xFF3B47).convertSRGBToLinear().multiplyScalar(.5 + Math.min(.6, Math.abs(s) * 10)); barras.setColorAt(n++, c); } } barras.frustumCulled = false; via.add(barras);
    for (let k = 0; k < N; k += N > 420 ? 24 : 12) { const l = letrero(String(1970 + Math.floor((i0 + k) / 12)), '#fff', 'rgba(16,30,62,.85)', 200), p = pos(k); if (CRISIS.some(c => Math.abs(c[0] - i0 - k) < 7)) continue; l.position.set(p.x, p.y + 6.2, p.z - 2.6); l.userData.x = p.x; via.add(l); }
    CRISIS.forEach(([i, n]) => { if (i <= i0) return; const l = letrero(n, '#fff', '#D7263D', 130 + n.length * 31), p = pos(i - i0); l.position.set(p.x + 3, p.y + 7.5, p.z - 3); l.userData.x = p.x; via.add(l); });
    ir0();
  }
  const ir0 = () => { u = modo === 'intro' ? N * .2 : 0; };
  function medir() { W = caja.clientWidth; H = caja.clientHeight; if (!R) return; R.setSize(W, H, false); cam.aspect = W / H; if (modo === 'intro') { if (W > 1060) cam.setViewOffset(W, H, -W * .17, 0, W, H); else cam.setViewOffset(W, H, 0, H * .02, W, H); } else cam.clearViewOffset(); cam.updateProjectionMatrix(); dibMini(); }
  const ejeA = new Float32Array(1); let saltar = true;
  function cuadro(dt, now) {
    if (modo === 'intro' && !quieto) { u += dt * 5; if (u > N - 8) { u = N * .08; saltar = true; } }
    if (modo === 'viaje' && !pausa) {
      const sig = CRISIS.find(c => c[0] - i0 > 2 && !vistos.has(c[0]) && c[0] - i0 >= u); let v = N / 58 * vel; if (sig) { const d = sig[0] - i0 - u; if (d < 7) v *= .3 + d / 10; }
      const antes = u; u = Math.min(N - 1, u + v * dt); if (sig && antes <= sig[0] - i0 && u >= sig[0] - i0) { u = sig[0] - i0; vistos.add(sig[0]); crisis(sig); } else if (u >= N - 1) fin(); pintaHud();
    }
    if (!R) return; const p = pos(u), a = pos(Math.min(N - 1, u + 1.2)), bj = alturaEn(Math.max(0, u - 2)) - p.y; tren.position.copy(p); tren.position.y += .12; tren.lookAt(a.x, a.y + .12, a.z); tren.rotateY(-Math.PI / 2);
    const k = Math.min(N - 1, Math.floor(u)), den = modo === 'intro' || R1.de[k]; tren.scale.setScalar(1.25); monedas.count = modo === 'intro' ? 90 : den ? Math.round(6 + 144 * Math.min(1, Math.pow(R1.v[k] / R0.v[N - 1], .55))) : 0;
    yawM *= drag ? 1 : .992; yaw += (yawM - yaw) * .1; const an = (modo === 'intro' ? .95 + Math.sin(now / 7000) * .16 : .78) + yaw, ds = (modo === 'intro' ? 25 : 21) * (W < 700 ? 1.35 : 1);
    const meta = new T.Vector3(p.x - Math.cos(an) * ds, p.y + ds * .36, p.z + Math.sin(an) * ds), mira = new T.Vector3(p.x + 5, p.y + (W < 700 ? -1 : 1.5), p.z), s = saltar || quieto ? 1 : 1 - Math.exp(-dt * (modo === 'fin' ? 1.2 : 4.5)); if (modo === 'fin') { meta.set(p.x + 24, p.y + 20, p.z + 34); mira.set(p.x - 45, p.y - 16, p.z); } cp.lerp(meta, s); ct.lerp(mira, saltar || quieto ? 1 : 1 - Math.exp(-dt * 7)); saltar = false;
    sac += ((modo === 'viaje' && !pausa && bj > .8 ? Math.min(1, bj / 4) : 0) - sac) * .08; const sh = quieto ? 0 : sac * .16; cam.position.set(cp.x + Math.sin(now / 31) * sh, cp.y + Math.sin(now / 23) * sh, cp.z); cam.lookAt(ct); const fov = 50 + sac * 9; if (Math.abs(cam.fov - fov) > .05) { cam.fov = fov; cam.updateProjectionMatrix(); }
    piso.position.set(Math.round(p.x / 4) * 4, 0, 0); via.children.forEach(o => { if (o.isSprite) { const d = o.userData.x - p.x; o.visible = d > -5 && d < 150; o.material.opacity = Math.min(1, (d + 5) / 5); } }); $('#tinte').style.opacity = modo === 'viaje' ? Math.min(.42, Math.max(0, -DD[i0 + k] - .08)) : 0; R.render(E, cam);
  }
  /* ── Tablero ── */
  function pintaHud() {
    const k = Math.min(N - 1, Math.floor(u)), i = i0 + k, den = R1.de[k], v = R1.v[k]; $('#hF').textContent = 1970 + Math.floor(i / 12); const cr = CRISIS.find(c => i >= c[0] - 8 && i <= c[0] + 6);
    $('#hE').textContent = cr ? cr[1] : DD[i] > -.02 ? 'El mercado marca nuevos máximos' : DD[i] < -.12 ? `El mercado está ${num(-DD[i] * 100)} % abajo` : MES[i % 12][0].toUpperCase() + MES[i % 12].slice(1);
    $('#hL').textContent = den ? 'Tu dinero' : 'Tu dinero, fuera de la bolsa'; $('#hV').textContent = us(v); $('#hV').style.color = v >= R1.pr[k] ? 'var(--verde)' : 'var(--rojo)'; $('#hP').textContent = us(R1.pr[k]); let m = 0; for (let j = 0; j <= k; j++) m = Math.max(m, R1.v[j]); $('#hC').textContent = v >= m * .999 ? 'En tu máximo' : num((v / m - 1) * 100) + ' %';
    const b = $('#vender'); b.textContent = den ? 'Vender todo' : 'Volver a entrar'; b.classList.toggle('fuera', !den); $('#pos').value = k; const c = $('#mini circle'); if (c) { c.setAttribute('cx', mx(k)); c.setAttribute('cy', my(R1.v[k])); $('#mini rect').setAttribute('width', Math.max(0, mx(k))); }
  }
  let mW = 1, mH = 1, mM = 1; const mx = k => k / (N - 1) * (mW - 12) + 6, my = v => mH - 5 - v / mM * (mH - 14);
  function dibMini() { const g = $('#mini'); mW = g.clientWidth; mH = g.clientHeight; if (!mW || !R1) return; g.setAttribute('viewBox', `0 0 ${mW} ${mH}`); mM = Math.max(...R0.v, ...R1.v); const L = d => d.map((v, k) => (k ? 'L' : 'M') + mx(k).toFixed(1) + ' ' + my(v).toFixed(1)).join(''), vendio = Object.keys(ev).length; g.innerHTML = `<defs><clipPath id="mc"><rect width="0" height="${mH}"/></clipPath></defs><path d="${L(R1.v)}" fill="none" stroke="var(--line)" stroke-width="2"/><g clip-path="url(#mc)">${vendio ? `<path d="${L(R0.v)}" fill="none" stroke="var(--mut)" stroke-width="2" stroke-dasharray="4 4"/>` : ''}<path d="${L(R1.v)}L${mx(N - 1)} ${mH}L6 ${mH}Z" fill="var(--verde)" opacity=".22"/><path d="${L(R1.v)}" fill="none" stroke="var(--verde)" stroke-width="3"/></g>${CRISIS.filter(c => c[0] > i0).map(c => `<path d="M${mx(c[0] - i0)} ${mH - 12}v12" stroke="var(--rojo)" stroke-width="3" stroke-linecap="round"/>`).join('')}<circle r="6" fill="#fff" stroke="var(--azul)" stroke-width="4"/>`; pintaHud(); }
  function decidir(t) { const k = Math.min(N - 2, Math.floor(u) + 1); Object.keys(ev).forEach(x => +x >= k && delete ev[x]); ev[k] = t; rehacer(); dibMini(); if (t === 'out') u = Math.min(N - 1, k); pintaHud(); }
  const carta = h => { const c = $('#carta'); c.className = 'carta'; c.innerHTML = h; c.hidden = false; const b = c.querySelector('button'); if (b) b.focus({ preventScroll: true }); }, cierra = () => { $('#carta').hidden = true; };
  function crisis([i, n, t]) {
    const k = i - i0, den = R1.de[k]; let m = 0; for (let j = 0; j <= k; j++) m = Math.max(m, R1.v[j]); pausa = true;
    const c = num(DD[i] * 100);
    carta(`<h2>${n}</h2><div class="gran">${c} %</div><p>${t}</p><p>Tienes <b style="color:var(--ink)">${us(R1.v[k])}</b> y has puesto ${us(R1.pr[k])}. ${den ? '¿Qué haces?' : 'Estás fuera de la bolsa. ¿Vuelves ahora?'}</p><div class="par">${den ? '<button class="b" data-d="sigue">Aguantar y seguir</button><button class="b r" data-d="out">Vender todo</button>' : '<button class="b" data-d="in">Volver a entrar</button><button class="b s" data-d="sigue">Seguir afuera</button>'}</div>`);
  }
  function fin() {
    modo = 'fin'; $('#hud').hidden = true; const a = R1.v[N - 1], b = R0.v[N - 1], p = R1.pr[N - 1], M = Math.max(a, b), vendio = R1.de.includes(false), d = a - b, f = (n, v, c) => `<div><b>${us(v)}</b>${n}<i style="--w:${v / M * 100}%;--c:${c}"></i></div>`;
    carta(`<h2>${!vendio ? 'Tienes nervios de inversionista' : d < 0 ? `Vender te costó ${us(-d)}` : 'Esta vez te resultó'}</h2><p>${!vendio ? 'No vendiste en ninguna crisis. Eso es lo más difícil de invertir a largo plazo.' : d < 0 ? 'Saliste con la caída y te perdiste parte de la recuperación.' : 'Ganaste más por salir y volver a tiempo. Acertar las dos veces es muy difícil de repetir.'}</p><div class="comp">${f('Lo que pusiste', p, 'var(--azul)')}${f('Con tus decisiones', a, d < 0 ? 'var(--rojo)' : 'var(--verde)')}${vendio ? f('Sin vender nunca', b, 'var(--verde)') : ''}</div><div class="par"><a class="b" href="#descargar" data-d="baja">Seguir mi cartera real</a><button class="b s" data-d="otra">Viajar otra vez</button></div><p>Descontando la inflación, tu resultado compra lo mismo que <b style="color:var(--ink)">${us(a / IPC[ano])}</b> de ${ano}.</p><p class="mini">Aportes de ${us(aporte())} al mes desde enero de ${ano}. S&P 500 con dividendos, promedio mensual (Robert Shiller). Sin comisiones ni impuestos. El pasado no asegura el futuro.</p>`);
  }
  $('#carta').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const d = b.dataset.d; cierra(); if (d === 'out' || d === 'in') decidir(d); if (d === 'otra' || d === 'baja') return inicio(); pausa = false; });
  function inicio() { modo = 'intro'; pausa = false; ev = {}; vistos = new Set(); rehacer(); cierra(); $('#hud').hidden = true; $('#inicio .src').hidden = false; $('#intro').hidden = false; ir0(); saltar = true; medir(); }
  $('#subir').onclick = () => { modo = 'viaje'; ev = {}; vistos = new Set(); rehacer(); u = 0; vel = 1; pausa = false; $('#vel').textContent = 'Más rápido'; $('#pausa').textContent = 'Pausa'; $('#intro').hidden = true; $('#inicio .src').hidden = true; $('#hud').hidden = false; $('#pos').max = N - 1; saltar = true; medir(); if (scrollY > 80) caja.scrollIntoView(); };
  $('#pausa').onclick = () => { pausa = !pausa; $('#pausa').textContent = pausa ? 'Seguir' : 'Pausa'; }; $('#vel').onclick = () => { vel = vel === 1 ? 2.4 : 1; $('#vel').textContent = vel === 1 ? 'Más rápido' : 'Más lento'; }; $('#sale').onclick = inicio;
  $('#vender').onclick = () => decidir(R1.de[Math.floor(u)] ? 'out' : 'in'); $('#pos').oninput = e => { u = +e.target.value; CRISIS.forEach(c => c[0] - i0 < u ? vistos.add(c[0]) : vistos.delete(c[0])); pintaHud(); };
  $('#anos').innerHTML = ANOS.map(a => `<button type="button" aria-pressed="${a === ano}">${a}</button>`).join(''); $('#anos').onclick = e => { const b = e.target.closest('button'); if (!b) return; ano = +b.textContent; [...$('#anos').children].forEach(x => x.setAttribute('aria-pressed', x === b)); construir(); saltar = true; };
  const monto = () => { pinta($('#usd')); $('#vU').textContent = us(aporte()); if (N) rehacer(); }; $('#usd').oninput = monto;
  cv.onpointerdown = e => drag = { x: e.clientX, y: yawM }; addEventListener('pointermove', e => { if (drag) yawM = Math.max(-.7, Math.min(1.1, drag.y + (e.clientX - drag.x) * -.004)); }); addEventListener('pointerup', () => drag = null); addEventListener('pointercancel', () => drag = null);
  monto(); construir(); new ResizeObserver(medir).observe(caja); medir(); let ver = true, ant = performance.now(); new IntersectionObserver(e => ver = e[0].isIntersecting).observe(caja);
  window.__v = { paso: (d, n = 1) => { for (let i = 0; i < n; i++) cuadro(d, ant += d * 1000); }, estado: () => ({ modo, u, N, pausa, a: R1.v[N - 1], b: R0.v[N - 1] }) };
  (function bucle(n) { const dt = Math.min(.05, (n - ant) / 1000); if (!window.__pausa) { ant = n; if (ver) cuadro(Math.max(0, dt), n); } requestAnimationFrame(bucle); })(ant);
})();
