import { limpiar, plano, unir, canon } from './union.js';
const K = 'final-bd-v1', NUEVO = () => ({ lec: {}, mal: {}, ej: {}, ts: {}, fecha: '', tres: false, adivinar: true });
let g = {}; try { g = JSON.parse(localStorage.getItem(K)) || {}; } catch { /* sin almacenamiento: sigue en memoria */ }
export const estado = Object.assign(NUEVO(), g);
let foto = plano(estado); const oyentes = []; export const alCambiar = f => oyentes.push(f);
const escribir = () => { try { localStorage.setItem(K, JSON.stringify(estado)); } catch { /* idem */ } };
export function guardar() { // anota la hora de cada dato que cambió, para poder unir avances
  const p = plano(estado), t = Date.now(); let hubo = false;
  for (const k of new Set([...Object.keys(p), ...Object.keys(foto)])) if (p[k] !== foto[k]) { estado.ts[k] = t; hubo = true; }
  foto = p; escribir(); if (hubo) oyentes.forEach(f => f());
}
export function reemplazar(o) { for (const k of Object.keys(estado)) delete estado[k]; Object.assign(estado, NUEVO(), o); foto = plano(estado); escribir(); }
export function incorporar(o) { // suma el avance de otro aparato; devuelve si cambió algo
  const u = unir(limpiar(estado), limpiar(o)), antes = canon(limpiar(estado)); if (canon(u) === antes) return false;
  Object.assign(estado, u); foto = plano(estado); escribir(); return true;
}
export function marcarEj(id, v = true) { if (v) estado.ej[id] = Date.now(); else delete estado.ej[id]; guardar(); }
export const dia = 864e5, ESPERA = [1, 3, 7, 21];
export function aprender(id) { const a = estado.lec[id], n = a ? Math.min(a.n + 1, ESPERA.length - 1) : 0; estado.lec[id] = { n, prox: Date.now() + ESPERA[n] * dia }; guardar(); }
export function olvidar(id) { delete estado.lec[id]; guardar(); }
