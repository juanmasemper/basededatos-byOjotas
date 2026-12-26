// Animaciones del reloj: arranque de la concentración, descanso y vuelta.
const T = {
  conc: { h: 'A concentrarse', p: '25 minutos con un solo tema. Dejá el celular lejos.', b: [['Empezar ya', 'cerrar']] },
  desc: { h: 'Descansá 5 minutos', p: 'Levantate, tomá agua y mirá algo lejos de la pantalla.', b: [['Saltear el descanso', 'seguir'], ['Cerrar', 'cerrar']] },
  fin: { h: 'Terminó el descanso', p: '¿Hacés otra vuelta de 25 minutos?', b: [['Sí, otra vuelta', 'seguir'], ['Por hoy no', 'cerrar']] }
};
let dlg = null, tm = null;
export function cerrar() { clearTimeout(tm); if (dlg) { const d = dlg; dlg = null; d.close(); d.remove(); } }
export function animar(tipo, alSeguir) {
  cerrar(); const t = T[tipo], d = dlg = document.createElement('dialog'); d.className = 'pausa ' + tipo; d.setAttribute('aria-labelledby', 'pausa-t');
  d.innerHTML = `<div class="esce" aria-hidden="true"><div class="aro"></div><svg viewBox="0 0 300 170"><path pathLength="1" d="M150 55C150 95 50 75 50 115"/><path pathLength="1" d="M150 55V115"/><path pathLength="1" d="M150 55C150 95 250 75 250 115"/></svg>${['30 60', '10 20', '30 40', '60 70'].map((x, i) => `<div class="bq b${i}"><i>${x}</i></div>`).join('')}</div>${tipo === 'desc' ? '<p class="resp" aria-hidden="true"><span>Inhalá</span><span>Exhalá</span></p>' : ''}<h2 id="pausa-t">${t.h}</h2><p>${t.p}</p>${tipo === 'desc' ? '<p class="pausa-r"></p>' : ''}<div class="fila">${t.b.map(([n, a], i) => `<button class="btn ${i ? '' : 'n'}" data-z="${a}">${n}</button>`).join('')}</div>`;
  document.body.append(d); d.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { cerrar(); if (b.dataset.z === 'seguir') alSeguir?.(); });
  d.oncancel = e => { e.preventDefault(); cerrar(); }; d.showModal(); if (tipo === 'conc') tm = setTimeout(cerrar, 4200);
}
export function restante(txt) { const e = dlg?.querySelector('.pausa-r'); if (e) e.textContent = txt; }
