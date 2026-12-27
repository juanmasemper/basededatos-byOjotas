import { estado, guardar, reemplazar, marcarEj, aprender, olvidar, dia } from './estado.js'; import { limpiar } from './union.js';
import { conectado, conectar, desconectar, sincronizar, nuevaClave, enlace, esClave, estadoSync, alSincronizar } from './sync.js';
import { montar, esquema, esc } from './widgets.js';
import A from './contenido/algebra.js'; import TX from './contenido/transacciones.js'; import B from './contenido/arboles.js'; import D from './contenido/dispersion.js';
import { FINALES, TEMAS_F, ejercicio } from './contenido/finales.js'; import { CONSULTAS } from './contenido/consultas.js'; import { REALES, nueva } from './contenido/generador.js'; import MACHETE from './contenido/machete.js'; import { animar, restante } from './pausa.js';

const TEMAS = [
  { id: 'algebra', k: 'a', t: 'Álgebra relacional', d: 'Está en todos los finales. Casi siempre piden lo mismo.', L: A }, { id: 'transacciones', k: 't', t: 'Transacciones', d: 'También está en todos. Serializable es lo más pedido.', L: TX },
  { id: 'arboles', k: 'b', t: 'Árboles', d: 'Uno de los dos temas posibles del ejercicio 3.', L: B }, { id: 'dispersion', k: 'd', t: 'Dispersión', d: 'El otro tema posible del 3. Son solo tres lecciones.', L: D }];
const TODAS = TEMAS.flatMap(t => t.L.map(l => ({ ...l, tema: t }))), COL = { a: 'var(--a)', t: 'var(--t)', b: 'var(--b)', d: 'var(--d)' };
const app = document.getElementById('app'), $ = (s, r = app) => r.querySelector(s), $$ = (s, r = app) => [...r.querySelectorAll(s)];
const pct = L => { const t = L.reduce((s, l) => s + l.p, 0); return Math.floor(100 * L.reduce((s, l) => s + (estado.lec[l.id] ? l.p : 0), 0) / t); };
const barra = p => `<div class="barra" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="Avance"><i style="width:${p}%"></i></div>`;
const sig = () => TODAS.find(l => !estado.lec[l.id]);
const vencidas = () => TODAS.filter(l => estado.lec[l.id]?.prox <= Date.now());
const errores = () => Object.keys(estado.mal).map(k => { const [id, i] = k.split(':'), l = TODAS.find(x => x.id === id); return l?.q[i] ? { k, l, q: l.q[i] } : null; }).filter(Boolean);
const practica = f => f.ej.every((_, i) => estado.ej['f:' + f.id + ':' + i]);

/* ---------- cabecera y reloj de concentración ---------- */
let reloj = null;
function cabecera() {
  const h = location.hash || '#/', on = p => h.startsWith(p) ? 'aria-current="page"' : '', n = errores().length + vencidas().length;
  document.getElementById('cab').innerHTML = `<div class="anc"><a class="marca" href="#/"><img src="icono.svg" alt=""><span>Final de BD</span></a><nav aria-label="Secciones"><a href="#/" ${h === '#/' || h.startsWith('#/leccion') ? 'aria-current="page"' : ''}>Estudiar</a><a href="#/practica" ${on('#/practica')}>Práctica</a><a href="#/finales" ${on('#/final')}>Finales</a><a href="#/repaso" ${on('#/repaso')}>Repaso${n ? ` (${n})` : ''}</a><a href="#/machete" ${on('#/machete')}>Machete</a></nav><button class="btn reloj ${reloj ? 'on' : ''}" title="25 minutos de estudio, 5 de descanso">${textoReloj()}</button><span class="pct" title="Lecciones aprendidas, según su peso en el final">${pct(TODAS)} %</span></div>`;
  document.querySelector('.reloj').onclick = () => { if (reloj) { clearInterval(reloj.t); reloj = null; } else return concentrar(); cabecera(); };
}
const textoReloj = () => { if (!reloj) return 'Concentrarme'; const s = Math.max(0, Math.round((reloj.fin - Date.now()) / 1000)); return `${reloj.pausa ? 'Descanso ' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function concentrar() { arranca(25, false); cabecera(); document.title = 'Concentración · Final de Bases de Datos'; document.querySelector('.reloj').focus(); animar('conc'); }
function arranca(min, pausa) { if (reloj) clearInterval(reloj.t); reloj = { fin: Date.now() + min * 6e4, pausa, t: setInterval(() => { if (Date.now() >= reloj.fin) { const p = !reloj.pausa; if (p) arranca(5, true); else { clearInterval(reloj.t); reloj = null; } cabecera(); animar(p ? 'desc' : 'fin', concentrar); restante(textoReloj().replace('Descanso ', '')); document.title = p ? 'Descansá 5 minutos' : 'Terminó el descanso'; return; } const b = document.querySelector('.reloj'); if (b) b.textContent = textoReloj(); if (reloj.pausa) restante(textoReloj().replace('Descanso ', '')); }, 1000) }; }

/* ---------- pantallas ---------- */
function plan() {
  const faltan = TODAS.filter(l => !estado.lec[l.id]); if (!estado.fecha) return '<p>Poné la fecha y te digo cuántas lecciones hacer por día.</p>';
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0); const d = Math.round((new Date(estado.fecha + 'T00:00') - hoy) / dia);
  if (d < 0) return '<p>Esa fecha ya pasó. Poné la próxima.</p>'; if (d === 0) return '<p><b>Es hoy.</b> Leé el machete, hacé una consulta de "únicamente todos" y andá con calma a rendir.</p>';
  const est = Math.max(1, d - Math.max(1, Math.round(d * .35))), pd = Math.ceil(faltan.length / est), hoyL = faltan.slice(0, pd), min = hoyL.reduce((s, l) => s + l.m, 0);
  if (!faltan.length) return `<p><b>Faltan ${d} ${d === 1 ? 'día' : 'días'} y ya viste todo.</b> Hacé un final por día y repasá los errores.</p>`;
  return `<p><b>${d === 1 ? 'Falta 1 día' : `Faltan ${d} días`}.</b> Con ${pd} ${pd === 1 ? 'lección' : 'lecciones'} por día terminás en ${Math.ceil(faltan.length / pd)} ${Math.ceil(faltan.length / pd) === 1 ? 'día' : 'días'}${d > 1 ? ' y el resto queda para practicar finales' : ''}.${d < faltan.length / 4 ? ' Es poco tiempo: priorizá álgebra y transacciones, que salen siempre.' : ''}</p><p><b>Para hoy</b> (unos ${min} minutos):</p><ol>${hoyL.map(l => `<li><a href="#/leccion/${l.id}">${l.t}</a></li>`).join('')}</ol>`;
}
function inicio() {
  const s = sig(), p = pct(TODAS), hechos = FINALES.filter(practica).length;
  app.innerHTML = `<section class="hero"><div class="anc"><div><h1>Aprobá el final de Bases de Datos</h1><p>${s ? p ? 'Seguí donde quedaste. Una lección por vez.' : 'Cuatro temas, 23 lecciones cortas y los finales de 2024 a 2026.' : 'Ya viste todas las lecciones. Ahora, finales.'}</p><a class="btn n g" href="${s ? '#/leccion/' + s.id : '#/finales'}">${s ? (p ? 'Seguir: ' : 'Empezar: ') + s.t : 'Practicar finales'}</a><div class="avance"><b>${p} %</b>${barra(p)}</div></div><div data-w="hero"></div></div></section>
  <section class="franja anc"><h2>Qué tomaron en los últimos 9 finales</h2><p style="margin-top:10px">Siempre son tres ejercicios: álgebra, transacciones, y árboles <b>o</b> dispersión. Dispersión salió en dos de los últimos cuatro, así que conviene verla.</p><div class="mapa"><span></span>${[...FINALES].reverse().map(f => `<span class="f"><a href="#/final/${f.id}">${f.c}</a></span>`).join('')}${TEMAS.map(t => `<span class="n">${t.t.replace(' relacional', '')}</span>${[...FINALES].reverse().map(f => { const y = f.ej.some(e => e.k === t.k); return `<span class="cel ${y ? 'on' : ''}" ${y ? `style="background:${COL[t.k]}"` : ''}><span class="sr">${y ? 'sí' : 'no'}</span></span>`; }).join('')}`).join('')}</div></section>
  <section class="franja anc" style="padding-top:0"><h2>Los cuatro temas</h2><div class="temas">${TEMAS.map(t => `<article class="tema" id="${t.id}"><header style="background:${COL[t.k]}"><h3>${t.t}</h3><p>${t.d}</p><div class="fila" style="flex-wrap:nowrap">${barra(pct(t.L))}<b>${pct(t.L)} %</b></div></header><ol>${t.L.map(l => `<li><a href="#/leccion/${l.id}"><span class="tic ${estado.lec[l.id] ? 'ok' : ''}">${estado.lec[l.id] ? '✓' : ''}</span><span>${l.t}${estado.lec[l.id] ? '<span class="sr"> (aprendida)</span>' : ''}<small>${l.r}. ${l.m} min</small></span></a></li>`).join('')}</ol></article>`).join('')}</div></section>
  <section class="franja anc" style="padding-top:0"><div class="plan"><div><h2>Tu plan</h2><p style="margin-top:12px"><label for="fecha">¿Cuándo rendís?</label></p><input type="date" id="fecha" value="${esc(estado.fecha)}"><p class="chico" style="margin-top:14px">Finales practicados: ${hechos} de ${FINALES.length}.</p><p><a href="#/sync">${conectado() ? 'Sincronización activada' : 'Ver el mismo avance en la compu y el celu'}</a></p></div><div class="blq" id="plan">${plan()}</div></div></section>`;
  $('#fecha').onchange = e => { estado.fecha = e.target.value; guardar(); $('#plan').innerHTML = plan(); };
}
function preguntas(cont, Q, alResp) {
  cont.innerHTML = Q.map((x, i) => `<div class="preg" data-i="${i}"><p>${x.q.p}</p><div class="ops">${x.q.o.map((o, j) => `<button class="btn" data-j="${j}">${o}</button>`).join('')}</div><div aria-live="polite"></div></div>`).join('');
  $$('.preg', cont).forEach(d => { const x = Q[d.dataset.i]; $$('.ops button', d).forEach(b => b.onclick = () => { const ok = +b.dataset.j === x.q.r; $$('.ops button', d).forEach((c, j) => { c.disabled = true; c.style.opacity = 1; if (j === x.q.r) c.classList.add('ok'); }); if (!ok) b.classList.add('no'); d.lastChild.innerHTML = `<p class="dev ${ok ? '' : 'no'}"><b>${ok ? 'Bien.' : 'No.'}</b> ${x.q.e}</p>`; if (ok) delete estado.mal[x.k]; else estado.mal[x.k] = 1; guardar(); alResp?.(ok); }); });
}
function leccion(id) {
  const l = TODAS.find(x => x.id === id); if (!l) return inicio(); const n = l.s.length + 1; let i = 0;
  app.innerHTML = `<div class="cabeza" style="background:${COL[l.tema.k]}"><div class="lec" style="padding-block:0"><a href="#/">${l.tema.t}</a><h1>${l.t}</h1><p>${l.r}</p></div></div><div class="lec"><div class="puntos">${[...Array(n)].map((_, j) => `<button data-p="${j}" aria-label="Parte ${j + 1} de ${n}"></button>`).join('')}</div><div class="pan"></div><div class="fin"><button class="btn" data-a="ant">← Volver</button><button class="btn p g" data-a="sig">Seguir</button></div></div>`;
  const pan = $('.pan');
  const ir = (k, sube = true) => {
    i = k; $$('[data-p]').forEach((b, j) => { b.classList.toggle('v', j < i); j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    $('[data-a=ant]').style.visibility = i ? 'visible' : 'hidden'; const s = $('[data-a=sig]'); s.style.display = i === n - 1 ? 'none' : ''; s.textContent = i === n - 2 ? 'A las preguntas' : 'Seguir';
    if (i < n - 1) { pan.innerHTML = `<section class="blq"><h2 tabindex="-1">${l.s[i].h}</h2>${l.s[i].b}</section>`; montar(pan); }
    else { pan.innerHTML = `<section class="blq"><h2 tabindex="-1">Comprobalo</h2><div class="qs"></div></section><div class="fi"></div>`; preguntas($('.qs'), l.q.map((q, j) => ({ q, k: l.id + ':' + j }))); cierre(); }
    if (sube) { scrollTo(0, Math.max(0, $('.puntos').getBoundingClientRect().top + scrollY - 80)); pan.querySelector('h2').focus({ preventScroll: true }); }
  };
  const cierre = () => { const ok = estado.lec[l.id], s = sig(); $('.fi').innerHTML = ok ? `<div class="logro"><h2>Lección aprendida</h2><p>Vas ${pct(TODAS)} % del total. Te la voy a volver a mostrar en Repaso para que no se te olvide.</p><div class="fila">${s ? `<a class="btn n" href="#/leccion/${s.id}">Siguiente: ${s.t}</a>` : '<a class="btn n" href="#/finales">Practicar finales</a>'}<button class="btn" data-a="no">Desmarcar</button></div></div>` : `<div class="blq"><p>¿La podrías explicar sin mirar? Entonces marcala.</p><button class="btn p g" data-a="ya">Ya lo aprendí</button></div>`;
    const y = $('[data-a=ya]'), no = $('[data-a=no]'); if (y) y.onclick = () => { aprender(l.id); cabecera(); cierre(); }; if (no) no.onclick = () => { olvidar(l.id); cabecera(); cierre(); }; };
  $$('[data-p]').forEach(b => b.onclick = () => ir(+b.dataset.p)); $('[data-a=ant]').onclick = () => ir(i - 1); $('[data-a=sig]').onclick = () => ir(i + 1); ir(0, false);
}
function practicaAR(id) {
  const reales = REALES.filter(x => !estado.ej['ar:' + x]), n = estado.gen || 0; id = id && (CONSULTAS[id] || /^g\d{1,4}$/.test(id)) ? id : reales[0] || 'g' + n; if (id[0] === 'g') nueva(+id.slice(1));
  const c = CONSULTAS[id], real = REALES.includes(id), f = real && FINALES.find(f => f.ej[0].q.includes(id)), le = TODAS.find(l => l.id === c.patron), hechas = REALES.length - reales.length;
  app.innerHTML = `<div class="cabeza" style="background:var(--a)"><div class="lec" style="padding-block:0"><h1>Práctica de álgebra</h1><p>${hechas < REALES.length ? `Primero, las consultas de los finales: llevás ${hechas} de ${REALES.length}. Después aparecen nuevas del mismo estilo.` : `Ya hiciste las ${REALES.length} de los finales. Ahora van nuevas, con los mismos esquemas y el mismo estilo.`}</p></div></div><div class="lec"><div class="fila" style="margin-bottom:16px"><label for="cual">Consulta</label><select id="cual">${real ? '' : `<option value="${id}" selected>Nueva ${+id.slice(1) + 1}</option>`}${REALES.map(x => `<option value="${x}" ${x === id ? 'selected' : ''}>${FINALES.find(f => f.ej[0].q.includes(x)).f}, ${x.at(-1)}${estado.ej['ar:' + x] ? ' ✓' : ''}</option>`).join('')}</select><button class="btn" data-a="nu">Dame una nueva</button></div><section class="blq"><p class="chico">${real ? `Final del ${f.f}` : 'Enunciado nuevo, armado con el estilo de los finales. No es de un examen.'}</p><div data-w="lab:${id}"></div></section><div class="fin"><details><summary>¿Qué patrón es?</summary><p>Se resuelve con <a href="#/leccion/${le.id}">${le.t}</a>.</p></details><div class="fila"><button class="btn" data-a="papel">La hice en papel</button><button class="btn p" data-a="otra">Otra</button></div></div></div>`;
  montar(app); const ir = x => location.hash = '#/practica/' + x;
  const nuevaId = () => { estado.gen = (id[0] === 'g' ? Math.max(n, +id.slice(1) + 1) : n); guardar(); return 'g' + estado.gen; };
  $('#cual').onchange = e => ir(e.target.value); $('[data-a=nu]').onclick = () => ir(nuevaId());
  const otra = () => { const q = REALES.filter(x => !estado.ej['ar:' + x] && x !== id), k = q.find(x => REALES.indexOf(x) > REALES.indexOf(id)) || q[0]; ir(real && k ? k : id[0] === 'g' && !k ? nuevaId() : k || nuevaId()); };
  $('[data-a=otra]').onclick = otra; $('[data-a=papel]').onclick = () => { marcarEj('ar:' + id); otra(); };
}
function finales() {
  app.innerHTML = `<div class="anc franja"><h1>Finales 2024 a 2026</h1><p style="margin-top:12px">Hacelos en papel, como en el examen, y después compará. El más nuevo dejalo para el final.</p><p><a class="btn p" href="#/simulacro">Armar un simulacro nuevo</a></p><div class="lista">${FINALES.map(f => { const h = f.ej.filter((_, i) => estado.ej['f:' + f.id + ':' + i]).length; return `<a class="fin1" href="#/final/${f.id}"><h3>${f.f}</h3><div class="fila">${f.ej.map(e => `<span class="eti c${e.k}">${TEMAS_F[e.k]}</span>`).join('')}</div><span class="chico">${h ? `${h} de 3 ejercicios hechos` : 'Sin empezar'}</span></a>`; }).join('')}</div><p class="chico">Dejé afuera los exámenes con normalización y modelado, que corresponden al otro plan.</p></div>`;
}
function bloqueEj(e, i, clave) {
  const alg = e.k === 'a';
  return `<section class="blq" data-e="${i}"><h2>${i + 1}. <span class="eti c${e.k}" style="font-size:.8em">${TEMAS_F[e.k]}</span></h2>${e.repite ? '<p class="chico">Este ejercicio se repitió igual en otro final.</p>' : ''}${alg ? esquema(CONSULTAS[e.q[0]].esq) + `<ol type="a">${e.q.map(q => `<li>${CONSULTAS[q].pide}</li>`).join('')}</ol>` : e.e}<details class="solu"><summary>Ver la resolución</summary><div></div></details><fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700">Antes de darlo por hecho, revisá</legend>${(alg ? ['Dividendo con dos columnas justas', 'Resté los de afuera si decía "únicamente"', 'Renombré el valor de referencia', 'La π final muestra lo pedido'] : e.ch).map(c => `<label class="chk"><input type="checkbox">${c}</label>`).join('')}</fieldset><button class="btn ${estado.ej[clave] ? 'si' : ''}" data-h="${clave}">${estado.ej[clave] ? '✓ Hecho' : 'Marcar como hecho'}</button></section>`;
}
function activar(E) {
  montar(app); $$('.solu').forEach((d, i) => d.ontoggle = () => { const c = d.lastElementChild; if (d.open && !c.innerHTML) { const e = E[i]; c.innerHTML = e.k === 'a' ? e.q.map((q, j) => `<h3 style="margin:14px 0">${'ab'[j]})</h3>${CONSULTAS[q].nota ? `<p>${CONSULTAS[q].nota}</p>` : ''}<div data-w="sol:${q}"></div><p><a href="#/practica/${q}">Escribirla y corregirla</a></p>`).join('') : e.s; montar(c); } });
  $$('[data-h]').forEach(b => b.onclick = () => { const v = !estado.ej[b.dataset.h]; marcarEj(b.dataset.h, v); b.textContent = v ? '✓ Hecho' : 'Marcar como hecho'; b.classList.toggle('si', v); });
}
function final(id) {
  const f = FINALES.find(x => x.id === id); if (!f) return finales(); const E = f.ej.map((_, i) => ejercicio(f, i));
  app.innerHTML = `<div class="lec"><p><a href="#/finales">Todos los finales</a></p><h1 style="margin-bottom:18px">${f.f}</h1>${f.n ? `<p class="ojo"><b>Aclaración.</b> ${f.n}</p>` : ''}${E.map((e, i) => bloqueEj(e, i, `f:${f.id}:${i}`)).join('')}</div>`; activar(E);
}
function simulacro() {
  const de = a => a[Math.floor(Math.random() * a.length)], ini = Date.now(), k = Math.floor(Math.random() * 300); let a, b, i = k; do a = nueva(i++); while (CONSULTAS[a].patron !== 'a3'); do b = nueva(i++); while (CONSULTAS[b].patron === 'a3' || CONSULTAS[b].esq !== CONSULTAS[a].esq);
  const banco = t => FINALES.flatMap(f => f.ej.map((_, i) => ejercicio(f, i))).filter(e => e.k === t && !e.repite); const E = [{ k: 'a', q: [a, b] }, de(banco('t')), de(banco(Math.random() < .6 ? 'b' : 'd'))];
  app.innerHTML = `<div class="lec"><h1>Simulacro</h1><p style="margin-top:12px">Álgebra con enunciados nuevos y ejercicios 2 y 3 sacados al azar de los finales. Hacelo en papel, sin mirar nada, y recién después abrí las resoluciones.</p><p><b class="tr">Empezaste recién.</b></p>${E.map((e, i) => bloqueEj(e, i, 'sim:' + i)).join('')}<button class="btn p" data-a="otro">Armar otro</button></div>`;
  $$('[data-h]').forEach(b => b.remove()); activar(E); $('[data-a=otro]').onclick = () => { simulacro(); scrollTo(0, 0); };
  const t = setInterval(() => { const e = $('.tr'); if (!e || !location.hash.startsWith('#/simulacro')) return clearInterval(t); e.textContent = `Llevás ${Math.floor((Date.now() - ini) / 6e4)} minutos.`; }, 3e4);
}
function repaso() {
  const E = errores(), V = vencidas();
  app.innerHTML = `<div class="lec"><h1>Repaso</h1><p style="margin-top:12px">Las preguntas que fallaste vuelven acá hasta que las respondas bien.</p>${E.length ? '<section class="blq"><h2>Para corregir</h2><div class="qs"></div></section>' : `<section class="blq"><h2>Sin errores pendientes</h2><p>${Object.keys(estado.lec).length ? 'No te quedó ninguna pregunta mal.' : 'Cuando falles una pregunta en una lección, aparece acá.'}</p></section>`}${V.length ? `<section class="blq"><h2>Refrescá estas lecciones</h2><p>Pasaron unos días desde que las aprendiste.</p><ul>${V.map(l => `<li><a href="#/leccion/${l.id}">${l.t}</a> <button class="btn" data-v="${l.id}">Todavía la sé</button></li>`).join('')}</ul></section>` : ''}
  <section class="blq"><h2>Laboratorio de árboles</h2><p>Probá cualquier inserción o eliminación.</p><div data-w="libre"></div></section><section class="blq"><h2>Tu avance en otros aparatos</h2><p>${conectado() ? 'La sincronización está activada en este aparato.' : 'Conectá la compu y el celu para ver el mismo avance en los dos.'}</p><p><a class="btn p" href="#/sync">${conectado() ? 'Ver sincronización' : 'Sincronizar'}</a></p><details><summary>Copia de respaldo y empezar de cero</summary><p>Copiá el código y guardalo donde quieras. Cargarlo reemplaza el avance de este aparato.</p><textarea id="cod" aria-label="Código de avance" style="width:100%;height:80px" class="ar"></textarea><div class="fila"><button class="btn" data-a="cop">Copiar mi código</button><button class="btn" data-a="car">Cargar el código pegado</button><button class="btn" data-a="cero">Empezar de cero</button></div><p class="ms" aria-live="polite"></p></details></section></div>`;
  if (E.length) preguntas($('.qs'), E, cabecera); montar(app); $$('[data-v]').forEach(b => b.onclick = () => { aprender(b.dataset.v); cabecera(); repaso(); });
  const cod = $('#cod'), ms = t => $('.ms').textContent = t; $('[data-a=cop]').onclick = async () => { cod.value = JSON.stringify(estado); cod.select(); try { await navigator.clipboard.writeText(cod.value); ms('Copiado.'); } catch { ms('Seleccioné el texto: copialo con Ctrl + C.'); } };
  $('[data-a=car]').onclick = () => { try { const o = JSON.parse(cod.value); if (!o || typeof o.lec !== 'object' || !o.lec || typeof o.ej !== 'object' || !o.ej) throw 0; desconectar(); reemplazar(limpiar(o)); cabecera(); ms('Listo, cargué tu avance. Si sincronizabas, volvé a conectar este aparato.'); } catch { ms('Ese código no es válido. Copialo entero desde el otro dispositivo.'); } };
  $('[data-a=cero]').onclick = e => { if (e.target.dataset.s) { desconectar(); reemplazar({}); cabecera(); repaso(); } else { e.target.dataset.s = 1; e.target.textContent = 'Sí, borrar el avance de este aparato'; } };
}
function sync(clave) {
  const esc = esClave(clave) ? clave : null; if (esc) history.replaceState(null, '', '#/sync'); // la clave no queda a la vista en la dirección
  const pinta = () => {
    if (esc && !sync.ok) app.innerHTML = `<div class="lec"><h1>Conectar este aparato</h1><section class="blq" style="margin-top:20px"><p>Se va a unir el avance de este aparato con el del otro. Las lecciones que aprendiste en cada uno se suman.</p><p class="ojo"><b>Solo si el link es tuyo.</b> Quien te lo pasó va a ver y poder cambiar tu avance.</p><button class="btn p g" data-a="con">Conectar</button><p class="ms" aria-live="polite" style="margin-top:14px"></p></section></div>`;
    else if (!conectado()) app.innerHTML = `<div class="lec"><h1>Sincronizar tu avance</h1><section class="blq" style="margin-top:20px"><p class="idea">Lo que marques en la compu aparece en el celu, y al revés.</p><ol><li>Activalo acá, en el aparato donde tenés tu avance.</li><li>Escaneá el código QR con la cámara del celu.</li><li>Tocá Conectar en el celu. Listo, es una sola vez.</li></ol><p>No hace falta usuario ni contraseña. Se guardan tu avance, tus errores y la fecha del final. No se guarda tu nombre ni tu mail.</p><button class="btn p g" data-a="act">Activar sincronización</button></section></div>`;
    else { app.innerHTML = `<div class="lec"><h1>Sincronización activada</h1><section class="blq" style="margin-top:20px"><p class="sy" aria-live="polite">${estadoSync()}</p><button class="btn" data-a="ya">Sincronizar ahora</button></section><section class="blq"><h2>Conectar otro aparato</h2><p>Escaneá este código con la cámara del celu, o abrí el link en el otro aparato.</p><div class="qr"></div><div class="fila"><button class="btn p" data-a="link">Copiar el link</button></div><p class="ms" aria-live="polite" style="margin-top:14px"></p><p class="ojo"><b>No lo compartas.</b> Cualquiera que tenga este link puede ver y cambiar tu avance.</p></section><section class="blq"><h2>Desconectar</h2><p>Tu avance queda guardado en este aparato, pero deja de sincronizarse.</p><button class="btn" data-a="des">Desconectar este aparato</button></section></div>`;
      import('./externos/qrcode.js').then(({ default: qr }) => { const q = qr(0, 'M'), e = $('.qr'); if (!e || !conectado()) return; q.addData(enlace()); q.make(); e.innerHTML = q.createSvgTag({ cellSize: 6, margin: 24, scalable: true, alt: { text: 'Código QR para conectar otro aparato' } }); }).catch(() => {}); }
    const a = (n, f) => { const b = $(`[data-a=${n}]`); if (b) b.onclick = () => f(b); };
    a('con', async b => { b.disabled = true; $('.ms').textContent = 'Conectando…'; await conectar(esc); sync.ok = true; cabecera(); pinta(); });
    a('act', async b => { b.disabled = true; b.textContent = 'Activando…'; await conectar(nuevaClave()); pinta(); }); a('ya', async b => { b.disabled = true; await sincronizar(); b.disabled = false; });
    a('link', async () => { try { await navigator.clipboard.writeText(enlace()); $('.ms').textContent = 'Copiado. Pegalo solo en un chat con vos.'; } catch { $('.ms').textContent = enlace(); } }); a('des', () => { desconectar(); pinta(); });
  };
  sync.ok = false; pinta();
}
alSincronizar(cambio => { const e = $('.sy'); if (e) e.textContent = estadoSync(); if (!cambio) return; cabecera(); const p = (location.hash || '#/').split('/')[1]; if ((!p || p === 'finales') && document.activeElement?.id !== 'fecha') { const y = scrollY; ruta(); scrollTo(0, y); } });
function machete() { app.innerHTML = `<div class="anc franja"><h1>Machete</h1><p style="margin-top:12px">Todo lo que tenés que recordar, para leer la noche anterior.</p><p><button class="btn" data-a="imp">Imprimir</button></p><div class="mch">${MACHETE}</div></div>`; $('[data-a=imp]').onclick = () => print(); }
function ruta() {
  const [, p, x] = (location.hash || '#/').split('/'); cabecera(); app.innerHTML = '';
  ({ leccion: () => leccion(x), practica: () => practicaAR(x), finales, final: () => final(x), sync: () => sync(x), simulacro, repaso, machete }[p] || inicio)(); montar(app); scrollTo(0, 0);
  document.title = ($('h1')?.textContent || 'Estudiar') + ' · Final de Bases de Datos';
}
document.getElementById('pie').innerHTML = '<div class="anc">Material de estudio hecho a partir de finales y apuntes. No es una página oficial de la cátedra.</div>';
addEventListener('hashchange', ruta); ruta(); sincronizar();
