const K = 'final-bd-v1';
let g = {}; try { g = JSON.parse(localStorage.getItem(K)) || {}; } catch { /* sin almacenamiento: sigue en memoria */ }
export const estado = Object.assign({ lec: {}, mal: {}, ej: {}, fecha: '', tres: false, adivinar: true }, g);
export function guardar() { try { localStorage.setItem(K, JSON.stringify(estado)); } catch { /* idem */ } }
export function reemplazar(o) { for (const k of Object.keys(estado)) delete estado[k]; Object.assign(estado, { lec: {}, mal: {}, ej: {}, fecha: '', tres: false, adivinar: true }, o); guardar(); }
export function marcarEj(id, v = true) { if (v) estado.ej[id] = Date.now(); else delete estado.ej[id]; guardar(); }
export const dia = 864e5, ESPERA = [1, 3, 7, 21];
export function aprender(id) { const a = estado.lec[id], n = a ? Math.min(a.n + 1, ESPERA.length - 1) : 0; estado.lec[id] = { n, prox: Date.now() + ESPERA[n] * dia }; guardar(); }
export function olvidar(id) { delete estado.lec[id]; guardar(); }
