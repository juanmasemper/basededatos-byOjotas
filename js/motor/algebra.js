// Intérprete de álgebra relacional con la notación de la cátedra.
export class ErrorAR extends Error {}
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const fecha = s => { const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : s; };
export const mostrar = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) ? v.split('-').reverse().join('/') : String(v);
export const HOY = '2026-12-01';
const OPS = { '⋈': 1, '×': 1, '÷': 1, '∪': 1, '∩': 1, '−': 1, 'σ': 1, 'π': 1, 'ρ': 1, 'δ': 1, '←': 1, '∧': 1, '∨': 1, '¬': 1 };

function tokens(txt) {
  const out = []; let i = 0;
  const s = txt.replace(/<-|<−/g, '←').replace(/<>|!=/g, '≠').replace(/>=/g, '≥').replace(/<=/g, '≤').replace(/[‘’´`]/g, "'").replace(/[“”"]/g, "'");
  while (i < s.length) {
    const r = s.slice(i); let m;
    if ((m = r.match(/^\s+/))) { i += m[0].length; continue; }
    if ((m = r.match(/^'([^']*)'/))) { out.push({ t: 'val', v: fecha(m[1]), p: i }); i += m[0].length; continue; }
    if ((m = r.match(/^\d{1,2}\/\d{1,2}\/\d{4}/))) { out.push({ t: 'val', v: fecha(m[0]), p: i }); i += m[0].length; continue; }
    if ((m = r.match(/^\d+(\.\d+)?/))) { out.push({ t: 'val', v: +m[0], p: i }); i += m[0].length; continue; }
    if ((m = r.match(/^[\p{L}_][\p{L}\p{N}_]*(\.[\p{L}_][\p{L}\p{N}_]*)?/u)) && !OPS[r[0]]) {
      const w = norm(m[0]);
      if (w === 'and' || w === 'y') out.push({ t: '∧', p: i }); else if (w === 'or' || w === 'o') out.push({ t: '∨', p: i });
      else if (w === 'not') out.push({ t: '¬', p: i }); else if (w === 'hoy') out.push({ t: 'val', v: HOY, p: i });
      else out.push({ t: 'id', v: m[0], p: i });
      i += m[0].length; continue;
    }
    const c = r[0];
    if (c === '-') out.push({ t: '−', p: i });
    else if (OPS[c] || '(){},=≠<>≤≥'.includes(c)) out.push({ t: c, p: i });
    else throw new ErrorAR(`No entiendo el símbolo "${c}".`);
    i++;
  }
  return out;
}

class Lector {
  constructor(t) { this.t = t; this.i = 0; }
  get v() { return this.t[this.i]; }
  es(...x) { return this.v && x.includes(this.v.t); }
  toma(x, donde) { if (!this.es(x)) throw new ErrorAR(`Falta "${x}"${donde ? ' ' + donde : ''}${this.v ? `, encontré "${this.v.v ?? this.v.t}"` : ', la línea terminó antes'}.`); return this.t[this.i++]; }
  lista() { const l = [this.toma('id', 'en la lista de atributos').v]; while (this.es(',')) { this.i++; l.push(this.toma('id', 'después de la coma').v); } return l; }
  expr() { let a = this.fuerte(); while (this.es('∪', '∩', '−')) { const o = this.t[this.i++].t; a = { o, a, b: this.fuerte() }; } return a; }
  fuerte() { let a = this.uno(); while (this.es('⋈', '×', '÷')) { const o = this.t[this.i++].t; a = { o, a, b: this.uno() }; } return a; }
  entre(d) { this.toma('(', d); const e = this.expr(); this.toma(')', 'para cerrar ' + d); return e; }
  uno() {
    if (this.es('σ')) { this.i++; const c = this.cond(); return { o: 'σ', c, a: this.entre('la relación de σ') }; }
    if (this.es('π')) { this.i++; const l = this.lista(); return { o: 'π', l, a: this.entre('la relación de π') }; }
    if (this.es('ρ')) {
      this.i++; let n = null, l = null;
      if (this.es('id')) n = this.t[this.i++].v;
      const g = this.i; // ¿el paréntesis es lista de atributos o la relación?
      if (this.es('(')) { try { this.i++; l = this.lista(); this.toma(')'); if (!this.es('(')) throw 0; } catch { l = null; this.i = g; } }
      return { o: 'ρ', n, l, a: this.entre('la relación de ρ') };
    }
    if (this.es('(')) return this.entre('el paréntesis');
    if (this.es('{')) return this.literal();
    if (this.es('id')) return { o: 'rel', n: this.t[this.i++].v };
    throw new ErrorAR(this.v ? `Esperaba una relación y encontré "${this.v.v ?? this.v.t}".` : 'A la expresión le falta una relación al final.');
  }
  literal() {
    this.toma('{'); const f = [];
    do { if (this.es(',')) this.i++; this.toma('('); const r = [this.toma('val', 'en la tupla').v]; while (this.es(',')) { this.i++; r.push(this.toma('val', 'en la tupla').v); } this.toma(')'); f.push(r); } while (this.es(','));
    this.toma('}'); return { o: 'lit', f };
  }
  cond() { let a = this.condY(); while (this.es('∨')) { this.i++; a = { o: '∨', a, b: this.condY() }; } return a; }
  condY() { let a = this.condU(); while (this.es('∧')) { this.i++; a = { o: '∧', a, b: this.condU() }; } return a; }
  condU() {
    if (this.es('¬')) { this.i++; return { o: '¬', a: this.condU() }; }
    if (this.es('(')) { this.i++; const c = this.cond(); this.toma(')', 'en la condición'); return c; }
    const a = this.oper(); if (!this.es('=', '≠', '<', '>', '≤', '≥')) throw new ErrorAR('En σ falta el comparador (=, ≠, <, >, ≤, ≥).');
    const o = this.t[this.i++].t; return { o, a, b: this.oper() };
  }
  oper() { if (this.es('id', 'val')) { const t = this.t[this.i++]; return t.t === 'id' ? { at: t.v } : { val: t.v }; } throw new ErrorAR('En la condición de σ falta un atributo o un valor.'); }
}

const clave = f => JSON.stringify(f);
const unicas = f => [...new Map(f.map(x => [clave(x), x])).values()];
export const rel = (attrs, filas, de = '') => ({ at: attrs.map(n => ({ n, de })), f: unicas(filas) });
const nombresDe = r => r.at.map(a => a.n).join(', ');
function idx(r, nombre) {
  const [t, a] = nombre.includes('.') ? nombre.split('.') : [null, nombre];
  const c = r.at.map((x, i) => i).filter(i => norm(r.at[i].n) === norm(a) && (!t || norm(r.at[i].de) === norm(t)));
  if (c.length === 1) return c[0];
  if (!c.length) throw new ErrorAR(`"${nombre}" no está en esa relación. Tiene: ${nombresDe(r)}.`);
  throw new ErrorAR(`"${nombre}" es ambiguo: quedó dos veces después del ×. Renombrá uno con ρ.`);
}
function evalCond(c, r) {
  if (c.o === '∧' || c.o === '∨') { const a = evalCond(c.a, r), b = evalCond(c.b, r); return c.o === '∧' ? f => a(f) && b(f) : f => a(f) || b(f); }
  if (c.o === '¬') { const a = evalCond(c.a, r); return f => !a(f); }
  const g = o => { if ('val' in o) return () => o.val; const i = idx(r, o.at); return f => f[i]; };
  const a = g(c.a), b = g(c.b);
  return { '=': f => a(f) === b(f), '≠': f => a(f) !== b(f), '<': f => a(f) < b(f), '>': f => a(f) > b(f), '≤': f => a(f) <= b(f), '≥': f => a(f) >= b(f) }[c.o];
}
function compat(a, b, o) {
  if (a.at.length !== b.at.length) throw new ErrorAR(`Para "${o}" las dos partes tienen que tener las mismas columnas. Izquierda: (${nombresDe(a)}). Derecha: (${nombresDe(b)}).`);
}
function ev(e, env) {
  switch (e.o) {
    case 'rel': { const k = Object.keys(env).find(n => norm(n) === norm(e.n)); if (!k) throw new ErrorAR(`No existe la relación "${e.n}".`); return { at: env[k].at.map(a => ({ n: a.n, de: k })), f: env[k].f }; }
    case 'lit': { const n = e.f[0].length; if (e.f.some(f => f.length !== n)) throw new ErrorAR('Las tuplas del literal tienen distinta cantidad de valores.'); return { at: e.f[0].map((_, i) => ({ n: 'c' + (i + 1), de: '', lit: true })), f: unicas(e.f) }; }
    case 'σ': { const r = ev(e.a, env), c = evalCond(e.c, r); return { at: r.at, f: r.f.filter(c) }; }
    case 'π': { const r = ev(e.a, env), is = e.l.map(a => idx(r, a)); return { at: is.map(i => r.at[i]), f: unicas(r.f.map(f => is.map(i => f[i]))) }; }
    case 'ρ': { const r = ev(e.a, env); if (e.l && e.l.length !== r.at.length) throw new ErrorAR(`ρ le da ${e.l.length} nombres a una relación de ${r.at.length} columnas (${nombresDe(r)}).`); return { at: r.at.map((a, i) => ({ n: e.l ? e.l[i] : a.n, de: e.n ?? a.de })), f: r.f }; }
  }
  const a = ev(e.a, env), b = ev(e.b, env), S = new Set(b.f.map(clave));
  switch (e.o) {
    case '∪': compat(a, b, '∪'); return { at: a.at, f: unicas([...a.f, ...b.f]) };
    case '−': compat(a, b, '−'); return { at: a.at, f: a.f.filter(f => !S.has(clave(f))) };
    case '∩': compat(a, b, '∩'); return { at: a.at, f: a.f.filter(f => S.has(clave(f))) };
    case '×': return { at: [...a.at, ...b.at], f: a.f.flatMap(x => b.f.map(y => [...x, ...y])) };
    case '⋈': {
      const com = a.at.map((x, i) => [i, b.at.findIndex(y => norm(y.n) === norm(x.n))]).filter(p => p[1] >= 0);
      if (!com.length) throw new ErrorAR(`⋈ necesita atributos con el mismo nombre, y (${nombresDe(a)}) y (${nombresDe(b)}) no comparten ninguno.`);
      const resto = b.at.map((_, i) => i).filter(i => !com.some(p => p[1] === i));
      return { at: [...a.at, ...resto.map(i => b.at[i])], f: unicas(a.f.flatMap(x => b.f.filter(y => com.every(([i, j]) => x[i] === y[j])).map(y => [...x, ...resto.map(i => y[i])]))), comunes: com.map(p => a.at[p[0]].n) };
    }
    case '÷': {
      const ib = b.at.map(x => { const i = a.at.findIndex(y => norm(y.n) === norm(x.n)); if (i < 0) throw new ErrorAR(`En la división, "${x.n}" del divisor tiene que estar también en el dividendo (${nombresDe(a)}).`); return i; });
      const ia = a.at.map((_, i) => i).filter(i => !ib.includes(i));
      if (!ia.length) throw new ErrorAR('El dividendo tiene que tener al menos una columna más que el divisor: la de lo que buscás.');
      const m = new Map(); a.f.forEach(f => { const k = clave(ia.map(i => f[i])); (m.get(k) ?? m.set(k, new Set()).get(k)).add(clave(ib.map(i => f[i]))); });
      return { at: ia.map(i => a.at[i]), f: [...m].filter(([, s]) => b.f.every(y => s.has(clave(y)))).map(([k]) => JSON.parse(k)) };
    }
  }
}
export function lineas(txt) { // une líneas que siguen a la anterior
  const out = [];
  for (const l of txt.split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('--'))) {
    if (/^[\p{L}_][\p{L}\p{N}_]*\s*(←|<-)/u.test(l) || l.startsWith('δ') || !out.length) out.push(l); else out[out.length - 1] += ' ' + l;
  }
  return out;
}
export function ejecutar(txt, base) {
  const env = { ...base }, pasos = []; let ultimo = null;
  lineas(txt).forEach((l, n) => {
    try {
      const p = new Lector(tokens(l));
      if (p.es('δ')) {
        p.i++; const at = p.toma('id', 'después de δ').v; p.toma('=', 'en δ');
        let v; if (p.es('val')) v = p.t[p.i++].v; else { const r = ev({ o: 'rel', n: p.toma('id').v }, env); if (r.f.length !== 1 || r.at.length !== 1) throw new ErrorAR('El valor nuevo de δ tiene que ser una sola fila y una sola columna.'); v = r.f[0][0]; }
        const e = p.entre('la relación de δ'); let b = e; while (b.o === 'σ') b = b.a;
        if (b.o !== 'rel') throw new ErrorAR('δ se aplica sobre una tabla, con o sin σ.');
        if (p.v) throw new ErrorAR(`Sobra "${p.v.v ?? p.v.t}" al final.`);
        const k = Object.keys(env).find(x => norm(x) === norm(b.n)), sel = ev(e, env), i = idx(sel, at), S = new Set(sel.f.map(clave));
        env[k] = { at: env[k].at, f: unicas(env[k].f.map(f => S.has(clave(f)) ? f.map((x, j) => j === i ? v : x) : f)) };
        ultimo = k; pasos.push({ l, n: k, r: env[k] }); return;
      }
      let nombre = 'Resultado';
      if (p.v?.t === 'id' && p.t[1]?.t === '←') { nombre = p.v.v; p.i = 2; }
      const r = ev(p.expr(), env);
      if (p.v) throw new ErrorAR(`Sobra "${p.v.v ?? p.v.t}". Si querés combinar dos relaciones, falta un operador.`);
      const k = Object.keys(env).find(x => norm(x) === norm(nombre)) ?? nombre;
      if (base[k]) { compat(base[k], r, '← sobre ' + k); env[k] = { at: base[k].at, f: r.f }; } else env[k] = { at: r.at, f: r.f };
      ultimo = k; pasos.push({ l, n: k, r: env[k], comunes: r.comunes });
    } catch (e) { if (e instanceof ErrorAR) { e.linea = n; e.pasos = pasos; } throw e; }
  });
  if (!pasos.length) throw new ErrorAR('Todavía no escribiste nada.');
  return { env, pasos, res: env[ultimo], ultimo };
}
// Compara: tablas = nombres de tablas base a mirar (actualizaciones), si no, el último resultado.
export function comparar(user, ref, base, tablas) {
  const U = ejecutar(user, base), R = ejecutar(ref, base);
  const dif = (u, r, donde) => {
    const is = tablas ? r.at.map((_, i) => i) : r.at.map(a => u.at.findIndex(x => norm(x.n) === norm(a.n)));
    if (is.includes(-1)) { if (u.at.length !== r.at.length) return { columnas: `Tu resultado muestra (${nombresDe(u)}) y se pedía (${nombresDe(r)}).` }; is.forEach((_, i) => is[i] = i); }
    const uf = unicas(u.f.map(f => is.map(i => f[i]))), S = new Set(r.f.map(clave)), T = new Set(uf.map(clave));
    const sobra = uf.filter(f => !S.has(clave(f))), falta = r.f.filter(f => !T.has(clave(f)));
    return sobra.length || falta.length ? { sobra, falta, at: r.at, donde } : null;
  };
  if (!tablas) return dif(U.res, R.res);
  for (const t of tablas) { const d = dif(U.env[t], R.env[t], t); if (d) return d; }
  return null;
}
