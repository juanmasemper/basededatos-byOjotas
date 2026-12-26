import * as A from './motor/arbol.js'; import * as H from './motor/hash.js'; import * as T from './motor/transac.js';
import { ejecutar, comparar, mostrar, rel, ErrorAR } from './motor/algebra.js';
import { CONSULTAS, ESQUEMAS, base, solTexto } from './contenido/consultas.js';
import { ARBOLES, EXT, TXS, BITA, INTER, MINI, OPERA, PROBLEMAS } from './contenido/datos.js';
import { estado, guardar, marcarEj } from './estado.js';

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- reproductor de pasos ---------- */
function reproductor(el, { n, pinta, texto, antes, auto, extra = '' }) {
  el.classList.add('w');
  el.insertAdjacentHTML('beforeend', `<div class="cap" aria-live="polite"></div><div class="rep"><button class="btn an" aria-label="Paso anterior">←</button><button class="btn p si1">Siguiente →</button><input type="range" min="0" max="${n - 1}" value="0" aria-label="Línea de tiempo"><span class="cu"></span><button class="btn pl" aria-label="Reproducir">▶</button>${extra}</div>`);
  const q = s => el.querySelector(s), cap = q('.cap'), ran = q('input[type=range]'); let i = 0, tm = null;
  const ir = k => { i = Math.max(0, Math.min(n - 1, k)); pinta(i); cap.innerHTML = texto(i); ran.value = i; q('.cu').textContent = `${i + 1} de ${n}`; q('.an').disabled = i === 0; q('.si1').disabled = i === n - 1; };
  const para = () => { clearInterval(tm); tm = null; q('.pl').textContent = '▶'; q('.pl').setAttribute('aria-label', 'Reproducir'); };
  const anda = () => { if (i === n - 1) ir(0); q('.pl').textContent = '❚❚'; q('.pl').setAttribute('aria-label', 'Pausar'); tm = setInterval(() => { if (!el.isConnected) return para(); if (i >= n - 1) { if (auto) return ir(0); return para(); } ir(i + 1); }, auto ? 3600 : 3000); };
  const sigue = () => antes && !tm && antes(i, cap, () => ir(i + 1)) ? null : ir(i + 1);
  q('.an').onclick = () => { para(); ir(i - 1); }; q('.si1').onclick = () => { para(); sigue(); }; ran.oninput = () => { para(); ir(+ran.value); };
  q('.pl').onclick = () => tm ? para() : anda();
  ir(0); if (auto && !quieto) anda();
  return { ir, para, get i() { return i; } };
}

/* ---------- árbol en 2D y 3D ---------- */
const C = 34, SEP = 30, NIV = 96;
function escena(cont, M, estrella, tres) {
  cont.innerHTML = '<div class="mundo"><div class="plano"><svg aria-hidden="true"></svg></div></div>';
  const mundo = cont.firstChild, plano = mundo.firstChild, svg = plano.firstChild, els = new Map(); let rx = 44, rz = 9, ult = null, en3d = tres;
  const ancho = n => Math.max(1, n.k.length) * C;
  function medir(raiz) {
    const pos = new Map(); let x = 0, prof = 0;
    const ir = (n, d) => { prof = Math.max(prof, d); if (!n.h) { pos.set(n.id, { x, d, w: ancho(n) }); x += ancho(n) + SEP; return; }
      n.h.forEach(c => ir(c, d + 1)); const a = pos.get(n.h[0].id), b = pos.get(n.h.at(-1).id); pos.set(n.id, { x: (a.x + a.w / 2 + b.x + b.w / 2 - ancho(n)) / 2, d, w: ancho(n) }); };
    ir(raiz, 0); let min = 0, max = x - SEP; pos.forEach(p => { min = Math.min(min, p.x); max = Math.max(max, p.x + p.w); });
    pos.forEach(p => { p.x += 20 - min; p.y = 20 + p.d * NIV; }); return { pos, W: max - min + 40, H: 40 + prof * NIV + 36 };
  }
  function ajustar() {
    if (!ult) return; const { W, H } = ult, w = cont.clientWidth || 600; cont.classList.toggle('en3d', en3d);
    if (!en3d) { const s = Math.min(1, Math.max(.62, w / W)); mundo.style.cssText = `width:${W * s}px;height:${H * s}px`; plano.style.cssText = `width:${W}px;height:${H}px;transform:scale(${s})`; return; }
    const r = rz * Math.PI / 180, c = Math.cos(rx * Math.PI / 180), bw = W * Math.cos(r) + H * Math.sin(r), bh = (W * Math.sin(r) + H * Math.cos(r)) * c + 34, s = Math.min(1.25, w * .95 / bw), alto = bh * s + 24;
    mundo.style.cssText = `width:${w}px;height:${alto}px`; plano.style.cssText = `width:${W}px;height:${H}px;transform-origin:50% 50%;transform:translate(${w / 2 - W / 2}px,${alto / 2 - H / 2}px) scale(${s}) rotateX(${rx}deg) rotateZ(${rz}deg)`;
  }
  function pinta(raiz, foco = [], x = null) {
    ult = medir(raiz); const { pos } = ult, vivos = new Set(), li = [], hojas = [];
    const min = estrella ? A.minimoEstrella(M) : A.minimo(M);
    const ir = (n, r) => { vivos.add(n.id); let e = els.get(n.id); const p = pos.get(n.id);
      if (!e) { e = document.createElement('div'); els.set(n.id, e); plano.append(e); }
      e.className = 'nodo' + (n.h ? ' int' : '') + (foco.includes(n.id) ? ' foco' : '') + (n.k.length > M - 1 || (!r && n.k.length < min) ? ' pasado' : '');
      e.innerHTML = n.k.map(k => `<span${k === x ? ' class="x"' : ''}>${k}</span>`).join('') || '<span>·</span>'; e.style.cssText = `left:${p.x}px;top:${p.y}px;width:${p.w}px`;
      if (!n.h) { hojas.push(p); return; }
      n.h.forEach((c, i) => { const q = pos.get(c.id), x1 = p.x + Math.min(p.w, i * C), y1 = p.y + 36, x2 = q.x + q.w / 2; li.push(`<path d="M${x1} ${y1}C${x1} ${y1 + 34} ${x2} ${q.y - 34} ${x2} ${q.y}"/>`); ir(c, false); }); };
    ir(raiz, true); els.forEach((e, id) => { if (!vivos.has(id)) { e.remove(); els.delete(id); } });
    if (!estrella) hojas.slice(1).forEach((p, i) => { const a = hojas[i], y = p.y + 18, x0 = a.x + a.w + 3, x1 = p.x - 4; li.push(`<path d="M${x0} ${y}H${x1}M${x1 - 6} ${y - 5}L${x1} ${y}L${x1 - 6} ${y + 5}"/>`); });
    svg.innerHTML = li.join(''); cont.setAttribute('role', 'img'); cont.setAttribute('aria-label', 'Árbol: ' + A.texto(raiz)); ajustar();
  }
  let d = null; cont.onpointerdown = e => { if (en3d) { d = [e.clientX, e.clientY, rx, rz]; cont.setPointerCapture(e.pointerId); } };
  cont.onpointermove = e => { if (d) { rz = Math.max(3, Math.min(55, d[3] + (e.clientX - d[0]) / 5)); rx = Math.max(12, Math.min(68, d[2] - (e.clientY - d[1]) / 5)); ajustar(); } }; cont.onpointerup = cont.onpointercancel = () => d = null;
  new ResizeObserver(ajustar).observe(cont);
  return { pinta, alternar(v) { en3d = v; ajustar(); } };
}
const DEC = { entra: 'Hay lugar: entra directo', overflow: 'Overflow: hay que partir', sale: 'Se borra y cumple el mínimo', noexiste: 'No está en la hoja: no cambia nada', underflow: 'Underflow: queda bajo el mínimo', prestaDer: 'Presta el hermano derecho', prestaIzq: 'Presta el hermano izquierdo', concatDer: 'Se concatena con el derecho', concatIzq: 'Se concatena con el izquierdo' };
const GRU = [['entra', 'overflow'], ['sale', 'noexiste', 'underflow'], ['prestaDer', 'prestaIzq', 'concatDer', 'concatIzq']];
function verArbol(el, { spec, M, ops, estrella }, hero) {
  const { pasos } = A.secuencia(spec, M, ops, estrella); el.innerHTML = '<div class="esc"></div>';
  const es = escena(el.firstChild, M, estrella, hero || estado.tres); let bien = 0, tot = 0, op = null;
  const x = i => { for (let j = i; j >= 0; j--) if (pasos[j].op) return Math.abs(+pasos[j].op.replace(/[+−]/, '')); return null; };
  const r = reproductor(el, { n: pasos.length, auto: hero, pinta: i => es.pinta(pasos[i].arbol, pasos[i].foco, x(i)), texto: i => `<p>${pasos[i].txt}</p>`,
    extra: hero ? '' : `<button class="btn t3" aria-pressed="${!!estado.tres}">Ver en 3D</button>${estrella ? '' : `<button class="btn ad" aria-pressed="${estado.adivinar !== false}">Adivinar cada paso</button>`}`,
    antes: hero || estrella ? null : (i, cap, sigo) => {
      if (estado.adivinar === false) return false; const p = pasos[i + 1]; if (!p) return false; const real = p.decideComo || p.tipo, g = GRU.find(g => g.includes(real)); if (!g) return false;
      if (cap.querySelector('.ops')) return true;
      cap.insertAdjacentHTML('beforeend', `<p><b>¿Qué pasa ahora?</b></p><div class="ops">${g.map(o => `<button class="btn" data-o="${o}">${DEC[o]}</button>`).join('')}</div>`);
      cap.querySelectorAll('.ops button').forEach(b => b.onclick = () => { tot++; const ok = b.dataset.o === real; if (ok) bien++; sigo(); el.querySelector('.cap').insertAdjacentHTML('afterbegin', `<p class="dev ${ok ? '' : 'no'}"><b>${ok ? 'Bien.' : `No: era "${DEC[real].toLowerCase()}".`}</b> Vas ${bien} de ${tot}.</p>`); });
      return true; } });
  const b3 = el.querySelector('.t3'), ba = el.querySelector('.ad'); const pin = (b, v) => b.classList.toggle('si', v);
  if (b3) { pin(b3, !!estado.tres); b3.onclick = () => { estado.tres = !estado.tres; guardar(); b3.setAttribute('aria-pressed', estado.tres); pin(b3, estado.tres); es.alternar(estado.tres); }; }
  if (ba) { pin(ba, estado.adivinar !== false); ba.onclick = () => { estado.adivinar = estado.adivinar === false; guardar(); ba.setAttribute('aria-pressed', estado.adivinar); pin(ba, estado.adivinar); r.ir(r.i); }; }
}
function arbolQuieto(el, { spec, M, estrella }) { el.className = 'esc w'; escena(el, M, estrella, false).pinta(A.crear(spec)); }
function arbolLibre(el) {
  let M = 6, raiz = A.crear(ARBOLES.abr26a.spec), hist = [];
  el.innerHTML = `<div class="fila" style="margin-bottom:12px"><label>Árbol <select id="lib-ini"><option value="abr26a">Abril 2026 a</option><option value="abr26b">Abril 2026 b</option><option value="nov24">Noviembre 2024</option><option value="0">Vacío</option></select></label><label>Orden <select id="lib-m"><option>4</option><option>5</option><option selected>6</option></select></label><label>Clave <input type="number" id="lib-k" value="42" min="0" max="999" style="width:96px"></label><button class="btn p" data-s="1">Insertar</button><button class="btn" data-s="-1">Eliminar</button><button class="btn" data-s="0">Deshacer</button></div><div class="ver"></div>`;
  const ver = el.querySelector('.ver'), $ = s => el.querySelector(s);
  const quieta = () => { ver.innerHTML = '<div class="q"></div><p class="chico">Escribí una clave, pensá qué va a pasar y recién después tocá el botón.</p>'; const c = ver.firstChild; c.className = 'esc'; escena(c, M, false, false).pinta(raiz); };
  const carga = () => { const v = $('#lib-ini').value; if (v !== '0') { M = 6; $('#lib-m').value = 6; } raiz = v === '0' ? A.crear([]) : A.crear(ARBOLES[v].spec); hist = []; quieta(); };
  $('#lib-ini').onchange = carga; $('#lib-m').onchange = () => { M = +$('#lib-m').value; $('#lib-ini').value = '0'; carga(); };
  el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    const s = +b.dataset.s, k = Math.round(+$('#lib-k').value); if (!s) { if (hist.length) { raiz = hist.pop(); quieta(); } return; } if (!(k >= 0 && k <= 999) || $('#lib-k').value === '') return;
    hist.push(raiz); const t = s > 0 ? A.insertar(raiz, M, k) : A.eliminar(raiz, M, k); raiz = t.raiz; ver.innerHTML = ''; const d = document.createElement('div'); ver.append(d); d.innerHTML = '<div class="esc"></div>'; const es = escena(d.firstChild, M, false, estado.tres);
    reproductor(d, { n: t.pasos.length, pinta: i => es.pinta(t.pasos[i].arbol, t.pasos[i].foco, k), texto: i => `<p>${t.pasos[i].txt}</p>` });
  }); quieta();
}

/* ---------- dispersión ---------- */
function pintaExt(c, e, foco) {
  const ids = []; e.dir.forEach(d => ids.includes(d) || ids.push(d)); const mucho = e.dir.length > 8;
  const pat = d => { const i = e.dir.indexOf(d); return H.bits(i, e.g).slice(-e.cub[d].l || undefined); };
  const cub = d => { const b = e.cub[d]; return `<div class="cub${d === foco ? ' foco' : ''}" data-c="${d}"><b title="valor de la cubeta">${b.l}</b>${[0, 1].map(i => `<span>${b.k[i] ?? ''}</span>`).join('')}${mucho ? `<em>terminan en ${pat(d)}: ${e.dir.filter(x => x === d).length} ${e.dir.filter(x => x === d).length === 1 ? 'entrada' : 'entradas'}</em>` : ''}</div>`; };
  c.innerHTML = `<div class="ext"><svg aria-hidden="true"></svg><div class="dirt"><div title="valor de la tabla">${e.g}</div>${mucho ? `<div>${e.dir.length} entradas</div>` : e.dir.map((d, i) => `<div data-e="${d}">${H.bits(i, e.g)}</div>`).join('')}</div><div></div><div class="cubs">${ids.map(cub).join('')}</div></div>`;
  const dib = () => { const r = c.firstChild, o = r.getBoundingClientRect(); if (!o.width) return; r.querySelector('svg').innerHTML = [...r.querySelectorAll('[data-e]')].map(x => { const a = x.getBoundingClientRect(), b = r.querySelector(`[data-c="${x.dataset.e}"]`).getBoundingClientRect(), x1 = a.right - o.left, y1 = a.top + a.height / 2 - o.top, x2 = b.left - o.left - 3, y2 = b.top + b.height / 2 - o.top; return `<path class="${+x.dataset.e === foco ? 'on' : ''}" d="M${x1} ${y1}C${x1 + 30} ${y1} ${x2 - 30} ${y2} ${x2} ${y2}m-6 -5l6 5l-6 5"/>`; }).join(''); };
  dib(); c._ro?.disconnect(); (c._ro = new ResizeObserver(dib)).observe(c);
}
const estExt = k => EXT[k].ini ? H.conUnBit(...EXT[k].ini) : H.vacio();
function verExt(el, k) { const { pasos } = H.secuenciaExt(estExt(k), EXT[k].H, EXT[k].claves); el.innerHTML = '<div class="esc"></div>'; const c = el.firstChild; reproductor(el, { n: pasos.length, pinta: i => pintaExt(c, pasos[i].estado, pasos[i].foco), texto: i => `<p>${pasos[i].txt}</p>` }); }
function claves(k) { return `<div class="tw"><table class="rel"><tr><th>Clave</th><th>H(clave)</th></tr>${Object.entries(EXT[k].H).map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table></div>`; }
function verDoble(el) { const pasos = H.doble(7, [45, 23, 20, 38], 55); el.innerHTML = '<div class="esc"></div>'; const c = el.firstChild;
  reproductor(el, { n: pasos.length, pinta: i => c.innerHTML = `<div class="tabh">${pasos[i].tabla.map((v, j) => `<div class="${v !== null ? 'll' : ''}${j === pasos[i].foco ? ' foco' : ''}"><small>${j}</small>${v ?? ''}</div>`).join('')}</div>`, texto: i => `<p>${pasos[i].txt}</p>` }); }

/* ---------- transacciones ---------- */
export function grafo(n, arcos, cic) {
  const P = n === 2 ? [[60, 90], [220, 90]] : n === 3 ? [[140, 36], [44, 174], [236, 174]] : [[50, 44], [230, 44], [50, 180], [230, 180]];
  const ar = T.aristas(arcos), enC = (a, b) => cic && cic.some((c, i) => c === a && cic[i + 1] === b);
  return `<svg class="grafo" viewBox="0 0 280 214" role="img" aria-label="Grafo: ${ar.map(([a, b]) => `T${a + 1} a T${b + 1}`).join(', ') || 'sin arcos'}"><defs>${['f', 'fc'].map(i => `<marker id="${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="${i === 'f' ? 6 : 5}" markerHeight="${i === 'f' ? 6 : 5}" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--${i === 'f' ? 'tinta' : 'mal'});stroke:none"/></marker>`).join('')}</defs>${ar.map(([a, b]) => { const [x1, y1] = P[a], [x2, y2] = P[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, mx = (x1 + x2) / 2 + nx * 24, my = (y1 + y2) / 2 + ny * 24; const pt = (x, y) => { const u = mx - x, v = my - y, l = Math.hypot(u, v); return [x + u / l * 24, y + v / l * 24]; }; const [sx, sy] = pt(x1, y1), [ex, ey] = pt(x2, y2); const c = enC(a, b), v = [...new Set(arcos.filter(z => z.de === a && z.a === b).map(z => z.x))].join(', '); return `<path class="${c ? 'c' : ''}" marker-end="url(#${c ? 'fc' : 'f'})" d="M${sx} ${sy}Q${mx} ${my} ${ex} ${ey}"/><text class="l" x="${(x1 + x2) / 2 + nx * 32}" y="${(y1 + y2) / 2 + ny * 28}">${v}</text>`; }).join('')}${P.slice(0, n).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="22"/><text x="${x}" y="${y}">T${i + 1}</text>`).join('')}</svg>`;
}
const nomBD = bd => Object.entries(bd).map(([k, v]) => `${k} = ${v ?? 'valor viejo'}`).join(', ');
export function tablaTx(txs, pasos, conNota = true) {
  return `<div class="tw"><table class="plt"><tr><th>#</th>${txs.map((_, i) => `<th>T${i + 1}</th>`).join('')}${conNota ? '<th>Valores</th>' : ''}</tr>${pasos.map((p, j) => `<tr><td>${j + 1}</td>${txs.map((_, i) => i === p.i ? `<td class="tx${i + 1}">${esc(p.o.s)}</td>` : '<td></td>').join('')}${conNota ? `<td class="nt">${esc(p.nota)}</td>` : ''}</tr>`).join('')}</table></div>`;
}
export const txsTexto = t => `<div class="tw"><table class="plt"><tr>${t.map((_, i) => `<th>T${i + 1}</th>`).join('')}</tr><tr>${t.map((x, i) => `<td class="tx${i + 1}">${T.leerTx(x).map(o => esc(o.s)).join('<br>')}</td>`).join('')}</tr></table></div>`;
function constructor(el, clave, meta) {
  const D = TXS[clave], tx = D.t.map(T.leerTx), ini = D.ini || {}, n = tx.length, val = Object.keys(ini).length > 0; let o = [], visto = false;
  const META = { serie: 'Objetivo: una planificación <b>serie</b>.', ser: 'Objetivo: <b>concurrente serializable</b>, intercalando todas.', no: 'Objetivo: <b>concurrente no serializable</b>.' };
  el.classList.add('w'); el.innerHTML = `<p>${meta ? META[meta] : 'Armá la planificación que quieras.'} Tocá la próxima operación de cada transacción. ${val ? `Valores iniciales: ${nomBD(ini)}.` : 'El enunciado no da valores.'}</p><div class="constr"><div><div class="sig"></div><div class="tb"></div><div class="fila"><button class="btn" data-a="u">Deshacer</button><button class="btn" data-a="b">Borrar todo</button>${['serie', 'ser', 'no'].filter(m => meta ? m === meta : D[m] || m === 'serie').filter(m => D[m] || m === 'serie').map(m => `<button class="btn" data-a="${m}">Ver una ${{ serie: 'serie', ser: 'serializable', no: 'no serializable' }[m]}</button>`).join('')}</div></div><div class="an"></div></div>`;
  const pinta = () => {
    const pos = tx.map((_, i) => o.filter(x => x === i).length), { pasos, bd } = T.correr(tx, o, ini), ac = T.conflictos(tx, o), ar = T.aristas(ac), c = T.ciclo(n, ar), listo = tx.every((t, i) => pos[i] === t.length);
    el.querySelector('.sig').innerHTML = tx.map((t, i) => `<button class="btn tx${i + 1}" data-t="${i}" ${pos[i] === t.length ? 'disabled' : ''}><b>T${i + 1}</b><code>${pos[i] === t.length ? 'terminó' : esc(t[pos[i]].s)}</code></button>`).join('');
    el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const i = b.dataset.t; o.push(+i); pinta(); el.querySelector(`[data-t="${i}"]`)?.focus({ preventScroll: true }); });
    el.querySelector('.tb').innerHTML = o.length ? tablaTx(tx, pasos, val) : '<p class="chico">Todavía no hay pasos.</p>';
    const cambios = o.filter((x, i) => i && x !== o[i - 1]).length, esSerie = cambios === n - 1, bl = T.enBloque(tx, o), ser = T.series(n, ar);
    let v = '', k = '';
    if (!o.length) v = '<p>El grafo se va armando a medida que agregás operaciones.</p>';
    else if (!listo) v = `<p>${c ? `Ya hay un ciclo (${c.map(x => 'T' + (x + 1)).join(' → ')}): esta planificación <b>no va a ser serializable</b>.` : 'Por ahora no hay ciclo. Seguí hasta terminar todas.'}</p>`;
    else {
      const ok = meta === 'serie' ? esSerie : meta === 'ser' ? !c && !esSerie : meta === 'no' ? !!c : !c; k = ok ? 'ok' : 'no';
      v = `<p><b>${esSerie ? 'Es una planificación serie.' : c ? 'No es serializable en cuanto a conflictos.' : 'Es serializable en cuanto a conflictos.'}</b> ${c ? `El grafo tiene el ciclo ${c.map(x => 'T' + (x + 1)).join(' → ')}.` : `El grafo no tiene ciclos. ${esSerie ? '' : `Serie equivalente: ${ser.map(p => T.nombres(p)).join(' o ')}.`}`}</p>`;
      if (meta && !ok) v += `<p>No cumple el objetivo. ${meta === 'ser' ? esSerie ? 'Una serie no intercala: mezclá operaciones.' : 'Mirá qué par en conflicto quedó al revés y rompé el ciclo.' : meta === 'no' ? 'Necesitás dos arcos en sentidos opuestos entre dos transacciones.' : 'Cada transacción tiene que ir completa, una atrás de otra.'}</p>`;
      if (ok && meta === 'ser' && bl.length) v += `<p>Ojo: ${bl.map(i => 'T' + (i + 1)).join(' y ')} quedó en bloque, sin intercalar. Si piden "interpolando las ${n}", mezclala también.</p>`;
      if (val) v += `<p>Valores finales: <b>${nomBD(bd)}</b>.</p>`;
      if (meta && ok && !visto) marcarEj('tx:' + clave + ':' + meta);
    }
    el.querySelector('.an').innerHTML = `${grafo(n, ac, c)}<div class="vered ${k}">${v}</div>${ac.length ? `<details ${listo ? 'open' : ''}><summary>Conflictos (${ac.length})</summary><ul class="arcs">${ac.map(a => `<li><b>${a.x}</b>: ${a.porque}, arco T${a.de + 1} → T${a.a + 1}</li>`).join('')}</ul></details>` : ''}`;
  };
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a; if (a === 'u') o.pop(); else if (a === 'b') { o = []; visto = false; } else { visto = true; o = a === 'serie' ? T.ordenSerie(tx, [...Array(n).keys()]) : [...D[a]].map(Number); } pinta(); });
  pinta();
}
function verBita(el, k) {
  const D = BITA[k], tx = D.t.map(T.leerTx), o = [...D.o].map(Number), B = T.bitacora(tx, o, D.ini), nT = l => l.map(i => 'T' + (i + 1)).join(' y ');
  const F = [{ t: 'Leé la planificación y calculá los valores. En modificación inmediata, cada Write llega a la BD en el momento.', r: 0 },
    { t: 'Armá la <b>bitácora</b>. Cada transacción se anota como comenzada en su primera operación. De ahí en más, solo se anotan los <b>Write</b> (con valor viejo y nuevo) y los commit. Los Read no van.', r: 1 },
    { t: `Clasificá. <b>Confirmadas</b> (tienen "finaliza"): ${nT(B.conf)}. <b>Activas</b> al momento del fallo: ${nT(B.activas)}.`, r: 1 },
    { t: `<b>DESHACER</b> las activas, de abajo hacia arriba, dejando el valor <b>viejo</b>: ${B.deshacer.map(l => `${l.w.o.x} vuelve a ${l.w.viejo ?? 'su valor viejo'}`).join('; ')}.${B.activas.filter(i => !B.deshacer.some(l => l.i === i)).map(i => ` T${i + 1} no escribió nada: no hay nada que deshacer.`).join('')}`, r: 2 },
    { t: `<b>REHACER</b> las confirmadas, de arriba hacia abajo, dejando el valor <b>nuevo</b>: ${B.rehacer.map(l => `${l.w.o.x} queda en ${l.w.nuevo}`).join('; ')}.`, r: 3 },
    { t: `Valores que quedan en la BD: <b>${nomBD(B.final)}</b>. ${nT(B.activas)} se reinician. ${D.extra || ''}`, r: 3 }];
  el.innerHTML = '<div class="constr"><div class="iz"></div><div class="de"></div></div>'; el.querySelector('.iz').innerHTML = tablaTx(tx, B.pasos) + `<p class="ojo"><b>FALLO</b> después del paso ${B.pasos.length}.</p>`;
  reproductor(el, { n: F.length, texto: i => `<p>${F[i].t}</p>`, pinta: i => { const r = F[i].r; el.querySelector('.de').innerHTML = r ? `<h3>Bitácora</h3><ul class="log">${B.log.map(l => `<li class="${r >= 2 && B.deshacer.includes(l) ? 'des' : r >= 3 && B.rehacer.includes(l) ? 'reh' : ''}">${esc(l.s)}</li>`).join('')}<li class="fa">FALLO</li></ul>` : `<p class="chico">Iniciales: ${nomBD(D.ini)}.</p>`; } });
}
function verInter(el, k) {
  const D = INTER[k], n = D.n; el.innerHTML = '<div class="constr"><div class="iz"></div><div class="de"></div></div>';
  reproductor(el, { n: D.p.length + 1, texto: i => `<p>${i ? D.p[i - 1].t : D.intro}</p>`, pinta: i => { const v = D.p.slice(0, i), ar = v.filter(p => p.esp !== undefined).map(p => ({ de: p.i, a: p.esp, x: p.x })), c = T.ciclo(n, T.aristas(ar));
    el.querySelector('.iz').innerHTML = `<div class="tw"><table class="plt"><tr><th>#</th>${[...Array(n)].map((_, j) => `<th>T${j + 1}</th>`).join('')}</tr>${v.map((p, j) => `<tr><td>${j + 1}</td>${[...Array(n)].map((_, q) => q === p.i ? `<td class="tx${q + 1}">${p.s}</td>` : '<td></td>').join('')}</tr>`).join('')}</table></div>`;
    el.querySelector('.de').innerHTML = `<h3>Grafo de espera</h3>${grafo(n, ar, c)}${c ? '<p class="vered no"><b>Ciclo: interbloqueo.</b></p>' : ''}`; } });
}

/* ---------- álgebra ---------- */
export function tablaRel(r, nombre = '', max = 14) {
  return `<div class="tw"><table class="rel">${nombre ? `<caption>${esc(nombre)}</caption>` : ''}<tr>${r.at.map(a => `<th>${esc(a.n)}</th>`).join('')}</tr>${r.f.slice(0, max).map(f => `<tr>${f.map(v => `<td>${esc(mostrar(v))}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${r.at.length}" class="vacia">vacía</td></tr>`}${r.f.length > max ? `<tr><td colspan="${r.at.length}" class="vacia">y ${r.f.length - max} filas más</td></tr>` : ''}</table></div>`;
}
const usadas = (txt, B) => Object.keys(B).filter(t => new RegExp(`(^|[^\\p{L}_])${t}($|[^\\p{L}_])`, 'u').test(txt));
function caminar(el, prog, B, cuales) {
  const txt = prog.map(p => p.s).join('\n'), R = ejecutar(txt, B), us = cuales || usadas(txt, B); let i = 0;
  el.innerHTML = `<details ${cuales ? 'open' : ''}><summary>Tablas de partida (datos de ejemplo)</summary><div class="dos">${us.map(t => tablaRel(B[t], t, 40)).join('')}</div></details><p class="chico">Tocá cada línea para ver qué tabla da.</p><div class="pasos">${prog.map((p, j) => `<button data-j="${j}">${esc(p.s)}</button>`).join('')}</div><div class="sal" aria-live="polite"></div>`;
  const pin = () => { el.querySelectorAll('[data-j]').forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); el.querySelector('.sal').innerHTML = (prog[i].x ? `<p>${prog[i].x}</p>` : '') + tablaRel(R.pasos[i].r, R.pasos[i].n, 40); };
  el.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { i = +b.dataset.j; pin(); }); pin();
}
const memo = {};
function semilla(id) { // base chica donde la solución muestra algo, y donde "Fuera" saca a alguien
  if (memo[id]) return memo[id]; const c = CONSULTAS[id]; let mejor = 1, pt = -1;
  for (let s = 1; s <= 300; s++) { const R = ejecutar(solTexto(c), base(c.esq, s)), g = n => R.env[n]?.f.map(x => x[0]) ?? [], to = g('Todos').concat(g('Todas')); const p = (R.res.f.length ? 4 : 0) + (to.some(x => g('Fuera').includes(x)) ? 3 : 0) + (g('NoCumplen').length ? 2 : 0) + (R.res.f.length < 3 ? 1 : 0); if (p > pt) { pt = p; mejor = s; } }
  return memo[id] = mejor;
}
export const esquema = k => `<div class="esqm">${Object.entries(ESQUEMAS[k].tablas).map(([t, a]) => `<div><b>${t}</b> = (${a.map(x => x.endsWith('*') ? `<u>${x.slice(0, -1)}</u>` : x).join(', ')})</div>`).join('')}</div>`;
function laboratorio(el, id, compacto) {
  const c = CONSULTAS[id]; let np = 0; el.className = 'w lab';
  el.innerHTML = `${compacto ? '' : esquema(c.esq) + `<p><b>${esc(c.pide)}</b></p>`}<div class="pal" role="group" aria-label="Símbolos">${'σ π ρ ⋈ × ÷ ∪ ∩ − ← ∧ ∨ ≠ ≥ ≤ δ'.split(' ').map(s => `<button type="button" data-y="${s}">${s}</button>`).join('')}</div><label class="sr" for="ed-${id}">Tu solución</label><textarea id="ed-${id}" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Un paso por línea, por ejemplo:\nMMM ← π idArticulo (σ marca = 'MMM' (Articulo))"></textarea><div class="fila" style="margin:10px 0"><button class="btn p" data-a="c">Corregir</button><button class="btn" data-a="p">Una pista</button><button class="btn" data-a="s">Ver solución</button></div><div class="res" aria-live="polite"></div><div class="pis"></div><div class="sol"></div>`;
  const ed = el.querySelector('textarea'), res = el.querySelector('.res'); ed.value = estado.borr?.[id] || '';
  ed.oninput = () => { (estado.borr ??= {})[id] = ed.value; guardar(); };
  el.querySelectorAll('[data-y]').forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => { ed.focus(); ed.setRangeText(b.dataset.y + ' ', ed.selectionStart, ed.selectionEnd, 'end'); ed.oninput(); }; });
  el.querySelector('[data-a=p]').onclick = e => { if (np < c.pistas.length) el.querySelector('.pis').insertAdjacentHTML('beforeend', `<p class="exa"><b>Pista ${++np}.</b> ${c.pistas[np - 1]}</p>`); if (np >= c.pistas.length) e.target.disabled = true; };
  el.querySelector('[data-a=s]').onclick = () => { const s = el.querySelector('.sol'); if (s.innerHTML) { s.innerHTML = ''; return; } s.innerHTML = `<h3 style="margin-bottom:10px">Una solución</h3>${c.nota ? `<p>${c.nota}</p>` : ''}<div></div>`; caminar(s.lastChild, c.sol, base(c.esq, semilla(id))); };
  el.querySelector('[data-a=c]').onclick = () => {
    const refs = [solTexto(c), ...(c.otras || [])];
    try {
      let mejor = null; for (const r of refs) { let mal = null; for (let s = 1; s <= 60 && !mal; s++) { const d = comparar(ed.value, r, base(c.esq, s), c.tablas); if (d) mal = { d, s }; } if (!mal) { mejor = null; break; } mejor ??= mal; }
      if (!mejor) { marcarEj('ar:' + id); const U = ejecutar(ed.value, base(c.esq, 1)), R = ejecutar(refs[0], base(c.esq, 1)); res.innerHTML = `<div class="vered ok"><p><b>Correcta.</b> Dio lo mismo que la solución en 60 bases de datos distintas.${!c.tablas && U.res.at.length > R.res.at.length ? ' Mostrás más columnas de las que pide: en el examen dejá solo las pedidas.' : ''}</p></div>`; return; }
      const { d, s } = mejor; if (d.columnas) { res.innerHTML = `<div class="vered no"><p><b>Revisá la π final.</b> ${esc(d.columnas)}</p></div>`; return; }
      const f = x => x.slice(0, 4).map(r => '(' + r.map(mostrar).join(', ') + ')').join(' ');
      res.innerHTML = `<div class="vered no"><p><b>Todavía no.</b> Encontré una base de datos donde ${d.donde ? `la tabla ${d.donde} queda distinta` : 'tu consulta da distinto'}.</p>${d.sobra.length ? `<p>De más: <code>${esc(f(d.sobra))}</code></p>` : ''}${d.falta.length ? `<p>Falta: <code>${esc(f(d.falta))}</code></p>` : ''}</div><details><summary>Ver tu solución paso a paso en esa base</summary><div class="cam"></div></details>`;
      const L = ejecutar(ed.value, base(c.esq, s)).pasos.map(p => ({ s: p.l })); caminar(res.querySelector('.cam'), L, base(c.esq, s));
    } catch (e) { if (!(e instanceof ErrorAR)) throw e; res.innerHTML = `<div class="vered no"><p><b>${e.linea !== undefined ? `Paso ${e.linea + 1}: ` : ''}</b>${esc(e.message)}</p></div>`; }
  };
}
function matriz(el) {
  const art = ['a', 'b', 'c', 'd'], conj = ['a', 'b'], cli = ['Ana', 'Beto', 'Caro', 'Dani'], m = [[1, 1, 0, 0], [1, 1, 1, 0], [1, 0, 0, 0], [0, 0, 1, 1]];
  const pin = () => { el.innerHTML = `<div class="tw"><table class="matriz"><tr><th>Cliente</th>${art.map(a => `<th class="${conj.includes(a) ? 'in' : ''}">${a}${conj.includes(a) ? ' (MMM)' : ''}</th>`).join('')}<th>÷ MMM</th><th>¿Fuera?</th><th>Resultado</th></tr>${cli.map((c, i) => { const t = m[i][0] && m[i][1], f = m[i][2] || m[i][3], S = (v, b) => `<td class="${b ? 'si2' : 'no2'}">${v ? 'sí' : 'no'}</td>`; return `<tr><td>${c}</td>${art.map((a, j) => `<td><button aria-pressed="${!!m[i][j]}" aria-label="${c} compró ${a}" data-p="${i}${j}">${m[i][j] ? '✓' : ''}</button></td>`).join('')}${S(t, t)}${S(f, !f)}${S(t && !f, t && !f)}</tr>`; }).join('')}</table></div>`; el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const [i, j] = b.dataset.p; m[i][j] ^= 1; pin(); el.querySelector(`[data-p="${i}${j}"]`).focus(); }); }; pin();
}
function operadores(el) {
  const B = Object.fromEntries(Object.entries(MINI.opera).map(([t, d]) => [t, rel(d.at, d.f, t)])); let k = 0;
  el.innerHTML = `<div class="fila" role="group" aria-label="Operadores" style="margin-bottom:14px">${OPERA.map((o, i) => `<button class="btn" data-k="${i}"><b style="font-family:var(--mono)">${o.y}</b> ${o.n}</button>`).join('')}</div><div class="o"></div>`;
  const pin = () => { const o = OPERA[k], R = ejecutar(o.s, B); el.querySelectorAll('[data-k]').forEach((b, i) => { b.classList.toggle('si', i === k); b.setAttribute('aria-pressed', i === k); }); el.querySelector('.o').innerHTML = `<p>${o.x}</p><div class="dos">${o.u.map(t => tablaRel(B[t], t)).join('')}</div><code class="ar">${esc(o.s)}</code>${tablaRel(R.res, 'Da:')}`; };
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { k = +b.dataset.k; pin(); }); pin();
}
function problemas(el) { let k = 0; const pin = () => { const p = PROBLEMAS[k]; el.innerHTML = `<div class="fila" style="margin-bottom:14px">${PROBLEMAS.map((q, i) => `<button class="btn ${i === k ? 'si' : ''}" data-k="${i}" aria-pressed="${i === k}">${q.n}</button>`).join('')}</div><p>${p.d}</p><div class="tw"><table class="plt"><tr><th>#</th><th>T1</th><th>T2</th><th>${p.v}</th></tr>${p.f.map((f, i) => `<tr><td>${i + 1}</td>${f.map((c, j) => `<td class="${c && j < 2 ? 'tx' + (j + 1) : j === 2 ? 'nt' : ''}">${c}</td>`).join('')}</tr>`).join('')}</table></div><p class="ojo"><b>Qué salió mal.</b> ${p.m}</p>`; el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { k = +b.dataset.k; pin(); }); }; pin(); }

const W = {
  arbol: (e, k) => verArbol(e, ARBOLES[k]), hero: e => verArbol(e, ARBOLES.hero, true), arbolquieto: (e, k) => arbolQuieto(e, ARBOLES[k]), libre: arbolLibre,
  ext: verExt, extini: (e, k) => { e.innerHTML = '<div class="esc"></div>' + claves(k); pintaExt(e.firstChild, estExt(k), null); }, doble: verDoble,
  tx: (e, k, m) => constructor(e, k, m), txs: (e, k) => e.innerHTML = txsTexto(TXS[k].t) + (TXS[k].ini ? `<p>Valores iniciales: ${nomBD(TXS[k].ini)}.</p>` : ''),
  bita: verBita, bitaini: (e, k) => { const D = BITA[k], tx = D.t.map(T.leerTx); e.innerHTML = tablaTx(tx, T.correr(tx, [...D.o].map(Number), {}).pasos, false) + `<p>Valores iniciales: ${nomBD(D.ini)}. FALLO después del último paso.</p>`; }, inter: verInter,
  lab: laboratorio, sol: (e, id) => caminar(e, CONSULTAS[id].sol, base(CONSULTAS[id].esq, semilla(id))), mini: (e, k) => caminar(e, MINI[k].p, Object.fromEntries(Object.entries(MINI[k].t).map(([t, d]) => [t, rel(d.at, d.f, t)])), Object.keys(MINI[k].t)), matriz, operadores, problemas
};
export function montar(raiz) { raiz.querySelectorAll('[data-w]').forEach(e => { const [t, ...a] = e.dataset.w.split(':'); e.removeAttribute('data-w'); W[t](e, ...a); }); }
