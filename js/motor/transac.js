// Planificaciones, conflictos, grafo de precedencia, valores y bitácora.
export function leerTx(s) {
  return s.split(';').map(o => o.trim()).filter(Boolean).map(o => {
    const m = o.match(/^([rw])\((\w+)\)$/i);
    if (m) return { t: m[1].toLowerCase(), x: m[2].toUpperCase(), s: (m[1].toLowerCase() === 'r' ? 'Read' : 'Write') + `(${m[2].toUpperCase()})` };
    if (/^commit$/i.test(o)) return { t: 'commit', s: 'COMMIT' };
    if (/^\s*nada/i.test(o)) return { t: 'n', s: '' };
    const a = o.match(/^(\w+)\s*:=\s*(.+)$/);
    return { t: 'c', x: a[1].toUpperCase(), e: a[2], s: `${a[1].toUpperCase()} := ${a[2]}` };
  });
}
function calc(expr, v) {
  const tk = expr.match(/\d+|[A-Za-z]\w*|[-+*/()]/g); let i = 0;
  const at = () => { const t = tk[i++]; if (t === '(') { const r = su(); i++; return r; } return /^\d/.test(t) ? +t : v[t.toUpperCase()]; };
  const pr = () => { let a = at(); while (tk[i] === '*' || tk[i] === '/') a = tk[i++] === '*' ? a * at() : a / at(); return a; };
  const su = () => { let a = pr(); while (tk[i] === '+' || tk[i] === '-') a = tk[i++] === '+' ? a + pr() : a - pr(); return a; };
  return su();
}
export function correr(txs, orden, ini = {}) {
  const bd = { ...ini }, loc = txs.map(() => ({})), pos = txs.map(() => 0), pasos = [];
  const conValores = Object.keys(ini).length > 0;
  for (const i of orden) {
    const o = txs[i][pos[i]++]; let nota = '';
    if (o.t === 'r') { loc[i][o.x] = bd[o.x]; nota = `lee ${o.x} = ${bd[o.x]}`; }
    if (o.t === 'c') { loc[i][o.x] = calc(o.e, loc[i]); nota = `${o.x} local = ${loc[i][o.x]}`; }
    if (o.t === 'w') { const viejo = bd[o.x]; bd[o.x] = loc[i][o.x]; nota = `${o.x} = ${bd[o.x]} en la BD`; pasos.push({ i, o, nota: conValores ? nota : '', bd: { ...bd }, viejo, nuevo: bd[o.x] }); continue; }
    pasos.push({ i, o, nota: conValores ? nota : '', bd: { ...bd } });
  }
  return { pasos, bd };
}
export function conflictos(txs, orden) {
  const pos = txs.map(() => 0), h = [], arcos = [];
  orden.forEach((i, p) => {
    const o = txs[i][pos[i]++];
    if (o.t !== 'r' && o.t !== 'w') return;
    for (const a of h) if (a.i !== i && a.o.x === o.x && (a.o.t === 'w' || o.t === 'w'))
      arcos.push({ de: a.i, a: i, x: o.x, porque: `T${a.i + 1} ${a.o.s} (paso ${a.p + 1}) antes que T${i + 1} ${o.s} (paso ${p + 1})` });
    h.push({ i, o, p });
  });
  return arcos;
}
export const aristas = arcos => [...new Set(arcos.map(a => a.de + '>' + a.a))].map(s => s.split('>').map(Number));
export function ciclo(n, ar) {
  for (let s = 0; s < n; s++) { // ciclo más corto que pasa por s
    const cola = [[s]], visto = new Set();
    while (cola.length) { const c = cola.shift();
      for (const [a, b] of ar) if (a === c.at(-1)) { if (b === s) return [...c, s]; if (!visto.has(b)) { visto.add(b); cola.push([...c, b]); } } }
  }
  return null;
}
export function permutaciones(a) { return a.length < 2 ? [a] : a.flatMap((x, i) => permutaciones([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])); }
export const series = (n, ar) => permutaciones([...Array(n).keys()]).filter(p => ar.every(([a, b]) => p.indexOf(a) < p.indexOf(b)));
export const ordenSerie = (txs, p) => p.flatMap(i => txs[i].map(() => i));
export const enBloque = (txs, orden) => txs.map((_, i) => i).filter(i => orden.lastIndexOf(i) - orden.indexOf(i) + 1 === txs[i].length);
export const nombres = p => p.map(i => 'T' + (i + 1)).join(', ');
export function bitacora(txs, orden, ini) {
  const { pasos } = correr(txs, orden, ini), log = [], emp = new Set(), conf = new Set();
  const disco = { ...ini };
  for (const p of pasos) {
    const T = 'T' + (p.i + 1);
    if (!emp.has(p.i)) { emp.add(p.i); log.push({ s: `<${T} comienza>`, i: p.i }); }
    if (p.o.t === 'w') { log.push({ s: `<${T}, ${p.o.x}, ${p.viejo ?? '—'}, ${p.nuevo}>`, i: p.i, w: p }); disco[p.o.x] = p.nuevo; }
    if (p.o.t === 'commit') { conf.add(p.i); log.push({ s: `<${T} finaliza>`, i: p.i }); }
  }
  const activas = [...emp].filter(i => !conf.has(i)), alFallo = { ...disco };
  const deshacer = log.filter(l => l.w && !conf.has(l.i)).reverse(), rehacer = log.filter(l => l.w && conf.has(l.i));
  deshacer.forEach(l => disco[l.w.o.x] = l.w.viejo); rehacer.forEach(l => disco[l.w.o.x] = l.w.nuevo);
  return { pasos, log, conf: [...conf], activas, deshacer, rehacer, alFallo, final: disco };
}
