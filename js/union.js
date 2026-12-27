// Une el avance de dos aparatos. La usan la página y el servidor.
// Cada dato lleva la hora de su último cambio en `ts`: gana el más nuevo, también si el cambio fue borrar.
const LEC = /^[a-z]\d{1,2}$/, MAL = /^[a-z]\d{1,2}:\d{1,2}$/, EJ = /^(ar|f|tx|sim):[\w:-]{1,40}$/, MAX = 3000;
const num = (v, tope) => Number.isFinite(+v) ? Math.min(tope, Math.max(0, Math.floor(+v))) : 0;
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
export function limpiar(o, ahora = Date.now()) {
  o = obj(o); const r = { lec: {}, mal: {}, ej: {}, ts: {}, fecha: '', gen: num(o.gen, 9999) }, filas = (x, re) => Object.entries(obj(x)).filter(([k]) => re.test(k)).slice(0, MAX);
  for (const [k, v] of filas(o.lec, LEC)) if (v && typeof v === 'object') r.lec[k] = { n: num(v.n, 9), prox: num(v.prox, 1e14) };
  for (const [k, v] of filas(o.mal, MAL)) if (v) r.mal[k] = 1;
  for (const [k, v] of filas(o.ej, EJ)) if (v) r.ej[k] = num(v, 1e14) || 1;
  if (typeof o.fecha === 'string' && /^\d{4}-\d\d-\d\d$/.test(o.fecha)) r.fecha = o.fecha;
  for (const [k, v] of Object.entries(obj(o.ts)).slice(0, 2 * MAX)) { const s = k.slice(2), ok = k === 'f' || (k[1] === ':' && { l: LEC, m: MAL, e: EJ }[k[0]]?.test(s)); if (ok) r.ts[k] = num(v, ahora); }
  return r;
}
const CAMPO = { l: 'lec', m: 'mal', e: 'ej' };
export function plano(e) { const r = {}; for (const [p, c] of Object.entries(CAMPO)) for (const k of Object.keys(e[c] || {})) r[p + ':' + k] = JSON.stringify(e[c][k]); if (e.fecha) r.f = JSON.stringify(e.fecha); return r; }
export function unir(a, b) {
  const A = plano(a), B = plano(b), r = { lec: {}, mal: {}, ej: {}, ts: {}, fecha: '', gen: Math.max(a.gen || 0, b.gen || 0) }, ta = a.ts || {}, tb = b.ts || {};
  for (const k of new Set([...Object.keys(A), ...Object.keys(B), ...Object.keys(ta), ...Object.keys(tb)])) {
    const x = ta[k] || 0, y = tb[k] || 0; let v = x > y ? A[k] : y > x ? B[k] : [A[k], B[k]].filter(z => z !== undefined).sort().at(-1); // empate: lo que existe le gana a lo que falta
    if (x || y) r.ts[k] = Math.max(x, y); if (v === undefined) continue; v = JSON.parse(v); if (k === 'f') r.fecha = v; else r[CAMPO[k[0]]][k.slice(2)] = v;
  }
  return r;
}
export const canon = e => JSON.stringify([['lec', 'mal', 'ej', 'ts'].map(c => Object.entries(e[c] || {}).sort(([x], [y]) => x < y ? -1 : 1).map(([k, v]) => [k, v?.n === undefined ? v : [v.n, v.prox]])), e.fecha || '', e.gen || 0]);
